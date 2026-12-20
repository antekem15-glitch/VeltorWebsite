import { ENABLED_JURISDICTIONS, type JurisdictionId } from '../config/offerVariants';

export type TierId = 'core' | 'engine' | 'command';
export type SectorId = 'medical' | 'legal' | 'trades' | 'b2b';

export interface JurisdictionMeta {
  id: JurisdictionId;
  code: string;
  label: string;
  lang: string;
  currency: 'EUR' | 'GBP'| 'USD';
  symbol: '€' | '£'| '$';
  legalNoticePath: '/impressum' | '/legal-notice';
  privacyPath: '/datenschutz' | '/privacy-policy';
  legalNoticeLabel: string;
  privacyLabel: string;
  accessibilityLabel: string;
  authorityName: string;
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
  },
  {
  id: 'us',
  code: 'EN · US',
  label: 'United States',
  lang: 'en-US',
  currency: 'USD', 
  symbol: '$',
  legalNoticePath: '/legal-notice',
  privacyPath: '/privacy-policy',
  legalNoticeLabel: 'Legal Notice',
  privacyLabel: 'Privacy Policy',
  accessibilityLabel: 'Accessibility',
  authorityName: 'FTC (CAN-SPAM) / DSB (EU)',
},
];

/** Jurisdictions currently shown in switchers. Disabled markets stay in JURISDICTIONS for later. */
export const ACTIVE_JURISDICTIONS: JurisdictionMeta[] = JURISDICTIONS.filter((j) =>
  ENABLED_JURISDICTIONS.includes(j.id)
);

export const OPERATOR = {
  brand: 'VELTOR',
  owner: 'Ante Katic',
  ownerRoleDe: 'Gründer & Lead Infrastructure Architect',
  ownerRoleEn: 'Founder & Lead Infrastructure Architect',
  street: 'Speisinger Straße 18/1/9',
  cityZip: '1130 Wien',
  countryDe: 'Österreich',
  countryEn: 'Austria',
  email: 'info@veltorweb.com',
  legalEmail: 'info@veltorweb.com',
  phoneDisplay: '+43 660 6455188',
  phoneLocal: '0660 6455188',
  phoneHref: 'tel:+436606455188',
  chamberDe: 'Wirtschaftskammer Wien (WKO, Fachgruppe UBIT)',
  chamberEn: 'Vienna Chamber of Commerce (WKO, UBIT)',
  authorityDe: 'Magistratisches Bezirksamt des 13. und 14. Bezirkes',
  authorityEn: 'Municipal District Office of the 13th and 14th District, Vienna (Magistratisches Bezirksamt des 13. und 14. Bezirkes)',
  tradeLawUrl: 'https://www.ris.bka.gv.at',
  calLink: 'https://cal.com/veltorcore/15min',
  domain: 'https://www.veltorcore.com',
} as const;

export interface EstimatorOption {
  id: string;
  label: string;
}

export interface EstimatorResultSpec {
  tierId: TierId;
  tierLabel: string;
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
    sectors: string;
    solutions: string;
    process: string;
    proof: string;
    sectorsMobile: string;
    solutionsMobile: string;
    proofMobile: string;
    auditCta: string;
    auditCtaShort: string;
    campaignTopBarCta: string;
    mobileStickyCta: string;
    mobileStickySub: string;
  };
  heroEyebrow: string;
  heroProofStrip: Array<{ value: string; label: string }>;
  riskReversal: {
    heading: string;
    steps: Array<{ stepNumber: string; title: string; detail: string }>;
    guarantees: string[];
  };
  founderSlot: {
    caption: string;
    subtitle: string;
    directCallLabel: string;
  };
  credibilityBridge: {
    heading: string;
    subtitle: string;
    beforeAfterTitle: string;
    beforeLabel: string;
    afterLabel: string;
    beforeAfterRows: Array<{ metric: string; before: string; after: string }>;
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
    deltaLabel: string;
    tierLabelHeading: string;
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
    mechanismLabel: string;
    timingLabel: string;
    complianceLabel: string;
    tierLabel: string;
    sectors: Array<{
      id: SectorId;
      name: string;
      regionBadge: string;
      outcome: string;
      mechanism: string;
      operationalTiming: string;
      complianceFocus: string;
      tierId: TierId;
      tierBadge: string;
      ctaLabel: string;
    }>;
    fitTitle: string;
    fitItems: string[];
    notFitTitle: string;
    notFitItems: string[];
  };
  offerStack: {
    heading: string;
    subtitle: string;
    tiersHeading: string;
    tiersSubtitle: string;
    tiers: Array<{
      id: TierId;
      name: string;
      priceRange: string;
      deliveryWindow: string;
      badge?: string;
      recommended?: boolean;
      bestFor: string;
      deliverables: string[];
      ctaLabel: string;
    }>;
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
    estimatedTimeLabel: string;
    stepTitles: [string, string, string, string];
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
    phoneToggleLabel: string;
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
    fallbackHeading: string;
    pageTitle: string;
    backToSite: string;
    referenceLabel: string;
    queueLabel: string;
    slaLabel: string;
    queueLabels: {
      priority: string;
      standard: string;
    };
    slaLabels: {
      priority: string;
      standard: string;
    };
    channelMessages: Record<'cold-paid' | 'warm-outreach' | 'high-intent-search' | 'direct', string>;
    checklistHeading: string;
    checklistItems: string[];
    calendarHeading: string;
    calendarSubline: string;
    calendarCta: string;
    directContactNote: string;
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
    imprintBlocks: Array<{ heading: string; lines: string[]; emphasis?: 'objection' }>;
    privacyBlocks: Array<{ heading: string; lines: string[]; emphasis?: 'objection' }>;
    accessibilityBlocks: Array<{ heading: string; lines: string[]; emphasis?: 'objection' }>;
  };
}
