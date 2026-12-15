// VELTOR RFC-8058 One-Click Unsubscribe Endpoint (/api/unsubscribe)
// - Processes automated mail-client POST (List-Unsubscribe=One-Click) and user-initiated GET opt-outs
// - Verifies stateless HMAC-SHA256 unsubscribe tokens fail-closed (no email PII in URL query string)
// - Persists marketing_opt_in = false in Supabase Postgres with Upstash Redis opt-out set fallback

import {
  checkSharedRateLimit,
  createRequestId,
  extractTrustedClientIp,
  isSafeOutboundHttpsUrl,
  readStrongEnvSecret,
  safeServerFetch,
  sanitizeInternalError,
  verifyUnsubscribeToken,
  type ApiHeaderMap,
} from './_lib/security.ts';

interface UnsubscribeInput {
  method: string;
  url: string;
  headers: ApiHeaderMap;
  rawBody?: string;
  remoteAddress?: string;
}

interface UnsubscribeResponse {
  status: number;
  payload: Record<string, unknown>;
  retryAfterSeconds?: number;
}

const RATE_WINDOW_SECONDS = 60;
const RATE_MAX_REQUESTS = 20;

function extractToken(rawUrl: string, rawBody?: string): string {
  try {
    const parsed = new URL(rawUrl, 'https://veltorweb.com');
    const queryToken = parsed.searchParams.get('token')?.trim();
    if (queryToken) return queryToken;
  } catch {
    // Fall through to form body check
  }
  if (rawBody) {
    const params = new URLSearchParams(rawBody);
    const bodyToken = params.get('token')?.trim();
    if (bodyToken) return bodyToken;
  }
  return '';
}

export async function handleUnsubscribe({
  method,
  url,
  headers,
  rawBody = '',
  remoteAddress,
}: UnsubscribeInput): Promise<UnsubscribeResponse> {
  const requestId = createRequestId();

  if (method !== 'POST' && method !== 'GET') {
    return { status: 405, payload: { ok: false, error: 'Method not allowed.', requestId } };
  }

  const clientIp = extractTrustedClientIp(headers, remoteAddress);
  const rate = await checkSharedRateLimit({
    namespace: 'unsubscribe',
    ip: clientIp,
    windowSeconds: RATE_WINDOW_SECONDS,
    maxRequests: RATE_MAX_REQUESTS,
  });
  if (!rate.allowed) {
    return {
      status: 429,
      retryAfterSeconds: rate.retryAfterSeconds,
      payload: { ok: false, error: 'Too many requests. Please try again shortly.', requestId },
    };
  }

  const secret =
    readStrongEnvSecret('UNSUBSCRIBE_SIGNING_SECRET') || readStrongEnvSecret('WEBHOOK_SIGNING_SECRET');
  if (!secret) {
    return {
      status: 503,
      payload: { ok: false, error: 'Unsubscribe service is temporarily unavailable.', requestId },
    };
  }

  const token = extractToken(url, rawBody);
  const verified = verifyUnsubscribeToken(token, secret);
  if (!verified.valid || !verified.referenceId || !verified.emailHash) {
    return {
      status: 400,
      payload: { ok: false, error: 'Invalid or expired unsubscribe link.', requestId },
    };
  }

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (isSafeOutboundHttpsUrl(supabaseUrl) && supabaseKey) {
    try {
      await safeServerFetch(
        `${supabaseUrl}/rest/v1/veltor_leads?reference_id=eq.${encodeURIComponent(
          verified.referenceId
        )}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            Prefer: 'return=minimal',
          },
          body: JSON.stringify({ marketing_opt_in: false }),
        }
      );
    } catch (err) {
      const safeErr = sanitizeInternalError(err);
      console.error('[veltor-unsubscribe-supabase-error]', {
        requestId,
        errorClass: safeErr.errorClass,
      });
    }
  }

  if (isSafeOutboundHttpsUrl(upstashUrl) && upstashToken) {
    try {
      await safeServerFetch(upstashUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(['SADD', 'veltor:unsubscribed', verified.emailHash]),
      });
    } catch (err) {
      const safeErr = sanitizeInternalError(err);
      console.error('[veltor-unsubscribe-upstash-error]', {
        requestId,
        errorClass: safeErr.errorClass,
      });
    }
  }

  return {
    status: 200,
    payload: {
      ok: true,
      unsubscribed: true,
      referenceId: verified.referenceId,
      requestId,
    },
  };
}

interface VercelReq {
  method?: string;
  url?: string;
  headers: ApiHeaderMap;
  body?: unknown;
  socket?: { remoteAddress?: string };
}

interface VercelRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (data: unknown) => void };
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const rawBody =
    typeof req.body === 'string'
      ? req.body
      : req.body && typeof req.body === 'object'
        ? new URLSearchParams(req.body as Record<string, string>).toString()
        : '';

  const result = await handleUnsubscribe({
    method: req.method || 'POST',
    url: req.url || '/api/unsubscribe',
    headers: req.headers,
    rawBody,
    remoteAddress: req.socket?.remoteAddress,
  });

  if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
    res.setHeader('Retry-After', String(result.retryAfterSeconds));
  }
  res.status(result.status).json(result.payload);
}
