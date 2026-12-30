export type CountryCode = 'AT' | 'DE' | 'CH' | 'IE' | 'US';
export type DomainStatus = '' | 'owned' | 'provider' | 'none' | 'unsure';
export type LaunchWindow = '' | 'asap' | '2_4_weeks' | 'flexible' | 'unsure';
export type ContactChannel = 'phone' | 'whatsapp' | 'email' | 'contact_form';
export type UploadKind = 'logo' | 'photo';

export interface UploadedFile {
  id: string;
  kind: UploadKind;
  name: string;
  size: number;
  type: string;
  /** Blob URL for in-session preview only. Never persisted in the draft. */
  previewUrl?: string;
}

export interface OnboardingForm {
  // 1 · Kontakt
  fullName: string;
  role: string;
  email: string;
  phone: string;
  company: string;
  legalForm: string;
  // 2 · Adresse & UID
  country: CountryCode | '';
  street: string;
  postalCode: string;
  city: string;
  taxId: string;
  taxIdNone: boolean;
  billingEmail: string;
  // 3 · Projekt & Domain
  existingWebsite: string;
  desiredDomain: string;
  domainStatus: DomainStatus;
  launchWindow: LaunchWindow;
  // 4 · Inhalte
  services: string;
  about: string;
  openingHours: string;
  styleNotes: string;
  // 5 · Kontaktwege
  channels: ContactChannel[];
  websitePhone: string;
  whatsapp: string;
  inquiryEmail: string;
  socialLinks: string;
  // 6 · Medien
  uploads: UploadedFile[];
  noPhotos: boolean;
  // 7 · Abschluss
  rightsConfirmed: boolean;
  privacyAccepted: boolean;
}

export type FieldErrors = Partial<Record<string, string>>;

export interface OnboardingSuccessResult {
  referenceId: string;
  confirmationEmailSent: boolean;
  firstName: string;
  completedAt: string;
}

export const ONBOARDING_STEP_COUNT = 7;

export const LIMITS = {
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

export const MAX_UPLOADS = 12;
export const MAX_LOGO_UPLOADS = 2;
export const MAX_PHOTO_UPLOADS = 10;
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
/** Client-side target keeps uploads safely below serverless request limits. */
export const TARGET_UPLOAD_BYTES = 3_200_000;
export const MAX_SVG_BYTES = 1024 * 1024;

export const ONBOARDING_STEPS = [
  {
    number: 1,
    key: 'contact',
    short: 'Kontakt',
    sub: 'Ihre Ansprechperson',
    title: 'Wer ist Ihre Ansprechperson?',
    intro:
      'Damit wir bei Rückfragen direkt die richtige Person erreichen. Mit * markierte Felder sind Pflicht, alles andere ist optional.',
  },
  {
    number: 2,
    key: 'address',
    short: 'Adresse & UID',
    sub: 'Rechnung und Rechtliches',
    title: 'Wohin gehört Ihr Unternehmen?',
    intro:
      'Diese Angaben brauchen wir für Rechnung, Impressum und eine rechtssichere Website. Wählen Sie zuerst Ihr Land, dann passen sich die Felder an.',
  },
  {
    number: 3,
    key: 'project',
    short: 'Projekt & Domain',
    sub: 'Domain, Website, Zeitrahmen',
    title: 'Was ist schon da, was soll entstehen?',
    intro:
      'Kein technisches Wissen nötig. Wenn Sie etwas nicht wissen, lassen Sie es einfach leer oder wählen Sie „Weiß ich nicht“.',
  },
  {
    number: 4,
    key: 'content',
    short: 'Inhalte',
    sub: 'Leistungen und Texte',
    title: 'Worum geht es auf Ihrer Website?',
    intro:
      'Ein paar Stichpunkte reichen. Den Rest formulieren wir für Sie. Sie können Texte auch später per E-Mail nachreichen.',
  },
  {
    number: 5,
    key: 'channels',
    short: 'Kontaktwege',
    sub: 'Wie Kunden Sie erreichen',
    title: 'Wie sollen Kunden Sie erreichen?',
    intro: 'Wählen Sie aus, was auf die Website soll. Was Sie nicht auswählen, lassen wir weg.',
  },
  {
    number: 6,
    key: 'media',
    short: 'Logo & Fotos',
    sub: 'Bilder für Ihre Website',
    title: 'Logo und Bilder hochladen',
    intro:
      'Einfach auswählen oder hierher ziehen. Bilder werden automatisch verkleinert, Sie müssen nichts vorbereiten.',
  },
  {
    number: 7,
    key: 'review',
    short: 'Übersicht',
    sub: 'Prüfen und absenden',
    title: 'Fast geschafft: Bitte prüfen Sie Ihre Angaben.',
    intro:
      'Über „Bearbeiten“ können Sie jeden Abschnitt ändern. Nach dem Absenden erhalten Sie eine Referenznummer.',
  },
] as const;

export interface CountryOption {
  code: CountryCode;
  name: string;
  taxLabel: string;
  taxHint: string;
  taxPlaceholder: string;
  postalLabel: string;
  postalPlaceholder: string;
}

export const COUNTRY_OPTIONS: readonly CountryOption[] = [
  {
    code: 'AT',
    name: 'Österreich',
    taxLabel: 'UID-Nummer',
    taxHint: 'Format: ATU + 8 Ziffern, z. B. ATU12345678',
    taxPlaceholder: 'ATU12345678',
    postalLabel: 'PLZ',
    postalPlaceholder: 'z. B. 1130',
  },
  {
    code: 'DE',
    name: 'Deutschland',
    taxLabel: 'USt-IdNr.',
    taxHint: 'Format: DE + 9 Ziffern, z. B. DE123456789',
    taxPlaceholder: 'DE123456789',
    postalLabel: 'PLZ',
    postalPlaceholder: 'z. B. 10115',
  },
  {
    code: 'CH',
    name: 'Schweiz',
    taxLabel: 'UID / CHE-Nummer',
    taxHint: 'Format: CHE-123.456.789',
    taxPlaceholder: 'CHE-123.456.789',
    postalLabel: 'PLZ',
    postalPlaceholder: 'z. B. 8001',
  },
  {
    code: 'IE',
    name: 'Irland',
    taxLabel: 'VAT Number',
    taxHint: 'Format: 7 Ziffern + 1 bis 2 Buchstaben, z. B. IE1234567A',
    taxPlaceholder: 'IE1234567A',
    postalLabel: 'Eircode',
    postalPlaceholder: 'z. B. D02 X285',
  },
  {
    code: 'US',
    name: 'USA',
    taxLabel: 'EIN / Tax ID',
    taxHint: 'Format: 9 Ziffern, z. B. 12-3456789',
    taxPlaceholder: '12-3456789',
    postalLabel: 'ZIP',
    postalPlaceholder: 'z. B. 10001',
  },
];

export function getCountryOption(code: CountryCode | ''): CountryOption | undefined {
  return COUNTRY_OPTIONS.find((option) => option.code === code);
}

export const LEGAL_FORM_OPTIONS = [
  { value: '', label: 'Bitte wählen (optional)' },
  { value: 'Einzelunternehmen', label: 'Einzelunternehmen / Einzelfirma' },
  { value: 'GmbH', label: 'GmbH / Ltd.' },
  { value: 'Personengesellschaft', label: 'OG, KG oder Personengesellschaft' },
  { value: 'AG', label: 'AG / Corporation' },
  { value: 'Verein', label: 'Verein, Stiftung oder Organisation' },
  { value: 'Sonstiges', label: 'Sonstiges' },
] as const;

export const DOMAIN_STATUS_OPTIONS: readonly {
  value: Exclude<DomainStatus, ''>;
  label: string;
  hint: string;
}[] = [
  {
    value: 'owned',
    label: 'Domain ist vorhanden und gehört uns',
    hint: 'Wir müssen nur die Technik umstellen.',
  },
  {
    value: 'provider',
    label: 'Domain vorhanden, aber bei einem anderen Anbieter',
    hint: 'Zugangsdaten bitte nicht hier eintragen, wir fordern sie separat an.',
  },
  {
    value: 'none',
    label: 'Noch keine Domain vorhanden',
    hint: 'Wir schlagen passende Domains vor.',
  },
  {
    value: 'unsure',
    label: 'Weiß ich nicht',
    hint: 'Wir klären das gemeinsam.',
  },
];

export const DOMAIN_STATUS_LABELS: Record<Exclude<DomainStatus, ''>, string> = {
  owned: 'Domain vorhanden und gehört uns',
  provider: 'Domain vorhanden, bei einem anderen Anbieter',
  none: 'Noch keine Domain vorhanden',
  unsure: 'Weiß ich nicht',
};

export const LAUNCH_OPTIONS: readonly {
  value: Exclude<LaunchWindow, ''>;
  label: string;
}[] = [
  { value: 'asap', label: 'So schnell wie möglich' },
  { value: '2_4_weeks', label: 'In den nächsten 2 bis 4 Wochen' },
  { value: 'flexible', label: 'Flexibel, kein fester Termin' },
  { value: 'unsure', label: 'Weiß ich nicht' },
];

export const LAUNCH_LABELS: Record<Exclude<LaunchWindow, ''>, string> = {
  asap: 'So schnell wie möglich',
  '2_4_weeks': 'In den nächsten 2 bis 4 Wochen',
  flexible: 'Flexibel, kein fester Termin',
  unsure: 'Weiß ich nicht',
};

export const CHANNEL_OPTIONS: readonly {
  value: ContactChannel;
  label: string;
  hint: string;
}[] = [
  { value: 'phone', label: 'Telefon', hint: 'Anruf-Button auf der Website' },
  { value: 'whatsapp', label: 'WhatsApp', hint: 'Direkter Chat-Button' },
  { value: 'email', label: 'E-Mail', hint: 'Klickbare E-Mail-Adresse' },
  { value: 'contact_form', label: 'Kontaktformular', hint: 'Anfragen landen in Ihrem Postfach' },
];

export const CHANNEL_LABELS: Record<ContactChannel, string> = {
  phone: 'Telefon',
  whatsapp: 'WhatsApp',
  email: 'E-Mail',
  contact_form: 'Kontaktformular',
};

export const FIELD_IDS: Record<string, string> = {
  fullName: 'onboarding-fullName',
  role: 'onboarding-role',
  email: 'onboarding-email',
  phone: 'onboarding-phone',
  company: 'onboarding-company',
  legalForm: 'onboarding-legalForm',
  country: 'onboarding-country-AT',
  street: 'onboarding-street',
  postalCode: 'onboarding-postalCode',
  city: 'onboarding-city',
  taxId: 'onboarding-taxId',
  billingEmail: 'onboarding-billingEmail',
  existingWebsite: 'onboarding-existingWebsite',
  desiredDomain: 'onboarding-desiredDomain',
  websitePhone: 'onboarding-websitePhone',
  whatsapp: 'onboarding-whatsapp',
  inquiryEmail: 'onboarding-inquiryEmail',
  services: 'onboarding-services',
  about: 'onboarding-about',
  openingHours: 'onboarding-openingHours',
  styleNotes: 'onboarding-styleNotes',
  socialLinks: 'onboarding-socialLinks',
  rightsConfirmed: 'onboarding-rightsConfirmed',
  privacyAccepted: 'onboarding-privacyAccepted',
  uploads: 'onboarding-uploads',
};

export function createEmptyForm(): OnboardingForm {
  return {
    fullName: '',
    role: '',
    email: '',
    phone: '',
    company: '',
    legalForm: '',
    country: '',
    street: '',
    postalCode: '',
    city: '',
    taxId: '',
    taxIdNone: false,
    billingEmail: '',
    existingWebsite: '',
    desiredDomain: '',
    domainStatus: '',
    launchWindow: '',
    services: '',
    about: '',
    openingHours: '',
    styleNotes: '',
    channels: [],
    websitePhone: '',
    whatsapp: '',
    inquiryEmail: '',
    socialLinks: '',
    uploads: [],
    noPhotos: false,
    rightsConfirmed: false,
    privacyAccepted: false,
  };
}

const EMAIL_PATTERN =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

const DOMAIN_PATTERN =
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i;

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
    const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const url = new URL(withScheme);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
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

export function isValidWebsiteAddress(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  const domain = normalizeDomainInput(trimmed);
  return domain.length > 0 && isValidDomainName(domain);
}

export function normalizePhoneDisplay(raw: string): string {
  return raw.trim();
}

export function validateOnboardingStep(step: number, form: OnboardingForm): FieldErrors {
  const errors: FieldErrors = {};

  if (step === 1) {
    const fullName = form.fullName.trim();
    if (!fullName) errors.fullName = 'Bitte geben Sie Ihren Namen ein.';
    else if (fullName.length < 2) errors.fullName = 'Bitte prüfen Sie Ihren Namen.';
    else if (fullName.length > LIMITS.fullName) errors.fullName = 'Der Name ist zu lang.';

    if (form.role.trim().length > LIMITS.role) errors.role = 'Die Angabe ist zu lang.';

    const email = form.email.trim();
    if (!email) errors.email = 'Bitte geben Sie Ihre E-Mail-Adresse ein.';
    else if (!isValidEmail(email)) {
      errors.email = 'Bitte prüfen Sie Ihre E-Mail-Adresse (z. B. name@firma.at).';
    }

    if (!isValidPhone(form.phone)) {
      errors.phone = 'Bitte prüfen Sie Ihre Telefonnummer oder lassen Sie das Feld leer.';
    }

    const company = form.company.trim();
    if (!company) errors.company = 'Bitte geben Sie Ihre Firma an.';
    else if (company.length < 2) errors.company = 'Bitte prüfen Sie den Firmennamen.';
  }

  if (step === 2) {
    if (!form.country) {
      errors.country = 'Bitte wählen Sie Ihr Land aus.';
    }
    if (!form.street.trim()) errors.street = 'Bitte geben Sie Straße und Hausnummer ein.';
    if (!form.postalCode.trim()) {
      errors.postalCode = 'Bitte geben Sie Ihre Postleitzahl ein.';
    } else if (!/^[A-Za-z0-9][A-Za-z0-9 -]{1,15}$/.test(form.postalCode.trim())) {
      errors.postalCode = 'Bitte prüfen Sie Ihre Postleitzahl.';
    }
    if (!form.city.trim()) errors.city = 'Bitte geben Sie Ihren Ort ein.';

    if (!form.taxIdNone && form.country) {
      const option = getCountryOption(form.country);
      const taxLabel = option?.taxLabel ?? 'UID / Steuernummer';
      if (!form.taxId.trim()) {
        errors.taxId = `Bitte tragen Sie ${taxLabel} ein oder markieren Sie „Keine UID vorhanden“.`;
      } else if (!isValidTaxId(form.country, form.taxId)) {
        errors.taxId = `Bitte prüfen Sie das Format. ${option?.taxHint ?? ''}`.trim();
      }
    }

    if (form.billingEmail.trim() && !isValidEmail(form.billingEmail)) {
      errors.billingEmail = 'Bitte prüfen Sie die Rechnungs-E-Mail oder lassen Sie das Feld leer.';
    }
  }

  if (step === 3) {
    if (form.existingWebsite.trim() && !isValidWebsiteAddress(form.existingWebsite)) {
      errors.existingWebsite = 'Bitte geben Sie eine gültige Adresse an, z. B. meinefirma.at.';
    }
    if (form.desiredDomain.trim() && !isValidDomainName(form.desiredDomain)) {
      errors.desiredDomain = 'Bitte nur den Domainnamen angeben, z. B. meinefirma.at.';
    }
  }

  if (step === 5) {
    if (!isValidPhone(form.websitePhone)) {
      errors.websitePhone =
        'Bitte prüfen Sie die Telefonnummer oder lassen Sie das Feld leer.';
    }
    if (!isValidPhone(form.whatsapp)) {
      errors.whatsapp = 'Bitte prüfen Sie die WhatsApp-Nummer oder lassen Sie das Feld leer.';
    }
    if (form.inquiryEmail.trim() && !isValidEmail(form.inquiryEmail)) {
      errors.inquiryEmail =
        'Bitte prüfen Sie die E-Mail-Adresse oder lassen Sie das Feld leer.';
    }
  }

  if (step === 7) {
    if (!form.rightsConfirmed) {
      errors.rightsConfirmed = 'Bitte bestätigen Sie diesen Punkt.';
    }
    if (!form.privacyAccepted) {
      errors.privacyAccepted = 'Bitte bestätigen Sie die Datenschutzhinweise.';
    }
  }

  return errors;
}

export function validateAllOnboarding(form: OnboardingForm): {
  firstInvalidStep: number | null;
  errorsByStep: Record<number, FieldErrors>;
} {
  const errorsByStep: Record<number, FieldErrors> = {};
  let firstInvalidStep: number | null = null;
  for (let step = 1; step <= ONBOARDING_STEP_COUNT; step += 1) {
    const errors = validateOnboardingStep(step, form);
    if (Object.keys(errors).length > 0) {
      errorsByStep[step] = errors;
      if (firstInvalidStep === null) firstInvalidStep = step;
    }
  }
  return { firstInvalidStep, errorsByStep };
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
