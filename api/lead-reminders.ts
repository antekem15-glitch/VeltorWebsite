// VELTOR Speed-to-Lead Reminder Cron (/api/lead-reminders)
// Runs on a Vercel Cron schedule. Sends at most two reminders to leads who
// submitted the form (and opted in) but never booked a Cal.com call.
// Hardening:
// - Fail-closed Bearer CRON_SECRET check with constant-time comparison
// - Supabase service-role reads only over validated HTTPS
// - Claim-before-send (conditional update) so overlapping runs cannot double-send
// - Signed RFC-8058 one-click unsubscribe headers, no email PII in the URL
// - Zero internal error leakage; per-lead failures never abort the batch

import { timingSafeEqual } from 'node:crypto';
import {
  buildSupabaseServerHeaders,
  createRequestId,
  getHeader,
  isSafeOutboundHttpsUrl,
  readStrongEnvSecret,
  readSupabaseServerKey,
  safeServerFetch,
  sanitizeHeaderValue,
  sanitizeInternalError,
  sha256Hex,
  signUnsubscribeToken,
  type ApiHeaderMap,
} from './_lib/security.js';

interface ReminderInput {
  headers: ApiHeaderMap;
}

interface ReminderResponse {
  status: number;
  payload: Record<string, unknown>;
}

interface LeadRow {
  reference_id?: unknown;
  full_name?: unknown;
  work_email?: unknown;
  company?: unknown;
  jurisdiction?: unknown;
  created_at?: unknown;
  reminder_count?: unknown;
  last_reminder_at?: unknown;
}

const MAX_BATCH = 25;
const FIRST_REMINDER_AFTER_MS = 24 * 60 * 60 * 1000;
const SECOND_REMINDER_GAP_MS = 48 * 60 * 60 * 1000;
const MIN_CRON_SECRET_LENGTH = 16;
const DEFAULT_CAL_LINK = 'https://cal.com/veltorcore/15min';
const DEFAULT_SITE_URL = 'https://www.veltorcore.com';

function constantTimeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function readCronSecret(): string | null {
  const raw = (process.env.CRON_SECRET || '').trim();
  return raw.length >= MIN_CRON_SECRET_LENGTH ? raw : null;
}

function isAuthorizedCron(headers: ApiHeaderMap): boolean {
  const secret = readCronSecret();
  if (!secret) return false;
  const auth = getHeader(headers, 'authorization').trim();
  const provided = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : '';
  return provided.length > 0 && constantTimeEqual(provided, secret);
}

function buildUnsubscribeUrl(referenceId: string, email: string): string {
  const secret =
    readStrongEnvSecret('UNSUBSCRIBE_SIGNING_SECRET') || readStrongEnvSecret('WEBHOOK_SIGNING_SECRET');
  if (!secret || !referenceId || !email) return '';
  try {
    const token = signUnsubscribeToken(referenceId, sha256Hex(email.toLowerCase()), secret);
    const base = (process.env.PUBLIC_SITE_URL || DEFAULT_SITE_URL).trim().replace(/\/+$/, '');
    return `${base}/api/unsubscribe?token=${encodeURIComponent(token)}`;
  } catch {
    return '';
  }
}

function buildReminderCopy(
  row: LeadRow,
  calLink: string,
  optOutUrl: string
): { subject: string; text: string } {
  const isGerman = String(row.jurisdiction || '') === 'dach';
  const referenceId = String(row.reference_id || '').trim();
  const fullName = String(row.full_name || '').trim();
  const firstName = fullName.split(/\s+/)[0] || '';
  const company = String(row.company || '').trim();

  if (isGerman) {
    const lines = [
      firstName ? `Hallo ${firstName},` : 'Hallo,',
      '',
      `kurze Erinnerung: Ihre Audit-Anfrage (${referenceId})${company ? ` für ${company}` : ''} ist bei uns eingegangen, ein Termin ist aber noch nicht gebucht.`,
      '',
      `Nächster Schritt: 15 Minuten direkt im Kalender wählen: ${calLink}`,
      '',
      'Falls Sie den Termin schon gebucht haben, können Sie diese Mail ignorieren.',
    ];
    if (optOutUrl) lines.push('', `Kein Interesse mehr? Abmelden: ${optOutUrl}`);
    return {
      subject: sanitizeHeaderValue(`Ihr offener 15-Minuten-Termin (${referenceId})`, 200),
      text: lines.join('\n'),
    };
  }

  const lines = [
    firstName ? `Hi ${firstName},` : 'Hi there,',
    '',
    `quick reminder: we received your audit request (${referenceId})${company ? ` for ${company}` : ''}, but no call is booked yet.`,
    '',
    `Next step: pick a 15-minute slot here: ${calLink}`,
    '',
    'If you already booked a call, just ignore this email.',
  ];
  if (optOutUrl) lines.push('', `No longer interested? Unsubscribe: ${optOutUrl}`);
  return {
    subject: sanitizeHeaderValue(`Your open 15-minute call (${referenceId})`, 200),
    text: lines.join('\n'),
  };
}

async function sendReminderEmail(options: {
  resendKey: string;
  from: string;
  replyTo: string;
  to: string;
  subject: string;
  text: string;
  optOutUrl: string;
}): Promise<boolean> {
  const headers: Record<string, string> = {};
  if (options.optOutUrl) {
    headers['List-Unsubscribe'] = `<${options.optOutUrl}>`;
    headers['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click';
  }
  const res = await safeServerFetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${options.resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: options.from,
      to: [options.to],
      reply_to: options.replyTo,
      subject: options.subject,
      text: options.text,
      headers,
    }),
  });
  return res.ok;
}

async function fetchUnsubscribedHashes(): Promise<Set<string>> {
  const hashes = new Set<string>();
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!isSafeOutboundHttpsUrl(upstashUrl) || !upstashToken) return hashes;
  try {
    const res = await safeServerFetch(upstashUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${upstashToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(['SMEMBERS', 'veltor:unsubscribed']),
    });
    if (res.ok) {
      const data = (await res.json()) as { result?: unknown };
      if (Array.isArray(data.result)) {
        for (const item of data.result) {
          if (typeof item === 'string') hashes.add(item);
        }
      }
    }
  } catch {
    // Supabase marketing_opt_in remains the primary consent gate
  }
  return hashes;
}

export async function handleLeadReminders({ headers }: ReminderInput): Promise<ReminderResponse> {
  const requestId = createRequestId();

  if (!isAuthorizedCron(headers)) {
    return { status: 401, payload: { ok: false, error: 'Unauthorized.', requestId } };
  }

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = readSupabaseServerKey();
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const from = sanitizeHeaderValue(process.env.LEAD_FROM_EMAIL, 200);
  const replyTo = sanitizeHeaderValue(process.env.LEAD_REPLY_TO_EMAIL || 'info@veltorweb.com', 200);
  const calLink = sanitizeHeaderValue(process.env.REMINDER_CAL_LINK || DEFAULT_CAL_LINK, 240);

  if (!isSafeOutboundHttpsUrl(supabaseUrl) || !supabaseKey || !resendKey || !from) {
    return {
      status: 503,
      payload: { ok: false, error: 'Reminder service is not configured.', requestId },
    };
  }

  const now = Date.now();
  const cutoff = new Date(now - FIRST_REMINDER_AFTER_MS).toISOString();
  const query = [
    'select=reference_id,full_name,work_email,company,jurisdiction,created_at,reminder_count,last_reminder_at',
    'booked_at=is.null',
    'reminder_count=lt.2',
    'marketing_opt_in=eq.true',
    `created_at=lt.${encodeURIComponent(cutoff)}`,
    'order=created_at.asc',
    `limit=${MAX_BATCH}`,
  ].join('&');

  let rows: LeadRow[] = [];
  try {
    const listRes = await safeServerFetch(`${supabaseUrl}/rest/v1/veltor_leads?${query}`, {
      method: 'GET',
      headers: buildSupabaseServerHeaders(supabaseKey),
    });
    if (!listRes.ok) {
      return { status: 502, payload: { ok: false, error: 'Could not load leads.', requestId } };
    }
    const parsed = (await listRes.json()) as unknown;
    rows = Array.isArray(parsed) ? (parsed as LeadRow[]) : [];
  } catch (err) {
    const safeErr = sanitizeInternalError(err);
    console.error('[veltor-reminder-query-error]', { requestId, errorClass: safeErr.errorClass });
    return { status: 502, payload: { ok: false, error: 'Could not load leads.', requestId } };
  }

  const unsubscribed = await fetchUnsubscribedHashes();
  let sent = 0;
  let skipped = 0;

  for (const row of rows) {
    const referenceId = String(row.reference_id || '').trim();
    const email = String(row.work_email || '').trim().toLowerCase();
    const count = Number(row.reminder_count) || 0;
    const lastAt = row.last_reminder_at ? Date.parse(String(row.last_reminder_at)) : 0;

    if (!/^VL-\d{4}-[A-F0-9]{8}$/.test(referenceId) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      skipped += 1;
      continue;
    }
    if (count >= 2) {
      skipped += 1;
      continue;
    }
    if (count === 1 && Number.isFinite(lastAt) && now - lastAt < SECOND_REMINDER_GAP_MS) {
      skipped += 1;
      continue;
    }
    if (unsubscribed.has(sha256Hex(email))) {
      skipped += 1;
      continue;
    }

    // Claim the reminder slot atomically before sending (prevents double-send on overlap).
    const nowIso = new Date().toISOString();
    const claimUrl =
      `${supabaseUrl}/rest/v1/veltor_leads?reference_id=eq.${encodeURIComponent(referenceId)}` +
      `&reminder_count=eq.${count}`;
    let claimed = false;
    try {
      const claimRes = await safeServerFetch(claimUrl, {
        method: 'PATCH',
        headers: buildSupabaseServerHeaders(supabaseKey, {
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        }),
        body: JSON.stringify({ reminder_count: count + 1, last_reminder_at: nowIso }),
      });
      if (claimRes.ok) {
        const claimedRows = (await claimRes.json().catch(() => [])) as unknown;
        claimed = Array.isArray(claimedRows) && claimedRows.length > 0;
      }
    } catch {
      claimed = false;
    }
    if (!claimed) {
      skipped += 1;
      continue;
    }

    const optOutUrl = buildUnsubscribeUrl(referenceId, email);
    const copy = buildReminderCopy(row, calLink, optOutUrl);
    let delivered = false;
    try {
      delivered = await sendReminderEmail({
        resendKey,
        from,
        replyTo,
        to: email,
        subject: copy.subject,
        text: copy.text,
        optOutUrl,
      });
    } catch {
      delivered = false;
    }

    if (delivered) {
      sent += 1;
      continue;
    }

    // Roll the claim back so the next run can retry this lead.
    try {
      await safeServerFetch(
        `${supabaseUrl}/rest/v1/veltor_leads?reference_id=eq.${encodeURIComponent(referenceId)}` +
          `&reminder_count=eq.${count + 1}`,
        {
          method: 'PATCH',
          headers: buildSupabaseServerHeaders(supabaseKey, {
            'Content-Type': 'application/json',
            Prefer: 'return=minimal',
          }),
          body: JSON.stringify({ reminder_count: count, last_reminder_at: row.last_reminder_at || null }),
        }
      );
    } catch {
      // The lead simply loses one reminder; no duplicate is sent.
    }
    skipped += 1;
  }

  return {
    status: 200,
    payload: { ok: true, processed: rows.length, sent, skipped, requestId },
  };
}

interface VercelReq {
  method?: string;
  headers: ApiHeaderMap;
}

interface VercelRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (data: unknown) => void };
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET' && req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  const result = await handleLeadReminders({ headers: req.headers });
  res.status(result.status).json(result.payload);
}
