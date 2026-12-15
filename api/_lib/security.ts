// Shared API Security & Sharp-Edges Hardening Primitives (VELTOR)
// - Hardcoded HMAC-SHA256 (no algorithm selection footgun)
// - Fail-closed secret strength validation (min 32 chars, entropy floor, no placeholders)
// - Timestamped webhook HMAC signing & timing-safe verification with replay window
// - Strict same-origin / Sec-Fetch-Site CSRF guard & HTTPS enforcement in production
// - SSRF-hardened outbound HTTPS URL validator
// - Safe error redaction (strips URLs, tokens, emails, and internals before logging/alerts)

import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export interface ApiHeaderMap {
  [key: string]: string | string[] | undefined;
}

export const WEBHOOK_SIGNATURE_HEADER = 'x-veltor-signature';
export const WEBHOOK_TIMESTAMP_HEADER = 'x-veltor-timestamp';
export const WEBHOOK_SIGNATURE_VERSION = 'v1';

const ALLOWED_PROD_HOSTS = new Set(['veltorweb.com', 'www.veltorweb.com']);
const MIN_SECRET_LENGTH = 32;
const MIN_SECRET_UNIQUE_CHARS = 10;
const DEFAULT_WEBHOOK_TOLERANCE_SECONDS = 300;
const MAX_WEBHOOK_TOLERANCE_SECONDS = 600;

const WEAK_SECRET_MARKERS = [
  'changeme',
  'replace_me',
  'replace-me',
  'your_secret',
  'your-secret',
  'placeholder',
  'example_secret',
  'example-secret',
  'default_secret',
  'test_secret',
  'secret123',
  'password',
];

const FORBIDDEN_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function getHeader(headers: ApiHeaderMap, name: string): string {
  const lower = name.toLowerCase();
  const value = headers[lower] ?? headers[name];
  if (Array.isArray(value)) return value[0] || '';
  return typeof value === 'string' ? value : '';
}

export function isProductionRuntime(): boolean {
  return process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
}

export function isLocalHost(host: string): boolean {
  const normalized = host.toLowerCase().trim();
  if (normalized.startsWith('[::1]')) {
    const rest = normalized.slice(5);
    return rest === '' || /^:\d{1,5}$/.test(rest);
  }
  const hostname = normalized.split(':')[0];
  return hostname === 'localhost' || hostname === '127.0.0.1';
}

export function isValidHostHeader(host: string): boolean {
  const trimmed = host.trim().toLowerCase();
  if (!trimmed || trimmed.length > 253) return false;
  if (/^\[::1\](?::\d{1,5})?$/.test(trimmed)) return true;
  return /^[a-z0-9](?:[a-z0-9.-]{0,251}[a-z0-9])?(?::\d{1,5})?$/.test(trimmed);
}

export function createRequestId(): string {
  return `req_${randomBytes(6).toString('hex')}`;
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function findUnexpectedOrForbiddenKeys(
  obj: Record<string, unknown>,
  allowedKeys: ReadonlySet<string>
): string[] {
  const bad: string[] = [];
  for (const key of Object.keys(obj)) {
    if (FORBIDDEN_OBJECT_KEYS.has(key) || !allowedKeys.has(key)) {
      bad.push(key);
    }
  }
  return bad;
}

export function hasJsonContentType(headers: ApiHeaderMap): boolean {
  const ct = getHeader(headers, 'content-type').toLowerCase().trim();
  if (!ct) return false;
  const mediaType = ct.split(';')[0]?.trim() || '';
  return mediaType === 'application/json';
}

export function extractTrustedClientIp(headers: ApiHeaderMap): string {
  const normalizeIp = (raw: string): string | null => {
    let candidate = raw.trim().replace(/^\[|\]$/g, '');
    if (!candidate || candidate.length > 64) return null;
    // Strip IPv4-mapped IPv6 prefix so rate-limit keys stay canonical
    if (candidate.toLowerCase().startsWith('::ffff:')) {
      candidate = candidate.slice(7);
    }
    // Strip IPv4 port suffix (e.g. 1.2.3.4:54321)
    if (/^\d{1,3}(?:\.\d{1,3}){3}:\d{1,5}$/.test(candidate)) {
      candidate = candidate.split(':')[0] || candidate;
    }
    // Allow strictly valid IPv4 or IPv6 character set (never arbitrary attacker strings)
    if (!/^[0-9a-fA-F:.]+$/.test(candidate)) return null;
    return candidate.toLowerCase();
  };

  // Prefer platform-controlled headers on Vercel over client-spoofable leftmost x-forwarded-for
  const realIp = normalizeIp(getHeader(headers, 'x-real-ip'));
  if (realIp) return realIp;

  const vercelFwd = getHeader(headers, 'x-vercel-forwarded-for').trim();
  if (vercelFwd) {
    const first = normalizeIp(vercelFwd.split(',')[0] || '');
    if (first) return first;
  }

  const forwarded = getHeader(headers, 'x-forwarded-for').trim();
  if (forwarded) {
    const parts = forwarded
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    const rightmost = normalizeIp(parts[parts.length - 1] || '');
    if (rightmost) return rightmost;
  }

  return 'unknown';
}

export function isTrustedSameOrigin(
  headers: ApiHeaderMap,
  options: { allowNoneFetchSite?: boolean } = {}
): boolean {
  const host = getHeader(headers, 'host').toLowerCase().trim();
  if (!isValidHostHeader(host)) return false;

  const prod = isProductionRuntime();
  const secFetchSite = getHeader(headers, 'sec-fetch-site').toLowerCase().trim();
  if (secFetchSite) {
    const allowedFetchSite =
      secFetchSite === 'same-origin' || (options.allowNoneFetchSite === true && secFetchSite === 'none');
    if (!allowedFetchSite) return false;
  }

  const matchesHost = (candidateUrl: string): boolean => {
    try {
      const parsed = new URL(candidateUrl);
      if (prod && parsed.protocol !== 'https:') return false;
      if (!prod && parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
      const parsedHost = parsed.host.toLowerCase();
      if (parsedHost === host) return true;
      if (ALLOWED_PROD_HOSTS.has(parsedHost) && ALLOWED_PROD_HOSTS.has(host)) return true;
      return false;
    } catch {
      return false;
    }
  };

  const origin = getHeader(headers, 'origin').trim();
  if (origin) {
    return matchesHost(origin);
  }

  // Fallback to Referer when Origin is omitted; fail closed in production if neither matches
  const referer = getHeader(headers, 'referer').trim();
  if (referer) {
    return matchesHost(referer);
  }

  return !prod && isLocalHost(host);
}

export function isStrongSecret(value: string | undefined): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.length < MIN_SECRET_LENGTH) return false;
  if (new Set(trimmed).size < MIN_SECRET_UNIQUE_CHARS) return false;
  const lower = trimmed.toLowerCase();
  if (WEAK_SECRET_MARKERS.some((marker) => lower.includes(marker))) return false;
  return true;
}

export function readStrongEnvSecret(envVarName: string): string | null {
  const raw = process.env[envVarName];
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!isStrongSecret(trimmed)) return null;
  return trimmed;
}

export function hasConfiguredEnvValue(envVarName: string): boolean {
  const raw = process.env[envVarName];
  return typeof raw === 'string' && raw.trim().length > 0;
}

export function isSafeOutboundHttpsUrl(rawUrl: string | undefined): rawUrl is string {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) return false;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;

    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (!host || !host.includes('.')) {
      // Also reject bare hostnames & IPv6 loopback/ULA without dots
      return false;
    }

    // Block loopback, link-local, metadata, private IPv4/IPv6, CGNAT, and internal suffixes
    if (
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(host) ||
      host.startsWith('::ffff:') ||
      host.startsWith('fc') ||
      host.startsWith('fd') ||
      host.startsWith('fe80:')
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

export interface SignedWebhookHeaders {
  'X-Veltor-Timestamp': string;
  'X-Veltor-Signature': string;
  'X-Veltor-Signature-Version': string;
}

/**
 * Signs an exact raw JSON payload using hardcoded HMAC-SHA256 over `${timestamp}.${rawBody}`.
 * Fail-closed: throws if secret does not meet minimum strength requirements.
 */
export function signWebhookPayload(
  rawBody: string,
  secret: string,
  nowUnixSeconds: number = Math.floor(Date.now() / 1000)
): SignedWebhookHeaders {
  if (!isStrongSecret(secret)) {
    throw new Error('Webhook signing secret does not meet minimum strength requirements.');
  }
  if (!Number.isSafeInteger(nowUnixSeconds) || nowUnixSeconds <= 0) {
    throw new Error('Invalid signing timestamp.');
  }

  const timestamp = String(nowUnixSeconds);
  const digest = createHmac('sha256', secret.trim())
    .update(`${timestamp}.${rawBody}`, 'utf8')
    .digest('hex');

  return {
    'X-Veltor-Timestamp': timestamp,
    'X-Veltor-Signature': `${WEBHOOK_SIGNATURE_VERSION}=${digest}`,
    'X-Veltor-Signature-Version': WEBHOOK_SIGNATURE_VERSION,
  };
}

export interface VerifyWebhookInput {
  rawBody: string;
  signatureHeader: string;
  timestampHeader: string;
  secret: string | null | undefined;
  toleranceSeconds?: number;
  nowUnixSeconds?: number;
}

export interface VerifyWebhookResult {
  valid: boolean;
  reason:
    | 'ok'
    | 'unconfigured_secret'
    | 'invalid_tolerance'
    | 'invalid_timestamp'
    | 'timestamp_out_of_window'
    | 'invalid_signature_format'
    | 'signature_mismatch';
}

/**
 * Verifies a timestamped HMAC-SHA256 webhook signature fail-closed using constant-time digest comparison.
 * Rejects empty/weak secrets, invalid/zero tolerances, partial numeric timestamps, replay windows, and malformed hex.
 */
export function verifyWebhookSignature({
  rawBody,
  signatureHeader,
  timestampHeader,
  secret,
  toleranceSeconds = DEFAULT_WEBHOOK_TOLERANCE_SECONDS,
  nowUnixSeconds = Math.floor(Date.now() / 1000),
}: VerifyWebhookInput): VerifyWebhookResult {
  const normalizedSecret = secret ?? undefined;
  if (!isStrongSecret(normalizedSecret)) {
    return { valid: false, reason: 'unconfigured_secret' };
  }

  if (
    !Number.isSafeInteger(toleranceSeconds) ||
    toleranceSeconds <= 0 ||
    toleranceSeconds > MAX_WEBHOOK_TOLERANCE_SECONDS
  ) {
    return { valid: false, reason: 'invalid_tolerance' };
  }

  const trimmedTs = timestampHeader.trim();
  if (!/^[1-9][0-9]{8,12}$/.test(trimmedTs)) {
    return { valid: false, reason: 'invalid_timestamp' };
  }
  const parsedTs = Number(trimmedTs);
  if (!Number.isSafeInteger(parsedTs)) {
    return { valid: false, reason: 'invalid_timestamp' };
  }

  if (Math.abs(nowUnixSeconds - parsedTs) > toleranceSeconds) {
    return { valid: false, reason: 'timestamp_out_of_window' };
  }

  const trimmedSig = signatureHeader.trim();
  const sigMatch = /^v1=([0-9a-f]{64})$/.exec(trimmedSig);
  if (!sigMatch?.[1]) {
    return { valid: false, reason: 'invalid_signature_format' };
  }

  const providedDigest = Buffer.from(sigMatch[1], 'hex');
  const expectedDigest = createHmac('sha256', normalizedSecret.trim())
    .update(`${trimmedTs}.${rawBody}`, 'utf8')
    .digest();

  if (providedDigest.length !== expectedDigest.length) {
    return { valid: false, reason: 'signature_mismatch' };
  }

  if (!timingSafeEqual(providedDigest, expectedDigest)) {
    return { valid: false, reason: 'signature_mismatch' };
  }

  return { valid: true, reason: 'ok' };
}

/**
 * Sanitizes internal errors for server logs and ops alerts so secrets, URLs, emails, and stack traces never leak.
 */
export function sanitizeInternalError(error: unknown): { errorClass: string; summary: string } {
  const errorClass = error instanceof Error && error.name ? error.name : 'UnknownError';
  const rawMessage = error instanceof Error ? error.message : 'Unexpected server failure';
  const redacted = rawMessage
    .replace(/https?:\/\/[^\s"'<>]+/gi, '[redacted-url]')
    .replace(/\bBearer\s+[A-Za-z0-9._~+/-]+=*/gi, 'Bearer [redacted]')
    .replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, '[redacted-jwt]')
    .replace(/\b(?:re|sk|pk|whsec|sb)_[A-Za-z0-9_-]{8,}\b/gi, '[redacted-key]')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]')
    .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);

  return {
    errorClass: errorClass.replace(/[^A-Za-z0-9_]/g, '').slice(0, 48) || 'Error',
    summary: redacted || 'Unexpected server failure',
  };
}
