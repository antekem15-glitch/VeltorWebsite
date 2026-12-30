import {
  COUNTRY_OPTIONS,
  MAX_SVG_BYTES,
  MAX_UPLOAD_BYTES,
  ONBOARDING_STEP_COUNT,
  TARGET_UPLOAD_BYTES,
  createEmptyForm,
  normalizeDomainInput,
  normalizeTaxId,
  type ContactChannel,
  type OnboardingForm,
  type OnboardingSuccessResult,
  type UploadKind,
  type UploadedFile,
} from './types';

const DRAFT_STORAGE_KEY = 'veltor_onboarding_draft_v1';
const LAST_RESULT_STORAGE_KEY = 'veltor_onboarding_result_v1';
const DRAFT_VERSION = 1;

const ALLOWED_COUNTRIES = new Set<string>(COUNTRY_OPTIONS.map((option) => option.code));
const ALLOWED_DOMAIN_STATUS = new Set(['owned', 'provider', 'none', 'unsure']);
const ALLOWED_LAUNCH = new Set(['asap', '2_4_weeks', 'flexible', 'unsure']);
const ALLOWED_CHANNELS = new Set<string>(['phone', 'whatsapp', 'email', 'contact_form']);
const ALLOWED_UPLOAD_TYPES = new Set<string>([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'image/heic',
  'image/heif',
]);
const UPLOAD_ID_PATTERN = /^upl_[a-f0-9]{24}$/;

export interface SavedDraft {
  step: number;
  visitedMax: number;
  form: OnboardingForm;
}

export function stripPreviews(form: OnboardingForm): OnboardingForm {
  return {
    ...form,
    uploads: form.uploads.map(({ id, kind, name, size, type }) => ({
      id,
      kind,
      name,
      size,
      type,
    })),
  };
}

export function saveDraft(draft: SavedDraft): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({
        v: DRAFT_VERSION,
        savedAt: Date.now(),
        step: draft.step,
        visitedMax: draft.visitedMax,
        form: stripPreviews(draft.form),
      })
    );
    return true;
  } catch {
    return false;
  }
}

export function clearDraft(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage restriction
  }
}

function pickString(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.slice(0, maxLength) : '';
}

function pickBoolean(value: unknown): boolean {
  return value === true;
}

function readDraftForm(raw: unknown): OnboardingForm {
  const base = createEmptyForm();
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return base;
  const source = raw as Record<string, unknown>;

  const country =
    typeof source.country === 'string' && ALLOWED_COUNTRIES.has(source.country)
      ? (source.country as OnboardingForm['country'])
      : '';
  const domainStatus =
    typeof source.domainStatus === 'string' && ALLOWED_DOMAIN_STATUS.has(source.domainStatus)
      ? (source.domainStatus as OnboardingForm['domainStatus'])
      : '';
  const launchWindow =
    typeof source.launchWindow === 'string' && ALLOWED_LAUNCH.has(source.launchWindow)
      ? (source.launchWindow as OnboardingForm['launchWindow'])
      : '';
  const channels = Array.isArray(source.channels)
    ? Array.from(
        new Set(
          source.channels.filter(
            (value): value is ContactChannel =>
              typeof value === 'string' && ALLOWED_CHANNELS.has(value)
          )
        )
      )
    : [];
  const uploads: UploadedFile[] = Array.isArray(source.uploads)
    ? source.uploads
        .filter((item): item is Record<string, unknown> => {
          if (typeof item !== 'object' || item === null || Array.isArray(item)) return false;
          const record = item as Record<string, unknown>;
          return (
            typeof record.id === 'string' &&
            UPLOAD_ID_PATTERN.test(record.id) &&
            (record.kind === 'logo' || record.kind === 'photo') &&
            typeof record.name === 'string' &&
            typeof record.size === 'number' &&
            Number.isFinite(record.size) &&
            record.size > 0 &&
            record.size <= MAX_UPLOAD_BYTES &&
            typeof record.type === 'string' &&
            ALLOWED_UPLOAD_TYPES.has(record.type)
          );
        })
        .slice(0, 12)
        .map((item) => ({
          id: item.id as string,
          kind: item.kind as UploadKind,
          name: pickString(item.name, 160),
          size: item.size as number,
          type: item.type as string,
        }))
    : [];

  return {
    fullName: pickString(source.fullName, 120),
    role: pickString(source.role, 100),
    email: pickString(source.email, 160),
    phone: pickString(source.phone, 40),
    company: pickString(source.company, 140),
    legalForm: pickString(source.legalForm, 100),
    country,
    street: pickString(source.street, 160),
    postalCode: pickString(source.postalCode, 16),
    city: pickString(source.city, 100),
    taxId: pickString(source.taxId, 40),
    taxIdNone: pickBoolean(source.taxIdNone),
    billingEmail: pickString(source.billingEmail, 160),
    existingWebsite: pickString(source.existingWebsite, 250),
    desiredDomain: pickString(source.desiredDomain, 120),
    domainStatus,
    launchWindow,
    services: pickString(source.services, 2500),
    about: pickString(source.about, 2500),
    openingHours: pickString(source.openingHours, 1000),
    styleNotes: pickString(source.styleNotes, 1500),
    channels,
    websitePhone: pickString(source.websitePhone, 40),
    whatsapp: pickString(source.whatsapp, 40),
    inquiryEmail: pickString(source.inquiryEmail, 160),
    socialLinks: pickString(source.socialLinks, 800),
    uploads,
    noPhotos: pickBoolean(source.noPhotos),
    rightsConfirmed: pickBoolean(source.rightsConfirmed),
    privacyAccepted: pickBoolean(source.privacyAccepted),
  };
}

export function readDraft(): SavedDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return null;
    const record = parsed as Record<string, unknown>;
    const rawStep = typeof record.step === 'number' ? Math.trunc(record.step) : 1;
    const step = Math.min(Math.max(rawStep || 1, 1), ONBOARDING_STEP_COUNT);
    const rawVisited = typeof record.visitedMax === 'number' ? Math.trunc(record.visitedMax) : step;
    const visitedMax = Math.min(Math.max(rawVisited || step, step), ONBOARDING_STEP_COUNT);
    const form = readDraftForm(record.form);
    const hasAnyData = Object.entries(form).some(([key, value]) => {
      if (key === 'uploads') return form.uploads.length > 0;
      if (key === 'channels') return form.channels.length > 0;
      if (typeof value === 'boolean') return value;
      return typeof value === 'string' && value.trim().length > 0;
    });
    if (!hasAnyData) return null;
    return { step, visitedMax, form };
  } catch {
    return null;
  }
}

export function saveLastResult(result: OnboardingSuccessResult): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(LAST_RESULT_STORAGE_KEY, JSON.stringify(result));
  } catch {
    // Ignore storage restriction
  }
}

export function readLastResult(): OnboardingSuccessResult | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(LAST_RESULT_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return null;
    const record = parsed as Record<string, unknown>;
    if (typeof record.referenceId !== 'string' || !/^ONB-[A-Z0-9-]{6,40}$/.test(record.referenceId)) {
      return null;
    }
    return {
      referenceId: record.referenceId,
      confirmationEmailSent: record.confirmationEmailSent === true,
      firstName: typeof record.firstName === 'string' ? record.firstName.slice(0, 80) : '',
      completedAt: typeof record.completedAt === 'string' ? record.completedAt : '',
    };
  } catch {
    return null;
  }
}

export function clearLastResult(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(LAST_RESULT_STORAGE_KEY);
  } catch {
    // Ignore storage restriction
  }
}

export function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `onb_${crypto.randomUUID().replace(/-/g, '')}`;
  }
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return `onb_${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`;
  }
  return `onb_${Date.now()}_${Math.random().toString(36).slice(2, 14)}`;
}

const EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  heic: 'image/heic',
  heif: 'image/heif',
};

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/heic': 'heic',
  'image/heif': 'heif',
};

export function getFileExtension(name: string): string {
  const idx = name.lastIndexOf('.');
  if (idx <= 0 || idx === name.length - 1) return '';
  return name.slice(idx + 1).toLowerCase();
}

export function resolveUploadMime(file: File): string | null {
  const byExtension = EXT_TO_MIME[getFileExtension(file.name)] ?? '';
  if (byExtension) return byExtension;
  const declared = (file.type || '').toLowerCase();
  return declared in MIME_TO_EXT ? declared : null;
}

export function isMimeAllowedForKind(mime: string, kind: UploadKind): boolean {
  if (mime === 'image/svg+xml') return kind === 'logo';
  return mime in MIME_TO_EXT;
}

const SVG_UNSAFE_PATTERN =
  /<script\b|<foreignObject\b|<iframe\b|<embed\b|<object\b|<link\b|<!entity\b|\son[a-z]+\s*=|javascript:|data:text\/html|xlink:href\s*=\s*["']https?:|href\s*=\s*["']https?:|url\(\s*['"]?\s*(?:https?:|\/\/|data:text\/html)|(?:href|xlink:href)\s*=\s*["']\s*\/\//i;

function replaceExtension(name: string, ext: string): string {
  const cleaned = name.replace(/[\\/]/g, '_').replace(/[\u0000-\u001F\u007F]/g, '').trim() || 'bild';
  const base = cleaned.replace(/\.[^.]+$/, '').slice(0, 100) || 'bild';
  return `${base}.${ext}`;
}

async function loadDecodedImage(
  file: Blob
): Promise<{ image: ImageBitmap | HTMLImageElement; width: number; height: number; cleanup: () => void }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return {
        image: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fall through to <img> decoding (e.g. for SVG or browser quirks)
    }
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = objectUrl;
    await img.decode();
    if (!img.naturalWidth || !img.naturalHeight) {
      throw new Error('image_decode_failed');
    }
    return {
      image: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

function encodeCanvas(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('encode_failed'));
      },
      mime,
      quality
    );
  });
}

function drawToCanvas(
  image: ImageBitmap | HTMLImageElement,
  width: number,
  height: number,
  mime: string
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas_unavailable');
  if (mime === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, width, height);
  return canvas;
}

export interface PreparedUpload {
  blob: Blob;
  name: string;
  mime: string;
}

export async function prepareUploadFile(file: File, kind: UploadKind): Promise<PreparedUpload> {
  const mime = resolveUploadMime(file);
  if (!mime || !isMimeAllowedForKind(mime, kind)) {
    throw new Error(
      kind === 'logo'
        ? 'Dateiformat nicht unterstützt. Für das Logo sind JPG, PNG, WebP und SVG möglich.'
        : 'Dateiformat nicht unterstützt. Für Fotos sind JPG, PNG, WebP und HEIC möglich.'
    );
  }

  if (mime === 'image/svg+xml') {
    if (file.size > MAX_SVG_BYTES) {
      throw new Error('Das SVG-Logo ist zu groß. Bitte eine Datei unter 1 MB verwenden.');
    }
    const text = await file.text().catch(() => '');
    if (!/<svg[\s>]/i.test(text) || SVG_UNSAFE_PATTERN.test(text)) {
      throw new Error(
        'Diese SVG-Datei enthält nicht unterstützte Inhalte. Bitte als PNG exportieren und erneut hochladen.'
      );
    }
    return { blob: file, name: replaceExtension(file.name, 'svg'), mime };
  }

  const isHeic = mime === 'image/heic' || mime === 'image/heif';
  let decoded: Awaited<ReturnType<typeof loadDecodedImage>>;
  try {
    decoded = await loadDecodedImage(file);
  } catch {
    if (isHeic && file.size <= TARGET_UPLOAD_BYTES) {
      return {
        blob: file,
        name: replaceExtension(file.name, MIME_TO_EXT[mime]),
        mime,
      };
    }
    if (isHeic) {
      throw new Error(
        'Das HEIC-Foto ist zu groß für den direkten Upload. Bitte in den iPhone-Einstellungen unter Kamera das Format „Maximale Kompatibilität“ wählen oder das Foto als JPG exportieren.'
      );
    }
    throw new Error('Das Bild konnte nicht gelesen werden. Bitte eine andere Datei wählen.');
  }

  try {
    const { image, width, height } = decoded;
    let outMime =
      kind === 'logo' && (mime === 'image/png' || mime === 'image/webp') ? mime : 'image/jpeg';
    if (kind === 'photo') outMime = 'image/jpeg';

    let maxDimension = kind === 'logo' ? 1400 : 2000;
    let best: { blob: Blob; mime: string } | null = null;

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const scale = Math.min(1, maxDimension / Math.max(width, height));
      const targetW = Math.max(1, Math.round(width * scale));
      const targetH = Math.max(1, Math.round(height * scale));
      const canvas = drawToCanvas(image, targetW, targetH, outMime);

      const quality = attempt === 0 ? 0.86 : attempt === 1 ? 0.78 : 0.68;
      let blob: Blob;
      let usedMime = outMime;
      try {
        blob = await encodeCanvas(canvas, outMime, outMime === 'image/png' ? undefined : quality);
      } catch {
        if (outMime === 'image/webp') {
          outMime = 'image/jpeg';
          usedMime = outMime;
          blob = await encodeCanvas(drawToCanvas(image, targetW, targetH, outMime), outMime, quality);
        } else {
          throw new Error('encode_failed');
        }
      }

      if (blob.size > TARGET_UPLOAD_BYTES && usedMime === 'image/png') {
        // Keep transparency by switching a too-large PNG logo to lossy WebP.
        outMime = 'image/webp';
        const webpCanvas = drawToCanvas(image, targetW, targetH, outMime);
        try {
          const webpBlob = await encodeCanvas(webpCanvas, 'image/webp', 0.9);
          if (webpBlob.size < blob.size) {
            blob = webpBlob;
            usedMime = 'image/webp';
          }
        } catch {
          // Keep PNG fallback; dimension reduction follows if still too large.
        }
      }

      if (!best || blob.size < best.blob.size) {
        best = { blob, mime: usedMime };
      }
      if (blob.size <= TARGET_UPLOAD_BYTES) {
        best = { blob, mime: usedMime };
        break;
      }
      maxDimension = Math.round(maxDimension * 0.78);
    }

    if (!best || best.blob.size > TARGET_UPLOAD_BYTES) {
      throw new Error(
        'Das Bild konnte nicht ausreichend verkleinert werden. Bitte ein anderes Bild wählen.'
      );
    }

    if (best.blob.size > MAX_UPLOAD_BYTES) {
      throw new Error('Die Datei ist zu groß. Bitte ein anderes Bild wählen.');
    }

    return {
      blob: best.blob,
      name: replaceExtension(file.name, MIME_TO_EXT[best.mime]),
      mime: best.mime,
    };
  } finally {
    decoded.cleanup();
  }
}

interface UploadApiResponse {
  ok?: boolean;
  error?: string;
  upload?: { id?: string; kind?: string; size?: number; type?: string };
}

export async function uploadPreparedFile(
  prepared: PreparedUpload,
  kind: UploadKind
): Promise<{ id: string; kind: UploadKind; size: number; type: string }> {
  let response: Response;
  try {
    response = await fetch(`/api/onboarding-upload?kind=${encodeURIComponent(kind)}`, {
      method: 'POST',
      headers: { 'Content-Type': prepared.mime },
      body: prepared.blob,
      credentials: 'same-origin',
    });
  } catch {
    throw new Error(
      'Die Verbindung wurde unterbrochen. Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.'
    );
  }

  const payload = (await response.json().catch(() => null)) as UploadApiResponse | null;
  if (!response.ok || !payload?.ok || !payload.upload?.id) {
    if (response.status === 413) {
      throw new Error('Die Datei ist zu groß für den Upload. Bitte ein kleineres Bild wählen.');
    }
    if (response.status === 429) {
      throw new Error('Zu viele Uploads in kurzer Zeit. Bitte warten Sie einen Moment.');
    }
    throw new Error(payload?.error || `Upload fehlgeschlagen (HTTP ${response.status}).`);
  }
  if (!UPLOAD_ID_PATTERN.test(payload.upload.id)) {
    throw new Error('Ungültige Serverantwort beim Upload. Bitte erneut versuchen.');
  }
  const mime = typeof payload.upload.type === 'string' ? payload.upload.type : prepared.mime;
  return {
    id: payload.upload.id,
    kind,
    size: typeof payload.upload.size === 'number' ? payload.upload.size : prepared.blob.size,
    type: mime,
  };
}

export class OnboardingSubmitError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'OnboardingSubmitError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

interface SubmitApiResponse {
  ok?: boolean;
  error?: string;
  referenceId?: string;
  confirmationEmailSent?: boolean;
  fieldErrors?: Record<string, string>;
}

function buildSubmitPayload(form: OnboardingForm, honeypot: string) {
  const country = form.country;
  return {
    fullName: form.fullName.trim(),
    role: form.role.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    company: form.company.trim(),
    legalForm: form.legalForm.trim(),
    country,
    street: form.street.trim(),
    postalCode: form.postalCode.trim(),
    city: form.city.trim(),
    taxId: country && !form.taxIdNone ? normalizeTaxId(country, form.taxId) : '',
    taxIdNone: form.taxIdNone,
    billingEmail: form.billingEmail.trim(),
    existingWebsite: form.existingWebsite.trim(),
    desiredDomain: normalizeDomainInput(form.desiredDomain),
    domainStatus: form.domainStatus,
    launchWindow: form.launchWindow,
    services: form.services.trim(),
    about: form.about.trim(),
    openingHours: form.openingHours.trim(),
    styleNotes: form.styleNotes.trim(),
    channels: form.channels,
    websitePhone: form.websitePhone.trim(),
    whatsapp: form.whatsapp.trim(),
    inquiryEmail: form.inquiryEmail.trim(),
    socialLinks: form.socialLinks.trim(),
    uploads: form.uploads.map(({ id, kind, name, size, type }) => ({ id, kind, name, size, type })),
    noPhotos: form.noPhotos,
    rightsConfirmed: form.rightsConfirmed,
    privacyAccepted: form.privacyAccepted,
    website_url: honeypot,
  };
}

export async function submitOnboarding(
  form: OnboardingForm,
  options: { idempotencyKey: string; honeypot?: string }
): Promise<{ referenceId: string; confirmationEmailSent: boolean }> {
  let response: Response;
  try {
    response = await fetch('/api/onboarding-submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': options.idempotencyKey,
      },
      body: JSON.stringify(buildSubmitPayload(form, options.honeypot ?? '')),
      credentials: 'same-origin',
    });
  } catch {
    throw new OnboardingSubmitError(
      'Die Verbindung konnte nicht hergestellt werden. Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.',
      0
    );
  }

  const payload = (await response.json().catch(() => null)) as SubmitApiResponse | null;
  if (!response.ok || !payload?.ok || typeof payload.referenceId !== 'string') {
    const message =
      payload?.error ||
      (response.status === 429
        ? 'Zu viele Sendeversuche. Bitte warten Sie einen Moment.'
        : 'Das Onboarding konnte nicht übermittelt werden. Bitte versuchen Sie es erneut oder schreiben Sie an info@veltorweb.com.');
    throw new OnboardingSubmitError(message, response.status, payload?.fieldErrors ?? {});
  }
  return {
    referenceId: payload.referenceId,
    confirmationEmailSent: payload.confirmationEmailSent === true,
  };
}
