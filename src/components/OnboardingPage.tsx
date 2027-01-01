import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type MouseEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileImage,
  FileText,
  Film,
  Link2,
  Lock,
  Mail,
  RotateCcw,
  Shield,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  Zap,
} from 'lucide-react';
import { ONBOARDING_CLIENTS, type OnboardingClientPreset } from '../data/onboardingClients';
import {
  CHAMBERS_BY_MARKET,
  COMMON_CERT_CHIPS_DE,
  COMMON_CERT_CHIPS_EN,
  COMMON_TOOLS_CHIPS,
  COUNTRY_OPTIONS,
  DAY_RANGE_OPTIONS_DE,
  DAY_RANGE_OPTIONS_EN,
  HOSTING_PROVIDER_OPTIONS,
  INDUSTRY_AND_PURPOSE_PRESETS,
  LEGAL_FORMS_BY_MARKET,
  OPENING_HOURS_OPTIONS_DE,
  OPENING_HOURS_OPTIONS_EN,
  POSTAL_CITY_DIRECTORY,
  PROFESSION_LAW_OPTIONS,
  REGISTER_COURTS_BY_MARKET,
  RESPONSE_SLA_OPTIONS_DE,
  RESPONSE_SLA_OPTIONS_EN,
  SPECIAL_DATA_OPTIONS_DE,
  SPECIAL_DATA_OPTIONS_EN,
  WEBSITE_LANGUAGE_OPTIONS,
  canAppendOpeningHoursSlot,
  findCityTypoSuggestion,
  findPostalMatchInMarket,
  getAvailableEndTimes,
  getAvailableStartTimes,
  parseOpeningHoursSlots,
  resolveDirectoryMarket,
  sanitizeCityInput,
  sanitizePostalInput,
  validateCityName,
  validatePostalCode,
  type PostalCityEntry,
  type SelectOption,
} from '../data/onboardingOptions';
import { OPERATOR } from '../i18n/shared';
import {
  generateOnboardingSummaryPdf,
  type OnboardingPdfSection,
} from '../utils/onboardingPdf';
import OnboardingCombobox from './OnboardingCombobox';
import SkipLink from './SkipLink';

interface OnboardingPageProps {
  slug: string;
}

type Lang = 'de' | 'en';
type Market = 'at' | 'de' | 'ch' | 'uk' | 'ie' | 'us';
type AssetCategory = 'logo' | 'team' | 'before_after' | 'location' | 'video';

interface UploadedAssetItem {
  category: AssetCategory;
  bucket: string;
  objectPath: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}

interface UploadingItem {
  localId: string;
  category: AssetCategory;
  fileName: string;
  progress: number;
  error?: string;
}

interface OnboardingFormState {
  primaryMarket: Market;
  targetMarkets: Market[];
  websiteLanguages: string;
  b2cOrB2b: 'b2b' | 'b2c' | 'mixed';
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
  dpoAppointed: 'no' | 'yes' | 'unknown';
  dpoContact: string;
  euOrUkRepresentative: string;
  hostingProvider: string;
  existingTools: string;
  outreachPlanned: 'no' | 'yes' | 'unknown';
  specialDataCategories: string;
  industry: string;
  serviceRegion: string;
  foundedYear: string;
  verifiedProjectCount: string;
  mainOffer: string;
  targetAudience: string;
  coreServices: string;
  uspDifferentiator: string;
  responseSla: string;
  pricingOrGuarantee: string;
  openingHours: string;
  emergencyPhone: string;
  bookingUrl: string;
  domainAndDnsAccess: string;
  googleBusinessProfileUrl: string;
  targetKeywordsAndCompetitors: string;
  socialLinks: string;
  brandColorsOrStyle: string;
  existingReviewsSource: string;
  certificationsAndBadges: string;
  frequentObjectionsFaq: string;
  teamMembersText: string;
  caseStudiesText: string;
  testimonialsText: string;
  extraNotes: string;
  externalMediaUrl: string;
  noMediaYet: boolean;
  mediaRightsConfirmed: boolean;
}

interface SubmissionSuccess {
  referenceId: string;
  assetCount: number;
  clientEmailSent?: boolean;
  companyFacts: Record<string, unknown>;
  websiteBrief: Record<string, unknown>;
}

interface StoredSubmissionMeta {
  referenceId: string;
  assetCount: number;
  savedAt: number;
}

const DRAFT_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;
const ONBOARDING_REF_PATTERN = /^OB-\d{4}-[A-F0-9]{8}$/;

interface StoredDraftEnvelope {
  savedAt?: number;
  form?: Partial<OnboardingFormState>;
  assets?: UploadedAssetItem[];
}

type Step1FieldKey = 'companyName' | 'email' | 'street' | 'postalCode' | 'city';

const BROWSER_PREVIEWABLE_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

function readLocalOrSessionStorage(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const fromLocal = window.localStorage.getItem(key);
    if (fromLocal !== null) return fromLocal;
    const fromSession = window.sessionStorage.getItem(key);
    if (fromSession !== null) {
      window.localStorage.setItem(key, fromSession);
      window.sessionStorage.removeItem(key);
      return fromSession;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

const MARKETS: readonly { id: Market; labelDe: string; labelEn: string; countryDe: string; countryEn: string }[] = [
  { id: 'at', labelDe: 'Österreich (AT)', labelEn: 'Austria (AT)', countryDe: 'Österreich', countryEn: 'Austria' },
  { id: 'de', labelDe: 'Deutschland (DE)', labelEn: 'Germany (DE)', countryDe: 'Deutschland', countryEn: 'Germany' },
  { id: 'ch', labelDe: 'Schweiz (CH)', labelEn: 'Switzerland (CH)', countryDe: 'Schweiz', countryEn: 'Switzerland' },
  { id: 'ie', labelDe: 'Irland (IE)', labelEn: 'Ireland (IE)', countryDe: 'Irland', countryEn: 'Ireland' },
  { id: 'uk', labelDe: 'Vereinigtes Königreich (UK)', labelEn: 'United Kingdom (UK)', countryDe: 'Vereinigtes Königreich', countryEn: 'United Kingdom' },
  { id: 'us', labelDe: 'USA (US)', labelEn: 'United States (US)', countryDe: 'USA', countryEn: 'United States' },
];

const MARKET_TAX_LABELS: Record<
  Market,
  {
    uidDe: string;
    uidEn: string;
    uidPlaceholder: string;
    regNumDe: string;
    regNumEn: string;
    regNumPlaceholder: string;
    regCourtDe: string;
    regCourtEn: string;
    regCourtPlaceholder: string;
    chamberDe: string;
    chamberEn: string;
  }
> = {
  at: {
    uidDe: 'UID-Nummer (ATU...) oder Kleinunternehmer',
    uidEn: 'Austrian VAT / UID Number (ATU...)',
    uidPlaceholder: 'ATU12345678 oder Kleinunternehmer (§ 6 Abs. 1 Z 27 UStG)',
    regNumDe: 'Firmenbuchnummer (falls eingetragen)',
    regNumEn: 'Commercial Register No. (FN, if registered)',
    regNumPlaceholder: 'z. B. FN 123456 a',
    regCourtDe: 'Firmenbuchgericht',
    regCourtEn: 'Register Court',
    regCourtPlaceholder: 'z. B. Handelsgericht Wien',
    chamberDe: 'WKO-Fachgruppe / Gewerbebehörde',
    chamberEn: 'WKO Chamber / Trade Authority',
  },
  de: {
    uidDe: 'USt-IdNr. (DE...)',
    uidEn: 'German VAT ID (DE...)',
    uidPlaceholder: 'DE123456789',
    regNumDe: 'Handelsregisternummer (HRB / HRA)',
    regNumEn: 'Commercial Register No. (HRB / HRA)',
    regNumPlaceholder: 'z. B. HRB 12345',
    regCourtDe: 'Registergericht (Amtsgericht)',
    regCourtEn: 'Register Court',
    regCourtPlaceholder: 'z. B. Amtsgericht München',
    chamberDe: 'Kammer / Aufsichtsbehörde (z. B. IHK / HWK / Ärztekammer)',
    chamberEn: 'Chamber / Supervisory Authority',
  },
  ch: {
    uidDe: 'Schweizer UID / MwSt-Nr. (CHE-...)',
    uidEn: 'Swiss UID / VAT No. (CHE-...)',
    uidPlaceholder: 'CHE-123.456.789 MWST',
    regNumDe: 'Handelsregisternummer (falls eingetragen)',
    regNumEn: 'Commercial Register Number (if registered)',
    regNumPlaceholder: 'CHE-123.456.789',
    regCourtDe: 'Handelsregisteramt / Kanton',
    regCourtEn: 'Commercial Register Office / Canton',
    regCourtPlaceholder: 'z. B. Handelsregisteramt des Kantons Zürich',
    chamberDe: 'Kammer / Aufsichtsbehörde (falls reguliert)',
    chamberEn: 'Chamber / Supervisory Authority (if regulated)',
  },
  uk: {
    uidDe: 'UK VAT-Nummer (falls registriert)',
    uidEn: 'UK VAT Number (if registered)',
    uidPlaceholder: 'GB123456789',
    regNumDe: 'Companies House Number',
    regNumEn: 'Companies House Company Number',
    regNumPlaceholder: 'e.g. 12345678',
    regCourtDe: 'Place of Registration',
    regCourtEn: 'Place of Registration',
    regCourtPlaceholder: 'England and Wales / Scotland',
    chamberDe: 'Regulator / Professional Body (if applicable)',
    chamberEn: 'Regulator / Professional Body (if applicable)',
  },
  ie: {
    uidDe: 'Irische VAT-Nummer (IE...)',
    uidEn: 'Irish VAT Number (IE...)',
    uidPlaceholder: 'IE1234567AB',
    regNumDe: 'CRO Company Number (bei Gesellschaften)',
    regNumEn: 'CRO Company Number (for companies)',
    regNumPlaceholder: 'e.g. 654321',
    regCourtDe: 'Place of Registration',
    regCourtEn: 'Place of Registration',
    regCourtPlaceholder: 'Dublin, Ireland',
    chamberDe: 'Professional Body / Supervisory Authority (if applicable)',
    chamberEn: 'Professional Body / Supervisory Authority (if applicable)',
  },
  us: {
    uidDe: 'EIN / State Registration (optional)',
    uidEn: 'EIN / State Business Registration (optional)',
    uidPlaceholder: 'Optional / for internal billing only',
    regNumDe: 'State Entity / Contractor License No.',
    regNumEn: 'State Entity / Contractor License No.',
    regNumPlaceholder: 'e.g. CSLB #123456',
    regCourtDe: 'State of Formation',
    regCourtEn: 'State of Formation',
    regCourtPlaceholder: 'e.g. Delaware / Texas / California',
    chamberDe: 'Licensing Board / Regulatory Body',
    chamberEn: 'Licensing Board / Regulatory Body',
  },
};

const CLIENT_EXT_TO_MIME: Record<string, string> = {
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

function resolveClientFileMime(file: File): string {
  const raw = (file.type || '').trim().toLowerCase();
  if (raw && raw !== 'application/octet-stream') return raw;
  const lower = file.name.trim().toLowerCase();
  const dot = lower.lastIndexOf('.');
  if (dot >= 0 && CLIENT_EXT_TO_MIME[lower.slice(dot)]) {
    return CLIENT_EXT_TO_MIME[lower.slice(dot)];
  }
  return raw;
}

const UPLOAD_ZONES: readonly {
  category: AssetCategory;
  accept: string;
  allowedMimes: readonly string[];
  formatsLabelDe: string;
  formatsLabelEn: string;
  maxMb: number;
  isVideo?: boolean;
  titleDe: string;
  titleEn: string;
  descDe: string;
  descEn: string;
}[] = [
  {
    category: 'logo',
    accept: 'image/png,image/jpeg,image/webp,image/avif,image/heic,image/heif,application/pdf,.png,.jpg,.jpeg,.webp,.avif,.heic,.heif,.pdf',
    allowedMimes: ['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/heic', 'image/heif', 'application/pdf'],
    formatsLabelDe: 'Erlaubt: PNG, JPG, WebP, AVIF, HEIC, PDF · max. 25 MB',
    formatsLabelEn: 'Allowed: PNG, JPG, WebP, AVIF, HEIC, PDF · max 25 MB',
    maxMb: 25,
    titleDe: '1. Logo & Brand-Dateien',
    titleEn: '1. Logo & Brand Assets',
    descDe: 'Hochauflösendes Logo (PNG transparent, WebP oder PDF) & Brand-Guide.',
    descEn: 'High-res logo (transparent PNG, WebP, or PDF) & brand guide.',
  },
  {
    category: 'team',
    accept: 'image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.avif,.heic,.heif',
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/heic', 'image/heif'],
    formatsLabelDe: 'Erlaubt: JPG, PNG, WebP, AVIF, HEIC · max. 25 MB',
    formatsLabelEn: 'Allowed: JPG, PNG, WebP, AVIF, HEIC · max 25 MB',
    maxMb: 25,
    titleDe: '2. Team- & Ansprechpartner-Fotos',
    titleEn: '2. Team & Contact Portraits',
    descDe: 'Echte Porträts von Geschäftsführung, Fachärzten, Partnern oder Meisterteam (keine Stock-Fotos).',
    descEn: 'Authentic portraits of founders, clinicians, partners, or in-house team (no stock photos).',
  },
  {
    category: 'before_after',
    accept: 'image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.avif,.heic,.heif',
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/heic', 'image/heif'],
    formatsLabelDe: 'Erlaubt: JPG, PNG, WebP, AVIF, HEIC · max. 25 MB',
    formatsLabelEn: 'Allowed: JPG, PNG, WebP, AVIF, HEIC · max 25 MB',
    maxMb: 25,
    titleDe: '3. Vorher-/Nachher- & Referenzprojekte',
    titleEn: '3. Before/After & Project Photos',
    descDe: 'Echte abgeschlossene Projekte, Baustellen, Anlagen oder Ergebnisse.',
    descEn: 'Real completed projects, installations, or before/after photos.',
  },
  {
    category: 'location',
    accept: 'image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.avif,.heic,.heif',
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/heic', 'image/heif'],
    formatsLabelDe: 'Erlaubt: JPG, PNG, WebP, AVIF, HEIC · max. 25 MB',
    formatsLabelEn: 'Allowed: JPG, PNG, WebP, AVIF, HEIC · max 25 MB',
    maxMb: 25,
    titleDe: '4. Standort, Praxis, Büro & Fuhrpark',
    titleEn: '4. Clinic, Office, Location & Fleet Photos',
    descDe: 'Empfang, Praxis-/Büroräume, Werkstatt, Lager oder Firmenfahrzeuge.',
    descEn: 'Reception, clinic/office interiors, workshop, warehouse, or company fleet.',
  },
  {
    category: 'video',
    accept: 'video/mp4,video/quicktime,video/webm,.mp4,.m4v,.mov,.webm',
    allowedMimes: ['video/mp4', 'video/quicktime', 'video/webm'],
    formatsLabelDe: 'Erlaubt: MP4, MOV, WebM · max. 250 MB',
    formatsLabelEn: 'Allowed: MP4, MOV, WebM · max 250 MB',
    maxMb: 250,
    isVideo: true,
    titleDe: '5. Videos (Vorstellung, Rundgang, Baustelle, Kundenstimmen)',
    titleEn: '5. Videos (Intro, Walkthrough, Site, Testimonials)',
    descDe: 'Direkter Upload mit Live-Fortschritt. Für noch größere Rohdateien bitte den Cloud-Link unten nutzen.',
    descEn: 'Direct upload with live progress bar. For larger raw footage, use the cloud link below.',
  },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function createIdempotencyKey(slug: string): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `ob_${slug.slice(0, 20)}_${hex}`;
}

function uploadFileViaSignedUrl(
  signedUrl: string,
  file: File,
  contentType: string,
  onProgress: (percent: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', signedUrl, true);
    // Keep headers minimal (Content-Type only) so Supabase Storage signed PUT succeeds cleanly without CORS preflight rejections
    xhr.setRequestHeader('Content-Type', contentType || 'application/octet-stream');

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && evt.total > 0) {
        onProgress(Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve();
      } else if (xhr.status === 415) {
        reject(
          new Error(
            'Dateityp wird vom Projektspeicher nicht akzeptiert (HTTP 415). Bitte als JPG, PNG oder WebP hochladen.'
          )
        );
      } else if (xhr.status === 413) {
        reject(new Error('Datei überschreitet das Speicherlimit (HTTP 413). Bitte Cloud-Link unten nutzen.'));
      } else {
        reject(new Error(`Upload fehlgeschlagen (HTTP ${xhr.status}). Bitte erneut versuchen oder Cloud-Link unten nutzen.`));
      }
    };
    xhr.onerror = () =>
      reject(
        new Error(
          'Netzwerk- oder CORS-Fehler beim Hochladen. Bitte erneut versuchen oder den Cloud-Link unten nutzen.'
        )
      );
    xhr.onabort = () => reject(new Error('Upload abgebrochen.'));
    xhr.send(file);
  });
}

function buildInitialForm(preset?: OnboardingClientPreset): OnboardingFormState {
  const market: Market = preset?.primaryMarket || 'at';
  const marketInfo = MARKETS.find((m) => m.id === market);
  const isDe = (preset?.lang || 'de') === 'de';
  return {
    primaryMarket: market,
    targetMarkets: [market],
    websiteLanguages: isDe ? 'Deutsch' : 'English',
    b2cOrB2b: 'b2b',
    companyName: preset?.companyName || '',
    tradeName: '',
    legalForm: '',
    ownerOrRepresentative: '',
    street: '',
    postalCode: '',
    city: '',
    country: marketInfo ? (isDe ? marketInfo.countryDe : marketInfo.countryEn) : '',
    email: '',
    billingEmail: '',
    phone: '',
    whatsapp: '',
    websiteUrl: '',
    uidOrVat: '',
    economicId: '',
    registerType: '',
    registerNumber: '',
    registerCourtOrPlace: '',
    chamberOrAuthority: '',
    businessPurpose: '',
    professionTitleAndLaw: '',
    liabilityInsurance: '',
    dpoAppointed: 'no',
    dpoContact: '',
    euOrUkRepresentative: '',
    hostingProvider: '',
    existingTools: '',
    outreachPlanned: 'no',
    specialDataCategories: '',
    industry: preset?.industryHint || '',
    serviceRegion: '',
    foundedYear: '',
    verifiedProjectCount: '',
    mainOffer: '',
    targetAudience: '',
    coreServices: '',
    uspDifferentiator: '',
    responseSla: '',
    pricingOrGuarantee: '',
    openingHours: '',
    emergencyPhone: '',
    bookingUrl: '',
    domainAndDnsAccess: '',
    googleBusinessProfileUrl: '',
    targetKeywordsAndCompetitors: '',
    socialLinks: '',
    brandColorsOrStyle: '',
    existingReviewsSource: '',
    certificationsAndBadges: '',
    frequentObjectionsFaq: '',
    teamMembersText: '',
    caseStudiesText: '',
    testimonialsText: '',
    extraNotes: '',
    externalMediaUrl: '',
    noMediaYet: false,
    mediaRightsConfirmed: false,
  };
}

export default function OnboardingPage({ slug }: OnboardingPageProps) {
  const normalizedSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 64);
  const preset: OnboardingClientPreset | undefined = Object.prototype.hasOwnProperty.call(
    ONBOARDING_CLIENTS,
    normalizedSlug
  )
    ? ONBOARDING_CLIENTS[normalizedSlug]
    : undefined;

  const queryParams = useMemo(() => {
    if (typeof window === 'undefined') return new URLSearchParams();
    return new URLSearchParams(window.location.search);
  }, []);

  const initialQueryToken = (queryParams.get('k') || '').trim();
  const queryLang = (queryParams.get('lang') || '').toLowerCase();
  const queryTradeName = (queryParams.get('tradeName') || '').trim().slice(0, 140);
  const rawQueryRef = (queryParams.get('ref') || '').trim().toUpperCase();
  const initialQueryRef = ONBOARDING_REF_PATTERN.test(rawQueryRef) ? rawQueryRef : null;

  const [lang, setLang] = useState<Lang>(() => {
    if (queryLang === 'de' || queryLang === 'en') return queryLang;
    return preset?.lang || 'de';
  });

  const isDe = lang === 'de';
  const storageKey = `veltor_onboarding_draft_v2_${normalizedSlug}`;
  const submittedMetaKey = `veltor_onboarding_submitted_v1_${normalizedSlug}`;

  const tokenRef = useRef<string>(initialQueryToken);
  const honeypotRef = useRef<HTMLInputElement | null>(null);
  const previewUrlsRef = useRef<Record<string, string>>({});
  const baselineFormJsonRef = useRef<string>(JSON.stringify(buildInitialForm(preset)));

  const tokenMatch = /^(\d{10,12})\.[A-Za-z0-9_-]{32}$/.exec(initialQueryToken);
  const isLocalDevPreviewToken =
    normalizedSlug === 'demo' && initialQueryToken === 'dev-preview-token-local';
  const initialExpiresAt = tokenMatch ? Number(tokenMatch[1]) * 1000 : null;
  const isClientExpired = Boolean(initialExpiresAt && initialExpiresAt <= Date.now());
  const hasValidTokenFormat = isLocalDevPreviewToken || (Boolean(tokenMatch) && !isClientExpired);

  // Intentional zero-flicker tradeoff: render the empty form shell immediately when a well-formed,
  // unexpired token is present while server-side HMAC verification runs in parallel (all uploads &
  // submissions enforce strict server-side HMAC auth; a forged token is kicked to 'denied' on verify).
  // If ?k= was already scrubbed into the HttpOnly session cookie (page reload), wait briefly for cookie verify.
  const [authState, setAuthState] = useState<'verifying' | 'authorized' | 'denied'>(() => {
    if (hasValidTokenFormat) return 'authorized';
    if (!initialQueryToken) return 'verifying';
    return 'denied';
  });
  const [deniedReason, setDeniedReason] = useState<'invalid' | 'expired'>(() =>
    isClientExpired ? 'expired' : 'invalid'
  );
  const [tokenExpiresAt, setTokenExpiresAt] = useState<number | null>(initialExpiresAt);
  const [storageReady, setStorageReady] = useState<boolean>(true);
  const [step, setStep] = useState<number>(1);
  const [form, setForm] = useState<OnboardingFormState>(() => {
    const base = buildInitialForm(preset);
    if (queryTradeName && !base.tradeName) {
      base.tradeName = queryTradeName;
    }
    const saved = readLocalOrSessionStorage(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as StoredDraftEnvelope & Partial<OnboardingFormState>;
        const isExpired =
          typeof parsed.savedAt === 'number' && Date.now() - parsed.savedAt > DRAFT_MAX_AGE_MS;
        if (isExpired) {
          try {
            window.localStorage.removeItem(storageKey);
            window.localStorage.removeItem(`${storageKey}_assets`);
          } catch {
            // Ignore
          }
          return base;
        }
        const draftFields = parsed.form && typeof parsed.form === 'object' ? parsed.form : parsed;
        const merged = { ...base, ...draftFields };
        if (queryTradeName && !merged.tradeName) {
          merged.tradeName = queryTradeName;
        }
        return merged;
      } catch {
        // Ignore corrupt draft
      }
    }
    return base;
  });

  const [uploadedAssets, setUploadedAssets] = useState<UploadedAssetItem[]>(() => {
    const savedEnvelope = readLocalOrSessionStorage(storageKey);
    if (savedEnvelope) {
      try {
        const parsed = JSON.parse(savedEnvelope) as StoredDraftEnvelope;
        const isExpired =
          typeof parsed.savedAt === 'number' && Date.now() - parsed.savedAt > DRAFT_MAX_AGE_MS;
        if (isExpired) return [];
        if (Array.isArray(parsed.assets)) return parsed.assets;
      } catch {
        // Ignore
      }
    }
    const saved = readLocalOrSessionStorage(`${storageKey}_assets`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as UploadedAssetItem[];
        if (Array.isArray(parsed)) return parsed;
      } catch {
        // Ignore
      }
    }
    return [];
  });
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({});
  const [previousSubmission, setPreviousSubmission] = useState<StoredSubmissionMeta | null>(() => {
    const saved = readLocalOrSessionStorage(submittedMetaKey);
    if (!saved) return null;
    try {
      const parsed = JSON.parse(saved) as Partial<StoredSubmissionMeta>;
      const isExpired =
        typeof parsed.savedAt === 'number' && Date.now() - parsed.savedAt > DRAFT_MAX_AGE_MS;
      if (isExpired) {
        try {
          window.localStorage.removeItem(submittedMetaKey);
        } catch {
          // Ignore
        }
        return null;
      }
      if (typeof parsed.referenceId === 'string' && ONBOARDING_REF_PATTERN.test(parsed.referenceId)) {
        return {
          referenceId: parsed.referenceId,
          assetCount: typeof parsed.assetCount === 'number' ? parsed.assetCount : 0,
          savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
        };
      }
    } catch {
      // Ignore
    }
    return null;
  });
  const [appendModeRefId, setAppendModeRefId] = useState<string | null>(initialQueryRef);
  const [manualRefInput, setManualRefInput] = useState<string>('');
  const [manualRefError, setManualRefError] = useState<string>('');
  const [uploading, setUploading] = useState<UploadingItem[]>([]);
  const [dragActiveCategory, setDragActiveCategory] = useState<AssetCategory | null>(null);
  const [stepError, setStepError] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Step1FieldKey, string>>>({});
  const [mediaRightsError, setMediaRightsError] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [success, setSuccess] = useState<SubmissionSuccess | null>(null);
  const [appendAssets, setAppendAssets] = useState<UploadedAssetItem[]>([]);
  const [appendExternalUrl, setAppendExternalUrl] = useState<string>('');
  const [appendRightsConfirmed, setAppendRightsConfirmed] = useState<boolean>(false);
  const [appendSubmitting, setAppendSubmitting] = useState<boolean>(false);
  const [appendFeedback, setAppendFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [showDraftResetConfirm, setShowDraftResetConfirm] = useState<boolean>(false);
  const [hoursDayRange, setHoursDayRange] = useState<string>('Mo–Fr');
  const [hoursFrom, setHoursFrom] = useState<string>('08:00');
  const [hoursTo, setHoursTo] = useState<string>('17:00');
  const idempotencyKeyRef = useRef<string>(createIdempotencyKey(normalizedSlug || 'client'));
  const appendIdempotencyKeyRef = useRef<string>(createIdempotencyKey(`app_${normalizedSlug || 'client'}`));
  const formCardRef = useRef<HTMLFormElement | null>(null);
  const mediaRightsBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const urlsMap = previewUrlsRef;
    return () => {
      Object.values(urlsMap.current).forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = isDe ? 'de-AT' : 'en';
    document.title = isDe
      ? `VELTOR | Projekt-Onboarding${preset ? ` (${preset.companyName})` : ''}`
      : `VELTOR | Client Project Onboarding${preset ? ` (${preset.companyName})` : ''}`;

    let metaRobots = document.querySelector('meta[name="robots"]');
    if (!metaRobots) {
      metaRobots = document.createElement('meta');
      metaRobots.setAttribute('name', 'robots');
      document.head.appendChild(metaRobots);
    }
    metaRobots.setAttribute('content', 'noindex, nofollow, noarchive');
  }, [isDe, preset]);

  useEffect(() => {
    let active = true;
    const bodyPayload: Record<string, string> = {
      action: 'verify',
      slug: normalizedSlug,
    };
    if (tokenRef.current) {
      bodyPayload.token = tokenRef.current;
    }

    void fetch('/api/onboarding-upload-url', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bodyPayload),
    })
      .then(async (res) => {
        if (!active) return;
        const data = (await res.json().catch(() => ({}))) as {
          valid?: boolean;
          storageReady?: boolean;
          expiresAt?: number | null;
          reason?: string;
        };
        if (!res.ok || !data.valid) {
          setDeniedReason(data.reason === 'expired' ? 'expired' : 'invalid');
          setAuthState('denied');
          return;
        }
        if (typeof data.expiresAt === 'number') {
          setTokenExpiresAt(data.expiresAt);
        }
        setStorageReady(data.storageReady !== false);
        setAuthState('authorized');

        // Remove ?k= from browser address bar once verified & HttpOnly cookie is set
        try {
          const cleanUrl = new URL(window.location.href);
          if (cleanUrl.searchParams.has('k')) {
            cleanUrl.searchParams.delete('k');
            const qs = cleanUrl.searchParams.toString();
            window.history.replaceState(null, '', `${cleanUrl.pathname}${qs ? `?${qs}` : ''}${cleanUrl.hash}`);
          }
        } catch {
          // Ignore browser history restrictions
        }
      })
      .catch(() => {
        if (active) {
          setDeniedReason('invalid');
          setAuthState('denied');
        }
      });

    return () => {
      active = false;
    };
  }, [normalizedSlug]);

  const hasUnsavedDraft = useMemo(() => {
    if (uploadedAssets.length > 0) return true;
    return JSON.stringify(form) !== baselineFormJsonRef.current;
  }, [form, uploadedAssets.length]);

  useEffect(() => {
    if (authState !== 'authorized' || success || appendModeRefId) return;
    if (!hasUnsavedDraft) return;
    try {
      const envelope: StoredDraftEnvelope = {
        savedAt: Date.now(),
        form,
        assets: uploadedAssets,
      };
      window.localStorage.setItem(storageKey, JSON.stringify(envelope));
    } catch {
      // Ignore storage quota issues
    }
  }, [appendModeRefId, authState, form, hasUnsavedDraft, storageKey, success, uploadedAssets]);

  useEffect(() => {
    if (authState !== 'authorized' || success || appendModeRefId || !hasUnsavedDraft) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [appendModeRefId, authState, hasUnsavedDraft, success]);

  const clearDraftCompletely = () => {
    Object.values(previewUrlsRef.current).forEach((url) => URL.revokeObjectURL(url));
    previewUrlsRef.current = {};
    setPreviewUrls({});
    setForm(buildInitialForm(preset));
    setUploadedAssets([]);
    setFieldErrors({});
    setStepError('');
    setMediaRightsError(false);
    setStep(1);
    setShowDraftResetConfirm(false);
    try {
      window.localStorage.removeItem(storageKey);
      window.localStorage.removeItem(`${storageKey}_assets`);
      window.sessionStorage.removeItem(storageKey);
      window.sessionStorage.removeItem(`${storageKey}_assets`);
    } catch {
      // Ignore
    }
  };

  const updateField = <K extends keyof OnboardingFormState>(key: K, value: OnboardingFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (stepError) setStepError('');
    if (key in fieldErrors) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key as Step1FieldKey];
        return next;
      });
    }
  };

  const handleMarketChange = (nextMarket: Market) => {
    const info = MARKETS.find((m) => m.id === nextMarket);
    setForm((prev) => ({
      ...prev,
      primaryMarket: nextMarket,
      targetMarkets: prev.targetMarkets.includes(nextMarket)
        ? prev.targetMarkets
        : [...prev.targetMarkets, nextMarket],
      country: info ? (isDe ? info.countryDe : info.countryEn) : prev.country,
    }));
  };

  const toggleTargetMarket = (m: Market) => {
    setForm((prev) => {
      const exists = prev.targetMarkets.includes(m);
      const next = exists
        ? prev.targetMarkets.filter((item) => item !== m)
        : [...prev.targetMarkets, m];
      return { ...prev, targetMarkets: next.length > 0 ? next : [prev.primaryMarket] };
    });
  };

  const countryOptions = useMemo<SelectOption[]>(
    () =>
      COUNTRY_OPTIONS.map((c) => ({
        id: c.code,
        value: isDe ? c.nameDe : c.nameEn,
        meta: c.code,
        keywords: `${c.nameDe} ${c.nameEn} ${c.code}`,
      })),
    [isDe]
  );

  const activeDirectoryMarket = useMemo(
    () => resolveDirectoryMarket(form.country, form.primaryMarket),
    [form.country, form.primaryMarket]
  );

  // Strictly show ONLY postal/city entries for the currently selected country (never mix Austrian cities into DE/CH/IE/UK/US)
  const countryPostalEntries = useMemo<PostalCityEntry[]>(() => {
    if (!activeDirectoryMarket) return [];
    return POSTAL_CITY_DIRECTORY.filter((entry) => entry.market === activeDirectoryMarket);
  }, [activeDirectoryMarket]);

  const postalOptions = useMemo<SelectOption[]>(
    () =>
      countryPostalEntries.map((entry) => ({
        id: `${entry.market}:${entry.postalCode}:${entry.city}`,
        value: entry.postalCode,
        label: `${entry.postalCode} · ${entry.city}`,
        meta: entry.region || entry.market.toUpperCase(),
        keywords: `${entry.postalCode} ${entry.city} ${entry.region || ''}`,
      })),
    [countryPostalEntries]
  );

  const cityOptions = useMemo<SelectOption[]>(
    () =>
      countryPostalEntries.map((entry) => ({
        id: `${entry.market}:${entry.postalCode}:${entry.city}`,
        value: entry.city,
        label: `${entry.city} (${entry.postalCode})`,
        meta: entry.region || entry.market.toUpperCase(),
        keywords: `${entry.city} ${entry.postalCode} ${entry.region || ''}`,
      })),
    [countryPostalEntries]
  );

  const businessPurposeOptions = useMemo<SelectOption[]>(
    () =>
      INDUSTRY_AND_PURPOSE_PRESETS.map((p, idx) => ({
        id: `ind-${idx}`,
        value: isDe ? p.purposeDe : p.purposeEn,
        meta: isDe ? p.industryDe : p.industryEn,
        keywords: `${p.industryDe} ${p.industryEn} ${p.purposeDe} ${p.purposeEn} ${p.keywords}`,
      })),
    [isDe]
  );

  const industryOptions = useMemo<SelectOption[]>(
    () =>
      INDUSTRY_AND_PURPOSE_PRESETS.map((p, idx) => ({
        id: `ind-${idx}`,
        value: isDe ? p.industryDe : p.industryEn,
        meta: isDe ? p.purposeDe : p.purposeEn,
        keywords: `${p.industryDe} ${p.industryEn} ${p.purposeDe} ${p.purposeEn} ${p.keywords}`,
      })),
    [isDe]
  );

  const applyPostalCityEntry = (entry: PostalCityEntry, syncMarket: boolean) => {
    const marketInfo = MARKETS.find((m) => m.id === entry.market);
    setForm((prev) => ({
      ...prev,
      postalCode: entry.postalCode,
      city: entry.city,
      country: marketInfo ? (isDe ? marketInfo.countryDe : marketInfo.countryEn) : prev.country,
      primaryMarket: syncMarket ? entry.market : prev.primaryMarket,
      targetMarkets:
        syncMarket && !prev.targetMarkets.includes(entry.market)
          ? [...prev.targetMarkets, entry.market]
          : prev.targetMarkets,
    }));
    if (stepError) setStepError('');
  };

  const handlePostalChange = (rawVal: string) => {
    const cleanVal = sanitizePostalInput(rawVal, activeDirectoryMarket);
    const match = findPostalMatchInMarket(cleanVal, activeDirectoryMarket);

    setForm((prev) => {
      if (!match) return { ...prev, postalCode: cleanVal };
      const marketInfo = MARKETS.find((m) => m.id === match.market);
      return {
        ...prev,
        postalCode: cleanVal,
        city: match.city,
        country: prev.country.trim()
          ? prev.country
          : marketInfo
            ? isDe
              ? marketInfo.countryDe
              : marketInfo.countryEn
            : prev.country,
      };
    });
    if (stepError) setStepError('');
  };

  const handlePostalOrCitySelect = (opt: SelectOption) => {
    if (!opt.id) return;
    const entry = POSTAL_CITY_DIRECTORY.find(
      (e) => `${e.market}:${e.postalCode}:${e.city}` === opt.id
    );
    if (entry) applyPostalCityEntry(entry, true);
  };

  const handleCityChange = (rawVal: string) => {
    const cleanVal = sanitizeCityInput(rawVal);
    const normalized = cleanVal.trim().toLowerCase();
    const cityHitsInMarket = activeDirectoryMarket
      ? POSTAL_CITY_DIRECTORY.filter(
          (e) => e.market === activeDirectoryMarket && e.city.toLowerCase() === normalized
        )
      : [];
    setForm((prev) => ({
      ...prev,
      city: cleanVal,
      postalCode:
        cityHitsInMarket.length === 1 && !prev.postalCode.trim()
          ? cityHitsInMarket[0].postalCode
          : prev.postalCode,
    }));
    if (stepError) setStepError('');
  };

  const postalValidation = useMemo(() => {
    if (!form.postalCode.trim()) return { valid: true as const };
    return validatePostalCode(form.postalCode, activeDirectoryMarket, isDe);
  }, [activeDirectoryMarket, form.postalCode, isDe]);

  const cityValidation = useMemo(() => {
    if (!form.city.trim()) return { valid: true as const };
    return validateCityName(form.city, isDe);
  }, [form.city, isDe]);

  const postalCityMismatch = useMemo(() => {
    if (!form.postalCode.trim() || !form.city.trim()) return null;
    const matched = findPostalMatchInMarket(form.postalCode, activeDirectoryMarket);
    if (!matched) return null;
    if (matched.city.toLowerCase() === form.city.trim().toLowerCase()) return null;
    return matched;
  }, [activeDirectoryMarket, form.city, form.postalCode]);

  const cityTypoSuggestion = useMemo(() => {
    if (!form.city.trim() || !cityValidation.valid || postalCityMismatch) return null;
    return findCityTypoSuggestion(form.city, activeDirectoryMarket) || null;
  }, [activeDirectoryMarket, cityValidation.valid, form.city, postalCityMismatch]);

  const postalMeta = useMemo(() => {
    switch (activeDirectoryMarket) {
      case 'at':
        return {
          inputMode: 'numeric' as const,
          maxLength: 4,
          placeholder: 'z. B. 1010',
          helper: isDe
            ? '4 Ziffern (auch Orte außerhalb der Liste erlaubt)'
            : '4 digits (any valid Austrian PLZ allowed)',
        };
      case 'de':
        return {
          inputMode: 'numeric' as const,
          maxLength: 5,
          placeholder: 'z. B. 80331',
          helper: isDe
            ? '5 Ziffern (auch Orte außerhalb der Liste erlaubt)'
            : '5 digits (any valid German PLZ allowed)',
        };
      case 'ch':
        return {
          inputMode: 'numeric' as const,
          maxLength: 4,
          placeholder: 'z. B. 8001',
          helper: isDe
            ? '4 Ziffern (auch Orte außerhalb der Liste erlaubt)'
            : '4 digits (any valid Swiss PLZ allowed)',
        };
      case 'ie':
        return {
          inputMode: 'text' as const,
          maxLength: 8,
          placeholder: 'e.g. D02 AF30',
          helper: isDe
            ? 'Eircode (z. B. D02 oder D02 AF30)'
            : 'Irish Eircode (e.g. D02 or D02 AF30)',
        };
      case 'uk':
        return {
          inputMode: 'text' as const,
          maxLength: 8,
          placeholder: 'e.g. SW1A 1AA',
          helper: isDe
            ? 'UK Postcode (z. B. SW1A 1AA)'
            : 'UK Postcode (e.g. SW1A 1AA)',
        };
      case 'us':
        return {
          inputMode: 'numeric' as const,
          maxLength: 10,
          placeholder: 'e.g. 10001',
          helper: isDe ? '5-stelliger US ZIP-Code' : '5-digit US ZIP code',
        };
      default:
        return {
          inputMode: 'text' as const,
          maxLength: 10,
          placeholder: isDe ? 'PLZ eingeben' : 'Enter postal code',
          helper: isDe ? 'Gültige Postleitzahl (3–10 Zeichen)' : 'Valid postal code (3-10 chars)',
        };
    }
  }, [activeDirectoryMarket, isDe]);

  const handleCountrySelect = (opt: SelectOption) => {
    const found = COUNTRY_OPTIONS.find((c) => c.code === opt.id);
    if (found?.market) {
      handleMarketChange(found.market);
    } else {
      updateField('country', opt.value);
    }
  };

  const handleBusinessPurposeSelect = (opt: SelectOption) => {
    const idx = opt.id ? Number(opt.id.replace('ind-', '')) : -1;
    const presetItem = INDUSTRY_AND_PURPOSE_PRESETS[idx];
    if (!presetItem) return;
    setForm((prev) => ({
      ...prev,
      businessPurpose: opt.value,
      industry: prev.industry.trim()
        ? prev.industry
        : isDe
          ? presetItem.industryDe
          : presetItem.industryEn,
    }));
  };

  const handleIndustrySelect = (opt: SelectOption) => {
    const idx = opt.id ? Number(opt.id.replace('ind-', '')) : -1;
    const presetItem = INDUSTRY_AND_PURPOSE_PRESETS[idx];
    if (!presetItem) return;
    setForm((prev) => ({
      ...prev,
      industry: opt.value,
      businessPurpose: prev.businessPurpose.trim()
        ? prev.businessPurpose
        : isDe
          ? presetItem.purposeDe
          : presetItem.purposeEn,
    }));
  };

  const toggleCsvChip = (field: 'existingTools' | 'certificationsAndBadges', chip: string) => {
    setForm((prev) => {
      const currentItems = prev[field]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const exists = currentItems.some((item) => item.toLowerCase() === chip.toLowerCase());
      const nextItems = exists
        ? currentItems.filter((item) => item.toLowerCase() !== chip.toLowerCase())
        : [...currentItems, chip];
      return { ...prev, [field]: nextItems.join(', ') };
    });
  };

  const dayRangeOptions = isDe ? DAY_RANGE_OPTIONS_DE : DAY_RANGE_OPTIONS_EN;
  const activeDayRange = dayRangeOptions.includes(hoursDayRange)
    ? hoursDayRange
    : dayRangeOptions[0];

  const occupiedHoursSlots = useMemo(
    () => parseOpeningHoursSlots(form.openingHours),
    [form.openingHours]
  );

  const availableFromSlots = useMemo(
    () => getAvailableStartTimes(activeDayRange, occupiedHoursSlots),
    [activeDayRange, occupiedHoursSlots]
  );

  const effectiveHoursFrom = availableFromSlots.includes(hoursFrom)
    ? hoursFrom
    : availableFromSlots[0] || '';

  const availableToSlots = useMemo(
    () =>
      effectiveHoursFrom
        ? getAvailableEndTimes(activeDayRange, effectiveHoursFrom, occupiedHoursSlots)
        : [],
    [activeDayRange, effectiveHoursFrom, occupiedHoursSlots]
  );

  const effectiveHoursTo = availableToSlots.includes(hoursTo)
    ? hoursTo
    : availableToSlots[Math.min(7, Math.max(0, availableToSlots.length - 1))] || '';

  const appendCheck = useMemo(() => {
    if (!effectiveHoursFrom || !effectiveHoursTo) {
      return { ok: false as const, reason: 'overlap' as const };
    }
    return canAppendOpeningHoursSlot(
      form.openingHours,
      activeDayRange,
      effectiveHoursFrom,
      effectiveHoursTo
    );
  }, [activeDayRange, effectiveHoursFrom, effectiveHoursTo, form.openingHours]);

  const applyCustomOpeningHours = (mode: 'replace' | 'append') => {
    if (!effectiveHoursFrom || !effectiveHoursTo) return;
    if (mode === 'append' && !appendCheck.ok) return;

    const slot = isDe
      ? `${activeDayRange} ${effectiveHoursFrom}–${effectiveHoursTo} Uhr`
      : `${activeDayRange} ${effectiveHoursFrom}-${effectiveHoursTo}`;
    setForm((prev) => {
      const existing = prev.openingHours.trim();
      if (
        mode === 'append' &&
        existing &&
        !existing.toLowerCase().includes('persönlich besprechen') &&
        !existing.toLowerCase().includes('discuss in person')
      ) {
        return { ...prev, openingHours: `${existing} · ${slot}` };
      }
      return { ...prev, openingHours: slot };
    });
  };

  const removeOpeningHoursSlot = (rawSlot: string) => {
    const remaining = form.openingHours
      .split(/[·;,\n]+/)
      .map((s) => s.trim())
      .filter((s) => s && s !== rawSlot);
    updateField('openingHours', remaining.join(' · '));
  };

  const isOtherIndustry =
    form.industry.startsWith('Andere') || form.industry.startsWith('Other');
  const otherIndustryDetail = form.industry.includes(':')
    ? form.industry.split(':').slice(1).join(':').trimStart()
    : '';

  const processFilesForZone = async (
    zone: (typeof UPLOAD_ZONES)[number],
    files: File[],
    target: 'main' | 'append' = 'main'
  ) => {
    if (files.length === 0) return;

    const { category, maxMb, allowedMimes } = zone;
    setStepError('');
    if (target === 'append') setAppendFeedback(null);

    for (const file of files) {
      const localId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const resolvedMime = resolveClientFileMime(file);
      if (!resolvedMime || !allowedMimes.includes(resolvedMime)) {
        const ext = file.name.includes('.') ? `.${file.name.split('.').pop()?.toLowerCase()}` : '';
        setUploading((prev) => [
          ...prev,
          {
            localId,
            category,
            fileName: file.name,
            progress: 0,
            error: isDe
              ? `Dateityp nicht erlaubt (${ext || resolvedMime || 'unbekannt'}). ${zone.formatsLabelDe}.`
              : `File type not supported (${ext || resolvedMime || 'unknown'}). ${zone.formatsLabelEn}.`,
          },
        ]);
        continue;
      }

      const maxBytes = maxMb * 1024 * 1024;
      if (file.size > maxBytes) {
        setUploading((prev) => [
          ...prev,
          {
            localId,
            category,
            fileName: file.name,
            progress: 0,
            error: isDe
              ? `Datei zu groß (${formatBytes(file.size)}). Max. ${maxMb} MB erlaubt. Für größere Dateien bitte unten den Cloud-Link nutzen.`
              : `File too large (${formatBytes(file.size)}). Max ${maxMb} MB allowed. Use the cloud link below for larger files.`,
          },
        ]);
        continue;
      }

      setUploading((prev) => [...prev, { localId, category, fileName: file.name, progress: 5 }]);

      try {
        const signBody: Record<string, unknown> = {
          action: 'sign-upload',
          slug: normalizedSlug,
          category,
          fileName: file.name,
          mimeType: resolvedMime,
          sizeBytes: file.size,
        };
        if (tokenRef.current) {
          signBody.token = tokenRef.current;
        }
        const signRes = await fetch('/api/onboarding-upload-url', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(signBody),
        });

        const signData = (await signRes.json()) as {
          ok?: boolean;
          signedUrl?: string;
          bucket?: string;
          objectPath?: string;
          resolvedMimeType?: string;
          error?: string;
          code?: string;
        };

        if (!signRes.ok || !signData.ok || !signData.signedUrl || !signData.objectPath || !signData.bucket) {
          const baseErr =
            signData.error ||
            (isDe ? 'Upload-Vorbereitung fehlgeschlagen.' : 'Could not prepare file upload.');
          throw new Error(signData.code ? `${baseErr} (${signData.code})` : baseErr);
        }

        const uploadMime = signData.resolvedMimeType || resolvedMime;
        await uploadFileViaSignedUrl(signData.signedUrl, file, uploadMime, (percent) => {
          setUploading((prev) =>
            prev.map((item) => (item.localId === localId ? { ...item, progress: percent } : item))
          );
        });

        const uploadedPath = signData.objectPath as string;
        if (BROWSER_PREVIEWABLE_IMAGE_MIMES.has(uploadMime)) {
          try {
            const objUrl = URL.createObjectURL(file);
            previewUrlsRef.current[uploadedPath] = objUrl;
            setPreviewUrls((prev) => ({ ...prev, [uploadedPath]: objUrl }));
          } catch {
            // Ignore preview creation failures
          }
        }

        const newItem: UploadedAssetItem = {
          category,
          bucket: signData.bucket as string,
          objectPath: uploadedPath,
          originalName: file.name,
          mimeType: uploadMime,
          sizeBytes: file.size,
        };
        if (target === 'append') {
          setAppendAssets((prev) => [...prev, newItem]);
        } else {
          setUploadedAssets((prev) => [...prev, newItem]);
        }
        setUploading((prev) => prev.filter((item) => item.localId !== localId));
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : isDe
              ? 'Upload fehlgeschlagen.'
              : 'Upload failed.';
        setUploading((prev) =>
          prev.map((item) =>
            item.localId === localId ? { ...item, progress: 0, error: msg } : item
          )
        );
      }
    }
  };

  const handleFilesSelected = async (
    zone: (typeof UPLOAD_ZONES)[number],
    e: ChangeEvent<HTMLInputElement>,
    target: 'main' | 'append' = 'main'
  ) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    await processFilesForZone(zone, files, target);
  };

  const handleZoneDragOver = (category: AssetCategory, e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!storageReady) return;
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    if (dragActiveCategory !== category) {
      setDragActiveCategory(category);
    }
  };

  const handleZoneDragLeave = (category: AssetCategory, e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    if (dragActiveCategory === category) {
      setDragActiveCategory(null);
    }
  };

  const handleZoneDrop = (
    zone: (typeof UPLOAD_ZONES)[number],
    e: DragEvent<HTMLElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActiveCategory(null);
    if (!storageReady) return;
    const files = Array.from(e.dataTransfer?.files || []);
    void processFilesForZone(zone, files);
  };

  const removeUploadedAsset = (objectPath: string) => {
    if (previewUrlsRef.current[objectPath]) {
      URL.revokeObjectURL(previewUrlsRef.current[objectPath]);
      delete previewUrlsRef.current[objectPath];
      setPreviewUrls((prev) => {
        const next = { ...prev };
        delete next[objectPath];
        return next;
      });
    }
    setUploadedAssets((prev) => prev.filter((item) => item.objectPath !== objectPath));
    setAppendAssets((prev) => prev.filter((item) => item.objectPath !== objectPath));
  };

  const dismissUploadError = (localId: string) => {
    setUploading((prev) => prev.filter((item) => item.localId !== localId));
  };

  const mediaRightsRequired =
    uploadedAssets.length > 0 || form.externalMediaUrl.trim().length > 0 || !form.noMediaYet;

  const mediaRightsErrorMessage = isDe
    ? 'Bitte bestätigen Sie die Rechte- & Einwilligungsbestätigung für Bilder und Videos, um fortzufahren.'
    : 'Please confirm the media rights & consent box to continue.';

  const scrollFormIntoView = () => {
    window.requestAnimationFrame(() => {
      const formEl = formCardRef.current;
      if (!formEl) return;
      const headerOffset = 80;
      const targetTop = Math.max(
        0,
        formEl.getBoundingClientRect().top + window.scrollY - headerOffset
      );
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
  };

  const focusMediaRightsError = () => {
    setMediaRightsError(true);
    setStepError('');
    window.requestAnimationFrame(() => {
      mediaRightsBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      document.getElementById('mediaRightsConfirmed')?.focus();
    });
  };

  const collectStep1FieldErrors = (): Partial<Record<Step1FieldKey, string>> => {
    const errs: Partial<Record<Step1FieldKey, string>> = {};
    if (form.companyName.trim().length < 2) {
      errs.companyName = isDe
        ? 'Bitte geben Sie den vollständigen Firmennamen an.'
        : 'Please enter the full legal company name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = isDe
        ? 'Bitte geben Sie eine gültige Kontakt-E-Mail-Adresse an.'
        : 'Please enter a valid contact email address.';
    }
    if (form.street.trim().length < 2) {
      errs.street = isDe
        ? 'Bitte geben Sie Straße und Hausnummer (ladungsfähige Anschrift) an.'
        : 'Please enter the street address and house number.';
    }
    const plzCheck = validatePostalCode(form.postalCode, activeDirectoryMarket, isDe);
    if (!plzCheck.valid) {
      errs.postalCode =
        plzCheck.error || (isDe ? 'Bitte eine gültige PLZ angeben.' : 'Please enter a valid postal code.');
    }
    const cityCheck = validateCityName(form.city, isDe);
    if (!cityCheck.valid) {
      errs.city =
        cityCheck.error || (isDe ? 'Bitte einen gültigen Ort angeben.' : 'Please enter a valid city.');
    }
    return errs;
  };

  const focusFirstFieldError = (errs: Partial<Record<Step1FieldKey, string>>) => {
    const order: Step1FieldKey[] = ['companyName', 'email', 'street', 'postalCode', 'city'];
    const firstKey = order.find((k) => Boolean(errs[k]));
    if (!firstKey) return;
    window.requestAnimationFrame(() => {
      const el = document.getElementById(firstKey);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
    });
  };

  const validateStep = (targetStep: number): string | null => {
    if (targetStep === 1) {
      const errs = collectStep1FieldErrors();
      setFieldErrors(errs);
      const firstMsg = Object.values(errs)[0];
      if (firstMsg) {
        focusFirstFieldError(errs);
        return firstMsg;
      }
    }
    if (targetStep === 5) {
      if (uploading.some((u) => !u.error)) {
        return isDe
          ? 'Bitte warten Sie kurz, bis alle laufenden Datei-Uploads abgeschlossen sind.'
          : 'Please wait until all active file uploads have completed.';
      }
      if (mediaRightsRequired && !form.mediaRightsConfirmed) {
        return mediaRightsErrorMessage;
      }
    }
    return null;
  };

  const handleQuickStartJump = () => {
    const err = validateStep(1);
    if (err) {
      setStepError(err);
      return;
    }
    setFieldErrors({});
    setMediaRightsError(false);
    setStepError('');
    setStep(5);
    scrollFormIntoView();
  };

  const handleNextStep = (e?: MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    e?.stopPropagation();
    const err = validateStep(step);
    if (err) {
      if (step === 5 && !uploading.some((u) => !u.error) && mediaRightsRequired && !form.mediaRightsConfirmed) {
        focusMediaRightsError();
        return;
      }
      setMediaRightsError(false);
      setStepError(err);
      if (step !== 1) scrollFormIntoView();
      return;
    }
    setMediaRightsError(false);
    setStepError('');
    setStep((s) => Math.min(6, s + 1));
    scrollFormIntoView();
  };

  const handlePrevStep = () => {
    setMediaRightsError(false);
    setStepError('');
    setStep((s) => Math.max(1, s - 1));
    scrollFormIntoView();
  };

  const jumpToStepForEdit = (targetStep: number) => {
    setMediaRightsError(false);
    setStepError('');
    setStep(targetStep);
    scrollFormIntoView();
  };

  const handleStepTabClick = (targetStep: number) => {
    if (targetStep === step) return;
    if (targetStep < step) {
      setMediaRightsError(false);
      setStepError('');
      setStep(targetStep);
      return;
    }
    for (let checkStep = step; checkStep < targetStep; checkStep += 1) {
      const err = validateStep(checkStep);
      if (err) {
        if (checkStep !== step) {
          setStep(checkStep);
        }
        if (checkStep === 5 && !uploading.some((u) => !u.error) && mediaRightsRequired && !form.mediaRightsConfirmed) {
          focusMediaRightsError();
        } else {
          setMediaRightsError(false);
          setStepError(err);
          if (checkStep !== 1) scrollFormIntoView();
        }
        return;
      }
    }
    setMediaRightsError(false);
    setStepError('');
    setStep(targetStep);
  };

  const handleSubmit = async () => {
    if (step !== 6 || submitting) return;
    const err1 = validateStep(1);
    if (err1) {
      setMediaRightsError(false);
      setStep(1);
      setStepError(err1);
      return;
    }
    const err5 = validateStep(5);
    if (err5) {
      setStep(5);
      if (!uploading.some((u) => !u.error) && mediaRightsRequired && !form.mediaRightsConfirmed) {
        focusMediaRightsError();
      } else {
        setMediaRightsError(false);
        setStepError(err5);
        scrollFormIntoView();
      }
      return;
    }

    setSubmitting(true);
    setStepError('');

    try {
      const submitBody: Record<string, unknown> = {
        slug: normalizedSlug,
        lang,
        ...form,
        uploadedAssets,
        website_hp: honeypotRef.current?.value || '',
      };
      if (tokenRef.current) {
        submitBody.token = tokenRef.current;
      }
      const res = await fetch('/api/onboarding-submit', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Idempotency-Key': idempotencyKeyRef.current,
        },
        body: JSON.stringify(submitBody),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        referenceId?: string;
        assetCount?: number;
        clientEmailSent?: boolean;
        companyFacts?: Record<string, unknown>;
        websiteBrief?: Record<string, unknown>;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.referenceId) {
        throw new Error(
          data.error ||
            (isDe
              ? 'Übermittlung fehlgeschlagen. Bitte versuchen Sie es erneut oder schreiben Sie an info@veltorweb.com.'
              : 'Submission failed. Please try again or email info@veltorweb.com.')
        );
      }

      const submittedMeta: StoredSubmissionMeta = {
        referenceId: data.referenceId,
        assetCount: data.assetCount ?? uploadedAssets.length,
        savedAt: Date.now(),
      };
      setPreviousSubmission(submittedMeta);

      try {
        window.localStorage.setItem(submittedMetaKey, JSON.stringify(submittedMeta));
        window.localStorage.removeItem(storageKey);
        window.localStorage.removeItem(`${storageKey}_assets`);
        window.sessionStorage.removeItem(storageKey);
        window.sessionStorage.removeItem(`${storageKey}_assets`);
      } catch {
        // Ignore
      }

      setSuccess({
        referenceId: data.referenceId,
        assetCount: data.assetCount ?? uploadedAssets.length,
        clientEmailSent: data.clientEmailSent,
        companyFacts: data.companyFacts || {},
        websiteBrief: data.websiteBrief || {},
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setStepError(
        err instanceof Error
          ? err.message
          : isDe
            ? 'Übermittlung fehlgeschlagen.'
            : 'Submission failed.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAppendMediaSubmit = async (refId: string) => {
    if (appendSubmitting) return;
    setAppendFeedback(null);

    if (uploading.some((u) => !u.error)) {
      setAppendFeedback({
        ok: false,
        text: isDe
          ? 'Bitte warten Sie kurz, bis alle laufenden Uploads abgeschlossen sind.'
          : 'Please wait until all active uploads finish.',
      });
      return;
    }
    if (appendAssets.length === 0 && !appendExternalUrl.trim()) {
      setAppendFeedback({
        ok: false,
        text: isDe
          ? 'Bitte laden Sie mindestens eine Datei hoch oder tragen Sie einen Cloud-Link ein.'
          : 'Please upload at least one file or enter a cloud link.',
      });
      return;
    }
    if (!appendRightsConfirmed) {
      setAppendFeedback({
        ok: false,
        text: isDe
          ? 'Bitte bestätigen Sie die Bildrechte für die nachgereichten Medien.'
          : 'Please confirm media rights for the appended files.',
      });
      return;
    }

    setAppendSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        action: 'append-media',
        referenceId: refId,
        slug: normalizedSlug,
        lang,
        uploadedAssets: appendAssets,
        externalMediaUrl: appendExternalUrl.trim(),
        mediaRightsConfirmed: appendRightsConfirmed,
      };
      if (tokenRef.current) {
        payload.token = tokenRef.current;
      }

      const res = await fetch('/api/onboarding-submit', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Idempotency-Key': appendIdempotencyKeyRef.current,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        addedCount?: number;
        totalAssetCount?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(
          data.error ||
            (isDe ? 'Nachreichung fehlgeschlagen.' : 'Could not append files.')
        );
      }

      appendIdempotencyKeyRef.current = createIdempotencyKey(`app_${normalizedSlug || 'client'}`);
      const nextCount = data.totalAssetCount ?? (success?.assetCount ?? previousSubmission?.assetCount ?? 0) + appendAssets.length;
      if (success && success.referenceId === refId) {
        setSuccess({ ...success, assetCount: nextCount });
      }
      if (previousSubmission && previousSubmission.referenceId === refId) {
        const updated = { ...previousSubmission, assetCount: nextCount, savedAt: Date.now() };
        setPreviousSubmission(updated);
        try {
          window.localStorage.setItem(submittedMetaKey, JSON.stringify(updated));
        } catch {
          // Ignore
        }
      }
      setAppendAssets([]);
      setAppendExternalUrl('');
      setAppendRightsConfirmed(false);
      setAppendFeedback({
        ok: true,
        text: isDe
          ? `Erfolgreich zur Referenz ${refId} hinzugefügt (insgesamt ${nextCount} Datei(en)).`
          : `Successfully added to reference ${refId} (${nextCount} total file(s)).`,
      });
    } catch (err) {
      setAppendFeedback({
        ok: false,
        text: err instanceof Error ? err.message : isDe ? 'Fehler beim Nachreichen.' : 'Append failed.',
      });
    } finally {
      setAppendSubmitting(false);
    }
  };

  const summarySections = useMemo<Array<OnboardingPdfSection & { stepNum: number }>>(() => {
    const categoryLabels: Record<AssetCategory, string> = isDe
      ? {
          logo: 'Logo & Brand',
          team: 'Team-Foto',
          before_after: 'Vorher/Nachher',
          location: 'Standort/Fuhrpark',
          video: 'Video',
        }
      : {
          logo: 'Logo & Brand',
          team: 'Team Photo',
          before_after: 'Before/After',
          location: 'Location/Fleet',
          video: 'Video',
        };

    const uploadedFilesText =
      uploadedAssets.length > 0
        ? uploadedAssets
            .map(
              (a) =>
                `- ${a.originalName} (${categoryLabels[a.category]}, ${formatBytes(a.sizeBytes)})`
            )
            .join('\n')
        : form.noMediaYet
          ? isDe
            ? 'Noch keine Dateien hochgeladen (Foto-Platzhalter angefordert)'
            : 'No files uploaded yet (photo placeholders requested)'
          : isDe
            ? 'Keine Dateien hochgeladen'
            : 'No files uploaded';

    const addressParts = [
      form.street.trim(),
      [form.postalCode.trim(), form.city.trim()].filter(Boolean).join(' '),
      form.country.trim(),
    ].filter(Boolean);

    return [
      {
        stepNum: 1,
        title: isDe ? '1. Unternehmen, Anschrift & Recht' : '1. Company, Address & Legal',
        entries: [
          { label: isDe ? 'Firmenname' : 'Company Name', value: form.companyName },
          { label: isDe ? 'Markenname' : 'Trading Name', value: form.tradeName },
          { label: isDe ? 'Rechtsform' : 'Legal Form', value: form.legalForm },
          {
            label: isDe ? 'Vertretung / Inhaber' : 'Director / Owner',
            value: form.ownerOrRepresentative,
          },
          {
            label: isDe ? 'Hauptmarkt & Zielmärkte' : 'Primary & Target Markets',
            value: `${form.primaryMarket.toUpperCase()} (${form.targetMarkets.map((m) => m.toUpperCase()).join(', ')}) · ${form.b2cOrB2b.toUpperCase()}`,
          },
          { label: isDe ? 'Website-Sprache(n)' : 'Website Language(s)', value: form.websiteLanguages },
          {
            label: isDe ? 'Anschrift' : 'Address',
            value: addressParts.join(', '),
          },
          { label: isDe ? 'Kontakt-E-Mail' : 'Contact Email', value: form.email },
          { label: isDe ? 'Rechnungs-E-Mail' : 'Billing Email', value: form.billingEmail },
          { label: isDe ? 'Telefon' : 'Phone', value: form.phone },
          { label: 'WhatsApp', value: form.whatsapp },
          { label: isDe ? 'Website / Domain' : 'Website / Domain', value: form.websiteUrl },
          {
            label: 'UID / VAT',
            value:
              form.uidOrVat ||
              (isDe ? 'offen (wird als Platzhalter markiert)' : 'open (marked as placeholder)'),
          },
          { label: isDe ? 'Wirtschafts-IdNr.' : 'Economic ID', value: form.economicId },
          { label: isDe ? 'Registernummer' : 'Register Number', value: form.registerNumber },
          { label: isDe ? 'Registergericht / Ort' : 'Register Court / Place', value: form.registerCourtOrPlace },
          { label: isDe ? 'Kammer / Behörde' : 'Chamber / Regulator', value: form.chamberOrAuthority },
          { label: isDe ? 'Unternehmensgegenstand' : 'Business Activity', value: form.businessPurpose },
          { label: isDe ? 'Berufsrecht' : 'Regulated Profession', value: form.professionTitleAndLaw },
          { label: isDe ? 'Berufshaftpflicht' : 'Indemnity Insurance', value: form.liabilityInsurance },
        ],
      },
      {
        stepNum: 2,
        title: isDe ? '2. Datenschutz, Hosting & Tools' : '2. Privacy, Hosting & Tech Stack',
        entries: [
          {
            label: isDe ? 'Datenschutzbeauftragter' : 'DPO Appointed',
            value:
              form.dpoAppointed === 'yes'
                ? `${isDe ? 'Ja' : 'Yes'}${form.dpoContact ? ` (${form.dpoContact})` : ''}`
                : form.dpoAppointed === 'unknown'
                  ? isDe
                    ? 'Unklar / bitte prüfen'
                    : 'Not sure'
                  : isDe
                    ? 'Nein'
                    : 'No',
          },
          { label: isDe ? 'Hosting / Domain' : 'Hosting / Domain', value: form.hostingProvider },
          { label: isDe ? 'Eingesetzte Tools' : 'Tools & Processors', value: form.existingTools },
          {
            label: isDe ? 'Newsletter / Outreach' : 'Newsletter / Outreach',
            value:
              form.outreachPlanned === 'yes'
                ? isDe
                  ? 'Ja'
                  : 'Yes'
                : form.outreachPlanned === 'unknown'
                  ? isDe
                    ? 'Später eventuell'
                    : 'Maybe later'
                  : isDe
                    ? 'Nein'
                    : 'No',
          },
          { label: isDe ? 'EU-/UK-Vertreter' : 'EU/UK Representative', value: form.euOrUkRepresentative },
          { label: isDe ? 'Besondere Daten / Zahlungen' : 'Sensitive Data / Payments', value: form.specialDataCategories },
        ],
      },
      {
        stepNum: 3,
        title: isDe ? '3. Angebot, Branche & Fakten' : '3. Offer, Industry & Verified Facts',
        entries: [
          { label: isDe ? 'Genaue Branche' : 'Industry', value: form.industry },
          { label: isDe ? 'Einzugsgebiet' : 'Service Area', value: form.serviceRegion },
          { label: isDe ? 'Gründung / Erfahrung' : 'Founded / Experience', value: form.foundedYear },
          { label: isDe ? 'Belegbare Projektzahl' : 'Verified Project Count', value: form.verifiedProjectCount },
          { label: isDe ? 'Hauptangebot' : 'Main Offer', value: form.mainOffer },
          { label: isDe ? 'Wunschkunden' : 'Target Audience', value: form.targetAudience },
          { label: isDe ? 'Kernleistungen' : 'Core Services', value: form.coreServices },
          { label: 'USP', value: form.uspDifferentiator },
          { label: isDe ? 'Rückmeldezeit (SLA)' : 'Response SLA', value: form.responseSla },
          { label: isDe ? 'Öffnungszeiten' : 'Opening Hours', value: form.openingHours },
          { label: isDe ? 'Notdienst-Nummer' : 'Emergency Phone', value: form.emergencyPhone },
          { label: isDe ? 'Buchungslink' : 'Booking URL', value: form.bookingUrl },
          { label: isDe ? 'Domain & DNS-Zugang' : 'Domain & DNS Access', value: form.domainAndDnsAccess },
          { label: isDe ? 'Google-Unternehmensprofil' : 'Google Business Profile', value: form.googleBusinessProfileUrl },
          { label: isDe ? 'Suchbegriffe & Wettbewerber' : 'Target Keywords & Competitors', value: form.targetKeywordsAndCompetitors },
          { label: isDe ? 'Preise & Garantien' : 'Pricing & Guarantees', value: form.pricingOrGuarantee },
          { label: isDe ? 'Bewertungen' : 'Reviews Source', value: form.existingReviewsSource },
          { label: isDe ? 'Zertifikate & Partner' : 'Certifications & Badges', value: form.certificationsAndBadges },
          { label: isDe ? 'Markenfarben / Stil' : 'Brand Style', value: form.brandColorsOrStyle },
          { label: isDe ? 'Häufige Kundenfragen' : 'Frequent Objections / FAQ', value: form.frequentObjectionsFaq },
          { label: 'Social Media', value: form.socialLinks },
        ],
      },
      {
        stepNum: 4,
        title: isDe ? '4. Team, Referenzen & Kundenstimmen' : '4. Team, Case Studies & Testimonials',
        entries: [
          { label: isDe ? 'Team / Ansprechpartner' : 'Team Members', value: form.teamMembersText },
          { label: isDe ? 'Referenzprojekte' : 'Case Studies', value: form.caseStudiesText },
          { label: isDe ? 'Kundenstimmen' : 'Testimonials', value: form.testimonialsText },
          { label: isDe ? 'Weitere Hinweise' : 'Additional Notes', value: form.extraNotes },
        ],
      },
      {
        stepNum: 5,
        title: isDe ? '5. Hochgeladene Dateien & Medien' : '5. Uploaded Files & Media',
        entries: [
          { label: isDe ? 'Hochgeladene Dateien' : 'Uploaded Files', value: uploadedFilesText },
          { label: isDe ? 'Externer Cloud-Link' : 'External Cloud Link', value: form.externalMediaUrl },
          {
            label: isDe ? 'Bildrechte & Einwilligung' : 'Media Rights & Consent',
            value: form.mediaRightsConfirmed
              ? isDe
                ? 'Bestätigt (Nutzungsrechte & Einwilligungen liegen vor)'
                : 'Confirmed (usage rights & written consent obtained)'
              : isDe
                ? 'Noch nicht bestätigt'
                : 'Not confirmed yet',
          },
        ],
      },
    ];
  }, [form, isDe, uploadedAssets]);

  const downloadSummaryPdf = (refId: string) => {
    const submittedAt = new Date().toLocaleDateString(isDe ? 'de-AT' : 'en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });

    const pdfBytes = generateOnboardingSummaryPdf({
      lang,
      referenceId: refId,
      companyName: form.companyName || normalizedSlug || 'VELTOR',
      submittedAt,
      sections: summarySections,
    });

    const pdfBuffer = new ArrayBuffer(pdfBytes.byteLength);
    new Uint8Array(pdfBuffer).set(pdfBytes);
    const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `VELTOR-Onboarding-${refId}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const optionalStep1FilledCount = useMemo(() => {
    const vals = [
      form.tradeName,
      form.legalForm,
      form.ownerOrRepresentative,
      form.billingEmail,
      form.phone,
      form.whatsapp,
      form.websiteUrl,
      form.uidOrVat,
      form.economicId,
      form.registerNumber,
      form.registerCourtOrPlace,
      form.chamberOrAuthority,
      form.businessPurpose,
      form.professionTitleAndLaw,
      form.liabilityInsurance,
    ];
    return vals.filter((v) => v.trim().length > 0).length;
  }, [form]);

  const tokenExpiryInfo = useMemo(() => {
    if (!tokenExpiresAt) return null;
    const dt = new Date(tokenExpiresAt);
    if (Number.isNaN(dt.getTime())) return null;
    const remainingMs = tokenExpiresAt - Date.now();
    const hoursLeft = Math.max(0, Math.round(remainingMs / (60 * 60 * 1000)));
    const formatted = dt.toLocaleDateString(isDe ? 'de-AT' : 'en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    return {
      formatted,
      hoursLeft,
      isExpiringSoon: remainingMs > 0 && remainingMs < 48 * 60 * 60 * 1000,
    };
  }, [isDe, tokenExpiresAt]);

  const taxLabels = MARKET_TAX_LABELS[form.primaryMarket];
  const privacyHref =
    form.primaryMarket === 'uk'
      ? '/privacy/uk'
      : form.primaryMarket === 'us'
        ? '/privacy/us'
        : isDe
          ? '/privacy/dach'
          : '/privacy/ie';
  const progressPercent = Math.round((step / 6) * 100);
  const stepsMeta = [
    { num: 1, icon: Building2, de: 'Firma (Pflicht)', en: 'Company (Required)', optional: false },
    { num: 2, icon: Shield, de: 'Datenschutz (opt.)', en: 'Privacy (opt.)', optional: true },
    { num: 3, icon: FileText, de: 'Angebot (opt.)', en: 'Offer (opt.)', optional: true },
    { num: 4, icon: Users, de: 'Team (opt.)', en: 'Team (opt.)', optional: true },
    { num: 5, icon: FileImage, de: 'Bilder & Videos', en: 'Photos & Videos', optional: false },
    { num: 6, icon: CheckCircle2, de: 'Absenden', en: 'Review & Submit', optional: false },
  ];

  const inputClass =
    'mt-1.5 block min-h-[48px] w-full border border-stone-rule bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-basalt';
  const textareaClass =
    'mt-1.5 block w-full border border-stone-rule bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-basalt';
  const labelClass = 'block text-xs font-bold uppercase tracking-[0.04em] text-ink';

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-ivory text-ink">
      <SkipLink label={isDe ? 'Direkt zum Formular springen' : 'Skip to form'} />

      {/* Minimal Isolated Basalt Header */}
      <header className="sticky top-0 z-40 border-b border-brass/35 bg-basalt">
        <div className="mx-auto flex min-h-[64px] max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              isDe
                ? `${OPERATOR.brand} Website in neuem Tab öffnen`
                : `Open ${OPERATOR.brand} website in a new tab`
            }
            className="flex min-h-[44px] items-center gap-2.5 text-chalk transition-colors hover:text-brass"
          >
            <img
              src="/favicon.svg"
              alt=""
              width={32}
              height={32}
              className="h-8 w-8 shrink-0 border border-brass/75"
            />
            <div>
              <span className="block font-display text-sm font-extrabold leading-snug tracking-[0.22em]">
                {OPERATOR.brand}
              </span>
              <span className="block font-mono-num text-[11px] leading-snug text-chalk-dim">
                {isDe ? 'GESCHÜTZTES KUNDEN-ONBOARDING' : 'PRIVATE CLIENT ONBOARDING'}
              </span>
            </div>
          </a>

          <div
            role="group"
            aria-label={isDe ? 'Sprache wählen' : 'Select language'}
            className="inline-flex border border-basalt-rule"
          >
            <button
              type="button"
              aria-pressed={isDe}
              onClick={() => setLang('de')}
              className={`min-h-[44px] min-w-[44px] px-3 font-mono-num text-xs font-bold transition-colors ${
                isDe ? 'bg-brass text-basalt' : 'bg-basalt text-chalk-muted hover:text-chalk'
              }`}
            >
              DE
            </button>
            <button
              type="button"
              aria-pressed={!isDe}
              onClick={() => setLang('en')}
              className={`min-h-[44px] min-w-[44px] px-3 font-mono-num text-xs font-bold transition-colors ${
                !isDe ? 'bg-brass text-basalt' : 'bg-basalt text-chalk-muted hover:text-chalk'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      <main id="main-content">
        {authState === 'verifying' && (
          <section className="bg-basalt px-4 py-20 text-chalk sm:px-6" aria-live="polite">
            <div className="mx-auto max-w-xl border border-brass/55 bg-basalt-plaque p-6 shadow-plaque-plate sm:p-10">
              <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.12em] text-brass">
                {isDe ? 'ZUGANGSPRÜFUNG' : 'VERIFYING ACCESS'}
              </p>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-chalk sm:text-3xl">
                {isDe ? 'Einladungslink wird geprüft…' : 'Verifying invite link…'}
              </h1>
              <p className="font-editorial mt-3 text-base leading-relaxed text-chalk-muted">
                {isDe
                  ? 'Einen Moment bitte, Ihr geschützter Zugang wird verifiziert.'
                  : 'One moment while we verify your private onboarding session.'}
              </p>
            </div>
          </section>
        )}

        {authState === 'denied' && (
          <section className="bg-basalt px-4 py-20 text-chalk sm:px-6">
            <div className="mx-auto max-w-xl border border-brass/55 bg-basalt-plaque p-6 shadow-plaque-plate sm:p-10">
              <div className="inline-flex h-10 w-10 items-center justify-center border border-brass/60 text-brass">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-4 font-mono-num text-xs font-semibold uppercase tracking-[0.12em] text-brass">
                {isDe ? 'GESCHÜTZTER KUNDENBEREICH' : 'PRIVATE CLIENT PORTAL'}
              </p>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-chalk sm:text-3xl">
                {deniedReason === 'expired'
                  ? isDe
                    ? 'Dieser Einladungslink ist abgelaufen.'
                    : 'This invite link has expired.'
                  : isDe
                    ? 'Ungültiger oder fehlender Einladungslink.'
                    : 'Invalid or missing invite link.'}
              </h1>
              <p className="font-editorial mt-3 text-base leading-relaxed text-chalk-muted">
                {deniedReason === 'expired'
                  ? isDe
                    ? 'Aus Sicherheitsgründen sind persönliche Onboarding-Links 14 Tage gültig. Schreiben Sie uns kurz per E-Mail — wir senden Ihnen sofort einen neuen Link.'
                    : 'For security reasons, personal onboarding links are valid for 14 days. Send us a quick email and we will issue a fresh invite link right away.'
                  : isDe
                    ? 'Dieses Onboarding-Formular ist ausschließlich über den persönlichen, signierten Kundenlink erreichbar. Fordern Sie bei Bedarf kurz einen neuen Link per E-Mail an.'
                    : 'This onboarding form is only accessible via your personal signed client link. Please request a fresh invite link by email if needed.'}
              </p>
              <div className="mt-6">
                <a
                  href={`mailto:${OPERATOR.email}`}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 bg-brass px-6 text-sm font-extrabold text-basalt transition-colors hover:bg-brass-hover"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{OPERATOR.email}</span>
                </a>
              </div>
            </div>
          </section>
        )}

        {authState === 'authorized' && (
          <>
            {!success && !appendModeRefId && (
              <section className="bg-basalt px-3 py-6 text-chalk sm:px-6 sm:py-8 lg:px-8">
                <div className="mx-auto max-w-5xl border border-brass/55 bg-basalt-plaque">
                  <div className="h-1 w-full bg-brass" aria-hidden="true" />
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-basalt-rule px-4 py-3 font-mono-num text-xs tracking-[0.06em] sm:px-8">
                    <span className="flex items-center gap-2.5 text-brass">
                      <span className="inline-block h-px w-5 bg-brass" aria-hidden="true" />
                      <span>
                        {preset
                          ? isDe
                            ? `PROJEKT-ONBOARDING · ${preset.companyName.toUpperCase()}`
                            : `PROJECT ONBOARDING · ${preset.companyName.toUpperCase()}`
                          : isDe
                            ? 'PERSÖNLICHES PROJEKT-ONBOARDING'
                            : 'PRIVATE PROJECT ONBOARDING'}
                      </span>
                    </span>
                    <span className="inline-flex flex-wrap items-center gap-2 text-chalk-dim">
                      <ShieldCheck className="h-3.5 w-3.5 text-signal-bright" aria-hidden="true" />
                      <span>
                        {isDe
                          ? 'Verschlüsselter Upload · Entwurf lokal gespeichert'
                          : 'Encrypted upload · Draft saved in browser'}
                      </span>
                      {tokenExpiryInfo && (
                        <span
                          className={`inline-flex items-center gap-1 border px-2 py-0.5 ${
                            tokenExpiryInfo.isExpiringSoon
                              ? 'border-brass bg-brass/20 text-brass'
                              : 'border-basalt-rule text-chalk-muted'
                          }`}
                        >
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {isDe
                              ? `Gültig bis ${tokenExpiryInfo.formatted}`
                              : `Valid until ${tokenExpiryInfo.formatted}`}
                          </span>
                        </span>
                      )}
                    </span>
                  </div>

                  {tokenExpiryInfo?.isExpiringSoon && (
                    <div
                      role="status"
                      className="flex flex-wrap items-center justify-between gap-2 border-b border-brass/40 bg-brass/15 px-4 py-2.5 text-xs text-chalk sm:px-8"
                    >
                      <span>
                        {isDe
                          ? `Hinweis: Dieser Einladungslink läuft in weniger als 48 Stunden ab (${tokenExpiryInfo.formatted}). Bitte senden Sie Ihre Angaben rechtzeitig ab oder fordern Sie kurz einen neuen Link an.`
                          : `Notice: This invite link expires in less than 48 hours (${tokenExpiryInfo.formatted}). Please submit soon or request a fresh link.`}
                      </span>
                      <a
                        href={`mailto:${OPERATOR.email}?subject=Neuer%20Onboarding-Link`}
                        className="font-bold text-brass underline"
                      >
                        {OPERATOR.email}
                      </a>
                    </div>
                  )}

                  <div className="p-5 sm:p-8">
                    <h1 className="text-2xl font-extrabold leading-[1.1] tracking-[-0.025em] text-chalk sm:text-3xl">
                      {preset
                        ? isDe
                          ? `Willkommen ${preset.firstName}: Alle Daten, Fotos & Videos für ${preset.companyName} an einem Ort.`
                          : `Welcome ${preset.firstName}: All website facts, photos & videos for ${preset.companyName} in one place.`
                        : isDe
                          ? 'In 2 Minuten starten: Pflichtangaben & Medien für Ihren Website-Aufbau.'
                          : 'Start in 2 minutes: Core details & media for your website build.'}
                    </h1>
                    <p className="font-editorial mt-3 max-w-[68ch] text-base leading-relaxed text-chalk-muted">
                      {isDe
                        ? 'Für den Start genügen 5 Pflichtfelder in Schritt 1. Alle weiteren Angaben (Registerdaten, Angebot, Team) sind optional — je mehr Sie jetzt eintragen, desto weniger Rückfragen haben wir im Kickoff. Ihr Entwurf bleibt auch nach dem Schließen des Tabs erhalten.'
                        : 'Only 5 required fields in Step 1 are needed to get started. All other sections are optional — the more you share now, the fewer follow-up questions we need in kickoff. Your draft stays saved even if you close this tab.'}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {appendModeRefId && !success ? (
              <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
                <div className="border-2 border-basalt bg-ivory-paper p-6 sm:p-10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 bg-brass-soft px-3 py-1.5 font-mono-num text-xs font-bold text-brass-ink">
                      <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{isDe ? 'DATEIEN NACHREICHEN' : 'APPEND FILES'}</span>
                    </span>
                    <span className="font-mono-num text-xs font-bold text-ink">
                      {appendModeRefId}
                    </span>
                  </div>
                  <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                    {isDe
                      ? `Medien zu Referenz ${appendModeRefId} nachreichen`
                      : `Append media to reference ${appendModeRefId}`}
                  </h1>
                  <p className="font-editorial mt-2 text-base leading-relaxed text-body">
                    {isDe
                      ? 'Hochgeladene Dateien oder ein Cloud-Link werden direkt Ihrer bestehenden Einreichung zugeordnet — das Hauptformular muss nicht erneut ausgefüllt werden.'
                      : 'Uploaded files or a cloud link are attached directly to your existing submission — no need to refill the main onboarding form.'}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {UPLOAD_ZONES.map((zone) => {
                      const inputId = `standalone-append-${zone.category}`;
                      return (
                        <label
                          key={zone.category}
                          htmlFor={inputId}
                          className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-basalt bg-white px-3.5 text-xs font-bold text-ink transition-colors hover:bg-stone ${
                            !storageReady ? 'pointer-events-none opacity-50' : ''
                          }`}
                        >
                          <Upload className="h-3.5 w-3.5 text-brass-ink" aria-hidden="true" />
                          <span>{isDe ? zone.titleDe.replace(/^\d+\.\s*/, '') : zone.titleEn.replace(/^\d+\.\s*/, '')}</span>
                          <input
                            id={inputId}
                            type="file"
                            multiple
                            accept={zone.accept}
                            disabled={!storageReady}
                            onChange={(e) => void handleFilesSelected(zone, e, 'append')}
                            className="sr-only"
                          />
                        </label>
                      );
                    })}
                  </div>

                  {uploading.length > 0 && (
                    <ul className="mt-3 space-y-2">
                      {uploading.map((u) => (
                        <li
                          key={u.localId}
                          className={`border p-2.5 text-xs ${
                            u.error
                              ? 'border-loss bg-loss-soft text-loss'
                              : 'border-stone-rule bg-white text-ink'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate font-semibold">{u.fileName}</span>
                            {u.error ? (
                              <button type="button" onClick={() => dismissUploadError(u.localId)} className="font-bold underline">
                                ×
                              </button>
                            ) : (
                              <span className="font-mono-num font-bold">{u.progress}%</span>
                            )}
                          </div>
                          {u.error && <p className="mt-1 text-[11px]">{u.error}</p>}
                        </li>
                      ))}
                    </ul>
                  )}

                  {appendAssets.length > 0 && (
                    <ul className="mt-4 space-y-1.5">
                      {appendAssets.map((asset) => (
                        <li
                          key={asset.objectPath}
                          className="flex items-center justify-between gap-2 border border-signal/40 bg-signal-soft px-2.5 py-2 text-xs text-ink"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            {previewUrls[asset.objectPath] ? (
                              <img
                                src={previewUrls[asset.objectPath]}
                                alt=""
                                className="h-10 w-10 shrink-0 border border-stone-rule object-cover"
                              />
                            ) : (
                              <Check className="h-3.5 w-3.5 shrink-0 text-signal" aria-hidden="true" />
                            )}
                            <span className="truncate font-semibold">{asset.originalName}</span>
                            <span className="shrink-0 font-mono-num text-[11px] text-muted">
                              {formatBytes(asset.sizeBytes)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeUploadedAsset(asset.objectPath)}
                            aria-label={isDe ? `${asset.originalName} entfernen` : `Remove ${asset.originalName}`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-loss hover:bg-loss-soft"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-4">
                    <label htmlFor="standaloneAppendExternalUrl" className={labelClass}>
                      {isDe ? 'Optionaler Cloud-Link (Google Drive / Dropbox / WeTransfer)' : 'Optional Cloud Link (Google Drive / Dropbox / WeTransfer)'}
                    </label>
                    <input
                      id="standaloneAppendExternalUrl"
                      type="url"
                      placeholder="https://drive.google.com/..."
                      value={appendExternalUrl}
                      onChange={(e) => setAppendExternalUrl(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <label
                    htmlFor="standaloneAppendRights"
                    className="mt-4 flex cursor-pointer items-start gap-2.5 border border-basalt bg-white p-3.5 text-xs text-ink"
                  >
                    <input
                      id="standaloneAppendRights"
                      type="checkbox"
                      checked={appendRightsConfirmed}
                      onChange={(e) => setAppendRightsConfirmed(e.target.checked)}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-basalt"
                    />
                    <span>
                      {isDe
                        ? 'Ich bestätige, dass die erforderlichen Nutzungsrechte und Einwilligungen (DSGVO Art. 6) für die nachgereichten Medien vorliegen.'
                        : 'I confirm we hold the required usage rights and written consent for all appended media files.'}
                    </span>
                  </label>

                  {appendFeedback && (
                    <div
                      role="status"
                      className={`mt-4 border-l-4 p-3 text-xs font-semibold ${
                        appendFeedback.ok
                          ? 'border-signal bg-signal-soft text-signal'
                          : 'border-loss bg-loss-soft text-loss'
                      }`}
                    >
                      {appendFeedback.text}
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-stone-rule pt-5">
                    <button
                      type="button"
                      onClick={() => {
                        setAppendFeedback(null);
                        setAppendModeRefId(null);
                      }}
                      className="inline-flex min-h-[44px] items-center gap-2 border border-stone-rule bg-white px-4 text-xs font-bold text-ink hover:border-basalt"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isDe ? 'Zurück zum Formular' : 'Back to form'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={appendSubmitting}
                      onClick={() => void handleAppendMediaSubmit(appendModeRefId)}
                      className="inline-flex min-h-[52px] items-center gap-2 bg-brass px-6 text-xs font-extrabold text-basalt hover:bg-brass-hover disabled:opacity-50"
                    >
                      <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {appendSubmitting
                          ? isDe
                            ? 'Wird gespeichert…'
                            : 'Saving…'
                          : isDe
                            ? 'Nachgereichte Medien speichern'
                            : 'Save appended media'}
                      </span>
                    </button>
                  </div>
                </div>
              </section>
            ) : success ? (
              <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
                <div className="border-2 border-basalt bg-ivory-paper p-6 sm:p-10">
                  <div className="inline-flex items-center gap-2 bg-signal-soft px-3 py-1.5 font-mono-num text-xs font-bold text-signal">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{isDe ? 'ERFOLGREICH ÜBERMITTELT' : 'SUBMISSION RECEIVED'}</span>
                  </div>
                  <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                    {isDe
                      ? 'Vielen Dank! Ihre Onboarding-Daten wurden sicher gespeichert.'
                      : 'Thank you! Your onboarding package has been saved securely.'}
                  </h1>
                  <p className="font-editorial mt-3 text-base leading-relaxed text-body">
                    {isDe
                      ? 'Wir prüfen Ihre Angaben, Rechtstexte und Medien jetzt zeitnah und melden uns mit dem konkreten Zeitplan sowie eventuellen Rückfragen.'
                      : 'We will review your legal details, copy brief, and uploaded media promptly and follow up with your build timeline and any open questions.'}{' '}
                    {success.clientEmailSent === true
                      ? isDe
                        ? `Eine Eingangsbestätigung wurde an ${form.email} gesendet.`
                        : `A confirmation email has been sent to ${form.email}.`
                      : isDe
                        ? 'Bitte notieren Sie sich Ihre Referenz-ID oder laden Sie unten die PDF-Zusammenfassung herunter (automatischer E-Mail-Versand war nicht aktiv).'
                        : 'Please note your reference ID or download the PDF summary below (automated confirmation email was not active).'}
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-3 border-y border-stone-rule py-4 sm:grid-cols-3">
                    <div>
                      <span className="block font-mono-num text-[11px] uppercase text-muted">
                        {isDe ? 'Referenz-ID' : 'Reference ID'}
                      </span>
                      <span className="mt-1 block font-mono-num text-sm font-bold text-ink">
                        {success.referenceId}
                      </span>
                    </div>
                    <div>
                      <span className="block font-mono-num text-[11px] uppercase text-muted">
                        {isDe ? 'Hochgeladene Dateien' : 'Uploaded files'}
                      </span>
                      <span className="mt-1 block font-mono-num text-sm font-bold text-signal">
                        {success.assetCount}
                      </span>
                    </div>
                    <div>
                      <span className="block font-mono-num text-[11px] uppercase text-muted">
                        {isDe ? 'Nächster Schritt' : 'Next step'}
                      </span>
                      <span className="mt-1 block font-mono-num text-sm font-bold text-ink">
                        {isDe ? 'Zeitnah nach Prüfung' : 'Promptly after review'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={OPERATOR.calLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[52px] items-center justify-center gap-2 bg-brass px-6 text-xs font-extrabold text-basalt transition-colors hover:bg-brass-hover"
                    >
                      <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {isDe ? '15-Min.-Kickoff-Termin buchen' : 'Book 15-min Kickoff Call'}
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={() => downloadSummaryPdf(success.referenceId)}
                      className="inline-flex min-h-[52px] items-center justify-center gap-2 border-2 border-basalt bg-basalt px-6 text-xs font-extrabold text-ivory transition-colors hover:bg-basalt-raised"
                    >
                      <Download className="h-4 w-4 text-brass" aria-hidden="true" />
                      <span>
                        {isDe
                          ? 'Zusammenfassung als PDF herunterladen'
                          : 'Download Summary as PDF'}
                      </span>
                    </button>
                  </div>

                  {/* Real Append-Media Flow attached to the exact same Reference ID */}
                  <div className="mt-8 border-t border-stone-rule pt-6">
                    <h2 className="text-base font-extrabold text-ink">
                      {isDe
                        ? `Weitere Fotos, Videos oder Cloud-Link zu ${success.referenceId} nachreichen`
                        : `Append additional photos, videos, or cloud link to ${success.referenceId}`}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-body">
                      {isDe
                        ? 'Nachgereichte Dateien werden direkt Ihrer bestehenden Referenz zugeordnet (kein doppelter Datensatz). Alternativ senden Sie Dateien jederzeit mit Ihrer Referenz-ID an '
                        : 'Additional files are attached directly to your existing reference (no duplicate submission). You can also email files with your reference ID to '}
                      <a href={`mailto:${OPERATOR.email}?subject=${encodeURIComponent(`Nachreichung ${success.referenceId}`)}`} className="font-bold text-brass-ink underline">
                        {OPERATOR.email}
                      </a>
                      .
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {UPLOAD_ZONES.map((zone) => {
                        const inputId = `append-upload-${zone.category}`;
                        return (
                          <label
                            key={zone.category}
                            htmlFor={inputId}
                            className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-basalt bg-white px-3.5 text-xs font-bold text-ink transition-colors hover:bg-stone ${
                              !storageReady ? 'pointer-events-none opacity-50' : ''
                            }`}
                          >
                            <Upload className="h-3.5 w-3.5 text-brass-ink" aria-hidden="true" />
                            <span>{isDe ? zone.titleDe.replace(/^\d+\.\s*/, '') : zone.titleEn.replace(/^\d+\.\s*/, '')}</span>
                            <input
                              id={inputId}
                              type="file"
                              multiple
                              accept={zone.accept}
                              disabled={!storageReady}
                              onChange={(e) => void handleFilesSelected(zone, e, 'append')}
                              className="sr-only"
                            />
                          </label>
                        );
                      })}
                    </div>

                    {appendAssets.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {appendAssets.map((asset) => (
                          <li
                            key={asset.objectPath}
                            className="flex items-center justify-between gap-2 border border-signal/40 bg-signal-soft px-2.5 py-2 text-xs text-ink"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              {previewUrls[asset.objectPath] ? (
                                <img
                                  src={previewUrls[asset.objectPath]}
                                  alt=""
                                  className="h-9 w-9 shrink-0 border border-stone-rule object-cover"
                                />
                              ) : (
                                <Check className="h-3.5 w-3.5 shrink-0 text-signal" aria-hidden="true" />
                              )}
                              <span className="truncate font-semibold">{asset.originalName}</span>
                              <span className="shrink-0 font-mono-num text-[11px] text-muted">
                                {formatBytes(asset.sizeBytes)}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeUploadedAsset(asset.objectPath)}
                              aria-label={isDe ? `${asset.originalName} entfernen` : `Remove ${asset.originalName}`}
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-loss hover:bg-loss-soft"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-4">
                      <label htmlFor="appendExternalUrl" className={labelClass}>
                        {isDe ? 'Optionaler Cloud-Link (Google Drive / Dropbox / WeTransfer)' : 'Optional Cloud Link (Google Drive / Dropbox / WeTransfer)'}
                      </label>
                      <input
                        id="appendExternalUrl"
                        type="url"
                        placeholder="https://drive.google.com/..."
                        value={appendExternalUrl}
                        onChange={(e) => setAppendExternalUrl(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <label
                      htmlFor="appendRightsConfirmed"
                      className="mt-3 flex cursor-pointer items-start gap-2.5 border border-stone-rule bg-white p-3 text-xs text-ink"
                    >
                      <input
                        id="appendRightsConfirmed"
                        type="checkbox"
                        checked={appendRightsConfirmed}
                        onChange={(e) => setAppendRightsConfirmed(e.target.checked)}
                        className="mt-0.5 h-5 w-5 shrink-0 accent-basalt"
                      />
                      <span>
                        {isDe
                          ? 'Ich bestätige Nutzungsrechte und Einwilligungen (DSGVO Art. 6) für die nachgereichten Medien.'
                          : 'I confirm usage rights and written consent for the appended media files.'}
                      </span>
                    </label>

                    {appendFeedback && (
                      <div
                        role="status"
                        className={`mt-3 border-l-4 p-3 text-xs font-semibold ${
                          appendFeedback.ok
                            ? 'border-signal bg-signal-soft text-signal'
                            : 'border-loss bg-loss-soft text-loss'
                        }`}
                      >
                        {appendFeedback.text}
                      </div>
                    )}

                    <div className="mt-4">
                      <button
                        type="button"
                        disabled={appendSubmitting}
                        onClick={() => void handleAppendMediaSubmit(success.referenceId)}
                        className="inline-flex min-h-[44px] items-center gap-2 bg-basalt px-5 text-xs font-extrabold text-ivory hover:bg-basalt-raised disabled:opacity-50"
                      >
                        <Upload className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
                        <span>
                          {appendSubmitting
                            ? isDe
                              ? 'Wird hinzugefügt…'
                              : 'Appending…'
                            : isDe
                              ? 'Nachgereichte Medien speichern'
                              : 'Save appended media'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            ) : (
              <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
                {previousSubmission && (
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-2 border-signal bg-signal-soft px-4 py-3.5 text-xs text-ink">
                    <div>
                      <strong className="text-signal">
                        {isDe
                          ? `Bereits übermittelt (Referenz ${previousSubmission.referenceId})`
                          : `Already submitted (Reference ${previousSubmission.referenceId})`}
                      </strong>
                      <p className="mt-0.5 text-body">
                        {isDe
                          ? 'Möchten Sie noch Fotos, Videos oder einen Cloud-Link nachreichen? Öffnen Sie den Nachreich-Modus für diese Referenz, ohne das Formular erneut auszufüllen.'
                          : 'Need to send more photos, videos, or a cloud link? Open the append view for this reference without refilling the form.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAppendFeedback(null);
                        setAppendModeRefId(previousSubmission.referenceId);
                      }}
                      className="inline-flex min-h-[44px] shrink-0 items-center border border-basalt bg-basalt px-4 text-xs font-bold text-ivory hover:bg-basalt-raised"
                    >
                      {isDe ? 'Dateien zu dieser Referenz nachreichen' : 'Append files to this reference'}
                    </button>
                  </div>
                )}

                {!previousSubmission && (
                  <details className="mb-5 border border-stone-rule bg-white">
                    <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-2 px-4 py-2.5 text-xs font-bold text-body hover:text-ink">
                      <span>
                        {isDe
                          ? 'Bereits auf einem anderen Gerät abgeschickt? Dateien zu bestehender Referenz-ID nachreichen'
                          : 'Already submitted on another device? Append files to an existing reference ID'}
                      </span>
                      <span className="font-mono-num text-[11px] text-brass-ink">
                        {isDe ? 'Nachreichen' : 'Append'}
                      </span>
                    </summary>
                    <div className="flex flex-wrap items-end gap-3 border-t border-stone-rule p-4">
                      <div className="min-w-[220px] flex-1">
                        <label htmlFor="manualRefInput" className={labelClass}>
                          {isDe ? 'Bestehende Referenz-ID (z. B. OB-2027-A1B2C3D4)' : 'Existing Reference ID (e.g. OB-2027-A1B2C3D4)'}
                        </label>
                        <input
                          id="manualRefInput"
                          type="text"
                          placeholder="OB-2027-..."
                          value={manualRefInput}
                          onChange={(e) => {
                            setManualRefInput(e.target.value.toUpperCase());
                            if (manualRefError) setManualRefError('');
                          }}
                          className={inputClass}
                        />
                        {manualRefError && (
                          <p role="alert" className="mt-1 text-xs font-semibold text-loss">
                            {manualRefError}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const clean = manualRefInput.trim().toUpperCase();
                          if (!ONBOARDING_REF_PATTERN.test(clean)) {
                            setManualRefError(
                              isDe
                                ? 'Bitte gültige Referenz-ID im Format OB-JJJJ-XXXXXXXX eingeben.'
                                : 'Please enter a valid reference ID (format OB-YYYY-XXXXXXXX).'
                            );
                            return;
                          }
                          setManualRefError('');
                          setAppendFeedback(null);
                          setAppendModeRefId(clean);
                        }}
                        className="inline-flex min-h-[48px] items-center border border-basalt bg-basalt px-4 text-xs font-extrabold text-ivory hover:bg-basalt-raised"
                      >
                        {isDe ? 'Nachreich-Modus öffnen' : 'Open append view'}
                      </button>
                    </div>
                  </details>
                )}

                {/* Progress Bar & Step Tabs */}
                <div className="mb-6 border border-stone-rule bg-ivory-paper p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-num text-xs font-bold uppercase tracking-wider text-brass-ink">
                      {isDe ? `SCHRITT ${step} VON 6` : `STEP ${step} OF 6`}
                    </span>
                    <div className="flex flex-wrap items-center gap-3">
                      {hasUnsavedDraft && (
                        showDraftResetConfirm ? (
                          <span className="inline-flex items-center gap-2 text-xs">
                            <span className="font-semibold text-loss">
                              {isDe ? 'Entwurf wirklich löschen?' : 'Delete saved draft?'}
                            </span>
                            <button
                              type="button"
                              onClick={clearDraftCompletely}
                              className="min-h-[36px] border border-loss bg-loss px-2.5 text-xs font-bold text-white"
                            >
                              {isDe ? 'Ja, löschen' : 'Yes, delete'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowDraftResetConfirm(false)}
                              className="min-h-[36px] border border-stone-rule bg-white px-2.5 text-xs font-bold text-ink"
                            >
                              {isDe ? 'Abbrechen' : 'Cancel'}
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setShowDraftResetConfirm(true)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 border border-stone-rule bg-white px-2.5 text-xs font-semibold text-muted hover:border-loss hover:text-loss"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                            <span>{isDe ? 'Entwurf löschen' : 'Clear draft'}</span>
                          </button>
                        )
                      )}
                      <span className="font-mono-num text-xs font-bold text-ink">
                        {progressPercent} %
                      </span>
                    </div>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={isDe ? 'Onboarding-Fortschritt' : 'Onboarding progress'}
                    aria-valuenow={progressPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="mt-2 h-2 w-full bg-stone"
                  >
                    <div
                      className="h-full bg-basalt transition-all duration-200"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                    {stepsMeta.map((s) => {
                      const Icon = s.icon;
                      const isCurrent = step === s.num;
                      const isDone = step > s.num;
                      return (
                        <button
                          key={s.num}
                          type="button"
                          onClick={() => handleStepTabClick(s.num)}
                          className={`flex min-h-[44px] items-center gap-2 border px-2.5 py-2 text-left text-xs font-bold transition-colors ${
                            isCurrent
                              ? 'border-basalt bg-basalt text-ivory'
                              : isDone
                                ? 'border-signal bg-signal-soft text-signal'
                                : 'border-stone-rule bg-white text-body hover:border-basalt'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{isDe ? s.de : s.en}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Engraved Multi-Step Form */}
                <form
                  ref={formCardRef}
                  onSubmit={(e) => e.preventDefault()}
                  noValidate
                  className="border-2 border-basalt bg-ivory-paper p-5 sm:p-8"
                >
                  {/* Honeypot (uncontrolled so it never lives in React state or localStorage drafts) */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="website_hp">Leave empty</label>
                    <input
                      ref={honeypotRef}
                      id="website_hp"
                      name="website_hp"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      defaultValue=""
                    />
                  </div>

                  {stepError && (
                    <div
                      role="alert"
                      aria-live="assertive"
                      className="mb-6 flex items-start gap-2.5 border-l-4 border-loss bg-loss-soft p-4 text-sm font-semibold text-loss"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{stepError}</span>
                    </div>
                  )}

                  {/* STEP 1: COMPANY, ADDRESS, TAX & REGISTER */}
                  {step === 1 && (
                    <div className="space-y-6">
                      <div className="border-b border-stone-rule pb-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                            {isDe
                              ? '1. Pflichtangaben für den Start (ca. 2 Minuten)'
                              : '1. Core Details to Get Started (~2 minutes)'}
                          </h2>
                          <span className="inline-flex items-center border border-brass bg-brass-soft px-2.5 py-1 font-mono-num text-[11px] font-bold text-brass-ink">
                            {isDe ? 'Nur 5 Pflichtfelder' : 'Only 5 required fields'}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-body">
                          {isDe
                            ? 'Nur die mit * markierten 5 Felder sind zwingend erforderlich. Alle weiteren Rechts-, Register- und Kontaktangaben darunter sind optional — unbekannte Punkte klären wir gemeinsam im Kickoff.'
                            : 'Only the 5 fields marked with * are required. All additional legal, register, and contact fields below are optional — we finalize open details together in kickoff.'}
                        </p>
                      </div>

                      {/* CORE 5 REQUIRED FIELDS + MARKET */}
                      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                        <div>
                          <label htmlFor="primaryMarket" className={labelClass}>
                            {isDe ? 'Hauptmarkt / Sitz' : 'Primary Market / HQ'}
                          </label>
                          <select
                            id="primaryMarket"
                            value={form.primaryMarket}
                            onChange={(e) => handleMarketChange(e.target.value as Market)}
                            className={inputClass}
                          >
                            {MARKETS.map((m) => (
                              <option key={m.id} value={m.id}>
                                {isDe ? m.labelDe : m.labelEn}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label htmlFor="companyName" className={labelClass}>
                            {isDe ? 'Vollständiger Firmenname *' : 'Full Legal Company Name *'}
                          </label>
                          <input
                            id="companyName"
                            type="text"
                            required
                            aria-invalid={Boolean(fieldErrors.companyName)}
                            aria-describedby={fieldErrors.companyName ? 'companyName-error' : undefined}
                            autoComplete="organization"
                            placeholder={isDe ? 'z. B. Muster Bau GmbH' : 'e.g. Apex Solar Ltd'}
                            value={form.companyName}
                            onChange={(e) => updateField('companyName', e.target.value)}
                            className={`${inputClass} ${fieldErrors.companyName ? 'border-loss' : ''}`}
                          />
                          {fieldErrors.companyName && (
                            <p id="companyName-error" role="alert" className="mt-1 text-xs font-semibold text-loss">
                              {fieldErrors.companyName}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="email" className={labelClass}>
                            {isDe ? 'Offizielle Kontakt-E-Mail *' : 'Official Contact Email *'}
                          </label>
                          <input
                            id="email"
                            type="email"
                            required
                            aria-invalid={Boolean(fieldErrors.email)}
                            aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                            inputMode="email"
                            autoComplete="email"
                            placeholder="office@firma.at"
                            value={form.email}
                            onChange={(e) => updateField('email', e.target.value)}
                            className={`${inputClass} ${fieldErrors.email ? 'border-loss' : ''}`}
                          />
                          {fieldErrors.email && (
                            <p id="email-error" role="alert" className="mt-1 text-xs font-semibold text-loss">
                              {fieldErrors.email}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-5 md:grid-cols-4">
                        <div className="md:col-span-2">
                          <label htmlFor="street" className={labelClass}>
                            {isDe ? 'Straße & Hausnummer (kein Postfach) *' : 'Street Address (no PO box) *'}
                          </label>
                          <input
                            id="street"
                            type="text"
                            required
                            aria-invalid={Boolean(fieldErrors.street)}
                            aria-describedby={fieldErrors.street ? 'street-error' : undefined}
                            autoComplete="street-address"
                            value={form.street}
                            onChange={(e) => updateField('street', e.target.value)}
                            className={`${inputClass} ${fieldErrors.street ? 'border-loss' : ''}`}
                          />
                          {fieldErrors.street && (
                            <p id="street-error" role="alert" className="mt-1 text-xs font-semibold text-loss">
                              {fieldErrors.street}
                            </p>
                          )}
                        </div>
                        <OnboardingCombobox
                          id="postalCode"
                          lang={lang}
                          required
                          autoComplete="postal-code"
                          inputMode={postalMeta.inputMode}
                          maxLength={postalMeta.maxLength}
                          label={isDe ? 'PLZ *' : 'Postal / Eircode / ZIP *'}
                          value={form.postalCode}
                          onChange={handlePostalChange}
                          onSelectOption={handlePostalOrCitySelect}
                          options={postalOptions}
                          placeholder={postalMeta.placeholder}
                          helperText={postalMeta.helper}
                          errorText={fieldErrors.postalCode || (postalValidation.valid ? undefined : postalValidation.error)}
                          emptyHint={
                            isDe
                              ? 'Nicht in der Liste? Jede gültige PLZ wird direkt übernommen.'
                              : 'Not listed? Any valid postal code is accepted directly.'
                          }
                        />
                        <OnboardingCombobox
                          id="city"
                          lang={lang}
                          required
                          autoComplete="address-level2"
                          maxLength={80}
                          label={isDe ? 'Ort / Stadt *' : 'City *'}
                          value={form.city}
                          onChange={handleCityChange}
                          onSelectOption={handlePostalOrCitySelect}
                          options={cityOptions}
                          placeholder={
                            activeDirectoryMarket === 'de'
                              ? 'z. B. München'
                              : activeDirectoryMarket === 'ch'
                                ? 'z. B. Zürich'
                                : activeDirectoryMarket === 'ie'
                                  ? 'e.g. Dublin'
                                  : activeDirectoryMarket === 'uk'
                                    ? 'e.g. London'
                                    : activeDirectoryMarket === 'us'
                                      ? 'e.g. Austin'
                                      : isDe
                                        ? 'z. B. Wien'
                                        : 'e.g. Vienna'
                          }
                          helperText={
                            isDe
                              ? 'Nur Buchstaben · PLZ wird bei bekannten Orten ergänzt'
                              : 'Letters only · auto-fills postal code for known cities'
                          }
                          errorText={fieldErrors.city || (cityValidation.valid ? undefined : cityValidation.error)}
                          emptyHint={
                            isDe
                              ? 'Nicht in der Liste? Jeder gültige Ortsname wird direkt übernommen.'
                              : 'Not listed? Any valid city name is accepted directly.'
                          }
                        />
                      </div>

                      {(postalCityMismatch || cityTypoSuggestion) && (
                        <div
                          role="status"
                          className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-brass bg-brass-soft px-4 py-3 text-xs text-ink"
                        >
                          {postalCityMismatch ? (
                            <>
                              <span>
                                {isDe
                                  ? `Hinweis: Die PLZ ${postalCityMismatch.postalCode} gehört laut Verzeichnis zu „${postalCityMismatch.city}“${postalCityMismatch.region ? ` (${postalCityMismatch.region})` : ''}.`
                                  : `Note: Postal code ${postalCityMismatch.postalCode} corresponds to "${postalCityMismatch.city}"${postalCityMismatch.region ? ` (${postalCityMismatch.region})` : ''}.`}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateField('city', postalCityMismatch.city)}
                                className="inline-flex min-h-[44px] items-center border border-basalt bg-basalt px-3 font-bold text-ivory hover:bg-basalt-raised"
                              >
                                {isDe
                                  ? `„${postalCityMismatch.city}“ übernehmen`
                                  : `Use "${postalCityMismatch.city}"`}
                              </button>
                            </>
                          ) : (
                            cityTypoSuggestion && (
                              <>
                                <span>
                                  {isDe
                                    ? `Meinten Sie „${cityTypoSuggestion.city}“?`
                                    : `Did you mean "${cityTypoSuggestion.city}"?`}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => applyPostalCityEntry(cityTypoSuggestion, false)}
                                  className="inline-flex min-h-[44px] items-center border border-basalt bg-basalt px-3 font-bold text-ivory hover:bg-basalt-raised"
                                >
                                  {isDe
                                    ? `„${cityTypoSuggestion.city}“ (${cityTypoSuggestion.postalCode}) übernehmen`
                                    : `Use "${cityTypoSuggestion.city}" (${cityTypoSuggestion.postalCode})`}
                                </button>
                              </>
                            )
                          )}
                        </div>
                      )}

                      {/* QUICK-START PATH: SKIP OPTIONAL STEPS 2–4 */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border border-brass/70 bg-brass-soft px-4 py-3.5">
                        <div className="max-w-xl text-xs leading-relaxed text-ink">
                          <strong className="inline-flex items-center gap-1.5 text-brass-ink">
                            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isDe ? 'Wenig Zeit? Schnellstart nutzen' : 'Short on time? Use Quick Start'}</span>
                          </strong>
                          <p className="mt-0.5 text-body">
                            {isDe
                              ? 'Überspringen Sie die optionalen Schritte 2–4 und gehen Sie direkt zu Medien & Absenden. Je mehr Sie jedoch vorab ergänzen, desto weniger Rückfragen gibt es im Kickoff.'
                              : 'Skip optional Steps 2–4 and jump straight to Media & Submit. The more details you add now, the fewer follow-up questions we need in kickoff.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleQuickStartJump}
                          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 border border-basalt bg-white px-4 text-xs font-extrabold text-ink transition-colors hover:bg-basalt hover:text-ivory"
                        >
                          <span>{isDe ? 'Direkt zu Medien & Absenden' : 'Jump to Media & Submit'}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      {/* COLLAPSIBLE OPTIONAL LEGAL, REGISTER & EXTENDED CONTACT FIELDS */}
                      <details
                        open={optionalStep1FilledCount > 0}
                        className="border border-stone-rule bg-white"
                      >
                        <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-extrabold text-ink hover:bg-ivory">
                          <span>
                            {isDe
                              ? 'Optionale Angaben, falls bekannt (Telefon, Website, UID, Register, Kammer)'
                              : 'Optional details, if known (Phone, Website, VAT/UID, Register, Chamber)'}
                          </span>
                          <span className="shrink-0 border border-stone-rule bg-ivory px-2.5 py-0.5 font-mono-num text-[11px] font-bold text-brass-ink">
                            {optionalStep1FilledCount > 0
                              ? isDe
                                ? `${optionalStep1FilledCount} ausgefüllt`
                                : `${optionalStep1FilledCount} filled`
                              : isDe
                                ? 'Optional · aufklappen'
                                : 'Optional · expand'}
                          </span>
                        </summary>

                        <div className="space-y-6 border-t border-stone-rule p-4 sm:p-5">
                          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <OnboardingCombobox
                              id="websiteLanguages"
                              lang={lang}
                              label={isDe ? 'Sprache(n) der Website' : 'Website Language(s)'}
                              value={form.websiteLanguages}
                              onChange={(val) => updateField('websiteLanguages', val)}
                              options={WEBSITE_LANGUAGE_OPTIONS}
                              placeholder={isDe ? 'Tippen oder auswählen...' : 'Type or select...'}
                            />

                            <div>
                              <span className={labelClass}>
                                {isDe ? 'Kundentyp' : 'Customer Model'}
                              </span>
                              <div className="mt-1.5 grid grid-cols-3 gap-2">
                                {(['b2b', 'b2c', 'mixed'] as const).map((mode) => (
                                  <button
                                    key={mode}
                                    type="button"
                                    aria-pressed={form.b2cOrB2b === mode}
                                    onClick={() => updateField('b2cOrB2b', mode)}
                                    className={`min-h-[48px] border text-xs font-bold uppercase transition-colors ${
                                      form.b2cOrB2b === mode
                                        ? 'border-basalt bg-basalt text-brass'
                                        : 'border-stone-rule bg-white text-ink hover:border-basalt'
                                    }`}
                                  >
                                    {mode === 'mixed' ? (isDe ? 'Beides' : 'Both') : mode.toUpperCase()}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div>
                            <span className={labelClass}>
                              {isDe ? 'Zielmärkte (Mehrfachauswahl)' : 'Target Markets (select all that apply)'}
                            </span>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {MARKETS.map((m) => {
                                const selected = form.targetMarkets.includes(m.id);
                                return (
                                  <button
                                    key={m.id}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() => toggleTargetMarket(m.id)}
                                    className={`inline-flex min-h-[44px] items-center gap-1.5 border px-3 text-xs font-bold transition-colors ${
                                      selected
                                        ? 'border-basalt bg-basalt text-ivory'
                                        : 'border-stone-rule bg-white text-body hover:border-basalt'
                                    }`}
                                  >
                                    {selected && <Check className="h-3.5 w-3.5 text-brass" aria-hidden="true" />}
                                    <span>{m.id.toUpperCase()}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                            <div>
                              <label htmlFor="tradeName" className={labelClass}>
                                {isDe ? 'Marken-/Geschäftsbezeichnung' : 'Trading / Brand Name'}
                              </label>
                              <input
                                id="tradeName"
                                type="text"
                                value={form.tradeName}
                                onChange={(e) => updateField('tradeName', e.target.value)}
                                className={inputClass}
                              />
                            </div>
                            <OnboardingCombobox
                              id="legalForm"
                              lang={lang}
                              label={isDe ? 'Rechtsform' : 'Legal Form'}
                              value={form.legalForm}
                              onChange={(val) => updateField('legalForm', val)}
                              options={LEGAL_FORMS_BY_MARKET[form.primaryMarket]}
                              placeholder={
                                isDe
                                  ? 'z. B. GmbH, e.U., Einzelunternehmen'
                                  : 'e.g. Ltd, LLC, Sole Trader'
                              }
                            />
                            <div>
                              <label htmlFor="ownerOrRepresentative" className={labelClass}>
                                {isDe ? 'Geschäftsführer / Inhaber' : 'Managing Director / Owner'}
                              </label>
                              <input
                                id="ownerOrRepresentative"
                                type="text"
                                autoComplete="name"
                                value={form.ownerOrRepresentative}
                                onChange={(e) => updateField('ownerOrRepresentative', e.target.value)}
                                className={inputClass}
                              />
                            </div>
                            <OnboardingCombobox
                              id="country"
                              lang={lang}
                              autoComplete="country-name"
                              label={isDe ? 'Land' : 'Country'}
                              value={form.country}
                              onChange={(val) => updateField('country', val)}
                              onSelectOption={handleCountrySelect}
                              options={countryOptions}
                              placeholder={isDe ? 'Land wählen oder tippen...' : 'Select or type country...'}
                            />
                            <div>
                              <label htmlFor="phone" className={labelClass}>
                                {isDe ? 'Telefonnummer (Impressum & Click-to-Call)' : 'Business Phone'}
                              </label>
                              <input
                                id="phone"
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                placeholder="+43 1 234 56 78"
                                value={form.phone}
                                onChange={(e) => updateField('phone', e.target.value)}
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label htmlFor="websiteUrl" className={labelClass}>
                                {isDe ? 'Aktuelle Website / Wunsch-Domain' : 'Current Website / Target Domain'}
                              </label>
                              <input
                                id="websiteUrl"
                                type="url"
                                inputMode="url"
                                placeholder="https://www.beispiel.at"
                                value={form.websiteUrl}
                                onChange={(e) => updateField('websiteUrl', e.target.value)}
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label htmlFor="billingEmail" className={labelClass}>
                                {isDe ? 'Rechnungs-E-Mail (falls abweichend)' : 'Billing Email (if different)'}
                              </label>
                              <input
                                id="billingEmail"
                                type="email"
                                inputMode="email"
                                value={form.billingEmail}
                                onChange={(e) => updateField('billingEmail', e.target.value)}
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label htmlFor="whatsapp" className={labelClass}>
                                {isDe ? 'WhatsApp Business (optional)' : 'WhatsApp Business (optional)'}
                              </label>
                              <input
                                id="whatsapp"
                                type="tel"
                                inputMode="tel"
                                value={form.whatsapp}
                                onChange={(e) => updateField('whatsapp', e.target.value)}
                                className={inputClass}
                              />
                            </div>
                          </div>

                          <div className="border-t border-stone-rule pt-5">
                            <p className="font-mono-num text-xs font-bold uppercase tracking-wider text-brass-ink">
                              {isDe ? 'UID, REGISTER, KAMMER & VERSICHERUNG (OPTIONAL)' : 'VAT / UID, REGISTER, CHAMBER & INSURANCE (OPTIONAL)'}
                            </p>
                            <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
                              <div>
                                <label htmlFor="uidOrVat" className={labelClass}>
                                  {isDe ? taxLabels.uidDe : taxLabels.uidEn}
                                </label>
                                <input
                                  id="uidOrVat"
                                  type="text"
                                  placeholder={taxLabels.uidPlaceholder}
                                  value={form.uidOrVat}
                                  onChange={(e) => updateField('uidOrVat', e.target.value)}
                                  className={inputClass}
                                />
                              </div>
                              {form.primaryMarket === 'de' && (
                                <div>
                                  <label htmlFor="economicId" className={labelClass}>
                                    {isDe ? 'Wirtschafts-IdNr. (W-IdNr., falls bekannt)' : 'Economic ID (W-IdNr., if issued)'}
                                  </label>
                                  <input
                                    id="economicId"
                                    type="text"
                                    placeholder="DE123456789-00001"
                                    value={form.economicId}
                                    onChange={(e) => updateField('economicId', e.target.value)}
                                    className={inputClass}
                                  />
                                </div>
                              )}
                              <div>
                                <label htmlFor="registerNumber" className={labelClass}>
                                  {isDe ? taxLabels.regNumDe : taxLabels.regNumEn}
                                </label>
                                <input
                                  id="registerNumber"
                                  type="text"
                                  placeholder={taxLabels.regNumPlaceholder}
                                  value={form.registerNumber}
                                  onChange={(e) => updateField('registerNumber', e.target.value)}
                                  className={inputClass}
                                />
                              </div>
                              <OnboardingCombobox
                                id="registerCourtOrPlace"
                                lang={lang}
                                label={isDe ? taxLabels.regCourtDe : taxLabels.regCourtEn}
                                value={form.registerCourtOrPlace}
                                onChange={(val) => updateField('registerCourtOrPlace', val)}
                                options={REGISTER_COURTS_BY_MARKET[form.primaryMarket]}
                                placeholder={taxLabels.regCourtPlaceholder}
                              />
                              <OnboardingCombobox
                                id="chamberOrAuthority"
                                lang={lang}
                                label={isDe ? taxLabels.chamberDe : taxLabels.chamberEn}
                                value={form.chamberOrAuthority}
                                onChange={(val) => updateField('chamberOrAuthority', val)}
                                options={CHAMBERS_BY_MARKET[form.primaryMarket]}
                                placeholder={isDe ? 'Tippen oder auswählen...' : 'Type or select...'}
                              />
                              <OnboardingCombobox
                                id="businessPurpose"
                                lang={lang}
                                label={
                                  isDe
                                    ? 'Unternehmensgegenstand (AT nach § 25 MedienG)'
                                    : 'Business Activity / Object'
                                }
                                value={form.businessPurpose}
                                onChange={(val) => updateField('businessPurpose', val)}
                                onSelectOption={handleBusinessPurposeSelect}
                                options={businessPurposeOptions}
                                placeholder={
                                  isDe
                                    ? 'Branche/Tätigkeit tippen oder wählen...'
                                    : 'Type or select business activity...'
                                }
                                helperText={
                                  isDe
                                    ? 'Übernimmt die passende Branche in Schritt 3 automatisch.'
                                    : 'Auto-fills matching industry in Step 3.'
                                }
                              />
                              <OnboardingCombobox
                                id="professionTitleAndLaw"
                                lang={lang}
                                label={
                                  isDe
                                    ? 'Reglementierter Beruf & Berufsrecht (falls zutreffend)'
                                    : 'Regulated Profession & Rules (if applicable)'
                                }
                                value={form.professionTitleAndLaw}
                                onChange={(val) => updateField('professionTitleAndLaw', val)}
                                options={PROFESSION_LAW_OPTIONS}
                                placeholder={
                                  isDe
                                    ? 'Tippen oder wählen (z. B. GewO, ÄrzteG, HwO)...'
                                    : 'Type or select (e.g. IMC, GMC, Law Society)...'
                                }
                              />
                              <div>
                                <label htmlFor="liabilityInsurance" className={labelClass}>
                                  {isDe
                                    ? 'Berufshaftpflicht (Versicherer, Deckungssumme, Geltungsbereich)'
                                    : 'Professional Indemnity Insurance (Insurer, Coverage, Scope)'}
                                </label>
                                <input
                                  id="liabilityInsurance"
                                  type="text"
                                  placeholder={isDe ? 'z. B. Wiener Städtische, 5 Mio. EUR, EU-weit' : 'e.g. Allianz, EUR 5M coverage, EU-wide'}
                                  value={form.liabilityInsurance}
                                  onChange={(e) => updateField('liabilityInsurance', e.target.value)}
                                  className={inputClass}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </details>
                    </div>
                  )}

                  {/* STEP 2: PRIVACY, TOOLS & OUTREACH */}
                  {step === 2 && (
                    <div className="space-y-6">
                      <div className="border-b border-stone-rule pb-4">
                        <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                          {isDe
                            ? '2. Datenschutz, Tools, Hosting & Outreach'
                            : '2. Privacy, Existing Tools, Hosting & Outreach'}
                        </h2>
                        <p className="mt-1 text-sm text-body">
                          {isDe
                            ? 'Damit Ihre Datenschutzerklärung, Consent-Einstellungen und alle Auftragsverarbeiter zu 100 % zu Ihrem echten Tech-Stack passen.'
                            : 'Ensures your Privacy Policy, consent banner, and sub-processor disclosures match your real tech stack.'}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                          <label htmlFor="dpoAppointed" className={labelClass}>
                            {isDe ? 'Datenschutzbeauftragter (DSB) benannt?' : 'Data Protection Officer (DPO) appointed?'}
                          </label>
                          <select
                            id="dpoAppointed"
                            value={form.dpoAppointed}
                            onChange={(e) =>
                              updateField('dpoAppointed', e.target.value as 'no' | 'yes' | 'unknown')
                            }
                            className={inputClass}
                          >
                            <option value="no">{isDe ? 'Nein' : 'No'}</option>
                            <option value="yes">{isDe ? 'Ja' : 'Yes'}</option>
                            <option value="unknown">{isDe ? 'Unklar / bitte prüfen' : 'Not sure'}</option>
                          </select>
                        </div>
                        {form.dpoAppointed === 'yes' && (
                          <div>
                            <label htmlFor="dpoContact" className={labelClass}>
                              {isDe ? 'Name & Kontakt des DSB' : 'DPO Name & Contact'}
                            </label>
                            <input
                              id="dpoContact"
                              type="text"
                              value={form.dpoContact}
                              onChange={(e) => updateField('dpoContact', e.target.value)}
                              className={inputClass}
                            />
                          </div>
                        )}
                        <OnboardingCombobox
                          id="hostingProvider"
                          lang={lang}
                          label={isDe ? 'Aktueller Domain-/Hosting-Anbieter' : 'Current Domain / Hosting Provider'}
                          value={form.hostingProvider}
                          onChange={(val) => updateField('hostingProvider', val)}
                          options={HOSTING_PROVIDER_OPTIONS}
                          placeholder={isDe ? 'Anbieter tippen oder wählen...' : 'Type or select provider...'}
                        />
                        <div>
                          <label htmlFor="outreachPlanned" className={labelClass}>
                            {isDe ? 'Newsletter oder E-Mail-Outreach geplant?' : 'Newsletter or Email Outreach planned?'}
                          </label>
                          <select
                            id="outreachPlanned"
                            value={form.outreachPlanned}
                            onChange={(e) =>
                              updateField('outreachPlanned', e.target.value as 'no' | 'yes' | 'unknown')
                            }
                            className={inputClass}
                          >
                            <option value="no">{isDe ? 'Nein' : 'No'}</option>
                            <option value="yes">{isDe ? 'Ja' : 'Yes'}</option>
                            <option value="unknown">{isDe ? 'Später eventuell' : 'Maybe later'}</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="euOrUkRepresentative" className={labelClass}>
                            {isDe ? 'EU-/UK-Vertreter Art. 27 (nur falls Sitz außerhalb EU/UK)' : 'EU/UK Art. 27 Representative (if outside EU/UK)'}
                          </label>
                          <input
                            id="euOrUkRepresentative"
                            type="text"
                            value={form.euOrUkRepresentative}
                            onChange={(e) => updateField('euOrUkRepresentative', e.target.value)}
                            className={inputClass}
                          />
                        </div>
                        <OnboardingCombobox
                          id="specialDataCategories"
                          lang={lang}
                          label={
                            isDe
                              ? 'Besondere Daten / Zahlungen (z. B. Gesundheitsdaten Art. 9, HIPAA, Stripe)'
                              : 'Sensitive Data / Payments (e.g. Health Art. 9, HIPAA, Stripe)'
                          }
                          value={form.specialDataCategories}
                          onChange={(val) => updateField('specialDataCategories', val)}
                          options={isDe ? SPECIAL_DATA_OPTIONS_DE : SPECIAL_DATA_OPTIONS_EN}
                          placeholder={isDe ? 'Tippen oder auswählen...' : 'Type or select...'}
                        />
                      </div>

                      <div>
                        <label htmlFor="existingTools" className={labelClass}>
                          {isDe
                            ? 'Alle eingesetzten Tools, Tracker & Dienstleister (CRM, Ads, Kalender, Mail)'
                            : 'All Used Tools, Trackers & Processors (CRM, Ads, Calendar, Email)'}
                        </label>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {COMMON_TOOLS_CHIPS.map((tool) => {
                            const active = form.existingTools
                              .split(',')
                              .some((item) => item.trim().toLowerCase() === tool.toLowerCase());
                            return (
                              <button
                                key={tool}
                                type="button"
                                aria-pressed={active}
                                onClick={() => toggleCsvChip('existingTools', tool)}
                                className={`inline-flex min-h-[44px] items-center gap-1.5 border px-3 text-xs font-bold transition-colors ${
                                  active
                                    ? 'border-basalt bg-basalt text-ivory'
                                    : 'border-stone-rule bg-white text-body hover:border-basalt'
                                }`}
                              >
                                {active && <Check className="h-3.5 w-3.5 text-brass" aria-hidden="true" />}
                                <span>{tool}</span>
                              </button>
                            );
                          })}
                        </div>
                        <textarea
                          id="existingTools"
                          rows={3}
                          placeholder={
                            isDe
                              ? 'Oben anklicken oder weitere Tools eintippen (z. B. HubSpot, Pipedrive, Doctolib, Brevo)'
                              : 'Click above or type additional tools (e.g. HubSpot, Pipedrive, Cal.com, Stripe)'
                          }
                          value={form.existingTools}
                          onChange={(e) => updateField('existingTools', e.target.value)}
                          className={textareaClass}
                        />
                      </div>
                    </div>
                  )}

                  {/* STEP 3: OFFER, NICHE & VERIFIED CONVERSION FACTS */}
                  {step === 3 && (
                    <div className="space-y-6">
                      <div className="border-b border-stone-rule pb-4">
                        <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                          {isDe
                            ? '3. Angebot, Branche & belegbare Conversion-Fakten'
                            : '3. Offer, Industry & Verified Conversion Facts'}
                        </h2>
                        <p className="mt-1 text-sm text-body">
                          {isDe
                            ? 'Wir erfinden niemals Zahlen, Bewertungen oder Garantien. Alles, was Sie hier belegen, macht Ihre Website maximal überzeugend.'
                            : 'We never fabricate stats, reviews, or guarantees. Every real fact you enter here directly lifts your conversion rate.'}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                          <OnboardingCombobox
                            id="industry"
                            lang={lang}
                            label={isDe ? 'Genaue Branche' : 'Exact Industry'}
                            value={form.industry}
                            onChange={(val) => updateField('industry', val)}
                            onSelectOption={handleIndustrySelect}
                            options={industryOptions}
                            placeholder={
                              isDe
                                ? 'Branche tippen oder wählen (z. B. Solar, Klinik, Andere)...'
                                : 'Type or select industry (e.g. Solar, Clinic, Other)...'
                            }
                            helperText={
                              isDe
                                ? 'Ergänzt bei Bedarf auch den Unternehmensgegenstand.'
                                : 'Also auto-fills Business Activity if still blank.'
                            }
                          />
                          {isOtherIndustry && (
                            <div className="mt-2.5 border-l-2 border-brass bg-white p-3">
                              <label htmlFor="industryOtherDetail" className={labelClass}>
                                {isDe
                                  ? 'Andere Branche kurz benennen (optional)'
                                  : 'Specify custom industry (optional)'}
                              </label>
                              <input
                                id="industryOtherDetail"
                                type="text"
                                placeholder={
                                  isDe
                                    ? 'z. B. Bootsbau, Akustikbau, Logistik oder leer lassen'
                                    : 'e.g. Logistics, Custom Joinery, or leave blank'
                                }
                                value={otherIndustryDetail}
                                onChange={(e) => {
                                  const detail = e.target.value;
                                  const base = isDe
                                    ? 'Andere / Sonstige Branche'
                                    : 'Other / Custom Industry';
                                  updateField(
                                    'industry',
                                    detail.trim()
                                      ? `${isDe ? 'Andere' : 'Other'}: ${detail}`
                                      : base
                                  );
                                }}
                                className={inputClass}
                              />
                            </div>
                          )}
                        </div>
                        <div>
                          <label htmlFor="serviceRegion" className={labelClass}>
                            {isDe ? 'Einzugsgebiet / Regionen / Stadtteile' : 'Service Area / Regions / Cities'}
                          </label>
                          <input
                            id="serviceRegion"
                            type="text"
                            placeholder={isDe ? 'z. B. Wien (alle Bezirke), Mödling, Klosterneuburg' : 'e.g. Greater Dublin, Wicklow & Kildare'}
                            value={form.serviceRegion}
                            onChange={(e) => updateField('serviceRegion', e.target.value)}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="foundedYear" className={labelClass}>
                            {isDe ? 'Gründungsjahr / Jahre Erfahrung' : 'Founded Year / Years in Business'}
                          </label>
                          <input
                            id="foundedYear"
                            type="text"
                            placeholder={isDe ? 'z. B. Seit 2012 (14 Jahre Erfahrung)' : 'e.g. Founded 2012 (14+ years)'}
                            value={form.foundedYear}
                            onChange={(e) => updateField('foundedYear', e.target.value)}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="verifiedProjectCount" className={labelClass}>
                            {isDe ? 'Belegbare Projekt-/Installations-/Kundenzahl' : 'Verified Project / Installation / Client Count'}
                          </label>
                          <input
                            id="verifiedProjectCount"
                            type="text"
                            placeholder={isDe ? 'z. B. 420+ abgeschlossene Anlagen (nur echte Zahl)' : 'e.g. 420+ completed installations (verified only)'}
                            value={form.verifiedProjectCount}
                            onChange={(e) => updateField('verifiedProjectCount', e.target.value)}
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="mainOffer" className={labelClass}>
                          {isDe ? 'Hauptangebot / Primäres Ziel der Website' : 'Main Offer / Primary CTA Goal'}
                        </label>
                        <textarea
                          id="mainOffer"
                          rows={2}
                          placeholder={
                            isDe
                              ? 'z. B. Kostenlose Vor-Ort-Besichtigung & Fördercheck inkl. schriftlichem Fixpreisangebot'
                              : 'e.g. Free site survey & grant eligibility check with written fixed-price quote'
                          }
                          value={form.mainOffer}
                          onChange={(e) => updateField('mainOffer', e.target.value)}
                          className={textareaClass}
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                          <label htmlFor="targetAudience" className={labelClass}>
                            {isDe ? 'Wunschkunden & häufigste Probleme' : 'Ideal Customers & Core Pain Points'}
                          </label>
                          <textarea
                            id="targetAudience"
                            rows={3}
                            value={form.targetAudience}
                            onChange={(e) => updateField('targetAudience', e.target.value)}
                            className={textareaClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="uspDifferentiator" className={labelClass}>
                            {isDe ? 'Konkretes Alleinstellungsmerkmal (USP)' : 'Concrete Differentiator vs. Competitors'}
                          </label>
                          <textarea
                            id="uspDifferentiator"
                            rows={3}
                            placeholder={isDe ? 'z. B. 100 % eigene Monteure, Fixpreis, 24h-Notdienst' : 'e.g. 100% in-house certified engineers, fixed pricing'}
                            value={form.uspDifferentiator}
                            onChange={(e) => updateField('uspDifferentiator', e.target.value)}
                            className={textareaClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="coreServices" className={labelClass}>
                          {isDe ? 'Kernleistungen (3 bis 6 Hauptleistungen)' : 'Core Services (3 to 6 main services)'}
                        </label>
                        <textarea
                          id="coreServices"
                          rows={3}
                          value={form.coreServices}
                          onChange={(e) => updateField('coreServices', e.target.value)}
                          className={textareaClass}
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <OnboardingCombobox
                          id="responseSla"
                          lang={lang}
                          label={isDe ? 'Garantierte Rückmeldezeit auf Anfragen (SLA)' : 'Guaranteed Response Time (SLA)'}
                          value={form.responseSla}
                          onChange={(val) => updateField('responseSla', val)}
                          options={isDe ? RESPONSE_SLA_OPTIONS_DE : RESPONSE_SLA_OPTIONS_EN}
                          placeholder={isDe ? 'Tippen oder auswählen...' : 'Type or select...'}
                        />
                        <div>
                          <label htmlFor="emergencyPhone" className={labelClass}>
                            {isDe ? 'Notdienst-Nummer (falls vorhanden)' : 'Emergency Phone (if applicable)'}
                          </label>
                          <input
                            id="emergencyPhone"
                            type="tel"
                            inputMode="tel"
                            value={form.emergencyPhone}
                            onChange={(e) => updateField('emergencyPhone', e.target.value)}
                            className={inputClass}
                          />
                        </div>
                        <div className="md:col-span-2">
                          <OnboardingCombobox
                            id="openingHours"
                            lang={lang}
                            label={isDe ? 'Öffnungszeiten / Erreichbarkeit' : 'Opening Hours / Availability'}
                            value={form.openingHours}
                            onChange={(val) => updateField('openingHours', val)}
                            options={isDe ? OPENING_HOURS_OPTIONS_DE : OPENING_HOURS_OPTIONS_EN}
                            placeholder={
                              isDe
                                ? 'Vorlage wählen, unten Zeit einstellen oder „Persönlich besprechen“'
                                : 'Pick preset, set custom times below, or "Discuss in person"'
                            }
                          />

                          {/* Custom Day & Time Picker + "Persönlich besprechen" quick option */}
                          <div className="mt-2.5 border border-stone-rule bg-white p-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-muted">
                                {isDe
                                  ? 'Oder individuelle Zeiten zusammenstellen (nur noch freie Zeiten wählbar)'
                                  : 'Or pick custom days & hours (only remaining free times shown)'}
                              </p>
                              {occupiedHoursSlots.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => updateField('openingHours', '')}
                                  className="text-[11px] font-bold text-loss underline"
                                >
                                  {isDe ? 'Alle Zeiten löschen' : 'Clear all'}
                                </button>
                              )}
                            </div>

                            {occupiedHoursSlots.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {occupiedHoursSlots.map((slot) => (
                                  <span
                                    key={slot.raw}
                                    className="inline-flex min-h-[44px] items-center gap-2 border border-basalt bg-ivory px-3 text-xs font-semibold text-ink"
                                  >
                                    <span>{slot.raw}</span>
                                    <button
                                      type="button"
                                      onClick={() => removeOpeningHoursSlot(slot.raw)}
                                      aria-label={
                                        isDe ? `${slot.raw} entfernen` : `Remove ${slot.raw}`
                                      }
                                      className="font-bold text-loss hover:text-ink"
                                    >
                                      ×
                                    </button>
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                              <div>
                                <label
                                  htmlFor="hoursDayRange"
                                  className="block text-[11px] font-bold uppercase text-ink"
                                >
                                  {isDe ? 'Tage' : 'Days'}
                                </label>
                                <select
                                  id="hoursDayRange"
                                  value={activeDayRange}
                                  onChange={(e) => setHoursDayRange(e.target.value)}
                                  className="mt-1 block min-h-[44px] w-full border border-stone-rule bg-ivory px-2.5 text-xs font-semibold text-ink focus:border-basalt"
                                >
                                  {dayRangeOptions.map((d) => (
                                    <option key={d} value={d}>
                                      {d}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label
                                  htmlFor="hoursFrom"
                                  className="block text-[11px] font-bold uppercase text-ink"
                                >
                                  {isDe ? 'Von (nur frei)' : 'From (free only)'}
                                </label>
                                <select
                                  id="hoursFrom"
                                  disabled={availableFromSlots.length === 0}
                                  value={effectiveHoursFrom}
                                  onChange={(e) => setHoursFrom(e.target.value)}
                                  className="mt-1 block min-h-[44px] w-full border border-stone-rule bg-ivory px-2.5 font-mono-num text-xs font-semibold text-ink focus:border-basalt disabled:opacity-50"
                                >
                                  {availableFromSlots.length === 0 ? (
                                    <option value="">
                                      {isDe ? 'Alle Zeiten belegt' : 'No free slots left'}
                                    </option>
                                  ) : (
                                    availableFromSlots.map((t) => (
                                      <option key={t} value={t}>
                                        {t}
                                      </option>
                                    ))
                                  )}
                                </select>
                              </div>

                              <div>
                                <label
                                  htmlFor="hoursTo"
                                  className="block text-[11px] font-bold uppercase text-ink"
                                >
                                  {isDe ? 'Bis (nur frei)' : 'To (free only)'}
                                </label>
                                <select
                                  id="hoursTo"
                                  disabled={availableToSlots.length === 0}
                                  value={effectiveHoursTo}
                                  onChange={(e) => setHoursTo(e.target.value)}
                                  className="mt-1 block min-h-[44px] w-full border border-stone-rule bg-ivory px-2.5 font-mono-num text-xs font-semibold text-ink focus:border-basalt disabled:opacity-50"
                                >
                                  {availableToSlots.length === 0 ? (
                                    <option value="">
                                      {isDe ? 'Keine freie Endzeit' : 'No free end time'}
                                    </option>
                                  ) : (
                                    availableToSlots.map((t) => (
                                      <option key={t} value={t}>
                                        {t}
                                      </option>
                                    ))
                                  )}
                                </select>
                              </div>
                            </div>

                            {availableFromSlots.length === 0 && (
                              <p className="mt-2 text-[11px] font-semibold text-brass-ink">
                                {isDe
                                  ? `Für ${activeDayRange} sind bereits alle Zeiten (06:00–22:00) vergeben. Wählen Sie einen anderen Tag oder entfernen Sie oben einen bestehenden Zeitraum.`
                                  : `All hours (06:00-22:00) are already taken for ${activeDayRange}. Pick another day or remove an existing slot above.`}
                              </p>
                            )}

                            <div className="mt-3 flex flex-wrap gap-2">
                              {occupiedHoursSlots.length === 0 ? (
                                <button
                                  type="button"
                                  disabled={!effectiveHoursFrom || !effectiveHoursTo}
                                  onClick={() => applyCustomOpeningHours('replace')}
                                  className="inline-flex min-h-[44px] items-center border border-basalt bg-basalt px-3.5 text-xs font-bold text-ivory hover:bg-basalt-raised disabled:opacity-50"
                                >
                                  {isDe ? 'Zeit übernehmen' : 'Set hours'}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={!appendCheck.ok}
                                  onClick={() => applyCustomOpeningHours('append')}
                                  className="inline-flex min-h-[44px] items-center border border-basalt bg-basalt px-3.5 text-xs font-bold text-ivory hover:bg-basalt-raised disabled:opacity-50"
                                >
                                  {isDe ? '+ Weiteren Zeitraum anhängen' : '+ Append free time slot'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  updateField(
                                    'openingHours',
                                    isDe ? 'Persönlich besprechen' : 'Discuss in person'
                                  )
                                }
                                className={`inline-flex min-h-[44px] items-center border px-3.5 text-xs font-bold transition-colors ${
                                  form.openingHours.toLowerCase().includes('persönlich besprechen') ||
                                  form.openingHours.toLowerCase().includes('discuss in person')
                                    ? 'border-brass bg-brass-soft text-ink'
                                    : 'border-stone-rule bg-ivory text-body hover:border-basalt'
                                }`}
                              >
                                {isDe ? 'Persönlich besprechen' : 'Discuss in person'}
                              </button>
                            </div>
                          </div>
                        </div>
                        <div className="md:col-span-2">
                          <label htmlFor="bookingUrl" className={labelClass}>
                            {isDe ? 'Online-Terminbuchungs-Link (Cal.com, Calendly, Doctolib)' : 'Booking Link (Cal.com, Calendly, etc.)'}
                          </label>
                          <input
                            id="bookingUrl"
                            type="url"
                            inputMode="url"
                            placeholder="https://cal.com/..."
                            value={form.bookingUrl}
                            onChange={(e) => updateField('bookingUrl', e.target.value)}
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                          <label htmlFor="pricingOrGuarantee" className={labelClass}>
                            {isDe ? 'Preisrahmen, Förderungen & Garantien (inkl. MwSt.-Hinweis)' : 'Pricing Ranges, Grants & Guarantees'}
                          </label>
                          <textarea
                            id="pricingOrGuarantee"
                            rows={2}
                            value={form.pricingOrGuarantee}
                            onChange={(e) => updateField('pricingOrGuarantee', e.target.value)}
                            className={textareaClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="existingReviewsSource" className={labelClass}>
                            {isDe ? 'Verifizierte Bewertungen (Google-Score, Anzahl & Profil-Link)' : 'Verified Reviews (Google rating, count & link)'}
                          </label>
                          <textarea
                            id="existingReviewsSource"
                            rows={2}
                            placeholder={isDe ? 'z. B. 4,9 Sterne aus 87 Google-Bewertungen + Link' : 'e.g. 4.9 stars from 87 Google reviews + URL'}
                            value={form.existingReviewsSource}
                            onChange={(e) => updateField('existingReviewsSource', e.target.value)}
                            className={textareaClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="certificationsAndBadges" className={labelClass}>
                            {isDe ? 'Zertifikate, Gütesiegel, Partner & Kassenverträge' : 'Certifications, Accreditations & Partner Badges'}
                          </label>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {(isDe ? COMMON_CERT_CHIPS_DE : COMMON_CERT_CHIPS_EN).map((cert) => {
                              const active = form.certificationsAndBadges
                                .split(',')
                                .some((item) => item.trim().toLowerCase() === cert.toLowerCase());
                              return (
                                <button
                                  key={cert}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => toggleCsvChip('certificationsAndBadges', cert)}
                                  className={`inline-flex min-h-[44px] items-center gap-1 border px-2.5 text-xs font-bold transition-colors ${
                                    active
                                      ? 'border-basalt bg-basalt text-ivory'
                                      : 'border-stone-rule bg-white text-body hover:border-basalt'
                                  }`}
                                >
                                  {active && <Check className="h-3 w-3 text-brass" aria-hidden="true" />}
                                  <span>{cert}</span>
                                </button>
                              );
                            })}
                          </div>
                          <textarea
                            id="certificationsAndBadges"
                            rows={2}
                            placeholder={isDe ? 'Oben anklicken oder weitere ergänzen (z. B. Meisterbetrieb, TÜV, ISO 9001)' : 'Click above or add more (e.g. SEAI Registered, Safe Electric, ISO 9001)'}
                            value={form.certificationsAndBadges}
                            onChange={(e) => updateField('certificationsAndBadges', e.target.value)}
                            className={textareaClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="brandColorsOrStyle" className={labelClass}>
                            {isDe ? 'Markenfarben (Hex), Stil & Social-Media-Links' : 'Brand Colors (Hex), Visual Style & Social Links'}
                          </label>
                          <textarea
                            id="brandColorsOrStyle"
                            rows={2}
                            value={form.brandColorsOrStyle}
                            onChange={(e) => updateField('brandColorsOrStyle', e.target.value)}
                            className={textareaClass}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                          <label htmlFor="frequentObjectionsFaq" className={labelClass}>
                            {isDe
                              ? 'Häufigste Kundenfragen & Einwände (für die Einwand-FAQ)'
                              : 'Most Common Customer Questions & Objections (for FAQ)'}
                          </label>
                          <textarea
                            id="frequentObjectionsFaq"
                            rows={3}
                            placeholder={isDe ? 'z. B. Wie lange dauert der Einbau? Welche Förderung gibt es? Ist das Erstgespräch kostenlos?' : 'e.g. How long does installation take? What grants apply? Is the quote free?'}
                            value={form.frequentObjectionsFaq}
                            onChange={(e) => updateField('frequentObjectionsFaq', e.target.value)}
                            className={textareaClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="socialLinks" className={labelClass}>
                            {isDe ? 'Social-Media-Profile (LinkedIn, Instagram, YouTube, etc.)' : 'Social Media Profiles (LinkedIn, Instagram, YouTube)'}
                          </label>
                          <textarea
                            id="socialLinks"
                            rows={3}
                            value={form.socialLinks}
                            onChange={(e) => updateField('socialLinks', e.target.value)}
                            className={textareaClass}
                          />
                        </div>
                      </div>

                      {/* Optional Domain / DNS, Google Business Profile & Keywords/Competitors */}
                      <div className="border-t border-stone-rule pt-5">
                        <p className="font-mono-num text-xs font-bold uppercase tracking-wider text-brass-ink">
                          {isDe
                            ? 'OPTIONAL: DOMAIN/DNS, GOOGLE-PROFIL & SUCHBEGRIFFE'
                            : 'OPTIONAL: DOMAIN/DNS, GOOGLE BUSINESS PROFILE & KEYWORDS'}
                        </p>
                        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
                          <div>
                            <label htmlFor="domainAndDnsAccess" className={labelClass}>
                              {isDe
                                ? 'Wunschdomain / bestehende Domain & DNS-Zugang (optional)'
                                : 'Target / Existing Domain & DNS Access (optional)'}
                            </label>
                            <textarea
                              id="domainAndDnsAccess"
                              rows={2}
                              placeholder={
                                isDe
                                  ? 'z. B. Domain liegt bei World4You / IONOS, DNS-Zugang vorhanden (oder noch keine Domain)'
                                  : 'e.g. Domain registered at GoDaddy / Cloudflare, DNS access available'
                              }
                              value={form.domainAndDnsAccess}
                              onChange={(e) => updateField('domainAndDnsAccess', e.target.value)}
                              className={textareaClass}
                            />
                          </div>
                          <div>
                            <label htmlFor="googleBusinessProfileUrl" className={labelClass}>
                              {isDe
                                ? 'Google-Unternehmensprofil-Link (optional)'
                                : 'Google Business Profile URL (optional)'}
                            </label>
                            <input
                              id="googleBusinessProfileUrl"
                              type="url"
                              inputMode="url"
                              placeholder="https://maps.google.com/..."
                              value={form.googleBusinessProfileUrl}
                              onChange={(e) => updateField('googleBusinessProfileUrl', e.target.value)}
                              className={inputClass}
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label htmlFor="targetKeywordsAndCompetitors" className={labelClass}>
                              {isDe
                                ? 'Wichtigste Suchbegriffe & 2–3 Wettbewerber (optional)'
                                : 'Primary Search Keywords & 2–3 Competitors (optional)'}
                            </label>
                            <textarea
                              id="targetKeywordsAndCompetitors"
                              rows={2}
                              placeholder={
                                isDe
                                  ? 'z. B. Suchbegriffe: Photovoltaik Wien, Wärmepumpe NÖ | Wettbewerber: beispiel1.at, beispiel2.at'
                                  : 'e.g. Keywords: solar installation Dublin, heat pump grants | Competitors: example1.ie'
                              }
                              value={form.targetKeywordsAndCompetitors}
                              onChange={(e) => updateField('targetKeywordsAndCompetitors', e.target.value)}
                              className={textareaClass}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 4: TEAM, CASE STUDIES & TESTIMONIALS */}
                  {step === 4 && (
                    <div className="space-y-6">
                      <div className="border-b border-stone-rule pb-4">
                        <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                          {isDe
                            ? '4. Team, Referenzprojekte & Kundenstimmen'
                            : '4. Team, Case Studies & Approved Testimonials'}
                        </h2>
                        <p className="mt-1 text-sm text-body">
                          {isDe
                            ? 'Echte Ansprechpartner, konkrete Projekte und freigegebene Stimmen ersetzen leere Platzhalter auf Ihrer Seite.'
                            : 'Real people, concrete projects, and approved reviews replace placeholders with verifiable trust.'}
                        </p>
                      </div>

                      <div>
                        <label htmlFor="teamMembersText" className={labelClass}>
                          {isDe
                            ? 'Team-Mitglieder / Ansprechpartner (für /team & Hero · 1 Person pro Zeile)'
                            : 'Team Members / Key Contacts (for /team & Hero · 1 person per line)'}
                        </label>
                        <textarea
                          id="teamMembersText"
                          rows={5}
                          placeholder={
                            isDe
                              ? 'Titel & Name | Rolle | Qualifikation/Kammer | 1–2 Sätze faktenbasierte Bio\nBeispiel: Ing. Thomas Muster | Geschäftsführer | Baumeister seit 2014 | Über 200 sanierte Objekte in Wien.'
                              : 'Title & Name | Role | Qualification/Registration | 1-2 sentence factual bio\nExample: Dr. Sarah Doyle | Medical Director | IMC #123456 | 12 years clinical experience in Dublin.'
                          }
                          value={form.teamMembersText}
                          onChange={(e) => updateField('teamMembersText', e.target.value)}
                          className={textareaClass}
                        />
                      </div>

                      <div>
                        <label htmlFor="caseStudiesText" className={labelClass}>
                          {isDe
                            ? 'Konkrete Referenzprojekte / Fallbeispiele (Ort, Ausgangslage, Lösung, Ergebnis)'
                            : 'Concrete Reference Projects / Case Studies (Location, Challenge, Solution, Result)'}
                        </label>
                        <textarea
                          id="caseStudiesText"
                          rows={4}
                          placeholder={
                            isDe
                              ? 'Beispiel: Einfamilienhaus 180 m² in Mödling | Ölheizung ersetzt durch 12 kW Luft-Wärmepumpe | Einbau in 3 Tagen.'
                              : 'Example: 180 sqm detached home in Wicklow | Oil boiler replaced with 12 kW heat pump | Installed in 3 days.'
                          }
                          value={form.caseStudiesText}
                          onChange={(e) => updateField('caseStudiesText', e.target.value)}
                          className={textareaClass}
                        />
                      </div>

                      <div>
                        <label htmlFor="testimonialsText" className={labelClass}>
                          {isDe
                            ? 'Freigegebene Kundenstimmen (nur mit Zustimmung; bei Ärzten keine Behandlungsergebnisse!)'
                            : 'Approved Client Testimonials (written approval required; no clinical outcome claims for clinics)'}
                        </label>
                        <textarea
                          id="testimonialsText"
                          rows={4}
                          placeholder={
                            isDe
                              ? 'Zitat | Name + Rolle/Firma (oder Initialen) | Verifikationsquelle (z. B. Google)'
                              : 'Quote | Full Name + Role/Company (or initials) | Verification source (e.g. Google)'
                          }
                          value={form.testimonialsText}
                          onChange={(e) => updateField('testimonialsText', e.target.value)}
                          className={textareaClass}
                        />
                      </div>

                      <div>
                        <label htmlFor="extraNotes" className={labelClass}>
                          {isDe
                            ? 'Sonstige Wünsche, wichtige Hinweise oder No-Gos'
                            : 'Additional Notes, Special Requirements or No-Gos'}
                        </label>
                        <textarea
                          id="extraNotes"
                          rows={3}
                          value={form.extraNotes}
                          onChange={(e) => updateField('extraNotes', e.target.value)}
                          className={textareaClass}
                        />
                      </div>
                    </div>
                  )}

                  {/* STEP 5: LOGOS, PHOTOS & VIDEOS */}
                  {step === 5 && (
                    <div className="space-y-6">
                      <div className="border-b border-stone-rule pb-4">
                        <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                          {isDe
                            ? '5. Logos, Fotos & Videos hochladen'
                            : '5. Upload Logos, Photos & Videos'}
                        </h2>
                        <p className="mt-1 text-sm text-body">
                          {isDe
                            ? 'Alle Dateien landen verschlüsselt in einem privaten Projektspeicher (nicht öffentlich). Ziehen Sie Dateien per Drag & Drop in den passenden Bereich oder klicken Sie zum Auswählen.'
                            : 'All files upload directly to a private encrypted storage bucket (never public). Drag & drop files into any box below or click to browse.'}
                        </p>
                        <div className="mt-3 border border-stone-rule bg-white px-3.5 py-2.5 text-xs leading-relaxed text-body">
                          <strong className="text-ink">
                            {isDe ? 'Erlaubte Dateitypen: ' : 'Supported file types: '}
                          </strong>
                          {isDe
                            ? 'Bilder: JPG, PNG, WebP, AVIF, HEIC/HEIF (iPhone-Fotos) bis 25 MB · Logos zusätzlich PDF · Videos: MP4, MOV, WebM bis 250 MB. Nicht erlaubt (Sicherheit): SVG, ZIP, HTML, EXE – Vektor-Logos bitte als PDF oder hochauflösendes PNG hochladen.'
                            : 'Photos: JPG, PNG, WebP, AVIF, HEIC/HEIF (iPhone photos) up to 25 MB · Logos also accept PDF · Videos: MP4, MOV, WebM up to 250 MB. Blocked for security: SVG, ZIP, HTML, EXE - please upload vector logos as PDF or high-res PNG.'}
                        </div>
                      </div>

                      {!storageReady && (
                        <div className="border-l-4 border-brass bg-brass-soft p-4 text-xs leading-relaxed text-ink">
                          {isDe
                            ? 'Hinweis: Der direkte Datei-Upload-Bucket ist in dieser Umgebung noch nicht verbunden. Nutzen Sie einfach das Cloud-Link-Feld (Google Drive / Dropbox / WeTransfer) unten.'
                            : 'Note: Direct file storage bucket is not connected in this environment yet. Simply paste your Google Drive / Dropbox / WeTransfer link below.'}
                        </div>
                      )}

                      <div
                        className="grid grid-cols-1 gap-4 md:grid-cols-2"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => e.preventDefault()}
                      >
                        {UPLOAD_ZONES.map((zone) => {
                          const zoneAssets = uploadedAssets.filter((a) => a.category === zone.category);
                          const zoneUploading = uploading.filter((u) => u.category === zone.category);
                          const isDragging = dragActiveCategory === zone.category;
                          const inputId = `upload-${zone.category}`;
                          return (
                            <div
                              key={zone.category}
                              onDragEnter={(e) => handleZoneDragOver(zone.category, e)}
                              onDragOver={(e) => handleZoneDragOver(zone.category, e)}
                              onDragLeave={(e) => handleZoneDragLeave(zone.category, e)}
                              onDrop={(e) => handleZoneDrop(zone, e)}
                              className={`flex flex-col justify-between border p-4 transition-colors ${
                                isDragging
                                  ? 'border-basalt bg-brass-soft'
                                  : 'border-stone-rule bg-white'
                              } ${zone.isVideo ? 'md:col-span-2' : ''}`}
                            >
                              <div>
                                <div className="flex items-start justify-between gap-2">
                                  <h3 className="text-sm font-extrabold text-ink">
                                    {isDe ? zone.titleDe : zone.titleEn}
                                  </h3>
                                  {zone.isVideo ? (
                                    <Film className="h-4 w-4 shrink-0 text-brass-ink" aria-hidden="true" />
                                  ) : (
                                    <FileImage className="h-4 w-4 shrink-0 text-brass-ink" aria-hidden="true" />
                                  )}
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-body">
                                  {isDe ? zone.descDe : zone.descEn}
                                </p>
                                <p className="mt-2 inline-block border border-stone-rule bg-ivory px-2 py-0.5 font-mono-num text-[11px] font-semibold text-ink">
                                  {isDe ? zone.formatsLabelDe : zone.formatsLabelEn}
                                </p>

                                <label
                                  htmlFor={inputId}
                                  className={`mt-3 flex min-h-[72px] cursor-pointer flex-col items-center justify-center gap-1 border-2 border-dashed px-3 py-3 text-center text-xs font-bold transition-colors ${
                                    !storageReady
                                      ? 'cursor-not-allowed border-stone-rule bg-stone/40 text-muted'
                                      : isDragging
                                        ? 'border-basalt bg-white text-ink'
                                        : 'border-basalt/50 bg-ivory text-ink hover:border-basalt hover:bg-stone'
                                  }`}
                                >
                                  <span className="inline-flex items-center gap-2">
                                    <Upload className="h-4 w-4 shrink-0 text-brass-ink" aria-hidden="true" />
                                    <span>
                                      {isDragging
                                        ? isDe
                                          ? 'Dateien jetzt hier ablegen'
                                          : 'Drop files here to upload'
                                        : isDe
                                          ? 'Dateien hierher ziehen oder auswählen'
                                          : 'Drag & drop files here or click to browse'}
                                    </span>
                                  </span>
                                  <span className="text-[11px] font-normal text-muted">
                                    {isDe
                                      ? 'Mehrere Dateien gleichzeitig möglich'
                                      : 'Multiple files supported at once'}
                                  </span>
                                  <input
                                    id={inputId}
                                    type="file"
                                    multiple
                                    accept={zone.accept}
                                    disabled={!storageReady}
                                    onChange={(e) => void handleFilesSelected(zone, e)}
                                    className="sr-only"
                                  />
                                </label>
                              </div>

                              {zoneUploading.length > 0 && (
                                <ul className="mt-3 space-y-2">
                                  {zoneUploading.map((u) => (
                                    <li
                                      key={u.localId}
                                      className={`border p-2.5 text-xs ${
                                        u.error
                                          ? 'border-loss bg-loss-soft text-loss'
                                          : 'border-stone-rule bg-ivory text-ink'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="truncate font-semibold">{u.fileName}</span>
                                        {u.error ? (
                                          <button
                                            type="button"
                                            onClick={() => dismissUploadError(u.localId)}
                                            className="font-bold underline"
                                          >
                                            ×
                                          </button>
                                        ) : (
                                          <span className="font-mono-num font-bold">{u.progress}%</span>
                                        )}
                                      </div>
                                      {u.error ? (
                                        <p className="mt-1 text-[11px]">{u.error}</p>
                                      ) : (
                                        <div className="mt-1.5 h-1.5 w-full bg-stone">
                                          <div
                                            className="h-full bg-signal transition-all duration-150"
                                            style={{ width: `${u.progress}%` }}
                                          />
                                        </div>
                                      )}
                                    </li>
                                  ))}
                                </ul>
                              )}

                              {zoneAssets.length > 0 && (
                                <ul className="mt-3 space-y-1.5">
                                  {zoneAssets.map((asset) => {
                                    const isHeic =
                                      asset.mimeType === 'image/heic' ||
                                      asset.mimeType === 'image/heif' ||
                                      /\.(heic|heif)$/i.test(asset.originalName);
                                    const thumbUrl = previewUrls[asset.objectPath];
                                    return (
                                      <li
                                        key={asset.objectPath}
                                        className="flex items-center justify-between gap-2 border border-signal/40 bg-signal-soft px-2.5 py-2 text-xs text-ink"
                                      >
                                        <div className="flex min-w-0 items-center gap-2.5">
                                          {thumbUrl ? (
                                            <img
                                              src={thumbUrl}
                                              alt=""
                                              className="h-11 w-11 shrink-0 border border-stone-rule bg-white object-cover"
                                            />
                                          ) : (
                                            <Check className="h-3.5 w-3.5 shrink-0 text-signal" aria-hidden="true" />
                                          )}
                                          <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                              <span className="truncate font-semibold">{asset.originalName}</span>
                                              <span className="shrink-0 font-mono-num text-[11px] text-muted">
                                                {formatBytes(asset.sizeBytes)}
                                              </span>
                                            </div>
                                            {isHeic && (
                                              <p className="mt-0.5 text-[11px] text-brass-ink">
                                                {isDe
                                                  ? 'iPhone HEIC: keine Browser-Vorschau · wird von VELTOR für Web konvertiert'
                                                  : 'iPhone HEIC: no browser preview · converted for web by VELTOR'}
                                              </p>
                                            )}
                                          </div>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => removeUploadedAsset(asset.objectPath)}
                                          aria-label={isDe ? `${asset.originalName} entfernen` : `Remove ${asset.originalName}`}
                                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-loss hover:bg-loss-soft"
                                        >
                                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                        </button>
                                      </li>
                                    );
                                  })}
                                </ul>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <div className="border-t border-stone-rule pt-5">
                        <label htmlFor="externalMediaUrl" className={labelClass}>
                          <span className="inline-flex items-center gap-1.5">
                            <Link2 className="h-3.5 w-3.5 text-brass-ink" aria-hidden="true" />
                            <span>
                              {isDe
                                ? 'Optional: Google Drive / Dropbox / WeTransfer-Link (für sehr große Rohordner)'
                                : 'Optional: Google Drive / Dropbox / WeTransfer Link (for large raw folders)'}
                            </span>
                          </span>
                        </label>
                        <input
                          id="externalMediaUrl"
                          type="url"
                          inputMode="url"
                          placeholder="https://drive.google.com/drive/folders/..."
                          value={form.externalMediaUrl}
                          onChange={(e) => updateField('externalMediaUrl', e.target.value)}
                          className={inputClass}
                        />
                      </div>

                      <div className="space-y-3">
                        <label
                          htmlFor="noMediaYet"
                          className="flex cursor-pointer items-start gap-3 border border-stone-rule bg-white p-3.5 text-xs leading-relaxed text-body"
                        >
                          <input
                            id="noMediaYet"
                            type="checkbox"
                            checked={form.noMediaYet}
                            onChange={(e) => updateField('noMediaYet', e.target.checked)}
                            className="mt-0.5 h-5 w-5 shrink-0 accent-basalt"
                          />
                          <span>
                            {isDe
                              ? 'Ich habe aktuell noch keine fertigen Fotos/Videos. Bitte bauen Sie saubere Foto-Platzhalter (ohne Stock-Gesichter) ein, damit wir unsere echten Bilder später nachreichen können.'
                              : 'I do not have final photos/videos yet. Please use clean photo slots (no stock faces) so we can drop in our authentic visuals later.'}
                          </span>
                        </label>

                        <div ref={mediaRightsBoxRef}>
                          <div
                            className={`border-2 bg-ivory p-4 transition-colors ${
                              mediaRightsError
                                ? 'border-loss'
                                : mediaRightsRequired
                                  ? 'border-basalt'
                                  : 'border-stone-rule bg-white'
                            }`}
                          >
                            <label
                              htmlFor="mediaRightsConfirmed"
                              className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-ink"
                            >
                              <input
                                id="mediaRightsConfirmed"
                                type="checkbox"
                                required={mediaRightsRequired}
                                aria-required={mediaRightsRequired}
                                aria-invalid={mediaRightsError}
                                aria-describedby={
                                  mediaRightsError ? 'mediaRightsConfirmed-error' : undefined
                                }
                                checked={form.mediaRightsConfirmed}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  updateField('mediaRightsConfirmed', checked);
                                  if (checked && mediaRightsError) {
                                    setMediaRightsError(false);
                                  }
                                }}
                                className="mt-0.5 h-5 w-5 shrink-0 accent-basalt"
                              />
                              <span>
                                <strong>
                                  {mediaRightsRequired
                                    ? isDe
                                      ? 'Rechte- & Einwilligungsbestätigung für Bilder/Videos *:'
                                      : 'Media Rights & Consent Confirmation *:'
                                    : isDe
                                      ? 'Rechte- & Einwilligungsbestätigung (aktuell optional):'
                                      : 'Media Rights & Consent Confirmation (optional right now):'}
                                </strong>{' '}
                                {mediaRightsRequired
                                  ? isDe
                                    ? 'Ich bestätige, dass wir die erforderlichen Nutzungsrechte an allen hochgeladenen oder verlinkten Fotos, Logos und Videos besitzen und für alle erkennbar abgebildeten Personen (Team, Kunden) eine gültige Einwilligung zur Veröffentlichung auf unserer Website (DSGVO Art. 6 / Bildnisschutz) vorliegt.'
                                    : 'I confirm that we hold the necessary usage rights for all uploaded or linked photos, logos, and videos, and have obtained valid written consent from all identifiable individuals (team members, clients) for website publication.'
                                  : isDe
                                    ? 'Da aktuell noch keine Dateien hochgeladen oder verlinkt wurden, ist diese Bestätigung erst beim späteren Nachreichen von Medien erforderlich.'
                                    : 'Since no files or cloud links are attached yet, this confirmation is only required once you send media later.'}
                              </span>
                            </label>
                          </div>

                          {mediaRightsError && (
                            <div
                              id="mediaRightsConfirmed-error"
                              role="alert"
                              aria-live="assertive"
                              className="flex items-start gap-2.5 border-2 border-t-0 border-loss bg-loss-soft px-4 py-3 text-sm font-semibold text-loss"
                            >
                              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                              <span>{mediaRightsErrorMessage}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 6: REVIEW & SUBMIT */}
                  {step === 6 && (
                    <div className="space-y-6">
                      <div className="border-b border-stone-rule pb-4">
                        <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                          {isDe ? '6. Übersicht prüfen & absenden' : '6. Review & Submit'}
                        </h2>
                        <p className="mt-1 text-sm text-body">
                          {isDe
                            ? 'Bitte kontrollieren Sie hier noch einmal in Ruhe alle Ihre Eingaben. Über „Bearbeiten“ können Sie jeden Abschnitt direkt anpassen. Erst mit Klick auf „Onboarding-Daten jetzt übermitteln“ wird das Formular abgesendet.'
                            : 'Please review all of your entries below before submitting. Use "Edit" on any section to make changes. Your onboarding package is only sent when you click "Submit onboarding package".'}
                        </p>
                      </div>

                      <div className="space-y-4">
                        {summarySections.map((section) => {
                          const visibleEntries = section.entries.filter(
                            (entry) => entry.value.trim().length > 0
                          );
                          return (
                            <div
                              key={section.stepNum}
                              className="border border-stone-rule bg-white p-4 sm:p-5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-rule pb-3">
                                <h3 className="font-mono-num text-xs font-bold uppercase tracking-wider text-brass-ink">
                                  {section.title}
                                </h3>
                                <button
                                  type="button"
                                  onClick={() => jumpToStepForEdit(section.stepNum)}
                                  className="inline-flex min-h-[44px] items-center border border-stone-rule bg-ivory px-3 text-xs font-bold text-ink transition-colors hover:border-basalt hover:bg-stone"
                                >
                                  {isDe ? 'Bearbeiten' : 'Edit'}
                                </button>
                              </div>

                              {visibleEntries.length === 0 ? (
                                <p className="mt-3 text-xs text-muted">
                                  {isDe
                                    ? 'Keine optionalen Angaben eingetragen.'
                                    : 'No optional details entered.'}
                                </p>
                              ) : (
                                <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2.5 text-xs sm:grid-cols-2">
                                  {visibleEntries.map((entry) => {
                                    const isMultiline =
                                      entry.value.includes('\n') || entry.value.length > 90;
                                    return (
                                      <div
                                        key={`${section.stepNum}-${entry.label}`}
                                        className={isMultiline ? 'sm:col-span-2' : ''}
                                      >
                                        <dt className="font-bold text-ink">{entry.label}</dt>
                                        <dd className="mt-0.5 whitespace-pre-line break-words text-body">
                                          {entry.value}
                                        </dd>
                                      </div>
                                    );
                                  })}
                                </dl>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <p className="border-l-2 border-brass-ink bg-ivory p-3.5 text-xs leading-relaxed text-body">
                        {isDe
                          ? 'Datenschutzhinweis: Wir verarbeiten Ihre Angaben und Dateien ausschließlich zur Umsetzung Ihres Website-Projekts (Art. 6 Abs. 1 lit. b DSGVO). Details finden Sie in unseren '
                          : 'Privacy notice: We process your details and files exclusively to deliver your website project (GDPR Art. 6(1)(b)). Full details are in our '}
                        <a
                          href={privacyHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-brass-ink underline"
                        >
                          {isDe ? 'Datenschutzhinweisen' : 'Privacy Policy'}
                        </a>
                        .
                      </p>
                    </div>
                  )}

                  {/* Navigation Controls */}
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-stone-rule pt-6">
                    {step > 1 ? (
                      <button
                        key="onboarding-prev-btn"
                        type="button"
                        onClick={handlePrevStep}
                        className="inline-flex min-h-[52px] items-center justify-center gap-2 border border-basalt bg-white px-5 text-xs font-extrabold text-ink transition-colors hover:bg-stone"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>{isDe ? 'Zurück' : 'Back'}</span>
                      </button>
                    ) : (
                      <div />
                    )}

                    {step < 6 ? (
                      <button
                        key="onboarding-next-btn"
                        type="button"
                        onClick={handleNextStep}
                        className="inline-flex min-h-[52px] items-center justify-center gap-2 bg-basalt px-6 text-sm font-extrabold text-ivory transition-colors hover:bg-basalt-raised"
                      >
                        <span>{isDe ? 'Weiter' : 'Continue'}</span>
                        <ArrowRight className="h-4 w-4 text-brass" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        key="onboarding-submit-btn"
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleSubmit()}
                        className="inline-flex min-h-[52px] items-center justify-center gap-2 bg-brass px-7 text-sm font-extrabold text-basalt transition-colors hover:bg-brass-hover disabled:opacity-60"
                      >
                        <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>
                          {submitting
                            ? isDe
                              ? 'Wird sicher übermittelt...'
                              : 'Submitting securely...'
                            : isDe
                              ? 'Onboarding-Daten jetzt übermitteln'
                              : 'Submit onboarding package'}
                        </span>
                      </button>
                    )}
                  </div>
                </form>
              </section>
            )}
          </>
        )}
      </main>

      <footer className="mt-12 border-t border-brass/35 bg-basalt text-chalk-muted">
        <div className="mx-auto flex max-w-5xl flex-col justify-between gap-3 px-4 py-6 text-xs sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p className="font-mono-num text-xs text-chalk-dim">
            {isDe
              ? `© ${new Date().getFullYear()} ${OPERATOR.brand} · ${OPERATOR.owner}, ${OPERATOR.cityZip}, ${OPERATOR.countryDe}`
              : `© ${new Date().getFullYear()} ${OPERATOR.brand} · Operated by ${OPERATOR.owner}, Vienna, Austria`}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={isDe ? '/impressum' : '/legal-notice'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-chalk underline hover:text-brass"
            >
              <span>{isDe ? 'Impressum' : 'Legal Notice'}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href={privacyHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-chalk underline hover:text-brass"
            >
              <span>{isDe ? 'Datenschutz' : 'Privacy Policy'}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
