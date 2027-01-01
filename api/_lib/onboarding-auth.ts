// Shared Client Onboarding Security, Invite-Token Auth & Full company-facts.json Mapper (VELTOR)

import { createHmac, timingSafeEqual } from 'node:crypto';
import { getHeader, isProductionRuntime, isStrongSecret, readStrongEnvSecret, type ApiHeaderMap } from './security.js';

export const ONBOARDING_SESSION_COOKIE = 'veltor_onboarding_session';

export const DEFAULT_ONBOARDING_BUCKET = 'veltor-onboarding-assets';
export const MAX_IMAGE_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_DOC_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_VIDEO_BYTES = 250 * 1024 * 1024; // 250 MB
export const MAX_ASSETS_PER_SUBMISSION = 50;

export const ALLOWED_ASSET_CATEGORIES = new Set([
  'logo',
  'team',
  'before_after',
  'location',
  'video',
  'documents',
]);

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/heic',
  'image/heif',
]);

export const ALLOWED_DOC_MIME_TYPES = new Set(['application/pdf']);

export const ALLOWED_VIDEO_MIME_TYPES = new Set([
  'video/mp4',
  'video/quicktime',
  'video/webm',
]);

export const ALL_ALLOWED_STORAGE_MIMES: readonly string[] = [
  ...ALLOWED_IMAGE_MIME_TYPES,
  ...ALLOWED_DOC_MIME_TYPES,
  ...ALLOWED_VIDEO_MIME_TYPES,
];

const MIME_TO_EXTENSIONS: Record<string, readonly string[]> = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/avif': ['.avif'],
  'image/heic': ['.heic'],
  'image/heif': ['.heif'],
  'application/pdf': ['.pdf'],
  'video/mp4': ['.mp4', '.m4v'],
  'video/quicktime': ['.mov'],
  'video/webm': ['.webm'],
};

const EXTENSION_TO_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.heic': 'image/heic',
  '.heif': 'image/heif',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
};

export function inferAllowedMimeType(fileName: string, rawMimeType: string): string {
  const mime = rawMimeType.trim().toLowerCase();
  if (mime && mime !== 'application/octet-stream' && MIME_TO_EXTENSIONS[mime]) {
    return mime;
  }
  const cleanName = fileName.trim().toLowerCase();
  const dotIdx = cleanName.lastIndexOf('.');
  if (dotIdx >= 0) {
    const ext = cleanName.slice(dotIdx);
    if (EXTENSION_TO_MIME[ext]) {
      return EXTENSION_TO_MIME[ext];
    }
  }
  return mime;
}

export function normalizeOnboardingSlug(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function isValidOnboardingSlug(slug: string): boolean {
  return /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/.test(slug) && slug.length >= 2;
}

export function readOnboardingSecret(): string | null {
  return (
    readStrongEnvSecret('ONBOARDING_TOKEN_SECRET') ||
    readStrongEnvSecret('CONSENT_SIGNING_SECRET') ||
    readStrongEnvSecret('WEBHOOK_SIGNING_SECRET') ||
    null
  );
}

export function readOnboardingBucket(): string {
  const configured = process.env.SUPABASE_ONBOARDING_BUCKET?.trim();
  if (configured && /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(configured)) {
    return configured;
  }
  return DEFAULT_ONBOARDING_BUCKET;
}

/**
 * Normalizes SUPABASE_URL to its pure HTTPS origin (e.g. "https://<ref>.supabase.co"),
 * stripping any accidentally configured path like "/rest/v1" or "/rest/v1/table".
 */
export function normalizeSupabaseOrigin(rawUrl: string | undefined): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

export const ONBOARDING_TOKEN_TTL_DAYS = 14;
export const ONBOARDING_TOKEN_TTL_SECONDS = ONBOARDING_TOKEN_TTL_DAYS * 24 * 60 * 60;

const ONBOARDING_TOKEN_V2_PATTERN = /^(\d{10,12})\.([A-Za-z0-9_-]{32})$/;

function computeOnboardingHmacV2(slug: string, expSeconds: number, secret: string): string {
  return createHmac('sha256', secret.trim())
    .update(`veltor:onboarding:v2:${slug}:${expSeconds}`, 'utf8')
    .digest('base64url')
    .slice(0, 32);
}

/**
 * Computes a time-limited HMAC-SHA256 invite token (`<expUnixSeconds>.<32-char-sig>`)
 * bound to both the client slug and a 14-day expiry timestamp (default).
 */
export function signOnboardingToken(
  slug: string,
  secret: string,
  options?: { ttlSeconds?: number; nowMs?: number }
): string {
  const normalized = normalizeOnboardingSlug(slug);
  if (!isValidOnboardingSlug(normalized)) {
    throw new Error('Invalid onboarding slug.');
  }
  if (!isStrongSecret(secret)) {
    throw new Error('Onboarding token secret does not meet minimum strength requirements.');
  }
  const ttlSeconds =
    options?.ttlSeconds !== undefined ? Math.floor(options.ttlSeconds) : ONBOARDING_TOKEN_TTL_SECONDS;
  if (!Number.isSafeInteger(ttlSeconds) || ttlSeconds <= 0) {
    throw new Error('Invalid onboarding token TTL.');
  }
  const nowMs = options?.nowMs !== undefined ? options.nowMs : Date.now();
  const expSeconds = Math.floor(nowMs / 1000) + ttlSeconds;
  const sig = computeOnboardingHmacV2(normalized, expSeconds, secret);
  return `${expSeconds}.${sig}`;
}

export function verifyOnboardingToken(
  slug: string,
  providedToken: unknown,
  options?: { nowMs?: number }
): {
  valid: boolean;
  reason: 'ok' | 'invalid_slug' | 'missing_secret' | 'invalid_token' | 'expired';
  expiresAt?: number;
} {
  const normalized = normalizeOnboardingSlug(slug);
  if (!isValidOnboardingSlug(normalized)) {
    return { valid: false, reason: 'invalid_slug' };
  }
  if (typeof providedToken !== 'string') {
    return { valid: false, reason: 'invalid_token' };
  }
  const trimmedToken = providedToken.trim();

  const secret = readOnboardingSecret();
  if (!secret) {
    if (!isProductionRuntime() && normalized === 'demo' && trimmedToken === 'dev-preview-token-local') {
      return { valid: true, reason: 'ok' };
    }
    return { valid: false, reason: 'missing_secret' };
  }

  const match = ONBOARDING_TOKEN_V2_PATTERN.exec(trimmedToken);
  if (!match) {
    return { valid: false, reason: 'invalid_token' };
  }

  const expSeconds = Number(match[1]);
  const providedSig = match[2];
  if (!Number.isSafeInteger(expSeconds) || expSeconds <= 0) {
    return { valid: false, reason: 'invalid_token' };
  }

  const expectedSig = computeOnboardingHmacV2(normalized, expSeconds, secret);
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { valid: false, reason: 'invalid_token' };
  }

  const nowMs = options?.nowMs !== undefined ? options.nowMs : Date.now();
  const nowSeconds = Math.floor(nowMs / 1000);
  if (nowSeconds >= expSeconds) {
    return { valid: false, reason: 'expired', expiresAt: expSeconds * 1000 };
  }

  return { valid: true, reason: 'ok', expiresAt: expSeconds * 1000 };
}

export function parseOnboardingCookies(cookieHeader: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader.trim()) return out;
  for (const part of cookieHeader.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (key) out[key] = val;
  }
  return out;
}

export function extractOnboardingToken(
  headers: ApiHeaderMap | undefined,
  bodyToken: unknown
): string {
  if (typeof bodyToken === 'string' && bodyToken.trim()) {
    return bodyToken.trim();
  }
  if (!headers) return '';
  const cookies = parseOnboardingCookies(getHeader(headers, 'cookie'));
  return (cookies[ONBOARDING_SESSION_COOKIE] || '').trim();
}

export function buildOnboardingSessionCookie(
  token: string,
  headers: ApiHeaderMap | undefined,
  expiresAtMs?: number
): string {
  const proto = headers ? getHeader(headers, 'x-forwarded-proto').toLowerCase() : '';
  const host = headers ? getHeader(headers, 'host').toLowerCase() : '';
  const isLocalDev =
    (host.startsWith('localhost:') || host === 'localhost' || host.startsWith('127.0.0.1')) &&
    proto !== 'https';

  const nowSec = Math.floor(Date.now() / 1000);
  const maxAgeSec =
    typeof expiresAtMs === 'number' && Number.isFinite(expiresAtMs)
      ? Math.max(60, Math.min(90 * 24 * 60 * 60, Math.floor(expiresAtMs / 1000) - nowSec))
      : ONBOARDING_TOKEN_TTL_SECONDS;

  const parts = [
    `${ONBOARDING_SESSION_COOKIE}=${token.trim()}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${maxAgeSec}`,
  ];
  if (!isLocalDev) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export function validateUploadMetadata(input: {
  category: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}): { ok: true; safeFileName: string; extension: string; resolvedMimeType: string } | { ok: false; error: string } {
  if (!ALLOWED_ASSET_CATEGORIES.has(input.category)) {
    return { ok: false, error: 'Unsupported asset category.' };
  }
  const mime = inferAllowedMimeType(input.fileName, input.mimeType);
  const allowedExts = MIME_TO_EXTENSIONS[mime];
  if (!allowedExts) {
    return {
      ok: false,
      error:
        'Unsupported file type. Allowed: JPG, PNG, WebP, AVIF, HEIC/HEIF, PDF (Logo), MP4, MOV, WebM.',
    };
  }

  const isVideo = ALLOWED_VIDEO_MIME_TYPES.has(mime);
  const isImage = ALLOWED_IMAGE_MIME_TYPES.has(mime);
  const isDoc = ALLOWED_DOC_MIME_TYPES.has(mime);

  if (input.category === 'video' && !isVideo) {
    return { ok: false, error: 'Video category accepts MP4, MOV, or WebM files only.' };
  }
  if (
    (input.category === 'team' || input.category === 'before_after' || input.category === 'location') &&
    !isImage
  ) {
    return { ok: false, error: 'Photo category accepts JPG, PNG, WebP, AVIF, or HEIC/HEIF images only.' };
  }
  if (input.category === 'logo' && !isImage && !isDoc) {
    return { ok: false, error: 'Logo category accepts JPG, PNG, WebP, AVIF, HEIC/HEIF, or PDF files only.' };
  }

  if (!Number.isFinite(input.sizeBytes) || input.sizeBytes <= 0) {
    return { ok: false, error: 'Invalid file size.' };
  }
  const maxBytes = isVideo ? MAX_VIDEO_BYTES : isDoc ? MAX_DOC_BYTES : MAX_IMAGE_BYTES;
  if (input.sizeBytes > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    return { ok: false, error: `File exceeds maximum allowed size (${maxMb} MB).` };
  }

  const baseName = input.fileName
    .split(/[\\/]/)
    .pop()
    ?.trim()
    .toLowerCase() || '';
  const dotIdx = baseName.lastIndexOf('.');
  const rawStem = dotIdx > 0 ? baseName.slice(0, dotIdx) : baseName;
  const rawExt = dotIdx > 0 ? baseName.slice(dotIdx) : '';
  const extension = allowedExts.includes(rawExt) ? rawExt : allowedExts[0];

  const safeStem = rawStem
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'asset';

  return { ok: true, safeFileName: `${safeStem}${extension}`, extension, resolvedMimeType: mime };
}

export interface OnboardingCompanyFactsInput {
  primaryMarket: 'at' | 'de' | 'ch' | 'uk' | 'ie' | 'us';
  targetMarkets: string[];
  lang: 'de' | 'en';
  websiteLanguages: string;
  b2cOrB2b: string;
  companyName: string;
  tradeName: string;
  legalForm: string;
  ownerOrRepresentative: string;
  street: string;
  postalCode: string;
  city: string;
  country: string;
  email: string;
  billingEmail: string;
  phone: string;
  whatsapp: string;
  websiteUrl: string;
  uidOrVat: string;
  economicId: string;
  registerType: string;
  registerNumber: string;
  registerCourtOrPlace: string;
  chamberOrAuthority: string;
  businessPurpose: string;
  professionTitleAndLaw: string;
  liabilityInsurance: string;
  dpoAppointed: string;
  dpoContact: string;
  euOrUkRepresentative: string;
  hostingProvider: string;
  existingTools: string;
  outreachPlanned: string;
  specialDataCategories: string;
}

const DEFAULT_AUTHORITY_BY_MARKET: Record<string, string> = {
  at: 'Österreichische Datenschutzbehörde (DSB), Barichgasse 40-42, 1030 Wien',
  de: '[PLACEHOLDER: Zuständige Landesdatenschutzbeauftragte / BfDI]',
  ch: 'Eidgenössischer Datenschutz- und Öffentlichkeitsbeauftragter (EDÖB), Feldeggweg 1, 3003 Bern',
  uk: 'Information Commissioner’s Office (ICO), ico.org.uk',
  ie: 'Data Protection Commission (DPC), 21 Fitzwilliam Square South, Dublin 2, D02 RD28, dataprotection.ie',
  us: '[PLACEHOLDER: Applicable US State AG / CPPA if CCPA threshold applies]',
};

function orPlaceholder(value: string, placeholder: string): string {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : `[PLACEHOLDER: ${placeholder}]`;
}

/**
 * Generates a 1:1 legal-precheck/company-facts.json (v1.3.0) compatible JSON object.
 * Every missing optional value stays an explicit [PLACEHOLDER: ...] (zero fabrication).
 */
export function buildLegalPrecheckCompanyFacts(
  input: OnboardingCompanyFactsInput
): Record<string, unknown> {
  const isAt = input.primaryMarket === 'at';
  const isDe = input.primaryMarket === 'de';
  const isCh = input.primaryMarket === 'ch';
  const isUk = input.primaryMarket === 'uk';
  const todayIso = new Date().toISOString().slice(0, 10);

  const parsedTools = input.existingTools
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 25);

  return {
    _meta: {
      schema_version: '1.3.0',
      stand_datum: todayIso,
      hinweis:
        'Automatisch aus dem VELTOR Kunden-Onboarding erzeugt. Werte mit [PLACEHOLDER: ...] sind offen und dürfen nicht erfunden werden.',
      quelle: 'veltor-client-onboarding',
    },
    unternehmen: {
      name: input.companyName,
      geschaeftsbezeichnung: orPlaceholder(input.tradeName, 'Geschäftsbezeichnung, falls abweichend vom Firmennamen'),
      rechtsform: orPlaceholder(input.legalForm, 'Rechtsform'),
      unternehmensgegenstand: orPlaceholder(
        input.businessPurpose,
        'Unternehmensgegenstand (AT § 25 Abs. 5 MedienG)'
      ),
      adresse: {
        strasse: input.street,
        plz: input.postalCode,
        ort: input.city,
        land: input.country || input.primaryMarket.toUpperCase(),
      },
      uid: isAt
        ? orPlaceholder(input.uidOrVat, 'UID-Nummer (ATU...) oder Kleinunternehmerregelung')
        : input.uidOrVat || '[PLACEHOLDER: UID-Nummer, falls AT]',
      ust_idnr: isDe
        ? orPlaceholder(input.uidOrVat, 'USt-IdNr. nach § 27a UStG')
        : input.uidOrVat || '[PLACEHOLDER: USt-IdNr., falls DE]',
      wirtschafts_idnr: orPlaceholder(
        input.economicId,
        'Wirtschafts-Identifikationsnummer (W-IdNr.), falls bekannt'
      ),
      firmenbuchnummer: isAt
        ? orPlaceholder(input.registerNumber, 'Firmenbuchnummer, falls eingetragen')
        : '[PLACEHOLDER: Firmenbuchnummer, falls AT]',
      firmenbuchgericht: isAt
        ? orPlaceholder(input.registerCourtOrPlace, 'Firmenbuchgericht')
        : '[PLACEHOLDER: Firmenbuchgericht, falls AT]',
      registerart: orPlaceholder(
        input.registerType,
        'Registerart (Firmenbuch, Handelsregister, CRO, Companies House)'
      ),
      handelsregister: {
        nummer:
          !isAt && !isCh && !isUk
            ? orPlaceholder(input.registerNumber, 'Registernummer (HRB/HRA/CRO)')
            : '[PLACEHOLDER: Handelsregisternummer]',
        gericht:
          !isAt && !isCh && !isUk
            ? orPlaceholder(input.registerCourtOrPlace, 'Registergericht')
            : '[PLACEHOLDER: Registergericht]',
      },
      ch_handelsregister: isCh
        ? orPlaceholder(
            [input.registerNumber, input.registerCourtOrPlace].filter(Boolean).join(', '),
            'Schweizer Handelsregistereintrag'
          )
        : '[PLACEHOLDER: Schweizer Handelsregistereintrag, falls CH]',
      ch_uid: isCh ? orPlaceholder(input.uidOrVat, 'Schweizer UID (CHE-...)') : '[PLACEHOLDER: CH-UID, falls CH]',
      ch_mwst_id: isCh
        ? orPlaceholder(input.uidOrVat, 'Schweizer MwSt-IdNr.')
        : '[PLACEHOLDER: CH-MwSt-ID, falls CH]',
      companies_house: {
        company_number: isUk
          ? orPlaceholder(input.registerNumber, 'UK Company Number')
          : '[PLACEHOLDER: UK Company Number, falls UK]',
        registered_office: isUk
          ? `${input.street}, ${input.postalCode} ${input.city}, ${input.country}`
          : '[PLACEHOLDER: UK Registered Office, falls UK]',
        place_of_registration: isUk
          ? orPlaceholder(input.registerCourtOrPlace, 'England and Wales / Scotland / Northern Ireland')
          : '[PLACEHOLDER: UK Place of Registration, falls UK]',
      },
      kammer: orPlaceholder(
        input.chamberOrAuthority,
        'Kammer-/Berufsverband inkl. Mitgliedsnummer, falls zutreffend'
      ),
      gewerbe: orPlaceholder(
        [input.professionTitleAndLaw, input.chamberOrAuthority].filter(Boolean).join(' | '),
        'Gewerbe / Berufsrecht / Aufsichtsbehörde, falls zutreffend'
      ),
      berufshaftpflicht: orPlaceholder(
        input.liabilityInsurance,
        'Berufshaftpflichtversicherung (Versicherer, Deckungssumme, Geltungsbereich), falls zutreffend'
      ),
      vertretungsbefugt: orPlaceholder(
        input.ownerOrRepresentative,
        'Vor- und Nachname vertretungsbefugte Person(en)'
      ),
      inhaber: orPlaceholder(
        input.ownerOrRepresentative,
        'Vor- und Nachname Inhaber bei Einzelunternehmen'
      ),
      email: input.email,
      rechnungs_email: input.billingEmail || input.email,
      telefon: orPlaceholder(input.phone, 'Telefonnummer'),
      whatsapp: input.whatsapp || '',
      web: orPlaceholder(input.websiteUrl, 'Website-URL'),
    },
    datenschutz: {
      verantwortlicher_name: input.companyName,
      aufsichtsbehoerde:
        DEFAULT_AUTHORITY_BY_MARKET[input.primaryMarket] ||
        '[PLACEHOLDER: Zuständige Datenschutz-Aufsichtsbehörde]',
      dsb_benannt: input.dpoAppointed || 'unbekannt',
      dsb_kontakt:
        input.dpoAppointed === 'yes'
          ? orPlaceholder(input.dpoContact, 'Name und Kontakt des Datenschutzbeauftragten')
          : 'Kein Datenschutzbeauftragter benannt (Owner-Angabe)',
      aufsichtsbehoerde_de: DEFAULT_AUTHORITY_BY_MARKET.de,
      aufsichtsbehoerde_ch: DEFAULT_AUTHORITY_BY_MARKET.ch,
      eu_uk_vertreter: orPlaceholder(
        input.euOrUkRepresentative,
        'EU-/UK-Vertreter nach Art. 27, falls relevant'
      ),
      besondere_datenkategorien: input.specialDataCategories || 'nein',
      drittlandstransfers: '[PLACEHOLDER: Nach Tool-/Hosting-Abgleich bestätigen]',
      speicherdauer_standard: '[PLACEHOLDER: Standard-Löschfristen je Datenkategorie festlegen]',
    },
    maerkte: {
      zielmaerkte:
        input.targetMarkets.length > 0
          ? input.targetMarkets.map((m) => m.toUpperCase())
          : [input.primaryMarket.toUpperCase()],
      niederlassungen: [input.primaryMarket.toUpperCase()],
      sprache_website: input.websiteLanguages || (input.lang === 'de' ? 'Deutsch' : 'English'),
      b2c_anteil: input.b2cOrB2b || '[PLACEHOLDER: B2B / B2C / gemischt]',
    },
    outreach: {
      geplant: input.outreachPlanned || 'nein',
      double_opt_in: '[PLACEHOLDER: Vor Versand dokumentieren]',
      suppression_list: {
        gefuehrt: '[PLACEHOLDER: ja/nein]',
        speicherdauer: '[PLACEHOLDER: Löschfrist der Sperrliste festlegen]',
      },
    },
    tools_subprocessors:
      parsedTools.length > 0
        ? parsedTools.map((tool) => ({
            name: tool,
            zweck: '[PLACEHOLDER: Zweck im Projekt-Kickoff prüfen]',
            sitz: '[PLACEHOLDER: Sitz/Drittland prüfen]',
            drittland: '[PLACEHOLDER: ja/nein]',
            avv: '[PLACEHOLDER: AVV prüfen]',
            im_privacy_notice: 'ja',
          }))
        : [
            {
              name: '[PLACEHOLDER: Eingesetzte Tools/Sub-Processors ergänzen]',
              zweck: '[PLACEHOLDER: Zweck]',
              sitz: '[PLACEHOLDER: Land]',
              drittland: '[PLACEHOLDER: ja/nein]',
              avv: '[PLACEHOLDER: AVV vorhanden ja/nein]',
              im_privacy_notice: '[PLACEHOLDER: ja/nein]',
            },
          ],
    hosting: {
      anbieter: orPlaceholder(input.hostingProvider, 'Hosting-Anbieter'),
      sitz: '[PLACEHOLDER: Land/Sitz des Hosters]',
      avv: '[PLACEHOLDER: AVV vorhanden ja/nein]',
    },
  };
}
