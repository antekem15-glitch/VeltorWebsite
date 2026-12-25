// VELTOR Fail-Safe Backend Trio (/api/lead-capture)
// 1. Listener: Strict Same-Origin + Exact JSON Content-Type, Honeypot, Atomic Upstash Rate-Limiting, Fingerprint-Bound Idempotency + In-Flight Lock
// 2. Translator: Strict Allowlist Schema Validation, Sanitization, SSRF/DNS-Safe Outbound Fetch, Email Header Hardening, Server Consent Gate
// 3. Brain: Durable Persistence (Supabase Postgres RLS -> Upstash Queue Fallback) + Instant Telegram Bot Alert + Optional HMAC Webhooks & Resend
// 4. Deliverability: Reply-To founder inbox + Signed RFC-8058 One-Click Unsubscribe (/api/unsubscribe)

import { randomBytes, timingSafeEqual } from 'node:crypto';

export const runtime = 'nodejs';
import {
  buildSupabaseServerHeaders,
  checkSharedRateLimit,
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
  readSupabaseServerKey,
  resolveAllowedCorsOrigin,
  safeServerFetch,
  sanitizeHeaderValue,
  sanitizeInternalError,
  sha256Hex,
  signUnsubscribeToken,
  signWebhookPayload,
  type ApiHeaderMap,
} from './_lib/security.js';
import { verifyEmailDomainAndMailbox } from './_lib/email-check.js';
import { parseServerConsentCookie } from './consent-state.js';

interface LeadRequestInput {
  headers: ApiHeaderMap;
  body: unknown;
  remoteAddress?: string;
}

interface LeadHandlerResponse {
  status: number;
  payload: Record<string, unknown>;
  retryAfterSeconds?: number;
  corsOrigin?: string | null;
}

interface CachedIdempotencyEntry {
  payload: Record<string, unknown>;
  fingerprint: string;
  createdAt: number;
}

const fallbackIdempotency = new Map<string, CachedIdempotencyEntry>();
const localInFlightLocks = new Map<string, number>();
const devFallbackLeadQueue: Array<{ referenceId: string; receivedAt: string }> = [];

const RATE_WINDOW_SECONDS = 600;
const RATE_MAX_REQUESTS = 8;
const MAX_BODY_BYTES = 16_384;
const MAX_MEMORY_ENTRIES = 500;
const MAX_DEV_QUEUE_ENTRIES = 100;
const IDEMPOTENCY_TTL_SECONDS = 3600;
const IDEMPOTENCY_TTL_MS = IDEMPOTENCY_TTL_SECONDS * 1000;
const IN_FLIGHT_LOCK_SECONDS = 30;
const FOUNDER_REPLY_TO = 'info@veltorweb.com';

const ALLOWED_JURISDICTIONS = new Set(['dach', 'ie', 'us']);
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

function sanitizeText(value: unknown, maxLength = 250): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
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

function constantTimeHexEqual(aHex: string, bHex: string): boolean {
  if (aHex.length !== bHex.length) return false;
  return timingSafeEqual(Buffer.from(aHex, 'utf8'), Buffer.from(bHex, 'utf8'));
}

function computeRequestFingerprint(fields: {
  jurisdiction: string;
  offerId: string;
  variantId: string;
  workEmail: string;
  fullName: string;
  company: string;
  industry: string;
  budgetFit: string;
}): string {
  return sha256Hex(
    [
      fields.jurisdiction,
      fields.offerId,
      fields.variantId,
      fields.workEmail,
      fields.fullName,
      fields.company,
      fields.industry,
      fields.budgetFit,
    ].join('|')
  );
}

async function readIdempotencyRecord(key: string): Promise<CachedIdempotencyEntry | null> {
  const now = Date.now();
  pruneBoundedMap(fallbackIdempotency, (entry) => now - entry.createdAt > IDEMPOTENCY_TTL_MS);

  const localCached = fallbackIdempotency.get(key);
  if (localCached && now - localCached.createdAt <= IDEMPOTENCY_TTL_MS) {
    return localCached;
  }

  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (isSafeOutboundHttpsUrl(upstashUrl) && upstashToken) {
    try {
      const res = await safeServerFetch(upstashUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(['GET', `veltor:idem:${key}`]),
      });
      if (res.ok) {
        const data = (await res.json()) as { result?: unknown };
        if (typeof data.result === 'string' && data.result.length > 0) {
          const parsed: unknown = JSON.parse(data.result);
          if (
            isPlainObject(parsed) &&
            typeof parsed.fingerprint === 'string' &&
            isPlainObject(parsed.payload) &&
            parsed.payload.ok === true
          ) {
            const entry: CachedIdempotencyEntry = {
              payload: parsed.payload,
              fingerprint: parsed.fingerprint,
              createdAt: now,
            };
            fallbackIdempotency.set(key, entry);
            return entry;
          }
        }
      }
    } catch {
      // Non-fatal: continue to lock + primary persistence
    }
  }

  return null;
}

async function acquireIdempotencyLock(key: string, fingerprint: string): Promise<boolean> {
  const now = Date.now();
  for (const [k, exp] of localInFlightLocks) {
    if (exp <= now) localInFlightLocks.delete(k);
  }
  const existingExp = localInFlightLocks.get(key);
  if (existingExp && existingExp > now) {
    return false;
  }

  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (isSafeOutboundHttpsUrl(upstashUrl) && upstashToken) {
    try {
      const res = await safeServerFetch(upstashUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          'SET',
          `veltor:idem_lock:${key}`,
          fingerprint,
          'EX',
          String(IN_FLIGHT_LOCK_SECONDS),
          'NX',
        ]),
      });
      if (res.ok) {
        const data = (await res.json()) as { result?: unknown };
        if (data.result !== 'OK') {
          return false;
        }
      }
    } catch {
      // Fall through to local in-flight lock when Redis is transiently unavailable
    }
  }

  localInFlightLocks.set(key, now + IN_FLIGHT_LOCK_SECONDS * 1000);
  return true;
}

async function releaseIdempotencyLock(key: string): Promise<void> {
  localInFlightLocks.delete(key);
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (isSafeOutboundHttpsUrl(upstashUrl) && upstashToken) {
    try {
      await safeServerFetch(upstashUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(['DEL', `veltor:idem_lock:${key}`]),
      });
    } catch {
      // TTL expires automatically after IN_FLIGHT_LOCK_SECONDS
    }
  }
}

async function saveIdempotencyRecord(
  key: string,
  fingerprint: string,
  payload: Record<string, unknown>
): Promise<void> {
  const entry: CachedIdempotencyEntry = { payload, fingerprint, createdAt: Date.now() };
  fallbackIdempotency.set(key, entry);

  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (isSafeOutboundHttpsUrl(upstashUrl) && upstashToken) {
    try {
      await safeServerFetch(upstashUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          'SET',
          `veltor:idem:${key}`,
          JSON.stringify({ fingerprint, payload }),
          'EX',
          String(IDEMPOTENCY_TTL_SECONDS),
        ]),
      });
    } catch {
      // Local memory cache + Postgres unique constraint remain active
    }
  }
}

function scoreAndRouteLead(
  budgetFit: string,
  ticketSize: string,
  jurisdiction: string
): {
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

  const isGerman = jurisdiction === 'dach';

  if (highBudget) {
    return {
      leadScore: 90,
      routingQueue: 'VELTOR_PRIORITY_CLOSER',
      responseSla: isGerman ? 'Innerhalb von 4 Werktagsstunden' : 'Within 4 working hours',
    };
  }
  return {
    leadScore: 65,
    routingQueue: 'VELTOR_STANDARD_DISCOVERY',
    responseSla: isGerman ? 'Innerhalb von 1 Werktag' : 'Within 1 working day',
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

  // Fail closed in all environments: never dispatch unsigned ops alerts
  const alertSecret =
    readStrongEnvSecret('ALERT_WEBHOOK_SECRET') || readStrongEnvSecret('WEBHOOK_SIGNING_SECRET');
  if (!alertSecret) {
    console.error('[veltor-alert-webhook-skipped-missing-secret]', { requestId, context });
    return;
  }

  try {
    const rawBody = JSON.stringify({
      service: 'veltor-lead-capture',
      requestId,
      context,
      errorClass: safeErr.errorClass,
      summary: safeErr.summary,
      timestamp,
    });
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...signWebhookPayload(rawBody, alertSecret),
    };

    await safeServerFetch(webhookUrl, {
      method: 'POST',
      headers,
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

  const qRes = await safeServerFetch(upstashUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${upstashToken}`,
      'Content-Type': 'application/json',
    },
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

  // Fail closed in ALL environments (production, preview, staging, local): never send unsigned webhooks
  if (!secret) {
    await triggerAdminAlert(
      `${options.context}-missing-signing-secret`,
      new Error('Outbound webhook signing secret is missing or below minimum entropy.'),
      options.requestId
    );
    return;
  }

  try {
    const rawBody = JSON.stringify(options.payload);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...signWebhookPayload(rawBody, secret),
    };
    const res = await safeServerFetch(options.url, {
      method: 'POST',
      headers,
      body: rawBody,
    });
    if (!res.ok) {
      await triggerAdminAlert(
        options.context,
        new Error(`Upstream returned HTTP ${res.status}`),
        options.requestId
      );
    }
  } catch (err) {
    await triggerAdminAlert(options.context, err, options.requestId);
  }
}

const TELEGRAM_BOT_TOKEN_PATTERN = /^\d{6,15}:[A-Za-z0-9_-]{20,80}$/;
const TELEGRAM_CHAT_ID_PATTERN = /^-?\d{5,20}$/;

function readTelegramConfig(): { token: string; chatId: string } | null {
  const token = (process.env.TELEGRAM_TOKEN || process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = (process.env.TELEGRAM_CHAT_ID || process.env.ALLOWED_USER_ID || '').trim();
  if (!token || !chatId) {
    return null;
  }
  if (!TELEGRAM_BOT_TOKEN_PATTERN.test(token) || !TELEGRAM_CHAT_ID_PATTERN.test(chatId)) {
    return null;
  }
  return { token, chatId };
}

/**
 * Privacy-by-design Telegram alert: transmits ONLY internal reference ID and non-personal
 * operational metadata (zero name, company, email, phone, URL, IP, or message content),
 * matching the GDPR Art. 13/14 Privacy Policy disclosure.
 */
function formatTelegramLeadMessage(
  record: Record<string, unknown>,
  storedInDatabase: boolean
): string {
  const routingQueue = String(record.routingQueue || 'VELTOR_STANDARD_DISCOVERY');
  const headerIcon = routingQueue === 'VELTOR_PRIORITY_CLOSER' ? '🔥' : '📩';

  const lines = [
    `${headerIcon} NEUER VELTOR WEBSITE-LEAD (${routingQueue})`,
    `Ref: ${String(record.referenceId || '-')} | Score: ${String(record.leadScore ?? '-')} | Region: ${String(record.jurisdiction || '-').toUpperCase()}`,
    `SLA: ${String(record.responseSla || '-')}`,
    '',
    'Datenschutz: Details ausschließlich im internen System (Supabase / Resend E-Mail) prüfen.',
  ];

  if (!storedInDatabase) {
    lines.push('Warnung: Kein Datenbank-Backend aktiv — bitte Resend/Supabase-Konfiguration prüfen.');
  }

  return lines.join('\n').slice(0, 1000);
}

async function sendTelegramLeadAlert(
  record: Record<string, unknown>,
  storedInDatabase: boolean,
  requestId: string
): Promise<boolean> {
  const tg = readTelegramConfig();
  if (!tg) {
    return false;
  }

  try {
    const res = await safeServerFetch(`https://api.telegram.org/bot${tg.token}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: tg.chatId,
        text: formatTelegramLeadMessage(record, storedInDatabase),
        disable_web_page_preview: true,
      }),
    });

    if (!res.ok) {
      await triggerAdminAlert(
        'telegram-lead-dispatch',
        new Error(`Telegram API returned HTTP ${res.status}`),
        requestId
      );
      return false;
    }

    const body = (await res.json().catch(() => null)) as { ok?: unknown } | null;
    if (body && body.ok === false) {
      await triggerAdminAlert(
        'telegram-lead-dispatch',
        new Error('Telegram API rejected message payload.'),
        requestId
      );
      return false;
    }

    return true;
  } catch (err) {
    const errName = err instanceof Error ? err.name : 'UnknownError';
    await triggerAdminAlert(
      'telegram-lead-dispatch',
      new Error(`Telegram dispatch failed (${errName})`),
      requestId
    );
    return false;
  }
}

async function persistAndForward(
  record: Record<string, unknown>,
  serverConsentVerifiedMarketing: boolean,
  requestId: string
): Promise<{ duplicateConflict: boolean; existingReferenceId?: string; existingRoutingQueue?: string }> {
  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = readSupabaseServerKey();
  const makeWebhook = process.env.MAKE_WEBHOOK_URL?.trim();
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const serverConversionWebhook = process.env.SERVER_CONVERSION_WEBHOOK_URL?.trim();

  // Step 3A: Durable persistence BEFORE any downstream CRM / Resend / Make.com call
  let persisted = false;

  if (isSafeOutboundHttpsUrl(supabaseUrl) && supabaseKey) {
    try {
      const dbRes = await safeServerFetch(`${supabaseUrl}/rest/v1/veltor_leads`, {
        method: 'POST',
        headers: buildSupabaseServerHeaders(supabaseKey, {
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        }),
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
        let existingReferenceId: string | undefined;
        let existingRoutingQueue: string | undefined;
        try {
          const lookupRes = await safeServerFetch(
            `${supabaseUrl}/rest/v1/veltor_leads?idempotency_key=eq.${encodeURIComponent(
              record.idempotencyKey
            )}&select=reference_id,routing_queue&limit=1`,
            {
              method: 'GET',
              headers: buildSupabaseServerHeaders(supabaseKey),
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
          // Safe fallback to deterministic metadata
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

  // Step 3B: Instant Telegram Bot push notification (works with or without Resend/Supabase)
  const storedInDatabase = persisted;
  const telegramDelivered = await sendTelegramLeadAlert(record, storedInDatabase, requestId);
  if (!persisted && telegramDelivered) {
    persisted = true;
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

  // Step 3C: Downstream automation webhook (Make.com) with fail-closed HMAC-SHA256 signature
  if (isSafeOutboundHttpsUrl(makeWebhook)) {
    await postSignedOutboundWebhook({
      url: makeWebhook,
      secretEnvName: 'MAKE_WEBHOOK_SECRET',
      payload: record,
      context: 'make-webhook-forward',
      requestId,
    });
  }

  // Step 3D: Optional internal notification + Deliverability-compliant Resend confirmation
  const sanitizedFrom = sanitizeHeaderValue(process.env.LEAD_FROM_EMAIL, 200);
  if (resendKey && sanitizedFrom) {
    const replyToAddress = sanitizeHeaderValue(
      process.env.LEAD_REPLY_TO_EMAIL || FOUNDER_REPLY_TO,
      200
    );
    const internalRecipient = sanitizeHeaderValue(
      process.env.LEAD_TO_EMAIL || FOUNDER_REPLY_TO,
      200
    );
    const safeWorkEmail = sanitizeHeaderValue(String(record.workEmail), 200);
    const safeSubjectCompany = sanitizeHeaderValue(String(record.company), 60);
    const internalSubject = sanitizeHeaderValue(
      `[${String(record.routingQueue)}] ${String(record.referenceId)} (${safeSubjectCompany})`,
      200
    );
    const isGermanLead = String(record.jurisdiction) === 'dach';
    const prospectSubject = sanitizeHeaderValue(
      isGermanLead
        ? `VELTOR System-Audit Bestätigung (${String(record.referenceId)})`
        : `VELTOR Audit Confirmation (${String(record.referenceId)})`,
      200
    );

    try {
      const internalRes = await safeServerFetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: sanitizedFrom,
          to: [internalRecipient],
          reply_to: safeWorkEmail,
          subject: internalSubject,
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
        const unsubSecret =
          readStrongEnvSecret('UNSUBSCRIBE_SIGNING_SECRET') ||
          readStrongEnvSecret('WEBHOOK_SIGNING_SECRET');
        if (unsubSecret) {
          const token = signUnsubscribeToken(
            String(record.referenceId),
            sha256Hex(safeWorkEmail.toLowerCase()),
            unsubSecret
          );
          prospectHeaders['List-Unsubscribe'] =
            `<mailto:${replyToAddress}?subject=unsubscribe>, <https://www.veltorcore.com/api/unsubscribe?token=${encodeURIComponent(token)}>`;
          prospectHeaders['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click';
        } else {
          prospectHeaders['List-Unsubscribe'] = `<mailto:${replyToAddress}?subject=unsubscribe>`;
        }
      }

      const prospectRes = await safeServerFetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: sanitizedFrom,
          to: [safeWorkEmail],
          reply_to: replyToAddress,
          headers: prospectHeaders,
          subject: prospectSubject,
          text: (isGermanLead
            ? [
                `Hallo ${String(record.fullName)},`,
                '',
                `wir haben Ihre System-Audit-Anfrage (${String(record.referenceId)}) für ${String(record.company)} erhalten.`,
                `Ziel-Rückmeldung: ${String(record.responseSla)}.`,
                `Ihre Angaben: ${String(record.domainUrl || 'Website folgt')} · ${String(record.industry)} · Zeitrahmen: ${String(record.timeline || '-')} · Budget: ${String(record.budgetFit || '-')}`,
                'Direkter Kalender-Link (15 Min.): https://cal.com/veltorcore/15min',
                '',
                'Antworten Sie einfach direkt auf diese E-Mail, falls Sie vorab Ihre Domain oder aktuelle Kampagnen-URL teilen möchten.',
                'Ante Katic, VELTOR (Wien)',
              ]
            : [
                `Hello ${String(record.fullName)},`,
                '',
                `We received your system audit request (${String(record.referenceId)}) for ${String(record.company)}.`,
                `Target response SLA: ${String(record.responseSla)}.`,
                `Your details: ${String(record.domainUrl || 'website pending')} · ${String(record.industry)} · Timeline: ${String(record.timeline || '-')} · Budget: ${String(record.budgetFit || '-')}`,
                'Direct calendar link (15 min): https://cal.com/veltorcore/15min',
                '',
                'Reply directly to this email if you want to share your domain or current ad funnel beforehand.',
                'Ante Katic, VELTOR (Vienna)',
              ]
          ).join('\n'),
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

  // Step 3E: Signed server-side conversion ping ONLY when HttpOnly consent cookie verified marketing=true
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
  remoteAddress,
}: LeadRequestInput): Promise<LeadHandlerResponse> {
  const requestId = createRequestId();
  const corsOrigin = resolveAllowedCorsOrigin(headers);
  let lockedIdempotencyKey: string | null = null;

  try {
    // 1. Listener: Strict Content-Type & Same-Origin / CSRF guard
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

    // 2. Listener: Persistent Atomic IP Rate Limiting with accurate Retry-After
    const clientIp = extractTrustedClientIp(headers, remoteAddress);
    const rate = await checkSharedRateLimit({
      namespace: 'lead',
      ip: clientIp,
      windowSeconds: RATE_WINDOW_SECONDS,
      maxRequests: RATE_MAX_REQUESTS,
    });
    if (!rate.allowed) {
      return {
        status: 429,
        corsOrigin,
        retryAfterSeconds: rate.retryAfterSeconds,
        payload: {
          ok: false,
          error:
            'Too many submissions from this connection. Please wait a few minutes or email info@veltorweb.com directly.',
          requestId,
        },
      };
    }

    // 3. Listener: Plain-object & strict allowlist key check
    if (!isPlainObject(body)) {
      return {
        status: 400,
        corsOrigin,
        payload: { ok: false, error: 'Invalid JSON payload.', requestId },
      };
    }

    const unexpectedKeys = findUnexpectedOrForbiddenKeys(body, ALLOWED_LEAD_BODY_KEYS);
    if (unexpectedKeys.length > 0) {
      return {
        status: 400,
        corsOrigin,
        payload: { ok: false, error: 'Unexpected request fields.', requestId },
      };
    }

    // 4. Listener: Honeypot indistinguishable 201 acceptance
    if (typeof body.website_url === 'string' && body.website_url.trim().length > 0) {
      const honeypotGerman =
        typeof body.jurisdiction !== 'string' || body.jurisdiction.trim().toLowerCase() === 'dach';
      return {
        status: 201,
        corsOrigin,
        payload: {
          ok: true,
          referenceId: generateReferenceId(),
          routingQueue: 'VELTOR_STANDARD_DISCOVERY',
          responseSla: honeypotGerman ? 'Innerhalb von 1 Werktag' : 'Within 1 working day',
          fullName: 'Client',
        },
      };
    }

    // 5. Listener: Strict Idempotency-Key format check (>= 16 chars to prevent short-key guessing)
    const rawIdempotencyKey = getHeader(headers, 'idempotency-key').trim();
    if (rawIdempotencyKey && !/^[A-Za-z0-9_-]{16,100}$/.test(rawIdempotencyKey)) {
      return {
        status: 400,
        corsOrigin,
        payload: { ok: false, error: 'Invalid Idempotency-Key header format.', requestId },
      };
    }
    const idempotencyKey = rawIdempotencyKey;

    // 6. Translator: Strict Allowlist Validation BEFORE any idempotency cache lookup (prevents PII disclosure via guessed key)
    const rawJur =
      body.jurisdiction === undefined ? 'dach' : sanitizeText(body.jurisdiction, 10).toLowerCase();
    if (!ALLOWED_JURISDICTIONS.has(rawJur)) {
      return {
        status: 400,
        corsOrigin,
        payload: { ok: false, error: 'Invalid jurisdiction value.', requestId },
      };
    }
    const jurisdiction = rawJur;

    const rawOffer =
      body.offerId === undefined ? 'veltor_high_ticket_setup' : sanitizeText(body.offerId, 80);
    if (!ALLOWED_OFFER_IDS.has(rawOffer)) {
      return {
        status: 400,
        corsOrigin,
        payload: { ok: false, error: 'Invalid offer identifier.', requestId },
      };
    }
    const offerId = rawOffer;

    const rawVariant =
      body.variantId === undefined ? 'A' : sanitizeText(body.variantId, 4).toUpperCase();
    if (!ALLOWED_VARIANTS.has(rawVariant)) {
      return {
        status: 400,
        corsOrigin,
        payload: { ok: false, error: 'Invalid variant identifier.', requestId },
      };
    }
    const variantId = rawVariant;

    if (body.marketingOptIn !== undefined && typeof body.marketingOptIn !== 'boolean') {
      return {
        status: 400,
        corsOrigin,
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
    let emailDnsNotice: 'temp_error_fail_open' | null = null;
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
    } else {
      const emailCheck = await verifyEmailDomainAndMailbox(workEmail);
      if (!emailCheck.valid) {
        if (emailCheck.reason === 'domain_typo' && emailCheck.suggestedEmail) {
          fieldErrors.workEmail =
            jurisdiction === 'dach'
              ? `Tippfehler erkannt. Meinten Sie ${emailCheck.suggestedEmail}?`
              : `Possible typo detected. Did you mean ${emailCheck.suggestedEmail}?`;
        } else if (emailCheck.reason === 'disposable_domain') {
          fieldErrors.workEmail =
            jurisdiction === 'dach'
              ? 'Bitte verwenden Sie eine dauerhafte geschäftliche E-Mail-Adresse statt einer Wegwerf- oder Platzhalter-Adresse.'
              : 'Please use a permanent business email address rather than a disposable or placeholder address.';
        } else if (emailCheck.reason === 'no_mx_records') {
          fieldErrors.workEmail =
            jurisdiction === 'dach'
              ? 'Diese E-Mail-Domain hat keinen gültigen Mailserver (MX-Eintrag). Bitte prüfen Sie die Schreibweise.'
              : 'This email domain has no valid mail server (MX record). Please check for typos.';
        } else if (emailCheck.reason === 'mailbox_not_found') {
          fieldErrors.workEmail =
            jurisdiction === 'dach'
              ? 'Diese E-Mail-Adresse scheint nicht zu existieren. Bitte prüfen Sie Ihre Eingabe.'
              : 'This email address does not appear to exist. Please check your spelling.';
        } else {
          fieldErrors.workEmail = 'Please enter a valid business email address.';
        }
      } else if (emailCheck.dnsStatus === 'temp_error_fail_open') {
        // Explicit fail-open: accept the lead, but surface that MX verification was inconclusive.
        emailDnsNotice = 'temp_error_fail_open';
      }
    }
    if (!privacyAccepted) {
      fieldErrors.privacyAccepted = 'Privacy Policy acknowledgement is required.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return {
        status: 400,
        corsOrigin,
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
          corsOrigin,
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
          corsOrigin,
          payload: { ok: false, error: 'Invalid attribution payload.', requestId },
        };
      }
      rawAttr = body.attribution;
    }

    // 7. Fingerprint-bound idempotency lookup + atomic in-flight reservation lock
    const requestFingerprint = computeRequestFingerprint({
      jurisdiction,
      offerId,
      variantId,
      workEmail,
      fullName,
      company,
      industry,
      budgetFit,
    });

    if (idempotencyKey) {
      const cached = await readIdempotencyRecord(idempotencyKey);
      if (cached) {
        if (!constantTimeHexEqual(cached.fingerprint, requestFingerprint)) {
          return {
            status: 409,
            corsOrigin,
            payload: {
              ok: false,
              error: 'Idempotency-Key was already used for a different request.',
              requestId,
            },
          };
        }
        return { status: 200, corsOrigin, payload: cached.payload };
      }

      const lockAcquired = await acquireIdempotencyLock(idempotencyKey, requestFingerprint);
      if (!lockAcquired) {
        return {
          status: 409,
          corsOrigin,
          retryAfterSeconds: 2,
          payload: {
            ok: false,
            error: 'A matching request is already being processed. Please retry shortly.',
            requestId,
          },
        };
      }
      lockedIdempotencyKey = idempotencyKey;
    }

    // 8. Server-side HttpOnly consent verification (enforces tracking boundaries server-side too)
    const serverConsent = parseServerConsentCookie(headers);
    const allowAnalyticsAttribution =
      serverConsent.verified && (serverConsent.analytics || serverConsent.marketing);
    const allowMarketingClickIds = serverConsent.verified && serverConsent.marketing;

    const routing = scoreAndRouteLead(budgetFit, ticketSize, jurisdiction);
    const referenceId = generateReferenceId();

    const rawChannel = sanitizeText(rawAttr.channel ?? 'direct', 40);
    const rawMode = sanitizeText(rawAttr.landing_mode ?? 'CORPORATE_SITE', 40);
    const safeAuditSlug = sanitizeText(rawAttr.audit_slug, 120);
    const safeLandingPath = sanitizeText(rawAttr.landing_path, 120);
    const effectiveChannel = allowAnalyticsAttribution
      ? ALLOWED_CHANNELS.has(rawChannel)
        ? rawChannel
        : 'direct'
      : safeAuditSlug || safeLandingPath.startsWith('/audit/')
        ? 'warm-outreach'
        : 'direct';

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
        utm_source: allowAnalyticsAttribution ? sanitizeText(rawAttr.utm_source, 100) : '',
        utm_medium: allowAnalyticsAttribution ? sanitizeText(rawAttr.utm_medium, 100) : '',
        utm_campaign: allowAnalyticsAttribution ? sanitizeText(rawAttr.utm_campaign, 120) : '',
        utm_content: allowAnalyticsAttribution ? sanitizeText(rawAttr.utm_content, 120) : '',
        utm_term: allowAnalyticsAttribution ? sanitizeText(rawAttr.utm_term, 120) : '',
        audit_slug: safeAuditSlug,
        gclid: allowMarketingClickIds ? sanitizeText(rawAttr.gclid, 120) : '',
        fbclid: allowMarketingClickIds ? sanitizeText(rawAttr.fbclid, 120) : '',
        li_fat_id: allowMarketingClickIds ? sanitizeText(rawAttr.li_fat_id, 120) : '',
        msclkid: allowMarketingClickIds ? sanitizeText(rawAttr.msclkid, 120) : '',
        referrer: allowAnalyticsAttribution ? sanitizePublicHttpUrl(rawAttr.referrer, 250) : '',
        landing_path: safeLandingPath,
        channel: effectiveChannel,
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

    const responsePayload: Record<string, unknown> = {
      ok: true,
      referenceId: finalReferenceId,
      routingQueue: finalRoutingQueue,
      responseSla: routing.responseSla,
      fullName,
    };
    if (emailDnsNotice) {
      responsePayload.emailVerification = {
        dnsStatus: emailDnsNotice,
        notice: 'Email domain could not be fully verified right now; the request was accepted provisionally.',
      };
    }

    if (idempotencyKey) {
      await saveIdempotencyRecord(idempotencyKey, requestFingerprint, responsePayload);
    }

    return {
      status: persistenceResult.duplicateConflict ? 200 : 201,
      corsOrigin,
      payload: responsePayload,
    };
  } catch (error) {
    await triggerAdminAlert('veltor-lead-capture-handler', error, requestId);
    return {
      status: 503,
      corsOrigin,
      payload: {
        ok: false,
        error:
          'We could not process your request automatically. Please email info@veltorweb.com directly.',
        requestId,
      },
    };
  } finally {
    if (lockedIdempotencyKey) {
      await releaseIdempotencyLock(lockedIdempotencyKey);
    }
  }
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

  const result = await handleLeadCapture({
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
