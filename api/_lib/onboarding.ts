// Shared Validation, Limits & Helpers for VELTOR Project Onboarding (/onboarding)
// - No login / no token: public guided form with strict server-side allowlist validation
// - Magic-byte upload verification (JPG/PNG/WebP/HEIC/HEIF + sanitized SVG logo only)
// - Deterministic tax-ID/domain/phone validation mirroring the client wizard
// - Supabase/Upstash configuration readers (fail-closed in production without durable storage)

import { randomBytes } from 'node:crypto';
import {
  findUnexpectedOrForbiddenKeys,
  isPlainObject,
  isSafeOutboundHttpsUrl,
  readSupabaseServerKey,
} from './security.js';

export const DEFAULT_ONBOARDING_BUCKET = 'onboarding-uploads';
export const MAX_ONBOARDING_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_ONBOARDING_SVG_BYTES = 1024 * 1024;
export const MAX_ONBOARDING_UPLOADS = 12;
export const MAX_ONBOARDING_LOGOS = 2;
export const MAX_ONBOARDING_PHOTOS = 10;

export type UploadKind = 'logo' | 'photo';
export type CountryCode = 'AT' | 'DE' | 'CH' | 'IE' | 'US';
export type DomainStatus = '' | 'owned' | 'provider' | 'none' | 'unsure';
export type LaunchWindow = '' | 'asap' | '2_4_weeks' | 'flexible' | 'unsure';
export type ContactChannel = 'phone' | 'whatsapp' | 'email' | 'contact_form';
export type OnboardingImageMime =
  | 'image/jpeg'
  | 'image/png'
  | 'image/webp'
  | 'image/svg+xml'
  | 'image/heic'
  | 'image/heif';

export const ONBOARDING_COUNTRIES = new Set<string>(['AT', 'DE', 'CH', 'IE', 'US']);
export const ONBOARDING_DOMAIN_STATUSES = new Set<string>(['', 'owned', 'provider', 'none', 'unsure']);
export const ONBOARDING_LAUNCH_WINDOWS = new Set<string>(['', 'asap', '2_4_weeks', 'flexible', 'unsure']);
export const ONBOARDING_CHANNELS = new Set<string>(['phone', 'whatsapp', 'email', 'contact_form']);
export const ONBOARDING_LEGAL_FORMS = new Set<string>([
  '',
  'Einzelunternehmen',
  'GmbH',
  'Personengesellschaft',
  'AG',
  'Verein',
  'Sonstiges',
]);

export const ONBOARDING_LOGO_MIMES = new Set<string>([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
]);
export const ONBOARDING_PHOTO_MIMES = new Set<string>([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);
export const ONBOARDING_ALL_UPLOAD_MIMES = new Set<string>([
  ...ONBOARDING_LOGO_MIMES,
  ...ONBOARDING_PHOTO_MIMES,
]);

export const ONBOARDING_MIME_TO_EXT: Record<OnboardingImageMime, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/heic': 'heic',
  'image/heif': 'heif',
};

export const UPLOAD_ID_PATTERN = /^upl_[a-f0-9]{24}$/;
export const REFERENCE_ID_PATTERN = /^ONB-[A-Z0-9-]{6,40}$/;

export const ALLOWED_ONBOARDING_BODY_KEYS = new Set<string>([
  'fullName',
  'role',
  'email',
  'phone',
  'company',
  'legalForm',
  'country',
  'street',
  'postalCode',
  'city',
  'taxId',
  'taxIdNone',
  'billingEmail',
  'existingWebsite',
  'desiredDomain',
  'domainStatus',
  'launchWindow',
  'services',
  'about',
  'openingHours',
  'styleNotes',
  'channels',
  'websitePhone',
  'whatsapp',
  'inquiryEmail',
  'socialLinks',
  'uploads',
  'noPhotos',
  'rightsConfirmed',
  'privacyAccepted',
  'website_url',
]);

export const ALLOWED_ONBOARDING_UPLOAD_ITEM_KEYS = new Set<string>([
  'id',
  'kind',
  'name',
  'size',
  'type',
]);

export const ONBOARDING_LIMITS = {
  fullName: 120,
  role: 100,
  email: 160,
  phone: 40,
  company: 140,
  legalForm: 100,
  street: 160,
  postalCode: 16,
  city: 100,
  taxId: 40,
  billingEmail: 160,
  existingWebsite: 250,
  desiredDomain: 120,
  services: 2500,
  about: 2500,
  openingHours: 1000,
  styleNotes: 1500,
  websitePhone: 40,
  whatsapp: 40,
  inquiryEmail: 160,
  socialLinks: 800,
} as const;

export const COUNTRY_TAX_META: Record<
  CountryCode,
  { name: string; label: string; hint: string }
> = {
  AT: {
    name: 'Österreich',
    label: 'UID-Nummer',
    hint: 'Format: ATU + 8 Ziffern, z. B. ATU12345678',
  },
  DE: {
    name: 'Deutschland',
    label: 'USt-IdNr.',
    hint: 'Format: DE + 9 Ziffern, z. B. DE123456789',
  },
  CH: {
    name: 'Schweiz',
    label: 'UID / CHE-Nummer',
    hint: 'Format: CHE-123.456.789',
  },
  IE: {
    name: 'Irland',
    label: 'VAT Number',
    hint: 'Format: 7 Ziffern + 1 bis 2 Buchstaben, z. B. IE1234567A',
  },
  US: {
    name: 'USA',
    label: 'EIN / Tax ID',
    hint: 'Format: 9 Ziffern, z. B. 12-3456789',
  },
};

export const ONBOARDING_CONTENT_TYPES: Record<string, string> = {
  'image/jpeg': 'JPEG',
  'image/png': 'PNG',
  'image/webp': 'WebP',
  'image/svg+xml': 'SVG',
  'image/heic': 'HEIC',
  'image/heif': 'HEIF',
};

const SVG_ROOT_PATTERN =
  /^\uFEFF?\s*(?:<\?xml[\s\S]*?\?>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!doctype\s+svg[^>]*>\s*)?<svg[\s>]/i;

// Mirrors the client-side sanitizer: blocks scripts, event handlers, external references & entities.
export const SVG_UNSAFE_PATTERN =
  /<script\b|<foreignObject\b|<iframe\b|<embed\b|<object\b|<link\b|<!entity\b|\son[a-z]+\s*=|javascript:|data:text\/html|xlink:href\s*=\s*["']https?:|href\s*=\s*["']https?:|url\(\s*['"]?\s*(?:https?:|\/\/|data:text\/html)|(?:href|xlink:href)\s*=\s*["']\s*\/\//i;

const EMAIL_PATTERN =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const DOMAIN_PATTERN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i;
const POSTAL_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 -]{1,15}$/;

export interface SubmittedUpload {
  id: string;
  kind: UploadKind;
  name: string;
  size: number;
  type: OnboardingImageMime;
  storagePath: string;
}

export interface OnboardingPayload {
  fullName: string;
  role: string;
  email: string;
  phone: string;
  company: string;
  legalForm: string;
  country: CountryCode;
  street: string;
  postalCode: string;
  city: string;
  taxId: string;
  taxIdNone: boolean;
  billingEmail: string;
  existingWebsite: string;
  desiredDomain: string;
  domainStatus: DomainStatus;
  launchWindow: LaunchWindow;
  services: string;
  about: string;
  openingHours: string;
  styleNotes: string;
  channels: ContactChannel[];
  websitePhone: string;
  whatsapp: string;
  inquiryEmail: string;
  socialLinks: string;
  uploads: SubmittedUpload[];
  noPhotos: boolean;
  rightsConfirmed: boolean;
  privacyAccepted: boolean;
}

export function readOnboardingBucket(): string {
  const configured = process.env.SUPABASE_ONBOARDING_BUCKET?.trim();
  if (configured && /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(configured)) {
    return configured;
  }
  return DEFAULT_ONBOARDING_BUCKET;
}

export function readSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '');
  const key = readSupabaseServerKey();
  if (isSafeOutboundHttpsUrl(url) && key) return { url, key };
  return null;
}

export function readUpstashConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (isSafeOutboundHttpsUrl(url) && token) return { url, token };
  return null;
}

export function generateUploadId(): string {
  return `upl_${randomBytes(12).toString('hex')}`;
}

export function generateReferenceId(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = randomBytes(4).toString('hex').toUpperCase();
  return `ONB-${datePart}-${randomPart}`;
}

export function storagePathForUpload(
  kind: UploadKind,
  id: string,
  mime: OnboardingImageMime
): string {
  return `${kind}/${id}.${ONBOARDING_MIME_TO_EXT[mime]}`;
}

export function encodeStoragePath(storagePath: string): string {
  return storagePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

export function buildStorageObjectUrl(
  supabaseUrl: string,
  bucket: string,
  storagePath: string
): string {
  return `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodeStoragePath(storagePath)}`;
}

// ---------------------------------------------------------------------------
// Field sanitizers & validators (server-side mirrors of src/onboarding/types.ts)
// ---------------------------------------------------------------------------

export function sanitizeLine(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeMultiline(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function isValidEmail(value: string): boolean {
  const v = value.trim();
  if (v.length < 5 || v.length > 160 || v.includes('..')) return false;
  return EMAIL_PATTERN.test(v);
}

export function isValidPhone(value: string): boolean {
  const v = value.trim();
  if (!v) return true;
  if (!/^[0-9+\s()./-]{7,40}$/.test(v)) return false;
  return v.replace(/\D/g, '').length >= 6;
}

export function normalizeTaxId(country: CountryCode, raw: string): string {
  const compact = raw.toUpperCase().replace(/\s+/g, '');
  if (country === 'IE' && /^\d{7}[A-Z]{1,2}$/.test(compact)) {
    return `IE${compact}`;
  }
  if (country === 'US') {
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 9) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
    return raw.trim().toUpperCase();
  }
  return compact;
}

export function isValidTaxId(country: CountryCode, raw: string): boolean {
  const value = normalizeTaxId(country, raw);
  switch (country) {
    case 'AT':
      return /^ATU\d{8}$/.test(value);
    case 'DE':
      return /^DE\d{9}$/.test(value);
    case 'CH':
      return /^CHE-?\d{3}\.?\d{3}\.?\d{3}$/.test(value);
    case 'IE':
      return /^IE\d{7}[A-Z]{1,2}$/.test(value);
    case 'US':
      return /^\d{2}-\d{7}$/.test(value);
  }
}

export function normalizeDomainInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(withScheme);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    if (url.username || url.password) return '';
    return url.hostname.toLowerCase().replace(/^www\./, '').replace(/\.+$/, '');
  } catch {
    return '';
  }
}

export function isValidDomainName(value: string): boolean {
  const v = value.trim();
  if (v.length < 4 || v.length > 253) return false;
  return DOMAIN_PATTERN.test(v);
}

// ---------------------------------------------------------------------------
// Upload content sniffing & validation
// ---------------------------------------------------------------------------

function detectHeifBrand(buffer: Buffer): 'image/heic' | 'image/heif' | null {
  if (buffer.length < 12) return null;
  if (buffer.toString('ascii', 4, 8) !== 'ftyp') return null;
  const boxSize = buffer.readUInt32BE(0);
  const boxEnd = Math.min(buffer.length, boxSize >= 16 ? boxSize : 64, 256);
  const brandData = buffer.subarray(8, boxEnd);
  if (brandData.length < 4) return null;
  const brands: string[] = [brandData.toString('ascii', 0, 4)];
  for (let offset = 8; offset + 4 <= brandData.length; offset += 4) {
    brands.push(brandData.toString('ascii', offset, offset + 4));
  }
  const heicBrands = new Set(['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'hevm', 'hevs']);
  if (brands.some((brand) => heicBrands.has(brand))) return 'image/heic';
  if (brands.some((brand) => brand === 'mif1' || brand === 'msf1')) return 'image/heif';
  return null;
}

/**
 * Determines the real image MIME type from raw bytes. Never trusts the declared Content-Type.
 */
export function detectImageMime(buffer: Buffer): OnboardingImageMime | null {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return null;

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';

  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }

  const heif = detectHeifBrand(buffer);
  if (heif) return heif;

  // Text-based SVG sniffing (must not contain NUL bytes and must start with an <svg> root).
  if (!buffer.includes(0)) {
    const head = buffer
      .subarray(0, Math.min(buffer.length, 512))
      .toString('utf8')
      .replace(/^\uFEFF/, '')
      .trimStart();
    if (head.startsWith('<')) {
      const text = buffer.toString('utf8');
      if (SVG_ROOT_PATTERN.test(text)) return 'image/svg+xml';
    }
  }

  return null;
}

export interface ValidatedUploadObject {
  id: string;
  kind: UploadKind;
  size: number;
  type: OnboardingImageMime;
  storagePath: string;
}

export type UploadRequestValidation =
  | { ok: true; upload: ValidatedUploadObject }
  | { ok: false; status: number; error: string; code?: string };

export function validateUploadRequest(input: {
  kind: unknown;
  declaredMime: string;
  body: Buffer;
}): UploadRequestValidation {
  const kind = input.kind;
  if (kind !== 'logo' && kind !== 'photo') {
    return { ok: false, status: 400, error: 'Ungültiger Upload-Typ.' };
  }

  const declared = (input.declaredMime || '').split(';')[0]?.trim().toLowerCase() || '';
  const allowedMimes = kind === 'logo' ? ONBOARDING_LOGO_MIMES : ONBOARDING_PHOTO_MIMES;
  if (!allowedMimes.has(declared)) {
    return {
      ok: false,
      status: 415,
      error:
        kind === 'logo'
          ? 'Nicht unterstütztes Dateiformat. Für das Logo sind JPG, PNG, WebP und SVG möglich.'
          : 'Nicht unterstütztes Dateiformat. Für Fotos sind JPG, PNG, WebP und HEIC möglich.',
    };
  }

  const body = input.body;
  if (!Buffer.isBuffer(body) || body.length === 0) {
    return { ok: false, status: 400, error: 'Die Datei ist leer.' };
  }
  if (body.length > MAX_ONBOARDING_UPLOAD_BYTES) {
    return { ok: false, status: 413, error: 'Die Datei ist zu groß. Maximal 4 MB pro Datei.' };
  }
  if (declared === 'image/svg+xml' && body.length > MAX_ONBOARDING_SVG_BYTES) {
    return {
      ok: false,
      status: 413,
      error: 'Das SVG-Logo ist zu groß. Bitte eine Datei unter 1 MB verwenden.',
    };
  }

  const detected = detectImageMime(body);
  if (!detected) {
    return { ok: false, status: 415, error: 'Der Dateiinhalt ist kein unterstütztes Bild.' };
  }

  const declaredIsHeif = declared === 'image/heic' || declared === 'image/heif';
  const detectedIsHeif = detected === 'image/heic' || detected === 'image/heif';
  if (declaredIsHeif) {
    if (!detectedIsHeif) {
      return { ok: false, status: 415, error: 'Dateiinhalt und Dateityp passen nicht zusammen.' };
    }
  } else if (detected !== declared) {
    return { ok: false, status: 415, error: 'Dateiinhalt und Dateityp passen nicht zusammen.' };
  }

  const mime = declared as OnboardingImageMime;
  if (mime === 'image/svg+xml') {
    if (body.includes(0)) {
      return {
        ok: false,
        status: 415,
        error:
          'Diese SVG-Datei enthält nicht unterstützte Inhalte. Bitte als PNG exportieren und erneut hochladen.',
      };
    }
    const text = body.toString('utf8');
    if (!SVG_ROOT_PATTERN.test(text) || SVG_UNSAFE_PATTERN.test(text)) {
      return {
        ok: false,
        status: 415,
        error:
          'Diese SVG-Datei enthält nicht unterstützte Inhalte. Bitte als PNG exportieren und erneut hochladen.',
      };
    }
  }

  const id = generateUploadId();
  return {
    ok: true,
    upload: {
      id,
      kind,
      size: body.length,
      type: mime,
      storagePath: storagePathForUpload(kind, id, mime),
    },
  };
}

// ---------------------------------------------------------------------------
// Full submission payload validation (strict allowlist, step-independent)
// ---------------------------------------------------------------------------

export type OnboardingPayloadValidation =
  | { ok: true; payload: OnboardingPayload }
  | { ok: false; fieldErrors: Record<string, string> };

export function validateOnboardingPayload(
  raw: Record<string, unknown>
): OnboardingPayloadValidation {
  const errors: Record<string, string> = {};

  const rawString = (key: string): string => {
    const value = raw[key];
    return typeof value === 'string' ? value : '';
  };

  const readLine = (key: string, max: number): string => {
    const input = rawString(key);
    if (input.trim().length > max) {
      errors[key] = 'Die Angabe ist zu lang.';
      return sanitizeLine(input, max);
    }
    return sanitizeLine(input, max);
  };

  const readMultiline = (key: string, max: number): string => {
    const input = rawString(key);
    if (input.trim().length > max) {
      errors[key] = `Der Text ist zu lang (maximal ${max} Zeichen).`;
      return sanitizeMultiline(input, max);
    }
    return sanitizeMultiline(input, max);
  };

  // --- Step 1: Contact ---
  const fullName = readLine('fullName', ONBOARDING_LIMITS.fullName);
  if (!errors.fullName) {
    if (!fullName) errors.fullName = 'Bitte geben Sie Ihren Namen ein.';
    else if (fullName.length < 2) errors.fullName = 'Bitte prüfen Sie Ihren Namen.';
  }

  const role = readLine('role', ONBOARDING_LIMITS.role);

  const email = readLine('email', ONBOARDING_LIMITS.email).toLowerCase();
  if (!errors.email) {
    if (!email) errors.email = 'Bitte geben Sie Ihre E-Mail-Adresse ein.';
    else if (!isValidEmail(email)) {
      errors.email = 'Bitte prüfen Sie Ihre E-Mail-Adresse (z. B. name@firma.at).';
    }
  }

  const phone = readLine('phone', ONBOARDING_LIMITS.phone);
  if (!errors.phone && !isValidPhone(phone)) {
    errors.phone = 'Bitte prüfen Sie Ihre Telefonnummer oder lassen Sie das Feld leer.';
  }

  const company = readLine('company', ONBOARDING_LIMITS.company);
  if (!errors.company) {
    if (!company) errors.company = 'Bitte geben Sie Ihre Firma an.';
    else if (company.length < 2) errors.company = 'Bitte prüfen Sie den Firmennamen.';
  }

  const legalForm = readLine('legalForm', ONBOARDING_LIMITS.legalForm);
  if (!errors.legalForm && !ONBOARDING_LEGAL_FORMS.has(legalForm)) {
    errors.legalForm = 'Bitte wählen Sie eine gültige Rechtsform.';
  }

  // --- Step 2: Address & tax ID ---
  const countryRaw = raw.country;
  let country: CountryCode = 'AT';
  if (typeof countryRaw !== 'string' || !ONBOARDING_COUNTRIES.has(countryRaw)) {
    errors.country = 'Bitte wählen Sie Ihr Land aus.';
  } else {
    country = countryRaw as CountryCode;
  }

  const street = readLine('street', ONBOARDING_LIMITS.street);
  if (!errors.street && !street) errors.street = 'Bitte geben Sie Straße und Hausnummer ein.';

  const postalCode = readLine('postalCode', ONBOARDING_LIMITS.postalCode);
  if (!errors.postalCode) {
    if (!postalCode) errors.postalCode = 'Bitte geben Sie Ihre Postleitzahl ein.';
    else if (!POSTAL_PATTERN.test(postalCode)) {
      errors.postalCode = 'Bitte prüfen Sie Ihre Postleitzahl.';
    }
  }

  const city = readLine('city', ONBOARDING_LIMITS.city);
  if (!errors.city && !city) errors.city = 'Bitte geben Sie Ihren Ort ein.';

  const taxIdNone = raw.taxIdNone === true;
  let taxId = '';
  if (!errors.country) {
    if (!taxIdNone) {
      const rawTax = readLine('taxId', ONBOARDING_LIMITS.taxId).toUpperCase();
      const meta = COUNTRY_TAX_META[country];
      if (!errors.taxId) {
        if (!rawTax) {
          errors.taxId = `Bitte tragen Sie ${meta.label} ein oder markieren Sie „Keine UID / Steuernummer vorhanden“.`;
        } else if (!isValidTaxId(country, rawTax)) {
          errors.taxId = `Bitte prüfen Sie das Format. ${meta.hint}`;
        } else {
          taxId = normalizeTaxId(country, rawTax);
        }
      }
    }
  }

  const billingEmail = readLine('billingEmail', ONBOARDING_LIMITS.billingEmail).toLowerCase();
  if (!errors.billingEmail && billingEmail && !isValidEmail(billingEmail)) {
    errors.billingEmail = 'Bitte prüfen Sie die Rechnungs-E-Mail oder lassen Sie das Feld leer.';
  }

  // --- Step 3: Project & domain ---
  const existingWebsiteRaw = readLine('existingWebsite', ONBOARDING_LIMITS.existingWebsite);
  let existingWebsite = '';
  if (!errors.existingWebsite && existingWebsiteRaw) {
    const normalized = normalizeDomainInput(existingWebsiteRaw);
    if (!normalized || !isValidDomainName(normalized)) {
      errors.existingWebsite = 'Bitte geben Sie eine gültige Adresse an, z. B. meinefirma.at.';
    } else {
      existingWebsite = normalized;
    }
  }

  const desiredDomainRaw = readLine('desiredDomain', ONBOARDING_LIMITS.desiredDomain);
  let desiredDomain = '';
  if (!errors.desiredDomain && desiredDomainRaw) {
    const normalized = normalizeDomainInput(desiredDomainRaw);
    if (!normalized || !isValidDomainName(normalized)) {
      errors.desiredDomain = 'Bitte nur den Domainnamen angeben, z. B. meinefirma.at.';
    } else {
      desiredDomain = normalized;
    }
  }

  const domainStatusRaw = typeof raw.domainStatus === 'string' ? raw.domainStatus.trim() : '';
  let domainStatus: DomainStatus = '';
  if (!ONBOARDING_DOMAIN_STATUSES.has(domainStatusRaw)) {
    errors.domainStatus = 'Bitte wählen Sie eine gültige Option.';
  } else {
    domainStatus = domainStatusRaw as DomainStatus;
  }

  const launchRaw = typeof raw.launchWindow === 'string' ? raw.launchWindow.trim() : '';
  let launchWindow: LaunchWindow = '';
  if (!ONBOARDING_LAUNCH_WINDOWS.has(launchRaw)) {
    errors.launchWindow = 'Bitte wählen Sie eine gültige Option.';
  } else {
    launchWindow = launchRaw as LaunchWindow;
  }

  // --- Step 4: Content ---
  const services = readMultiline('services', ONBOARDING_LIMITS.services);
  const about = readMultiline('about', ONBOARDING_LIMITS.about);
  const openingHours = readMultiline('openingHours', ONBOARDING_LIMITS.openingHours);
  const styleNotes = readMultiline('styleNotes', ONBOARDING_LIMITS.styleNotes);

  // --- Step 5: Contact channels ---
  const channels: ContactChannel[] = [];
  if (raw.channels !== undefined) {
    if (!Array.isArray(raw.channels) || raw.channels.length > 8) {
      errors.channels = 'Ungültige Auswahl der Kontaktwege.';
    } else {
      for (const item of raw.channels) {
        if (typeof item !== 'string' || !ONBOARDING_CHANNELS.has(item)) {
          errors.channels = 'Ungültige Auswahl der Kontaktwege.';
          break;
        }
        if (!channels.includes(item as ContactChannel)) {
          channels.push(item as ContactChannel);
        }
      }
    }
  }

  const websitePhone = readLine('websitePhone', ONBOARDING_LIMITS.websitePhone);
  if (!errors.websitePhone && !isValidPhone(websitePhone)) {
    errors.websitePhone = 'Bitte prüfen Sie die Telefonnummer oder lassen Sie das Feld leer.';
  }

  const whatsapp = readLine('whatsapp', ONBOARDING_LIMITS.whatsapp);
  if (!errors.whatsapp && !isValidPhone(whatsapp)) {
    errors.whatsapp = 'Bitte prüfen Sie die WhatsApp-Nummer oder lassen Sie das Feld leer.';
  }

  const inquiryEmail = readLine('inquiryEmail', ONBOARDING_LIMITS.inquiryEmail).toLowerCase();
  if (!errors.inquiryEmail && inquiryEmail && !isValidEmail(inquiryEmail)) {
    errors.inquiryEmail = 'Bitte prüfen Sie die E-Mail-Adresse oder lassen Sie das Feld leer.';
  }

  const socialLinks = readMultiline('socialLinks', ONBOARDING_LIMITS.socialLinks);

  // --- Step 6: Uploads ---
  const uploads = validateSubmittedUploads(raw.uploads, errors);
  const hasPhotoUpload = uploads.some((item) => item.kind === 'photo');
  const noPhotos = raw.noPhotos === true && !hasPhotoUpload;

  // --- Step 7: Confirmations ---
  const rightsConfirmed = raw.rightsConfirmed === true;
  if (!rightsConfirmed) {
    errors.rightsConfirmed = 'Bitte bestätigen Sie diesen Punkt.';
  }
  const privacyAccepted = raw.privacyAccepted === true;
  if (!privacyAccepted) {
    errors.privacyAccepted = 'Bitte bestätigen Sie die Datenschutzhinweise.';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, fieldErrors: errors };
  }

  return {
    ok: true,
    payload: {
      fullName,
      role,
      email,
      phone,
      company,
      legalForm,
      country,
      street,
      postalCode,
      city,
      taxId,
      taxIdNone,
      billingEmail,
      existingWebsite,
      desiredDomain,
      domainStatus,
      launchWindow,
      services,
      about,
      openingHours,
      styleNotes,
      channels,
      websitePhone,
      whatsapp,
      inquiryEmail,
      socialLinks,
      uploads,
      noPhotos,
      rightsConfirmed,
      privacyAccepted,
    },
  };
}

function validateSubmittedUploads(
  rawUploads: unknown,
  errors: Record<string, string>
): SubmittedUpload[] {
  if (rawUploads === undefined || rawUploads === null) return [];
  if (!Array.isArray(rawUploads)) {
    errors.uploads = 'Ungültige Dateiliste.';
    return [];
  }
  if (rawUploads.length > MAX_ONBOARDING_UPLOADS) {
    errors.uploads = `Maximal ${MAX_ONBOARDING_UPLOADS} Dateien insgesamt.`;
    return [];
  }

  const uploads: SubmittedUpload[] = [];
  const seenIds = new Set<string>();
  let logoCount = 0;
  let photoCount = 0;

  for (const item of rawUploads) {
    if (
      !isPlainObject(item) ||
      findUnexpectedOrForbiddenKeys(item, ALLOWED_ONBOARDING_UPLOAD_ITEM_KEYS).length > 0
    ) {
      errors.uploads = 'Ungültige Dateiangabe.';
      return [];
    }

    const id = typeof item.id === 'string' ? item.id : '';
    const kind = item.kind === 'logo' || item.kind === 'photo' ? item.kind : null;
    const type = typeof item.type === 'string' ? item.type.trim().toLowerCase() : '';
    const size =
      typeof item.size === 'number' && Number.isFinite(item.size) ? Math.round(item.size) : NaN;

    if (
      !UPLOAD_ID_PATTERN.test(id) ||
      !kind ||
      !ONBOARDING_ALL_UPLOAD_MIMES.has(type) ||
      !Number.isInteger(size) ||
      size <= 0 ||
      size > MAX_ONBOARDING_UPLOAD_BYTES
    ) {
      errors.uploads = 'Ungültige Dateiangabe.';
      return [];
    }

    const allowedForKind = kind === 'logo' ? ONBOARDING_LOGO_MIMES : ONBOARDING_PHOTO_MIMES;
    if (!allowedForKind.has(type)) {
      errors.uploads = 'Ungültiges Dateiformat.';
      return [];
    }
    if (type === 'image/svg+xml' && size > MAX_ONBOARDING_SVG_BYTES) {
      errors.uploads = 'Das SVG-Logo ist zu groß.';
      return [];
    }
    if (seenIds.has(id)) {
      errors.uploads = 'Doppelte Datei in der Liste.';
      return [];
    }
    seenIds.add(id);

    if (kind === 'logo') logoCount += 1;
    else photoCount += 1;

    const mime = type as OnboardingImageMime;
    const name =
      sanitizeLine(item.name, 160) || `datei.${ONBOARDING_MIME_TO_EXT[mime]}`;
    uploads.push({
      id,
      kind,
      name,
      size,
      type: mime,
      storagePath: storagePathForUpload(kind, id, mime),
    });
  }

  if (logoCount > MAX_ONBOARDING_LOGOS) {
    errors.uploads = `Maximal ${MAX_ONBOARDING_LOGOS} Logo-Dateien.`;
    return [];
  }
  if (photoCount > MAX_ONBOARDING_PHOTOS) {
    errors.uploads = `Maximal ${MAX_ONBOARDING_PHOTOS} Fotos.`;
    return [];
  }

  return uploads;
}
