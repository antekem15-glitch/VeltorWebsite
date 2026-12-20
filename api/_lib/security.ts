// Shared API Security & Sharp-Edges Hardening Primitives (VELTOR)
// - Hardcoded HMAC-SHA256 signing & timing-safe verification (webhooks + RFC-8058 unsubscribe tokens)
// - Fail-closed secret strength validation (min 32 chars, entropy floor, no placeholders)
// - Trusted-proxy IP extraction (Vercel edge / explicit TRUST_PROXY_HOPS / socket remoteAddress)
// - Strict exact-origin / Sec-Fetch-Site CSRF & explicit CORS origin allowlist helper
// - SSRF-hardened outbound HTTPS URL validator with IPv4/IPv6 CIDR blocklist + pre/post-connection DNS verification
// - Shared atomic Upstash Redis Lua rate limiter with bounded per-isolate fallback
// - Email header sanitizer & PII/secret-redacting internal error sanitizer

import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { lookup as dnsLookup } from 'node:dns/promises';
import { isIP } from 'node:net';

export interface ApiHeaderMap {
  [key: string]: string | string[] | undefined;
}

export const WEBHOOK_SIGNATURE_HEADER = 'x-veltor-signature';
export const WEBHOOK_TIMESTAMP_HEADER = 'x-veltor-timestamp';
export const WEBHOOK_SIGNATURE_VERSION = 'v1';

const ALLOWED_PROD_HOSTS = new Set([
  'veltorcore.com',
  'www.veltorcore.com',
  'veltorweb.com',
  'www.veltorweb.com',
]);
const ALLOWED_PROD_ORIGINS = new Set([
  'https://veltorcore.com',
  'https://www.veltorcore.com',
  'https://veltorweb.com',
  'https://www.veltorweb.com',
]);
const MIN_SECRET_LENGTH = 32;
const MIN_SECRET_UNIQUE_CHARS = 10;
const DEFAULT_WEBHOOK_TOLERANCE_SECONDS = 300;
const MAX_WEBHOOK_TOLERANCE_SECONDS = 600;
const MAX_FALLBACK_RATE_ENTRIES = 500;
const OUTBOUND_TIMEOUT_MS = 5_000;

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

const BLOCKED_EXACT_HOSTS = new Set([
  'localhost',
  'metadata.google.internal',
  'metadata.goog',
  'metadata.aws.internal',
  'instance-data',
]);

const ATOMIC_RATE_LIMIT_LUA =
  "local c = redis.call('INCR', KEYS[1]); if c == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end; local t = redis.call('TTL', KEYS[1]); if t < 0 then redis.call('EXPIRE', KEYS[1], ARGV[1]); t = tonumber(ARGV[1]) end; return {c, t}";

const fallbackRateStore = new Map<string, { count: number; windowStart: number }>();

type DnsLookupFn = (hostname: string) => Promise<Array<{ address: string; family: number }>>;

let activeDnsLookup: DnsLookupFn = async (hostname: string) =>
  dnsLookup(hostname, { all: true, verbatim: true });

export function setDnsLookupForTesting(fn: DnsLookupFn | null): void {
  activeDnsLookup = fn ?? (async (hostname: string) => dnsLookup(hostname, { all: true, verbatim: true }));
}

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

export function sha256Hex(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

export function hashIpForAudit(ip: string, secret: string): string {
  return createHmac('sha256', secret).update(`ip:${ip}`, 'utf8').digest('hex').slice(0, 16);
}

export function sanitizeHeaderValue(value: unknown, maxLength = 200): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength);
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

function normalizeIpCandidate(raw: string | undefined): string | null {
  if (typeof raw !== 'string') return null;
  let candidate = raw.trim().replace(/^\[|\]$/g, '');
  if (!candidate || candidate.length > 64) return null;
  if (candidate.toLowerCase().startsWith('::ffff:')) {
    candidate = candidate.slice(7);
  }
  if (/^\d{1,3}(?:\.\d{1,3}){3}:\d{1,5}$/.test(candidate)) {
    candidate = candidate.split(':')[0] || candidate;
  }
  if (isIP(candidate) === 0) return null;
  return candidate.toLowerCase();
}

/**
 * Trusted-proxy IP extraction:
 * - On Vercel (VERCEL=1): platform overwrites x-vercel-forwarded-for & x-real-ip at edge.
 * - With explicit TRUST_PROXY_HOPS (1..5): uses Nth hop from right of x-forwarded-for.
 * - Otherwise (direct Node / untrusted proxy): uses TCP socket remoteAddress so callers cannot spoof IP headers.
 */
export function extractTrustedClientIp(
  headers: ApiHeaderMap,
  socketRemoteAddress?: string
): string {
  if (process.env.VERCEL === '1') {
    const vercelFwd = getHeader(headers, 'x-vercel-forwarded-for').trim();
    if (vercelFwd) {
      const first = normalizeIpCandidate(vercelFwd.split(',')[0]);
      if (first) return first;
    }
    const realIp = normalizeIpCandidate(getHeader(headers, 'x-real-ip'));
    if (realIp) return realIp;
  }

  const hopsRaw = process.env.TRUST_PROXY_HOPS?.trim();
  if (hopsRaw && /^[1-5]$/.test(hopsRaw)) {
    const hops = Number(hopsRaw);
    const forwarded = getHeader(headers, 'x-forwarded-for').trim();
    if (forwarded) {
      const parts = forwarded
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      const idx = Math.max(0, parts.length - hops);
      const trustedHop = normalizeIpCandidate(parts[idx]);
      if (trustedHop) return trustedHop;
    }
  }

  const directSocketIp = normalizeIpCandidate(socketRemoteAddress);
  if (directSocketIp) return directSocketIp;

  return 'direct-unknown';
}

/**
 * Strict exact-origin allowlist check (no substring .includes() matching).
 */
export function resolveAllowedCorsOrigin(headers: ApiHeaderMap): string | null {
  const origin = getHeader(headers, 'origin').trim();
  if (!origin) return null;
  const host = getHeader(headers, 'host').toLowerCase().trim();
  if (!isValidHostHeader(host)) return null;

  try {
    const parsed = new URL(origin);
    if (isProductionRuntime()) {
      if (parsed.protocol !== 'https:') return null;
      if (ALLOWED_PROD_ORIGINS.has(parsed.origin) && ALLOWED_PROD_HOSTS.has(host)) {
        return parsed.origin;
      }
      if (parsed.host.toLowerCase() === host) {
        return parsed.origin;
      }
      return null;
    }
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.host.toLowerCase() === host) {
      return parsed.origin;
    }
    return null;
  } catch {
    return null;
  }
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

  const matchesExactOrigin = (candidateUrl: string): boolean => {
    try {
      const parsed = new URL(candidateUrl);
      if (prod && parsed.protocol !== 'https:') return false;
      if (!prod && parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
      const parsedHost = parsed.host.toLowerCase();
      if (parsedHost === host) return true;
      if (ALLOWED_PROD_ORIGINS.has(parsed.origin) && ALLOWED_PROD_HOSTS.has(host)) return true;
      return false;
    } catch {
      return false;
    }
  };

  const origin = getHeader(headers, 'origin').trim();
  if (origin) {
    return matchesExactOrigin(origin);
  }

  const referer = getHeader(headers, 'referer').trim();
  if (referer) {
    return matchesExactOrigin(referer);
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

/**
 * Supports both modern Supabase Secret Keys (`sb_secret_...`, non-JWT) and legacy `service_role` JWTs (`eyJ...`).
 * Modern `sb_secret_...` keys must ONLY be sent in the `apikey` header (never as `Authorization: Bearer`).
 */
export function readSupabaseServerKey(): string {
  return (
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    ''
  );
}

export function buildSupabaseServerHeaders(
  supabaseKey: string,
  extra: Record<string, string> = {}
): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: supabaseKey,
    ...extra,
  };
  if (!supabaseKey.startsWith('sb_secret_')) {
    headers.Authorization = `Bearer ${supabaseKey}`;
  }
  return headers;
}

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split('.').map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b, c] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT)
  if (a === 127) return true; // 127.0.0.0/8 (loopback)
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 (link-local / cloud metadata)
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 0 && c === 0) return true; // 192.0.0.0/24
  if (a === 192 && b === 0 && c === 2) return true; // TEST-NET-1
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15
  if (a >= 224) return true; // Multicast & reserved (224.0.0.0/4+)
  return false;
}

export function isPrivateOrReservedIp(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase().replace(/^\[|\]$/g, '');
  const version = isIP(ip);
  if (version === 4) {
    return isPrivateOrReservedIpv4(ip);
  }
  if (version === 6) {
    if (ip === '::' || ip === '::1') return true;
    // IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1 or ::ffff:7f00:1)
    if (ip.startsWith('::ffff:')) {
      const suffix = ip.slice(7);
      if (isIP(suffix) === 4) {
        return isPrivateOrReservedIpv4(suffix);
      }
      const hexMatch = /^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(suffix);
      if (hexMatch) {
        const hi = parseInt(hexMatch[1], 16);
        const lo = parseInt(hexMatch[2], 16);
        const dotted = `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`;
        return isPrivateOrReservedIpv4(dotted);
      }
      return true;
    }
    // Expand first hextet to test fe80::/10, fc00::/7, ff00::/8, 0000::/8
    const firstHextet = ip.split(':')[0] || '0';
    const firstVal = parseInt(firstHextet, 16);
    if (!Number.isFinite(firstVal)) return true;
    if ((firstVal & 0xfe00) === 0xfc00) return true; // fc00::/7 ULA
    if ((firstVal & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
    if ((firstVal & 0xff00) === 0xff00) return true; // ff00::/8 multicast
    if (ip.startsWith('0:') || ip.startsWith('0000:')) return true;
    return false;
  }
  return true;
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
    if (!host) return false;

    if (
      BLOCKED_EXACT_HOSTS.has(host) ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host.endsWith('.localdomain')
    ) {
      return false;
    }

    const ipVersion = isIP(host);
    if (ipVersion !== 0) {
      return !isPrivateOrReservedIp(host);
    }

    if (!host.includes('.')) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolves DNS records for an outbound HTTPS URL and verifies every resolved IP is public (anti-DNS-rebinding).
 */
export async function verifyOutboundUrlDns(rawUrl: string): Promise<string[]> {
  if (!isSafeOutboundHttpsUrl(rawUrl)) {
    throw new Error('Outbound URL failed HTTPS safety policy.');
  }
  const parsed = new URL(rawUrl);
  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (isIP(host) !== 0) {
    if (isPrivateOrReservedIp(host)) {
      throw new Error('Outbound IP is private or reserved.');
    }
    return [host];
  }

  const records = await activeDnsLookup(host);
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error('Outbound hostname did not resolve.');
  }
  const ips: string[] = [];
  for (const rec of records) {
    if (!rec.address || isPrivateOrReservedIp(rec.address)) {
      throw new Error('Outbound hostname resolved to a private or reserved IP.');
    }
    ips.push(rec.address);
  }
  return ips;
}

/**
 * SSRF-hardened server fetch: validates HTTPS URL, checks DNS before connect, enforces redirect: 'error'
 * and timeout, and re-verifies DNS after connect to detect DNS rebinding anomalies.
 */
export async function safeServerFetch(
  url: string,
  init: Omit<RequestInit, 'redirect' | 'signal'> & { timeoutMs?: number } = {}
): Promise<Response> {
  const { timeoutMs = OUTBOUND_TIMEOUT_MS, ...rest } = init;
  await verifyOutboundUrlDns(url);

  const response = await fetch(url, {
    ...rest,
    redirect: 'error',
    signal: AbortSignal.timeout(timeoutMs),
  });

  // Post-connection DNS re-verification against rapid TTL=0 rebinding
  await verifyOutboundUrlDns(url);
  return response;
}

/**
 * Shared atomic Upstash Redis rate limiter (single Lua EVAL: INCR + EXPIRE + TTL)
 * with explicit bounded per-isolate fallback when Upstash is absent or transiently unreachable.
 */
export async function checkSharedRateLimit(options: {
  namespace: string;
  ip: string;
  windowSeconds: number;
  maxRequests: number;
}): Promise<{ allowed: boolean; retryAfterSeconds: number; store: 'upstash' | 'memory-fallback' }> {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (isSafeOutboundHttpsUrl(upstashUrl) && upstashToken) {
    try {
      const redisKey = `veltor:rl:${options.namespace}:${options.ip}`;
      const evalRes = await safeServerFetch(upstashUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          'EVAL',
          ATOMIC_RATE_LIMIT_LUA,
          '1',
          redisKey,
          String(options.windowSeconds),
        ]),
      });
      if (evalRes.ok) {
        const data = (await evalRes.json()) as { result?: unknown };
        if (Array.isArray(data.result) && data.result.length >= 2) {
          const count = Number(data.result[0]);
          const ttl = Math.max(1, Number(data.result[1]) || options.windowSeconds);
          if (Number.isFinite(count)) {
            return {
              allowed: count <= options.maxRequests,
              retryAfterSeconds: count > options.maxRequests ? Math.ceil(ttl) : 0,
              store: 'upstash',
            };
          }
        }
      }
    } catch {
      // Best-effort per-isolate fallback below if Upstash is temporarily unreachable
    }
  }

  const now = Date.now();
  const windowMs = options.windowSeconds * 1000;
  const memKey = `${options.namespace}:${options.ip}`;

  if (fallbackRateStore.size >= MAX_FALLBACK_RATE_ENTRIES) {
    for (const [k, v] of fallbackRateStore) {
      if (now - v.windowStart >= windowMs) fallbackRateStore.delete(k);
    }
    while (fallbackRateStore.size >= MAX_FALLBACK_RATE_ENTRIES) {
      const oldestKey = fallbackRateStore.keys().next().value;
      if (!oldestKey) break;
      fallbackRateStore.delete(oldestKey);
    }
  }

  const entry = fallbackRateStore.get(memKey);
  if (!entry || now - entry.windowStart >= windowMs) {
    fallbackRateStore.set(memKey, { count: 1, windowStart: now });
    return { allowed: true, retryAfterSeconds: 0, store: 'memory-fallback' };
  }
  if (entry.count >= options.maxRequests) {
    const remainingMs = Math.max(1_000, windowMs - (now - entry.windowStart));
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(remainingMs / 1000),
      store: 'memory-fallback',
    };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0, store: 'memory-fallback' };
}

export interface SignedWebhookHeaders {
  'X-Veltor-Timestamp': string;
  'X-Veltor-Signature': string;
  'X-Veltor-Signature-Version': string;
}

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
  signatureDigestHex?: string;
  reason:
    | 'ok'
    | 'unconfigured_secret'
    | 'invalid_tolerance'
    | 'invalid_timestamp'
    | 'timestamp_out_of_window'
    | 'invalid_signature_format'
    | 'signature_mismatch';
}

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

  return { valid: true, signatureDigestHex: sigMatch[1], reason: 'ok' };
}

/**
 * Signs and verifies stateless HMAC-SHA256 RFC-8058 unsubscribe tokens (zero PII in URL query string).
 */
export function signUnsubscribeToken(
  referenceId: string,
  emailHash: string,
  secret: string,
  issuedAtSeconds: number = Math.floor(Date.now() / 1000)
): string {
  if (!isStrongSecret(secret)) {
    throw new Error('Unsubscribe signing secret does not meet minimum strength requirements.');
  }
  const payload = Buffer.from(
    JSON.stringify({ v: 1, ref: referenceId, eh: emailHash, iat: issuedAtSeconds }),
    'utf8'
  ).toString('base64url');
  const sig = createHmac('sha256', secret.trim()).update(`unsub:${payload}`, 'utf8').digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyUnsubscribeToken(
  token: string,
  secret: string | null | undefined,
  maxAgeSeconds = 60 * 60 * 24 * 365
): { valid: boolean; referenceId?: string; emailHash?: string } {
  const normalizedSecret = secret ?? undefined;
  if (!isStrongSecret(normalizedSecret)) return { valid: false };
  const trimmed = token.trim();
  if (!trimmed || trimmed.length > 512) return { valid: false };

  const parts = trimmed.split('.');
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;
  if (!/^[A-Za-z0-9_-]{8,384}$/.test(payload) || !/^[A-Za-z0-9_-]{43}$/.test(sig)) {
    return { valid: false };
  }

  const expected = createHmac('sha256', normalizedSecret.trim())
    .update(`unsub:${payload}`, 'utf8')
    .digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return { valid: false };

  try {
    const parsed: unknown = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!isPlainObject(parsed)) return { valid: false };
    if (parsed.v !== 1) return { valid: false };
    if (typeof parsed.ref !== 'string' || !/^VL-\d{4}-[A-F0-9]{8}$/.test(parsed.ref)) {
      return { valid: false };
    }
    if (typeof parsed.eh !== 'string' || !/^[0-9a-f]{64}$/.test(parsed.eh)) {
      return { valid: false };
    }
    if (typeof parsed.iat !== 'number' || !Number.isSafeInteger(parsed.iat)) {
      return { valid: false };
    }
    const nowSec = Math.floor(Date.now() / 1000);
    if (nowSec - parsed.iat > maxAgeSeconds || parsed.iat - nowSec > 300) {
      return { valid: false };
    }
    return { valid: true, referenceId: parsed.ref, emailHash: parsed.eh };
  } catch {
    return { valid: false };
  }
}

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
