import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export interface ConsentHeaderMap {
  [key: string]: string | string[] | undefined;
}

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
  body?: Record<string, unknown>;
}

interface ConsentStateResponse {
  status: number;
  payload: Record<string, unknown>;
  setCookie?: string;
}

const COOKIE_NAME = 'veltor_consent_v2';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 180; // 180 days
const MAX_BODY_BYTES = 4_096;
const CONSENT_RATE_WINDOW_MS = 60_000;
const CONSENT_RATE_MAX = 20;
const MAX_RATE_ENTRIES = 500;
const ALLOWED_PROD_HOSTS = new Set(['veltorweb.com', 'www.veltorweb.com']);

// Ephemeral fallback secret used ONLY on localhost dev when env var is unset
const DEV_EPHEMERAL_SECRET = randomBytes(32).toString('hex');

const consentRateMap = new Map<string, { count: number; windowStart: number }>();

function getHeader(headers: ConsentHeaderMap, name: string): string {
  const value = headers[name.toLowerCase()] ?? headers[name];
  if (Array.isArray(value)) return value[0] || '';
  return value || '';
}

function isProductionRuntime(): boolean {
  return process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
}

function isLocalHost(host: string): boolean {
  const normalized = host.toLowerCase().split(':')[0];
  return normalized === 'localhost' || normalized === '127.0.0.1';
}

export function extractTrustedClientIp(headers: ConsentHeaderMap): string {
  // Prefer platform-controlled headers on Vercel over client-spoofable leftmost x-forwarded-for
  const realIp = getHeader(headers, 'x-real-ip').trim();
  if (realIp) return realIp;

  const vercelFwd = getHeader(headers, 'x-vercel-forwarded-for').trim();
  if (vercelFwd) return vercelFwd.split(',')[0].trim();

  const forwarded = getHeader(headers, 'x-forwarded-for').trim();
  if (forwarded) {
    const parts = forwarded.split(',').map((p) => p.trim()).filter(Boolean);
    return parts[parts.length - 1] || 'unknown';
  }
  return 'unknown';
}

export function isTrustedSameOrigin(headers: ConsentHeaderMap): boolean {
  const host = getHeader(headers, 'host').toLowerCase().trim();
  if (!host) return false;

  const secFetchSite = getHeader(headers, 'sec-fetch-site').toLowerCase().trim();
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return false;
  }

  const origin = getHeader(headers, 'origin').trim();
  if (origin) {
    try {
      const parsed = new URL(origin);
      const originHost = parsed.host.toLowerCase();
      if (originHost === host) return true;
      if (ALLOWED_PROD_HOSTS.has(originHost) && ALLOWED_PROD_HOSTS.has(host)) return true;
      return false;
    } catch {
      return false;
    }
  }

  // Fallback to Referer when Origin is omitted; fail closed in production if neither matches
  const referer = getHeader(headers, 'referer').trim();
  if (referer) {
    try {
      const parsed = new URL(referer);
      const refHost = parsed.host.toLowerCase();
      return refHost === host || (ALLOWED_PROD_HOSTS.has(refHost) && ALLOWED_PROD_HOSTS.has(host));
    } catch {
      return false;
    }
  }

  return !isProductionRuntime() && isLocalHost(host);
}

export function hasJsonContentType(headers: ConsentHeaderMap): boolean {
  const ct = getHeader(headers, 'content-type').toLowerCase();
  return ct.includes('application/json');
}

function checkConsentRateLimit(ip: string): boolean {
  const now = Date.now();
  if (consentRateMap.size >= MAX_RATE_ENTRIES) {
    for (const [k, v] of consentRateMap) {
      if (now - v.windowStart > CONSENT_RATE_WINDOW_MS) {
        consentRateMap.delete(k);
      }
    }
    if (consentRateMap.size >= MAX_RATE_ENTRIES) {
      const oldestKey = consentRateMap.keys().next().value;
      if (oldestKey) consentRateMap.delete(oldestKey);
    }
  }

  const entry = consentRateMap.get(ip);
  if (!entry || now - entry.windowStart > CONSENT_RATE_WINDOW_MS) {
    consentRateMap.set(ip, { count: 1, windowStart: now });
    return true;
  }
  if (entry.count >= CONSENT_RATE_MAX) return false;
  entry.count += 1;
  return true;
}

function getSigningSecret(): string | null {
  const configured = process.env.CONSENT_COOKIE_SECRET?.trim() || '';
  if (configured.length >= 32) {
    return configured;
  }
  // Fail closed in production if CONSENT_COOKIE_SECRET is missing or weak
  if (isProductionRuntime()) {
    return null;
  }
  return configured || DEV_EPHEMERAL_SECRET;
}

function signPayload(encoded: string, secret: string): string {
  return createHmac('sha256', secret).update(encoded).digest('base64url');
}

function verifySignature(encoded: string, sig: string, secret: string): boolean {
  const expected = signPayload(encoded, secret);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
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
    if (key) out[key] = val;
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

  const dotIdx = rawCookie.indexOf('.');
  if (dotIdx <= 0) return deniedDefault;

  const encoded = rawCookie.slice(0, dotIdx);
  const sig = rawCookie.slice(dotIdx + 1);
  if (!verifySignature(encoded, sig, secret)) return deniedDefault;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as Partial<ServerConsentRecord>;
    const jur =
      parsed.jurisdiction === 'uk' || parsed.jurisdiction === 'ie' || parsed.jurisdiction === 'dach'
        ? parsed.jurisdiction
        : 'dach';

    return {
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      jurisdiction: jur,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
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
  if (!isLocalHost(host)) {
    attrs.push('Secure');
  }
  return attrs.join('; ');
}

export async function handleConsentState({
  method,
  headers,
  body = {},
}: ConsentStateRequest): Promise<ConsentStateResponse> {
  if (method === 'GET') {
    const consent = parseServerConsentCookie(headers);
    return { status: 200, payload: { ok: true, consent } };
  }

  if (method !== 'POST') {
    return { status: 405, payload: { error: 'Method not allowed.' } };
  }

  if (!hasJsonContentType(headers)) {
    return { status: 415, payload: { error: 'Content-Type must be application/json.' } };
  }

  if (!isTrustedSameOrigin(headers)) {
    return { status: 403, payload: { error: 'Cross-origin request rejected.' } };
  }

  const clientIp = extractTrustedClientIp(headers);
  if (!checkConsentRateLimit(clientIp)) {
    return { status: 429, payload: { error: 'Too many requests.' } };
  }

  const secret = getSigningSecret();
  if (!secret) {
    return {
      status: 503,
      payload: {
        ok: false,
        error: 'Consent verification is not configured on this server.',
      },
    };
  }

  const rawJur = String(body.jurisdiction || 'dach').toLowerCase();
  const jurisdiction: 'dach' | 'uk' | 'ie' =
    rawJur === 'uk' || rawJur === 'ie' ? rawJur : 'dach';

  const record = {
    analytics: Boolean(body.analytics),
    marketing: Boolean(body.marketing),
    jurisdiction,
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
  res.setHeader('Vary', 'Origin');

  let parsedBody: Record<string, unknown> = {};
  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
      res.status(413).json({ error: 'Payload too large.' });
      return;
    }
    try {
      const parsed: unknown = JSON.parse(req.body || '{}');
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        res.status(400).json({ error: 'Invalid JSON payload.' });
        return;
      }
      parsedBody = parsed as Record<string, unknown>;
    } catch {
      res.status(400).json({ error: 'Malformed JSON body.' });
      return;
    }
  } else if (req.body !== undefined) {
    if (typeof req.body !== 'object' || req.body === null || Array.isArray(req.body)) {
      res.status(400).json({ error: 'Invalid JSON payload.' });
      return;
    }
    if (Buffer.byteLength(JSON.stringify(req.body), 'utf8') > MAX_BODY_BYTES) {
      res.status(413).json({ error: 'Payload too large.' });
      return;
    }
    parsedBody = req.body as Record<string, unknown>;
  }

  const result = await handleConsentState({
    method: req.method || 'GET',
    headers: req.headers,
    body: parsedBody,
  });

  if (result.setCookie) {
    res.setHeader('Set-Cookie', result.setCookie);
  }
  res.status(result.status).json(result.payload);
}
