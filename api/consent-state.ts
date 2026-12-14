import { createHmac, timingSafeEqual } from 'node:crypto';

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

function getHeader(headers: ConsentHeaderMap, name: string): string {
  const value = headers[name.toLowerCase()] ?? headers[name];
  if (Array.isArray(value)) return value[0] || '';
  return value || '';
}

function checkSameOrigin(headers: ConsentHeaderMap): boolean {
  const origin = getHeader(headers, 'origin');
  const host = getHeader(headers, 'host');
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function getSigningSecret(): string {
  return process.env.CONSENT_COOKIE_SECRET || 'veltor-local-consent-dev-key';
}

function signPayload(encoded: string): string {
  return createHmac('sha256', getSigningSecret()).update(encoded).digest('base64url');
}

function verifySignature(encoded: string, sig: string): boolean {
  const expected = signPayload(encoded);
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

  const rawCookie = parseCookies(getHeader(headers, 'cookie'))[COOKIE_NAME];
  if (!rawCookie) return deniedDefault;

  const dotIdx = rawCookie.indexOf('.');
  if (dotIdx <= 0) return deniedDefault;

  const encoded = rawCookie.slice(0, dotIdx);
  const sig = rawCookie.slice(dotIdx + 1);
  if (!verifySignature(encoded, sig)) return deniedDefault;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as Partial<ServerConsentRecord>;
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

function buildConsentCookie(record: Omit<ServerConsentRecord, 'verified'>, host: string): string {
  const encoded = Buffer.from(JSON.stringify(record), 'utf8').toString('base64url');
  const sig = signPayload(encoded);
  const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1');
  const attrs = [
    `${COOKIE_NAME}=${encoded}.${sig}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${COOKIE_MAX_AGE}`,
  ];
  if (!isLocal) {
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

  if (!checkSameOrigin(headers)) {
    return { status: 403, payload: { error: 'Cross-origin request rejected.' } };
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
  const setCookie = buildConsentCookie(record, host);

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
  const parsedBody =
    typeof req.body === 'string'
      ? (JSON.parse(req.body || '{}') as Record<string, unknown>)
      : ((req.body || {}) as Record<string, unknown>);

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
