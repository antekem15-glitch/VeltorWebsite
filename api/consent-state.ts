import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import {
  checkSharedRateLimit,
  createRequestId,
  extractTrustedClientIp,
  findUnexpectedOrForbiddenKeys,
  getHeader,
  hasConfiguredEnvValue,
  hasJsonContentType,
  hashIpForAudit,
  isLocalHost,
  isPlainObject,
  isProductionRuntime,
  isTrustedSameOrigin,
  readStrongEnvSecret,
  resolveAllowedCorsOrigin,
  type ApiHeaderMap,
} from './_lib/security.js';

export type ConsentHeaderMap = ApiHeaderMap;

export { extractTrustedClientIp, hasJsonContentType, isTrustedSameOrigin };

export interface ServerConsentRecord {
  analytics: boolean;
  marketing: boolean;
  jurisdiction: 'dach' | 'uk' | 'ie'| 'us';
  updatedAt: string;
  verified: boolean;
  keyVersion?: 'current' | 'previous';
  migratedFromLegacy?: boolean;
}

interface ConsentStateRequest {
  method: string;
  headers: ConsentHeaderMap;
  body?: unknown;
  remoteAddress?: string;
  nowMs?: number;
}

interface ConsentStateResponse {
  status: number;
  payload: Record<string, unknown>;
  setCookies?: string[];
  setCookie?: string;
  retryAfterSeconds?: number;
  corsOrigin?: string | null;
}

export const HOST_COOKIE_NAME = '__Host-veltor_consent_v2';
export const LEGACY_COOKIE_NAME = 'veltor_consent_v2';
export const LEGACY_MIGRATION_CUTOFF_MS = Date.parse('2026-12-30T00:00:00.000Z');

const COOKIE_MAX_AGE = 60 * 60 * 24 * 180; // 180 days
const COOKIE_MAX_FUTURE_SKEW_MS = 5 * 60 * 1000;
const MAX_BODY_BYTES = 4_096;
const CONSENT_RATE_WINDOW_SECONDS = 60;
const CONSENT_RATE_MAX = 20;
const ALLOWED_CONSENT_BODY_KEYS = new Set(['analytics', 'marketing', 'jurisdiction']);

// Ephemeral fallback secret used ONLY on local dev when no signing secret env var is set
const DEV_EPHEMERAL_SECRET = randomBytes(32).toString('hex');

interface SigningKeyRing {
  current: string;
  previous: string | null;
}

function getSigningKeyRing(): SigningKeyRing | null {
  const configuredPrimaryName = hasConfiguredEnvValue('CONSENT_SIGNING_SECRET')
    ? 'CONSENT_SIGNING_SECRET'
    : hasConfiguredEnvValue('CONSENT_COOKIE_SECRET')
      ? 'CONSENT_COOKIE_SECRET'
      : null;

  const current =
    readStrongEnvSecret('CONSENT_SIGNING_SECRET') || readStrongEnvSecret('CONSENT_COOKIE_SECRET');
  const previous = readStrongEnvSecret('CONSENT_SIGNING_SECRET_PREVIOUS');

  if (current) {
    return { current, previous };
  }

  // Fail closed if a signing secret env var is configured but weak, or in production
  if (configuredPrimaryName !== null || isProductionRuntime()) {
    return null;
  }

  return { current: DEV_EPHEMERAL_SECRET, previous: null };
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

interface ParsedCookieOutcome {
  record: ServerConsentRecord;
  needsResign: boolean;
  sawLegacyUnsignedOrInvalid: boolean;
  sawLegacyCookie: boolean;
}

function inspectServerConsentCookie(
  headers: ConsentHeaderMap,
  nowMs: number = Date.now()
): ParsedCookieOutcome {
  const deniedDefault: ServerConsentRecord = {
    analytics: false,
    marketing: false,
    jurisdiction: 'dach',
    updatedAt: '',
    verified: false,
  };

  const keyRing = getSigningKeyRing();
  if (!keyRing) {
    return {
      record: deniedDefault,
      needsResign: false,
      sawLegacyUnsignedOrInvalid: false,
      sawLegacyCookie: false,
    };
  }

  const cookies = parseCookies(getHeader(headers, 'cookie'));
  const hostVal = cookies[HOST_COOKIE_NAME];
  const legacyVal = cookies[LEGACY_COOKIE_NAME];
  const rawCookie = hostVal || legacyVal;
  const fromLegacyName = !hostVal && Boolean(legacyVal);

  if (!rawCookie || rawCookie.length > 1024) {
    return {
      record: deniedDefault,
      needsResign: false,
      sawLegacyUnsignedOrInvalid: Boolean(rawCookie && rawCookie.length > 1024),
      sawLegacyCookie: fromLegacyName,
    };
  }

  const parts = rawCookie.split('.');
  if (parts.length !== 2) {
    return {
      record: deniedDefault,
      needsResign: false,
      sawLegacyUnsignedOrInvalid: true,
      sawLegacyCookie: fromLegacyName,
    };
  }

  const [encoded, sig] = parts;
  if (!encoded || !sig || !/^[A-Za-z0-9_-]{8,768}$/.test(encoded)) {
    return {
      record: deniedDefault,
      needsResign: false,
      sawLegacyUnsignedOrInvalid: true,
      sawLegacyCookie: fromLegacyName,
    };
  }

  let matchedKey: 'current' | 'previous' | null = null;
  if (verifySignature(encoded, sig, keyRing.current)) {
    matchedKey = 'current';
  } else if (keyRing.previous && verifySignature(encoded, sig, keyRing.previous)) {
    matchedKey = 'previous';
  }

  if (!matchedKey) {
    return {
      record: deniedDefault,
      needsResign: false,
      sawLegacyUnsignedOrInvalid: true,
      sawLegacyCookie: fromLegacyName,
    };
  }

  try {
    const parsed: unknown = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!isPlainObject(parsed)) {
      return {
        record: deniedDefault,
        needsResign: false,
        sawLegacyUnsignedOrInvalid: true,
        sawLegacyCookie: fromLegacyName,
      };
    }
    if (typeof parsed.analytics !== 'boolean' || typeof parsed.marketing !== 'boolean') {
      return {
        record: deniedDefault,
        needsResign: false,
        sawLegacyUnsignedOrInvalid: true,
        sawLegacyCookie: fromLegacyName,
      };
    }
    if (
      parsed.jurisdiction !== 'dach' &&
      parsed.jurisdiction !== 'uk' &&
      parsed.jurisdiction !== 'ie' &&
      parsed.jurisdiction !== 'us'
    ) {
      return {
        record: deniedDefault,
        needsResign: false,
        sawLegacyUnsignedOrInvalid: true,
        sawLegacyCookie: fromLegacyName,
      };
    }
    if (typeof parsed.updatedAt !== 'string') {
      return {
        record: deniedDefault,
        needsResign: false,
        sawLegacyUnsignedOrInvalid: true,
        sawLegacyCookie: fromLegacyName,
      };
    }

    const updatedMs = Date.parse(parsed.updatedAt);
    if (
      !Number.isFinite(updatedMs) ||
      nowMs - updatedMs > COOKIE_MAX_AGE * 1000 ||
      updatedMs - nowMs > COOKIE_MAX_FUTURE_SKEW_MS
    ) {
      return {
        record: deniedDefault,
        needsResign: false,
        sawLegacyUnsignedOrInvalid: true,
        sawLegacyCookie: fromLegacyName,
      };
    }

    const host = getHeader(headers, 'host');
    const expectsHostPrefix = isProductionRuntime() || !isLocalHost(host);
    const inMigrationWindow = nowMs <= LEGACY_MIGRATION_CUTOFF_MS;

    // After the 14-day migration window, reject legacy non-__Host- cookie names on HTTPS/production
    if (fromLegacyName && expectsHostPrefix && !inMigrationWindow) {
      return {
        record: deniedDefault,
        needsResign: false,
        sawLegacyUnsignedOrInvalid: true,
        sawLegacyCookie: true,
      };
    }

    const schemaVersion = parsed.v === 2 ? 2 : 1;
    const needsResign =
      matchedKey === 'previous' ||
      (fromLegacyName && expectsHostPrefix) ||
      schemaVersion !== 2;

    return {
      record: {
        analytics: parsed.analytics,
        marketing: parsed.marketing,
        jurisdiction: parsed.jurisdiction,
        updatedAt: parsed.updatedAt,
        verified: true,
        keyVersion: matchedKey,
        migratedFromLegacy: fromLegacyName,
      },
      needsResign,
      sawLegacyUnsignedOrInvalid: false,
      sawLegacyCookie: fromLegacyName,
    };
  } catch {
    return {
      record: deniedDefault,
      needsResign: false,
      sawLegacyUnsignedOrInvalid: true,
      sawLegacyCookie: fromLegacyName,
    };
  }
}

export function parseServerConsentCookie(
  headers: ConsentHeaderMap,
  nowMs: number = Date.now()
): ServerConsentRecord {
  return inspectServerConsentCookie(headers, nowMs).record;
}

function buildConsentCookies(
  record: {
    analytics: boolean;
    marketing: boolean;
    jurisdiction: 'dach' | 'uk' | 'ie'| 'us';
    updatedAt: string;
  },
  host: string,
  secret: string,
  clearLegacyCookie: boolean
): string[] {
  const signedPayload = {
    v: 2,
    kid: 'current',
    analytics: record.analytics,
    marketing: record.marketing,
    jurisdiction: record.jurisdiction,
    updatedAt: record.updatedAt,
  };
  const encoded = Buffer.from(JSON.stringify(signedPayload), 'utf8').toString('base64url');
  const sig = signPayload(encoded, secret);

  const useHostPrefix = isProductionRuntime() || !isLocalHost(host);
  const cookieName = useHostPrefix ? HOST_COOKIE_NAME : LEGACY_COOKIE_NAME;
  const attrs = [
    `${cookieName}=${encoded}.${sig}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${COOKIE_MAX_AGE}`,
  ];
  if (useHostPrefix) {
    attrs.push('Secure');
  }

  const out = [attrs.join('; ')];
  if (useHostPrefix && clearLegacyCookie) {
    out.push(`${LEGACY_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=0`);
  }
  return out;
}

export async function handleConsentState({
  method,
  headers,
  body = {},
  remoteAddress,
  nowMs = Date.now(),
}: ConsentStateRequest): Promise<ConsentStateResponse> {
  const requestId = createRequestId();
  const corsOrigin = resolveAllowedCorsOrigin(headers);

  if (method === 'GET') {
    const secFetchSite = getHeader(headers, 'sec-fetch-site').toLowerCase().trim();
    if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
      return {
        status: 403,
        corsOrigin,
        payload: { ok: false, error: 'Cross-origin request rejected.', requestId },
      };
    }

    const clientIp = extractTrustedClientIp(headers, remoteAddress);
    const keyRing = getSigningKeyRing();
    const outcome = inspectServerConsentCookie(headers, nowMs);
    const host = getHeader(headers, 'host');
    const afterMigrationCutoff = nowMs > LEGACY_MIGRATION_CUTOFF_MS;

    // Log legacy cookie reads with HMAC-hashed IP only (zero raw IP or PII)
    if (outcome.sawLegacyCookie && keyRing) {
      console.info('[veltor-consent-legacy-read]', {
        requestId,
        ipHash: hashIpForAudit(clientIp, keyRing.current),
        verified: outcome.record.verified,
        afterCutoff: afterMigrationCutoff,
      });
    }

    // After the 14-day migration window, reject unsigned/malformed/legacy cookies with 400 and expire them
    if (outcome.sawLegacyUnsignedOrInvalid && afterMigrationCutoff) {
      const clearAttrs = isProductionRuntime() || !isLocalHost(host)
        ? 'Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=0'
        : 'Path=/; HttpOnly; SameSite=Lax; Max-Age=0';
      return {
        status: 400,
        corsOrigin,
        setCookies: [`${LEGACY_COOKIE_NAME}=; ${clearAttrs}`],
        setCookie: `${LEGACY_COOKIE_NAME}=; ${clearAttrs}`,
        payload: {
          ok: false,
          error: 'Invalid or expired consent cookie. Please re-confirm your preferences.',
          requestId,
        },
      };
    }

    // Automatically re-sign cookies verified on previous key or legacy cookie name during migration window
    let setCookies: string[] | undefined;
    if (outcome.record.verified && outcome.needsResign && keyRing) {
      setCookies = buildConsentCookies(
        {
          analytics: outcome.record.analytics,
          marketing: outcome.record.marketing,
          jurisdiction: outcome.record.jurisdiction,
          updatedAt: outcome.record.updatedAt,
        },
        host,
        keyRing.current,
        outcome.sawLegacyCookie
      );
    }

    return {
      status: 200,
      corsOrigin,
      setCookies,
      setCookie: setCookies?.[0],
      payload: {
        ok: true,
        consent: {
          analytics: outcome.record.analytics,
          marketing: outcome.record.marketing,
          jurisdiction: outcome.record.jurisdiction,
          updatedAt: outcome.record.updatedAt,
          verified: outcome.record.verified,
        },
      },
    };
  }

  if (method !== 'POST') {
    return { status: 405, corsOrigin, payload: { ok: false, error: 'Method not allowed.', requestId } };
  }

  if (!hasJsonContentType(headers)) {
    return {
      status: 415,
      corsOrigin,
      payload: { ok: false, error: 'Content-Type must be application/json.', requestId },
    };
  }

  if (!isTrustedSameOrigin(headers, { allowNoneFetchSite: false })) {
    return {
      status: 403,
      corsOrigin,
      payload: { ok: false, error: 'Cross-origin request rejected.', requestId },
    };
  }

  const clientIp = extractTrustedClientIp(headers, remoteAddress);
  const rate = await checkSharedRateLimit({
    namespace: 'consent',
    ip: clientIp,
    windowSeconds: CONSENT_RATE_WINDOW_SECONDS,
    maxRequests: CONSENT_RATE_MAX,
  });
  if (!rate.allowed) {
    return {
      status: 429,
      corsOrigin,
      retryAfterSeconds: rate.retryAfterSeconds,
      payload: { ok: false, error: 'Too many requests. Please try again shortly.', requestId },
    };
  }

  if (!isPlainObject(body)) {
    return { status: 400, corsOrigin, payload: { ok: false, error: 'Invalid JSON payload.', requestId } };
  }

  const unexpectedKeys = findUnexpectedOrForbiddenKeys(body, ALLOWED_CONSENT_BODY_KEYS);
  if (unexpectedKeys.length > 0) {
    return {
      status: 400,
      corsOrigin,
      payload: { ok: false, error: 'Unexpected request fields.', requestId },
    };
  }

  if (typeof body.analytics !== 'boolean' || typeof body.marketing !== 'boolean') {
    return {
      status: 400,
      corsOrigin,
      payload: { ok: false, error: 'Consent flags must be explicit boolean values.', requestId },
    };
  }

  const rawJur = typeof body.jurisdiction === 'string' ? body.jurisdiction.trim().toLowerCase() : '';
  if (rawJur !== 'dach' && rawJur !== 'uk' && rawJur !== 'ie' && rawJur !== 'us') {
    return {
      status: 400,
      corsOrigin,
      payload: { ok: false, error: 'Invalid jurisdiction value.', requestId },
    };
  }

  const keyRing = getSigningKeyRing();
  if (!keyRing) {
    return {
      status: 503,
      corsOrigin,
      payload: {
        ok: false,
        error: 'Consent verification is temporarily unavailable.',
        requestId,
      },
    };
  }

  const record = {
    analytics: body.analytics,
    marketing: body.marketing,
    jurisdiction: rawJur as 'dach' | 'uk' | 'ie'| 'us',
    updatedAt: new Date(nowMs).toISOString(),
  };

  const host = getHeader(headers, 'host');
  const setCookies = buildConsentCookies(record, host, keyRing.current, true);

  return {
    status: 200,
    corsOrigin,
    setCookies,
    setCookie: setCookies[0],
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
  socket?: { remoteAddress?: string };
}

interface VercelRes {
  setHeader: (name: string, value: string | string[]) => void;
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
    remoteAddress: req.socket?.remoteAddress,
  });

  if (result.corsOrigin === 'https://veltorweb.com') {
    res.setHeader('Access-Control-Allow-Origin', 'https://veltorweb.com');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  } else if (result.corsOrigin === 'https://www.veltorweb.com') {
    res.setHeader('Access-Control-Allow-Origin', 'https://www.veltorweb.com');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
    res.setHeader('Retry-After', String(result.retryAfterSeconds));
  }
  if (result.setCookies && result.setCookies.length > 0) {
    res.setHeader('Set-Cookie', result.setCookies);
  }
  res.status(result.status).json(result.payload);
}
