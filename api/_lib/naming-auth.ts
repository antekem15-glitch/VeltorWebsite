// Stateless 5-day HMAC-SHA256 invite-token auth for VELTOR Corporate Naming Portal (/namen)
// Domain-separated from onboarding tokens (`veltor:naming:v1:`) so secrets can never cross-authenticate.

import { createHmac, timingSafeEqual } from 'node:crypto';
import type { ApiHeaderMap } from './security.js';

export const NAMING_TOKEN_TTL_DAYS = 5;
export const NAMING_TOKEN_TTL_SECONDS = NAMING_TOKEN_TTL_DAYS * 24 * 60 * 60;
export const NAMING_SESSION_COOKIE = 'veltor_naming_session';

const MIN_SECRET_LENGTH = 32;
const TOKEN_PATTERN = /^(\d{10,12})\.([a-f0-9]{64})$/;
const HMAC_DOMAIN_PREFIX = 'veltor:naming:v1:';

export function readNamingSecret(env: Record<string, string | undefined> = process.env): string | null {
  const candidates = [
    env.NAMING_LINK_SECRET,
    env.LINK_SECRET,
    env.ONBOARDING_TOKEN_SECRET,
    env.CONSENT_SIGNING_SECRET,
    env.WEBHOOK_SIGNING_SECRET,
  ];
  for (const raw of candidates) {
    const trimmed = typeof raw === 'string' ? raw.trim() : '';
    if (trimmed.length >= MIN_SECRET_LENGTH) {
      return trimmed;
    }
  }
  return null;
}

export function signNamingToken(
  secret: string,
  options?: { ttlSeconds?: number; nowMs?: number }
): { token: string; expSec: number; expiresAtIso: string } {
  const cleanSecret = secret.trim();
  if (cleanSecret.length < MIN_SECRET_LENGTH) {
    throw new Error(`Naming link secret must be at least ${MIN_SECRET_LENGTH} characters long.`);
  }
  const nowMs = options?.nowMs !== undefined ? options.nowMs : Date.now();
  const ttlSeconds =
    options?.ttlSeconds !== undefined ? Math.floor(options.ttlSeconds) : NAMING_TOKEN_TTL_SECONDS;
  if (!Number.isSafeInteger(ttlSeconds) || ttlSeconds <= 0) {
    throw new Error('ttlSeconds must be a positive integer.');
  }
  const expSec = Math.floor(nowMs / 1000) + ttlSeconds;
  const sigHex = createHmac('sha256', cleanSecret)
    .update(`${HMAC_DOMAIN_PREFIX}${expSec}`, 'utf8')
    .digest('hex');

  return {
    token: `${expSec}.${sigHex}`,
    expSec,
    expiresAtIso: new Date(expSec * 1000).toISOString(),
  };
}

export function verifyNamingToken(
  rawToken: unknown,
  secret: string | null,
  options?: { nowMs?: number }
): {
  valid: boolean;
  reason: 'ok' | 'missing_secret' | 'invalid_format' | 'invalid_signature' | 'expired';
  expSec?: number;
} {
  const cleanSecret = typeof secret === 'string' ? secret.trim() : '';
  if (cleanSecret.length < MIN_SECRET_LENGTH) {
    return { valid: false, reason: 'missing_secret' };
  }
  if (typeof rawToken !== 'string') {
    return { valid: false, reason: 'invalid_format' };
  }

  const match = TOKEN_PATTERN.exec(rawToken.trim());
  if (!match) {
    return { valid: false, reason: 'invalid_format' };
  }

  const expSec = Number(match[1]);
  const providedSigHex = match[2];
  if (!Number.isSafeInteger(expSec) || expSec <= 0) {
    return { valid: false, reason: 'invalid_format' };
  }

  const expectedSigHex = createHmac('sha256', cleanSecret)
    .update(`${HMAC_DOMAIN_PREFIX}${expSec}`, 'utf8')
    .digest('hex');

  const providedBuf = Buffer.from(providedSigHex, 'hex');
  const expectedBuf = Buffer.from(expectedSigHex, 'hex');
  if (providedBuf.length !== expectedBuf.length || !timingSafeEqual(providedBuf, expectedBuf)) {
    return { valid: false, reason: 'invalid_signature' };
  }

  const nowMs = options?.nowMs !== undefined ? options.nowMs : Date.now();
  const nowSec = Math.floor(nowMs / 1000);
  if (expSec <= nowSec) {
    return { valid: false, reason: 'expired', expSec };
  }

  return { valid: true, reason: 'ok', expSec };
}

function readHeaderValue(headers: ApiHeaderMap | undefined, name: string): string {
  if (!headers) return '';
  const lower = name.toLowerCase();
  for (const [key, val] of Object.entries(headers)) {
    if (key.toLowerCase() !== lower) continue;
    if (typeof val === 'string') return val;
    if (Array.isArray(val) && typeof val[0] === 'string') return val[0];
  }
  return '';
}

export function parseCookieHeader(cookieHeader: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader.trim()) return out;
  for (const part of cookieHeader.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (key) out[key] = val;
  }
  return out;
}

export function buildNamingSessionCookie(
  token: string,
  headers: ApiHeaderMap | undefined,
  options?: { expSec?: number; nowMs?: number }
): string {
  const proto = readHeaderValue(headers, 'x-forwarded-proto').toLowerCase();
  const host = readHeaderValue(headers, 'host').toLowerCase();
  const isLocalDev =
    (host.startsWith('localhost:') || host === 'localhost' || host.startsWith('127.0.0.1')) &&
    proto !== 'https';

  let maxAgeSec = NAMING_TOKEN_TTL_SECONDS;
  if (typeof options?.expSec === 'number' && Number.isSafeInteger(options.expSec)) {
    const nowSec = Math.floor((options.nowMs ?? Date.now()) / 1000);
    maxAgeSec = Math.max(60, Math.min(90 * 24 * 60 * 60, options.expSec - nowSec));
  } else {
    const match = TOKEN_PATTERN.exec(token.trim());
    if (match) {
      const parsedExp = Number(match[1]);
      const nowSec = Math.floor((options?.nowMs ?? Date.now()) / 1000);
      if (Number.isSafeInteger(parsedExp) && parsedExp > nowSec) {
        maxAgeSec = Math.max(60, Math.min(90 * 24 * 60 * 60, parsedExp - nowSec));
      }
    }
  }

  const parts = [
    `${NAMING_SESSION_COOKIE}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${maxAgeSec}`,
  ];
  if (!isLocalDev) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export function isCrossSiteNamingRequest(headers: ApiHeaderMap | undefined): boolean {
  const fetchSite = readHeaderValue(headers, 'sec-fetch-site').trim().toLowerCase();
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return true;
  }
  const origin = readHeaderValue(headers, 'origin').trim();
  const host = readHeaderValue(headers, 'host').trim().toLowerCase();
  if (origin && host) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (originHost !== host) return true;
    } catch {
      return true;
    }
  }
  return false;
}

export function extractNamingToken(
  headers: ApiHeaderMap | undefined,
  body: unknown,
  query?: Record<string, string | string[] | undefined>
): string {
  const headerToken = readHeaderValue(headers, 'x-access-token').trim();
  if (headerToken) return headerToken;

  const cookies = parseCookieHeader(readHeaderValue(headers, 'cookie'));
  const cookieToken = (cookies[NAMING_SESSION_COOKIE] || '').trim();
  if (cookieToken) return cookieToken;

  if (body && typeof body === 'object' && !Array.isArray(body)) {
    const bodyToken = (body as Record<string, unknown>).token;
    if (typeof bodyToken === 'string' && bodyToken.trim()) {
      return bodyToken.trim();
    }
  }

  const rawQueryToken = query?.token;
  if (typeof rawQueryToken === 'string' && rawQueryToken.trim()) {
    return rawQueryToken.trim();
  }

  return '';
}
