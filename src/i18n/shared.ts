import type { JurisdictionId } from '../config/offerVariants';

export interface JurisdictionMeta {
  id: JurisdictionId;
  code: string;
  label: string;
  lang: string;
  currency: 'EUR' | 'GBP';
  symbol: '€' | '£';
  legalNoticePath: '/impressum' | '/legal-notice';
  privacyPath: '/datenschutz' | '/privacy-policy';
  legalNoticeLabel: string;
  privacyLabel: string;
  accessibilityLabel: string;
  authorityName: string;
  hasMandatoryPhoneCta: boolean;
  showFounderPhotoSlot: boolean;
}

export const JURISDICTIONS: JurisdictionMeta[] = [
  {
    id: 'dach',
    code: 'DE · DACH',
    label: 'Österreich · Deutschland · Schweiz',
    lang: 'de-AT',
    currency: 'EUR',
    symbol: '€',
    legalNoticePath: '/impressum',
    privacyPath: '/datenschutz',
    legalNoticeLabel: 'Impressum',
    privacyLabel: 'Datenschutz',
    accessibilityLabel: 'Barrierefreiheit',
    authorityName: 'Österreichische Datenschutzbehörde (DSB)',
    hasMandatoryPhoneCta: false,
    showFounderPhotoSlot: true,
  },
  {
    id: 'uk',
    code: 'EN · UK',
    label: 'United Kingdom (England & Wales)',
    lang: 'en-GB',
    currency: 'GBP',
    symbol: '£',
    legalNoticePath: '/legal-notice',
    privacyPath: '/privacy-policy',
    legalNoticeLabel: 'Legal Notice',
    privacyLabel: 'Privacy Policy',
    accessibilityLabel: 'Accessibility',
    authorityName: 'Information Commissioner’s Office (ICO)',
    hasMandatoryPhoneCta: true,
    showFounderPhotoSlot: false,
  },
  {
    id: 'ie',
    code: 'EN · IE',
    label: 'Republic of Ireland',
    lang: 'en-IE',
    currency: 'EUR',
    symbol: '€',
    legalNoticePath: '/legal-notice',
    privacyPath: '/privacy-policy',
    legalNoticeLabel: 'Legal Notice',
    privacyLabel: 'Privacy Policy',
    accessibilityLabel: 'Accessibility',
    authorityName: 'Data Protection Commission (DPC)',
    hasMandatoryPhoneCta: true,
    showFounderPhotoSlot: false,
  },
];

export const OPERATOR = {
  brand: 'VELTOR',
  owner: 'Ante Katic',
  ownerRoleDe: 'Gründer & Lead Infrastructure Architect',
  ownerRoleEn: 'Founder & Lead Infrastructure Architect',
  street: 'Speisinger Straße 18/1/9',
  cityZip: '1130 Wien',
  countryDe: 'Österreich',
  countryEn: 'Austria',
  email: 'ante.katic@veltorweb.com',
  // Set real E.164 tel: hrefs (e.g. 'tel:+442079460199') before launch; empty string prevents dialing dummy numbers.
  phoneHrefDach: '',
  phoneHrefUk: '',
  phoneHrefIe: '',
  phonePlaceholderDe: '[PLACEHOLDER: Geschäftliche Telefonnummer vor Launch ergänzen]',
  phonePlaceholderUk: '[PLACEHOLDER: UK Business Telephone Number]',
  phonePlaceholderIe: '[PLACEHOLDER: Irish Business Telephone Number]',
  vatPlaceholderDe: '[PLACEHOLDER: UID-Nr. oder Hinweis Kleinunternehmerregelung (§ 6 Abs. 1 Z 27 UStG)]',
  companiesHousePlaceholderUk:
    '[PLACEHOLDER: Companies House Registration Number (if UK entity registered; otherwise EU cross-border sole trader Ante Katic, Vienna)]',
  croPlaceholderIe:
    '[PLACEHOLDER: Irish CRO Registration Number (if IE entity registered; otherwise EU cross-border sole trader Ante Katic, Vienna)]',
  ieVatPlaceholder: '[PLACEHOLDER: Irish VAT Number (if applicable)]',
  founderPhotoPlaceholderUrl: '',
  chamberDe: 'Wirtschaftskammer Wien (WKO, Fachgruppe UBIT)',
  authorityDe: 'Magistratisches Bezirksamt des 16. Bezirkes',
  calLink: 'https://cal.com/veltorcore/15min',
  domain: 'https://veltorweb.com',
} as const;

export function getOperatorPhoneHref(jurisdiction: JurisdictionId): string {
  if (jurisdiction === 'uk') return OPERATOR.phoneHrefUk;
  if (jurisdiction === 'ie') return OPERATOR.phoneHrefIe;
  return OPERATOR.phoneHrefDach;
}

export function getOperatorPhoneDisplay(jurisdiction: JurisdictionId): string {
  if (jurisdiction === 'uk') return OPERATOR.phonePlaceholderUk;
  if (jurisdiction === 'ie') return OPERATOR.phonePlaceholderIe;
  return OPERATOR.phonePlaceholderDe;
}

export interface EstimatorOption {
  id: string;
  label: string;
}

export interface EstimatorResultSpec {
  architectureName: string;
  responseTarget: string;
  deliveryWindow: string;
  modules: string[];
  summaryNote: string;
}

export interface ContentBundle {
  metaTitle: string;
  metaDescription: string;
  skipToContent: string;
  nav: {
    solutions: string;
    process: string;
    proof: string;
    auditCta: string;
    auditCtaShort: string;
    campaignTopBarCta: string;
    mobileCallLabel: string;
    mobileCallFallbackLabel: string;
    mobileStickyCta: string;
    mobileStickySub: string;
  };
  heroProofStrip: Array<{ value: string; label: string }>;
  riskReversal: {
    heading: string;
    steps: Array<{ stepNumber: string; title: string; detail: string }>;
    guarantees: string[];
  };
  founderSlot: {
    caption: string;
    slotCode: string;
    specNote: string;
    directContactLabel: string;
  };
  credibilityBridge: {
    heading: string;
    subtitle: string;
    specs: Array<{ label: string; value: string; detail: string }>;
    registryBlockTitle: string;
    registryRows: Array<{ label: string; value: string }>;
  };
  estimator: {
    title: string;
    subtitle: string;
    sectorLabel: string;
    sectors: EstimatorOption[];
    volumeLabel: string;
    volumes: EstimatorOption[];
    responseLabel: string;
    responses: EstimatorOption[];
    resultHeading: string;
    architectureLabel: string;
    responseTargetLabel: string;
    deliveryWindowLabel: string;
    includedLabel: string;
    auditCta: string;
    auditCtaNote: string;
    hydrationReadyLabel: string;
    getResult: (sectorId: string, volumeId: string, responseId: string) => EstimatorResultSpec;
  };
  proofMatrix: {
    heading: string;
    subtitle: string;
    sectors: Array<{
      id: string;
      name: string;
      scope: string;
      mechanism: string;
      complianceFocus: string;
    }>;
    fitTitle: string;
    fitItems: string[];
    notFitTitle: string;
    notFitItems: string[];
  };
  offerStack: {
    heading: string;
    subtitle: string;
    architecturePillars: Array<{
      title: string;
      summary: string;
      deliverables: string[];
    }>;
    scopeSeparationTitle: string;
    setupCard: {
      title: string;
      badge: string;
      description: string;
      points: string[];
      cta: string;
    };
    maintenanceCard: {
      title: string;
      badge: string;
      description: string;
      points: string[];
      note: string;
    };
    highTicketNotice: string;
  };
  funnel: {
    heading: string;
    subtitle: string;
    progressAriaLabel: string;
    stepLabel: (step: number, total: number) => string;
    step1Title: string;
    step1Options: Array<{ id: string; label: string; hint: string }>;
    step2Title: string;
    ticketLabel: string;
    ticketOptions: string[];
    timelineLabel: string;
    timelineOptions: string[];
    step3Title: string;
    step3Intro: string;
    budgetLabel: string;
    budgetOptions: Array<{ id: string; label: string; scopeHint: string }>;
    maintenanceLabel: string;
    maintenanceOptions: string[];
    step4Title: string;
    estimatorSummaryLabel: string;
    nameLabel: string;
    namePlaceholder: string;
    companyLabel: string;
    companyPlaceholder: string;
    companyInferredHint: string;
    domainLabel: string;
    phoneLabel: string;
    phonePlaceholder: string;
    phoneHelper: string;
    emailLabel: string;
    emailPlaceholder: string;
    emailTypoSuggestion: (suggested: string) => string;
    submitMicrocopy: string;
    fieldErrorMessages: {
      fullName: string;
      company: string;
      phone: string;
      workEmail: string;
      privacyAccepted: string;
    };
    privacyTextBeforeLink: string;
    privacyLinkText: string;
    privacyTextAfterLink: string;
    marketingOptInText: string;
    backButton: string;
    nextButton: string;
    submitButton: string;
    submittingButton: string;
    validationSummary: string;
    statusChecking: string;
    fallbackError: string;
  };
  thankYou: {
    heading: string;
    referenceLabel: string;
    queueLabel: string;
    slaLabel: string;
    channelMessages: Record<'cold-paid' | 'warm-outreach' | 'high-intent-search' | 'direct', string>;
    checklistHeading: string;
    checklistItems: string[];
    calendarHeading: string;
    calendarCta: string;
    resetButton: string;
  };
  cookie: {
    title: string;
    body: string;
    rejectAll: string;
    acceptAll: string;
    manageLabel: string;
  };
  footer: {
    col1Title: string;
    col1Note: string;
    col2Title: string;
    col3Title: string;
    directAdRouteLabel: string;
    cookieSettings: string;
    jurisdictionSwitchLabel: string;
    rightsNote: string;
  };
  legal: {
    backToSite: string;
    imprintTitle: string;
    privacyTitle: string;
    accessibilityTitle: string;
    imprintBlocks: Array<{ heading: string; lines: string[] }>;
    privacyBlocks: Array<{ heading: string; lines: string[] }>;
    accessibilityBlocks: Array<{ heading: string; lines: string[] }>;
  };
}
