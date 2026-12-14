// VELTOR Fail-Safe Backend Trio (/api/lead-capture)
// 1. Listener: Strict Same-Origin + JSON Content-Type, Honeypot, Persistent Upstash Rate-Limiting, Bounded Idempotency
// 2. Translator: Allowlist Validation, Sanitization, URL/Email Header Hardening, Estimator + Attribution Merge, Server Consent Gate
// 3. Brain: Durable Persistence (Supabase Postgres RLS / Upstash Queue) BEFORE Resend / Make.com / Server CAPI
// 4. Deliverability: Reply-To founder inbox + RFC-8058 One-Click List-Unsubscribe on consent follow-ups
// 5. Global Error Handler: Structured Server Logs (no PII/secrets) + HTTPS-Validated Alert Webhook

import { randomBytes } from 'node:crypto';
import {
  extractTrustedClientIp,
  hasJsonContentType,
  isTrustedSameOrigin,
  parseServerConsentCookie,
} from './consent-state.ts';

interface HeaderMap {
  [key: string]: string | string[] | undefined;
}

interface LeadRequestInput {
  headers: HeaderMap;
  body: Record<string, unknown>;
}

interface LeadHandlerResponse {
  status: number;
  payload: Record<string, unknown>;
}

interface CachedIdempotencyEntry {
  payload: Record<string, unknown>;
  createdAt: number;
}

const fallbackIdempotency = new Map<string, CachedIdempotencyEntry>();
const fallbackRate = new Map<string, { count: number; windowStart: number }>();

const RATE_WINDOW_SECONDS = 600;
const RATE_MAX_REQUESTS = 8;
const MAX_BODY_BYTES = 16_384;
const MAX_MEMORY_ENTRIES = 500;
const IDEMPOTENCY_TTL_MS = 60 * 60 * 1000;
const OUTBOUND_TIMEOUT_MS = 5_000;
const FOUNDER_REPLY_TO = 'ante.katic@veltorweb.com';

const ALLOWED_JURISDICTIONS = new Set(['dach', 'uk', 'ie']);
const ALLOWED_VARIANTS = new Set(['A', 'B']);
const ALLOWED_OFFER_IDS = new Set(['veltor_high_ticket_setup']);
const ALLOWED_CHANNELS = new Set(['cold-paid', 'warm-outreach', 'high-intent-search', 'direct']);
const ALLOWED_LANDING_MODES = new Set(['CORPORATE_SITE', 'CAMPAIGN_LANDING_PAGE']);

function sanitizeText(value: unknown, maxLength = 250): string {
  return String(value ?? '')
    .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function sanitizeHeaderValue(value: string, maxLength = 160): string {
  return value.replace(/[\r\n\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

function sanitizeHttpUrl(value: unknown, maxLength = 160): string {
  const raw = sanitizeText(value, maxLength);
  if (!raw) return '';
  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    if (!parsed.hostname.includes('.')) return '';
    return parsed.origin + (parsed.pathname === '/' ? '' : parsed.pathname).slice(0, 80);
  } catch {
    return '';
  }
}

function isSafeOutboundHttpsUrl(rawUrl: string | undefined): rawUrl is string {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    // Block cloud metadata & loopback/private targets against SSRF misconfiguration
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function getHeader(headers: HeaderMap, name: string): string {
  const value = headers[name.toLowerCase()] ?? headers[name];
  if (Array.isArray(value)) return value[0] || '';
  return value || '';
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

async function checkPersistentRateLimit(ip: string): Promise<boolean> {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (isSafeOutboundHttpsUrl(upstashUrl) && upstashToken) {
    try {
      const key = encodeURIComponent(`veltor:rl:${ip}`);
      const incrRes = await fetch(`${upstashUrl}/incr/${key}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${upstashToken}` },
        signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
      });
      if (incrRes.ok) {
        const data = (await incrRes.json()) as { result?: number };
        const count = Number(data.result || 1);
        if (count === 1) {
          await fetch(`${upstashUrl}/expire/${key}/${RATE_WINDOW_SECONDS}`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${upstashToken}` },
            signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
          });
        }
        return count <= RATE_MAX_REQUESTS;
      }
    } catch {
      // Fall through to bounded local rate limiter so temporary Redis hiccups still enforce throttling
    }
  }

  const now = Date.now();
  pruneBoundedMap(fallbackRate, (entry) => now - entry.windowStart > RATE_WINDOW_SECONDS * 1000);

  const entry = fallbackRate.get(ip);
  if (!entry || now - entry.windowStart > RATE_WINDOW_SECONDS * 1000) {
    fallbackRate.set(ip, { count: 1, windowStart: now });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) return false;
  entry.count += 1;
  return true;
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

async function triggerAdminAlert(context: string, error: unknown): Promise<void> {
  const message = error instanceof Error ? error.message : 'Unexpected server error';
  console.error('[veltor-lead-capture-error]', {
    context,
    message: sanitizeText(message, 200),
    timestamp: new Date().toISOString(),
  });

  const webhookUrl = process.env.ALERT_WEBHOOK_URL;
  if (!isSafeOutboundHttpsUrl(webhookUrl)) return;
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
      body: JSON.stringify({
        service: 'veltor-lead-capture',
        context,
        error: sanitizeText(message, 200),
        timestamp: new Date().toISOString(),
      }),
    });
  } catch (alertErr) {
    console.error('[veltor-alert-webhook-failed]', alertErr instanceof Error ? alertErr.message : 'failed');
  }
}

async function persistAndForward(
  record: Record<string, unknown>,
  serverConsentVerifiedMarketing: boolean
): Promise<void> {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  const makeWebhook = process.env.MAKE_WEBHOOK_URL;
  const resendKey = process.env.RESEND_API_KEY;
  const serverConversionWebhook = process.env.SERVER_CONVERSION_WEBHOOK_URL;

  // Step 3A: Persist durably BEFORE any downstream CRM / Resend / Make.com call
  if (isSafeOutboundHttpsUrl(supabaseUrl) && supabaseKey) {
    const dbRes = await fetch(`${supabaseUrl}/rest/v1/veltor_leads`, {
      method: 'POST',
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
    if (!dbRes.ok) {
      throw new Error(`Supabase persistence returned HTTP ${dbRes.status}`);
    }
  } else if (isSafeOutboundHttpsUrl(upstashUrl) && upstashToken) {
    const qRes = await fetch(`${upstashUrl}/rpush/veltor_lead_queue`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${upstashToken}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
      body: JSON.stringify([JSON.stringify(record)]),
    });
    if (!qRes.ok) {
      throw new Error(`Upstash queue returned HTTP ${qRes.status}`);
    }
  }

  // Step 3B: Downstream automation webhook (Make.com) - failures alert admin without losing DB record
  if (isSafeOutboundHttpsUrl(makeWebhook)) {
    try {
      const makeRes = await fetch(makeWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
        body: JSON.stringify(record),
      });
      if (!makeRes.ok) {
        await triggerAdminAlert('make-webhook-forward', new Error(`HTTP ${makeRes.status}`));
      }
    } catch (err) {
      await triggerAdminAlert('make-webhook-forward', err);
    }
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
        await triggerAdminAlert('resend-internal-dispatch', new Error(`HTTP ${internalRes.status}`));
      }

      // Prospect confirmation with Reply-To + RFC-8058 One-Click Unsubscribe on marketing opt-in
      const prospectHeaders: Record<string, string> = {};
      if (record.marketingOptIn) {
        prospectHeaders['List-Unsubscribe'] =
          `<mailto:${replyToAddress}?subject=unsubscribe>, <https://veltorweb.com/privacy-policy>`;
        prospectHeaders['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click';
      }

      const prospectRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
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
        await triggerAdminAlert('resend-prospect-dispatch', new Error(`HTTP ${prospectRes.status}`));
      }
    } catch (err) {
      await triggerAdminAlert('resend-email-dispatch', err);
    }
  }

  // Step 3D: Server-side conversion ping ONLY when HttpOnly consent cookie verified marketing=true
  if (isSafeOutboundHttpsUrl(serverConversionWebhook) && serverConsentVerifiedMarketing) {
    try {
      const convRes = await fetch(serverConversionWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
        body: JSON.stringify({
          event_name: 'generate_lead',
          event_id: record.referenceId,
          jurisdiction: record.jurisdiction,
          offer_id: record.offerId,
          variant_id: record.variantId,
          attribution: record.attribution,
          timestamp: record.receivedAt,
        }),
      });
      if (!convRes.ok) {
        await triggerAdminAlert('server-conversion-webhook', new Error(`HTTP ${convRes.status}`));
      }
    } catch (err) {
      await triggerAdminAlert('server-conversion-webhook', err);
    }
  }
}

export async function handleLeadCapture({
  headers,
  body,
}: LeadRequestInput): Promise<LeadHandlerResponse> {
  try {
    // 1. Listener: Strict Content-Type & Same-Origin / CSRF guard
    if (!hasJsonContentType(headers)) {
      return { status: 415, payload: { error: 'Content-Type must be application/json.' } };
    }
    if (!isTrustedSameOrigin(headers)) {
      return { status: 403, payload: { error: 'Cross-origin request rejected.' } };
    }

    // 2. Listener: Persistent Rate Limiting (trusted IP extraction)
    const clientIp = extractTrustedClientIp(headers);
    const allowed = await checkPersistentRateLimit(clientIp);
    if (!allowed) {
      return {
        status: 429,
        payload: {
          error:
            'Too many submissions from this connection. Please wait a few minutes or email ante.katic@veltorweb.com directly.',
        },
      };
    }

    // 3. Listener: Honeypot silent 200 OK
    if (typeof body.website_url === 'string' && body.website_url.trim().length > 0) {
      return {
        status: 200,
        payload: {
          ok: true,
          referenceId: 'VL-ACCEPTED',
          routingQueue: 'VELTOR_STANDARD_DISCOVERY',
          responseSla: 'Within 1 working day',
          fullName: 'Client',
        },
      };
    }

    // 4. Listener: Bounded Idempotency-Key deduplication
    const now = Date.now();
    pruneBoundedMap(fallbackIdempotency, (entry) => now - entry.createdAt > IDEMPOTENCY_TTL_MS);

    const idempotencyKey = sanitizeText(getHeader(headers, 'idempotency-key'), 100).replace(
      /[^a-zA-Z0-9_-]/g,
      ''
    );
    if (idempotencyKey) {
      const cached = fallbackIdempotency.get(idempotencyKey);
      if (cached && now - cached.createdAt <= IDEMPOTENCY_TTL_MS) {
        return { status: 200, payload: cached.payload };
      }
    }

    // 5. Server-side HttpOnly consent verification
    const serverConsent = parseServerConsentCookie(headers);

    // 6. Translator: Allowlist Validation & Sanitization
    const rawJur = sanitizeText(body.jurisdiction || 'dach', 10).toLowerCase();
    const jurisdiction = ALLOWED_JURISDICTIONS.has(rawJur) ? rawJur : 'dach';

    const rawOffer = sanitizeText(body.offerId || 'veltor_high_ticket_setup', 80);
    const offerId = ALLOWED_OFFER_IDS.has(rawOffer) ? rawOffer : 'veltor_high_ticket_setup';

    const rawVariant = sanitizeText(body.variantId || 'A', 4).toUpperCase();
    const variantId = ALLOWED_VARIANTS.has(rawVariant) ? rawVariant : 'A';

    const budgetFit = sanitizeText(body.budgetFit || body.preferredTier || '', 120);
    const maintenanceOption = sanitizeText(body.maintenanceOption || 'One-time setup only', 100);
    const industry = sanitizeText(body.industry || 'General B2B', 120);
    const ticketSize = sanitizeText(body.ticketSize || '', 80);
    const timeline = sanitizeText(body.timeline || '', 80);
    const fullName = sanitizeText(body.fullName, 120);
    const company = sanitizeText(body.company, 140);
    const domainUrl = sanitizeHttpUrl(body.domainUrl, 160);
    const phone = sanitizeText(body.phone, 40);
    const workEmail = sanitizeHeaderValue(sanitizeText(body.workEmail, 160).toLowerCase(), 160);
    const privacyAccepted = body.privacyAccepted === true;
    const marketingOptIn = body.marketingOptIn === true;

    const fieldErrors: Record<string, string> = {};
    if (fullName.length < 2) fieldErrors.fullName = 'Please enter your full name.';
    if (company.length < 2) fieldErrors.company = 'Please enter your company name.';
    if (phone.length > 0 && phone.replace(/[^0-9+]/g, '').length < 7) {
      fieldErrors.phone = 'Please enter a valid telephone number or leave this field blank.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail)) {
      fieldErrors.workEmail = 'Please enter a valid business email address.';
    }
    if (!privacyAccepted) {
      fieldErrors.privacyAccepted = 'Privacy Policy acknowledgement is required.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return {
        status: 400,
        payload: {
          error: 'Please check the highlighted required fields.',
          fieldErrors,
        },
      };
    }

    const routing = scoreAndRouteLead(budgetFit, ticketSize);
    const referenceId = `VL-${new Date().getFullYear()}-${randomBytes(4).toString('hex').toUpperCase()}`;

    const rawAttr =
      typeof body.attribution === 'object' && body.attribution !== null && !Array.isArray(body.attribution)
        ? (body.attribution as Record<string, unknown>)
        : {};

    const rawEst =
      typeof body.estimator === 'object' && body.estimator !== null && !Array.isArray(body.estimator)
        ? (body.estimator as Record<string, unknown>)
        : {};

    const rawChannel = sanitizeText(rawAttr.channel || 'direct', 40);
    const rawMode = sanitizeText(rawAttr.landing_mode || 'CORPORATE_SITE', 40);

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
        referrer: sanitizeHttpUrl(rawAttr.referrer, 250),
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

    await persistAndForward(record, serverConsent.verified && serverConsent.marketing);

    // Return minimal client-required fields only (no internal backend mode / webhook telemetry exposure)
    const responsePayload: Record<string, unknown> = {
      ok: true,
      referenceId,
      routingQueue: routing.routingQueue,
      responseSla: routing.responseSla,
      fullName,
    };

    if (idempotencyKey) {
      fallbackIdempotency.set(idempotencyKey, { payload: responsePayload, createdAt: now });
    }

    return { status: 201, payload: responsePayload };
  } catch (error) {
    await triggerAdminAlert('veltor-lead-capture-handler', error);
    return {
      status: 500,
      payload: {
        error:
          'We could not process your request automatically. Please email ante.katic@veltorweb.com directly.',
      },
    };
  }
}

interface VercelReq {
  method?: string;
  headers: HeaderMap;
  body?: unknown;
}

interface VercelRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (data: unknown) => void };
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Vary', 'Origin');

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  let parsedBody: Record<string, unknown>;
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
  } else {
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

  const result = await handleLeadCapture({ headers: req.headers, body: parsedBody });
  res.status(result.status).json(result.payload);
}
