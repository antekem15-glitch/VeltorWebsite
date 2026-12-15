// VELTOR Fail-Safe Backend Trio (/api/lead-capture)
// 1. Listener: Strict Same-Origin + JSON Content-Type, Honeypot, Atomic Upstash Rate-Limiting + Retry-After, Durable Idempotency
// 2. Translator: Strict Allowlist Schema Validation, Sanitization, SSRF-Safe URL & Email Header Hardening, Server Consent Gate
// 3. Brain: Durable Persistence (Supabase Postgres RLS -> Upstash Queue Fallback) BEFORE HMAC-Signed Webhooks & Resend
// 4. Sharp-Edges: Hardcoded HMAC-SHA256 Webhook Signatures, Fail-Closed Secret Checks, Zero Internal Error Leaks

import { randomBytes } from 'node:crypto';
import {
  createRequestId,
  extractTrustedClientIp,
  findUnexpectedOrForbiddenKeys,
  getHeader,
  hasJsonContentType,
  isPlainObject,
  isProductionRuntime,
  isSafeOutboundHttpsUrl,
  isTrustedSameOrigin,
  readStrongEnvSecret,
  sanitizeInternalError,
  signWebhookPayload,
  type ApiHeaderMap,
} from './_lib/security.ts';
import { parseServerConsentCookie } from './consent-state.ts';

interface LeadRequestInput {
  headers: ApiHeaderMap;
  body: unknown;
}

interface LeadHandlerResponse {
  status: number;
  payload: Record<string, unknown>;
  retryAfterSeconds?: number;
}

interface CachedIdempotencyEntry {
  payload: Record<string, unknown>;
  createdAt: number;
}

const fallbackIdempotency = new Map<string, CachedIdempotencyEntry>();
const fallbackRate = new Map<string, { count: number; windowStart: number }>();
const devFallbackLeadQueue: Array<{ referenceId: string; receivedAt: string }> = [];

const RATE_WINDOW_SECONDS = 600;
const RATE_MAX_REQUESTS = 8;
const MAX_BODY_BYTES = 16_384;
const MAX_MEMORY_ENTRIES = 500;
const MAX_DEV_QUEUE_ENTRIES = 100;
const IDEMPOTENCY_TTL_SECONDS = 3600;
const IDEMPOTENCY_TTL_MS = IDEMPOTENCY_TTL_SECONDS * 1000;
const OUTBOUND_TIMEOUT_MS = 5_000;
const FOUNDER_REPLY_TO = 'ante.katic@veltorweb.com';

const ALLOWED_JURISDICTIONS = new Set(['dach', 'uk', 'ie']);
const ALLOWED_VARIANTS = new Set(['A', 'B']);
const ALLOWED_OFFER_IDS = new Set(['veltor_high_ticket_setup']);
const ALLOWED_CHANNELS = new Set(['cold-paid', 'warm-outreach', 'high-intent-search', 'direct']);
const ALLOWED_LANDING_MODES = new Set(['CORPORATE_SITE', 'CAMPAIGN_LANDING_PAGE']);

const ALLOWED_LEAD_BODY_KEYS = new Set([
  'jurisdiction',
  'offerId',
  'variantId',
  'industry',
  'ticketSize',
  'timeline',
  'budgetFit',
  'preferredTier',
  'maintenanceOption',
  'fullName',
  'company',
  'domainUrl',
  'phone',
  'workEmail',
  'privacyAccepted',
  'marketingOptIn',
  'website_url',
  'estimator',
  'attribution',
]);

const ALLOWED_ESTIMATOR_KEYS = new Set([
  'sector',
  'monthlyLeads',
  'currentResponse',
  'recommendedArchitecture',
]);

const ALLOWED_ATTRIBUTION_KEYS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'audit_slug',
  'gclid',
  'fbclid',
  'li_fat_id',
  'msclkid',
  'referrer',
  'landing_path',
  'landing_mode',
  'channel',
]);

const ATOMIC_RATE_LIMIT_LUA =
  "local c = redis.call('INCR', KEYS[1]); if c == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end; local t = redis.call('TTL', KEYS[1]); if t < 0 then redis.call('EXPIRE', KEYS[1], ARGV[1]); t = tonumber(ARGV[1]) end; return {c, t}";

function sanitizeText(value: unknown, maxLength = 250): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function sanitizeHeaderValue(value: string, maxLength = 160): string {
  return value.replace(/[\r\n\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

function isValidEmail(email: string): boolean {
  if (email.length < 5 || email.length > 160) return false;
  if (email.includes('..')) return false;
  return /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(
    email
  );
}

function sanitizePublicHttpUrl(value: unknown, maxLength = 160): string {
  const raw = sanitizeText(value, maxLength);
  if (!raw) return '';
  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    if (parsed.username || parsed.password) return '';
    const httpsMirror = `https://${parsed.host}${parsed.pathname}`;
    if (!isSafeOutboundHttpsUrl(httpsMirror)) return '';
    return parsed.origin + (parsed.pathname === '/' ? '' : parsed.pathname).slice(0, 80);
  } catch {
    return '';
  }
}

function pruneBoundedMap<T>(map: Map<string, T>, isExpired: (entry: T) => boolean): void {
  if (map.size < MAX_MEMORY_ENTRIES) return;
  for (const [k, v] of map) {
    if (isExpired(v)) map.delete(k);
  }
  while (map.size >= MAX_MEMORY_ENTRIES) {
    const oldestKey = map.keys().next().value;
    if (!oldestKey) break;
    map.delete(oldestKey);
  }
}

function generateReferenceId(): string {
  return `VL-${new Date().getFullYear()}-${randomBytes(4).toString('hex').toUpperCase()}`;
}

async function checkPersistentRateLimit(
  ip: string
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (isSafeOutboundHttpsUrl(upstashUrl) && upstashToken) {
    try {
      const redisKey = `veltor:rl:${ip}`;
      const evalRes = await fetch(upstashUrl, {
        method: 'POST',
        redirect: 'error',
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
        body: JSON.stringify(['EVAL', ATOMIC_RATE_LIMIT_LUA, '1', redisKey, String(RATE_WINDOW_SECONDS)]),
      });
      if (evalRes.ok) {
        const data = (await evalRes.json()) as { result?: unknown };
        if (Array.isArray(data.result) && data.result.length >= 2) {
          const count = Number(data.result[0]);
          const ttl = Math.max(1, Number(data.result[1]) || RATE_WINDOW_SECONDS);
          if (Number.isFinite(count)) {
            return {
              allowed: count <= RATE_MAX_REQUESTS,
              retryAfterSeconds: count > RATE_MAX_REQUESTS ? Math.ceil(ttl) : 0,
            };
          }
        }
      }
    } catch {
      // Fall through to bounded local rate limiter so temporary Redis hiccups still enforce throttling
    }
  }

  const now = Date.now();
  const windowMs = RATE_WINDOW_SECONDS * 1000;
  pruneBoundedMap(fallbackRate, (entry) => now - entry.windowStart >= windowMs);

  const entry = fallbackRate.get(ip);
  if (!entry || now - entry.windowStart >= windowMs) {
    fallbackRate.set(ip, { count: 1, windowStart: now });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    const remainingMs = Math.max(1_000, windowMs - (now - entry.windowStart));
    return { allowed: false, retryAfterSeconds: Math.ceil(remainingMs / 1000) };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

async function readIdempotencyRecord(key: string): Promise<Record<string, unknown> | null> {
  const now = Date.now();
  pruneBoundedMap(fallbackIdempotency, (entry) => now - entry.createdAt > IDEMPOTENCY_TTL_MS);

  const localCached = fallbackIdempotency.get(key);
  if (localCached && now - localCached.createdAt <= IDEMPOTENCY_TTL_MS) {
    return localCached.payload;
  }

  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (isSafeOutboundHttpsUrl(upstashUrl) && upstashToken) {
    try {
      const res = await fetch(upstashUrl, {
        method: 'POST',
        redirect: 'error',
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
        body: JSON.stringify(['GET', `veltor:idem:${key}`]),
      });
      if (res.ok) {
        const data = (await res.json()) as { result?: unknown };
        if (typeof data.result === 'string' && data.result.length > 0) {
          const parsed: unknown = JSON.parse(data.result);
          if (isPlainObject(parsed) && parsed.ok === true) {
            fallbackIdempotency.set(key, { payload: parsed, createdAt: now });
            return parsed;
          }
        }
      }
    } catch {
      // Non-fatal: continue to primary persistence idempotency unique key
    }
  }

  return null;
}

async function saveIdempotencyRecord(key: string, payload: Record<string, unknown>): Promise<void> {
  fallbackIdempotency.set(key, { payload, createdAt: Date.now() });

  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (isSafeOutboundHttpsUrl(upstashUrl) && upstashToken) {
    try {
      await fetch(upstashUrl, {
        method: 'POST',
        redirect: 'error',
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
        body: JSON.stringify([
          'SET',
          `veltor:idem:${key}`,
          JSON.stringify(payload),
          'EX',
          String(IDEMPOTENCY_TTL_SECONDS),
        ]),
      });
    } catch {
      // Local memory cache + Postgres unique constraint remain active
    }
  }
}

function scoreAndRouteLead(budgetFit: string, ticketSize: string): {
  leadScore: number;
  routingQueue: string;
  responseSla: string;
} {
  const highBudget =
    budgetFit.includes('10.000') ||
    budgetFit.includes('10,000') ||
    budgetFit.includes('9,000') ||
    budgetFit.includes('8.500') ||
    budgetFit.includes('7,800') ||
    budgetFit.includes('6.500') ||
    budgetFit.includes('6,500') ||
    budgetFit.includes('4.900') ||
    budgetFit.includes('4,500') ||
    ticketSize.includes('25.000') ||
    ticketSize.includes('25,000') ||
    ticketSize.includes('8.000') ||
    ticketSize.includes('8,000');

  if (highBudget) {
    return {
      leadScore: 90,
      routingQueue: 'VELTOR_PRIORITY_CLOSER',
      responseSla: 'Within 4 working hours',
    };
  }
  return {
    leadScore: 65,
    routingQueue: 'VELTOR_STANDARD_DISCOVERY',
    responseSla: 'Within 1 working day',
  };
}

async function triggerAdminAlert(
  context: string,
  error: unknown,
  requestId: string
): Promise<void> {
  const safeErr = sanitizeInternalError(error);
  const timestamp = new Date().toISOString();

  console.error('[veltor-lead-capture-error]', {
    requestId,
    context,
    errorClass: safeErr.errorClass,
    summary: safeErr.summary,
    timestamp,
  });

  const webhookUrl = process.env.ALERT_WEBHOOK_URL?.trim();
  if (!isSafeOutboundHttpsUrl(webhookUrl)) return;

  try {
    const rawBody = JSON.stringify({
      service: 'veltor-lead-capture',
      requestId,
      context,
      errorClass: safeErr.errorClass,
      summary: safeErr.summary,
      timestamp,
    });
    const alertSecret =
      readStrongEnvSecret('ALERT_WEBHOOK_SECRET') || readStrongEnvSecret('WEBHOOK_SIGNING_SECRET');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(alertSecret ? signWebhookPayload(rawBody, alertSecret) : {}),
    };

    await fetch(webhookUrl, {
      method: 'POST',
      redirect: 'error',
      headers,
      signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
      body: rawBody,
    });
  } catch (alertErr) {
    const safeAlertErr = sanitizeInternalError(alertErr);
    console.error('[veltor-alert-webhook-failed]', {
      requestId,
      errorClass: safeAlertErr.errorClass,
    });
  }
}

async function pushToUpstashFallbackQueue(record: Record<string, unknown>): Promise<boolean> {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!isSafeOutboundHttpsUrl(upstashUrl) || !upstashToken) {
    return false;
  }

  const qRes = await fetch(upstashUrl, {
    method: 'POST',
    redirect: 'error',
    headers: {
      Authorization: `Bearer ${upstashToken}`,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
    body: JSON.stringify(['RPUSH', 'veltor_lead_queue', JSON.stringify(record)]),
  });
  return qRes.ok;
}

async function postSignedOutboundWebhook(options: {
  url: string;
  secretEnvName: string;
  payload: Record<string, unknown>;
  context: string;
  requestId: string;
}): Promise<void> {
  const secret =
    readStrongEnvSecret(options.secretEnvName) || readStrongEnvSecret('WEBHOOK_SIGNING_SECRET');

  // Sharp-edges fail-closed: never dispatch lead/conversion webhooks unsigned in production
  if (!secret) {
    if (isProductionRuntime()) {
      await triggerAdminAlert(
        `${options.context}-missing-signing-secret`,
        new Error('Outbound webhook signing secret is missing or below minimum entropy.'),
        options.requestId
      );
      return;
    }
  }

  try {
    const rawBody = JSON.stringify(options.payload);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(secret ? signWebhookPayload(rawBody, secret) : {}),
    };
    const res = await fetch(options.url, {
      method: 'POST',
      redirect: 'error',
      headers,
      signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
      body: rawBody,
    });
    if (!res.ok) {
      await triggerAdminAlert(options.context, new Error(`Upstream returned HTTP ${res.status}`), options.requestId);
    }
  } catch (err) {
    await triggerAdminAlert(options.context, err, options.requestId);
  }
}

async function persistAndForward(
  record: Record<string, unknown>,
  serverConsentVerifiedMarketing: boolean,
  requestId: string
): Promise<{ duplicateConflict: boolean; existingReferenceId?: string; existingRoutingQueue?: string }> {
  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const makeWebhook = process.env.MAKE_WEBHOOK_URL?.trim();
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const serverConversionWebhook = process.env.SERVER_CONVERSION_WEBHOOK_URL?.trim();

  // Step 3A: Durable persistence BEFORE any downstream CRM / Resend / Make.com call
  // Fallback chain: Supabase Postgres primary -> Upstash persistent queue fallback -> dev bounded memory (non-prod only)
  let persisted = false;

  if (isSafeOutboundHttpsUrl(supabaseUrl) && supabaseKey) {
    try {
      const dbRes = await fetch(`${supabaseUrl}/rest/v1/veltor_leads`, {
        method: 'POST',
        redirect: 'error',
        headers: {
          'Content-Type': 'application/json',
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: 'return=minimal',
        },
        signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
        body: JSON.stringify({
          reference_id: record.referenceId,
          idempotency_key: record.idempotencyKey,
          jurisdiction: record.jurisdiction,
          offer_id: record.offerId,
          variant_id: record.variantId,
          routing_queue: record.routingQueue,
          lead_score: record.leadScore,
          preferred_tier: record.budgetFit,
          industry: record.industry,
          ticket_size: record.ticketSize,
          timeline: record.timeline,
          full_name: record.fullName,
          company: record.company,
          phone: record.phone,
          work_email: record.workEmail,
          privacy_accepted: record.privacyAccepted,
          marketing_opt_in: record.marketingOptIn,
          attribution: {
            ...(record.attribution as Record<string, unknown>),
            domainUrl: record.domainUrl,
            estimator: record.estimator,
            maintenanceOption: record.maintenanceOption,
            serverConsent: record.serverConsent,
          },
        }),
      });

      if (dbRes.ok) {
        persisted = true;
      } else if (dbRes.status === 409 && typeof record.idempotencyKey === 'string') {
        // Unique idempotency_key conflict across cold starts: treat as idempotent duplicate without re-firing emails/webhooks
        let existingReferenceId: string | undefined;
        let existingRoutingQueue: string | undefined;
        try {
          const lookupRes = await fetch(
            `${supabaseUrl}/rest/v1/veltor_leads?idempotency_key=eq.${encodeURIComponent(
              record.idempotencyKey
            )}&select=reference_id,routing_queue&limit=1`,
            {
              method: 'GET',
              redirect: 'error',
              headers: {
                apikey: supabaseKey,
                Authorization: `Bearer ${supabaseKey}`,
              },
              signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
            }
          );
          if (lookupRes.ok) {
            const rows = (await lookupRes.json()) as Array<{
              reference_id?: string;
              routing_queue?: string;
            }>;
            existingReferenceId = rows[0]?.reference_id;
            existingRoutingQueue = rows[0]?.routing_queue;
          }
        } catch {
          // Safe fallback to current deterministic metadata
        }
        return { duplicateConflict: true, existingReferenceId, existingRoutingQueue };
      } else {
        await triggerAdminAlert(
          'supabase-primary-failed-falling-back',
          new Error(`Supabase persistence returned HTTP ${dbRes.status}`),
          requestId
        );
      }
    } catch (err) {
      await triggerAdminAlert('supabase-primary-error-falling-back', err, requestId);
    }
  }

  if (!persisted) {
    try {
      const queued = await pushToUpstashFallbackQueue(record);
      if (queued) {
        persisted = true;
      }
    } catch (err) {
      await triggerAdminAlert('upstash-fallback-queue-error', err, requestId);
    }
  }

  if (!persisted) {
    if (isProductionRuntime()) {
      throw new Error('No durable lead storage backend accepted the submission.');
    }
    if (devFallbackLeadQueue.length >= MAX_DEV_QUEUE_ENTRIES) {
      devFallbackLeadQueue.shift();
    }
    devFallbackLeadQueue.push({
      referenceId: String(record.referenceId),
      receivedAt: String(record.receivedAt),
    });
  }

  // Step 3B: Downstream automation webhook (Make.com) with HMAC-SHA256 signature
  if (isSafeOutboundHttpsUrl(makeWebhook)) {
    await postSignedOutboundWebhook({
      url: makeWebhook,
      secretEnvName: 'MAKE_WEBHOOK_SECRET',
      payload: record,
      context: 'make-webhook-forward',
      requestId,
    });
  }

  // Step 3C: Internal notification + Deliverability-compliant Resend confirmation
  if (resendKey && process.env.LEAD_FROM_EMAIL) {
    const replyToAddress = sanitizeHeaderValue(
      process.env.LEAD_REPLY_TO_EMAIL || FOUNDER_REPLY_TO
    );
    const internalRecipient = sanitizeHeaderValue(process.env.LEAD_TO_EMAIL || FOUNDER_REPLY_TO);
    const safeWorkEmail = sanitizeHeaderValue(String(record.workEmail));
    const safeSubjectCompany = sanitizeHeaderValue(String(record.company), 60);

    try {
      const internalRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        redirect: 'error',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
        body: JSON.stringify({
          from: process.env.LEAD_FROM_EMAIL,
          to: [internalRecipient],
          reply_to: safeWorkEmail,
          subject: `[${String(record.routingQueue)}] ${String(record.referenceId)} (${safeSubjectCompany})`,
          text: [
            `VELTOR Lead ${String(record.referenceId)}`,
            `Region: ${String(record.jurisdiction)}`,
            `Name: ${String(record.fullName)}`,
            `Company: ${String(record.company)}`,
            `Domain: ${String(record.domainUrl || '-')}`,
            `Phone: ${String(record.phone || '-')}`,
            `Email: ${safeWorkEmail}`,
            `Sector: ${String(record.industry)}`,
            `Deal Size: ${String(record.ticketSize)}`,
            `Budget Fit: ${String(record.budgetFit)}`,
            `Maintenance: ${String(record.maintenanceOption)}`,
          ].join('\n'),
        }),
      });
      if (!internalRes.ok) {
        await triggerAdminAlert(
          'resend-internal-dispatch',
          new Error(`HTTP ${internalRes.status}`),
          requestId
        );
      }

      const prospectHeaders: Record<string, string> = {};
      if (record.marketingOptIn) {
        prospectHeaders['List-Unsubscribe'] =
          `<mailto:${replyToAddress}?subject=unsubscribe>, <https://veltorweb.com/privacy-policy>`;
        prospectHeaders['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click';
      }

      const prospectRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        redirect: 'error',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
        body: JSON.stringify({
          from: process.env.LEAD_FROM_EMAIL,
          to: [safeWorkEmail],
          reply_to: replyToAddress,
          headers: prospectHeaders,
          subject: `VELTOR Audit Confirmation (${String(record.referenceId)})`,
          text: [
            `Hello ${String(record.fullName)},`,
            '',
            `We received your system audit request (${String(record.referenceId)}) for ${String(record.company)}.`,
            `Target response SLA: ${String(record.responseSla)}.`,
            'Direct calendar link (15 min): https://cal.com/veltorcore/15min',
            '',
            'Reply directly to this email if you want to share your domain or current ad funnel beforehand.',
            'Ante Katic, VELTOR (Vienna)',
          ].join('\n'),
        }),
      });
      if (!prospectRes.ok) {
        await triggerAdminAlert(
          'resend-prospect-dispatch',
          new Error(`HTTP ${prospectRes.status}`),
          requestId
        );
      }
    } catch (err) {
      await triggerAdminAlert('resend-email-dispatch', err, requestId);
    }
  }

  // Step 3D: Signed server-side conversion ping ONLY when HttpOnly consent cookie verified marketing=true
  if (isSafeOutboundHttpsUrl(serverConversionWebhook) && serverConsentVerifiedMarketing) {
    await postSignedOutboundWebhook({
      url: serverConversionWebhook,
      secretEnvName: 'SERVER_CONVERSION_WEBHOOK_SECRET',
      payload: {
        event_name: 'generate_lead',
        event_id: record.referenceId,
        jurisdiction: record.jurisdiction,
        offer_id: record.offerId,
        variant_id: record.variantId,
        attribution: record.attribution,
        timestamp: record.receivedAt,
      },
      context: 'server-conversion-webhook',
      requestId,
    });
  }

  return { duplicateConflict: false };
}

export async function handleLeadCapture({
  headers,
  body,
}: LeadRequestInput): Promise<LeadHandlerResponse> {
  const requestId = createRequestId();

  try {
    // 1. Listener: Strict Content-Type & Same-Origin / CSRF guard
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

    // 2. Listener: Atomic IP Rate Limiting with accurate Retry-After
    const clientIp = extractTrustedClientIp(headers);
    const rate = await checkPersistentRateLimit(clientIp);
    if (!rate.allowed) {
      return {
        status: 429,
        retryAfterSeconds: rate.retryAfterSeconds,
        payload: {
          ok: false,
          error:
            'Too many submissions from this connection. Please wait a few minutes or email ante.katic@veltorweb.com directly.',
          requestId,
        },
      };
    }

    // 3. Listener: Plain-object & strict allowlist key check (blocks prototype pollution & mass assignment)
    if (!isPlainObject(body)) {
      return {
        status: 400,
        payload: { ok: false, error: 'Invalid JSON payload.', requestId },
      };
    }

    const unexpectedKeys = findUnexpectedOrForbiddenKeys(body, ALLOWED_LEAD_BODY_KEYS);
    if (unexpectedKeys.length > 0) {
      return {
        status: 400,
        payload: { ok: false, error: 'Unexpected request fields.', requestId },
      };
    }

    // 4. Listener: Honeypot indistinguishable 201 acceptance (no persistence, no webhooks, no emails)
    if (typeof body.website_url === 'string' && body.website_url.trim().length > 0) {
      return {
        status: 201,
        payload: {
          ok: true,
          referenceId: generateReferenceId(),
          routingQueue: 'VELTOR_STANDARD_DISCOVERY',
          responseSla: 'Within 1 working day',
          fullName: 'Client',
        },
      };
    }

    // 5. Listener: Strict Idempotency-Key validation & durable deduplication
    const rawIdempotencyKey = getHeader(headers, 'idempotency-key').trim();
    if (rawIdempotencyKey && !/^[A-Za-z0-9_-]{8,100}$/.test(rawIdempotencyKey)) {
      return {
        status: 400,
        payload: { ok: false, error: 'Invalid Idempotency-Key header format.', requestId },
      };
    }
    const idempotencyKey = rawIdempotencyKey;
    if (idempotencyKey) {
      const cached = await readIdempotencyRecord(idempotencyKey);
      if (cached) {
        return { status: 200, payload: cached };
      }
    }

    // 6. Server-side HttpOnly consent verification
    const serverConsent = parseServerConsentCookie(headers);

    // 7. Translator: Strict Allowlist Validation & Sanitization
    const rawJur =
      body.jurisdiction === undefined ? 'dach' : sanitizeText(body.jurisdiction, 10).toLowerCase();
    if (!ALLOWED_JURISDICTIONS.has(rawJur)) {
      return {
        status: 400,
        payload: { ok: false, error: 'Invalid jurisdiction value.', requestId },
      };
    }
    const jurisdiction = rawJur;

    const rawOffer =
      body.offerId === undefined ? 'veltor_high_ticket_setup' : sanitizeText(body.offerId, 80);
    if (!ALLOWED_OFFER_IDS.has(rawOffer)) {
      return {
        status: 400,
        payload: { ok: false, error: 'Invalid offer identifier.', requestId },
      };
    }
    const offerId = rawOffer;

    const rawVariant =
      body.variantId === undefined ? 'A' : sanitizeText(body.variantId, 4).toUpperCase();
    if (!ALLOWED_VARIANTS.has(rawVariant)) {
      return {
        status: 400,
        payload: { ok: false, error: 'Invalid variant identifier.', requestId },
      };
    }
    const variantId = rawVariant;

    if (body.marketingOptIn !== undefined && typeof body.marketingOptIn !== 'boolean') {
      return {
        status: 400,
        payload: { ok: false, error: 'Invalid marketing consent value.', requestId },
      };
    }

    const budgetFit = sanitizeText(body.budgetFit ?? body.preferredTier ?? '', 120);
    const maintenanceOption = sanitizeText(body.maintenanceOption ?? 'One-time setup only', 100);
    const industry = sanitizeText(body.industry ?? 'General B2B', 120);
    const ticketSize = sanitizeText(body.ticketSize ?? '', 80);
    const timeline = sanitizeText(body.timeline ?? '', 80);
    const fullName = sanitizeText(body.fullName, 120);
    const company = sanitizeText(body.company, 140);
    const domainUrl = sanitizePublicHttpUrl(body.domainUrl, 160);
    const phone = sanitizeText(body.phone, 40);
    const workEmail = sanitizeHeaderValue(sanitizeText(body.workEmail, 160).toLowerCase(), 160);
    const privacyAccepted = body.privacyAccepted === true;
    const marketingOptIn = body.marketingOptIn === true;

    const fieldErrors: Record<string, string> = {};
    if (fullName.length < 2) fieldErrors.fullName = 'Please enter your full name.';
    if (company.length < 2) fieldErrors.company = 'Please enter your company name.';
    if (
      phone.length > 0 &&
      (!/^[0-9+\s().-]{7,40}$/.test(phone) || phone.replace(/[^0-9]/g, '').length < 7)
    ) {
      fieldErrors.phone = 'Please enter a valid telephone number or leave this field blank.';
    }
    if (!isValidEmail(workEmail)) {
      fieldErrors.workEmail = 'Please enter a valid business email address.';
    }
    if (!privacyAccepted) {
      fieldErrors.privacyAccepted = 'Privacy Policy acknowledgement is required.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return {
        status: 400,
        payload: {
          ok: false,
          error: 'Please check the highlighted required fields.',
          fieldErrors,
          requestId,
        },
      };
    }

    let rawEst: Record<string, unknown> = {};
    if (body.estimator !== undefined && body.estimator !== null) {
      if (
        !isPlainObject(body.estimator) ||
        findUnexpectedOrForbiddenKeys(body.estimator, ALLOWED_ESTIMATOR_KEYS).length > 0
      ) {
        return {
          status: 400,
          payload: { ok: false, error: 'Invalid estimator payload.', requestId },
        };
      }
      rawEst = body.estimator;
    }

    let rawAttr: Record<string, unknown> = {};
    if (body.attribution !== undefined && body.attribution !== null) {
      if (
        !isPlainObject(body.attribution) ||
        findUnexpectedOrForbiddenKeys(body.attribution, ALLOWED_ATTRIBUTION_KEYS).length > 0
      ) {
        return {
          status: 400,
          payload: { ok: false, error: 'Invalid attribution payload.', requestId },
        };
      }
      rawAttr = body.attribution;
    }

    const routing = scoreAndRouteLead(budgetFit, ticketSize);
    const referenceId = generateReferenceId();

    const rawChannel = sanitizeText(rawAttr.channel ?? 'direct', 40);
    const rawMode = sanitizeText(rawAttr.landing_mode ?? 'CORPORATE_SITE', 40);

    const record: Record<string, unknown> = {
      referenceId,
      idempotencyKey: idempotencyKey || null,
      jurisdiction,
      offerId,
      variantId,
      budgetFit,
      maintenanceOption,
      industry,
      ticketSize,
      timeline,
      fullName,
      company,
      domainUrl,
      phone,
      workEmail,
      privacyAccepted,
      marketingOptIn,
      estimator: {
        sector: sanitizeText(rawEst.sector, 100),
        monthlyLeads: sanitizeText(rawEst.monthlyLeads, 40),
        currentResponse: sanitizeText(rawEst.currentResponse, 60),
        recommendedArchitecture: sanitizeText(rawEst.recommendedArchitecture, 140),
      },
      attribution: {
        utm_source: sanitizeText(rawAttr.utm_source, 100),
        utm_medium: sanitizeText(rawAttr.utm_medium, 100),
        utm_campaign: sanitizeText(rawAttr.utm_campaign, 120),
        utm_content: sanitizeText(rawAttr.utm_content, 120),
        utm_term: sanitizeText(rawAttr.utm_term, 120),
        audit_slug: sanitizeText(rawAttr.audit_slug, 120),
        gclid: sanitizeText(rawAttr.gclid, 120),
        fbclid: sanitizeText(rawAttr.fbclid, 120),
        li_fat_id: sanitizeText(rawAttr.li_fat_id, 120),
        msclkid: sanitizeText(rawAttr.msclkid, 120),
        referrer: sanitizePublicHttpUrl(rawAttr.referrer, 250),
        landing_path: sanitizeText(rawAttr.landing_path, 120),
        channel: ALLOWED_CHANNELS.has(rawChannel) ? rawChannel : 'direct',
        landing_mode: ALLOWED_LANDING_MODES.has(rawMode) ? rawMode : 'CORPORATE_SITE',
      },
      serverConsent: {
        verified: serverConsent.verified,
        analytics: serverConsent.analytics,
        marketing: serverConsent.marketing,
      },
      ...routing,
      receivedAt: new Date().toISOString(),
    };

    const persistenceResult = await persistAndForward(
      record,
      serverConsent.verified && serverConsent.marketing,
      requestId
    );

    const finalReferenceId = persistenceResult.existingReferenceId || referenceId;
    const finalRoutingQueue = persistenceResult.existingRoutingQueue || routing.routingQueue;

    // Return minimal client-required fields only (zero backend mode, storage, or webhook telemetry exposure)
    const responsePayload: Record<string, unknown> = {
      ok: true,
      referenceId: finalReferenceId,
      routingQueue: finalRoutingQueue,
      responseSla: routing.responseSla,
      fullName,
    };

    if (idempotencyKey) {
      await saveIdempotencyRecord(idempotencyKey, responsePayload);
    }

    return {
      status: persistenceResult.duplicateConflict ? 200 : 201,
      payload: responsePayload,
    };
  } catch (error) {
    await triggerAdminAlert('veltor-lead-capture-handler', error, requestId);
    return {
      status: 503,
      payload: {
        ok: false,
        error:
          'We could not process your request automatically. Please email ante.katic@veltorweb.com directly.',
        requestId,
      },
    };
  }
}

interface VercelReq {
  method?: string;
  headers: ApiHeaderMap;
  body?: unknown;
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

  const result = await handleLeadCapture({ headers: req.headers, body: parsedBody });
  if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
    res.setHeader('Retry-After', String(result.retryAfterSeconds));
  }
  res.status(result.status).json(result.payload);
}
