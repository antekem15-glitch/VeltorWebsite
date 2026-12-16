import { OPERATOR, type ContentBundle } from './shared';

export const DACH_CONTENT: ContentBundle = {
  metaTitle: 'VELTOR | B2B Web-Infrastruktur, Landingpages & KI-Lead-Automation (DACH)',
  metaDescription:
    'Schlüsselfertige Websites (< 1,5 s Mobile-LCP), isolierte Google- & Meta-Ads-Landingpages und ausfallsichere KI-Lead-Pipelines ab €4.900 Einmal-Setup für Unternehmen in Österreich, Deutschland und der Schweiz.',
  skipToContent: 'Direkt zum Inhalt springen',
  nav: {
    sectors: 'Branchen',
    solutions: 'Pakete & Preise',
    process: 'Architektur',
    proof: 'Nachweis',
    auditCta: 'System-Audit starten',
    auditCtaShort: 'Gratis-Audit',
    campaignTopBarCta: 'Audit starten',
    mobileStickyCta: 'Kostenlosen Audit starten',
    mobileStickySub: '45 Sek. · Einmal-Setup ab €4.900',
  },
  heroEyebrow: 'Wien · DACH · Einmal-Setup ab €4.900 ohne Agentur-Abo',
  heroProofStrip: [
    { value: '< 1,5 s', label: 'Ziel-LCP Mobile' },
    { value: '< 60 Sek.', label: 'KI-Lead-Triage' },
    { value: '100 %', label: 'Code-Eigentum bei Übergabe' },
  ],
  riskReversal: {
    heading: 'Ablauf nach Ihrer Anfrage in 3 klaren Schritten',
    steps: [
      {
        stepNumber: '1',
        title: 'Domain- & Funnel-Prüfung vorab (15 Min.)',
        detail: 'Vor dem Gespräch prüfen wir Ladezeit, mobile Anfrage-Reibung und Consent-Setup Ihrer aktuellen Website.',
      },
      {
        stepNumber: '2',
        title: 'Schriftlicher Architektur- & Paket-Plan',
        detail: 'Sie erhalten eine konkrete Empfehlung zu Paket (Core, Vector Engine oder Command), Lieferfenster (14 bis 28 Werktage) und Festpreis.',
      },
      {
        stepNumber: '3',
        title: 'Schlüsselfertige Übergabe auf Ihrer Infrastruktur',
        detail: 'Sie erhalten 100 % Code- und Datenhoheit. Eine spätere Wartung bleibt ein eigener, optionaler Vertrag.',
      },
    ],
    guarantees: [
      'Persönliche Rückmeldung innerhalb von 1 Werktag direkt von Ante Katic (Wien)',
      'Kein Pflicht-Retainer und kein verpflichtendes Folge-Abo',
      'DSGVO-konforme Verarbeitung ohne Datenweitergabe an Dritte',
    ],
  },
  founderSlot: {
    caption: 'Ante Katic · Gründer & Lead Infrastructure Architect',
    subtitle: 'Wien, Österreich · Wirtschaftskammer Wien (WKO, Fachgruppe UBIT)',
    directCallLabel: '15-Min-Termin (Cal.com)',
  },
  credibilityBridge: {
    heading: 'Prüfbare Technik-Kennzahlen dieser Live-Seite',
    subtitle:
      'Alle Angaben unten entsprechen der technisch überprüfbaren Architektur dieser Website und den realen Betreiberdaten. Auf unprüfbare Referenz-Zahlen verzichten wir bewusst.',
    beforeAfterTitle: 'Vorher vs. Nachher: Wo bezahlter und organischer Traffic heute abbricht',
    beforeLabel: 'Typische Agentur-Seite',
    afterLabel: 'Mit VELTOR Infrastruktur',
    beforeAfterRows: [
      { metric: 'Mobile Ladezeit (LCP)', before: '3,2 - 5,4 s (render-blockiert)', after: '< 1,5 s Mobile (Inline-CSS Shell)' },
      { metric: 'Erstreaktion auf Leads', before: '24 - 48 Std. manuell im Postfach', after: '< 60 Sek. automatisiert + Routing' },
      { metric: 'Eigentum & Vertrag', before: 'Laufendes monatliches Agentur-Abo', after: '100 % Code- & Daten-Eigentum' },
      { metric: 'Lead-Ausfallsicherheit', before: 'Nur E-Mail (Fehler = verlorener Lead)', after: 'Queue-First Postgres + API-Guard' },
    ],
    specs: [
      {
        label: 'Ziel-LCP (Mobile)',
        value: '< 1,5 s',
        detail: 'Vorgerenderte First-Fold-HTML-Shell + inlined Critical CSS (0 render-blockierende Stylesheets)',
      },
      {
        label: 'KI-Erstreaktion (Pipeline)',
        value: '< 60 Sek.',
        detail: 'Automatische Bestätigung, Vorqualifizierung & Priority-Routing nach Formular-Submit',
      },
      {
        label: 'Lead-Datensicherheit',
        value: 'Queue-First',
        detail: 'Persistentes Schreiben in Supabase Postgres (RLS) vor Resend- & CRM-Weiterleitung',
      },
      {
        label: 'Consent-Architektur',
        value: 'Server-Geprüft',
        detail: 'Google Consent Mode v2 (Default Denied) + HttpOnly-Cookie-Prüfung über /api/consent-state',
      },
    ],
    registryBlockTitle: 'Verifizierte Betreiberangaben (DACH)',
    registryRows: [
      { label: 'Unternehmen / Inhaber', value: `${OPERATOR.brand} | ${OPERATOR.owner} (Einzelunternehmen)` },
      { label: 'Ladungsfähige Anschrift', value: `${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryDe}` },
      { label: 'Kammer & Aufsicht', value: `${OPERATOR.chamberDe} | ${OPERATOR.authorityDe}` },
      { label: 'Direkte E-Mail', value: OPERATOR.email },
    ],
  },
  estimator: {
    title: 'System-Estimator: Passendes Paket prüfen',
    subtitle: 'Wählen Sie drei Parameter per Klick. Architektur, Paket und Lieferzeit erscheinen sofort ohne E-Mail.',
    sectorLabel: '1. Branche / Geschäftsmodell',
    sectors: [
      { id: 'medical', label: 'Privatklinik / Privatpraxis' },
      { id: 'legal', label: 'Kanzlei / Steuerberatung' },
      { id: 'trades', label: 'Bau / Energie / Technik' },
      { id: 'b2b', label: 'Industrie / IT / B2B' },
    ],
    volumeLabel: '2. Monatliche Anfragen (aktuell)',
    volumes: [
      { id: 'v1', label: '10 - 30 / Monat' },
      { id: 'v2', label: '30 - 80 / Monat' },
      { id: 'v3', label: '80+ / Monat' },
    ],
    responseLabel: '3. Heutige Erstreaktion',
    responses: [
      { id: 'r1', label: '< 2 Stunden' },
      { id: 'r2', label: '2 - 24 Stunden' },
      { id: 'r3', label: '> 24 Stunden' },
    ],
    resultHeading: 'Sofort-Auswertung (ohne E-Mail)',
    deltaLabel: 'Reaktions-Sprung',
    tierLabelHeading: 'Empfohlenes VELTOR-Paket',
    architectureLabel: 'System-Architektur',
    responseTargetLabel: 'Technische Pipeline-Reaktion',
    deliveryWindowLabel: 'Regel-Lieferzeit Einmal-Setup',
    includedLabel: 'Kern-Komponenten im Setup',
    auditCta: 'Diese Auswahl im System-Audit prüfen',
    auditCtaNote: 'Übernimmt Branche & Paket direkt in den Audit · Kostenlos & unverbindlich',
    hydrationReadyLabel: 'Interaktiv',
    getResult: (sectorId, volumeId, responseId) => {
      const isHighVol = volumeId === 'v3' || responseId === 'r3';
      const isMidVol = volumeId === 'v2' || responseId === 'r2';
      const sectorMap: Record<string, string> = {
        medical: 'Privatpraxis-Triage + HWG-/DSGVO-Art.-9-Struktur',
        legal: 'Mandats-Vorqualifizierung + Priority-Routing für Partner',
        trades: 'PLZ-/Förder-Estimator + isolierte Ads-Strecke (/apply)',
        b2b: 'Technisches Briefing + CRM-/Multi-Markt-Routing',
      };
      const sectorModule = sectorMap[sectorId] || sectorMap.b2b;

      if (isHighVol) {
        return {
          tierId: 'command',
          tierLabel: 'VELTOR Command (€8.500 - €10.000+ Einmal-Setup)',
          architectureName: 'Corporate-Site + isolierter Ad-Funnel + Multi-Markt- & KI-Pipeline',
          responseTarget: '< 60 Sek. Erstbestätigung + Priority-Routing',
          deliveryWindow: '21 - 28 Werktage (Einmal-Setup)',
          modules: [
            'High-Speed Hauptseite (< 1,5 s LCP) + Meta-/Google-Ads-Route (/apply)',
            sectorModule,
            'Queue-First Supabase Postgres + Resend (RFC-8058) + Server-Consent-Gate',
          ],
          summaryNote: 'Bei hohem Anfragevolumen oder über 24 Std. Reaktionszeit stoppt die Queue-First-Pipeline den Verlust bezahlter Leads.',
        };
      }
      if (isMidVol) {
        return {
          tierId: 'engine',
          tierLabel: 'VELTOR Vector Engine (€6.500 - €8.500 Einmal-Setup)',
          architectureName: 'Conversion-Website + 4-Schritt-Funnel + KI-Vorqualifizierung',
          responseTarget: '< 60 Sek. automatische Triage + Kalender-Übergabe',
          deliveryWindow: '14 - 21 Werktage (Einmal-Setup)',
          modules: [
            'High-Speed Corporate-Website (< 1,5 s LCP) + isolierte Ad-Route (/apply)',
            sectorModule,
            'UTM-/Click-ID-Attribution + DACH-Rechts- & Consent-Architektur',
          ],
          summaryNote: 'Filtert unpassende Rückfragen vorab aus dem Postfach und leitet qualifizierte Kontakte direkt in Ihren Kalender.',
        };
      }
      return {
        tierId: 'core',
        tierLabel: 'VELTOR Core (€4.900 - €6.500 Einmal-Setup)',
        architectureName: 'High-Speed Core-Website oder isolierte Ad-Landingpage',
        responseTarget: '< 60 Sek. Eingangsbestätigung + strukturiertes Lead-Briefing',
        deliveryWindow: '14 Werktage (Einmal-Setup)',
        modules: [
          'High-Speed Website (< 1,5 s LCP) mit inlined Critical CSS & WCAG 2.2 AA',
          sectorModule,
          'Serverseitige Lead-Erfassung (/api/lead-capture) + Consent Mode v2',
        ],
        summaryNote: 'Schnelle, rechtssichere Grundlage für Such- und Kampagnen-Traffic ohne monatlichen Agentur-Retainer.',
      };
    },
  },
  proofMatrix: {
    heading: 'Vier klare Branchen-Systeme mit fester Paket-Zuordnung',
    subtitle:
      'Jede Umsetzung verbindet Ladezeiten unter 1,5 Sekunden mit branchenspezifischer Vorqualifizierung und sauber getrennter Rechtslogik für den jeweiligen Markt.',
    mechanismLabel: 'Funnel & Technik',
    timingLabel: 'Pipeline & Lieferzeit',
    complianceLabel: 'Rechtsrahmen (technische Umsetzung)',
    tierLabel: 'Verfügbar ab',
    sectors: [
      {
        id: 'medical',
        name: 'Privatkliniken & Privatpraxen',
        regionBadge: 'DE · AT · CH',
        outcome:
          'Patienten prüfen Leistungsumfang und Terminwunsch diskret vorab. Ihr Empfang verliert keine Zeit mehr an unpassende Telefonate.',
        mechanism:
          '4-Schritt-Termin-Triage + automatische Vorbereitungs-Checkliste + Queue-First Lead-Speicherung',
        operationalTiming: 'Eingangsbestätigung & Checkliste < 60 Sek. · Umsetzung 14 - 21 Werktage',
        complianceFocus: 'DSGVO Art. 6/9, HWG (DE), ÄrzteG/ÄsthOpG (AT), MedBG (CH), WCAG 2.2 AA',
        tierId: 'engine',
        tierBadge: 'VELTOR Vector Engine (ab €6.500)',
        ctaLabel: 'Klinik-Funnel im Audit prüfen',
      },
      {
        id: 'legal',
        name: 'Kanzleien & Steuerberatung',
        regionBadge: 'DE · AT · CH',
        outcome:
          'Rechtsgebiet, Streitwert und Dringlichkeit werden vor dem Erstgespräch gefiltert, sodass Partnerstunden nur in passende Mandate fließen.',
        mechanism:
          'Mandats- & Budget-Triage + Priority-Routing für passende Mandate + dokumentierte Einwilligung',
        operationalTiming: 'Vorqualifizierung & Partner-Alert < 60 Sek. · Umsetzung 14 - 21 Werktage',
        complianceFocus: '§ 5 DDG (DE), § 5 ECG (AT), Art. 3 UWG (CH), Kammerangaben, Einwilligungs-Trennung',
        tierId: 'engine',
        tierBadge: 'VELTOR Vector Engine (ab €6.500)',
        ctaLabel: 'Mandats-Triage im Audit prüfen',
      },
      {
        id: 'trades',
        name: 'Bau, Energie & Gebäudetechnik',
        regionBadge: 'DE · AT · CH',
        outcome:
          'Dach-, Objekt- und Förder-Eignung für PV, Wärmepumpen und Sanierung stehen vor dem ersten Rückruf fest. Unwirtschaftliche Vor-Ort-Termine entfallen.',
        mechanism:
          'Klick-Estimator + isolierte Ad-Landingpage (/apply) für Google & Meta Ads + Queue-First (kein Lead-Verlust bei CRM-Timeout)',
        operationalTiming: 'Bestätigung & Übergabe < 60 Sek. · Umsetzung 14 - 21 Werktage',
        complianceFocus: 'PAngV (DE), PrAG (AT), PBV (CH), UWG, DSGVO Art. 6, WCAG 2.2 AA',
        tierId: 'engine',
        tierBadge: 'VELTOR Vector Engine (ab €6.500)',
        ctaLabel: 'Bau- & Energie-Funnel im Audit prüfen',
      },
      {
        id: 'b2b',
        name: 'Industrie, IT & technische B2B-Dienstleister',
        regionBadge: 'DACH · UK · IE',
        outcome:
          'Einkäufer und Geschäftsführer starten den ersten Termin mit einem strukturierten Projekt-Briefing für ihre Zielmärkte.',
        mechanism:
          'Umschaltbare Multi-Markt-Struktur (DACH/UK/IE) + Queue-First CRM-/E-Mail-Pipeline + UTM-/Click-ID-Attribution',
        operationalTiming: 'Automatisches Routing < 60 Sek. · Umsetzung 21 - 28 Werktage',
        complianceFocus: 'Strikte Trennung von DACH (DSGVO/TKG/TDDDG), UK (UK GDPR/PECR) & Irland (DPC/S.I. 336/2011)',
        tierId: 'command',
        tierBadge: 'VELTOR Command (ab €8.500)',
        ctaLabel: 'B2B-Pipeline im Audit prüfen',
      },
    ],
    fitTitle: 'Wann eine Zusammenarbeit passt',
    fitItems: [
      'Aktiver Traffic über Google Ads, Meta Ads, SEO oder B2B-Outreach, der heute nicht sauber konvertiert.',
      'Klarer Auftragswert im mittelständischen Dienstleistungs-, Kanzlei-, Praxis- oder Projektgeschäft.',
      'Direkter Entscheidungsweg mit Inhaber, Partner oder Geschäftsführung.',
    ],
    notFitTitle: 'Wann VELTOR nicht der richtige Partner ist',
    notFitItems: [
      'Gesucht wird eine günstige Baukasten-Visitenkarte ohne Conversion- und Tracking-Anspruch.',
      'Im Team gibt es noch keinen Vertriebsprozess, um qualifizierte Erstgespräche zeitnah zu führen.',
      'Erwartet werden garantierte Werbe-Renditen ohne bestehendes Angebot oder reale Traffic-Basis.',
    ],
  },
  offerStack: {
    heading: 'Drei Festpreis-Pakete und klare Vertrags-Trennung',
    subtitle:
      'Sie sehen vor dem Erstgespräch, welche Funktionen zu welchem Paket gehören. Einmal-Setup und optionale Wartung bleiben vertraglich getrennt.',
    tiersHeading: 'Einmal-Setup im Vergleich (100 % Code-Eigentum, kein Pflicht-Abo)',
    tiersSubtitle:
      'Jedes Paket wird schlüsselfertig auf Ihrer Infrastruktur ausgeliefert. Wählen Sie das passende Paket direkt für Ihren Audit.',
    tiers: [
      {
        id: 'core',
        name: 'VELTOR Core',
        priceRange: '€4.900 - €6.500',
        deliveryWindow: '14 Werktage',
        bestFor: 'Für Betriebe mit Fokus auf eine schnelle Corporate-Site oder eine isolierte Kampagnen-Seite in einem Markt.',
        deliverables: [
          'High-Speed Website (< 1,5 s LCP) oder isolierte Ad-Landingpage (/apply)',
          'Serverseitige Lead-API (/api/lead-capture) mit Queue-First Postgres & E-Mail-Übergabe',
          'Server-validierter Consent Mode v2 (HttpOnly-Cookie) & regionale Rechtstext-Struktur',
          'WCAG 2.2 AA Basis-Konformität + 100 % Code-Eigentum bei Übergabe',
        ],
        ctaLabel: 'Core im Audit prüfen',
      },
      {
        id: 'engine',
        name: 'VELTOR Vector Engine',
        priceRange: '€6.500 - €8.500',
        deliveryWindow: '14 - 21 Werktage',
        badge: 'Meistgewählt',
        recommended: true,
        bestFor: 'Für Kliniken, Kanzleien und Bau-/Energiebetriebe, die unpassende Anfragen vor dem Erstgespräch filtern wollen.',
        deliverables: [
          'Alles aus Core: Corporate-Website plus isolierte Google-/Meta-Ads-Landingpage (/apply)',
          '4-Schritt-Intake oder Klick-Estimator mit KI-Vorqualifizierung & Priority-Routing (< 60 Sek.)',
          'UTM-, gclid- & fbclid-Attribution plus direkte Cal.com-Übergabe nach Qualifizierung',
          'Source-Aware Bestätigungsseite mit Checkliste und A/B-Varianten-Steuerung (?v=A / ?v=B)',
        ],
        ctaLabel: 'Vector Engine im Audit prüfen',
      },
      {
        id: 'command',
        name: 'VELTOR Command',
        priceRange: '€8.500 - €10.000+',
        deliveryWindow: '21 - 28 Werktage',
        bestFor: 'Für B2B-Dienstleister und wachsende Betriebe mit mehreren Zielmärkten (DACH, UK, Irland) und CRM-Anbindung.',
        deliverables: [
          'Alles aus Vector Engine plus umschaltbare Multi-Markt-Architektur (DACH / UK / IE)',
          'Getrennte Sprach-, Währungs-, Consent- und Rechtsseiten-Logik je Jurisdiktion',
          'Individuelle CRM-, Resend- & Make.com-Automation inkl. RFC-8058 Opt-out-Handling',
          'Personalisierte Video-Audit-Routen (/audit/:slug) für direkten B2B-Outreach',
        ],
        ctaLabel: 'Command im Audit prüfen',
      },
    ],
    architecturePillars: [
      {
        title: '1. High-Speed Website (< 1,5 s) & isolierte Ad-Landingpage',
        summary: 'Hauptseite für organischen & direkten Traffic plus direkt verlinkbare Kampagnen-Route (/apply) für Meta Ads und Google Ads ohne Header-Streuwirkung.',
        deliverables: [
          'Above-the-Fold HTML-Shell & inlined Critical CSS (kein render-blockierendes Stylesheet)',
          'Multi-Jurisdiktion-Engine für DACH, UK und Irland mit eigener Rechtstext-Struktur',
          'Agentic Discovery (robots.txt, sitemap.xml, llms.txt, /.well-known/ard.json)',
        ],
      },
      {
        title: '2. KI-Lead-Qualifizierung & Fail-Safe-Backend',
        summary: 'Jeder Lead durchläuft Validierung, Attribution (UTM, gclid, fbclid, audit_slug), Lead-Scoring und persistente Datenbank-Speicherung vor jeder CRM-Aktion.',
        deliverables: [
          'Serverseitige Pipeline (/api/lead-capture) mit Rate-Limit, Honeypot & Idempotency-Key',
          'Supabase Postgres (RLS) Queue-First + Resend (Reply-To & RFC-8058 Unsubscribe)',
          'Server-seitig validierter Consent Mode v2 via HttpOnly-Cookie (/api/consent-state)',
        ],
      },
      {
        title: '3. Messbare Conversion-Übergabe & A/B-Fähigkeit',
        summary: 'Integrierte Varianten-Steuerung (?v=A / ?v=B) ohne Layout-Flash sowie kontextabhängige Bestätigungsseite mit direkter Kalender-Buchung.',
        deliverables: [
          'Deterministischer First-Fold-Estimator mit Deferred Hydration',
          'Source-Aware ThankYou-View nach Traffic-Kanal (Paid, Search, Outreach)',
          'Vorbereitete Event-Struktur für GA4, Clarity & Server-Side CAPI nach Opt-in',
        ],
      },
    ],
    scopeSeparationTitle: 'Klare Vertrags-Trennung: Einmal-Setup vs. optionale Wartung',
    setupCard: {
      title: 'Individualprojekt (Einmal-Setup)',
      badge: 'Abgegrenzter Projektvertrag',
      description:
        'Vollständige Konzeption, TypeScript-Codebase, KI-Qualifizierungs-Pipeline, Rechts- & Consent-Architektur sowie schlüsselfertiges Deployment auf Ihrer Infrastruktur.',
      points: [
        '100 % Code- und Daten-Eigentum bei Übergabe',
        'Keine Pflichtbindung nach Go-Live',
        'Festpreis-Rahmen von €4.900 bis €10.000+ je nach Paket (Core, Vector Engine, Command)',
      ],
      cta: 'Kostenlosen System-Audit starten',
    },
    maintenanceCard: {
      title: 'Wartung, Monitoring & A/B-Betrieb',
      badge: 'Optionaler separater Vertrag',
      description:
        'Auf Wunsch separat buchbar nach Projektübergabe: laufendes Uptime-/Webhook-Monitoring, Rechts-/Consent-Updates, Sicherheits-Patches und A/B-Test-Auswertung.',
      points: [
        'Strikte Trennung vom einmaligen Setup-Vertrag',
        'Monatlich oder quartalsweise klar abgrenzbar',
        'Ihr System läuft auch ohne Wartungsvertrag eigenständig weiter',
      ],
      note: 'Hinweis: Konditionen für den optionalen Wartungsvertrag werden erst nach Klärung des Projekt-Scopes im Erstgespräch besprochen.',
    },
    highTicketNotice:
      'Rechtlicher Hinweis: VELTOR liefert die technische Infrastruktur, Datenfluss-Architektur und vorstrukturierte Rechtstext-Vorlagen für DACH, UK und Irland. Dies ersetzt keine individuelle Rechtsberatung durch eine Kanzlei.',
  },
  funnel: {
    heading: 'Kostenlosen System-Audit & Erstgespräch anfragen',
    subtitle:
      '4 kurze Klicks für eine konkrete Architektur-, Paket- und Zeitplan-Einschätzung. Direkt danach können Sie Ihren 15-Minuten-Termin buchen.',
    estimatedTimeLabel: 'Dauer: ca. 45 Sek.',
    stepTitles: ['Branche', 'Umfang', 'Paket', 'Zustellung'],
    progressAriaLabel: 'Fortschritt der System-Audit-Anfrage',
    stepLabel: (step, total) => `Schritt ${step} von ${total}`,
    step1Title: 'Schritt 1 von 4: Welchen Bereich möchten Sie primär ausbauen?',
    step1Options: [
      { id: 'medical', label: 'Privatklinik / Privatpraxis', hint: 'Termin-Triage & datenschutzsichere Anfrage (DE/AT/CH)' },
      { id: 'legal', label: 'Kanzlei / Steuerberatung', hint: 'Mandats-Vorqualifizierung & Partner-Routing' },
      { id: 'trades', label: 'Bau / Energie / Gebäudetechnik', hint: 'Eignungs-Funnel & Google-/Meta-Ads-Strecke' },
      { id: 'b2b', label: 'Industrie / IT / B2B-Dienstleister', hint: 'Corporate-Site + Multi-Markt- & CRM-Pipeline' },
    ],
    step2Title: 'Schritt 2 von 4: Auftragswert & gewünschter Start',
    ticketLabel: 'Typischer Kunden- bzw. Projektwert',
    ticketOptions: ['€3.000 - €8.000', '€8.000 - €25.000', '€25.000+'],
    timelineLabel: 'Gewünschter Umsetzungszeitraum',
    timelineOptions: ['Sofort (nächste 14 Tage)', 'In 30 - 60 Tagen', 'Planung nächstes Quartal'],
    step3Title: 'Schritt 3 von 4: Passendes Paket & Investitionsrahmen',
    step3Intro:
      'Einmal-Setup ab €4.900 ohne monatliches Agentur-Abo. Welches Paket passt zu Ihrem aktuellen Ziel?',
    budgetLabel: 'Geplanter Investitionsrahmen (Einmal-Setup)',
    budgetOptions: [
      {
        id: 'core',
        label: '€4.900 - €6.500 (VELTOR Core)',
        scopeHint: 'High-Speed Corporate-Site oder isolierter Ad-Funnel + Fail-Safe Lead-API & Consent-Gate',
      },
      {
        id: 'engine',
        label: '€6.500 - €8.500 (VELTOR Vector Engine)',
        scopeHint: 'Corporate-Site + Ad-Funnel (/apply) + 4-Schritt-KI-Vorqualifizierung, Attribution & Kalender-Routing',
      },
      {
        id: 'command',
        label: '€8.500 - €10.000+ (VELTOR Command)',
        scopeHint: 'Multi-Markt DACH/UK/IE-Infrastruktur + individuelle CRM- & Outreach-Automation',
      },
      {
        id: 'under',
        label: 'Aktuell unter €4.900',
        scopeHint: 'Wir geben Ihnen ehrlich Bescheid, ob ein kleinerer Einstieg oder ein späterer Start sinnvoller ist',
      },
    ],
    maintenanceLabel: 'Optionaler separater Wartungsvertrag nach Go-Live?',
    maintenanceOptions: [
      'Nur Einmal-Setup (interne Übergabe)',
      'Einmal-Setup + Interesse an optionalem Wartungsvertrag',
      'Im Erstgespräch klären',
    ],
    step4Title: 'Schritt 4 von 4: Wohin sollen wir Ihre Audit-Einschätzung senden?',
    estimatorSummaryLabel: 'Übernommene Auswahl',
    nameLabel: 'Vor- und Nachname *',
    namePlaceholder: 'Max Mustermann',
    companyLabel: 'Unternehmen *',
    companyPlaceholder: 'Muster GmbH',
    companyInferredHint: 'Aus Ihrer geschäftlichen E-Mail-Domain vorgeschlagen (jederzeit anpassbar).',
    domainLabel: 'Aktuelle Website / Domain (optional)',
    phoneLabel: 'Telefonnummer (optional)',
    phoneToggleLabel: '+ Optional: Rückrufnummer für dringenden Start hinzufügen',
    phonePlaceholder: '+43 1 ... oder +49 ...',
    phoneHelper: 'Optional: Nur angeben, wenn Sie bei dringendem Projektstart einen direkten Rückruf wünschen.',
    emailLabel: 'Geschäftliche E-Mail-Adresse *',
    emailPlaceholder: 'name@unternehmen.at',
    emailTypoSuggestion: (suggested) => `Meinten Sie ${suggested}?`,
    submitMicrocopy: 'Kostenlos & unverbindlich · Persönliche Rückmeldung innerhalb von 1 Werktag · DSGVO-konform',
    fieldErrorMessages: {
      fullName: 'Bitte geben Sie Ihren vollständigen Namen ein (z. B. Max Mustermann).',
      company: 'Bitte geben Sie Ihren Unternehmensnamen ein.',
      phone: 'Bitte prüfen Sie das Nummernformat oder lassen Sie das Feld frei.',
      workEmail: 'Bitte geben Sie eine gültige geschäftliche E-Mail ein (z. B. name@unternehmen.at).',
      privacyAccepted: 'Bitte bestätigen Sie die Kenntnisnahme der Datenschutzerklärung.',
    },
    privacyTextBeforeLink: 'Ich habe die ',
    privacyLinkText: 'Datenschutzerklärung',
    privacyTextAfterLink:
      ' zur Kenntnis genommen. Die Verarbeitung meiner Angaben erfolgt zur Bearbeitung meiner vorvertraglichen Anfrage (Art. 6 Abs. 1 lit. b DSGVO).',
    marketingOptInText:
      'Optional: Ich bin einverstanden, ergänzende Audit-Follow-ups und technische Hinweise per E-Mail (mit 1-Klick-Abmeldelink, Art. 6 Abs. 1 lit. a DSGVO) zu erhalten. Widerruf jederzeit möglich.',
    backButton: 'Zurück',
    nextButton: 'Weiter',
    submitButton: 'Kostenlosen System-Audit anfordern',
    submittingButton: 'Übermittle verschlüsselt...',
    validationSummary: 'Bitte prüfen Sie die markierten Pflichtfelder.',
    statusChecking: 'Prüfe System-Konfiguration und Kapazität...',
    fallbackError:
      'Die Anfrage konnte nicht automatisch übermittelt werden. Bitte schreiben Sie direkt an ante.katic@veltorweb.com.',
  },
  thankYou: {
    heading: 'Ihre System-Audit-Anfrage ist eingegangen',
    fallbackHeading: 'Vielen Dank für Ihre Anfrage bei VELTOR',
    pageTitle: 'VELTOR | System-Audit bestätigt',
    backToSite: 'Zurück zu VELTOR',
    referenceLabel: 'Referenz-ID',
    queueLabel: 'Routing-Status',
    slaLabel: 'Ziel-Rückmeldung',
    queueLabels: {
      priority: 'Priorisierte Erstprüfung',
      standard: 'Standard-Erstprüfung',
    },
    slaLabels: {
      priority: 'Innerhalb von 4 Werktagsstunden',
      standard: 'Innerhalb von 1 Werktag',
    },
    channelMessages: {
      'cold-paid':
        'Ihre Anfrage aus unserer Kampagne ist priorisiert eingegangen. Sichern Sie sich direkt rechts Ihren 15-Minuten-Slot oder warten Sie auf unsere persönliche Rückmeldung innerhalb des angegebenen Zeitfensters.',
      'warm-outreach':
        'Vielen Dank für Ihre Rückmeldung auf unseren direkten Kontakt bzw. Video-Audit. Wählen Sie direkt den passenden 15-Minuten-Termin im Kalender.',
      'high-intent-search':
        'Ihre Anfrage wurde strukturiert erfasst. Wir prüfen vor dem Gespräch Ihre Domain und Ihre aktuelle Anfrage-Strecke.',
      direct:
        'Ihre Anfrage wurde erfolgreich gespeichert. Reservieren Sie direkt im Kalender einen 15-Minuten-Slot für die technische Ersteinschätzung.',
    },
    checklistHeading: 'Kurze Vorbereitung für das 15-Minuten-Gespräch',
    checklistItems: [
      'Aktuelle Domain oder bestehende Kampagnen-Landingpage bereithalten.',
      'Ungefähre monatliche Anfragezahl und primäre Zielmärkte (DACH, UK, Irland) kennen.',
      'Entscheiden, wer eingehende qualifizierte Leads im Team übernimmt.',
    ],
    calendarHeading: 'Direkt 15-Minuten-Erstgespräch reservieren',
    calendarSubline: 'Ohne Wartezeit direkt mit Ante Katic · Keine Verkaufspräsentation, nur technische Systemprüfung.',
    calendarCta: 'Kalender in neuem Tab öffnen',
    directContactNote: 'Fragen vorab oder möchten Sie Ihre URL direkt senden?',
    resetButton: 'Zurück zur Startseite',
  },
  cookie: {
    title: 'Datenschutz & Cookie-Einstellungen',
    body: 'Wir nutzen technisch notwendige Cookies für die Funktion der Website. Optionale Analyse- und Marketing-Skripte (z. B. Microsoft Clarity, Conversion-Messung) werden erst nach Ihrer ausdrücklichen Einwilligung geladen und serverseitig über ein HttpOnly-Cookie validiert (§ 165 Abs. 3 TKG 2021, § 25 TDDDG, DSGVO).',
    rejectAll: 'Nur Notwendige',
    acceptAll: 'Alle akzeptieren',
    manageLabel: 'Cookie-Einstellungen ändern',
  },
  footer: {
    col1Title: 'VELTOR · Betreiber (DACH)',
    col1Note: 'Schlüsselfertige B2B Web-Infrastruktur & KI-Lead-Automation für DACH, UK und Irland.',
    col2Title: 'Direkt-Einstiege & Marktwahl',
    col3Title: 'Rechtliches (öffnet in neuem Tab)',
    directAdRouteLabel: 'Isolierter Kampagnen-Funnel (/apply)',
    cookieSettings: 'Cookie-Einstellungen widerrufen / ändern',
    jurisdictionSwitchLabel: 'Zielmarkt wechseln',
    rightsNote: '© 2026 VELTOR · Ante Katic, Wien. Alle Rechte vorbehalten.',
  },
  legal: {
    backToSite: 'Zurück zu VELTOR',
    imprintTitle: 'Impressum (§ 5 ECG, § 14 UGB, § 5 DDG)',
    privacyTitle: 'Datenschutzerklärung (DSGVO Art. 13)',
    accessibilityTitle: 'Erklärung zur Barrierefreiheit (EAA / BaFG / BFSG)',
    imprintBlocks: [
      {
        heading: 'Anbieter & verantwortliche Person',
        lines: [
          'VELTOR | Inhaber: Ante Katic (Einzelunternehmen)',
          `${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryDe}`,
          `E-Mail: ${OPERATOR.email}`,
        ],
      },
      {
        heading: 'Kammerzugehörigkeit & Aufsichtsbehörde',
        lines: [
          `Kammer: ${OPERATOR.chamberDe}`,
          `Gewerbebehörde: ${OPERATOR.authorityDe}`,
          'Anwendbare berufsrechtliche Vorschriften: Gewerbeordnung (GewO), abrufbar unter https://www.ris.bka.gv.at.',
        ],
      },
      {
        heading: 'Unternehmensgegenstand',
        lines: [
          'Konzeption, Entwicklung und technische Umsetzung von B2B-Websites, Kampagnen-Landingpages und automatisierten Lead-Qualifizierungs-Systemen.',
        ],
      },
    ],
    privacyBlocks: [
      {
        heading: '1. Verantwortlicher (Art. 4 Abs. 7 DSGVO)',
        lines: [
          `Ante Katic (VELTOR), ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryDe}`,
          `Kontakt Datenschutz: ${OPERATOR.email}`,
        ],
      },
      {
        heading: '2. Zwecke & Rechtsgrundlagen (Art. 6 DSGVO)',
        lines: [
          'Qualifizierungs- & Audit-Anfragen: Verarbeitung von Kontakt-, Unternehmens-, Estimator- und Attributionsdaten zur Bearbeitung Ihrer vorvertraglichen Anfrage gemäß Art. 6 Abs. 1 lit. b DSGVO.',
          'Optionale Audit-Follow-ups per E-Mail: Ausschließlich auf Basis Ihrer separaten, freiwilligen Einwilligung gemäß Art. 6 Abs. 1 lit. a DSGVO inkl. 1-Klick-Abmeldung (RFC 8058).',
          'Optionale Analyse- & Marketing-Tags (z. B. Microsoft Clarity, Conversion-Events): Standardmäßig blockiert (Consent Mode v2 Default Denied); Aktivierung erst nach explizitem Opt-in und serverseitiger Validierung über das HttpOnly-Cookie veltor_consent_v2 (Art. 6 Abs. 1 lit. a DSGVO, § 165 TKG 2021, § 25 TDDDG).',
        ],
      },
      {
        heading: '3. Empfänger, Auftragsverarbeiter & Drittlandtransfers (Art. 28, 44 ff. DSGVO)',
        lines: [
          'Hosting & Serverless-Ausführung: Vercel Inc. (EU-US Data Privacy Framework / SCCs, AVV gemäß Art. 28 DSGVO).',
          'Persistente Lead-Datenbank & Queue: Supabase / Upstash (AVV gemäß Art. 28 DSGVO).',
          'Transaktionaler E-Mail-Versand & Terminbuchung: Resend / Cal.com (bei aktiver Buchung).',
        ],
      },
      {
        heading: '4. Speicherdauer & Betroffenenrechte (Art. 15–21, 77 DSGVO)',
        lines: [
          'Anfragedaten werden spätestens 12 Monate nach Abschluss der Kommunikation gelöscht, sofern keine gesetzlichen Aufbewahrungspflichten (§ 132 BAO / § 257 HGB) entgegenstehen.',
          `Sie haben das Recht auf Auskunft, Berichtigung, Löschung (Art. 17 DSGVO), Einschränkung, Datenübertragbarkeit und Widerruf per E-Mail an ${OPERATOR.email}.`,
          'Beschwerderecht: Österreichische Datenschutzbehörde (DSB), Barichgasse 40–42, 1030 Wien, dsb@dsb.gv.at.',
        ],
      },
    ],
    accessibilityBlocks: [
      {
        heading: 'Konformitätsstatus',
        lines: [
          'Diese Website orientiert sich an WCAG 2.2 Level AA sowie den Anforderungen des European Accessibility Act (EAA / EN 301 549 v3.2.1 / BaFG AT / BFSG DE).',
          'Umgesetzte Maßnahmen: dynamisches lang-Attribut, Skip-to-Content-Link, Kontrastverhältnisse >= 4,5:1, sichtbarer Tastaturfokus inkl. scroll-margin-top (SC 2.4.11), Klick-Steuerung ohne Drag-Zwang (SC 2.5.7) und beschriftete Formular- & Progressbar-Elemente.',
        ],
      },
      {
        heading: 'Feedback & Durchsetzungsstelle',
        lines: [
          `Barrieren melden: ${OPERATOR.email}`,
          'Durchsetzungsstelle (AT): Sozialministeriumservice / Marktüberwachungsbehörde nach dem Barrierefreiheitsgesetz (BaFG).',
        ],
      },
    ],
  },
};
