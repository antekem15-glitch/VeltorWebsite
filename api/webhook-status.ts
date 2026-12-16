// VELTOR Inbound Signed Webhook Receiver (/api/webhook-status)
// Hardening:
// - Fail-closed HMAC-SHA256 signature verification over exact rawBody + X-Veltor-Timestamp
// - Constant-time digest comparison (crypto.timingSafeEqual) with 300s replay window
// - Replay deduplication within the 300s window via Upstash SET NX + bounded local TTL fallback
// - Persistent atomic Upstash IP rate limiter + monotonic delivery-state transitions
// - Uniform 401 failure response, SSRF-safe outbound Redis calls, zero internal error leakage

import {
  WEBHOOK_SIGNATURE_HEADER,
  WEBHOOK_TIMESTAMP_HEADER,
  checkSharedRateLimit,
  createRequestId,
  extractTrustedClientIp,
  findUnexpectedOrForbiddenKeys,
  getHeader,
  hasJsonContentType,
  isPlainObject,
  isSafeOutboundHttpsUrl,
  readStrongEnvSecret,
  safeServerFetch,
  sanitizeInternalError,
  sha256Hex,
  verifyWebhookSignature,
  type ApiHeaderMap,
} from './_lib/security.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

interface WebhookStatusInput {
  headers: ApiHeaderMap;
  rawBody: string;
  remoteAddress?: string;
}

interface WebhookStatusResponse {
  status: number;
  payload: Record<string, unknown>;
  retryAfterSeconds?: number;
}

const MAX_BODY_BYTES = 8_192;
const RATE_WINDOW_SECONDS = 60;
const RATE_MAX_REQUESTS = 60;
const REPLAY_DEDUPE_SECONDS = 360;
const MAX_LOCAL_REPLAY_ENTRIES = 1_000;

const ALLOWED_WEBHOOK_KEYS = new Set(['referenceId', 'deliveryStatus', 'provider', 'processedAt']);
const DELIVERY_STATUS_RANK: Record<string, number> = {
  queued: 1,
  forwarded: 2,
  delivered: 3,
  failed: 3,
};
const ALLOWED_PROVIDERS = new Set(['make', 'crm', 'resend']);

const localSeenSignatures = new Map<string, number>();

function getWebhookVerificationSecret(): string | null {
  return readStrongEnvSecret('WEBHOOK_SIGNING_SECRET') || readStrongEnvSecret('MAKE_WEBHOOK_SECRET');
}

async function claimReplayNonce(signatureDigestHex: string): Promise<boolean> {
  const now = Date.now();
  const keyHash = sha256Hex(signatureDigestHex);

  if (localSeenSignatures.size >= MAX_LOCAL_REPLAY_ENTRIES) {
    for (const [k, exp] of localSeenSignatures) {
      if (exp <= now) localSeenSignatures.delete(k);
    }
    while (localSeenSignatures.size >= MAX_LOCAL_REPLAY_ENTRIES) {
      const oldest = localSeenSignatures.keys().next().value;
      if (!oldest) break;
      localSeenSignatures.delete(oldest);
    }
  }

  const localExp = localSeenSignatures.get(keyHash);
  if (localExp && localExp > now) {
    return false;
  }

  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (isSafeOutboundHttpsUrl(upstashUrl) && upstashToken) {
    try {
      const res = await safeServerFetch(upstashUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          'SET',
          `veltor:webhook_seen:${keyHash}`,
          '1',
          'EX',
          String(REPLAY_DEDUPE_SECONDS),
          'NX',
        ]),
      });
      if (res.ok) {
        const data = (await res.json()) as { result?: unknown };
        if (data.result !== 'OK') {
          localSeenSignatures.set(keyHash, now + REPLAY_DEDUPE_SECONDS * 1000);
          return false;
        }
      }
    } catch {
      // Best-effort local fallback deduplication continues below
    }
  }

  localSeenSignatures.set(keyHash, now + REPLAY_DEDUPE_SECONDS * 1000);
  return true;
}

export async function handleWebhookStatus({
  headers,
  rawBody,
  remoteAddress,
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

    const clientIp = extractTrustedClientIp(headers, remoteAddress);
    const rate = await checkSharedRateLimit({
      namespace: 'webhook',
      ip: clientIp,
      windowSeconds: RATE_WINDOW_SECONDS,
      maxRequests: RATE_MAX_REQUESTS,
    });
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

    if (!verification.valid || !verification.signatureDigestHex) {
      return {
        status: 401,
        payload: { ok: false, error: 'Webhook signature verification failed.', requestId },
      };
    }

    const freshDelivery = await claimReplayNonce(verification.signatureDigestHex);
    if (!freshDelivery) {
      return {
        status: 409,
        payload: { ok: false, error: 'Duplicate webhook delivery rejected.', requestId },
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
    const incomingRank = DELIVERY_STATUS_RANK[deliveryStatus];
    if (!incomingRank) {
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

    // Record monotonic delivery status into Upstash (never allow out-of-order regression)
    let ignoredStaleTransition = false;
    const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
    const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
    if (isSafeOutboundHttpsUrl(upstashUrl) && upstashToken) {
      try {
        const statusKey = `veltor:webhook_status:${referenceId}`;
        const existingRes = await safeServerFetch(upstashUrl, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${upstashToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(['GET', statusKey]),
        });
        let existingRank = 0;
        if (existingRes.ok) {
          const data = (await existingRes.json()) as { result?: unknown };
          if (typeof data.result === 'string' && data.result.length > 0) {
            const prev: unknown = JSON.parse(data.result);
            if (isPlainObject(prev) && typeof prev.deliveryStatus === 'string') {
              existingRank = DELIVERY_STATUS_RANK[prev.deliveryStatus] ?? 0;
            }
          }
        }

        if (incomingRank < existingRank) {
          ignoredStaleTransition = true;
        } else {
          await safeServerFetch(upstashUrl, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${upstashToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify([
              'SET',
              statusKey,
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
        }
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
        ignoredStaleTransition,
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
  socket?: { remoteAddress?: string };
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

  const result = await handleWebhookStatus({
    headers: req.headers,
    rawBody,
    remoteAddress: req.socket?.remoteAddress,
  });
  if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
    res.setHeader('Retry-After', String(result.retryAfterSeconds));
  }
  res.status(result.status).json(result.payload);
}
