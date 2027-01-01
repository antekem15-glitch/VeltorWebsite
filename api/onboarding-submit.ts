// VELTOR Client Onboarding Submission Endpoint (/api/onboarding-submit)
// - HMAC invite-token auth (timingSafeEqual) + strict exact-origin + exact application/json
// - Atomic Upstash rate limiting + idempotency key + strict allowlist validation (anti-mass-assignment)
// - Cross-client path isolation (every uploaded asset path MUST start with `${slug}/${category}/`)
// - Captures ALL website & legal placeholder facts -> 1:1 legal-precheck/company-facts.json + website_brief
// - Durable persistence in Supabase Postgres (RLS) + Upstash fallback + PII-free Telegram alert

import { randomBytes } from 'node:crypto';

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
  readSupabaseServerKey,
  resolveAllowedCorsOrigin,
  safeServerFetch,
  sanitizeHeaderValue,
  sanitizeInternalError,
  type ApiHeaderMap,
} from './_lib/security.js';
import {
  ALLOWED_ASSET_CATEGORIES,
  ALLOWED_DOC_MIME_TYPES,
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_VIDEO_MIME_TYPES,
  MAX_ASSETS_PER_SUBMISSION,
  MAX_VIDEO_BYTES,
  buildLegalPrecheckCompanyFacts,
  extractOnboardingToken,
  normalizeOnboardingSlug,
  normalizeSupabaseOrigin,
  readOnboardingBucket,
  verifyOnboardingToken,
} from './_lib/onboarding-auth.js';

const MAX_BODY_BYTES = 81_920;
const RATE_WINDOW_SECONDS = 600;
const RATE_MAX_REQUESTS = 10;

const ALLOWED_MARKETS = new Set(['at', 'de', 'ch', 'uk', 'ie', 'us']);
const ALLOWED_LANGS = new Set(['de', 'en']);
const ALLOWED_DPO = new Set(['yes', 'no', 'unknown']);
const ALLOWED_B2C = new Set(['b2b', 'b2c', 'mixed']);
const ALLOWED_YES_NO = new Set(['yes', 'no', 'unknown']);

const ALLOWED_BODY_KEYS = new Set([
  'action',
  'referenceId',
  'slug',
  'token',
  'lang',
  'primaryMarket',
  'targetMarkets',
  'websiteLanguages',
  'b2cOrB2b',
  'companyName',
  'tradeName',
  'legalForm',
  'ownerOrRepresentative',
  'street',
  'postalCode',
  'city',
  'country',
  'email',
  'billingEmail',
  'phone',
  'whatsapp',
  'websiteUrl',
  'uidOrVat',
  'economicId',
  'registerType',
  'registerNumber',
  'registerCourtOrPlace',
  'chamberOrAuthority',
  'businessPurpose',
  'professionTitleAndLaw',
  'liabilityInsurance',
  'dpoAppointed',
  'dpoContact',
  'euOrUkRepresentative',
  'hostingProvider',
  'existingTools',
  'outreachPlanned',
  'specialDataCategories',
  'industry',
  'serviceRegion',
  'foundedYear',
  'verifiedProjectCount',
  'mainOffer',
  'targetAudience',
  'coreServices',
  'uspDifferentiator',
  'responseSla',
  'pricingOrGuarantee',
  'openingHours',
  'emergencyPhone',
  'bookingUrl',
  'domainAndDnsAccess',
  'googleBusinessProfileUrl',
  'targetKeywordsAndCompetitors',
  'socialLinks',
  'brandColorsOrStyle',
  'existingReviewsSource',
  'certificationsAndBadges',
  'frequentObjectionsFaq',
  'teamMembersText',
  'caseStudiesText',
  'testimonialsText',
  'extraNotes',
  'uploadedAssets',
  'externalMediaUrl',
  'noMediaYet',
  'mediaRightsConfirmed',
  'website_hp',
]);

const ALLOWED_ASSET_ITEM_KEYS = new Set([
  'category',
  'bucket',
  'objectPath',
  'originalName',
  'mimeType',
  'sizeBytes',
]);

interface OnboardingSubmitInput {
  headers: ApiHeaderMap;
  body: unknown;
  remoteAddress?: string;
}

interface OnboardingSubmitResponse {
  status: number;
  payload: Record<string, unknown>;
  retryAfterSeconds?: number;
  corsOrigin?: string | null;
}

interface ValidatedAsset {
  category: string;
  bucket: string;
  objectPath: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}

function sanitizeLine(value: unknown, maxLength = 240): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function sanitizeMultiline(value: unknown, maxLength = 3_500): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F<>]/g, ' ')
    .replace(/\r\n?/g, '\n')
    .trim()
    .slice(0, maxLength);
}

function isValidEmail(email: string): boolean {
  if (email.length < 5 || email.length > 160 || email.includes('..')) return false;
  return /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(
    email
  );
}

function resolveServerPostalMarket(country: string, primaryMarket: string): string | null {
  const c = country.trim().toLowerCase();
  if (!c) return primaryMarket;
  if (c === 'at' || c.includes('österreich') || c.includes('austria')) return 'at';
  if (c === 'de' || c.includes('deutsch') || c.includes('germany')) return 'de';
  if (c === 'ch' || c.includes('schweiz') || c.includes('switzerland')) return 'ch';
  if (c === 'ie' || c.includes('irland') || c.includes('ireland')) return 'ie';
  if (
    c === 'uk' ||
    c.includes('vereinigtes königreich') ||
    c.includes('united kingdom') ||
    c.includes('england') ||
    c.includes('scotland')
  ) {
    return 'uk';
  }
  if (c === 'us' || c === 'usa' || c.includes('united states')) return 'us';
  return null;
}

function isValidServerPostalCode(postalCode: string, country: string, primaryMarket: string): boolean {
  const val = postalCode.trim();
  const market = resolveServerPostalMarket(country, primaryMarket);
  if (market === 'at') {
    if (!/^[1-9]\d{3}$/.test(val)) return false;
    const n = Number(val);
    return n >= 1010 && n <= 9992;
  }
  if (market === 'de') {
    if (!/^(?:0[1-9]\d{3}|[1-9]\d{4})$/.test(val)) return false;
    const n = Number(val);
    return n >= 1001 && n <= 99998;
  }
  if (market === 'ch') {
    if (!/^[1-9]\d{3}$/.test(val)) return false;
    const n = Number(val);
    return n >= 1000 && n <= 9658;
  }
  if (market === 'ie') {
    return /^[AC-FHKNPRTV-Y]\d{2}(?:\s?[0-9AC-FHKNPRTV-Y]{4})?$/i.test(val);
  }
  if (market === 'uk') {
    return /^(?:[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}|[A-Z]{1,2}\d[A-Z\d]?)$/i.test(val);
  }
  if (market === 'us') {
    if (!/^\d{5}(?:-\d{4})?$/.test(val)) return false;
    const n = Number(val.slice(0, 5));
    return n >= 501 && n <= 99950;
  }
  return /^[A-Z0-9][A-Z0-9\s-]{1,8}[A-Z0-9]$/i.test(val);
}

function isValidServerCity(city: string): boolean {
  const val = city.trim();
  if (!val || /\d/.test(val)) return false;
  if (!/^\p{L}[\p{L}\s.'/-]{1,79}$/u.test(val)) return false;
  const letters = val.match(/\p{L}/gu) || [];
  if (letters.length < 2) return false;
  if (/(.)\1{3,}/iu.test(val) || /(?:asdf|qwert|yxcv|zxcv|hjkl)/i.test(val)) return false;
  if (letters.length >= 4 && !/[aeiouyäöüáéíóúàèìòùâêîôûåøæœ]/i.test(val)) return false;
  return true;
}

function sanitizeOptionalHttpsUrl(value: unknown, maxLength = 450): string {
  const raw = sanitizeLine(value, maxLength);
  if (!raw) return '';
  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    if (parsed.username || parsed.password) return '';
    const httpsMirror = `https://${parsed.host}${parsed.pathname}`;
    if (!isSafeOutboundHttpsUrl(httpsMirror)) return '';
    return parsed.toString().slice(0, maxLength);
  } catch {
    return '';
  }
}

function generateOnboardingRef(): string {
  return `OB-${new Date().getFullYear()}-${randomBytes(4).toString('hex').toUpperCase()}`;
}

function validateUploadedAssets(
  rawAssets: unknown,
  slug: string,
  expectedBucket: string
): { ok: true; assets: ValidatedAsset[] } | { ok: false; error: string } {
  if (rawAssets === undefined || rawAssets === null) {
    return { ok: true, assets: [] };
  }
  if (!Array.isArray(rawAssets)) {
    return { ok: false, error: 'Invalid uploaded assets list.' };
  }
  if (rawAssets.length > MAX_ASSETS_PER_SUBMISSION) {
    return { ok: false, error: `Maximum ${MAX_ASSETS_PER_SUBMISSION} files per submission.` };
  }

  const assets: ValidatedAsset[] = [];
  const seenPaths = new Set<string>();

  for (const item of rawAssets) {
    if (!isPlainObject(item)) {
      return { ok: false, error: 'Malformed uploaded asset entry.' };
    }
    if (findUnexpectedOrForbiddenKeys(item, ALLOWED_ASSET_ITEM_KEYS).length > 0) {
      return { ok: false, error: 'Unexpected fields in uploaded asset entry.' };
    }
    const category = sanitizeLine(item.category, 32);
    const bucket = sanitizeLine(item.bucket, 64) || expectedBucket;
    const objectPath = sanitizeLine(item.objectPath, 260);
    const originalName = sanitizeLine(item.originalName, 160);
    const mimeType = sanitizeLine(item.mimeType, 80).toLowerCase();
    const sizeBytes = typeof item.sizeBytes === 'number' ? item.sizeBytes : 0;

    if (!ALLOWED_ASSET_CATEGORIES.has(category)) {
      return { ok: false, error: 'Invalid asset category.' };
    }
    if (bucket !== expectedBucket) {
      return { ok: false, error: 'Invalid storage bucket reference.' };
    }
    if (
      !objectPath.startsWith(`${slug}/${category}/`) ||
      objectPath.includes('..') ||
      !/^[a-z0-9][a-z0-9/_.-]{4,250}$/.test(objectPath)
    ) {
      return { ok: false, error: 'Invalid asset storage path.' };
    }
    if (
      !ALLOWED_IMAGE_MIME_TYPES.has(mimeType) &&
      !ALLOWED_DOC_MIME_TYPES.has(mimeType) &&
      !ALLOWED_VIDEO_MIME_TYPES.has(mimeType)
    ) {
      return { ok: false, error: 'Unsupported asset MIME type.' };
    }
    if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > MAX_VIDEO_BYTES) {
      return { ok: false, error: 'Invalid asset size.' };
    }
    if (seenPaths.has(objectPath)) continue;
    seenPaths.add(objectPath);

    assets.push({
      category,
      bucket,
      objectPath,
      originalName: originalName || objectPath.split('/').pop() || 'file',
      mimeType,
      sizeBytes: Math.round(sizeBytes),
    });
  }

  return { ok: true, assets };
}

const TELEGRAM_BOT_TOKEN_PATTERN = /^\d{6,15}:[A-Za-z0-9_-]{20,80}$/;
const TELEGRAM_CHAT_ID_PATTERN = /^-?\d{5,20}$/;

async function sendOnboardingTelegramAlert(meta: {
  referenceId: string;
  slug: string;
  primaryMarket: string;
  assetCount: number;
  hasExternalMedia: boolean;
  storedInDatabase: boolean;
}): Promise<void> {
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

  // Privacy-by-design: zero PII in Telegram (only Ref ID, slug, market, file count)
  const lines = [
    '📦 NEUES VELTOR KUNDEN-ONBOARDING EINGEGANGEN',
    `Ref: ${meta.referenceId} | Slug: ${meta.slug} | Markt: ${meta.primaryMarket.toUpperCase()}`,
    `Uploads: ${meta.assetCount} Datei(en) | Cloud-Link: ${meta.hasExternalMedia ? 'Ja' : 'Nein'}`,
    '',
    'Datenschutz: Vollständige Firmendaten, company-facts.json, Brief & Medien direkt in Supabase prüfen.',
  ];
  if (!meta.storedInDatabase) {
    lines.push('Warnung: Supabase-Speicherung nicht aktiv — bitte Fallback/Logs prüfen.');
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
    // Non-fatal
  }
}

const appendIdempotencyCache = new Map<
  string,
  { referenceId: string; addedCount: number; totalAssetCount: number; ts: number }
>();
const MAX_APPEND_IDEM_CACHE = 300;
const APPEND_IDEM_TTL_MS = 10 * 60 * 1000;

function readAppendIdempotency(key: string) {
  const now = Date.now();
  const hit = appendIdempotencyCache.get(key);
  if (!hit) return null;
  if (now - hit.ts > APPEND_IDEM_TTL_MS) {
    appendIdempotencyCache.delete(key);
    return null;
  }
  return hit;
}

function storeAppendIdempotency(
  key: string,
  val: { referenceId: string; addedCount: number; totalAssetCount: number }
) {
  if (appendIdempotencyCache.size >= MAX_APPEND_IDEM_CACHE) {
    const oldest = appendIdempotencyCache.keys().next().value;
    if (oldest) appendIdempotencyCache.delete(oldest);
  }
  appendIdempotencyCache.set(key, { ...val, ts: Date.now() });
}

async function sendClientConfirmationEmail(meta: {
  referenceId: string;
  slug: string;
  lang: 'de' | 'en';
  companyName: string;
  email: string;
  primaryMarket: string;
  address: string;
  assetCount: number;
  externalMediaUrl: string;
}): Promise<boolean> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = sanitizeHeaderValue(
    process.env.LEAD_FROM_EMAIL || 'VELTOR Onboarding <audit@veltorweb.com>'
  );
  const replyTo = sanitizeHeaderValue(process.env.LEAD_REPLY_TO_EMAIL || 'info@veltorweb.com');
  if (!resendKey || !fromEmail || !meta.email) return false;

  const isDe = meta.lang === 'de';
  const calLink = sanitizeHeaderValue(process.env.REMINDER_CAL_LINK || 'https://cal.com/veltorcore/15min');

  const subject = isDe
    ? `[VELTOR] Eingangsbestätigung Projekt-Onboarding (${meta.referenceId})`
    : `[VELTOR] Project Onboarding Confirmation (${meta.referenceId})`;

  const text = isDe
    ? [
        `Guten Tag,`,
        '',
        `vielen Dank für Ihre Onboarding-Unterlagen für ${meta.companyName}. Wir haben alle Angaben und Dateien sicher erhalten.`,
        '',
        `Zusammenfassung:`,
        `- Referenz-ID: ${meta.referenceId}`,
        `- Unternehmen: ${meta.companyName}`,
        `- Anschrift: ${meta.address}`,
        `- Hauptmarkt: ${meta.primaryMarket.toUpperCase()}`,
        `- Hochgeladene Dateien: ${meta.assetCount}`,
        meta.externalMediaUrl ? `- Cloud-Link: ${meta.externalMediaUrl}` : `- Cloud-Link: keiner angegeben`,
        '',
        `Wie geht es jetzt weiter?`,
        `1. Wir prüfen Ihre Pflichtangaben, Rechtstexte und Medien zeitnah und melden uns mit dem konkreten Zeitplan sowie eventuellen Rückfragen.`,
        `2. Falls noch kein Kickoff-Termin feststeht, können Sie direkt hier einen 15-Minuten-Slot wählen: ${calLink}`,
        '',
        `Dateien von jedem Gerät nachreichen: Öffnen Sie Ihren persönlichen Onboarding-Link (optional mit &ref=${meta.referenceId} am Ende) und wählen Sie „Dateien zu bestehender Referenz nachreichen“ mit Ihrer Referenz-ID ${meta.referenceId}, oder antworten Sie einfach auf diese E-Mail.`,
        '',
        `Freundliche Grüße`,
        `VELTOR · Ante Katic`,
        `info@veltorweb.com`,
      ].join('\n')
    : [
        `Hello,`,
        '',
        `Thank you for submitting your onboarding details for ${meta.companyName}. We have securely received your information and files.`,
        '',
        `Summary:`,
        `- Reference ID: ${meta.referenceId}`,
        `- Company: ${meta.companyName}`,
        `- Address: ${meta.address}`,
        `- Primary Market: ${meta.primaryMarket.toUpperCase()}`,
        `- Uploaded Files: ${meta.assetCount}`,
        meta.externalMediaUrl ? `- Cloud Link: ${meta.externalMediaUrl}` : `- Cloud Link: none provided`,
        '',
        `What happens next?`,
        `1. We review your legal disclosures, copy brief, and media promptly and follow up with your build timeline and any open questions.`,
        `2. If your kickoff call is not scheduled yet, you can book a 15-minute slot here: ${calLink}`,
        '',
        `Sending additional files from any device: Reopen your personal onboarding link (optionally appending &ref=${meta.referenceId}) and use "Append files to an existing reference" with reference ID ${meta.referenceId}, or simply reply to this email.`,
        '',
        `Best regards,`,
        `VELTOR · Ante Katic`,
        `info@veltorweb.com`,
      ].join('\n');

  try {
    const res = await safeServerFetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [meta.email],
        reply_to: replyTo,
        subject: sanitizeHeaderValue(subject),
        text,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function sendOptionalResendNotification(meta: {
  referenceId: string;
  slug: string;
  primaryMarket: string;
  companyName: string;
  assetCount: number;
  hasExternalMedia: boolean;
}): Promise<void> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = sanitizeHeaderValue(
    process.env.LEAD_FROM_EMAIL || 'VELTOR Onboarding <audit@veltorweb.com>'
  );
  const toEmail = sanitizeHeaderValue(process.env.LEAD_TO_EMAIL || 'info@veltorweb.com');
  if (!resendKey || !fromEmail || !toEmail) return;

  try {
    await safeServerFetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject: sanitizeHeaderValue(
          `[VELTOR Onboarding] ${meta.referenceId} (${meta.slug} / ${meta.primaryMarket.toUpperCase()})`
        ),
        text: [
          'Neues Kunden-Onboarding eingegangen.',
          `Referenz: ${meta.referenceId}`,
          `Slug: ${meta.slug}`,
          `Markt: ${meta.primaryMarket.toUpperCase()}`,
          `Unternehmen: ${meta.companyName}`,
          `Hochgeladene Dateien: ${meta.assetCount}`,
          `Externer Cloud-Link angegeben: ${meta.hasExternalMedia ? 'Ja' : 'Nein'}`,
          '',
          'Alle strukturierten Daten (inkl. company_facts JSON für legal-precheck, website_brief und Storage-Pfade) liegen in Supabase -> public.veltor_client_onboarding.',
        ].join('\n'),
      }),
    });
  } catch {
    // Non-fatal
  }
}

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
    return {
      status: 403,
      corsOrigin: null,
      payload: { ok: false, error: 'Forbidden origin.' },
    };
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
      payload: { ok: false, error: 'Too many requests. Please try again shortly.' },
    };
  }

  if (!isPlainObject(input.body)) {
    return {
      status: 400,
      corsOrigin,
      payload: { ok: false, error: 'Invalid JSON request body.' },
    };
  }

  const badKeys = findUnexpectedOrForbiddenKeys(input.body, ALLOWED_BODY_KEYS);
  if (badKeys.length > 0) {
    return {
      status: 400,
      corsOrigin,
      payload: { ok: false, error: 'Unexpected fields in request.' },
    };
  }

  // Silent honeypot
  if (typeof input.body.website_hp === 'string' && input.body.website_hp.trim().length > 0) {
    return {
      status: 200,
      corsOrigin,
      payload: { ok: true, referenceId: generateOnboardingRef() },
    };
  }

  const slug = normalizeOnboardingSlug(input.body.slug);
  const resolvedToken = extractOnboardingToken(input.headers, input.body.token);
  const tokenCheck = verifyOnboardingToken(slug, resolvedToken);
  if (!tokenCheck.valid) {
    return {
      status: 403,
      corsOrigin,
      payload: {
        ok: false,
        reason: tokenCheck.reason === 'expired' ? 'expired' : 'invalid',
        error:
          tokenCheck.reason === 'expired'
            ? 'This onboarding invite link has expired. Please request a fresh link.'
            : 'Invalid or expired onboarding invite link.',
      },
    };
  }

  const langRaw = sanitizeLine(input.body.lang, 8).toLowerCase();
  const lang: 'de' | 'en' = ALLOWED_LANGS.has(langRaw) ? (langRaw as 'de' | 'en') : 'de';

  const action = sanitizeLine(input.body.action, 32).toLowerCase();
  if (action === 'append-media') {
    const refId = sanitizeLine(input.body.referenceId, 40).toUpperCase();
    if (!/^OB-\d{4}-[A-F0-9]{8}$/.test(refId)) {
      return {
        status: 400,
        corsOrigin,
        payload: { ok: false, error: 'Invalid onboarding reference ID.' },
      };
    }

    const rawAppendIdem = getHeader(input.headers, 'x-idempotency-key').trim();
    const appendIdemKey = /^[A-Za-z0-9_-]{16,100}$/.test(rawAppendIdem)
      ? `${slug}:${refId}:${rawAppendIdem}`
      : null;
    if (appendIdemKey) {
      const prior = readAppendIdempotency(appendIdemKey);
      if (prior) {
        return {
          status: 200,
          corsOrigin,
          payload: {
            ok: true,
            appended: true,
            duplicate: true,
            referenceId: prior.referenceId,
            addedCount: prior.addedCount,
            totalAssetCount: prior.totalAssetCount,
          },
        };
      }
    }

    const bucket = readOnboardingBucket();
    const assetValidation = validateUploadedAssets(input.body.uploadedAssets, slug, bucket);
    if (!assetValidation.ok) {
      return { status: 400, corsOrigin, payload: { ok: false, error: assetValidation.error } };
    }

    const rawExternalMedia = sanitizeLine(input.body.externalMediaUrl, 450);
    const externalMediaUrl = rawExternalMedia ? sanitizeOptionalHttpsUrl(rawExternalMedia, 450) : '';
    if (rawExternalMedia && !externalMediaUrl) {
      return {
        status: 400,
        corsOrigin,
        payload: { ok: false, error: 'External media link must be a valid public HTTPS URL.' },
      };
    }

    if (assetValidation.assets.length === 0 && !externalMediaUrl) {
      return {
        status: 400,
        corsOrigin,
        payload: {
          ok: false,
          error:
            lang === 'de'
              ? 'Bitte laden Sie mindestens eine Datei hoch oder geben Sie einen Cloud-Link an.'
              : 'Please upload at least one file or provide a cloud link.',
        },
      };
    }

    if (input.body.mediaRightsConfirmed !== true) {
      return {
        status: 400,
        corsOrigin,
        payload: {
          ok: false,
          error:
            lang === 'de'
              ? 'Bitte bestätigen Sie die Rechte- & Einwilligungsbestätigung für die nachgereichten Medien.'
              : 'Please confirm media usage rights and consent for the appended files.',
        },
      };
    }

    const supabaseUrl = normalizeSupabaseOrigin(process.env.SUPABASE_URL);
    const supabaseKey = readSupabaseServerKey();
    let updatedInDatabase = false;
    let addedCount = assetValidation.assets.length;
    let totalAssetCount = assetValidation.assets.length;

    if (supabaseUrl && isSafeOutboundHttpsUrl(supabaseUrl) && supabaseKey) {
      try {
        const queryUrl = `${supabaseUrl}/rest/v1/veltor_client_onboarding?reference_id=eq.${encodeURIComponent(refId)}&client_slug=eq.${encodeURIComponent(slug)}&select=reference_id,uploaded_assets,external_media_url`;
        const getRes = await safeServerFetch(queryUrl, {
          method: 'GET',
          headers: buildSupabaseServerHeaders(supabaseKey, { Accept: 'application/json' }),
        });
        if (getRes.ok) {
          const rows = (await getRes.json()) as Array<{
            reference_id?: string;
            uploaded_assets?: ValidatedAsset[];
            external_media_url?: string;
          }>;
          const existing = Array.isArray(rows) ? rows[0] : null;
          if (!existing) {
            return {
              status: 404,
              corsOrigin,
              payload: {
                ok: false,
                error:
                  lang === 'de'
                    ? 'Referenz-ID wurde für diesen Kundenlink nicht gefunden.'
                    : 'Reference ID was not found for this client link.',
              },
            };
          }

          const existingAssets = Array.isArray(existing.uploaded_assets) ? existing.uploaded_assets : [];
          const byPath = new Map<string, ValidatedAsset>();
          for (const a of existingAssets) {
            if (a && typeof a.objectPath === 'string') byPath.set(a.objectPath, a);
          }
          for (const a of assetValidation.assets) {
            byPath.set(a.objectPath, a);
          }

          // Fail explicitly if total exceeds cap instead of silently dropping uploaded files
          if (byPath.size > MAX_ASSETS_PER_SUBMISSION) {
            const remaining = Math.max(0, MAX_ASSETS_PER_SUBMISSION - existingAssets.length);
            return {
              status: 400,
              corsOrigin,
              payload: {
                ok: false,
                error:
                  lang === 'de'
                    ? `Maximal ${MAX_ASSETS_PER_SUBMISSION} Dateien pro Einreichung möglich (aktuell ${existingAssets.length} vorhanden, noch ${remaining} frei). Bitte nutzen Sie für weitere Dateien den Cloud-Link.`
                    : `Maximum ${MAX_ASSETS_PER_SUBMISSION} files per submission (${existingAssets.length} already stored, ${remaining} slot(s) remaining). Please use the cloud link for additional files.`,
              },
            };
          }

          const mergedAssets = Array.from(byPath.values());
          addedCount = Math.max(0, mergedAssets.length - existingAssets.length);
          totalAssetCount = mergedAssets.length;

          const patchPayload: Record<string, unknown> = {
            uploaded_assets: mergedAssets,
            media_rights_confirmed: true,
          };
          if (externalMediaUrl) {
            patchPayload.external_media_url = externalMediaUrl;
          }

          const patchUrl = `${supabaseUrl}/rest/v1/veltor_client_onboarding?reference_id=eq.${encodeURIComponent(refId)}&client_slug=eq.${encodeURIComponent(slug)}`;
          const patchRes = await safeServerFetch(patchUrl, {
            method: 'PATCH',
            headers: buildSupabaseServerHeaders(supabaseKey, {
              'Content-Type': 'application/json',
              Prefer: 'return=minimal',
            }),
            body: JSON.stringify(patchPayload),
          });
          if (patchRes.ok) {
            updatedInDatabase = true;
          }
        }
      } catch (err) {
        const safeErr = sanitizeInternalError(err);
        console.error('[veltor-onboarding-append-exception]', {
          requestId,
          errorClass: safeErr.errorClass,
          summary: safeErr.summary,
        });
      }
    }

    if (!updatedInDatabase) {
      const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
      const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
      if (isSafeOutboundHttpsUrl(upstashUrl) && upstashToken) {
        try {
          const qRes = await safeServerFetch(upstashUrl, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${upstashToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify([
              'RPUSH',
              'veltor_onboarding_queue',
              JSON.stringify({
                type: 'append-media',
                referenceId: refId,
                slug,
                uploadedAssets: assetValidation.assets,
                externalMediaUrl,
                mediaRightsConfirmed: true,
                receivedAt: new Date().toISOString(),
              }),
            ]),
          });
          if (qRes.ok) updatedInDatabase = true;
        } catch {
          // Handled below
        }
      }
    }

    if (!updatedInDatabase && isProductionRuntime()) {
      return {
        status: 503,
        corsOrigin,
        payload: {
          ok: false,
          error:
            lang === 'de'
              ? 'Die nachgereichten Dateien konnten nicht automatisch gespeichert werden. Bitte senden Sie diese per E-Mail an info@veltorweb.com.'
              : 'Could not save the appended files automatically. Please email them to info@veltorweb.com.',
          requestId,
        },
      };
    }

    if (appendIdemKey) {
      storeAppendIdempotency(appendIdemKey, { referenceId: refId, addedCount, totalAssetCount });
    }

    await Promise.allSettled([
      sendOnboardingTelegramAlert({
        referenceId: `${refId} (+NACHREICHUNG)`,
        slug,
        primaryMarket: 'append',
        assetCount: addedCount,
        hasExternalMedia: externalMediaUrl.length > 0,
        storedInDatabase: updatedInDatabase,
      }),
      sendOptionalResendNotification({
        referenceId: `${refId} (Nachreichung)`,
        slug,
        primaryMarket: 'append',
        companyName: slug,
        assetCount: addedCount,
        hasExternalMedia: externalMediaUrl.length > 0,
      }),
    ]);

    return {
      status: 200,
      corsOrigin,
      payload: {
        ok: true,
        appended: true,
        referenceId: refId,
        addedCount,
        totalAssetCount,
      },
    };
  }

  const marketRaw = sanitizeLine(input.body.primaryMarket, 8).toLowerCase();
  if (!ALLOWED_MARKETS.has(marketRaw)) {
    return { status: 400, corsOrigin, payload: { ok: false, error: 'Please select a valid market.' } };
  }
  const primaryMarket = marketRaw as 'at' | 'de' | 'ch' | 'uk' | 'ie' | 'us';

  const targetMarkets = Array.isArray(input.body.targetMarkets)
    ? Array.from(
        new Set(
          input.body.targetMarkets
            .map((m) => sanitizeLine(m, 8).toLowerCase())
            .filter((m) => ALLOWED_MARKETS.has(m))
        )
      )
    : [primaryMarket];

  const websiteLanguages = sanitizeLine(input.body.websiteLanguages, 100);
  const b2cRaw = sanitizeLine(input.body.b2cOrB2b, 16).toLowerCase();
  const b2cOrB2b = ALLOWED_B2C.has(b2cRaw) ? b2cRaw : 'b2b';

  const companyName = sanitizeLine(input.body.companyName, 160);
  const tradeName = sanitizeLine(input.body.tradeName, 140);
  const legalForm = sanitizeLine(input.body.legalForm, 80);
  const ownerOrRepresentative = sanitizeLine(input.body.ownerOrRepresentative, 160);
  const street = sanitizeLine(input.body.street, 160);
  const postalCode = sanitizeLine(input.body.postalCode, 30);
  const city = sanitizeLine(input.body.city, 100);
  const country = sanitizeLine(input.body.country, 80);
  const email = sanitizeLine(input.body.email, 160).toLowerCase();
  const rawBillingEmail = sanitizeLine(input.body.billingEmail, 160).toLowerCase();
  const billingEmail = rawBillingEmail && isValidEmail(rawBillingEmail) ? rawBillingEmail : '';
  const phone = sanitizeLine(input.body.phone, 50);
  const whatsapp = sanitizeLine(input.body.whatsapp, 50);
  const websiteUrl = sanitizeOptionalHttpsUrl(input.body.websiteUrl, 200);
  const uidOrVat = sanitizeLine(input.body.uidOrVat, 80);
  const economicId = sanitizeLine(input.body.economicId, 80);
  const registerType = sanitizeLine(input.body.registerType, 80);
  const registerNumber = sanitizeLine(input.body.registerNumber, 80);
  const registerCourtOrPlace = sanitizeLine(input.body.registerCourtOrPlace, 120);
  const chamberOrAuthority = sanitizeLine(input.body.chamberOrAuthority, 200);
  const businessPurpose = sanitizeLine(input.body.businessPurpose, 240);
  const professionTitleAndLaw = sanitizeLine(input.body.professionTitleAndLaw, 240);
  const liabilityInsurance = sanitizeLine(input.body.liabilityInsurance, 240);
  const dpoRaw = sanitizeLine(input.body.dpoAppointed, 16).toLowerCase();
  const dpoAppointed = ALLOWED_DPO.has(dpoRaw) ? dpoRaw : 'no';
  const dpoContact = sanitizeLine(input.body.dpoContact, 180);
  const euOrUkRepresentative = sanitizeLine(input.body.euOrUkRepresentative, 200);
  const hostingProvider = sanitizeLine(input.body.hostingProvider, 140);
  const existingTools = sanitizeMultiline(input.body.existingTools, 800);
  const outreachRaw = sanitizeLine(input.body.outreachPlanned, 16).toLowerCase();
  const outreachPlanned = ALLOWED_YES_NO.has(outreachRaw) ? outreachRaw : 'no';
  const specialDataCategories = sanitizeLine(input.body.specialDataCategories, 200);

  if (companyName.length < 2) {
    return { status: 400, corsOrigin, payload: { ok: false, error: 'Company name is required.' } };
  }
  if (!isValidEmail(email)) {
    return { status: 400, corsOrigin, payload: { ok: false, error: 'A valid contact email is required.' } };
  }
  if (street.length < 2 || postalCode.length < 2 || city.length < 2) {
    return {
      status: 400,
      corsOrigin,
      payload: { ok: false, error: 'Full business address (street, postal code, city) is required.' },
    };
  }
  if (!isValidServerPostalCode(postalCode, country, primaryMarket)) {
    return {
      status: 400,
      corsOrigin,
      payload: { ok: false, error: 'Invalid postal code format for the selected country.' },
    };
  }
  if (!isValidServerCity(city)) {
    return {
      status: 400,
      corsOrigin,
      payload: { ok: false, error: 'City name must contain valid letters only (no digits).' },
    };
  }

  const industry = sanitizeLine(input.body.industry, 160);
  const serviceRegion = sanitizeLine(input.body.serviceRegion, 180);
  const foundedYear = sanitizeLine(input.body.foundedYear, 40);
  const verifiedProjectCount = sanitizeLine(input.body.verifiedProjectCount, 120);
  const mainOffer = sanitizeMultiline(input.body.mainOffer, 1_800);
  const targetAudience = sanitizeMultiline(input.body.targetAudience, 1_200);
  const coreServices = sanitizeMultiline(input.body.coreServices, 2_400);
  const uspDifferentiator = sanitizeMultiline(input.body.uspDifferentiator, 1_800);
  const responseSla = sanitizeLine(input.body.responseSla, 140);
  const pricingOrGuarantee = sanitizeMultiline(input.body.pricingOrGuarantee, 1_200);
  const openingHours = sanitizeMultiline(input.body.openingHours, 500);
  const emergencyPhone = sanitizeLine(input.body.emergencyPhone, 50);
  const bookingUrl = sanitizeOptionalHttpsUrl(input.body.bookingUrl, 260);
  const domainAndDnsAccess = sanitizeMultiline(input.body.domainAndDnsAccess, 400);
  const googleBusinessProfileUrl = sanitizeOptionalHttpsUrl(input.body.googleBusinessProfileUrl, 300);
  const targetKeywordsAndCompetitors = sanitizeMultiline(input.body.targetKeywordsAndCompetitors, 1_000);
  const socialLinks = sanitizeMultiline(input.body.socialLinks, 800);
  const brandColorsOrStyle = sanitizeMultiline(input.body.brandColorsOrStyle, 800);
  const existingReviewsSource = sanitizeMultiline(input.body.existingReviewsSource, 800);
  const certificationsAndBadges = sanitizeMultiline(input.body.certificationsAndBadges, 800);
  const frequentObjectionsFaq = sanitizeMultiline(input.body.frequentObjectionsFaq, 2_400);
  const teamMembersText = sanitizeMultiline(input.body.teamMembersText, 3_000);
  const caseStudiesText = sanitizeMultiline(input.body.caseStudiesText, 3_000);
  const testimonialsText = sanitizeMultiline(input.body.testimonialsText, 2_500);
  const extraNotes = sanitizeMultiline(input.body.extraNotes, 2_500);

  const rawExternalMedia = sanitizeLine(input.body.externalMediaUrl, 450);
  const externalMediaUrl = rawExternalMedia ? sanitizeOptionalHttpsUrl(rawExternalMedia, 450) : '';
  if (rawExternalMedia && !externalMediaUrl) {
    return {
      status: 400,
      corsOrigin,
      payload: { ok: false, error: 'External media link must be a valid public HTTPS URL.' },
    };
  }

  const bucket = readOnboardingBucket();
  const assetValidation = validateUploadedAssets(input.body.uploadedAssets, slug, bucket);
  if (!assetValidation.ok) {
    return { status: 400, corsOrigin, payload: { ok: false, error: assetValidation.error } };
  }

  const noMediaYet = input.body.noMediaYet === true;
  const hasAnyMedia = assetValidation.assets.length > 0 || externalMediaUrl.length > 0;
  const mediaRightsRequired = hasAnyMedia || !noMediaYet;
  const mediaRightsConfirmed = input.body.mediaRightsConfirmed === true;
  if (mediaRightsRequired && !mediaRightsConfirmed) {
    return {
      status: 400,
      corsOrigin,
      payload: {
        ok: false,
        error:
          lang === 'de'
            ? 'Bitte bestätigen Sie die Rechte- & Einwilligungsbestätigung für Bilder und Videos.'
            : 'Please confirm media usage rights and written consent for photos & videos.',
      },
    };
  }

  const rawIdemKey = getHeader(input.headers, 'x-idempotency-key').trim();
  const idempotencyKey = /^[A-Za-z0-9_-]{16,100}$/.test(rawIdemKey) ? rawIdemKey : null;

  const companyFacts = buildLegalPrecheckCompanyFacts({
    primaryMarket,
    targetMarkets,
    lang,
    websiteLanguages,
    b2cOrB2b,
    companyName,
    tradeName,
    legalForm,
    ownerOrRepresentative,
    street,
    postalCode,
    city,
    country,
    email,
    billingEmail,
    phone,
    whatsapp,
    websiteUrl,
    uidOrVat,
    economicId,
    registerType,
    registerNumber,
    registerCourtOrPlace,
    chamberOrAuthority,
    businessPurpose,
    professionTitleAndLaw,
    liabilityInsurance,
    dpoAppointed,
    dpoContact,
    euOrUkRepresentative,
    hostingProvider,
    existingTools,
    outreachPlanned,
    specialDataCategories,
  });

  const websiteBrief = {
    industry,
    b2cOrB2b,
    serviceRegion,
    foundedYear,
    verifiedProjectCount,
    mainOffer,
    targetAudience,
    coreServices,
    uspDifferentiator,
    responseSla,
    pricingOrGuarantee,
    openingHours,
    emergencyPhone,
    bookingUrl,
    domainAndDnsAccess,
    googleBusinessProfileUrl,
    targetKeywordsAndCompetitors,
    socialLinks,
    brandColorsOrStyle,
    existingReviewsSource,
    certificationsAndBadges,
    frequentObjectionsFaq,
    teamMembersText,
    caseStudiesText,
    testimonialsText,
    extraNotes,
    noMediaYet,
  };

  const referenceId = generateOnboardingRef();
  const supabaseUrl = normalizeSupabaseOrigin(process.env.SUPABASE_URL);
  const supabaseKey = readSupabaseServerKey();

  let storedInDatabase = false;

  if (supabaseUrl && isSafeOutboundHttpsUrl(supabaseUrl) && supabaseKey) {
    try {
      const dbRes = await safeServerFetch(`${supabaseUrl}/rest/v1/veltor_client_onboarding`, {
        method: 'POST',
        headers: buildSupabaseServerHeaders(supabaseKey, {
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        }),
        body: JSON.stringify({
          reference_id: referenceId,
          idempotency_key: idempotencyKey,
          client_slug: slug,
          lang,
          primary_market: primaryMarket,
          company_name: companyName,
          contact_email: email,
          uid_or_vat: uidOrVat,
          company_facts: companyFacts,
          website_brief: websiteBrief,
          uploaded_assets: assetValidation.assets,
          external_media_url: externalMediaUrl,
          media_rights_confirmed: mediaRightsConfirmed,
        }),
      });

      if (dbRes.ok) {
        storedInDatabase = true;
      } else if (dbRes.status === 409 && idempotencyKey) {
        return {
          status: 200,
          corsOrigin,
          payload: {
            ok: true,
            referenceId,
            duplicate: true,
            companyFacts,
            websiteBrief,
          },
        };
      } else {
        console.error('[veltor-onboarding-db-error]', {
          requestId,
          status: dbRes.status,
        });
      }
    } catch (err) {
      const safeErr = sanitizeInternalError(err);
      console.error('[veltor-onboarding-db-exception]', {
        requestId,
        errorClass: safeErr.errorClass,
        summary: safeErr.summary,
      });
    }
  }

  if (!storedInDatabase) {
    const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
    const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
    if (isSafeOutboundHttpsUrl(upstashUrl) && upstashToken) {
      try {
        const qRes = await safeServerFetch(upstashUrl, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${upstashToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify([
            'RPUSH',
            'veltor_onboarding_queue',
            JSON.stringify({
              referenceId,
              slug,
              primaryMarket,
              companyName,
              email,
              companyFacts,
              websiteBrief,
              uploadedAssets: assetValidation.assets,
              externalMediaUrl,
              mediaRightsConfirmed,
              receivedAt: new Date().toISOString(),
            }),
          ]),
        });
        if (qRes.ok) {
          storedInDatabase = true;
        }
      } catch {
        // Handled below
      }
    }
  }

  if (!storedInDatabase && isProductionRuntime()) {
    return {
      status: 503,
      corsOrigin,
      payload: {
        ok: false,
        error:
          'We could not save your onboarding data automatically. Please try again or email info@veltorweb.com.',
        requestId,
      },
    };
  }

  const formattedAddress = [street, `${postalCode} ${city}`.trim(), country]
    .filter(Boolean)
    .join(', ');

  const notifyResults = await Promise.allSettled([
    sendOnboardingTelegramAlert({
      referenceId,
      slug,
      primaryMarket,
      assetCount: assetValidation.assets.length,
      hasExternalMedia: externalMediaUrl.length > 0,
      storedInDatabase,
    }),
    sendOptionalResendNotification({
      referenceId,
      slug,
      primaryMarket,
      companyName,
      assetCount: assetValidation.assets.length,
      hasExternalMedia: externalMediaUrl.length > 0,
    }),
    sendClientConfirmationEmail({
      referenceId,
      slug,
      lang,
      companyName,
      email,
      primaryMarket,
      address: formattedAddress,
      assetCount: assetValidation.assets.length,
      externalMediaUrl,
    }),
  ]);

  const clientEmailSent =
    notifyResults[2]?.status === 'fulfilled' && notifyResults[2].value === true;

  return {
    status: 201,
    corsOrigin,
    payload: {
      ok: true,
      referenceId,
      assetCount: assetValidation.assets.length,
      clientEmailSent,
      companyFacts,
      websiteBrief,
    },
  };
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
}
