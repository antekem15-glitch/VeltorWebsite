// VELTOR Cal.com Webhook -> Instant Telegram Bot Alert (/api/cal-webhook)
// Hardening:
// - Fail-closed HMAC-SHA256 verification of X-Cal-Signature-256 over exact raw request body
// - Constant-time digest comparison (crypto.timingSafeEqual)
// - Bounded body size (64 KB), strict JSON Content-Type, shared IP rate limit
// - SSRF-safe outbound Telegram Bot API delivery with zero token leakage

import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  buildSupabaseServerHeaders,
  checkSharedRateLimit,
  createRequestId,
  extractTrustedClientIp,
  getHeader,
  hasJsonContentType,
  isPlainObject,
  isSafeOutboundHttpsUrl,
  readSupabaseServerKey,
  safeServerFetch,
  sanitizeInternalError,
  type ApiHeaderMap,
} from './_lib/security.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

interface CalWebhookInput {
  headers: ApiHeaderMap;
  rawBody: string;
  remoteAddress?: string;
}

interface CalWebhookResponse {
  status: number;
  payload: Record<string, unknown>;
  retryAfterSeconds?: number;
}

const MAX_BODY_BYTES = 65_536;
const RATE_WINDOW_SECONDS = 60;
const RATE_MAX_REQUESTS = 60;
const MIN_CAL_SECRET_LENGTH = 16;

const TELEGRAM_BOT_TOKEN_PATTERN = /^\d{6,15}:[A-Za-z0-9_-]{20,80}$/;
const TELEGRAM_CHAT_ID_PATTERN = /^-?\d{5,20}$/;

const GENERIC_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'outlook.com',
  'outlook.de',
  'hotmail.com',
  'live.com',
  'yahoo.com',
  'icloud.com',
  'gmx.de',
  'gmx.at',
  'web.de',
  'proton.me',
  'protonmail.com',
]);

const EVENT_LABELS: Record<string, string> = {
  BOOKING_CREATED: '📅 NEUER CALL GEBUCHT (Cal.com)',
  BOOKING_RESCHEDULED: '🔁 CALL VERSCHOBEN (Cal.com)',
  BOOKING_CANCELLED: '❌ CALL ABGESAGT (Cal.com)',
  BOOKING_REQUESTED: '🕒 CALL-ANFRAGE OFFEN (Cal.com)',
  BOOKING_REJECTED: '🚫 CALL ABGELEHNT (Cal.com)',
  PING: '🏓 Cal.com Webhook verbunden!',
};

function readCalWebhookSecret(): string | null {
  const raw = (process.env.CAL_WEBHOOK_SECRET || '').trim();
  if (raw.length < MIN_CAL_SECRET_LENGTH) {
    return null;
  }
  return raw;
}

function readTelegramConfig(): { token: string; chatId: string } | null {
  const token = (process.env.TELEGRAM_TOKEN || process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = (process.env.TELEGRAM_CHAT_ID || process.env.ALLOWED_USER_ID || '').trim();
  if (!token || !chatId) return null;
  if (!TELEGRAM_BOT_TOKEN_PATTERN.test(token) || !TELEGRAM_CHAT_ID_PATTERN.test(chatId)) {
    return null;
  }
  return { token, chatId };
}

function verifyCalSignature(rawBody: string, signatureHeader: string, secret: string): boolean {
  const cleaned = signatureHeader.trim().replace(/^sha256=/i, '').toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(cleaned)) {
    return false;
  }
  const expectedHex = createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
  const providedBuf = Buffer.from(cleaned, 'hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }
  return timingSafeEqual(providedBuf, expectedBuf);
}

function cleanText(value: unknown, maxLen = 300): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function formatViennaTimeRange(startIso: string, endIso: string): string {
  if (!startIso) return '-';
  const startDate = new Date(startIso);
  if (Number.isNaN(startDate.getTime())) return startIso;

  try {
    const startFmt = new Intl.DateTimeFormat('de-AT', {
      timeZone: 'Europe/Vienna',
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(startDate);

    if (endIso) {
      const endDate = new Date(endIso);
      if (!Number.isNaN(endDate.getTime())) {
        const endFmt = new Intl.DateTimeFormat('de-AT', {
          timeZone: 'Europe/Vienna',
          hour: '2-digit',
          minute: '2-digit',
        }).format(endDate);
        return `${startFmt} – ${endFmt} (Wien)`;
      }
    }
    return `${startFmt} (Wien)`;
  } catch {
    return startIso;
  }
}

function extractResponseValue(responses: Record<string, unknown>, key: string): string {
  const entry = responses[key];
  if (typeof entry === 'string') return cleanText(entry, 400);
  if (isPlainObject(entry) && typeof entry.value === 'string') {
    return cleanText(entry.value, 400);
  }
  return '';
}

const BOOKED_EVENTS = new Set(['BOOKING_CREATED', 'BOOKING_RESCHEDULED']);
const CANCELLED_EVENTS = new Set(['BOOKING_CANCELLED']);

async function syncBookingStateToSupabase(
  triggerEvent: string,
  body: Record<string, unknown>,
  requestId: string
): Promise<void> {
  if (!BOOKED_EVENTS.has(triggerEvent) && !CANCELLED_EVENTS.has(triggerEvent)) return;

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = readSupabaseServerKey();
  if (!isSafeOutboundHttpsUrl(supabaseUrl) || !supabaseKey) return;

  const payload = isPlainObject(body.payload) ? body.payload : {};
  const attendees = Array.isArray(payload.attendees) ? payload.attendees : [];
  const firstAttendee = isPlainObject(attendees[0]) ? attendees[0] : {};
  const responses = isPlainObject(payload.responses) ? payload.responses : {};
  const attendeeEmail = (
    cleanText(firstAttendee.email, 160) || extractResponseValue(responses, 'email')
  )
    .trim()
    .toLowerCase();

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(attendeeEmail)) return;

  const patch = CANCELLED_EVENTS.has(triggerEvent)
    ? { booked_at: null }
    : { booked_at: new Date().toISOString() };

  try {
    const res = await safeServerFetch(
      `${supabaseUrl}/rest/v1/veltor_leads?work_email=eq.${encodeURIComponent(attendeeEmail)}`,
      {
        method: 'PATCH',
        headers: buildSupabaseServerHeaders(supabaseKey, {
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        }),
        body: JSON.stringify(patch),
      }
    );
    if (!res.ok) {
      console.error('[veltor-cal-booking-sync-error]', { requestId, status: res.status });
    }
  } catch (err) {
    const safeErr = sanitizeInternalError(err);
    console.error('[veltor-cal-booking-sync-error]', {
      requestId,
      errorClass: safeErr.errorClass,
    });
  }
}

function formatCalTelegramMessage(triggerEvent: string, body: Record<string, unknown>): string {
  const heading = EVENT_LABELS[triggerEvent] || `📅 Cal.com Event: ${triggerEvent}`;
  if (triggerEvent === 'PING') {
    return `${heading}\nDein Cal.com-Webhook auf Vercel ist aktiv und sendet Buchungen direkt hierher.`;
  }

  const payload = isPlainObject(body.payload) ? body.payload : {};
  const attendees = Array.isArray(payload.attendees) ? payload.attendees : [];
  const firstAttendee = isPlainObject(attendees[0]) ? attendees[0] : {};
  const responses = isPlainObject(payload.responses) ? payload.responses : {};
  const metadata = isPlainObject(payload.metadata) ? payload.metadata : {};

  const title = cleanText(payload.title || payload.eventTitle || payload.type, 160) || '15-Min Call';
  const startTime = cleanText(payload.startTime, 60);
  const endTime = cleanText(payload.endTime, 60);
  const rescheduleStartTime = cleanText(payload.rescheduleStartTime, 60);

  const guestName =
    cleanText(firstAttendee.name, 120) || extractResponseValue(responses, 'name') || '-';
  const guestEmail =
    cleanText(firstAttendee.email, 160) || extractResponseValue(responses, 'email') || '-';
  const guestTz = cleanText(firstAttendee.timeZone, 60);
  const guestPhone =
    extractResponseValue(responses, 'attendeePhoneNumber') ||
    extractResponseValue(responses, 'phone') ||
    extractResponseValue(responses, 'smsReminderNumber');
  const companyOrWebsite =
    extractResponseValue(responses, 'company') ||
    extractResponseValue(responses, 'website') ||
    extractResponseValue(responses, 'domain');
  const notes =
    cleanText(payload.additionalNotes, 500) ||
    extractResponseValue(responses, 'notes');
  const cancelReason = cleanText(payload.cancellationReason, 300);
  const rescheduleReason = cleanText(payload.rescheduleReason, 300);

  const videoUrl =
    cleanText(metadata.videoCallUrl, 240) ||
    (cleanText(payload.location, 240).startsWith('https://') ? cleanText(payload.location, 240) : '');

  const lines: string[] = [
    heading,
    `Termin: ${formatViennaTimeRange(startTime, endTime)}`,
    `Event: ${title}`,
    '',
    `Gast: ${guestName}`,
    `E-Mail: ${guestEmail}`,
  ];

  if (guestPhone) lines.push(`Telefon: ${guestPhone}`);
  if (companyOrWebsite) lines.push(`Firma/Website: ${companyOrWebsite}`);
  if (guestTz) lines.push(`Zeitzone Gast: ${guestTz}`);
  if (rescheduleStartTime && triggerEvent === 'BOOKING_RESCHEDULED') {
    lines.push(`Vorheriger Termin: ${formatViennaTimeRange(rescheduleStartTime, '')}`);
  }
  if (rescheduleReason) lines.push(`Grund (Verschiebung): ${rescheduleReason}`);
  if (cancelReason) lines.push(`Grund (Absage): ${cancelReason}`);
  if (notes) lines.push('', `Notiz:\n${notes}`);
  if (videoUrl) lines.push('', `Meeting-Link: ${videoUrl}`);

  // Suggest /prep <domain> shortcut if attendee uses a business domain
  if (guestEmail.includes('@') && triggerEvent !== 'BOOKING_CANCELLED') {
    const emailDom = guestEmail.split('@')[1]?.trim().toLowerCase() || '';
    if (emailDom && emailDom.includes('.') && !GENERIC_DOMAINS.has(emailDom)) {
      lines.push('', `Call-Prep starten: /prep ${emailDom}`);
    }
  }

  return lines.join('\n').slice(0, 3900);
}

export async function handleCalWebhook({
  headers,
  rawBody,
  remoteAddress,
}: CalWebhookInput): Promise<CalWebhookResponse> {
  const requestId = createRequestId();

  try {
    if (!hasJsonContentType(headers)) {
      return {
        status: 415,
        payload: { ok: false, error: 'Content-Type must be application/json.', requestId },
      };
    }

    if (Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
      return {
        status: 413,
        payload: { ok: false, error: 'Payload too large.', requestId },
      };
    }

    const clientIp = extractTrustedClientIp(headers, remoteAddress);
    const rate = await checkSharedRateLimit({
      namespace: 'cal_webhook',
      ip: clientIp,
      windowSeconds: RATE_WINDOW_SECONDS,
      maxRequests: RATE_MAX_REQUESTS,
    });
    if (!rate.allowed) {
      return {
        status: 429,
        retryAfterSeconds: rate.retryAfterSeconds,
        payload: { ok: false, error: 'Rate limit exceeded.', requestId },
      };
    }

    const secret = readCalWebhookSecret();
    if (!secret) {
      return {
        status: 503,
        payload: { ok: false, error: 'Cal.com webhook secret is not configured.', requestId },
      };
    }

    const sigHeader = getHeader(headers, 'x-cal-signature-256');
    if (!verifyCalSignature(rawBody, sigHeader, secret)) {
      return {
        status: 401,
        payload: { ok: false, error: 'Invalid Cal.com webhook signature.', requestId },
      };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      return {
        status: 400,
        payload: { ok: false, error: 'Malformed JSON body.', requestId },
      };
    }

    if (!isPlainObject(parsed)) {
      return {
        status: 400,
        payload: { ok: false, error: 'Invalid JSON payload.', requestId },
      };
    }

    const triggerEvent = cleanText(parsed.triggerEvent, 64).toUpperCase();
    if (!triggerEvent || !(triggerEvent in EVENT_LABELS)) {
      return {
        status: 200,
        payload: { ok: true, ignored: true, triggerEvent: triggerEvent || 'unknown', requestId },
      };
    }

    // Persist the booking state before notifying, so reminder emails stop even if Telegram fails.
    await syncBookingStateToSupabase(triggerEvent, parsed, requestId);

    const tg = readTelegramConfig();
    if (!tg) {
      return {
        status: 503,
        payload: { ok: false, error: 'Telegram configuration missing.', requestId },
      };
    }

    const messageText = formatCalTelegramMessage(triggerEvent, parsed);
    const tgRes = await safeServerFetch(`https://api.telegram.org/bot${tg.token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: tg.chatId,
        text: messageText,
        disable_web_page_preview: true,
      }),
    });

    if (!tgRes.ok) {
      console.error('[veltor-cal-webhook-telegram-error]', {
        requestId,
        status: tgRes.status,
      });
      return {
        status: 502,
        payload: { ok: false, error: 'Telegram notification failed.', requestId },
      };
    }

    return {
      status: 200,
      payload: { ok: true, delivered: true, triggerEvent, requestId },
    };
  } catch (error) {
    const safeErr = sanitizeInternalError(error);
    console.error('[veltor-cal-webhook-error]', {
      requestId,
      errorClass: safeErr.errorClass,
      summary: safeErr.summary,
    });
    return {
      status: 500,
      payload: { ok: false, error: 'Webhook processing failed.', requestId },
    };
  }
}

interface VercelReq extends AsyncIterable<Buffer | string> {
  method?: string;
  headers: ApiHeaderMap;
  body?: unknown;
  socket?: { remoteAddress?: string };
}

interface VercelRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (data: unknown) => void };
}

async function readRawBody(req: VercelReq): Promise<string> {
  if (typeof req.body === 'string') return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  if (req.body !== undefined) return JSON.stringify(req.body);

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > MAX_BODY_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  let rawBody: string;
  try {
    rawBody = await readRawBody(req);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'PAYLOAD_TOO_LARGE') {
      res.status(413).json({ ok: false, error: 'Payload too large.' });
      return;
    }
    res.status(400).json({ ok: false, error: 'Invalid request body.' });
    return;
  }

  const result = await handleCalWebhook({
    headers: req.headers,
    rawBody,
    remoteAddress: req.socket?.remoteAddress,
  });
  if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
    res.setHeader('Retry-After', String(result.retryAfterSeconds));
  }
  res.status(result.status).json(result.payload);
}
