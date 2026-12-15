// VELTOR Inbound Signed Webhook Receiver (/api/webhook-status)
// Sharp-Edges Hardening:
// - Fail-closed HMAC-SHA256 signature verification over exact rawBody + X-Veltor-Timestamp
// - Constant-time digest comparison (crypto.timingSafeEqual) with 300s replay window
// - Uniform 401 failure response (no oracle between timestamp vs signature failure)
// - Strict payload allowlist, bounded IP rate limiting, zero internal error leakage

import {
  WEBHOOK_SIGNATURE_HEADER,
  WEBHOOK_TIMESTAMP_HEADER,
  createRequestId,
  extractTrustedClientIp,
  findUnexpectedOrForbiddenKeys,
  getHeader,
  hasJsonContentType,
  isPlainObject,
  isSafeOutboundHttpsUrl,
  readStrongEnvSecret,
  sanitizeInternalError,
  verifyWebhookSignature,
  type ApiHeaderMap,
} from './_lib/security.ts';

export const config = {
  api: {
    bodyParser: false,
  },
};

interface WebhookStatusInput {
  headers: ApiHeaderMap;
  rawBody: string;
}

interface WebhookStatusResponse {
  status: number;
  payload: Record<string, unknown>;
  retryAfterSeconds?: number;
}

const MAX_BODY_BYTES = 8_192;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 60;
const MAX_RATE_ENTRIES = 500;
const OUTBOUND_TIMEOUT_MS = 5_000;

const ALLOWED_WEBHOOK_KEYS = new Set(['referenceId', 'deliveryStatus', 'provider', 'processedAt']);
const ALLOWED_DELIVERY_STATUSES = new Set(['queued', 'forwarded', 'delivered', 'failed']);
const ALLOWED_PROVIDERS = new Set(['make', 'crm', 'resend']);

const webhookRateMap = new Map<string, { count: number; windowStart: number }>();

function checkWebhookRateLimit(ip: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  if (webhookRateMap.size >= MAX_RATE_ENTRIES) {
    for (const [k, v] of webhookRateMap) {
      if (now - v.windowStart >= RATE_WINDOW_MS) webhookRateMap.delete(k);
    }
    while (webhookRateMap.size >= MAX_RATE_ENTRIES) {
      const oldestKey = webhookRateMap.keys().next().value;
      if (!oldestKey) break;
      webhookRateMap.delete(oldestKey);
    }
  }

  const entry = webhookRateMap.get(ip);
  if (!entry || now - entry.windowStart >= RATE_WINDOW_MS) {
    webhookRateMap.set(ip, { count: 1, windowStart: now });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    const remainingMs = Math.max(1_000, RATE_WINDOW_MS - (now - entry.windowStart));
    return { allowed: false, retryAfterSeconds: Math.ceil(remainingMs / 1000) };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

function getWebhookVerificationSecret(): string | null {
  return readStrongEnvSecret('WEBHOOK_SIGNING_SECRET') || readStrongEnvSecret('MAKE_WEBHOOK_SECRET');
}

export async function handleWebhookStatus({
  headers,
  rawBody,
}: WebhookStatusInput): Promise<WebhookStatusResponse> {
  const requestId = createRequestId();

  try {
    if (!hasJsonContentType(headers)) {
      return {
        status: 415,
        payload: { ok: false, error: 'Content-Type must be application/json.', requestId },
      };
    }

    if (Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
      return {
        status: 413,
        payload: { ok: false, error: 'Payload too large.', requestId },
      };
    }

    const clientIp = extractTrustedClientIp(headers);
    const rate = checkWebhookRateLimit(clientIp);
    if (!rate.allowed) {
      return {
        status: 429,
        retryAfterSeconds: rate.retryAfterSeconds,
        payload: { ok: false, error: 'Rate limit exceeded.', requestId },
      };
    }

    const secret = getWebhookVerificationSecret();
    if (!secret) {
      return {
        status: 503,
        payload: { ok: false, error: 'Webhook verification is temporarily unavailable.', requestId },
      };
    }

    const verification = verifyWebhookSignature({
      rawBody,
      signatureHeader: getHeader(headers, WEBHOOK_SIGNATURE_HEADER),
      timestampHeader: getHeader(headers, WEBHOOK_TIMESTAMP_HEADER),
      secret,
      toleranceSeconds: 300,
    });

    if (!verification.valid) {
      return {
        status: 401,
        payload: { ok: false, error: 'Webhook signature verification failed.', requestId },
      };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      return {
        status: 400,
        payload: { ok: false, error: 'Malformed JSON body.', requestId },
      };
    }

    if (!isPlainObject(parsed)) {
      return {
        status: 400,
        payload: { ok: false, error: 'Invalid JSON payload.', requestId },
      };
    }

    if (findUnexpectedOrForbiddenKeys(parsed, ALLOWED_WEBHOOK_KEYS).length > 0) {
      return {
        status: 400,
        payload: { ok: false, error: 'Unexpected payload fields.', requestId },
      };
    }

    const referenceId = typeof parsed.referenceId === 'string' ? parsed.referenceId.trim() : '';
    if (!/^VL-\d{4}-[A-F0-9]{8}$/.test(referenceId)) {
      return {
        status: 400,
        payload: { ok: false, error: 'Invalid referenceId format.', requestId },
      };
    }

    const deliveryStatus =
      typeof parsed.deliveryStatus === 'string' ? parsed.deliveryStatus.trim().toLowerCase() : '';
    if (!ALLOWED_DELIVERY_STATUSES.has(deliveryStatus)) {
      return {
        status: 400,
        payload: { ok: false, error: 'Invalid deliveryStatus value.', requestId },
      };
    }

    const provider =
      parsed.provider === undefined
        ? 'make'
        : typeof parsed.provider === 'string'
          ? parsed.provider.trim().toLowerCase()
          : '';
    if (!ALLOWED_PROVIDERS.has(provider)) {
      return {
        status: 400,
        payload: { ok: false, error: 'Invalid provider value.', requestId },
      };
    }

    // Optionally record delivery acknowledgment into Upstash audit trail without leaking errors
    const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
    const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
    if (isSafeOutboundHttpsUrl(upstashUrl) && upstashToken) {
      try {
        await fetch(upstashUrl, {
          method: 'POST',
          redirect: 'error',
          headers: {
            Authorization: `Bearer ${upstashToken}`,
            'Content-Type': 'application/json',
          },
          signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
          body: JSON.stringify([
            'SET',
            `veltor:webhook_status:${referenceId}`,
            JSON.stringify({
              referenceId,
              deliveryStatus,
              provider,
              acknowledgedAt: new Date().toISOString(),
            }),
            'EX',
            '604800',
          ]),
        });
      } catch (err) {
        const safeErr = sanitizeInternalError(err);
        console.error('[veltor-webhook-status-store-error]', {
          requestId,
          errorClass: safeErr.errorClass,
        });
      }
    }

    return {
      status: 200,
      payload: {
        ok: true,
        acknowledged: true,
        referenceId,
        deliveryStatus,
        requestId,
      },
    };
  } catch (error) {
    const safeErr = sanitizeInternalError(error);
    console.error('[veltor-webhook-status-error]', {
      requestId,
      errorClass: safeErr.errorClass,
      summary: safeErr.summary,
    });
    return {
      status: 500,
      payload: { ok: false, error: 'Webhook processing failed.', requestId },
    };
  }
}

interface VercelReq extends AsyncIterable<Buffer | string> {
  method?: string;
  headers: ApiHeaderMap;
  body?: unknown;
}

interface VercelRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (data: unknown) => void };
}

async function readRawBody(req: VercelReq): Promise<string> {
  if (typeof req.body === 'string') return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  if (req.body !== undefined) return JSON.stringify(req.body);

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > MAX_BODY_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  let rawBody: string;
  try {
    rawBody = await readRawBody(req);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'PAYLOAD_TOO_LARGE') {
      res.status(413).json({ ok: false, error: 'Payload too large.' });
      return;
    }
    res.status(400).json({ ok: false, error: 'Invalid request body.' });
    return;
  }

  const result = await handleWebhookStatus({ headers: req.headers, rawBody });
  if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
    res.setHeader('Retry-After', String(result.retryAfterSeconds));
  }
  res.status(result.status).json(result.payload);
}
