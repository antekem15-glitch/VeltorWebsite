import { OPERATOR, type ContentBundle } from './shared';

export const DACH_CONTENT: ContentBundle = {
  metaTitle: 'VELTOR | Schnelle B2B-Websites, Landingpages & automatische Anfrage-Prüfung (AT / DE)',
  metaDescription:
    'Schnelle B2B-Websites (unter 1,5 s), Landingpages für Google & Meta Ads und Anfrage-Automatik in unter 60 Sek. ab €4.900.',
  skipToContent: 'Direkt zum Inhalt springen',
  nav: {
    sectors: 'Branchen',
    solutions: 'Pakete & Preise',
    process: 'Ablauf',
    proof: 'Nachweis',
    proofMobile: 'Nachweis',
    sectorsMobile: 'Branchen',
    solutionsMobile: 'Pakete & Preise',
    auditCta: 'Audit anfordern',
    auditCtaShort: 'Gratis-Check',
    campaignTopBarCta: 'Check starten',
    mobileStickyCta: 'Kostenloses Audit anfordern',
    mobileStickySub: '45 Sek. · Einmal-Setup ab €4.900',
  },
  heroEyebrow: 'Festpreis-Setup ab €4.900 · Einmalzahlung, kein Agentur-Abo',
  heroProofStrip: [
    { value: '< 1,5 s', label: 'Ladezeit am Handy' },
    { value: '< 60 Sek.', label: 'Erste Antwort & Filter' },
    { value: '100 %', label: 'Eigentum nach Übergabe' },
  ],
  riskReversal: {
    heading: 'Was nach Ihrer Anfrage passiert',
    steps: [
      {
        stepNumber: '1',
        title: 'Wir prüfen Ihre Website vor dem Gespräch',
        detail: 'Vorab schauen wir uns mobile Ladezeit, Kontaktformular-Hürden und Ihr Cookie-/Consent-Setup an.',
      },
      {
        stepNumber: '2',
        title: 'Schriftliche Empfehlung mit Festpreis',
        detail: 'Sie bekommen eine klare Einschätzung zu Paket (Core, Vector Engine oder Command), Lieferzeit (14 bis 28 Werktage) und einmaligem Festpreis.',
      },
      {
        stepNumber: '3',
        title: 'Schlüsselfertige Übergabe auf Ihrem Hosting',
        detail: '100 % Eigentum an Code und Anfragedaten ab Tag eins. Laufende Wartung bleibt optional und immer ein getrennter Vertrag.',
      },
    ],
    guarantees: [
      'Persönliche Rückmeldung innerhalb von 1 Werktag direkt von Ante Katic (Wien)',
      'Einmaliges Festpreis-Setup ohne Pflicht-Abo oder Agentur-Bindung',
      'DSGVO-konforme Verarbeitung ohne Datenweitergabe an Dritte',
    ],
  },
  founderSlot: {
    caption: 'Ante Katic · Gründer & Lead Infrastructure Architect',
    subtitle: 'Wien, Österreich · Wirtschaftskammer Wien (WKO, Fachgruppe UBIT)',
    directCallLabel: '15-Min-Termin (Cal.com)',
  },
  credibilityBridge: {
    heading: 'Was diese Live-Seite schon vor dem ersten Gespräch beweist',
    subtitle:
      'Jeder Wert unten ist direkt auf dieser Website überprüfbar. Auf erfundene Prozentzahlen oder unprüfbare Kunden-Zitate verzichten wir bewusst.',
    beforeAfterTitle: 'Wo gute Anfragen auf typischen Agentur-Websites verloren gehen',
    beforeLabel: 'Typische Agentur-Seite',
    afterLabel: 'Mit VELTOR',
    beforeAfterRows: [
      { metric: 'Ladezeit am Handy', before: '3 bis 5 Sekunden (Besucher springen ab)', after: 'Unter 1,5 s am Handy' },
      { metric: 'Erste Antwort auf Anfragen', before: '24 bis 48 Stunden im Postfach liegen gelassen', after: 'Unter 60 Sek. Vorprüfung & Weiterleitung' },
      { metric: 'Eigentum & Laufzeit', before: 'Laufendes monatliches Agentur-Abo', after: 'Einmalzahlung · 100 % Code- & Dateneigentum' },
      { metric: 'Ausfallsicherheit', before: 'Einfaches E-Mail-Formular (stille Verluste)', after: 'Datenbank-Backup vor jedem E-Mail-Versand' },
    ],
    specs: [
      {
        label: 'Mobile Ladezeit',
        value: '< 1,5 s',
        detail: 'Lädt auch im Mobilfunknetz sofort, damit bezahlte Google- und Meta-Klicks bleiben.',
      },
      {
        label: 'Erste Antwort',
        value: '< 60 Sek.',
        detail: 'Sofortige Bestätigung für den Kunden plus strukturierte Zusammenfassung für Ihr Team.',
      },
      {
        label: 'Kein Lead-Verlust',
        value: 'Doppelt gesichert',
        detail: 'Jede Anfrage wird zuerst sicher in Ihrer Datenbank gespeichert, bevor E-Mail oder CRM greifen.',
      },
      {
        label: 'Datenschutz-Setup',
        value: 'DSGVO-konform',
        detail: 'Optionale Analyse-Tags bleiben bis zur aktiven Zustimmung technisch blockiert.',
      },
    ],
    registryBlockTitle: 'Verifizierte Betreiberangaben (AT / DE)',
    registryRows: [
      { label: 'Unternehmen / Inhaber', value: `${OPERATOR.brand} | ${OPERATOR.owner} (Einzelunternehmen)` },
      { label: 'Ladungsfähige Anschrift', value: `${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryDe}` },
      { label: 'Kammer & Aufsicht', value: `${OPERATOR.chamberDe} | ${OPERATOR.authorityDe}` },
      { label: 'Direkte E-Mail', value: OPERATOR.email },
    ],
  },
  estimator: {
    title: 'Paket-Rechner: Was passt zu Ihrem Betrieb?',
    subtitle: '3 Klicks für eine sofortige Paket- und Zeitplan-Empfehlung ohne E-Mail.',
    sectorLabel: '1. Ihre Branche',
    sectors: [
      { id: 'medical', label: 'Privatklinik / Privatpraxis' },
      { id: 'legal', label: 'Kanzlei / Steuerberatung' },
      { id: 'trades', label: 'Bau / Energie / Technik' },
      { id: 'b2b', label: 'Industrie / IT / B2B' },
    ],
    volumeLabel: '2. Monatliche Anfragen heute',
    volumes: [
      { id: 'v1', label: '10 - 30 / Monat' },
      { id: 'v2', label: '30 - 80 / Monat' },
      { id: 'v3', label: '80+ / Monat' },
    ],
    responseLabel: '3. Wie schnell antworten Sie heute?',
    responses: [
      { id: 'r1', label: '< 2 Stunden' },
      { id: 'r2', label: '2 - 24 Stunden' },
      { id: 'r3', label: '> 24 Stunden' },
    ],
    resultHeading: 'Sofort-Empfehlung (ohne E-Mail)',
    deltaLabel: 'Antwortzeit-Sprung',
    tierLabelHeading: 'Empfohlenes Paket',
    architectureLabel: 'Was wir bauen',
    responseTargetLabel: 'Automatische Erstantwort',
    deliveryWindowLabel: 'Einmalige Bauzeit',
    includedLabel: 'Enthalten',
    auditCta: 'Mit dieser Auswahl Audit anfordern',
    auditCtaNote: 'Übernimmt Branche & Paket direkt in den Check · Kostenlos & unverbindlich',
    hydrationReadyLabel: 'Sofort',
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
            'UTM-/Click-ID-Attribution + AT/DE-Rechts- & Consent-Architektur',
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
        regionBadge: 'AT · DE',
        outcome:
          'Patienten prüfen Leistungsumfang und Terminwunsch diskret vorab. Ihr Empfang verliert keine Zeit mehr an unpassende Telefonate.',
        mechanism:
          '4-Schritt-Termin-Triage + automatische Vorbereitungs-Checkliste + Queue-First Lead-Speicherung',
        operationalTiming: 'Eingangsbestätigung & Checkliste < 60 Sek. · Umsetzung 14 - 21 Werktage',
        complianceFocus: 'DSGVO Art. 6/9, HWG (DE), ÄrzteG/ÄsthOpG (AT), WCAG 2.2 AA',
        tierId: 'engine',
        tierBadge: 'VELTOR Vector Engine (ab €6.500)',
        ctaLabel: 'Klinik-Funnel im Audit prüfen',
      },
      {
        id: 'legal',
        name: 'Kanzleien & Steuerberatung',
        regionBadge: 'AT · DE',
        outcome:
          'Rechtsgebiet, Streitwert und Dringlichkeit werden vor dem Erstgespräch gefiltert, sodass Partnerstunden nur in passende Mandate fließen.',
        mechanism:
          'Mandats- & Budget-Triage + Priority-Routing für passende Mandate + dokumentierte Einwilligung',
        operationalTiming: 'Vorqualifizierung & Partner-Alert < 60 Sek. · Umsetzung 14 - 21 Werktage',
        complianceFocus: '§ 5 DDG (DE), § 5 ECG (AT), Kammerangaben, Einwilligungs-Trennung',
        tierId: 'engine',
        tierBadge: 'VELTOR Vector Engine (ab €6.500)',
        ctaLabel: 'Mandats-Triage im Audit prüfen',
      },
      {
        id: 'trades',
        name: 'Bau, Energie & Gebäudetechnik',
        regionBadge: 'AT · DE',
        outcome:
          'Dach-, Objekt- und Förder-Eignung für PV, Wärmepumpen und Sanierung stehen vor dem ersten Rückruf fest. Unwirtschaftliche Vor-Ort-Termine entfallen.',
        mechanism:
          'Klick-Estimator + isolierte Ad-Landingpage (/apply) für Google & Meta Ads + Queue-First (kein Lead-Verlust bei CRM-Timeout)',
        operationalTiming: 'Bestätigung & Übergabe < 60 Sek. · Umsetzung 14 - 21 Werktage',
        complianceFocus: 'PAngV (DE), PrAG (AT), UWG, DSGVO Art. 6, WCAG 2.2 AA',
        tierId: 'engine',
        tierBadge: 'VELTOR Vector Engine (ab €6.500)',
        ctaLabel: 'Bau- & Energie-Funnel im Audit prüfen',
      },
      {
        id: 'b2b',
        name: 'Industrie, IT & technische B2B-Dienstleister',
        regionBadge: 'AT/DE · US · IE',
        outcome:
          'Einkäufer und Geschäftsführer starten den ersten Termin mit einem strukturierten Projekt-Briefing für ihre Zielmärkte.',
        mechanism:
          'Umschaltbare Multi-Markt-Struktur (AT/DE, US, IE) + Queue-First CRM-/E-Mail-Pipeline + UTM-/Click-ID-Attribution',
        operationalTiming: 'Automatisches Routing < 60 Sek. · Umsetzung 21 - 28 Werktage',
        complianceFocus: 'Strikte Trennung von AT/DE (DSGVO/TKG/TDDDG), USA (CAN-SPAM) & Irland (DPC/S.I. 336/2011)',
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
    heading: 'Drei Festpreis-Pakete. Einmal zahlen, alles besitzen.',
    subtitle:
      'Sie sehen vor dem Erstgespräch alle Leistungen und den Preisrahmen. Einmal-Setup und optionale Wartung bleiben vertraglich getrennt.',
    tiersHeading: 'Einmal-Setup im Vergleich (100 % Eigentum, kein Pflicht-Abo)',
    tiersSubtitle:
      'Schlüsselfertig auf Ihrer eigenen Infrastruktur ausgeliefert. Wählen Sie ein Paket direkt für Ihr kostenloses Audit. Alle Preise exkl. USt. (netto); bei B2B-Leistungen ins EU-Ausland oder Drittland kann Reverse Charge gelten. Digitale Leistungen – keine Versandkosten.',
    tiers: [
      {
        id: 'core',
        name: 'VELTOR Core',
        priceRange: '€4.900 - €6.500',
        deliveryWindow: '14 Werktage',
        bestFor: 'Für Betriebe, die eine schnelle Hauptwebsite oder eine eigene Google-/Meta-Ads-Landingpage für einen Markt brauchen.',
        deliverables: [
          'Schnelle Website (unter 1,5 s am Handy) oder eigene Google-/Meta-Ads-Landingpage',
          'Ausfallsicheres Anfrageformular mit Datenbank-Sicherung gegen verlorene Leads',
          'DSGVO-konformes Cookie-Consent-Setup und passende Rechtstext-Struktur',
          'Barrierearme Umsetzung (WCAG 2.2 AA) und 100 % Code-Eigentum bei Übergabe',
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
        bestFor: 'Für Kliniken, Kanzleien und Bau-/Energiebetriebe, die unpassende Anfragen vor dem Erstgespräch aussortieren wollen.',
        deliverables: [
          'Alles aus Core: Hauptwebsite plus eigene Google- und Meta-Ads-Landingpage',
          '4-Schritt-Anfragefilter oder Sofort-Rechner mit automatischer Erstantwort unter 60 Sek.',
          'Direkte Cal.com-Terminbuchung für passende Kunden plus Kampagnen-Zuordnung',
          'Passende Bestätigungsseite mit Gesprächs-Checkliste und A/B-Test-Funktion',
        ],
        ctaLabel: 'Vector Engine im Audit prüfen',
      },
      {
        id: 'command',
        name: 'VELTOR Command',
        priceRange: '€8.500 - €10.000+',
        deliveryWindow: '21 - 28 Werktage',
        bestFor: 'Für B2B-Betriebe mit mehreren Zielmärkten (Österreich/Deutschland, USA, Irland) und eigener CRM-Anbindung.',
        deliverables: [
          'Alles aus Vector Engine plus umschaltbare Markt-Versionen für AT/DE, USA und Irland',
          'Getrennte Sprache, Währung (€/$), Consent-Regeln und Rechtstexte je Land',
          'Direkte CRM- und E-Mail-Automation inklusive sauberem 1-Klick-Opt-Out',
          'Persönliche Video-Audit-Seiten (/audit/firma) für direkten B2B-Vertrieb',
        ],
        ctaLabel: 'Command im Audit prüfen',
      },
    ],
    architecturePillars: [
      {
        title: '1. Schnelle Hauptwebsite & eigene Werbe-Landingpage',
        summary: 'Ihre Hauptseite überzeugt Such- und Direktbesucher, während Google- und Meta-Ads auf einer ablenkungsfreien Seite landen, die gezielt Anfragen einsammelt.',
        deliverables: [
          'Lädt auch mobil in unter 1,5 Sekunden',
          'Eigene Kampagnen-Seite ohne Menü-Links, die bezahlte Klicks ablenken',
          'Saubere technische SEO-Basis für Google und KI-Suchsysteme',
        ],
      },
      {
        title: '2. Automatische Vorprüfung & kein verlorener Lead',
        summary: 'Statt eines leeren Freitextfelds klicken Interessenten kurz Umfang, Region und Zeitrahmen an. Jede Anfrage landet sicher in der Datenbank, bevor Ihr Team informiert wird.',
        deliverables: [
          'Automatische Bestätigung und interne Prioritäts-Meldung in unter 60 Sekunden',
          'Datenbank-Sicherung, damit bei CRM-Ausfällen kein bezahlter Lead verschwindet',
          'Volle Kanal-Zuordnung (Google Ads, Meta Ads, Suche, Direktansprache)',
        ],
      },
      {
        title: '3. Sauberes Datenschutz-Setup & direkte Terminbuchung',
        summary: 'Passende Interessenten buchen direkt auf der Bestätigungsseite einen 15-Minuten-Termin, während Ihr Tracking sauber DSGVO-konform bleibt.',
        deliverables: [
          'Analyse-Skripte bleiben bis zur aktiven Zustimmung blockiert',
          'Eingebaute A/B-Test-Möglichkeit für Headlines ohne Flackern',
          'Direkte Kalender-Übergabe inklusive kurzer Vorbereitungs-Checkliste',
        ],
      },
    ],
    scopeSeparationTitle: 'Einmal-Setup vs. optionale laufende Betreuung',
    setupCard: {
      title: 'Einmaliges Website- & Funnel-Projekt',
      badge: 'Festpreis-Projektvertrag',
      description:
        'Komplette Gestaltung, sauberer Custom-Code, automatische Anfrage-Vorprüfung, AT/DE-, US- & IE-Datenschutz-Setup und Launch auf Ihrem Hosting.',
      points: [
        '100 % Code- und Daten-Eigentum bei Übergabe',
        'Kein verpflichtendes monatliches Agentur-Abo nach Go-Live',
        'Fester Preisrahmen von €4.900 bis €10.000+ je nach Paket',
      ],
      cta: 'Kostenloses Audit anfordern',
    },
    maintenanceCard: {
      title: 'Optionale Wartung, Monitoring & Tests',
      badge: 'Separater optionaler Vertrag',
      description:
        'Nach Go-Live auf Wunsch zubuchbar: laufende Funktionsprüfung, Datenschutz-Updates, Sicherheits-Patches und A/B-Tests.',
      points: [
        'Vertraglich strikt vom Einmal-Setup getrennt',
        'Klare monatliche oder quartalsweise Konditionen ohne Bindungsfalle',
        'Ihre Website läuft auch ohne Wartungsvertrag eigenständig weiter',
      ],
      note: 'Konditionen für die optionale Wartung besprechen wir erst, wenn der Projektumfang im Erstgespräch feststeht.',
    },
    highTicketNotice:
      'Rechtlicher Hinweis: VELTOR liefert die technische Umsetzung, Consent-Steuerung und vorstrukturierte Rechtstext-Vorlagen für Österreich/Deutschland, USA und Irland. Dies ersetzt keine individuelle Rechtsberatung.',
  },
  funnel: {
    heading: 'Kostenloses Audit & 15-Min-Termin anfragen',
    subtitle:
      '4 kurze Klicks, damit wir Ihre Website vorab prüfen können. Direkt nach dem Absenden können Sie Ihren 15-Minuten-Termin wählen.',
    estimatedTimeLabel: 'Dauer: ca. 45 Sek.',
    stepTitles: ['Branche', 'Umfang', 'Paket', 'Zustellung'],
    progressAriaLabel: 'Fortschritt des Audits',
    stepLabel: (step, total) => `Schritt ${step} von ${total}`,
    step1Title: 'Schritt 1 von 4: In welcher Branche sind Sie tätig?',
    step1Options: [
      { id: 'medical', label: 'Privatklinik / Privatpraxis', hint: 'Termin-Vorprüfung & diskrete Patientenanfrage' },
      { id: 'legal', label: 'Kanzlei / Steuerberatung', hint: 'Mandats-Vorprüfung & Partner-Zuteilung' },
      { id: 'trades', label: 'Bau / Energie / Gebäudetechnik', hint: 'Objekt- & Förder-Check + Google-/Meta-Ads-Seite' },
      { id: 'b2b', label: 'Industrie / IT / B2B-Dienstleister', hint: 'Schnelle Corporate-Site + Multi-Markt-CRM' },
    ],
    step2Title: 'Schritt 2 von 4: Typischer Auftragswert & Zeitplan',
    ticketLabel: 'Typischer Kunden- bzw. Projektwert',
    ticketOptions: ['€3.000 - €8.000', '€8.000 - €25.000', '€25.000+'],
    timelineLabel: 'Wann möchten Sie starten?',
    timelineOptions: ['Sofort (nächste 14 Tage)', 'In 30 - 60 Tagen', 'Nächstes Quartal'],
    step3Title: 'Schritt 3 von 4: Welches Paket passt zu Ihrem Ziel?',
    step3Intro:
      'Einmalige Festpreis-Projekte starten ab €4.900 ohne monatliches Agentur-Abo. Wählen Sie den passenden Rahmen.',
    budgetLabel: 'Geplanter Investitionsrahmen (Einmal-Setup)',
    budgetOptions: [
      {
        id: 'core',
        label: '€4.900 - €6.500 (VELTOR Core)',
        scopeHint: 'Schnelle Hauptwebsite oder eigene Ads-Landingpage mit ausfallsicherer Anfrage',
      },
      {
        id: 'engine',
        label: '€6.500 - €8.500 (VELTOR Vector Engine)',
        scopeHint: 'Hauptseite + Ads-Landingpage + 4-Schritt-Filter, <60s Erstantwort & Kalender-Buchung',
      },
      {
        id: 'command',
        label: '€8.500 - €10.000+ (VELTOR Command)',
        scopeHint: 'Multi-Markt AT/DE, US & IE + individuelle CRM-Anbindung & Video-Audit-Routen',
      },
      {
        id: 'under',
        label: 'Aktuell unter €4.900',
        scopeHint: 'Wir sagen Ihnen ehrlich, ob ein kleinerer Umfang oder ein späterer Start sinnvoller ist',
      },
    ],
    maintenanceLabel: 'Interesse an optionaler laufender Wartung nach Go-Live?',
    maintenanceOptions: [
      'Nur Einmal-Setup (Übergabe an unser Team)',
      'Einmal-Setup + Interesse an optionaler Wartung',
      'Im Gespräch klären',
    ],
    step4Title: 'Schritt 4 von 4: Wohin soll Ante Katic Ihre Einschätzung senden?',
    estimatorSummaryLabel: 'Übernommene Auswahl',
    nameLabel: 'Vor- und Nachname *',
    namePlaceholder: 'Max Mustermann',
    companyLabel: 'Unternehmen *',
    companyPlaceholder: 'Muster GmbH',
    companyInferredHint: 'Aus Ihrer geschäftlichen E-Mail vorgeschlagen (jederzeit änderbar).',
    domainLabel: 'Website-URL zur Prüfung (optional)',
    phoneLabel: 'Telefonnummer (optional)',
    phoneToggleLabel: '+ Optional: Rückrufnummer für dringenden Start hinzufügen',
    phonePlaceholder: '+43 1 ... oder +49 ...',
    phoneHelper: 'Optional: Nur angeben, wenn Sie einen kurzen Rückruf bevorzugen.',
    emailLabel: 'Geschäftliche E-Mail-Adresse *',
    emailPlaceholder: 'name@unternehmen.at',
    emailTypoSuggestion: (suggested) => `Meinten Sie ${suggested}?`,
    submitMicrocopy: 'Kostenlos & unverbindlich · Persönliche Rückmeldung innerhalb von 1 Werktag · DSGVO-konform',
    fieldErrorMessages: {
      fullName: 'Bitte geben Sie Ihren vollständigen Namen ein (z. B. Max Mustermann).',
      company: 'Bitte geben Sie Ihren Unternehmensnamen ein.',
      phone: 'Bitte prüfen Sie das Nummernformat oder lassen Sie das Feld frei.',
      workEmail: 'Bitte geben Sie eine gültige geschäftliche E-Mail ein (z. B. name@unternehmen.at).',
      workEmailDomainInvalid:
        'Diese E-Mail-Domain hat keinen gültigen Mailserver (MX-Eintrag). Bitte prüfen Sie die Schreibweise.',
      workEmailDisposable:
        'Bitte verwenden Sie eine dauerhafte geschäftliche E-Mail-Adresse statt einer Wegwerf- oder Platzhalter-Adresse.',
      workEmailNotFound:
        'Diese E-Mail-Adresse scheint nicht zu existieren. Bitte prüfen Sie Ihre Eingabe.',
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
    submitButton: 'Kostenloses Audit anfordern',
    submittingButton: 'Übermittle verschlüsselt...',
    validationSummary: 'Bitte prüfen Sie die markierten Pflichtfelder.',
    statusChecking: 'Bereite letzten Schritt vor...',
    fallbackError:
      `Die Anfrage konnte nicht automatisch übermittelt werden. Bitte schreiben Sie direkt an ${OPERATOR.email}.`,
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
      'Ungefähre monatliche Anfragezahl und primäre Zielmärkte (AT/DE, USA, Irland) kennen.',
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
    body: 'Wir nutzen technisch notwendige Speicherungen für den Betrieb der Website. Optionale Analyse- (Microsoft Clarity) und Marketing-Funktionen (Click-IDs, Conversion-Messung) bleiben standardmäßig blockiert und werden erst nach Ihrer Einwilligung aktiviert sowie serverseitig über ein HttpOnly-Cookie geprüft (§ 165 Abs. 3 TKG 2021, § 25 TDDDG, DSGVO).',
    rejectAll: 'Nur Notwendige',
    acceptAll: 'Alle akzeptieren',
    manageLabel: 'Einstellungen',
    savePreferences: 'Auswahl speichern',
    essentialTitle: 'Technisch notwendig',
    essentialDesc: 'Speichert Ihre Cookie-Entscheidung (__Host-veltor_consent_v2, veltor_consent_v2), gewählte Region sowie Formular-Fortschritt nach Eingabe.',
    alwaysActive: 'Immer aktiv',
    analyticsTitle: 'Analyse (Microsoft Clarity)',
    analyticsDesc: 'Aggregierte Nutzungsanalyse, Heatmaps, Session-Auswertung (Clarity) sowie A/B-Test-Zuordnung und Kampagnen-Quelle (UTM).',
    marketingTitle: 'Marketing & Conversion',
    marketingDesc: 'Verarbeitung von Werbe-Klick-IDs (gclid, fbclid, li_fat_id, msclkid) und serverseitige Conversion-Zuordnung.',
    privacyLinkLabel: 'Datenschutzerklärung',
  },
  footer: {
    col1Title: 'VELTOR · Betreiber (AT / DE)',
    col1Note: 'Schlüsselfertige B2B Web-Infrastruktur & KI-Lead-Automation für Österreich, Deutschland, USA und Irland.',
    col2Title: 'Direkt-Einstiege & Marktwahl',
    col3Title: 'Rechtliches (öffnet in neuem Tab)',
    directAdRouteLabel: 'Isolierter Kampagnen-Funnel (/apply)',
    cookieSettings: 'Cookie-Einstellungen widerrufen / ändern',
    jurisdictionSwitchLabel: 'Zielmarkt wechseln',
    rightsNote: '© 2026 VELTOR · Ante Katic, Wien. Alle Rechte vorbehalten.',
  },
  legal: {
    backToSite: 'Zurück zu VELTOR',
    imprintTitle: 'Impressum (§ 5 ECG, § 25 MedienG, § 63 GewO, § 14 UGB, § 5 DDG)',
    privacyTitle: 'Datenschutzerklärung (DSGVO Art. 13 & 14)',
    accessibilityTitle: 'Erklärung zur Barrierefreiheit (EAA / BaFG / BFSG)',
    imprintBlocks: [
      {
        heading: 'Medieninhaber, Herausgeber und Diensteanbieter (§ 5 Abs. 1 ECG, § 25 MedienG, § 63 GewO, § 14 UGB, § 5 DDG)',
        lines: [
          `Medieninhaber / Webseitenbetreiber: ${OPERATOR.owner} (${OPERATOR.brand}, Einzelunternehmen)`,
          `Anschrift: ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryDe}`,
          `Telefon: ${OPERATOR.phoneDisplay} (${OPERATOR.phoneLocal})`,
          `E-Mail: ${OPERATOR.legalEmail} (Geschäftliche Projektanfragen: ${OPERATOR.email})`,
          'Preisangaben: Alle Preise sind Nettopreise exkl. Umsatzsteuer. Bei B2B-Leistungen an Kunden in einem anderen EU-Mitgliedstaat oder außerhalb der EU kann die Umsatzsteuer auf den Leistungsempfänger übergehen (Reverse Charge); bei österreichischen Kunden wird die USt. regelmäßig in Rechnung gestellt. Digitale Dienstleistungen – keine Versandkosten.',
        ],
      },
      {
        heading: 'Unternehmensgegenstand & grundlegende Richtung (Blattlinie gemäß § 25 Abs. 4 MedienG)',
        lines: [
          'Unternehmensgegenstand: Konzeption, Entwicklung und technische Umsetzung von B2B-Websites, Kampagnen-Landingpages und automatisierten Lead-Qualifizierungs-Systemen.',
          'Blattlinie: Information über Dienstleistungen, Leistungsangebote und Fachthemen von VELTOR (B2B-Webinfrastruktur, Conversion-Systeme und Lead-Automatisierung) sowie Förderung des Absatzes derselben.',
        ],
      },
      {
        heading: 'Beteiligungsverhältnisse & Vertretung (§ 25 Abs. 2 MedienG)',
        lines: [
          `Inhaber und vertretungsbefugt: ${OPERATOR.owner} (100 %).`,
          'Es bestehen keine gesellschaftsrechtlichen Beteiligungen oder stillen Beteiligungen anderer Personen oder Gesellschaften an diesem Einzelunternehmen, die nach § 25 MedienG offenzulegen wären.',
        ],
      },
      {
        heading: 'Aufsichtsbehörde, Mitgliedschaft & anwendbare Rechtsvorschriften',
        lines: [
          `Gewerbeaufsichtsbehörde: ${OPERATOR.authorityDe}`,
          `Mitgliedschaften: ${OPERATOR.chamberDe}`,
          'Anwendbare Rechtsvorschriften: Gewerbeordnung (GewO) und E-Commerce-Gesetz (ECG), abrufbar unter https://www.ris.bka.gv.at.',
          'Umsatzsteuerbefreit – Kleinunternehmer gemäß § 6 Abs. 1 Z 27 UStG.',
        ],
      },
      {
        heading: 'Streitbeilegung & B2B-Hinweis',
        lines: [
          'Unser Leistungsangebot richtet sich ausschließlich an Unternehmerinnen und Unternehmer (B2B).',
          'Wir sind weder verpflichtet noch bereit, an einem Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle (AStG / VSBG) teilzunehmen.',
        ],
      },
      {
        heading: 'Urheberrecht',
        lines: [
          'Die Inhalte dieser Webseite unterliegen, soweit dies rechtlich möglich ist, diversen Schutzrechten (z. B. dem Urheberrecht). Jegliche Verwendung oder Verbreitung von bereitgestelltem Material, welche urheberrechtlich untersagt ist, bedarf schriftlicher Zustimmung des Webseitenbetreibers.',
        ],
      },
      {
        heading: 'Haftungsausschluss für Links und Inhalte',
        lines: [
          'Trotz sorgfältiger inhaltlicher Kontrolle übernimmt der Webseitenbetreiber dieser Webseite keine Haftung für die Inhalte externer Links. Für den Inhalt der verlinkten Seiten sind ausschließlich deren Betreiber verantwortlich. Sollten Sie dennoch auf ausgehende Links aufmerksam werden, welche auf eine Webseite mit rechtswidriger Tätigkeit oder Information verweisen, ersuchen wir um entsprechenden Hinweis, um diese nach § 17 Abs. 2 ECG umgehend zu entfernen.',
          'Die Urheberrechte Dritter werden vom Betreiber dieser Webseite mit größter Sorgfalt beachtet. Sollten Sie trotzdem auf eine Urheberrechtsverletzung aufmerksam werden, bitten wir um einen entsprechenden Hinweis. Bei Bekanntwerden derartiger Rechtsverletzungen werden wir den betroffenen Inhalt umgehend entfernen.',
        ],
      },
      {
        heading: 'Stand',
        lines: ['Zuletzt aktualisiert: Dezember 2026. Datenkategorien und Zwecke der Verarbeitung: siehe Datenschutzhinweise (/datenschutz).'],
      },
    ],
    privacyBlocks: [
      {
        heading: '1. Bezeichnung der Verarbeitungstätigkeit & Verantwortlicher',
        lines: [
          'Im Rahmen unserer unternehmerischen Tätigkeit verarbeiten wir personenbezogene Daten. Nachfolgend informieren wir Sie gemäß Art. 12, 13 und 14 der EU-Datenschutz-Grundverordnung (EU-DSGVO) – als primärer Rechtsgrundlage, da unser Unternehmenssitz in Wien liegt – darüber, welche Daten wir zu welchen Zwecken und auf welcher Rechtsgrundlage verarbeiten.',
          'Verarbeitungstätigkeit: Betrieb dieser Website und der Kampagnen-Route (/apply), technische Absicherung und Missbrauchsschutz, Bearbeitung von Audit- und Projektanfragen, Terminbuchung über Cal.com, freiwillige E-Mail-Follow-ups sowie optionales Cookie-/Consent-Management.',
          `Verantwortlicher: ${OPERATOR.owner} (${OPERATOR.brand}), ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryDe}`,
          `Telefon: ${OPERATOR.phoneDisplay} · E-Mail (Datenschutz & Rechtliches): ${OPERATOR.legalEmail} · Geschäftsanfragen: ${OPERATOR.email}`,
          'Datenschutzbeauftragter: Es ist kein Datenschutzbeauftragter bestellt, da die gesetzlichen Voraussetzungen gemäß Art. 37 DSGVO nicht vorliegen.',
        ],
      },
      {
        heading: '2. Zuständige Aufsichtsbehörde',
        lines: [
          'Österreichische Datenschutzbehörde (DSB), Barichgasse 40–42, 1030 Wien, Telefon: +43 1 52 152-0, E-Mail: dsb@dsb.gv.at, Web: www.dsb.gv.at (federführende Aufsichtsbehörde unseres EU-Hauptsitzes).',
          'Deutschland: Für Betroffene ist ergänzend die jeweils örtlich zuständige Landesdatenschutzbehörde zuständig.',
          'Irland: Data Protection Commission (DPC), www.dataprotection.ie.',
        ],
      },
      {
        heading: '3. Verarbeitete Datenkategorien',
        lines: [
          'Datenkategorien, die wir verarbeiten:',
          'Kontakt-, Unternehmens- & Anfragedaten: Vor- und Nachname, Unternehmen, geschäftliche E-Mail-Adresse, optionale Telefonnummer, optionale Website-URL, Branche, Auftragswert, Zeitplan, Paket-/Budgetwahl sowie Estimator-Angaben.',
          'Terminbuchungsdaten (bei aktiver Buchung über Cal.com): Name, E-Mail-Adresse, Terminzeitfenster, Zeitzone, optionale Telefonnummer und Notizen.',
          'Vertrags- & Verrechnungsdaten (bei Auftragserteilung): Firmenwortlaut, Rechnungsanschrift, UID-Nummer, Leistungs- und Zahlungsdaten.',
          'Technische Zugriffs-, Sicherheits-, Attributions- & Einwilligungsdaten: IP-Adresse (für Rate-Limiting gehasht), Zeitstempel, Browser-/Gerätedaten, serverseitig signierter Consent-Status (__Host-veltor_consent_v2) sowie technisch notwendige Browser-Speicherungen (veltor_consent_v2, gewählte Marktversion veltor_jurisdiction_v1, Formular-Fortschritt veltor_funnel_draft_v1 erst nach Eingabe, Bestätigungsanzeige veltor_last_submission_v1). Optionale UTM-/Klick-Parameter werden ausschließlich nach entsprechender Einwilligung erfasst.',
          'B2B-Outreach-Daten (Art. 14 EU-DSGVO): Firmenname, öffentlich zugängliche Rolle/Name, geschäftliche E-Mail-Adresse und Website, sofern wir Ihr Unternehmen direkt kontaktieren.',
          'Datenquellen (Art. 14 Abs. 2 lit. f DSGVO): Daten erheben wir direkt bei Ihnen (Formulare, E-Mails, Terminbuchung) sowie bei B2B-Outreach aus öffentlich zugänglichen Quellen – Ihrer Unternehmenswebsite, dort verlinkten Kontakt-/Impressumsseiten und öffentlichen Unternehmensverzeichnissen. Bei nicht direkt erhobenen Daten stellen wir diese Information spätestens mit der ersten Kommunikation bereit (Art. 14 Abs. 3 lit. b DSGVO).',
        ],
      },
      {
        heading: '4. Rechtsgrundlagen & Zwecke der Verarbeitung (Art. 6 DSGVO)',
        lines: [
          'Vertragserfüllung & vorvertragliche Maßnahmen (Art. 6 Abs. 1 lit. b DSGVO): Die im Anfrage-Funnel als Pflichtfelder markierten Angaben sind zur Bearbeitung Ihres Audits, zur Angebotserstellung und zur Vertragserfüllung erforderlich. Ohne diese Daten können wir Ihre Anfrage nicht bearbeiten und keinen Vertrag abschließen. Die Pflicht-Checkbox im Formular bestätigt ausschließlich die Kenntnisnahme dieser Datenschutzerklärung.',
          'Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 165 & § 174 TKG 2021, § 25 TDDDG): (1) Optionale Audit-Follow-ups und technische Hinweise per E-Mail ausschließlich bei aktivem Opt-in (inkl. 1-Klick-Abmeldung nach RFC 8058); (2) optionale Analyse- und Marketing-Tags (z. B. Microsoft Clarity, Conversion-Messung), die standardmäßig blockiert sind (Consent Mode v2 Default Denied) und erst nach explizitem Opt-in und serverseitiger Verifizierung über das HttpOnly-Cookie __Host-veltor_consent_v2 aktiviert werden.',
          `Widerruf von Einwilligungen: Alle Einwilligungen können unabhängig voneinander jederzeit mit Wirkung für die Zukunft widerrufen werden, ohne dass die Rechtmäßigkeit der bis zum Widerruf erfolgten Verarbeitung berührt wird. Wenden Sie sich hierzu an ${OPERATOR.owner} (${OPERATOR.legalEmail}) oder nutzen Sie den 1-Klick-Abmeldelink bzw. „Cookie-Einstellungen widerrufen / ändern“ im Footer.`,
          'Rechtliche Verpflichtung (Art. 6 Abs. 1 lit. c DSGVO): Bei Vertragsabschluss Verarbeitung von Vertrags- und Buchhaltungsdaten zur Erfüllung gesetzlicher Aufbewahrungspflichten (§ 132 BAO, § 212 UGB in Österreich; analog HGB/AO DE) sowie datenschutzrechtlicher Nachweispflichten (Art. 7 Abs. 1 DSGVO).',
          'Berechtigte Interessen (Art. 6 Abs. 1 lit. f DSGVO): Sicherer, stabiler Betrieb der Website sowie Schutz vor Spam, Bots, Missbrauch und Doppelübermittlungen (Rate-Limiting, Idempotenz-Prüfung, Honeypot, Sicherheits-Logs ohne Klartext-PII).',
          'Sperrliste / Opt-out-Nachweis (Art. 6 Abs. 1 lit. c und lit. f DSGVO; Art. 21 Abs. 3 DSGVO): Opt-out-Adressen bzw. deren Hash, Domain und Zeitstempel bewahren wir auf einer internen Sperrliste auf, um eine erneute Kontaktaufnahme zu verhindern und unsere Nachweispflichten zu erfüllen; die Aufbewahrungsdauer ist unter „Speicherdauer“ beschrieben.',
          'Hinweis zum AT/DE-Outreach: In Österreich und Deutschland führen wir derzeit keinen direkten E-Mail- oder Telefon-Outreach durch; eine Einwilligungs- oder Ausnahmegrundlage nach § 174 TKG 2021 ist für die derzeitige Tätigkeit daher nicht erforderlich.',
        ],
      },
      {
        heading: '5. Empfänger, Auftragsverarbeiter & Drittlandübermittlung (Art. 28, 44 ff. DSGVO)',
        lines: [
          'Hosting & Serverless-Ausführung: Vercel Inc. (USA) – Übermittlung auf Basis des EU-US Data Privacy Framework (Art. 45 DSGVO) und EU-Standardvertragsklauseln (Art. 46 Abs. 2 lit. c DSGVO).',
          'Persistente Lead-Datenbank, Queue & Rate-Limiting (sofern aktiv): Supabase Inc. / Upstash Inc. (AVV gemäß Art. 28 DSGVO, EU-Region bzw. EU-Standardvertragsklauseln).',
          'Interne Echtzeit-Benachrichtigung an den Betreiber: Über Telegram (Telegram FZ-LLC) werden ausschließlich interne Referenz-IDs ohne personenbezogene Daten übertragen (z. B. „New inquiry #1042“) – kein Name, keine E-Mail-Adresse, keine Telefonnummer, keine IP-Adresse und kein Nachrichteninhalt. Ein AVV oder Standardvertragsklauseln mit Telegram FZ-LLC werden nicht behauptet; personenbezogene Daten verbleiben in unseren eigenen Systemen.',
          'Terminbuchung & externe Video-Einbettungen (erst nach aktivem 2-Klick-Abruf): Cal.com, Inc. (USA – EU-US DPF / EU-Standardvertragsklauseln) sowie auf persönlichen Audit-Seiten optional Loom, Inc. (USA). Beide Einbettungen bleiben technisch blockiert, bis Sie sie aktiv per Klick laden.',
          'Optionales Analyse-Tool (nur nach Einwilligung): Microsoft Clarity, Microsoft Corporation (One Microsoft Way, Redmond, WA 98052, USA) – Übermittlung auf Basis des EU-US Data Privacy Framework (Art. 45 DSGVO) bzw. EU-Standardvertragsklauseln (Art. 46 Abs. 2 lit. c DSGVO). Zweck: aggregierte Nutzungsanalyse, Heatmaps und Session-Aufzeichnungen zur Verbesserung unseres Angebots; die Einwilligung ist jederzeit über „Cookie-Einstellungen“ widerrufbar.',
          'Transaktionaler E-Mail-Versand: Resend, Inc. (AVV gemäß Art. 28 DSGVO / EU-Standardvertragsklauseln). Keine Weitergabe oder Verkauf von Daten an Dritte zu Werbezwecken.',
        ],
      },
      {
        heading: '6. Speicherdauer',
        lines: [
          'Technische Sicherheits- & Rate-Limit-Daten: Kurzfristig für das jeweilige Sicherheitsfenster (10 Minuten bis max. 30 Tage).',
          'Consent-Status-Cookie (__Host-veltor_consent_v2): Maximal 180 Tage oder bis zum vorherigen Widerruf.',
          'Audit- & Projektanfragen ohne Vertragsabschluss: Löschung nach Abschluss der Kommunikation, spätestens nach 12 Monaten.',
          'B2B-Outreach-Kontakte ohne Antwort oder Engagement: Löschung spätestens 6 Monate nach der ersten Kontaktaufnahme.',
          'Sperrliste (Opt-out): E-Mail-Adresse bzw. Hash, Domain und Zeitstempel werden ausschließlich zur Verhinderung erneuter Kontaktaufnahme und zur Erfüllung gesetzlicher Nachweispflichten aufbewahrt (Art. 6 Abs. 1 lit. c und lit. f DSGVO; Art. 21 Abs. 3 DSGVO). Die Aufbewahrung dauert längstens bis zum Wegfall des Sperrinteresses bzw. bis zum Ende der gesetzlichen Nachweisfristen; danach wird der Eintrag gelöscht.',
          'Vertrags- & Rechnungsdaten: 7 Jahre gemäß § 132 BAO / § 212 UGB (bzw. 6–10 Jahre nach HGB/AO DE), im Streitfall bis zur rechtskräftigen Erledigung. Opt-out- und Einwilligungsnachweise werden im gesetzlich erforderlichen Umfang (Art. 7 Abs. 1 DSGVO / Sperrliste) gespeichert.',
        ],
      },
      {
        heading: '7. Automatisierte Entscheidungsfindung (Art. 22 DSGVO) & EU AI Act (Art. 50)',
        lines: [
          'Es findet keine ausschließlich automatisierte Entscheidungsfindung einschließlich Profiling mit rechtlicher oder ähnlich erheblicher Wirkung im Sinne des Art. 22 DSGVO statt.',
          'Auf dieser Website ist kein KI-Chatbot aktiv. Die interne Prioritäts-Einordnung eingehender Anfragen erfolgt streng regelbasiert nach Ihren Angaben; jede Anfrage wird persönlich von Ante Katic geprüft und beantwortet.',
        ],
      },
      {
        heading: '8. Rechtsbehelfsbelehrung (Betroffenenrechte Art. 15–21, 77 DSGVO)',
        lines: [
          'Ihnen stehen die Rechte auf Auskunft (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20), Widerruf erteilter Einwilligungen (Art. 7 Abs. 3) sowie Widerspruch gegen Verarbeitungen auf Grundlage berechtigter Interessen (Art. 21 DSGVO) zu.',
          `Zur Ausübung Ihrer Rechte genügt eine formlose E-Mail an ${OPERATOR.legalEmail}.`,
          'Beschwerderecht: Österreichische Datenschutzbehörde (DSB), Barichgasse 40–42, 1030 Wien, Telefon: +43 1 52 152-0, E-Mail: dsb@dsb.gv.at, Web: www.dsb.gv.at.',
        ],
      },
      {
        heading: '9. Widerspruch gegen Direktwerbung (Art. 21 Abs. 4 DSGVO)',
        emphasis: 'objection',
        lines: [
          'Sie haben das Recht, jederzeit gegen die Verarbeitung Ihrer personenbezogenen Daten zum Zwecke der Direktwerbung Widerspruch einzulegen; dies gilt auch für das Profiling, soweit es mit solcher Direktwerbung in Verbindung steht (Art. 21 Abs. 2 und 4 DSGVO).',
          `Bei Widerspruch gegen Direktwerbung werden Ihre Daten nicht mehr für diese Zwecke verarbeitet (Art. 21 Abs. 3 DSGVO). Eine formlose E-Mail an ${OPERATOR.legalEmail} oder die Antwort „NEIN“ / „OPT OUT“ auf eine unserer Nachrichten genügt.`,
        ],
      },
      {
        heading: '10. Automatisiertes Auslesen öffentlich zugänglicher Unternehmenswebsites (LLM-gestützte Prüfung)',
        lines: [
          'Zweck: Im Rahmen der B2B-Akquise lesen und prüfen wir öffentlich zugängliche Unternehmenswebsites automatisiert und LLM-gestützt auf Markt- und Relevanzmerkmale (z. B. Zielmarkt US/IE/AT/DE, Rechtsform, öffentlich sichtbare Formular- und Conversion-Merkmale) sowie zur Vorbereitung sachlicher B2B-Entwürfe.',
          'Verarbeitete Daten: öffentlich zugängliche Website-Texte, Impressums- und Kontaktseiten, Footer-Angaben sowie – sofern zur Erstellung von Antwortentwürfen genutzt – geschäftliche Angaben aus der jeweiligen B2B-Korrespondenz. Es werden keine besonderen Kategorien personenbezogener Daten (Art. 9 DSGVO) verarbeitet; eine automatisierte Entscheidungsfindung oder ein Profiling mit rechtlicher oder ähnlich erheblicher Wirkung im Sinne des Art. 22 DSGVO findet nicht statt.',
          'Empfänger / Auftragsverarbeiter (Art. 28 DSGVO): Groq, Inc. (USA) für GroqCloud Services auf Grundlage des GroqCloud Services Data Processing Addendum (Stand: 15.10.2025) sowie Google Cloud EMEA Limited / Google LLC (USA) für die Gemini API im bezahlten Google-Cloud-Tarif auf Grundlage des Google Cloud Data Processing Addendum (CDPA, zuletzt geändert am 15.12.2026) – je nach gewähltem Modell. Beide Auftragsverarbeiter verarbeiten Kundendaten weisungsgebunden ausschließlich zur Bereitstellung der jeweiligen Cloud-Dienste (kein Verkauf und kein Teilen zu eigenen Werbezwecken).',
          'Drittlandübermittlung (USA) & Kopie der Garantien (Art. 13/14 Abs. 1 lit. f, Art. 45, 46 DSGVO): Für Google LLC gilt das EU-US Data Privacy Framework als Alternative Transfer Solution (Art. 45 DSGVO; Nachweis unter https://cloud.google.com/terms/alternative-transfer-solution) mit den EU-Standardvertragsklauseln (https://cloud.google.com/terms/sccs/eu-c2p) als Rückfalllösung. Für Groq, Inc. gelten die EU-Standardvertragsklauseln gemäß Durchführungsbeschluss (EU) 2021/914 (Art. 46 Abs. 2 lit. c DSGVO, Modul 2: Verantwortlicher an Auftragsverarbeiter, sowie Modul 3) in Verbindung mit einem Transfer Impact Assessment; eine DPF-Zertifizierung wird für Groq nicht behauptet. Informationen zu den Garantien bzw. eine Kopie der vereinbarten Standardvertragsklauseln stellen wir auf Anfrage unter info@veltorweb.com bereit. Aktuelle Unterauftragsverarbeiter: https://trust.groq.com/subprocessors (Groq) und https://cloud.google.com/terms/subprocessors (Google Cloud).',
          'Speicherdauer & Löschung bei den Cloud-Anbietern: Verarbeitung ausschließlich für die Dauer der Anfrage bzw. der laufenden Vertragsbeziehung; bei Löschweisung oder Vertragsende erfolgt die Löschung gemäß dem jeweiligen DPA schnellstmöglich und spätestens innerhalb von 180 Tagen (bei Google Cloud nach einer Wiederherstellungsfrist von bis zu 30 Tagen; isolierte Backups und gesetzliche Aufbewahrungspflichten ausgenommen).',
          'Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer relevanten B2B-Kommunikation). Ein Widerspruch nach Art. 21 DSGVO ist jederzeit möglich (siehe Abschnitt 9).',
        ],
      },
    ],
    accessibilityBlocks: [
      {
        heading: 'Konformitätsstatus',
        lines: [
          'Diese Website möchte WCAG 2.2 Level AA erfüllen (EAA / EN 301 549 v3.2.1; BaFG AT, BFSG DE). Ein vollständiger externer Audit liegt noch nicht vor.',
          'Stand: Dezember 2026. Umgesetzte Maßnahmen: dynamisches lang-Attribut, Skip-to-Content-Link, Kontrastverhältnisse >= 4,5:1, sichtbarer Tastaturfokus inkl. scroll-margin-top (SC 2.4.11), Klick-Steuerung ohne Drag-Zwang (SC 2.5.7) und beschriftete Formular- & Progressbar-Elemente.',
          'Bekannte Einschränkungen: Untertitel für das Demo-Video fehlen teilweise; eingebettete Drittanbieter-Widgets (Cal.com, Loom) können eigene Einschränkungen haben; vollständige Screenreader-Tests stehen aus. Alternative Kontaktwege: E-Mail und Telefon.',
        ],
      },
      {
        heading: 'Feedback & Durchsetzungsstelle',
        lines: [
          `Barrieren melden: ${OPERATOR.legalEmail} oder telefonisch unter ${OPERATOR.phoneDisplay}`,
          'Wir bestätigen den Eingang innerhalb von 2 Werktagen und antworten spätestens innerhalb von 10 Werktagen.',
          'Datenschutz: Ihre Nachricht (Name, E-Mail-Adresse, Inhalt) verarbeiten wir ausschließlich zur Bearbeitung Ihrer Barrierefreiheits-Rückmeldung auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO und löschen sie 6 Monate nach Abschluss, sofern keine gesetzliche Aufbewahrungspflicht besteht.',
          'Durchsetzungsstelle (AT): Sozialministeriumservice / Marktüberwachungsbehörde nach dem Barrierefreiheitsgesetz (BaFG).',
          'Durchsetzungsstelle (DE): Zuständige Marktüberwachung nach dem Barrierefreiheitsstärkungsgesetz (BFSG) je nach Leistungsart.',
        ],
      },
    ],
  },
};
