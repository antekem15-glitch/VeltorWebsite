import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import {
  createRequestId,
  extractTrustedClientIp,
  findUnexpectedOrForbiddenKeys,
  getHeader,
  hasConfiguredEnvValue,
  hasJsonContentType,
  isLocalHost,
  isPlainObject,
  isProductionRuntime,
  isTrustedSameOrigin,
  readStrongEnvSecret,
  type ApiHeaderMap,
} from './_lib/security.ts';

export type ConsentHeaderMap = ApiHeaderMap;

export { extractTrustedClientIp, hasJsonContentType, isTrustedSameOrigin };

export interface ServerConsentRecord {
  analytics: boolean;
  marketing: boolean;
  jurisdiction: 'dach' | 'uk' | 'ie';
  updatedAt: string;
  verified: boolean;
}

interface ConsentStateRequest {
  method: string;
  headers: ConsentHeaderMap;
  body?: unknown;
}

interface ConsentStateResponse {
  status: number;
  payload: Record<string, unknown>;
  setCookie?: string;
  retryAfterSeconds?: number;
}

const COOKIE_NAME = 'veltor_consent_v2';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 180; // 180 days
const COOKIE_MAX_FUTURE_SKEW_MS = 5 * 60 * 1000;
const MAX_BODY_BYTES = 4_096;
const CONSENT_RATE_WINDOW_MS = 60_000;
const CONSENT_RATE_MAX = 20;
const MAX_RATE_ENTRIES = 500;
const ALLOWED_CONSENT_BODY_KEYS = new Set(['analytics', 'marketing', 'jurisdiction']);

// Ephemeral fallback secret used ONLY on local dev when CONSENT_COOKIE_SECRET is completely unset
const DEV_EPHEMERAL_SECRET = randomBytes(32).toString('hex');

const consentRateMap = new Map<string, { count: number; windowStart: number }>();

function checkConsentRateLimit(ip: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  if (consentRateMap.size >= MAX_RATE_ENTRIES) {
    for (const [k, v] of consentRateMap) {
      if (now - v.windowStart > CONSENT_RATE_WINDOW_MS) {
        consentRateMap.delete(k);
      }
    }
    while (consentRateMap.size >= MAX_RATE_ENTRIES) {
      const oldestKey = consentRateMap.keys().next().value;
      if (!oldestKey) break;
      consentRateMap.delete(oldestKey);
    }
  }

  const entry = consentRateMap.get(ip);
  if (!entry || now - entry.windowStart >= CONSENT_RATE_WINDOW_MS) {
    consentRateMap.set(ip, { count: 1, windowStart: now });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (entry.count >= CONSENT_RATE_MAX) {
    const remainingMs = Math.max(1_000, CONSENT_RATE_WINDOW_MS - (now - entry.windowStart));
    return { allowed: false, retryAfterSeconds: Math.ceil(remainingMs / 1000) };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

function getSigningSecret(): string | null {
  const strong = readStrongEnvSecret('CONSENT_COOKIE_SECRET');
  if (strong) return strong;

  // Fail closed if CONSENT_COOKIE_SECRET is explicitly set but weak/placeholder, or in production
  if (hasConfiguredEnvValue('CONSENT_COOKIE_SECRET') || isProductionRuntime()) {
    return null;
  }

  return DEV_EPHEMERAL_SECRET;
}

function signPayload(encoded: string, secret: string): string {
  return createHmac('sha256', secret).update(encoded, 'utf8').digest('base64url');
}

function verifySignature(encoded: string, sig: string, secret: string): boolean {
  if (!/^[A-Za-z0-9_-]{43}$/.test(sig)) return false;
  const expected = signPayload(encoded, secret);
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function parseCookies(cookieHeader: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key && key !== '__proto__' && key !== 'constructor' && key !== 'prototype') {
      out[key] = val;
    }
  }
  return out;
}

export function parseServerConsentCookie(headers: ConsentHeaderMap): ServerConsentRecord {
  const deniedDefault: ServerConsentRecord = {
    analytics: false,
    marketing: false,
    jurisdiction: 'dach',
    updatedAt: '',
    verified: false,
  };

  const secret = getSigningSecret();
  if (!secret) return deniedDefault;

  const rawCookie = parseCookies(getHeader(headers, 'cookie'))[COOKIE_NAME];
  if (!rawCookie || rawCookie.length > 1024) return deniedDefault;

  const parts = rawCookie.split('.');
  if (parts.length !== 2) return deniedDefault;

  const [encoded, sig] = parts;
  if (!encoded || !sig || !/^[A-Za-z0-9_-]{8,768}$/.test(encoded)) return deniedDefault;
  if (!verifySignature(encoded, sig, secret)) return deniedDefault;

  try {
    const parsed: unknown = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!isPlainObject(parsed)) return deniedDefault;
    if (typeof parsed.analytics !== 'boolean' || typeof parsed.marketing !== 'boolean') {
      return deniedDefault;
    }
    if (
      parsed.jurisdiction !== 'dach' &&
      parsed.jurisdiction !== 'uk' &&
      parsed.jurisdiction !== 'ie'
    ) {
      return deniedDefault;
    }
    if (typeof parsed.updatedAt !== 'string') return deniedDefault;

    const updatedMs = Date.parse(parsed.updatedAt);
    const now = Date.now();
    if (
      !Number.isFinite(updatedMs) ||
      now - updatedMs > COOKIE_MAX_AGE * 1000 ||
      updatedMs - now > COOKIE_MAX_FUTURE_SKEW_MS
    ) {
      return deniedDefault;
    }

    return {
      analytics: parsed.analytics,
      marketing: parsed.marketing,
      jurisdiction: parsed.jurisdiction,
      updatedAt: parsed.updatedAt,
      verified: true,
    };
  } catch {
    return deniedDefault;
  }
}

function buildConsentCookie(
  record: Omit<ServerConsentRecord, 'verified'>,
  host: string,
  secret: string
): string {
  const encoded = Buffer.from(JSON.stringify(record), 'utf8').toString('base64url');
  const sig = signPayload(encoded, secret);
  const attrs = [
    `${COOKIE_NAME}=${encoded}.${sig}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${COOKIE_MAX_AGE}`,
  ];
  if (!isLocalHost(host) || isProductionRuntime()) {
    attrs.push('Secure');
  }
  return attrs.join('; ');
}

export async function handleConsentState({
  method,
  headers,
  body = {},
}: ConsentStateRequest): Promise<ConsentStateResponse> {
  const requestId = createRequestId();

  if (method === 'GET') {
    const secFetchSite = getHeader(headers, 'sec-fetch-site').toLowerCase().trim();
    if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
      return {
        status: 403,
        payload: { ok: false, error: 'Cross-origin request rejected.', requestId },
      };
    }
    const consent = parseServerConsentCookie(headers);
    return { status: 200, payload: { ok: true, consent } };
  }

  if (method !== 'POST') {
    return { status: 405, payload: { ok: false, error: 'Method not allowed.', requestId } };
  }

  if (!hasJsonContentType(headers)) {
    return {
      status: 415,
      payload: { ok: false, error: 'Content-Type must be application/json.', requestId },
    };
  }

  if (!isTrustedSameOrigin(headers, { allowNoneFetchSite: false })) {
    return {
      status: 403,
      payload: { ok: false, error: 'Cross-origin request rejected.', requestId },
    };
  }

  const clientIp = extractTrustedClientIp(headers);
  const rate = checkConsentRateLimit(clientIp);
  if (!rate.allowed) {
    return {
      status: 429,
      retryAfterSeconds: rate.retryAfterSeconds,
      payload: { ok: false, error: 'Too many requests. Please try again shortly.', requestId },
    };
  }

  if (!isPlainObject(body)) {
    return { status: 400, payload: { ok: false, error: 'Invalid JSON payload.', requestId } };
  }

  const unexpectedKeys = findUnexpectedOrForbiddenKeys(body, ALLOWED_CONSENT_BODY_KEYS);
  if (unexpectedKeys.length > 0) {
    return { status: 400, payload: { ok: false, error: 'Unexpected request fields.', requestId } };
  }

  // Strict boolean check prevents "false" strings from truthily enabling tracking
  if (typeof body.analytics !== 'boolean' || typeof body.marketing !== 'boolean') {
    return {
      status: 400,
      payload: { ok: false, error: 'Consent flags must be explicit boolean values.', requestId },
    };
  }

  const rawJur = typeof body.jurisdiction === 'string' ? body.jurisdiction.trim().toLowerCase() : '';
  if (rawJur !== 'dach' && rawJur !== 'uk' && rawJur !== 'ie') {
    return {
      status: 400,
      payload: { ok: false, error: 'Invalid jurisdiction value.', requestId },
    };
  }

  const secret = getSigningSecret();
  if (!secret) {
    return {
      status: 503,
      payload: {
        ok: false,
        error: 'Consent verification is temporarily unavailable.',
        requestId,
      },
    };
  }

  const record: Omit<ServerConsentRecord, 'verified'> = {
    analytics: body.analytics,
    marketing: body.marketing,
    jurisdiction: rawJur,
    updatedAt: new Date().toISOString(),
  };

  const host = getHeader(headers, 'host');
  const setCookie = buildConsentCookie(record, host, secret);

  return {
    status: 200,
    setCookie,
    payload: {
      ok: true,
      consent: {
        ...record,
        verified: true,
      },
    },
  };
}

interface VercelReq {
  method?: string;
  headers: ConsentHeaderMap;
  body?: unknown;
}

interface VercelRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (data: unknown) => void };
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Vary', 'Origin, Cookie');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  let parsedBody: unknown = {};
  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
      res.status(413).json({ ok: false, error: 'Payload too large.' });
      return;
    }
    try {
      const parsed: unknown = JSON.parse(req.body || '{}');
      if (!isPlainObject(parsed)) {
        res.status(400).json({ ok: false, error: 'Invalid JSON payload.' });
        return;
      }
      parsedBody = parsed;
    } catch {
      res.status(400).json({ ok: false, error: 'Malformed JSON body.' });
      return;
    }
  } else if (req.body !== undefined) {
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

  const result = await handleConsentState({
    method: req.method || 'GET',
    headers: req.headers,
    body: parsedBody,
  });

  if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
    res.setHeader('Retry-After', String(result.retryAfterSeconds));
  }
  if (result.setCookie) {
    res.setHeader('Set-Cookie', result.setCookie);
  }
  res.status(result.status).json(result.payload);
}
