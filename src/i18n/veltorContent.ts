import type { JurisdictionId } from '../config/offerVariants';

export interface JurisdictionOption {
  id: JurisdictionId;
  lang: string;
  locale: string;
  currency: 'EUR' | 'GBP';
  label: string;
  shortName: string;
  legalSlug: '/impressum' | '/legal-notice';
  privacySlug: '/datenschutz' | '/privacy-policy';
}

export const JURISDICTIONS: JurisdictionOption[] = [
  {
    id: 'dach',
    lang: 'de-AT',
    locale: 'de-AT',
    currency: 'EUR',
    label: 'DE · DACH',
    shortName: 'DACH (AT / DE / CH)',
    legalSlug: '/impressum',
    privacySlug: '/datenschutz',
  },
  {
    id: 'uk',
    lang: 'en-GB',
    locale: 'en-GB',
    currency: 'GBP',
    label: 'EN · UK',
    shortName: 'United Kingdom (England & Wales)',
    legalSlug: '/legal-notice',
    privacySlug: '/privacy-policy',
  },
  {
    id: 'ie',
    lang: 'en-IE',
    locale: 'en-IE',
    currency: 'EUR',
    label: 'EN · IE',
    shortName: 'Republic of Ireland',
    legalSlug: '/legal-notice',
    privacySlug: '/privacy-policy',
  },
];

export const OPERATOR = {
  brand: 'VELTOR',
  owner: 'Ante Katic',
  street: 'Speisinger Straße 18/1/9',
  cityZip: '1130 Wien',
  countryDe: 'Österreich',
  countryEn: 'Austria',
  email: 'ante.katic@veltorweb.com',
  phoneDisplay: '[PLACEHOLDER: Geschäftliche Telefonnummer vor Launch ergänzen]',
  phoneHref: 'mailto:ante.katic@veltorweb.com',
  calLink: 'https://cal.com/veltorcore/15min',
  chamberDe: 'Magistratisches Bezirksamt des 16. Bezirkes · Wirtschaftskammer Wien (WKO, Fachgruppe UBIT)',
  uidDe: '[PLACEHOLDER: UID-Nummer oder Kleinunternehmer-Hinweis gem. § 6 Abs. 1 Z 27 UStG bestätigen]',
  siteUrl: 'https://veltorweb.com',
};

export interface LegalBlock {
  heading: string;
  text: string;
}

export interface NicheCalcItem {
  id: string;
  label: string;
  defaultTicket: number;
  min: number;
  max: number;
  step: number;
  lostDealsMonth: number;
}

export interface PricingTier {
  badge: string;
  pill?: string;
  name: string;
  desc: string;
  price: string;
  cta: string;
  value: string;
  featured: boolean;
  roiBox?: string;
  features: Array<{ ok: boolean; strong: boolean; text: string }>;
}

export interface RegionContent {
  metaTitle: string;
  metaDescription: string;
  header: {
    skipToContent: string;
    cta: string;
    topAria: string;
    callLabel: string;
  };
  hero: {
    trustLedger: Array<{ label: string; value: string; detail: string }>;
    quickStartEyebrow: string;
    quickStartTitle: string;
    quickStartSub: string;
    quickStartOptions: Array<{ id: string; label: string; sub: string }>;
    quickStartFootnote: string;
  };
  proof: {
    eyebrow: string;
    heading: string;
    lead: string;
    painLabel: string;
    solutionLabel: string;
    fitEyebrow: string;
    fitGoodTitle: string;
    fitGoodItems: string[];
    fitBadTitle: string;
    fitBadItems: string[];
    sectors: Array<{
      id: string;
      title: string;
      subtitle: string;
      ticket: string;
      pain: string;
      solution: string;
    }>;
  };
  leak: {
    eyebrow: string;
    heading: string;
    bodyBeforeStrong: string;
    bodyStrong: string;
    fact1Title: string;
    fact1Body: string;
    fact2Title: string;
    fact2Body: string;
    calcTitle: string;
    calcBadge: string;
    step1Label: string;
    step2Label: string;
    sliderAria: string;
    decreaseAria: string;
    increaseAria: string;
    step3Label: string;
    dealSingular: string;
    dealPlural: string;
    dealShortSingular: string;
    dealShortPlural: string;
    perMonthSuffix: string;
    annualLossLabel: string;
    monthlyLossLabel: string;
    counterNote: string;
    niches: NicheCalcItem[];
  };
  offer: {
    eyebrow: string;
    heading: string;
    lead: string;
    pillars: Array<{
      step: string;
      name: string;
      tech: string;
      benefit: string;
      desc: string;
    }>;
    bonusesTitle: string;
    bonuses: Array<{ title: string; valueLabel: string; detail: string }>;
    pricingHeading: string;
    pricingLead: string;
    vatNote: string;
    tiers: PricingTier[];
  };
  funnel: {
    eyebrow: string;
    heading: string;
    selectedPlanPrefix: string;
    changePlan: string;
    progressLabel: string;
    stepLabels: [string, string, string, string];
    step1Title: string;
    industries: Array<{ id: string; label: string; sub: string }>;
    step2Title: string;
    ticketSizes: string[];
    timelineLabel: string;
    timelines: string[];
    step3Title: string;
    step3Body: string;
    step4Title: string;
    nameLabel: string;
    namePlaceholder: string;
    companyLabel: string;
    companyPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    privacyNoticePrefix: string;
    privacyLinkText: string;
    privacyNoticeSuffix: string;
    marketingOptIn: string;
    backBtn: string;
    nextBtn: string;
    submitBtn: string;
    submittingBtn: string;
    validationSummary: string;
    networkError: string;
    errors: {
      fullName: string;
      company: string;
      phone: string;
      workEmail: string;
      privacyAccepted: string;
    };
  };
  thankYou: {
    badge: string;
    headingPrefix: string;
    channelMessages: Record<'cold-paid' | 'warm-outreach' | 'high-intent-search' | 'direct', string>;
    refLabel: string;
    queueLabel: string;
    slaLabel: string;
    nextStepsTitle: string;
    nextSteps: string[];
    prepTitle: string;
    prepItems: string[];
    bookCallCta: string;
    resetCta: string;
  };
  cookie: {
    ariaLabel: string;
    title: string;
    body: string;
    privacyLinkLabel: string;
    rejectAll: string;
    acceptAll: string;
  };
  footer: {
    brandDesc: string;
    complianceBadge: string;
    colTitle: string;
    legalLinkLabel: string;
    privacyLinkLabel: string;
    accessibilityLinkLabel: string;
    revokeCookiesLabel: string;
    locationTitle: string;
    copyright: string;
    tagline: string;
  };
  legalPages: {
    backToSite: string;
    imprint: { title: string; eyebrow: string; blocks: LegalBlock[] };
    privacy: { title: string; eyebrow: string; blocks: LegalBlock[] };
    accessibility: { title: string; eyebrow: string; blocks: LegalBlock[] };
  };
}

export const CONTENT: Record<JurisdictionId, RegionContent> = {
  dach: {
    metaTitle: 'VELTOR | High-Speed Websites, Landingpages & KI-Automatisierung (DACH)',
    metaDescription:
      'VELTOR entwickelt Sub-1s-Websites, Direct-Response-Landingpages und KI-Lead-Automatisierung für High-Ticket-Betriebe in Österreich, Deutschland und der Schweiz.',
    header: {
      skipToContent: 'Direkt zum Inhalt springen',
      cta: 'System-Check starten',
      topAria: 'VELTOR Startseite',
      callLabel: 'Direktkontakt',
    },
    hero: {
      trustLedger: [
        { label: 'Ladezeit-Architektur', value: '< 1,0 Sek.', detail: 'Inline-CSS & Zero-Bloat-Build' },
        { label: 'Lead-Routing', value: 'Echtzeit', detail: 'Persistente Queue + CRM / E-Mail' },
        { label: 'Rechtsrahmen', value: 'DACH / UK / IE', detail: 'DSGVO · TDDDG / TKG · WCAG 2.2 AA' },
        { label: 'Projektmodell', value: 'Festpreis', detail: 'Klare Pakete ab 5.000 € zzgl. USt.' },
      ],
      quickStartEyebrow: 'Schritt 1 von 4 · Potenzial-Check',
      quickStartTitle: 'Welche Branche möchten Sie automatisieren?',
      quickStartSub: 'Wählen Sie Ihr Segment. Der Funnel übernimmt Ihre Auswahl direkt.',
      quickStartOptions: [
        { id: 'handwerk', label: 'Handwerk, Bau & Energetik', sub: 'PV, Wärmepumpen, Sanierung, Dachbau' },
        { id: 'medizin', label: 'Privatpraxen & Ästhetische Medizin', sub: 'Wahlärzte, Dermatologie, KFO, Chirurgie' },
        { id: 'immobilien', label: 'Immobilien & Kanzleien', sub: 'Bauträger, Makler, Wirtschaftsrecht' },
        { id: 'b2b', label: 'B2B-Beratung & Industrie', sub: 'Spezialdienstleister, Agenturen, Technik' },
      ],
      quickStartFootnote: 'Verarbeitung der Anfrage gemäß Art. 6 Abs. 1 lit. b DSGVO · Kein Verkaufsdruck.',
    },
    proof: {
      eyebrow: 'Spezialisierte High-Ticket-Segmente',
      heading: 'Keine generischen Agentur-Templates. Gebaut für Betriebe mit hohem Auftragswert.',
      lead: 'Ab einem Kundenwert von 3.000 € bis 30.000 €+ kostet jede unnötige Sekunde Ladezeit und jedes verspätete manuelle Rückruf-Postfach direkt Marge.',
      painLabel: 'Engpass heute',
      solutionLabel: 'VELTOR Infrastruktur',
      fitEyebrow: 'Relevanz-Filter',
      fitGoodTitle: 'Wann VELTOR exakt passt',
      fitGoodItems: [
        'Ihr durchschnittlicher Auftragswert oder Deckungsbeitrag liegt bei 3.000 € bis 50.000 €+.',
        'Sie wollen Websites, Kampagnen-Landingpages und automatisierte Lead-Qualifizierung aus einer Hand.',
        'Sie brauchen rechtssichere Umsetzung für DACH, UK oder Irland ohne Baukasten-Ballast.',
      ],
      fitBadTitle: 'Wann wir nicht der richtige Partner sind',
      fitBadItems: [
        'Sie suchen eine reine 900-€-Visitenkarte ohne Lead-Prozess oder Messbarkeit.',
        'Sie möchten hunderte WordPress-Plugins selbst pflegen statt schlanken Produktionscode zu nutzen.',
        'Sie haben aktuell keine Kapazität, qualifizierte Neuanfragen innerhalb von 24 Stunden anzunehmen.',
      ],
      sectors: [
        {
          id: 'handwerk',
          title: 'Handwerk & Energetik',
          subtitle: 'PV, Wärmepumpen, Dach- & Sanierungsbau',
          ticket: 'Aufträge typisch 10.000 € bis 50.000 €+',
          pain: 'Kleinreparaturen verstopfen das Telefon, während lukrative Sanierungs-Interessenten nach zwei Tagen Wartezeit bei schnelleren Anbietern anfragen.',
          solution: 'Interaktiver PLZ-/Eignungs-Check im Hero filtert Volumen, Gebäudeart und Zeitfenster vorab und routet Top-Anfragen sofort an die Projektleitung.',
        },
        {
          id: 'medizin',
          title: 'Privatpraxen & Ästhetische Medizin',
          subtitle: 'Wahlärzte, Dermatologie, KFO & Fachzentren',
          ticket: 'Behandlungen typisch 3.000 € bis 8.000 €+',
          pain: 'Der Empfang ist mit Routine-Anrufen überlastet; Selbstzahler finden keinen diskreten, datenschutzkonformen Einstieg und brechen ab.',
          solution: 'Datensparsame Online-Vorqualifizierung mit Art.-9-DSGVO-Hinweis direkt am Formular, einwilligungsbasierten Termin-Erinnerungen und klarer Ablauf-Führung.',
        },
        {
          id: 'immobilien',
          title: 'Immobilien & Kanzleien',
          subtitle: 'Bauträger, Gewerbeimmobilien & Wirtschaftskanzleien',
          ticket: 'Mandate & Objekte 5- bis 7-stellig',
          pain: 'Unqualifizierte Exposé- oder Gratis-Erstberatungs-Anfragen binden Partnerzeit, während kaufkräftige Entscheider zu lange warten.',
          solution: 'Strukturierter Triage-Funnel erfasst Objektart, Volumenrahmen und Dringlichkeit vor dem Erstgespräch und liefert ein sauberes Kurz-Briefing.',
        },
        {
          id: 'b2b',
          title: 'B2B-Beratung & Industrie',
          subtitle: 'Unternehmensberatung, Spezialzulieferer & Tech',
          ticket: 'Projekte & Retainer 5.000 € bis 30.000 €+',
          pain: 'Anfragen landen unstrukturiert in Sammelpostfächern ohne Attribution, Scoring oder klare Zuständigkeit im Vertrieb.',
          solution: 'Multi-Step-Qualifizierung mit UTM-/Click-ID-Attribution, persistenter Supabase-Queue und Echtzeit-Benachrichtigung an Geschäftsführung oder Closer.',
        },
      ],
    },
    leak: {
      eyebrow: 'Interaktives Rechenmodell (Ihre eigenen Zahlen)',
      heading: 'Was kostet es Ihren Betrieb, wenn jeden Monat nur 1 bis 2 Anfragen liegen bleiben?',
      bodyBeforeStrong: 'Interessenten beschweren sich selten über eine langsame Website oder späte Rückmeldung.',
      bodyStrong: 'Sie beauftragen stillschweigend den ersten glaubwürdigen Anbieter, der sauber und schnell reagiert.',
      fact1Title: 'Hebel 1: Reaktionszeit & Vorqualifizierung',
      fact1Body:
        'Statt passiver Kontaktformulare in Sammelpostfächern erfasst das VELTOR Backend Bedarf, Budgetrahmen und Zeitfenster strukturiert und routet priorisierte Anfragen in Sekunden.',
      fact2Title: 'Hebel 2: Verbindliche Termin- & Follow-up-Prozesse',
      fact2Body:
        'Klare Bestätigungsseiten (ThankYouView), Vorbereitungs-Checklisten und einwilligungsbasierte Erinnerungen senken unnötige Reibung zwischen Anfrage und Erstgespräch.',
      calcTitle: 'Eigene Opportunitätskosten simulieren',
      calcBadge: 'Interaktives Modell',
      step1Label: '1. Branche als Ausgangswert wählen:',
      step2Label: '2. Ihr Deckungsbeitrag pro Auftrag:',
      sliderAria: 'Durchschnittlicher Deckungsbeitrag pro Auftrag',
      decreaseAria: 'Auftragswert um einen Schritt verringern',
      increaseAria: 'Auftragswert um einen Schritt erhöhen',
      step3Label: '3. Geschätzte verlorene Aufträge pro Monat:',
      dealSingular: 'Auftrag',
      dealPlural: 'Aufträge',
      dealShortSingular: 'Auftrag',
      dealShortPlural: 'Aufträge',
      perMonthSuffix: '/ Mo.',
      annualLossLabel: 'Rechnerisches Jahrespotenzial (12 Monate):',
      monthlyLossLabel: 'Pro Monat:',
      counterNote:
        'Rechenbeispiel auf Basis Ihrer Eingaben: Bereits ein einziger zusätzlich gewonnener Auftrag im Jahr übersteigt häufig die einmalige Investition in die VELTOR Vector Engine (7.000 € zzgl. USt.).',
      niches: [
        { id: 'handwerk', label: 'Handwerk & Energetik', defaultTicket: 12000, min: 4000, max: 40000, step: 1000, lostDealsMonth: 1 },
        { id: 'arzt', label: 'Privatpraxis / Selbstzahler', defaultTicket: 4000, min: 1500, max: 12000, step: 500, lostDealsMonth: 2 },
        { id: 'immo', label: 'Immobilien & Kanzlei', defaultTicket: 18000, min: 5000, max: 50000, step: 1000, lostDealsMonth: 1 },
        { id: 'b2b', label: 'B2B & Beratung', defaultTicket: 7500, min: 2500, max: 30000, step: 500, lostDealsMonth: 1 },
      ],
    },
    offer: {
      eyebrow: 'Das VELTOR Komplett-System',
      heading: 'Drei Bausteine: Sub-1s-Frontend, Conversion-Funnel und Fail-Safe-KI-Backend.',
      lead: 'Keine isolierte Design-Hülle, sondern eine durchgehend verknüpfte Lead- und Automatisierungs-Infrastruktur.',
      pillars: [
        {
          step: '01',
          name: 'Sub-1s Corporate Website & Landingpages',
          tech: 'React / Next.js / Vite · Inline-CSS',
          benefit: 'Zero-Bloat-Code, 100/100 Lighthouse-Architektur & Multi-Region-Fähigkeit.',
          desc: 'Schlanker Produktionscode ohne Plugin-Altlasten. Above-the-Fold HTML-Shell und Inline-CSS sorgen für sofortigen First Paint auch im mobilen Netz.',
        },
        {
          step: '02',
          name: 'Direct-Response Qualifizierungs-Funnel',
          tech: 'Multi-Step + A/B-Varianten + Attribution',
          benefit: 'Vorqualifizierte Anfragen statt unstrukturierter Freitext-Mails.',
          desc: 'Jeder Interessent wird in 3 bis 4 klaren Schritten geführt. UTM-Parameter, Click-IDs und Angebots-Varianten werden sauber mitgeführt.',
        },
        {
          step: '03',
          name: 'KI-Triage & Ausfallsicheres Backend',
          tech: 'Serverless API · Postgres RLS · Make/CRM',
          benefit: 'Kein Lead-Verlust durch persistente Queue, Validierung und Echtzeit-Routing.',
          desc: 'Eingehende Anfragen werden serverseitig bereinigt, dauerhaft gespeichert, nach Priorität geroutet und erst danach an Ihr CRM, E-Mail- oder Benachrichtigungs-Setup übergeben.',
        },
      ],
      bonusesTitle: 'Im Aufbau standardmäßig enthalten (Value Stack)',
      bonuses: [
        {
          title: 'Multi-Jurisdiction Legal & Consent Setup',
          valueLabel: 'Inkludiert',
          detail: 'Saubere Trennung für DACH (ECG/DDG/DSGVO/TKG), UK (Companies Act/UK GDPR/PECR) und Irland (CRO/DPC/SI 336) inkl. Consent Mode v2.',
        },
        {
          title: 'Agentic Discovery & SEO-Fundament',
          valueLabel: 'Inkludiert',
          detail: 'Valide robots.txt, llms.txt, /.well-known/ard.json (RFC-8141), Security-Header und strukturierte Schema.org-Daten.',
        },
        {
          title: 'Fail-Safe Lead-Queue & Alerting',
          valueLabel: 'Inkludiert',
          detail: 'Honeypot, Idempotency-Key, Rate-Limiting und Fehler-Alert-Webhook, damit bei CRM-Ausfällen kein einziger Lead verloren geht.',
        },
      ],
      pricingHeading: 'Transparente Festpreis-Pakete für den Komplettaufbau',
      pricingLead: 'Einmalige Aufbau-Investition für B2B-Kunden ohne versteckte Lizenz-Abhängigkeiten. Optionale laufende Betreuung wird separat vereinbart.',
      vatNote: 'einmalig zzgl. gesetzl. USt. (B2B)',
      tiers: [
        {
          badge: 'Fundament',
          name: 'VELTOR Core',
          desc: 'Hochgeschwindigkeits-Website plus erste Kampagnen-Landingpage mit sauberem E-Mail-Routing.',
          price: '5.000 €',
          cta: 'VELTOR Core anfragen',
          value: 'VELTOR Core (5.000 €)',
          featured: false,
          features: [
            { ok: true, strong: false, text: 'High-Speed Corporate Website (Sub-1s-Architektur)' },
            { ok: true, strong: false, text: '1x Conversion-isolierte Kampagnen-Landingpage' },
            { ok: true, strong: false, text: 'DACH / UK / IE Compliance & Consent Mode v2' },
            { ok: true, strong: false, text: 'Serverless Lead-API mit automatischer E-Mail-Zustellung' },
            { ok: false, strong: false, text: 'Keine KI-Lead-Triage & kein CRM-Routing' },
            { ok: false, strong: false, text: 'Keine automatisierte Follow-up- & Erinnerungs-Strecke' },
          ],
        },
        {
          badge: 'Empfohlenes Komplettsystem',
          pill: 'Meistgewählt',
          name: 'VELTOR Vector Engine',
          desc: 'Komplette Web-Infrastruktur plus Multi-Step-Funnel und KI-Automatisierung für maximale Abschlussgeschwindigkeit.',
          price: '7.000 €',
          cta: 'Vector Engine anfragen',
          value: 'VELTOR Vector Engine (7.000 €)',
          featured: true,
          roiBox: 'Wirtschaftliche Logik: Ein einziger geretteter High-Ticket-Auftrag oder zwei Privatbehandlungen decken in der Regel die gesamte Aufbau-Investition.',
          features: [
            { ok: true, strong: true, text: 'Alles aus dem 5.000-€-Core-Paket enthalten' },
            { ok: true, strong: true, text: 'Multi-Step-Qualifier mit A/B-Test-Varianten & UTM-Attribution' },
            { ok: true, strong: true, text: 'Persistente Lead-Queue (Supabase RLS) + Echtzeit-Routing' },
            { ok: true, strong: true, text: 'KI-gestützte Lead-Triage & strukturiertes Erstgesprächs-Briefing' },
            { ok: true, strong: true, text: 'Terminbuchungs- & einwilligungsbasierte Erinnerungs-Automation' },
            { ok: true, strong: true, text: 'Launch-Übergabe & Tracking-Verifikation' },
          ],
        },
        {
          badge: 'Enterprise & Multi-Standort',
          name: 'VELTOR Command',
          desc: 'Für Mehrbetrieb-Strukturen, internationale DACH/UK/IE-Anbieter und individuelle CRM-/API-Workflows.',
          price: '10.000 €',
          cta: 'Command besprechen',
          value: 'VELTOR Command (10.000 €)',
          featured: false,
          features: [
            { ok: true, strong: true, text: 'Alles aus der 7.000-€-Vector-Engine enthalten' },
            { ok: true, strong: false, text: 'Multi-Region-Setup (DACH + UK + IE) inkl. Subdomain-Funnels' },
            { ok: true, strong: false, text: 'Individuelle CRM-, Praxis- oder ERP-API-Anbindung' },
            { ok: true, strong: false, text: 'Erweiterte KI-Workflows & interne Eskalations-Alerts' },
            { ok: true, strong: false, text: '30-Tage Post-Launch-Conversion-Review' },
          ],
        },
      ],
    },
    funnel: {
      eyebrow: 'Direktanfrage · 4 kurze Schritte',
      heading: 'Lassen Sie uns Ihr VELTOR Setup konkret kalkulieren.',
      selectedPlanPrefix: 'Vorgewähltes Paket:',
      changePlan: 'zurücksetzen',
      progressLabel: 'Fortschritt der System-Anfrage',
      stepLabels: ['1. Branche', '2. Volumen', '3. Status', '4. Kontakt'],
      step1Title: 'Schritt 1 von 4: In welchem Segment ist Ihr Betrieb tätig?',
      industries: [
        { id: 'handwerk', label: 'Handwerk, Bau & Energetik', sub: 'PV, Wärmepumpen, Sanierung, Dachbau' },
        { id: 'medizin', label: 'Privatpraxen & Ästhetische Medizin', sub: 'Wahlärzte, Dermatologie, Fachzentren' },
        { id: 'immobilien', label: 'Immobilien & Kanzleien', sub: 'Bauträger, Makler, Wirtschaftsrecht' },
        { id: 'b2b', label: 'B2B-Beratung & Industrie', sub: 'Beratung, Spezialdienstleister, Tech' },
      ],
      step2Title: 'Schritt 2 von 4: Typischer Auftragswert & gewünschter Start',
      ticketSizes: ['Unter 3.000 €', '3.000 € bis 8.000 €', '8.000 € bis 25.000 €', 'Über 25.000 €'],
      timelineLabel: 'Gewünschter Umsetzungs-Zeitraum:',
      timelines: ['Sofort / innerhalb von 14 Tagen', 'In 1 bis 2 Monaten', 'Planung für kommendes Quartal'],
      step3Title: 'Schritt 3 von 4: Prüfe Projekt-Kapazität & Architektur-Fit',
      step3Body: 'Ihre Parameter werden für Ihr persönliches System-Briefing zusammengestellt...',
      step4Title: 'Schritt 4 von 4: Wohin dürfen wir Ihre Einschätzung senden?',
      nameLabel: 'Vor- und Nachname *',
      namePlaceholder: 'z. B. Mag. Lukas Gruber',
      companyLabel: 'Unternehmen / Praxis *',
      companyPlaceholder: 'Firmenwortlaut oder Praxisname',
      phoneLabel: 'Telefonnummer (für Rückfragen) *',
      phonePlaceholder: '+43 660 0000000',
      emailLabel: 'Geschäftliche E-Mail-Adresse *',
      emailPlaceholder: 'name@unternehmen.at',
      privacyNoticePrefix: 'Pflichtangabe (Art. 6 Abs. 1 lit. b DSGVO): Ich habe die ',
      privacyLinkText: 'Datenschutzerklärung',
      privacyNoticeSuffix:
        ' zur Kenntnis genommen und bin damit einverstanden, dass VELTOR meine Angaben zur Bearbeitung dieser vorvertraglichen Anfrage verarbeitet.',
      marketingOptIn:
        'Freiwillig (Art. 6 Abs. 1 lit. a DSGVO / § 174 TKG): Ich möchte gelegentliche Praxis-Impulse per E-Mail erhalten (Double-Opt-in, jederzeit abbestellbar).',
      backBtn: 'Zurück',
      nextBtn: 'Weiter',
      submitBtn: 'Kostenfreie Ersteinschätzung anfordern',
      submittingBtn: 'Übermittle sicher an VELTOR...',
      validationSummary: 'Bitte prüfen Sie die markierten Pflichtfelder.',
      networkError: 'Übermittlung fehlgeschlagen. Bitte versuchen Sie es erneut oder schreiben Sie direkt an ante.katic@veltorweb.com.',
      errors: {
        fullName: 'Bitte geben Sie Ihren vollständigen Namen an.',
        company: 'Bitte nennen Sie Ihr Unternehmen oder Ihre Praxis.',
        phone: 'Bitte geben Sie eine gültige Telefonnummer an.',
        workEmail: 'Bitte geben Sie eine gültige geschäftliche E-Mail-Adresse an.',
        privacyAccepted: 'Bitte bestätigen Sie die Kenntnisnahme der Datenschutzerklärung.',
      },
    },
    thankYou: {
      badge: 'Anfrage erfolgreich übermittelt',
      headingPrefix: 'Vielen Dank,',
      channelMessages: {
        'cold-paid': 'Ihre Anfrage aus unserer Kampagne wurde priorisiert erfasst. Wir prüfen Ihre Angaben und melden uns kurzfristig mit einem konkreten Architektur-Vorschlag.',
        'warm-outreach': 'Schön, dass Sie direkt über unseren Kontakt eingestiegen sind. Sie können sich direkt unten einen passenden 15-Minuten-Termin reservieren.',
        'high-intent-search': 'Ihre System-Anfrage ist im VELTOR-Eingang registriert. Wir bereiten eine sachliche Ersteinschätzung zu Ladezeit, Funnel und Automatisierung vor.',
        direct: 'Ihre Anfrage wurde serverseitig validiert und an das VELTOR-Team übergeben. Wir melden uns werktags innerhalb von 24 Stunden mit einer konkreten Rückmeldung.',
      },
      refLabel: 'Referenz-ID',
      queueLabel: 'Routing-Queue',
      slaLabel: 'Rückmelde-Ziel',
      nextStepsTitle: 'Nächste Schritte',
      nextSteps: [
        'Wir prüfen Ihre aktuelle Website bzw. Ziel-Domain auf Ladezeit, Funnel-Reibung und Compliance.',
        'Sie erhalten eine klare Festpreis- und Architektur-Empfehlung ohne unverbindliche Agentur-Floskeln.',
        'Optional: Buchen Sie sich direkt einen 15-Minuten-Slot im Kalender für die technische Durchsprache.',
      ],
      prepTitle: 'Kurz-Checkliste für das Erstgespräch',
      prepItems: [
        'Aktuelle Website-URL oder geplante Ziel-Domain bereithalten.',
        'Zielregionen (DACH, UK, Irland) und gewünschte Lead-Kanäle benennen.',
        'Vorhandene Tools (CRM, Kalender, E-Mail) kurz notieren.',
      ],
      bookCallCta: 'Direkt 15-Min-Termin buchen (Cal.com)',
      resetCta: 'Weitere Anfrage senden',
    },
    cookie: {
      ariaLabel: 'Cookie-Einstellungen (DACH)',
      title: 'Privatsphäre & Cookies (DSGVO / TKG / TDDDG)',
      body: 'Nicht-essenzielle Analyse-Skripte (wie Microsoft Clarity) bleiben standardmäßig über Google Consent Mode v2 blockiert und werden erst nach Ihrem aktiven Opt-in geladen. Widerruf ist jederzeit über den Footer möglich.',
      privacyLinkLabel: 'Datenschutzerklärung',
      rejectAll: 'Alle ablehnen',
      acceptAll: 'Alle akzeptieren',
    },
    footer: {
      brandDesc:
        'High-Speed Websites, Conversion-Landingpages und KI-Lead-Automatisierung für High-Ticket-Betriebe in DACH, UK und Irland.',
      complianceBadge: 'DSGVO · § 165 TKG / § 25 TDDDG · WCAG 2.2 AA',
      colTitle: 'Rechtliches (DACH)',
      legalLinkLabel: 'Impressum & Offenlegung',
      privacyLinkLabel: 'Datenschutzerklärung',
      accessibilityLinkLabel: 'Barrierefreiheit (WCAG 2.2 AA)',
      revokeCookiesLabel: 'Cookie-Einstellungen ändern / widerrufen',
      locationTitle: 'Standort & Direktkontakt',
      copyright: 'VELTOR · Ante Katic. Alle Rechte vorbehalten.',
      tagline: 'Web Infrastructure & AI Automation · Wien · DACH / UK / IE',
    },
    legalPages: {
      backToSite: 'Zurück zur Hauptseite',
      imprint: {
        eyebrow: 'Österreich (§ 5 ECG, § 14 UGB, § 63 GewO) · DE (§ 5 DDG) · CH (Art. 3 UWG)',
        title: 'Impressum & Anbieterkennzeichnung',
        blocks: [
          {
            heading: 'Diensteanbieter & Inhaber',
            text: `VELTOR\nInhaber: ${OPERATOR.owner}\n${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryDe}\nE-Mail: ${OPERATOR.email}\nTelefon: ${OPERATOR.phoneDisplay}`,
          },
          {
            heading: 'Gewerbe-, Kammer- & Steuerangaben',
            text: `Gewerbebehörde / Kammer: ${OPERATOR.chamberDe}\nUID / Umsatzsteuer: ${OPERATOR.uidDe}\nUnternehmensgegenstand: IT-Dienstleistungen, Web-Infrastruktur, Conversion-Landingpages und Workflow-/KI-Automatisierung.`,
          },
          {
            heading: 'Grenzüberschreitende Hinweise (DACH) & B2B-Preisangaben',
            text: 'Alle ausgewiesenen Projektpreise richten sich ausschließlich an Unternehmer (B2B) und verstehen sich zzgl. allfälliger gesetzlicher Umsatzsteuer. Diese Website ist kein periodisches redaktionelles Medium im Sinne des § 25 MedienG.',
          },
        ],
      },
      privacy: {
        eyebrow: 'EU-DSGVO (Art. 6, 7, 13, 17, 28) · DSG (AT) · BDSG (DE) · CH-DSG',
        title: 'Datenschutzerklärung',
        blocks: [
          {
            heading: '1. Verantwortlicher',
            text: `Verantwortlicher im Sinne der DSGVO ist ${OPERATOR.owner} (VELTOR), ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryDe}. Kontakt: ${OPERATOR.email}.`,
          },
          {
            heading: '2. Zwecke, Rechtsgrundlagen & Speicherdauer',
            text: 'Daten aus dem Anfrage-Funnel (Name, Firma, Telefon, E-Mail, Branche, Auftragsvolumen, UTM-Attribution) verarbeiten wir zur Durchführung vorvertraglicher Maßnahmen auf Ihre Anfrage hin (Art. 6 Abs. 1 lit. b DSGVO). Optionale E-Mail-Impulse erfolgen ausschließlich nach separater Einwilligung im Double-Opt-in (Art. 6 Abs. 1 lit. a DSGVO, § 174 TKG / § 7 UWG; jederzeit widerruflich gem. Art. 7 Abs. 3 DSGVO). Anfragedaten werden spätestens 12 Monate nach Abschluss ohne Vertragsverhältnis gelöscht, sofern keine gesetzlichen Aufbewahrungspflichten bestehen.',
          },
          {
            heading: '3. Cookies, Consent Mode v2 & Auftragsverarbeiter (Art. 28 DSGVO)',
            text: 'Wir setzen Google Consent Mode v2 standardmäßig auf "denied". Optionale Analyse-Skripte (Microsoft Clarity) werden erst nach aktivem Opt-in im Cookie-Banner (§ 165 Abs. 3 TKG 2021 / § 25 TDDDG) geladen. Hosting (Vercel), persistente Lead-Queue (Supabase/Upstash) und E-Mail-/CRM-Dienstleister werden ausschließlich auf Grundlage von Art.-28-Auftragsverarbeitungsverträgen sowie geeigneter Drittlandgarantien (EU-US Data Privacy Framework / SCCs) eingesetzt.',
          },
          {
            heading: '4. KI-Transparenz (EU AI Act Art. 50) & Ihre Betroffenenrechte',
            text: 'Etwaige KI-gestützte Strukturierung eingehender Projektanfragen dient ausschließlich der internen Vorbereitung; es findet keine vollautomatisierte Entscheidung mit rechtlicher Wirkung statt. Sie haben jederzeit Rechte auf Auskunft (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17 – Anfrage formlos an ante.katic@veltorweb.com), Einschränkung (Art. 18), Datenübertragbarkeit (Art. 20), Widerspruch (Art. 21) sowie Beschwerde bei der Österreichischen Datenschutzbehörde (Barichgasse 40–42, 1030 Wien, dsb.gv.at).',
          },
        ],
      },
      accessibility: {
        eyebrow: 'WCAG 2.2 Level AA · EN 301 549 v3.2.1 · BaFG (AT) / BFSG (DE)',
        title: 'Erklärung zur Barrierefreiheit',
        blocks: [
          {
            heading: 'Konformitätsstand',
            text: 'Diese Website ist auf Konformität zu WCAG 2.2 Level AA und EN 301 549 v3.2.1 ausgelegt: Farbkontraste >= 4,5:1, sichtbarer Tastaturfokus inkl. scroll-margin-top (SC 2.4.11), Klick-Alternativen für Schieberegler (SC 2.5.7), barrierefreie Fortschrittsanzeigen (role="progressbar" mit aria-label) und vollständige Tastaturbedienbarkeit.',
          },
          {
            heading: 'Feedback & Durchsetzung',
            text: `Barrieren melden oder Unterlagen in alternativer Form anfordern: ${OPERATOR.email}. Bei unzufriedenstellender Rückmeldung steht in Österreich das Sozialministeriumservice bzw. in Deutschland die zuständige Marktüberwachungsstelle zur Verfügung.`,
          },
        ],
      },
    },
  },

  uk: {
    metaTitle: 'VELTOR | High-Speed Websites, Landing Pages & AI Automation (UK)',
    metaDescription:
      'VELTOR builds sub-second websites, direct-response landing pages, and AI lead automation for high-ticket businesses across England & Wales.',
    header: {
      skipToContent: 'Skip to main content',
      cta: 'Start System Audit',
      topAria: 'VELTOR Home',
      callLabel: 'Direct Desk',
    },
    hero: {
      trustLedger: [
        { label: 'Frontend Speed', value: '< 1.0 sec', detail: 'Inline CSS & zero-bloat build' },
        { label: 'Lead Dispatch', value: 'Real-Time', detail: 'Durable queue + CRM / email' },
        { label: 'UK Compliance', value: 'UK GDPR & PECR', detail: 'Companies Act · WCAG 2.2 AA' },
        { label: 'Commercial Model', value: 'Fixed Fee', detail: 'Clear builds from £5,000 B2B' },
      ],
      quickStartEyebrow: 'Step 1 of 4 · Readiness Check',
      quickStartTitle: 'Which sector are you automating?',
      quickStartSub: 'Select your market below. Your choice carries directly into the audit funnel.',
      quickStartOptions: [
        { id: 'handwerk', label: 'Trades, Retrofit & Energy', sub: 'Heat pumps, solar PV, roofing, refurbishment' },
        { id: 'medizin', label: 'Private Clinics & Aesthetic Medicine', sub: 'Consultant dermatology, private GPs, dental' },
        { id: 'immobilien', label: 'Property & Law Firms', sub: 'Commercial property, developers, solicitors' },
        { id: 'b2b', label: 'B2B Advisory & Industry', sub: 'Consultancies, specialist agencies, engineering' },
      ],
      quickStartFootnote: 'Processed under Art. 6(1)(b) UK GDPR for pre-contract enquiry handling · Zero sales pressure.',
    },
    proof: {
      eyebrow: 'Focused Commercial Sectors',
      heading: 'Not generic agency templates. Engineered for high-ticket UK operators.',
      lead: 'When a single client or patient is worth £3,000 to £30,000+, slow pages and manual inbox delays directly erode profit.',
      painLabel: 'Current Bottleneck',
      solutionLabel: 'VELTOR Infrastructure',
      fitEyebrow: 'Qualification Filter',
      fitGoodTitle: 'Where VELTOR fits best',
      fitGoodItems: [
        'Your average client gross profit or contract value is £3,000 to £50,000+.',
        'You want websites, campaign landing pages, and AI lead qualification built as one fast system.',
        'You need clean UK GDPR, PECR, and WCAG 2.2 AA compliance without bloated plugins.',
      ],
      fitBadTitle: 'Where we are not the right fit',
      fitBadItems: [
        'You are looking for a £900 brochure site without a measurable lead pipeline.',
        'You want to manage dozens of legacy WordPress plugins instead of lean production code.',
        'Your team cannot respond to pre-qualified commercial enquiries within one working day.',
      ],
      sectors: [
        {
          id: 'handwerk',
          title: 'Trades & Energy Retrofit',
          subtitle: 'Heat Pumps, Solar PV, Roofing & Refurbishment',
          ticket: 'Typical jobs £10,000 to £50,000+',
          pain: 'Small repair enquiries crowd the phone while high-value retrofit homeowners move on after waiting 24 to 48 hours for a reply.',
          solution: 'Postcode and scope pre-qualification in the hero filters serious jobs upfront and routes them straight to your estimating desk.',
        },
        {
          id: 'medizin',
          title: 'Private Clinics & Aesthetics',
          subtitle: 'Consultant Dermatology, Private GPs & Dental',
          ticket: 'Typical treatments £3,000 to £8,000+',
          pain: 'Front-desk teams are tied up on routine calls while self-pay patients leave without booking a discreet consultation.',
          solution: 'Minimal-data online triage with prominent Art. 9 UK GDPR privacy notice, consent-based reminders, and clear fee transparency.',
        },
        {
          id: 'immobilien',
          title: 'Property & Law Firms',
          subtitle: 'Developers, Commercial Agents & Solicitors',
          ticket: '5- to 7-figure transactions & mandates',
          pain: 'Unqualified enquiries absorb senior fee-earner time while serious buyers, landlords, or commercial clients wait too long.',
          solution: 'Structured triage captures matter type, value band, and urgency before the first call and delivers a clean briefing.',
        },
        {
          id: 'b2b',
          title: 'B2B Advisory & Industry',
          subtitle: 'Consultancies, Industrial Suppliers & Tech',
          ticket: 'Projects & retainers £5,000 to £30,000+',
          pain: 'Inbound leads sit in shared mailboxes with zero UTM attribution, scoring, or automated follow-up.',
          solution: 'Multi-step qualification with full Click-ID/UTM attribution, durable Postgres queue, and instant priority routing.',
        },
      ],
    },
    leak: {
      eyebrow: 'Interactive Model (Your Own Numbers)',
      heading: 'What does it cost when 1 or 2 high-value enquiries slip through each month?',
      bodyBeforeStrong: 'Prospects rarely complain that your site loaded slowly or your reply arrived late.',
      bodyStrong: 'They simply instruct the first credible operator who responds clearly and quickly.',
      fact1Title: 'Lever 1: Speed to Lead & Structured Qualification',
      fact1Body:
        'Instead of unstructured contact forms in shared inboxes, the VELTOR backend captures scope, budget range, and timeline cleanly and dispatches qualified leads in seconds.',
      fact2Title: 'Lever 2: Frictionless Handover & Reminders',
      fact2Body:
        'Source-aware confirmation views, preparation checklists, and consent-based reminders reduce drop-off between initial enquiry and discovery call.',
      calcTitle: 'Model Your Annual Opportunity Cost',
      calcBadge: 'Interactive Calculator',
      step1Label: '1. Choose a sector baseline:',
      step2Label: '2. Average gross profit per client:',
      sliderAria: 'Average gross profit per client',
      decreaseAria: 'Decrease average client value by one step',
      increaseAria: 'Increase average client value by one step',
      step3Label: '3. Estimated missed deals per month:',
      dealSingular: 'deal',
      dealPlural: 'deals',
      dealShortSingular: 'deal',
      dealShortPlural: 'deals',
      perMonthSuffix: '/ mo.',
      annualLossLabel: 'Calculated annual upside (12 months):',
      monthlyLossLabel: 'Per month:',
      counterNote:
        'Illustrative calculation based strictly on your inputs: recovering even one missed high-value engagement across the year typically covers the £7,000 VELTOR Vector Engine build.',
      niches: [
        { id: 'handwerk', label: 'Trades & Retrofit', defaultTicket: 12000, min: 4000, max: 40000, step: 1000, lostDealsMonth: 1 },
        { id: 'arzt', label: 'Private Clinic / Self-Pay', defaultTicket: 4000, min: 1500, max: 12000, step: 500, lostDealsMonth: 2 },
        { id: 'immo', label: 'Property & Legal', defaultTicket: 18000, min: 5000, max: 50000, step: 1000, lostDealsMonth: 1 },
        { id: 'b2b', label: 'B2B & Advisory', defaultTicket: 7500, min: 2500, max: 30000, step: 500, lostDealsMonth: 1 },
      ],
    },
    offer: {
      eyebrow: 'The VELTOR System',
      heading: 'Three pillars: Sub-1s Frontend, Conversion Funnel, and Fail-Safe AI Backend.',
      lead: 'Not a static design exercise, but one connected acquisition and automation pipeline.',
      pillars: [
        {
          step: '01',
          name: 'Sub-1s Corporate Website & Landing Pages',
          tech: 'React / Next.js / Vite · Inline CSS',
          benefit: 'Zero-bloat production code engineered for 100/100 Lighthouse architecture.',
          desc: 'Inline CSS and static Above-the-Fold HTML ensure immediate first paint on 4G mobile with zero plugin overhead.',
        },
        {
          step: '02',
          name: 'Direct-Response Qualification Funnel',
          tech: 'Multi-Step + A/B Variants + Attribution',
          benefit: 'Structured commercial leads instead of vague contact emails.',
          desc: 'Every visitor progresses through four low-friction steps while UTM parameters, Click IDs, and variant IDs travel cleanly to your backend.',
        },
        {
          step: '03',
          name: 'AI Triage & Fail-Safe Lead Backend',
          tech: 'Serverless API · Postgres RLS · Make/CRM',
          benefit: 'Zero dropped leads via durable queue, validation, and real-time dispatch.',
          desc: 'Submissions are sanitised, stored durably first, scored by intent, and routed automatically to your CRM, email, or leadership desk.',
        },
      ],
      bonusesTitle: 'Included as Standard (Value Stack)',
      bonuses: [
        {
          title: 'Multi-Jurisdiction Legal & Consent Setup',
          valueLabel: 'Included',
          detail: 'Dedicated UK (Companies Act/UK GDPR/PECR), Ireland (Companies Act 2014/DPC), and DACH (ECG/DDG/GDPR) compliance plus Consent Mode v2.',
        },
        {
          title: 'Agentic Discovery & Technical SEO Foundation',
          valueLabel: 'Included',
          detail: 'Valid robots.txt, llms.txt, /.well-known/ard.json (RFC-8141), HTTP security headers, and Schema.org markup.',
        },
        {
          title: 'Fail-Safe Lead Queue & Error Alerting',
          valueLabel: 'Included',
          detail: 'Honeypot protection, Idempotency-Key deduplication, Redis rate limiting, and instant admin error webhooks.',
        },
      ],
      pricingHeading: 'Transparent Fixed-Fee Build Packages',
      pricingLead: 'One-off build pricing for commercial clients with zero platform lock-in. Optional ongoing support is agreed separately.',
      vatNote: 'one-off B2B build (excl. applicable tax)',
      tiers: [
        {
          badge: 'Foundation',
          name: 'VELTOR Core',
          desc: 'High-speed corporate website plus one campaign landing page with automated email dispatch.',
          price: '£5,000',
          cta: 'Request VELTOR Core',
          value: 'VELTOR Core (£5,000)',
          featured: false,
          features: [
            { ok: true, strong: false, text: 'Sub-1s corporate website architecture' },
            { ok: true, strong: false, text: '1x conversion-isolated campaign landing page' },
            { ok: true, strong: false, text: 'UK / IE / DACH legal compliance & Consent Mode v2' },
            { ok: true, strong: false, text: 'Serverless lead API with instant email routing' },
            { ok: false, strong: false, text: 'No AI lead triage or CRM pipeline integration' },
            { ok: false, strong: false, text: 'No automated reminder or follow-up workflow' },
          ],
        },
        {
          badge: 'Recommended Complete System',
          pill: 'Most Popular',
          name: 'VELTOR Vector Engine',
          desc: 'Full high-speed web infrastructure paired with multi-step qualification and AI lead routing.',
          price: '£7,000',
          cta: 'Request Vector Engine',
          value: 'VELTOR Vector Engine (£7,000)',
          featured: true,
          roiBox: 'Commercial logic: recovering just one high-value project or two private treatments typically covers the entire build.',
          features: [
            { ok: true, strong: true, text: 'Everything in the £5,000 Core build' },
            { ok: true, strong: true, text: 'Multi-step qualifier with A/B variants & full UTM attribution' },
            { ok: true, strong: true, text: 'Durable lead queue (Supabase RLS) + real-time dispatch' },
            { ok: true, strong: true, text: 'AI-assisted lead triage & structured call briefing' },
            { ok: true, strong: true, text: 'Booking & consent-based reminder automation' },
            { ok: true, strong: true, text: 'Launch handover & end-to-end tracking verification' },
          ],
        },
        {
          badge: 'Enterprise & Multi-Region',
          name: 'VELTOR Command',
          desc: 'For multi-site firms, cross-border UK/IE/DACH operators, and bespoke CRM/API integrations.',
          price: '£10,000',
          cta: 'Discuss Command',
          value: 'VELTOR Command (£10,000)',
          featured: false,
          features: [
            { ok: true, strong: true, text: 'Everything in the £7,000 Vector Engine build' },
            { ok: true, strong: false, text: 'Multi-region architecture (UK + IE + DACH) & subdomain funnels' },
            { ok: true, strong: false, text: 'Custom CRM, clinic EHR, or API integrations' },
            { ok: true, strong: false, text: 'Expanded AI workflows & priority leadership alerts' },
            { ok: true, strong: false, text: '30-day post-launch conversion review' },
          ],
        },
      ],
    },
    funnel: {
      eyebrow: 'Direct Enquiry · 4 Quick Steps',
      heading: 'Map your VELTOR web & automation architecture.',
      selectedPlanPrefix: 'Selected package:',
      changePlan: 'reset',
      progressLabel: 'System enquiry progress',
      stepLabels: ['1. Sector', '2. Deal Size', '3. Check', '4. Contact'],
      step1Title: 'Step 1 of 4: Which sector best fits your organisation?',
      industries: [
        { id: 'handwerk', label: 'Trades, Retrofit & Energy', sub: 'Heat pumps, solar PV, roofing, refurbishment' },
        { id: 'medizin', label: 'Private Clinics & Aesthetics', sub: 'Consultant dermatology, private GPs, dental' },
        { id: 'immobilien', label: 'Property & Law Firms', sub: 'Commercial property, developers, solicitors' },
        { id: 'b2b', label: 'B2B Advisory & Industry', sub: 'Consultancies, specialist agencies, tech' },
      ],
      step2Title: 'Step 2 of 4: Typical deal size & target timeline',
      ticketSizes: ['Under £3,000', '£3,000 to £8,000', '£8,000 to £25,000', 'Over £25,000'],
      timelineLabel: 'Target launch window:',
      timelines: ['Immediately / within 14 days', 'Within 1 to 2 months', 'Planning for next quarter'],
      step3Title: 'Step 3 of 4: Checking build availability & architecture fit',
      step3Body: 'Preparing your tailored system summary and routing queue...',
      step4Title: 'Step 4 of 4: Where should we send your architecture review?',
      nameLabel: 'Full name *',
      namePlaceholder: 'e.g. James Patel',
      companyLabel: 'Company / Clinic *',
      companyPlaceholder: 'Registered company or practice name',
      phoneLabel: 'Business telephone *',
      phonePlaceholder: '+44 20 7946 0123',
      emailLabel: 'Work email address *',
      emailPlaceholder: 'name@company.co.uk',
      privacyNoticePrefix: 'Required (Art. 6(1)(b) UK GDPR): I acknowledge the ',
      privacyLinkText: 'Privacy Policy',
      privacyNoticeSuffix:
        ' so VELTOR can process my details to respond to this pre-contract business enquiry.',
      marketingOptIn:
        'Optional (UK PECR Reg. 22): Send me occasional conversion and automation notes by email (opt out with one click anytime).',
      backBtn: 'Back',
      nextBtn: 'Continue',
      submitBtn: 'Request Free System Review',
      submittingBtn: 'Submitting securely to VELTOR...',
      validationSummary: 'Please review the highlighted required fields.',
      networkError: 'Submission failed. Please retry or email ante.katic@veltorweb.com directly.',
      errors: {
        fullName: 'Please enter your full name.',
        company: 'Please enter your company or practice name.',
        phone: 'Please enter a valid business phone number.',
        workEmail: 'Please enter a valid work email address.',
        privacyAccepted: 'Please acknowledge the Privacy Policy to continue.',
      },
    },
    thankYou: {
      badge: 'Enquiry received securely',
      headingPrefix: 'Thank you,',
      channelMessages: {
        'cold-paid': 'Your campaign enquiry has been flagged for priority review. We will assess your current setup and follow up promptly with concrete recommendations.',
        'warm-outreach': 'Thank you for following up directly. You can reserve a convenient 15-minute technical walkthrough slot directly in the calendar below.',
        'high-intent-search': 'Your architecture request is logged with VELTOR. We are preparing a concise review covering page speed, funnel structure, and automation routing.',
        direct: 'Your request passed server-side validation and has been assigned to VELTOR. Expect a direct, practical reply within 1 working day.',
      },
      refLabel: 'Reference ID',
      queueLabel: 'Routing Queue',
      slaLabel: 'Response Target',
      nextStepsTitle: 'What happens next',
      nextSteps: [
        'We inspect your current website or planned domain for speed, conversion friction, and UK compliance.',
        'You receive a clear fixed-fee build recommendation without generic agency fluff.',
        'Optional: book a direct 15-minute technical slot in our calendar below.',
      ],
      prepTitle: 'Quick call checklist',
      prepItems: [
        'Have your current website URL or target domain ready.',
        'Note your core regions (UK, Ireland, DACH) and main acquisition channels.',
        'List any existing CRM, booking, or email tools you want connected.',
      ],
      bookCallCta: 'Book 15-Min Walkthrough (Cal.com)',
      resetCta: 'Submit Another Enquiry',
    },
    cookie: {
      ariaLabel: 'Cookie preferences (UK PECR & UK GDPR)',
      title: 'Privacy & Cookies (UK GDPR & PECR)',
      body: 'Non-essential analytics scripts (such as Microsoft Clarity) stay blocked by default via Google Consent Mode v2 until you opt in. Change or withdraw consent anytime in the footer.',
      privacyLinkLabel: 'Privacy Policy',
      rejectAll: 'Reject All',
      acceptAll: 'Accept All',
    },
    footer: {
      brandDesc:
        'High-speed websites, direct-response landing pages, and AI lead automation for high-ticket businesses across England & Wales, Ireland, and DACH.',
      complianceBadge: 'UK GDPR · PECR · WCAG 2.2 AA',
      colTitle: 'Company & Legal (UK)',
      legalLinkLabel: 'Legal Notice & Company Information',
      privacyLinkLabel: 'Privacy & Cookies Policy',
      accessibilityLinkLabel: 'Accessibility Statement (WCAG 2.2 AA)',
      revokeCookiesLabel: 'Manage / Withdraw Cookie Consent',
      locationTitle: 'Operations & Contact',
      copyright: 'VELTOR · Ante Katic. All rights reserved.',
      tagline: 'Web Infrastructure & AI Automation · Cross-Border UK / IE / DACH',
    },
    legalPages: {
      backToSite: 'Return to Main Page',
      imprint: {
        eyebrow: 'United Kingdom (England & Wales) · Companies Act 2006 & Cross-Border Provision',
        title: 'Legal Notice & Company Information',
        blocks: [
          {
            heading: 'Operator & Registered Business Details',
            text: `VELTOR (sole proprietorship operated by ${OPERATOR.owner})\nBusiness Address: ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn}\nContact Email: ${OPERATOR.email}\nTelephone: ${OPERATOR.phoneDisplay}\nTax / VAT Reference: ${OPERATOR.uidDe}`,
          },
          {
            heading: 'Companies Act 2006, Commercial Contracts & Consumer Rights Act 2015',
            text: 'VELTOR provides cross-border B2B web infrastructure and AI automation services from Vienna, Austria to clients in England & Wales. Commercial (B2B) engagements are governed by the written Master Services Agreement and its agreed governing law and jurisdiction clause. Where consumer services apply, statutory rights under the Consumer Rights Act 2015 and Consumer Contracts Regulations 2013 (14-day cancellation period where applicable) are respected.',
          },
        ],
      },
      privacy: {
        eyebrow: 'UK GDPR · Data Protection Act 2018 · PECR (2003)',
        title: 'Privacy & Cookies Policy (UK)',
        blocks: [
          {
            heading: '1. Data Controller & ICO Supervisory Authority',
            text: `The controller responsible for personal data processed through this site is ${OPERATOR.owner} (VELTOR), ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn} (${OPERATOR.email}). Under UK GDPR and the Data Protection Act 2018, you have the right to complain to the Information Commissioner’s Office (ICO), Wycliffe House, Water Lane, Wilmslow, Cheshire, SK9 5AF (ico.org.uk).`,
          },
          {
            heading: '2. Lawful Bases, Retention & PECR Cookies',
            text: 'Business enquiry data is processed under Art. 6(1)(b) UK GDPR (steps prior to entering a contract). Optional email updates require separate prior opt-in under PECR Reg. 22. Non-essential cookies (Microsoft Clarity) remain blocked by default via Google Consent Mode v2 until you click Accept All. Unconverted enquiry data is deleted or anonymised within 12 months.',
          },
          {
            heading: '3. Processors, Transfers & Your Rights',
            text: 'Hosting (Vercel), durable lead storage (Supabase/Upstash), and email/CRM tools operate under UK GDPR Art. 28 Data Processing Agreements with UK Adequacy or UK IDTA safeguards. You may exercise rights of access, rectification, erasure, restriction, objection, and portability anytime by emailing ante.katic@veltorweb.com.',
          },
        ],
      },
      accessibility: {
        eyebrow: 'WCAG 2.2 Level AA · EN 301 549 v3.2.1 · UK Equality Act 2010',
        title: 'Accessibility Statement (UK)',
        blocks: [
          {
            heading: 'Conformance Target',
            text: 'This website is engineered for WCAG 2.2 Level AA and EN 301 549 v3.2.1 conformance, including >= 4.5:1 contrast, visible focus indicators, keyboard-operable funnel controls, slider click alternatives (SC 2.5.7), and labelled progress bars.',
          },
          {
            heading: 'Feedback & Enforcement',
            text: `Contact ${OPERATOR.email} to report a barrier or request alternative formats. Independent advice in Great Britain is available via the Equality Advisory and Support Service (EASS); enforcement rests with the Equality and Human Rights Commission (EHRC).`,
          },
        ],
      },
    },
  },

  ie: {
    metaTitle: 'VELTOR | High-Speed Websites, Landing Pages & AI Automation (Ireland)',
    metaDescription:
      'VELTOR builds sub-second websites, direct-response landing pages, and AI lead automation for high-value businesses across the Republic of Ireland.',
    header: {
      skipToContent: 'Skip to main content',
      cta: 'Start System Audit',
      topAria: 'VELTOR Home',
      callLabel: 'Direct Desk',
    },
    hero: {
      trustLedger: [
        { label: 'Frontend Speed', value: '< 1.0 sec', detail: 'Inline CSS & zero-bloat build' },
        { label: 'Lead Dispatch', value: 'Real-Time', detail: 'Durable queue + CRM / email' },
        { label: 'Irish Compliance', value: 'EU GDPR & SI 336', detail: 'DPC · S.I. 636/2023 · WCAG 2.2' },
        { label: 'Commercial Model', value: 'Fixed Fee', detail: 'Clear builds from €5,000 B2B' },
      ],
      quickStartEyebrow: 'Step 1 of 4 · Readiness Check',
      quickStartTitle: 'Which Irish sector are you automating?',
      quickStartSub: 'Select your sector below. Your choice carries directly into the audit funnel.',
      quickStartOptions: [
        { id: 'handwerk', label: 'Trades, Heat Pumps & Solar PV', sub: 'SEAI retrofit installers, roofing, building' },
        { id: 'medizin', label: 'Private Clinics & Aesthetic Medicine', sub: 'IMC-registered doctors, dermatology, dental' },
        { id: 'immobilien', label: 'Property & Law Firms', sub: 'Commercial property, developers, solicitors' },
        { id: 'b2b', label: 'B2B Advisory & Industry', sub: 'Consultancies, specialist agencies, engineering' },
      ],
      quickStartFootnote: 'Processed under Art. 6(1)(b) EU GDPR & Irish DPA 2018 for pre-contract handling · Zero sales pressure.',
    },
    proof: {
      eyebrow: 'Focused Commercial Sectors',
      heading: 'Not generic agency templates. Engineered for high-ticket Irish operators.',
      lead: 'When a single customer or patient is worth €3,000 to €30,000+, slow pages and manual inbox delays directly erode margin.',
      painLabel: 'Current Bottleneck',
      solutionLabel: 'VELTOR Infrastructure',
      fitEyebrow: 'Qualification Filter',
      fitGoodTitle: 'Where VELTOR fits best',
      fitGoodItems: [
        'Your average customer value or gross margin is €3,000 to €50,000+.',
        'You want websites, campaign landing pages, and AI lead qualification built as one fast system.',
        'You need clean Irish EU GDPR, S.I. No. 336/2011, and WCAG 2.2 AA compliance without plugin bloat.',
      ],
      fitBadTitle: 'Where we are not the right fit',
      fitBadItems: [
        'You are looking for a €900 brochure site without a measurable lead pipeline.',
        'You prefer managing dozens of legacy WordPress plugins over lean production code.',
        'Your team cannot follow up on pre-qualified commercial leads within one working day.',
      ],
      sectors: [
        {
          id: 'handwerk',
          title: 'Trades & SEAI Energy Retrofit',
          subtitle: 'Heat Pumps, Solar PV, Roofing & Refurbishment',
          ticket: 'Typical jobs €10,000 to €50,000+',
          pain: 'Small repair requests clog the inbox while high-value SEAI retrofit homeowners move on after waiting 24 to 48 hours for a reply.',
          solution: 'Eircode and scope pre-qualification in the hero filters serious retrofits upfront and routes them straight to your estimating desk.',
        },
        {
          id: 'medizin',
          title: 'Private Clinics & Aesthetics',
          subtitle: 'IMC-Registered Doctors, Dermatology & Dental',
          ticket: 'Typical treatments €3,000 to €8,000+',
          pain: 'Front-desk teams handle heavy call volume while private self-pay patients leave without booking a discreet consultation.',
          solution: 'Minimal-data online triage with prominent Art. 9 EU GDPR privacy notice, consent-based reminders, and clear Irish VAT separation.',
        },
        {
          id: 'immobilien',
          title: 'Property & Law Firms',
          subtitle: 'Developers, Commercial Agents & Solicitors',
          ticket: '5- to 7-figure transactions & mandates',
          pain: 'Unqualified enquiries consume partner hours while serious investors, landlords, or commercial clients wait too long.',
          solution: 'Structured triage captures property/matter scope, value band, and urgency before the first call with a concise briefing.',
        },
        {
          id: 'b2b',
          title: 'B2B Advisory & Industry',
          subtitle: 'Consultancies, Industrial Suppliers & Tech',
          ticket: 'Projects & retainers €5,000 to €30,000+',
          pain: 'Inbound leads sit in shared mailboxes with zero UTM attribution, scoring, or automated follow-up.',
          solution: 'Multi-step qualification with full Click-ID/UTM attribution, durable Postgres queue, and instant priority routing.',
        },
      ],
    },
    leak: {
      eyebrow: 'Interactive Model (Your Own Numbers)',
      heading: 'What does it cost when 1 or 2 high-value enquiries slip through each month?',
      bodyBeforeStrong: 'Prospects rarely complain that your site loaded slowly or your reply arrived late.',
      bodyStrong: 'They simply choose the first credible provider that responds clearly and quickly.',
      fact1Title: 'Lever 1: Speed to Lead & Structured Qualification',
      fact1Body:
        'Instead of unstructured contact forms in shared inboxes, the VELTOR backend captures scope, budget range, and timeline cleanly and dispatches qualified leads in seconds.',
      fact2Title: 'Lever 2: Frictionless Handover & Reminders',
      fact2Body:
        'Source-aware confirmation views, preparation checklists, and consent-based reminders reduce drop-off between initial enquiry and discovery call.',
      calcTitle: 'Model Your Annual Opportunity Cost',
      calcBadge: 'Interactive Calculator',
      step1Label: '1. Choose a sector baseline:',
      step2Label: '2. Average gross profit per client:',
      sliderAria: 'Average gross profit per client',
      decreaseAria: 'Decrease average client value by one step',
      increaseAria: 'Increase average client value by one step',
      step3Label: '3. Estimated missed deals per month:',
      dealSingular: 'deal',
      dealPlural: 'deals',
      dealShortSingular: 'deal',
      dealShortPlural: 'deals',
      perMonthSuffix: '/ mo.',
      annualLossLabel: 'Calculated annual upside (12 months):',
      monthlyLossLabel: 'Per month:',
      counterNote:
        'Illustrative calculation based strictly on your inputs: recovering even one missed high-value engagement across the year typically covers the €7,000 VELTOR Vector Engine build.',
      niches: [
        { id: 'handwerk', label: 'Trades & SEAI Retrofit', defaultTicket: 12000, min: 4000, max: 40000, step: 1000, lostDealsMonth: 1 },
        { id: 'arzt', label: 'Private Clinic / Self-Pay', defaultTicket: 4000, min: 1500, max: 12000, step: 500, lostDealsMonth: 2 },
        { id: 'immo', label: 'Property & Legal', defaultTicket: 18000, min: 5000, max: 50000, step: 1000, lostDealsMonth: 1 },
        { id: 'b2b', label: 'B2B & Advisory', defaultTicket: 7500, min: 2500, max: 30000, step: 500, lostDealsMonth: 1 },
      ],
    },
    offer: {
      eyebrow: 'The VELTOR System',
      heading: 'Three pillars: Sub-1s Frontend, Conversion Funnel, and Fail-Safe AI Backend.',
      lead: 'Not a static design exercise, but one connected acquisition and automation pipeline.',
      pillars: [
        {
          step: '01',
          name: 'Sub-1s Corporate Website & Landing Pages',
          tech: 'React / Next.js / Vite · Inline CSS',
          benefit: 'Zero-bloat production code engineered for 100/100 Lighthouse architecture.',
          desc: 'Inline CSS and static Above-the-Fold HTML ensure immediate first paint on 4G mobile with zero plugin overhead.',
        },
        {
          step: '02',
          name: 'Direct-Response Qualification Funnel',
          tech: 'Multi-Step + A/B Variants + Attribution',
          benefit: 'Structured commercial leads instead of vague contact emails.',
          desc: 'Every visitor progresses through four low-friction steps while UTM parameters, Click IDs, and variant IDs travel cleanly to your backend.',
        },
        {
          step: '03',
          name: 'AI Triage & Fail-Safe Lead Backend',
          tech: 'Serverless API · Postgres RLS · Make/CRM',
          benefit: 'Zero dropped leads via durable queue, validation, and real-time dispatch.',
          desc: 'Submissions are sanitised, stored durably first, scored by intent, and routed automatically to your CRM, email, or leadership desk.',
        },
      ],
      bonusesTitle: 'Included as Standard (Value Stack)',
      bonuses: [
        {
          title: 'Multi-Jurisdiction Legal & Consent Setup',
          valueLabel: 'Included',
          detail: 'Dedicated Ireland (Companies Act 2014/EU GDPR/SI 336), UK (Companies Act 2006/PECR), and DACH (ECG/DDG) compliance plus Consent Mode v2.',
        },
        {
          title: 'Agentic Discovery & Technical SEO Foundation',
          valueLabel: 'Included',
          detail: 'Valid robots.txt, llms.txt, /.well-known/ard.json (RFC-8141), HTTP security headers, and Schema.org markup.',
        },
        {
          title: 'Fail-Safe Lead Queue & Error Alerting',
          valueLabel: 'Included',
          detail: 'Honeypot protection, Idempotency-Key deduplication, Redis rate limiting, and instant admin error webhooks.',
        },
      ],
      pricingHeading: 'Transparent Fixed-Fee Build Packages',
      pricingLead: 'One-off build pricing for commercial clients with zero platform lock-in. Optional ongoing support is agreed separately.',
      vatNote: 'one-off B2B build (excl. applicable VAT)',
      tiers: [
        {
          badge: 'Foundation',
          name: 'VELTOR Core',
          desc: 'High-speed corporate website plus one campaign landing page with automated email dispatch.',
          price: '€5,000',
          cta: 'Request VELTOR Core',
          value: 'VELTOR Core (€5,000)',
          featured: false,
          features: [
            { ok: true, strong: false, text: 'Sub-1s corporate website architecture' },
            { ok: true, strong: false, text: '1x conversion-isolated campaign landing page' },
            { ok: true, strong: false, text: 'IE / UK / DACH legal compliance & Consent Mode v2' },
            { ok: true, strong: false, text: 'Serverless lead API with instant email routing' },
            { ok: false, strong: false, text: 'No AI lead triage or CRM pipeline integration' },
            { ok: false, strong: false, text: 'No automated reminder or follow-up workflow' },
          ],
        },
        {
          badge: 'Recommended Complete System',
          pill: 'Most Popular',
          name: 'VELTOR Vector Engine',
          desc: 'Full high-speed web infrastructure paired with multi-step qualification and AI lead routing.',
          price: '€7,000',
          cta: 'Request Vector Engine',
          value: 'VELTOR Vector Engine (€7,000)',
          featured: true,
          roiBox: 'Commercial logic: recovering just one high-value project or two private treatments typically covers the entire build.',
          features: [
            { ok: true, strong: true, text: 'Everything in the €5,000 Core build' },
            { ok: true, strong: true, text: 'Multi-step qualifier with A/B variants & full UTM attribution' },
            { ok: true, strong: true, text: 'Durable lead queue (Supabase RLS) + real-time dispatch' },
            { ok: true, strong: true, text: 'AI-assisted lead triage & structured call briefing' },
            { ok: true, strong: true, text: 'Booking & consent-based reminder automation' },
            { ok: true, strong: true, text: 'Launch handover & end-to-end tracking verification' },
          ],
        },
        {
          badge: 'Enterprise & Multi-Region',
          name: 'VELTOR Command',
          desc: 'For multi-site firms, cross-border IE/UK/DACH operators, and bespoke CRM/API integrations.',
          price: '€10,000',
          cta: 'Discuss Command',
          value: 'VELTOR Command (€10,000)',
          featured: false,
          features: [
            { ok: true, strong: true, text: 'Everything in the €7,000 Vector Engine build' },
            { ok: true, strong: false, text: 'Multi-region architecture (IE + UK + DACH) & subdomain funnels' },
            { ok: true, strong: false, text: 'Custom CRM, clinic EHR, or API integrations' },
            { ok: true, strong: false, text: 'Expanded AI workflows & priority leadership alerts' },
            { ok: true, strong: false, text: '30-day post-launch conversion review' },
          ],
        },
      ],
    },
    funnel: {
      eyebrow: 'Direct Enquiry · 4 Quick Steps',
      heading: 'Map your VELTOR web & automation architecture.',
      selectedPlanPrefix: 'Selected package:',
      changePlan: 'reset',
      progressLabel: 'System enquiry progress',
      stepLabels: ['1. Sector', '2. Deal Size', '3. Check', '4. Contact'],
      step1Title: 'Step 1 of 4: Which sector best fits your organisation?',
      industries: [
        { id: 'handwerk', label: 'Trades, Heat Pumps & Solar PV', sub: 'SEAI retrofit installers, roofing, building' },
        { id: 'medizin', label: 'Private Clinics & Aesthetics', sub: 'IMC-registered doctors, dermatology, dental' },
        { id: 'immobilien', label: 'Property & Law Firms', sub: 'Commercial property, developers, solicitors' },
        { id: 'b2b', label: 'B2B Advisory & Industry', sub: 'Consultancies, specialist agencies, tech' },
      ],
      step2Title: 'Step 2 of 4: Typical deal size & target timeline',
      ticketSizes: ['Under €3,000', '€3,000 to €8,000', '€8,000 to €25,000', 'Over €25,000'],
      timelineLabel: 'Target launch window:',
      timelines: ['Immediately / within 14 days', 'Within 1 to 2 months', 'Planning for next quarter'],
      step3Title: 'Step 3 of 4: Checking build availability & architecture fit',
      step3Body: 'Preparing your tailored system summary and routing queue...',
      step4Title: 'Step 4 of 4: Where should we send your architecture review?',
      nameLabel: 'Full name *',
      namePlaceholder: 'e.g. Aoife Byrne',
      companyLabel: 'Company / Clinic *',
      companyPlaceholder: 'Registered company or practice name',
      phoneLabel: 'Business telephone *',
      phonePlaceholder: '+353 1 555 0199',
      emailLabel: 'Work email address *',
      emailPlaceholder: 'name@company.ie',
      privacyNoticePrefix: 'Required (Art. 6(1)(b) EU GDPR): I acknowledge the ',
      privacyLinkText: 'Privacy Policy',
      privacyNoticeSuffix:
        ' so VELTOR can process my details to respond to this pre-contract business enquiry.',
      marketingOptIn:
        'Optional (Irish S.I. No. 336/2011): Send me occasional conversion and automation notes by email (unsubscribe with one click anytime).',
      backBtn: 'Back',
      nextBtn: 'Continue',
      submitBtn: 'Request Free System Review',
      submittingBtn: 'Submitting securely to VELTOR...',
      validationSummary: 'Please review the highlighted required fields.',
      networkError: 'Submission failed. Please retry or email ante.katic@veltorweb.com directly.',
      errors: {
        fullName: 'Please enter your full name.',
        company: 'Please enter your company or practice name.',
        phone: 'Please enter a valid business phone number.',
        workEmail: 'Please enter a valid work email address.',
        privacyAccepted: 'Please acknowledge the Privacy Policy to continue.',
      },
    },
    thankYou: {
      badge: 'Enquiry received securely',
      headingPrefix: 'Thank you,',
      channelMessages: {
        'cold-paid': 'Your campaign enquiry has been flagged for priority review. We will assess your current setup and follow up promptly with concrete recommendations.',
        'warm-outreach': 'Thank you for following up directly. You can reserve a convenient 15-minute technical walkthrough slot directly in the calendar below.',
        'high-intent-search': 'Your architecture request is logged with VELTOR. We are preparing a concise review covering page speed, funnel structure, and automation routing.',
        direct: 'Your request passed server-side validation and has been assigned to VELTOR. Expect a direct, practical reply within 1 working day.',
      },
      refLabel: 'Reference ID',
      queueLabel: 'Routing Queue',
      slaLabel: 'Response Target',
      nextStepsTitle: 'What happens next',
      nextSteps: [
        'We inspect your current website or planned domain for speed, conversion friction, and Irish compliance.',
        'You receive a clear fixed-fee build recommendation without generic agency fluff.',
        'Optional: book a direct 15-minute technical slot in our calendar below.',
      ],
      prepTitle: 'Quick call checklist',
      prepItems: [
        'Have your current website URL or target domain ready.',
        'Note your core regions (Ireland, UK, DACH) and main acquisition channels.',
        'List any existing CRM, booking, or email tools you want connected.',
      ],
      bookCallCta: 'Book 15-Min Walkthrough (Cal.com)',
      resetCta: 'Submit Another Enquiry',
    },
    cookie: {
      ariaLabel: 'Cookie preferences (Ireland S.I. No. 336/2011 & EU GDPR)',
      title: 'Privacy & Cookies (Ireland ePrivacy & EU GDPR)',
      body: 'Non-essential analytics scripts (such as Microsoft Clarity) stay blocked by default via Google Consent Mode v2 under S.I. No. 336/2011 until you opt in. Change or withdraw consent anytime in the footer.',
      privacyLinkLabel: 'Privacy Policy',
      rejectAll: 'Reject All',
      acceptAll: 'Accept All',
    },
    footer: {
      brandDesc:
        'High-speed websites, direct-response landing pages, and AI lead automation for high-value businesses across Ireland, the UK, and DACH.',
      complianceBadge: 'EU GDPR · S.I. 336/2011 · WCAG 2.2 AA',
      colTitle: 'Company & Legal (Ireland)',
      legalLinkLabel: 'Legal Notice & Company Information',
      privacyLinkLabel: 'Privacy & Cookies Policy',
      accessibilityLinkLabel: 'Accessibility Statement (WCAG 2.2 AA)',
      revokeCookiesLabel: 'Manage / Withdraw Cookie Consent',
      locationTitle: 'Operations & Contact',
      copyright: 'VELTOR · Ante Katic. All rights reserved.',
      tagline: 'Web Infrastructure & AI Automation · Cross-Border IE / UK / DACH',
    },
    legalPages: {
      backToSite: 'Return to Main Page',
      imprint: {
        eyebrow: 'Republic of Ireland · Companies Act 2014 & E-Commerce Regulations 2003',
        title: 'Legal Notice & Company Information',
        blocks: [
          {
            heading: 'Operator & Cross-Border EU Provision',
            text: `VELTOR (sole proprietorship operated by ${OPERATOR.owner})\nBusiness Address: ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn}\nContact Email: ${OPERATOR.email}\nTelephone: ${OPERATOR.phoneDisplay}\nEU VAT / Tax Reference: ${OPERATOR.uidDe}`,
          },
          {
            heading: 'Irish Commercial Terms & Consumer Rights Act 2022',
            text: 'VELTOR provides cross-border B2B web infrastructure and AI automation services within the EU Single Market to clients in the Republic of Ireland. Commercial (B2B) engagements follow agreed written terms. Where consumer contracts apply, statutory rights under the Consumer Rights Act 2022 and S.I. No. 484/2013 (14-day cancellation period where applicable) are respected.',
          },
        ],
      },
      privacy: {
        eyebrow: 'EU GDPR · Irish Data Protection Act 2018 · S.I. No. 336/2011',
        title: 'Privacy & Cookies Policy (Ireland)',
        blocks: [
          {
            heading: '1. Data Controller & Data Protection Commission (DPC)',
            text: `The controller responsible for personal data processed via this site is ${OPERATOR.owner} (VELTOR), ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn} (${OPERATOR.email}). Under EU GDPR and the Irish Data Protection Act 2018, you have the right to lodge a complaint with the Data Protection Commission (DPC), 21 Fitzwilliam Square South, Dublin 2, D02 RD28, Ireland (dataprotection.ie).`,
          },
          {
            heading: '2. Lawful Bases, Retention & Irish ePrivacy (S.I. No. 336/2011)',
            text: 'Business enquiry data is processed under Art. 6(1)(b) EU GDPR (steps prior to entering a contract). Optional email updates require separate prior opt-in under S.I. No. 336/2011. Non-essential cookies (Microsoft Clarity) remain blocked by default via Google Consent Mode v2 until you click Accept All. Unconverted enquiry data is deleted or anonymised within 12 months.',
          },
          {
            heading: '3. Processors, EU AI Act & Data Subject Rights',
            text: 'Hosting (Vercel), durable lead storage (Supabase/Upstash), and email/CRM tools operate under Art. 28 GDPR Data Processing Agreements with EU Adequacy or SCC safeguards. Any AI-assisted lead triage supports workflow preparation without automated legal decisions. Exercise rights of access, rectification, erasure, restriction, portability, or objection anytime via ante.katic@veltorweb.com.',
          },
        ],
      },
      accessibility: {
        eyebrow: 'WCAG 2.2 Level AA · EN 301 549 v3.2.1 · Ireland S.I. No. 636/2023',
        title: 'Accessibility Statement (Ireland)',
        blocks: [
          {
            heading: 'Conformance Target',
            text: 'This website is engineered for WCAG 2.2 Level AA and EN 301 549 v3.2.1 conformance under Ireland’s European Accessibility Act Regulations (S.I. No. 636/2023), including >= 4.5:1 contrast, visible keyboard focus, slider click alternatives (SC 2.5.7), and accessible progress bars.',
          },
          {
            heading: 'Feedback & Market Surveillance',
            text: `Contact ${OPERATOR.email} to report a barrier or request alternative formats. Market surveillance in Ireland includes the Competition and Consumer Protection Commission (CCPC), with accessibility guidance published by the National Disability Authority (NDA).`,
          },
        ],
      },
    },
  },
};
