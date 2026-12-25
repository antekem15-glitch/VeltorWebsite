// VELTOR Funnel Email Verification Endpoint (/api/verify-email)
// Performs 3-stage validation: typo check, disposable hygiene, and DNS MX lookup.

export const runtime = 'nodejs';

import { verifyEmailDomainAndMailbox } from './_lib/email-check.js';
import {
  checkSharedRateLimit,
  extractTrustedClientIp,
  getHeader,
  hasJsonContentType,
  isPlainObject,
  isTrustedSameOrigin,
  resolveAllowedCorsOrigin,
  type ApiHeaderMap,
} from './_lib/security.js';

interface VerifyEmailInput {
  headers: ApiHeaderMap;
  body: unknown;
  remoteAddress?: string;
}

interface VerifyEmailResponse {
  status: number;
  payload: Record<string, unknown>;
  retryAfterSeconds?: number;
  corsOrigin?: string | null;
}

const RATE_WINDOW_SECONDS = 600;
const RATE_MAX_REQUESTS = 24;
const MAX_BODY_BYTES = 1_024;

export async function handleVerifyEmail(input: VerifyEmailInput): Promise<VerifyEmailResponse> {
  const { headers, body, remoteAddress } = input;
  const corsOrigin = resolveAllowedCorsOrigin(headers);

  if (!isTrustedSameOrigin(headers)) {
    return {
      status: 403,
      corsOrigin,
      payload: { ok: false, error: 'Cross-origin requests are not permitted.' },
    };
  }

  if (!hasJsonContentType(headers)) {
    return {
      status: 415,
      corsOrigin,
      payload: { ok: false, error: 'Content-Type must be application/json.' },
    };
  }

  if (!isPlainObject(body) || typeof body.email !== 'string') {
    return {
      status: 400,
      corsOrigin,
      payload: { ok: false, error: 'Invalid email payload.' },
    };
  }

  const clientIp = extractTrustedClientIp(headers, remoteAddress);
  const rate = await checkSharedRateLimit({
    namespace: 'verify_email',
    ip: clientIp,
    windowSeconds: RATE_WINDOW_SECONDS,
    maxRequests: RATE_MAX_REQUESTS,
  });

  if (!rate.allowed) {
    return {
      status: 429,
      corsOrigin,
      retryAfterSeconds: rate.retryAfterSeconds,
      payload: { ok: false, error: 'Too many verification requests.' },
    };
  }

  const email = body.email.trim().toLowerCase().slice(0, 160);
  const result = await verifyEmailDomainAndMailbox(email);

  return {
    status: 200,
    corsOrigin,
    payload: {
      ok: true,
      valid: result.valid,
      reason: result.reason ?? null,
      suggestedEmail: result.suggestedEmail ?? null,
      mxFound: result.mxFound,
      dnsStatus: result.dnsStatus,
      mailboxChecked: result.mailboxChecked,
      mailboxExists: result.mailboxExists,
    },
  };
}

interface VercelReq {
  method?: string;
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
  res.setHeader('Vary', 'Origin');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  let parsedBody: unknown;
  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
      res.status(413).json({ ok: false, error: 'Payload too large.' });
      return;
    }
    try {
      parsedBody = JSON.parse(req.body || '{}');
    } catch {
      res.status(400).json({ ok: false, error: 'Malformed JSON body.' });
      return;
    }
  } else {
    if (!isPlainObject(req.body)) {
      res.status(400).json({ ok: false, error: 'Invalid JSON payload.' });
      return;
    }
    if (Buffer.byteLength(JSON.stringify(req.body), 'utf8') > MAX_BODY_BYTES) {
      res.status(413).json({ ok: false, error: 'Payload too large.' });
      return;
    }
    parsedBody = req.body;
  }

  const contentLength = Number(getHeader(req.headers, 'content-length') || '0');
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    res.status(413).json({ ok: false, error: 'Payload too large.' });
    return;
  }

  const result = await handleVerifyEmail({
    headers: req.headers,
    body: parsedBody,
    remoteAddress: req.socket?.remoteAddress,
  });

  if (result.corsOrigin) {
    res.setHeader('Access-Control-Allow-Origin', result.corsOrigin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
    res.setHeader('Retry-After', String(result.retryAfterSeconds));
  }
  res.status(result.status).json(result.payload);
}
