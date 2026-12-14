// VELTOR Fail-Safe Backend Trio (/api/lead-capture)
// 1. Listener: Same-Origin, Honeypot, Persistent Upstash Redis Rate-Limiting, Idempotency-Key
// 2. Translator: Sanitization, Validation, Attribution Merge, Lead Scoring & Routing
// 3. Brain: Durable Persistence (Supabase Postgres RLS / Upstash Queue) BEFORE Make.com / Email
// 4. Global Error Handler: Structured Server Logs + Instant Alert Webhook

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

const fallbackIdempotency = new Map<string, Record<string, unknown>>();
const fallbackRate = new Map<string, { count: number; windowStart: number }>();

const RATE_WINDOW_SECONDS = 600;
const RATE_MAX_REQUESTS = 8;

function sanitizeText(value: unknown, maxLength = 250): string {
  return String(value ?? '')
    .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function getHeader(headers: HeaderMap, name: string): string {
  const value = headers[name.toLowerCase()] ?? headers[name];
  if (Array.isArray(value)) return value[0] || '';
  return value || '';
}

function getClientIp(headers: HeaderMap): string {
  const forwarded = getHeader(headers, 'x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return getHeader(headers, 'x-real-ip') || 'unknown';
}

function checkSameOrigin(headers: HeaderMap): boolean {
  const origin = getHeader(headers, 'origin');
  const host = getHeader(headers, 'host');
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function checkPersistentRateLimit(ip: string): Promise<boolean> {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (upstashUrl && upstashToken) {
    const key = encodeURIComponent(`veltor:rl:${ip}`);
    const incrRes = await fetch(`${upstashUrl}/incr/${key}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${upstashToken}` },
    });
    if (incrRes.ok) {
      const data = (await incrRes.json()) as { result?: number };
      const count = Number(data.result || 1);
      if (count === 1) {
        await fetch(`${upstashUrl}/expire/${key}/${RATE_WINDOW_SECONDS}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${upstashToken}` },
        });
      }
      return count <= RATE_MAX_REQUESTS;
    }
  }

  // Local dev fallback when Redis env vars are unset
  const now = Date.now();
  const entry = fallbackRate.get(ip);
  if (!entry || now - entry.windowStart > RATE_WINDOW_SECONDS * 1000) {
    fallbackRate.set(ip, { count: 1, windowStart: now });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) return false;
  entry.count += 1;
  return true;
}

function scoreAndRouteLead(ticketSize: string, preferredTier: string): {
  leadScore: number;
  routingQueue: string;
  responseSla: string;
} {
  const highTicket =
    ticketSize.includes('25.000') ||
    ticketSize.includes('25,000') ||
    ticketSize.includes('8.000') ||
    ticketSize.includes('8,000') ||
    preferredTier.includes('Command') ||
    preferredTier.includes('Vector');

  if (highTicket) {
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
  const message = error instanceof Error ? error.message : String(error);
  console.error('[veltor-lead-capture-error]', {
    context,
    message,
    timestamp: new Date().toISOString(),
  });

  const webhookUrl = process.env.ALERT_WEBHOOK_URL;
  if (!webhookUrl) return;
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service: 'veltor-lead-capture',
        context,
        error: message,
        timestamp: new Date().toISOString(),
      }),
    });
  } catch (alertErr) {
    console.error('[veltor-alert-webhook-failed]', alertErr);
  }
}

async function persistAndForward(record: Record<string, unknown>): Promise<string> {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  const makeWebhook = process.env.MAKE_WEBHOOK_URL;
  const resendKey = process.env.RESEND_API_KEY;

  let mode = 'demo-fallback';

  // Step 3A: Persist durably BEFORE any downstream CRM / Make.com call
  if (supabaseUrl && supabaseKey) {
    const dbRes = await fetch(`${supabaseUrl}/rest/v1/veltor_leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        reference_id: record.referenceId,
        idempotency_key: record.idempotencyKey,
        jurisdiction: record.jurisdiction,
        offer_id: record.offerId,
        variant_id: record.variantId,
        routing_queue: record.routingQueue,
        lead_score: record.leadScore,
        preferred_tier: record.preferredTier,
        industry: record.industry,
        ticket_size: record.ticketSize,
        timeline: record.timeline,
        full_name: record.fullName,
        company: record.company,
        phone: record.phone,
        work_email: record.workEmail,
        privacy_accepted: record.privacyAccepted,
        marketing_opt_in: record.marketingOptIn,
        attribution: record.attribution,
      }),
    });
    if (!dbRes.ok) {
      throw new Error(`Supabase persistence returned HTTP ${dbRes.status}`);
    }
    mode = 'supabase-postgres';
  } else if (upstashUrl && upstashToken) {
    const qRes = await fetch(`${upstashUrl}/rpush/veltor_lead_queue`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${upstashToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([JSON.stringify(record)]),
    });
    if (!qRes.ok) {
      throw new Error(`Upstash queue returned HTTP ${qRes.status}`);
    }
    mode = 'upstash-durable-queue';
  }

  // Step 3B: Downstream automation webhook (Make.com) - failures alert admin without losing DB record
  if (makeWebhook) {
    try {
      const makeRes = await fetch(makeWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      });
      if (!makeRes.ok) {
        await triggerAdminAlert('make-webhook-forward', new Error(`HTTP ${makeRes.status}`));
      }
    } catch (err) {
      await triggerAdminAlert('make-webhook-forward', err);
    }
  }

  // Step 3C: Optional transactional email via Resend
  if (resendKey && process.env.LEAD_FROM_EMAIL && process.env.LEAD_TO_EMAIL) {
    try {
      const mailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.LEAD_FROM_EMAIL,
          to: [process.env.LEAD_TO_EMAIL],
          subject: `[${String(record.routingQueue)}] ${String(record.referenceId)} (${String(record.company)})`,
          text: `VELTOR Lead ${String(record.referenceId)}\nRegion: ${String(record.jurisdiction)}\nName: ${String(record.fullName)}\nCompany: ${String(record.company)}\nPhone: ${String(record.phone)}\nEmail: ${String(record.workEmail)}\nSector: ${String(record.industry)}\nDeal Size: ${String(record.ticketSize)}\nPackage: ${String(record.preferredTier)}`,
        }),
      });
      if (!mailRes.ok) {
        await triggerAdminAlert('resend-email-dispatch', new Error(`HTTP ${mailRes.status}`));
      }
    } catch (err) {
      await triggerAdminAlert('resend-email-dispatch', err);
    }
  }

  return mode;
}

export async function handleLeadCapture({
  headers,
  body,
}: LeadRequestInput): Promise<LeadHandlerResponse> {
  try {
    // 1. Listener: Origin check
    if (!checkSameOrigin(headers)) {
      return { status: 403, payload: { error: 'Cross-origin request rejected.' } };
    }

    // 2. Listener: Persistent Rate Limiting
    const clientIp = getClientIp(headers);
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
          mode: 'demo-fallback',
        },
      };
    }

    // 4. Listener: Idempotency-Key deduplication
    const idempotencyKey = sanitizeText(getHeader(headers, 'idempotency-key'), 100);
    if (idempotencyKey && fallbackIdempotency.has(idempotencyKey)) {
      return {
        status: 200,
        payload: fallbackIdempotency.get(idempotencyKey)!,
      };
    }

    // 5. Translator: Sanitization & Validation
    const jurisdiction = sanitizeText(body.jurisdiction || 'dach', 10);
    const offerId = sanitizeText(body.offerId || 'veltor_vector_engine', 80);
    const variantId = sanitizeText(body.variantId || 'A', 4);
    const preferredTier = sanitizeText(body.preferredTier || 'Undecided', 80);
    const industry = sanitizeText(body.industry || 'General B2B', 120);
    const ticketSize = sanitizeText(body.ticketSize || '', 80);
    const timeline = sanitizeText(body.timeline || '', 80);
    const fullName = sanitizeText(body.fullName, 120);
    const company = sanitizeText(body.company, 140);
    const phone = sanitizeText(body.phone, 40);
    const workEmail = sanitizeText(body.workEmail, 160).toLowerCase();
    const privacyAccepted = Boolean(body.privacyAccepted);
    const marketingOptIn = Boolean(body.marketingOptIn);

    const fieldErrors: Record<string, string> = {};
    if (fullName.length < 2) fieldErrors.fullName = 'Please enter your full name.';
    if (company.length < 2) fieldErrors.company = 'Please enter your company name.';
    if (phone.replace(/[^0-9+]/g, '').length < 7) {
      fieldErrors.phone = 'Please enter a valid business telephone number.';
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

    const routing = scoreAndRouteLead(ticketSize, preferredTier);
    const referenceId = `VL-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const rawAttr =
      typeof body.attribution === 'object' && body.attribution !== null
        ? (body.attribution as Record<string, unknown>)
        : {};

    const record: Record<string, unknown> = {
      referenceId,
      idempotencyKey: idempotencyKey || null,
      jurisdiction,
      offerId,
      variantId,
      preferredTier,
      industry,
      ticketSize,
      timeline,
      fullName,
      company,
      phone,
      workEmail,
      privacyAccepted,
      marketingOptIn,
      attribution: {
        utm_source: sanitizeText(rawAttr.utm_source, 100),
        utm_medium: sanitizeText(rawAttr.utm_medium, 100),
        utm_campaign: sanitizeText(rawAttr.utm_campaign, 120),
        utm_content: sanitizeText(rawAttr.utm_content, 120),
        utm_term: sanitizeText(rawAttr.utm_term, 120),
        gclid: sanitizeText(rawAttr.gclid, 120),
        fbclid: sanitizeText(rawAttr.fbclid, 120),
        li_fat_id: sanitizeText(rawAttr.li_fat_id, 120),
        msclkid: sanitizeText(rawAttr.msclkid, 120),
        referrer: sanitizeText(rawAttr.referrer, 250),
        channel: sanitizeText(rawAttr.channel || 'direct', 40),
      },
      ...routing,
      receivedAt: new Date().toISOString(),
    };

    const mode = await persistAndForward(record);

    const responsePayload: Record<string, unknown> = {
      ok: true,
      referenceId,
      routingQueue: routing.routingQueue,
      responseSla: routing.responseSla,
      fullName,
      mode,
    };

    if (idempotencyKey) {
      fallbackIdempotency.set(idempotencyKey, responsePayload);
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
  status: (code: number) => { json: (data: unknown) => void };
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }
  const parsedBody =
    typeof req.body === 'string'
      ? (JSON.parse(req.body || '{}') as Record<string, unknown>)
      : ((req.body || {}) as Record<string, unknown>);

  const result = await handleLeadCapture({ headers: req.headers, body: parsedBody });
  res.status(result.status).json(result.payload);
}
