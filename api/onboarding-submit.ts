// VELTOR Project Onboarding Submission Endpoint (/api/onboarding-submit)
// - Public guided form (no login/token): strict exact-origin CSRF + JSON Content-Type
// - Atomic Upstash rate limiting + fingerprint-bound idempotency (24h)
// - Strict allowlist validation (anti-mass-assignment) via api/_lib/onboarding.ts
// - Verifies referenced uploads exist in private Supabase Storage before accepting
// - Durable persistence: Supabase Postgres (RLS) -> Upstash queue fallback; fail-closed in production
// - PII-free Telegram alert (reference ID + timestamp + file count only)
// - Internal notification + client confirmation email via Resend (optional, non-fatal)

export const runtime = 'nodejs';

import {
  ALLOWED_ONBOARDING_BODY_KEYS,
  buildStorageObjectUrl,
  generateReferenceId,
  readOnboardingBucket,
  readSupabaseConfig,
  readUpstashConfig,
  validateOnboardingPayload,
  type OnboardingPayload,
} from './_lib/onboarding.js';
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
  isTrustedSameOrigin,
  resolveAllowedCorsOrigin,
  safeServerFetch,
  sanitizeHeaderValue,
  sanitizeInternalError,
  sha256Hex,
  type ApiHeaderMap,
} from './_lib/security.js';

const MAX_BODY_BYTES = 65_536;
const RATE_WINDOW_SECONDS = 600;
const RATE_MAX_REQUESTS = 10;
const IDEMPOTENCY_KEY_PATTERN = /^[A-Za-z0-9_-]{16,100}$/;
const IDEMPOTENCY_TTL_SECONDS = 24 * 60 * 60;
const IDEMPOTENCY_TTL_MS = IDEMPOTENCY_TTL_SECONDS * 1000;
const IDEMPOTENCY_MAX_ENTRIES = 500;

const TELEGRAM_BOT_TOKEN_PATTERN = /^\d{6,15}:[A-Za-z0-9_-]{20,80}$/;
const TELEGRAM_CHAT_ID_PATTERN = /^-?\d{5,20}$/;

export interface OnboardingSubmitInput {
  headers: ApiHeaderMap;
  body: unknown;
  remoteAddress?: string;
}

export interface OnboardingSubmitResponse {
  status: number;
  payload: Record<string, unknown>;
  retryAfterSeconds?: number;
  corsOrigin?: string | null;
}

interface CachedIdempotencyEntry {
  fingerprint: string;
  referenceId: string;
  confirmationEmailSent: boolean;
  createdAt: number;
}

const idempotencyMemory = new Map<string, CachedIdempotencyEntry>();

function pruneIdempotency(now = Date.now()): void {
  for (const [key, entry] of idempotencyMemory) {
    if (now - entry.createdAt > IDEMPOTENCY_TTL_MS) idempotencyMemory.delete(key);
  }
  while (idempotencyMemory.size > IDEMPOTENCY_MAX_ENTRIES) {
    const oldest = idempotencyMemory.keys().next().value;
    if (!oldest) break;
    idempotencyMemory.delete(oldest);
  }
}

function parseIdempotencyEntry(raw: unknown): CachedIdempotencyEntry | null {
  if (typeof raw !== 'string' || !raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) return null;
    if (
      typeof parsed.fingerprint !== 'string' ||
      typeof parsed.referenceId !== 'string' ||
      typeof parsed.createdAt !== 'number' ||
      !Number.isFinite(parsed.createdAt)
    ) {
      return null;
    }
    if (Date.now() - parsed.createdAt > IDEMPOTENCY_TTL_MS) return null;
    return {
      fingerprint: parsed.fingerprint,
      referenceId: parsed.referenceId,
      confirmationEmailSent: parsed.confirmationEmailSent === true,
      createdAt: parsed.createdAt,
    };
  } catch {
    return null;
  }
}

async function upstashCommand(
  command: unknown[]
): Promise<{ ok: boolean; result?: unknown }> {
  const upstash = readUpstashConfig();
  if (!upstash) return { ok: false };
  try {
    const res = await safeServerFetch(upstash.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${upstash.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(command),
    });
    if (!res.ok) return { ok: false };
    const data = (await res.json().catch(() => null)) as { result?: unknown } | null;
    return { ok: true, result: data?.result };
  } catch {
    return { ok: false };
  }
}

function idempotencyCacheKey(idempotencyKey: string): string {
  return `veltor:onb:idem:${sha256Hex(idempotencyKey)}`;
}

async function readIdempotency(idempotencyKey: string): Promise<CachedIdempotencyEntry | null> {
  const now = Date.now();
  pruneIdempotency(now);
  const local = idempotencyMemory.get(idempotencyKey);
  if (local && now - local.createdAt <= IDEMPOTENCY_TTL_MS) return local;

  const res = await upstashCommand(['GET', idempotencyCacheKey(idempotencyKey)]);
  if (res.ok) {
    const entry = parseIdempotencyEntry(res.result);
    if (entry) {
      idempotencyMemory.set(idempotencyKey, entry);
      return entry;
    }
  }
  return null;
}

async function writeIdempotency(
  idempotencyKey: string,
  entry: CachedIdempotencyEntry
): Promise<void> {
  pruneIdempotency();
  idempotencyMemory.set(idempotencyKey, entry);
  await upstashCommand([
    'SET',
    idempotencyCacheKey(idempotencyKey),
    JSON.stringify(entry),
    'EX',
    String(IDEMPOTENCY_TTL_SECONDS),
  ]);
}

function formatBytesServer(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

function formatDateVienna(date: Date): string {
  try {
    return new Intl.DateTimeFormat('de-AT', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Europe/Vienna',
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

async function verifyUploadsInStorage(
  payload: OnboardingPayload
): Promise<'ok' | 'missing' | 'unavailable' | 'not_configured'> {
  if (payload.uploads.length === 0) return 'ok';
  const supabase = readSupabaseConfig();
  if (!supabase) return 'not_configured';
  const bucket = readOnboardingBucket();

  const results = await Promise.all(
    payload.uploads.map(async (upload): Promise<'ok' | 'missing' | 'unavailable'> => {
      try {
        const res = await safeServerFetch(
          buildStorageObjectUrl(supabase.url, bucket, upload.storagePath),
          {
            method: 'HEAD',
            headers: buildSupabaseServerHeaders(supabase.key),
          }
        );
        if (res.ok) return 'ok';
        if (res.status === 404 || res.status === 400) return 'missing';
        return 'unavailable';
      } catch {
        return 'unavailable';
      }
    })
  );
  if (results.some((item) => item === 'unavailable')) return 'unavailable';
  if (results.some((item) => item === 'missing')) return 'missing';
  return 'ok';
}

function buildDbRow(
  referenceId: string,
  idempotencyKey: string,
  fingerprint: string,
  p: OnboardingPayload
): Record<string, unknown> {
  return {
    reference_id: referenceId,
    idempotency_key: idempotencyKey,
    fingerprint,
    full_name: p.fullName,
    role: p.role,
    company: p.company,
    legal_form: p.legalForm,
    email: p.email,
    phone: p.phone,
    country: p.country,
    street: p.street,
    postal_code: p.postalCode,
    city: p.city,
    tax_id: p.taxId,
    tax_id_none: p.taxIdNone,
    billing_email: p.billingEmail,
    existing_website: p.existingWebsite,
    desired_domain: p.desiredDomain,
    domain_status: p.domainStatus,
    launch_window: p.launchWindow,
    services: p.services,
    about: p.about,
    opening_hours: p.openingHours,
    style_notes: p.styleNotes,
    channels: p.channels,
    website_phone: p.websitePhone,
    whatsapp: p.whatsapp,
    inquiry_email: p.inquiryEmail,
    social_links: p.socialLinks,
    uploads: p.uploads,
    no_photos: p.noPhotos,
    rights_confirmed: p.rightsConfirmed,
    privacy_accepted: p.privacyAccepted,
    payload: p,
  };
}

type PersistResult =
  | { kind: 'stored'; referenceId: string; storedInDb: boolean }
  | { kind: 'duplicate'; referenceId: string }
  | { kind: 'conflict' }
  | { kind: 'failed' };

async function findExistingByIdempotencyKey(
  supabaseUrl: string,
  supabaseKey: string,
  idempotencyKey: string
): Promise<{ referenceId: string; fingerprint: string } | null> {
  const url =
    `${supabaseUrl}/rest/v1/veltor_onboarding_submissions` +
    `?idempotency_key=eq.${encodeURIComponent(idempotencyKey)}` +
    `&select=reference_id,fingerprint&limit=1`;
  const res = await safeServerFetch(url, {
    method: 'GET',
    headers: buildSupabaseServerHeaders(supabaseKey, { Accept: 'application/json' }),
  });
  if (!res.ok) return null;
  const rows = (await res.json().catch(() => null)) as unknown;
  if (!Array.isArray(rows) || rows.length === 0) return null;
  const row = rows[0];
  if (!isPlainObject(row)) return null;
  if (typeof row.reference_id !== 'string' || typeof row.fingerprint !== 'string') return null;
  return { referenceId: row.reference_id, fingerprint: row.fingerprint };
}

async function persistSubmission(
  payload: OnboardingPayload,
  fingerprint: string,
  idempotencyKey: string,
  requestId: string
): Promise<PersistResult> {
  const supabase = readSupabaseConfig();

  if (supabase) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const referenceId = generateReferenceId();
      try {
        const res = await safeServerFetch(
          `${supabase.url}/rest/v1/veltor_onboarding_submissions`,
          {
            method: 'POST',
            headers: buildSupabaseServerHeaders(supabase.key, {
              'Content-Type': 'application/json',
              Prefer: 'return=minimal',
            }),
            body: JSON.stringify(buildDbRow(referenceId, idempotencyKey, fingerprint, payload)),
          }
        );

        if (res.ok) {
          return { kind: 'stored', referenceId, storedInDb: true };
        }

        if (res.status === 409) {
          const existing = await findExistingByIdempotencyKey(
            supabase.url,
            supabase.key,
            idempotencyKey
          ).catch(() => null);
          if (existing) {
            return existing.fingerprint === fingerprint
              ? { kind: 'duplicate', referenceId: existing.referenceId }
              : { kind: 'conflict' };
          }
          // Likely a rare reference_id collision — retry with a new reference.
          continue;
        }

        console.error('[veltor-onboarding-db-error]', { requestId, status: res.status });
        break;
      } catch (err) {
        const safeErr = sanitizeInternalError(err);
        console.error('[veltor-onboarding-db-exception]', {
          requestId,
          errorClass: safeErr.errorClass,
          summary: safeErr.summary,
        });
        break;
      }
    }
  }

  // Durable fallback queue via Upstash Redis if Supabase is absent/unreachable.
  if (readUpstashConfig()) {
    const referenceId = generateReferenceId();
    const queued = await upstashCommand([
      'RPUSH',
      'veltor_onboarding_queue',
      JSON.stringify({
        referenceId,
        receivedAt: new Date().toISOString(),
        payload,
      }),
    ]);
    if (queued.ok) return { kind: 'stored', referenceId, storedInDb: false };
  }

  if (!isProductionRuntime()) {
    // Local development preview without Supabase/Upstash: accept without persistence.
    return { kind: 'stored', referenceId: generateReferenceId(), storedInDb: false };
  }

  return { kind: 'failed' };
}

// ---------------------------------------------------------------------------
// Notifications (all non-fatal after durable persistence)
// ---------------------------------------------------------------------------

async function sendTelegramAlert(
  referenceId: string,
  fileCount: number,
  storedInDb: boolean
): Promise<void> {
  const token = (process.env.TELEGRAM_TOKEN || process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = (process.env.TELEGRAM_CHAT_ID || process.env.ALLOWED_USER_ID || '').trim();
  if (
    !token ||
    !chatId ||
    !TELEGRAM_BOT_TOKEN_PATTERN.test(token) ||
    !TELEGRAM_CHAT_ID_PATTERN.test(chatId)
  ) {
    return;
  }

  // Privacy-by-design: zero PII in Telegram (only internal reference ID, timestamp & file count).
  const lines = [
    '📥 NEUES VELTOR PROJEKT-ONBOARDING',
    `Referenz: ${referenceId}`,
    `Eingegangen: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
    `Dateien: ${fileCount}`,
  ];
  if (!storedInDb) {
    lines.push('Hinweis: Fallback-Speicherung aktiv — bitte Daten im Backend/Queue prüfen.');
  }

  try {
    await safeServerFetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n').slice(0, 1000),
        disable_web_page_preview: true,
      }),
    });
  } catch {
    // Non-fatal: persistence already completed.
  }
}

function buildInternalEmailText(referenceId: string, p: OnboardingPayload): string {
  const lines: string[] = [];
  const pushOptional = (label: string, value: string) => {
    if (value.trim()) lines.push(`${label}: ${value.trim()}`);
  };

  lines.push('Neues Projekt-Onboarding über /onboarding eingegangen.');
  lines.push('');
  lines.push(`Referenz: ${referenceId}`);
  lines.push(`Eingegangen: ${new Date().toISOString()}`);

  lines.push('', '— Kontakt —');
  lines.push(`Name: ${p.fullName}`);
  pushOptional('Rolle', p.role);
  lines.push(`E-Mail: ${p.email}`);
  pushOptional('Telefon', p.phone);
  lines.push(`Firma: ${p.company}`);
  pushOptional('Rechtsform', p.legalForm);

  lines.push('', '— Adresse & UID —');
  lines.push(`Land: ${p.country}`);
  lines.push(`Straße: ${p.street}`);
  lines.push(`PLZ / Ort: ${p.postalCode} ${p.city}`);
  lines.push(`UID / Steuernummer: ${p.taxIdNone ? 'Keine vorhanden' : p.taxId}`);
  pushOptional('Rechnungs-E-Mail', p.billingEmail);

  lines.push('', '— Projekt & Domain —');
  pushOptional('Bestehende Website', p.existingWebsite);
  pushOptional('Wunsch-Domain', p.desiredDomain);
  pushOptional('Domainsituation', p.domainStatus);
  pushOptional('Gewünschter Start', p.launchWindow);

  lines.push('', '— Inhalte —');
  if (p.services) lines.push('Leistungen:', p.services, '');
  if (p.about) lines.push('Über das Unternehmen:', p.about, '');
  if (p.openingHours) lines.push('Öffnungszeiten / Erreichbarkeit:', p.openingHours, '');
  if (p.styleNotes) lines.push('Gestaltung und Stimmung:', p.styleNotes, '');
  if (!p.services && !p.about && !p.openingHours && !p.styleNotes) {
    lines.push('Keine Inhalte angegeben (Texte im Kickoff mit Kunde erarbeiten).');
  }

  lines.push('', '— Kontaktwege —');
  lines.push(`Auf der Website: ${p.channels.length > 0 ? p.channels.join(', ') : 'Keine Auswahl'}`);
  pushOptional('Telefon auf der Website', p.websitePhone);
  pushOptional('WhatsApp-Nummer', p.whatsapp);
  pushOptional('E-Mail für Formularanfragen', p.inquiryEmail);
  pushOptional('Weitere Links', p.socialLinks);

  lines.push('', '— Medien —');
  if (p.uploads.length > 0) {
    lines.push(
      `${p.uploads.length} Datei(en) in Supabase Storage (Bucket: ${readOnboardingBucket()}):`
    );
    for (const upload of p.uploads) {
      lines.push(
        `- ${upload.kind === 'logo' ? 'Logo' : 'Foto'}: ${upload.name} ` +
          `(${formatBytesServer(upload.size)}, ${upload.type}) → ${upload.storagePath}`
      );
    }
  } else if (p.noPhotos) {
    lines.push('Keine Dateien hochgeladen — Kunde wünscht passende Bilder von VELTOR.');
  } else {
    lines.push('Keine Dateien hochgeladen.');
  }

  lines.push('', '— Bestätigungen —');
  lines.push(`Rechte an Bildern/Texten bestätigt: ${p.rightsConfirmed ? 'Ja' : 'Nein'}`);
  lines.push(`Datenschutzhinweise akzeptiert: ${p.privacyAccepted ? 'Ja' : 'Nein'}`);

  return lines.join('\n').slice(0, 20_000);
}

function buildClientConfirmationText(referenceId: string, p: OnboardingPayload): string {
  const firstName = p.fullName.split(/\s+/)[0] || p.fullName;
  return [
    `Hallo ${firstName},`,
    '',
    'vielen Dank für Ihre Angaben zu Ihrem Website-Projekt. Wir haben Ihr Onboarding erhalten.',
    '',
    `Ihre Referenznummer: ${referenceId}`,
    `Unternehmen: ${p.company}`,
    `Eingegangen: ${formatDateVienna(new Date())}`,
    '',
    'So geht es weiter:',
    '1. Wir prüfen Ihre Angaben und die hochgeladenen Dateien.',
    '2. Bei Rückfragen melden wir uns per E-Mail oder Telefon.',
    '3. Danach senden wir Ihnen das weitere Vorgehen und schlagen einen Termin für den Kickoff vor.',
    '',
    'Sie müssen nichts weiter tun. Falls Sie Fragen haben, antworten Sie einfach auf diese E-Mail',
    'oder schreiben Sie an info@veltorweb.com.',
    '',
    'Viele Grüße',
    'Ante Katic',
    'VELTOR',
    'https://www.veltorcore.com',
  ].join('\n');
}

async function sendResendEmail(email: {
  from: string;
  to: string[];
  replyTo: string;
  subject: string;
  text: string;
}): Promise<boolean> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (!resendKey) return false;
  try {
    const res = await safeServerFetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: email.from,
        to: email.to,
        reply_to: email.replyTo,
        subject: email.subject,
        text: email.text,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function sendInternalNotificationEmail(
  referenceId: string,
  payload: OnboardingPayload
): Promise<boolean> {
  const fromEmail = sanitizeHeaderValue(
    process.env.LEAD_FROM_EMAIL || 'VELTOR Onboarding <audit@veltorweb.com>'
  );
  const toEmail = sanitizeHeaderValue(process.env.LEAD_TO_EMAIL || 'info@veltorweb.com');
  if (!fromEmail || !toEmail) return false;
  return sendResendEmail({
    from: fromEmail,
    to: [toEmail],
    replyTo: payload.email,
    subject: sanitizeHeaderValue(
      `[VELTOR Onboarding] ${referenceId} – ${payload.company}`,
      200
    ),
    text: buildInternalEmailText(referenceId, payload),
  });
}

async function sendClientConfirmationEmail(
  referenceId: string,
  payload: OnboardingPayload
): Promise<boolean> {
  const fromEmail = sanitizeHeaderValue(
    process.env.LEAD_FROM_EMAIL || 'VELTOR Onboarding <audit@veltorweb.com>'
  );
  const replyTo = sanitizeHeaderValue(process.env.LEAD_REPLY_TO_EMAIL || 'info@veltorweb.com');
  if (!fromEmail || !replyTo) return false;
  return sendResendEmail({
    from: fromEmail,
    to: [payload.email],
    replyTo,
    subject: sanitizeHeaderValue(`Ihre Angaben sind bei VELTOR – ${referenceId}`, 200),
    text: buildClientConfirmationText(referenceId, payload),
  });
}

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------

export async function handleOnboardingSubmit(
  input: OnboardingSubmitInput
): Promise<OnboardingSubmitResponse> {
  const requestId = createRequestId();
  const corsOrigin = resolveAllowedCorsOrigin(input.headers);

  if (!hasJsonContentType(input.headers)) {
    return {
      status: 415,
      corsOrigin,
      payload: { ok: false, error: 'Unsupported Media Type. Expected application/json.' },
    };
  }

  if (!isTrustedSameOrigin(input.headers)) {
    return { status: 403, corsOrigin: null, payload: { ok: false, error: 'Forbidden origin.' } };
  }

  const clientIp = extractTrustedClientIp(input.headers, input.remoteAddress);
  const rate = await checkSharedRateLimit({
    namespace: 'onboarding-submit',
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
        error: 'Zu viele Sendeversuche. Bitte warten Sie einen Moment.',
      },
    };
  }

  if (!isPlainObject(input.body)) {
    return {
      status: 400,
      corsOrigin,
      payload: { ok: false, error: 'Invalid JSON request body.' },
    };
  }

  const badKeys = findUnexpectedOrForbiddenKeys(input.body, ALLOWED_ONBOARDING_BODY_KEYS);
  if (badKeys.length > 0) {
    return {
      status: 400,
      corsOrigin,
      payload: { ok: false, error: 'Unexpected fields in request.' },
    };
  }

  // Silent honeypot: bots that fill `website_url` get a fake success, nothing is stored.
  if (typeof input.body.website_url === 'string' && input.body.website_url.trim().length > 0) {
    return {
      status: 200,
      corsOrigin,
      payload: { ok: true, referenceId: generateReferenceId(), confirmationEmailSent: false },
    };
  }

  const rawIdempotencyKey = getHeader(input.headers, 'idempotency-key').trim();
  if (!IDEMPOTENCY_KEY_PATTERN.test(rawIdempotencyKey)) {
    return {
      status: 400,
      corsOrigin,
      payload: {
        ok: false,
        error: 'Ungültige oder fehlende Anfrage-Kennung. Bitte laden Sie die Seite neu.',
      },
    };
  }
  const idempotencyKey = rawIdempotencyKey;

  const validation = validateOnboardingPayload(input.body);
  if (!validation.ok) {
    return {
      status: 422,
      corsOrigin,
      payload: {
        ok: false,
        error: 'Bitte prüfen Sie die markierten Angaben.',
        fieldErrors: validation.fieldErrors,
      },
    };
  }
  const payload = validation.payload;
  const fingerprint = sha256Hex(JSON.stringify(payload));

  const cached = await readIdempotency(idempotencyKey);
  if (cached) {
    if (cached.fingerprint === fingerprint) {
      return {
        status: 200,
        corsOrigin,
        payload: {
          ok: true,
          referenceId: cached.referenceId,
          confirmationEmailSent: cached.confirmationEmailSent,
          duplicate: true,
        },
      };
    }
    return {
      status: 409,
      corsOrigin,
      payload: {
        ok: false,
        error: 'Diese Anfrage wurde bereits mit anderen Angaben gesendet. Bitte laden Sie die Seite neu.',
      },
    };
  }

  // Ensure referenced uploads actually exist in private storage (unless local dev preview).
  const uploadCheck = await verifyUploadsInStorage(payload);
  if (uploadCheck === 'missing') {
    return {
      status: 422,
      corsOrigin,
      payload: {
        ok: false,
        error: 'Bitte laden Sie die markierten Dateien erneut hoch.',
        fieldErrors: {
          uploads:
            'Mindestens eine hochgeladene Datei wurde nicht gefunden. Bitte laden Sie die Dateien erneut hoch.',
        },
      },
    };
  }
  if (uploadCheck === 'unavailable') {
    return {
      status: 503,
      corsOrigin,
      payload: {
        ok: false,
        error: 'Der Dienst ist vorübergehend nicht erreichbar. Bitte versuchen Sie es erneut.',
        requestId,
      },
    };
  }
  if (uploadCheck === 'not_configured' && isProductionRuntime()) {
    return {
      status: 503,
      corsOrigin,
      payload: {
        ok: false,
        error:
          'Ihre Angaben konnten nicht gespeichert werden. Bitte versuchen Sie es erneut oder schreiben Sie an info@veltorweb.com.',
        requestId,
      },
    };
  }

  const persisted = await persistSubmission(payload, fingerprint, idempotencyKey, requestId);
  if (persisted.kind === 'duplicate') {
    return {
      status: 200,
      corsOrigin,
      payload: {
        ok: true,
        referenceId: persisted.referenceId,
        confirmationEmailSent: false,
        duplicate: true,
      },
    };
  }
  if (persisted.kind === 'conflict') {
    return {
      status: 409,
      corsOrigin,
      payload: {
        ok: false,
        error: 'Diese Anfrage wurde bereits mit anderen Angaben gesendet. Bitte laden Sie die Seite neu.',
      },
    };
  }
  if (persisted.kind === 'failed') {
    return {
      status: 503,
      corsOrigin,
      payload: {
        ok: false,
        error:
          'Ihre Angaben konnten nicht gespeichert werden. Bitte versuchen Sie es erneut oder schreiben Sie an info@veltorweb.com.',
        requestId,
      },
    };
  }

  const referenceId = persisted.referenceId;
  const [, , clientEmailResult] = await Promise.allSettled([
    sendTelegramAlert(referenceId, payload.uploads.length, persisted.storedInDb),
    sendInternalNotificationEmail(referenceId, payload),
    sendClientConfirmationEmail(referenceId, payload),
  ]);
  const confirmationEmailSent =
    clientEmailResult.status === 'fulfilled' && clientEmailResult.value === true;

  await writeIdempotency(idempotencyKey, {
    fingerprint,
    referenceId,
    confirmationEmailSent,
    createdAt: Date.now(),
  });

  return {
    status: 201,
    corsOrigin,
    payload: { ok: true, referenceId, confirmationEmailSent },
  };
}

// ---------------------------------------------------------------------------
// Vercel Node.js handler
// ---------------------------------------------------------------------------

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

function parseVercelBody(req: VercelReq): Record<string, unknown> | null {
  const raw = req.body;
  if (Buffer.isBuffer(raw)) {
    if (raw.length > MAX_BODY_BYTES) return null;
    const parsed: unknown = JSON.parse(raw.toString('utf8') || '{}');
    return isPlainObject(parsed) ? parsed : null;
  }
  if (typeof raw === 'string') {
    if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) return null;
    const parsed: unknown = JSON.parse(raw || '{}');
    return isPlainObject(parsed) ? parsed : null;
  }
  if (isPlainObject(raw)) {
    if (Buffer.byteLength(JSON.stringify(raw), 'utf8') > MAX_BODY_BYTES) return null;
    return raw;
  }
  return null;
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Vary', 'Origin');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  let parsedBody: Record<string, unknown> | null;
  try {
    parsedBody = parseVercelBody(req);
  } catch {
    res.status(400).json({ ok: false, error: 'Malformed JSON body.' });
    return;
  }
  if (!parsedBody) {
    const raw = req.body;
    const tooLarge =
      (Buffer.isBuffer(raw) && raw.length > MAX_BODY_BYTES) ||
      (typeof raw === 'string' && Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) ||
      (isPlainObject(raw) && Buffer.byteLength(JSON.stringify(raw), 'utf8') > MAX_BODY_BYTES);
    res
      .status(tooLarge ? 413 : 400)
      .json({ ok: false, error: tooLarge ? 'Payload too large.' : 'Invalid JSON payload.' });
    return;
  }

  try {
    const result = await handleOnboardingSubmit({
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
  } catch (err) {
    const safeErr = sanitizeInternalError(err);
    console.error('[veltor-onboarding-submit-handler-error]', {
      errorClass: safeErr.errorClass,
      summary: safeErr.summary,
    });
    res.status(500).json({
      ok: false,
      error:
        'Das Onboarding konnte nicht verarbeitet werden. Bitte versuchen Sie es erneut oder schreiben Sie an info@veltorweb.com.',
    });
  }
}
