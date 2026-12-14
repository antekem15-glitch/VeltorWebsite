import { OPERATOR, type ContentBundle } from './shared';

export const DACH_CONTENT: ContentBundle = {
  metaTitle: 'VELTOR | B2B Web-Infrastruktur, Landingpages & KI-Lead-Automation (DACH)',
  metaDescription:
    'Schlüsselfertige High-Speed-Corporate-Websites, direkt verlinkbare Ad-Landingpages und maßgeschneiderte KI-Lead-Automation für Unternehmen in Österreich, Deutschland und der Schweiz.',
  skipToContent: 'Direkt zum Inhalt springen',
  nav: {
    solutions: 'System-Architektur',
    process: 'Ablauf & Trennung',
    proof: 'Verifikation',
    auditCta: 'System-Audit anfordern',
    auditCtaShort: 'Audit',
    campaignTopBarCta: 'Direkt zum Audit',
    mobileStickyCta: 'System-Audit starten',
    mobileStickySub: 'Kostenlos · 60 Sek. · kein Abo',
  },
  heroEyebrow: 'Wien · DACH · Einmal-Setup ohne Agentur-Abo',
  heroProofStrip: [
    { value: '< 1,5 s', label: 'Ziel-LCP Mobile' },
    { value: '< 60 Sek.', label: 'KI-Lead-Erstreaktion' },
    { value: '100 %', label: 'Code-Eigentum bei Übergabe' },
  ],
  riskReversal: {
    heading: 'Was nach Ihrer Anfrage konkret passiert (0 Risiko, 0 Verkaufsdruck)',
    steps: [
      {
        stepNumber: '1',
        title: 'Domain- & Funnel-Prüfung (15 Min.)',
        detail: 'Wir prüfen Ladezeit, mobile Anfrage-Reibung und bestehendes Tracking Ihrer aktuellen Website vorab.',
      },
      {
        stepNumber: '2',
        title: 'Klar abgegrenzter Architektur-Plan',
        detail: 'Sie erhalten eine konkrete Empfehlung zu Umfang, Zeitplan (14–28 Werktage) und Einmal-Setup-Rahmen.',
      },
      {
        stepNumber: '3',
        title: 'Schlüsselfertige Übergabe',
        detail: 'Volle Code- & Datenhoheit auf Ihrer Infrastruktur. Optionale Wartung nur bei separatem Wunsch.',
      },
    ],
    guarantees: [
      'Antwort innerhalb von 1 Werktag direkt von Ante Katic (Wien)',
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
    heading: 'Messbare Geschwindigkeit statt Agentur-Versprechen',
    subtitle:
      'Jeder Wert unten entspricht der technisch überprüfbaren Architektur dieser Seite und den realen Betreiberdaten – ohne geschönte Referenz-Claims.',
    beforeAfterTitle: 'Vorher vs. Nachher: Warum bestehender Traffic heute verloren geht',
    beforeLabel: 'Typische Agentur-Seite',
    afterLabel: 'Mit VELTOR Infrastruktur',
    beforeAfterRows: [
      { metric: 'Mobile Ladezeit (LCP)', before: '3,2 – 5,4 s (render-blockiert)', after: '< 1,5 s Mobile (Inline-CSS Shell)' },
      { metric: 'Erstreaktion auf Leads', before: '24 – 48 Std. manuell', after: '< 60 Sek. automatisiert + Routing' },
      { metric: 'Eigentum & Bindung', before: 'Laufendes Agentur-Abo', after: '100 % Code- & Daten-Eigentum' },
      { metric: 'Lead-Ausfallsicherheit', before: 'Nur E-Mail (Fehler = Verlust)', after: 'Queue-First Postgres + API-Guard' },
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
        detail: 'Automatische Bestätigung, Qualifizierung & Routing nach Formular-Submit',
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
    title: 'System-Estimator: Empfohlene Architektur',
    subtitle: 'Wählen Sie drei Parameter per Klick. Das Ergebnis erscheint sofort ohne E-Mail-Zwang.',
    sectorLabel: '1. Branche / Geschäftsmodell',
    sectors: [
      { id: 'medical', label: 'Privatklinik / Ästhetik' },
      { id: 'legal', label: 'Kanzlei / Beratung' },
      { id: 'trades', label: 'Bau / Energie / Technik' },
      { id: 'b2b', label: 'B2B-Dienstleister' },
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
    architectureLabel: 'Empfohlene System-Architektur',
    responseTargetLabel: 'Technische Pipeline-Reaktion',
    deliveryWindowLabel: 'Regel-Lieferzeit Einmal-Setup',
    includedLabel: 'Kern-Komponenten im Setup',
    auditCta: 'Detaillierten Audit für meine Domain anfordern',
    auditCtaNote: 'Übernimmt Ihre Auswahl direkt in Schritt 1 · Investitionsrahmen folgt im Qualifizierungsschritt',
    hydrationReadyLabel: 'Interaktiv',
    getResult: (sectorId, volumeId, responseId) => {
      const isHighVol = volumeId === 'v3' || responseId === 'r3';
      const isMidVol = volumeId === 'v2' || responseId === 'r2';
      const sectorMap: Record<string, string> = {
        medical: 'Privatpraxis-Compliance + Termin-Triage',
        legal: 'Mandats-Vorqualifizierung + Kanzlei-Routing',
        trades: 'PLZ-/Eignungs-Funnel + Angebots-Triage',
        b2b: 'High-Ticket B2B-Funnel + CRM-Routing',
      };
      const sectorModule = sectorMap[sectorId] || sectorMap.b2b;

      if (isHighVol) {
        return {
          architectureName: 'Corporate-Site + isolierter Ad-Funnel + KI-Lead- & Outreach-Pipeline',
          responseTarget: '< 60 Sek. automatisierte Erstbestätigung + Priority-Routing',
          deliveryWindow: '21 - 28 Werktage (Einmal-Setup)',
          modules: [
            'High-Speed Hauptseite (< 1,5 s LCP) + Meta-/Google-Ads-Route (/apply)',
            sectorModule,
            'Fail-Safe Supabase-Queue + Resend (Reply-To & RFC-8058) + Server-Consent-Gate',
          ],
          summaryNote: 'Bei hohem Anfragevolumen oder > 24 h Reaktionszeit verhindert die Queue-First-Pipeline den Verlust bezahlter Leads.',
        };
      }
      if (isMidVol) {
        return {
          architectureName: 'Conversion-Website + Multi-Step-Funnel + KI-Vorqualifizierung',
          responseTarget: '< 60 Sek. automatische Qualifizierung + Kalender-Übergabe',
          deliveryWindow: '14 - 21 Werktage (Einmal-Setup)',
          modules: [
            'High-Speed Corporate-Website (< 1,5 s LCP) + isolierter Kampagnen-Funnel',
            sectorModule,
            'UTM-/Click-ID-Attribution + DACH/UK/IE-Rechtsarchitektur',
          ],
          summaryNote: 'Reduziert manuelle Rückfragen im Postfach und leitet qualifizierte Kontakte strukturiert in Ihren Kalender.',
        };
      }
      return {
        architectureName: 'High-Speed Core-Website + Qualifizierungs-Funnel',
        responseTarget: '< 60 Sek. Eingangsbestätigung + strukturiertes Lead-Briefing',
        deliveryWindow: '14 Werktage (Einmal-Setup)',
        modules: [
          'High-Speed Website (< 1,5 s LCP) mit inlined Critical CSS & WCAG 2.2 AA',
          sectorModule,
          'Serverseitige Lead-Erfassung (/api/lead-capture) + Consent Mode v2',
        ],
        summaryNote: 'Solide technische Grundlage für Suchmaschinen- und Kampagnen-Traffic ohne monatlichen Agentur-Zwang.',
      };
    },
  },
  proofMatrix: {
    heading: 'Für welche B2B- und Dienstleistungsmodelle VELTOR gebaut ist',
    subtitle:
      'Keine generischen Branchen-Floskeln: Jede Umsetzung kombiniert nachprüfbare Ladezeit, branchenspezifische Vorqualifizierung und regionale Rechtslogik.',
    sectors: [
      {
        id: 'medical',
        name: 'Privatkliniken & Wahlärzte',
        scope: 'Diskrete Termin-Triage, Leistungsübersicht und datenschutzkonforme Vorab-Anfrage ohne unzulässige Heilversprechen.',
        mechanism: 'Strukturierter 4-Schritt-Intake + Bestätigung mit Vorbereitungs-Checkliste',
        complianceFocus: 'DSGVO Art. 6/9, ärztliches Werberecht, WCAG 2.2 AA',
      },
      {
        id: 'legal',
        name: 'Kanzleien, Steuerberatung & B2B',
        scope: 'Fall- und Projekt-Screener, der unpassende Kleinstanfragen vor dem Erstgespräch sauber abgrenzt.',
        mechanism: 'Budget- & Scope-Triage + Priority-Routing für qualifizierte Mandate',
        complianceFocus: '§ 5 ECG / § 5 DDG, Kammerangaben, lückenlose Einwilligungs-Trennung',
      },
      {
        id: 'trades',
        name: 'Bau, Energie & Gebäudetechnik',
        scope: 'Eignungs- und Förder-Vorprüfung für Anlagenbau, Photovoltaik, Wärmepumpen und Sanierung.',
        mechanism: 'Klick-Estimator + isolierte Ad-Landingpage (/apply) für Google & Meta Ads',
        complianceFocus: 'Preistransparenz, echte Projekt-Slots ohne Stock-Fakes, Queue-First',
      },
      {
        id: 'b2b',
        name: 'Industrie & B2B-Dienstleister',
        scope: 'Klare technische Positionierung für erklärungsbedürftige Leistungen mit direkter Vertriebs-Übergabe.',
        mechanism: 'Multi-Markt-Struktur (DACH/UK/IE) + automatisierte CRM-/E-Mail-Pipeline',
        complianceFocus: 'DACH, UK (ICO/PECR) & Irland (DPC/ePrivacy) strikt getrennt',
      },
    ],
    fitTitle: 'Wann eine Zusammenarbeit passt',
    fitItems: [
      'Aktiver Bedarf an planbaren Anfragen über Google Ads, Meta Ads, SEO oder B2B-Outreach.',
      'Klarer Auftragswert im mittelständischen Dienstleistungs- oder Projektgeschäft.',
      'Direkter Entscheidungsweg mit Inhaber oder Geschäftsführung.',
    ],
    notFitTitle: 'Wann VELTOR nicht der richtige Partner ist',
    notFitItems: [
      'Gesucht wird eine günstige Baukasten-Visitenkarte ohne Conversion- und Tracking-Anspruch.',
      'Kein definierter Vertriebsprozess für eingehende qualifizierte Anfragen vorhanden.',
      'Erwartet werden garantierte Werbe-Renditen ohne bestehendes Angebot oder Datenbasis.',
    ],
  },
  offerStack: {
    heading: 'System-Architektur & klare Vertrags-Trennung',
    subtitle:
      'Sie kaufen kein unbefristetes Agentur-Abo. Entwicklung (Einmal-Setup) und optionale laufende Betreuung sind vertraglich sauber getrennt.',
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
        summary: 'Integrierte Varianten-Steuerung (?v=A / ?v=B) ohne Layout-Flash sowie kontextabhängige ThankYou-Strecke mit direkter Kalender-Buchung.',
        deliverables: [
          'Deterministischer First-Fold-Estimator mit Deferred Hydration',
          'Source-Aware ThankYou-View nach Traffic-Kanal (Paid, Search, Outreach)',
          'Vorbereitete Event-Struktur für GA4, Clarity & Server-Side CAPI nach Opt-in',
        ],
      },
    ],
    scopeSeparationTitle: 'Klare Scope-Trennung: Einmal-Setup vs. optionale Wartung',
    setupCard: {
      title: 'Individualprojekt (Einmal-Setup)',
      badge: 'Abgegrenzter Projektvertrag',
      description:
        'Vollständige Konzeption, TypeScript-Codebase, KI-Qualifizierungs-Pipeline, Rechts- & Consent-Architektur sowie schlüsselfertiges Deployment auf Ihrer Infrastruktur.',
      points: [
        '100 % Code- und Daten-Eigentum bei Übergabe',
        'Keine Pflichtbindung nach Go-Live',
        'Investitionsrahmen & Scope-Passung werden transparent im Qualifizierungs-Schritt geprüft',
      ],
      cta: 'System-Audit & Budget-Fit prüfen',
    },
    maintenanceCard: {
      title: 'Wartung, Monitoring & A/B-Betrieb',
      badge: 'Optionaler separater Vertrag',
      description:
        'Auf Wunsch separat buchbar nach Projektübergabe: laufendes Uptime-/Webhook-Monitoring, Rechts-/Consent-Updates, Sicherheits-Patches und A/B-Test-Auswertung.',
      points: [
        'Strikte Trennung vom einmaligen Setup-Vertrag',
        'Monatlich oder quartalsweise klar abgrenzbar',
        'Kein verstecktes Abo und keine Abhängigkeit beim Hosting',
      ],
      note: 'Hinweis: Konditionen für den optionalen Wartungsvertrag werden erst nach Klärung des Projekt-Scopes im Erstgespräch besprochen.',
    },
    highTicketNotice:
      'Transparenz-Hinweis: Da jede Infrastruktur auf Branche, Marktanzahl (DACH/UK/IE) und Automations-Tiefe zugeschnitten wird, erfolgt die Budget-Fit-Abstimmung gezielt im nächsten Schritt des Audits.',
  },
  funnel: {
    heading: 'Kostenlosen System-Audit & Erstgespräch anfragen',
    subtitle:
      '4 kurze Klicks für eine konkrete Architektur- und Zeitplan-Einschätzung. Danach direkter Zugang zum 15-Minuten-Kalender.',
    estimatedTimeLabel: 'Dauer: ca. 45 Sek.',
    stepTitles: ['Branche', 'Umfang', 'Budget', 'Zustellung'],
    progressAriaLabel: 'Fortschritt der System-Audit-Anfrage',
    stepLabel: (step, total) => `Schritt ${step} von ${total}`,
    step1Title: 'Schritt 1 von 4: Welchen Bereich möchten Sie primär ausbauen?',
    step1Options: [
      { id: 'medical', label: 'Privatklinik / Ästhetik', hint: 'Termin-Triage & datenschutzsichere Anfrage' },
      { id: 'legal', label: 'Kanzlei / Beratung', hint: 'Mandats-Vorqualifizierung & Erstgesprächs-Filter' },
      { id: 'trades', label: 'Bau / Energie / Technik', hint: 'Eignungs-Funnel & Google-/Meta-Ads-Strecke' },
      { id: 'b2b', label: 'B2B-Dienstleister / Agentur', hint: 'Corporate-Site + KI-Lead- & Outreach-Pipeline' },
    ],
    step2Title: 'Schritt 2 von 4: Auftragswert & gewünschter Start',
    ticketLabel: 'Typischer Kunden- bzw. Projektwert',
    ticketOptions: ['€3.000 - €8.000', '€8.000 - €25.000', '€25.000+'],
    timelineLabel: 'Gewünschter Umsetzungszeitraum',
    timelineOptions: ['Sofort (nächste 14 Tage)', 'In 30 - 60 Tagen', 'Planung nächstes Quartal'],
    step3Title: 'Schritt 3 von 4: Investitionsrahmen & Projekt-Option',
    step3Intro:
      'Einmal-Setup für Website/Landingpage + KI-Lead-Automation ab €4.900 (ohne Pflicht-Abo). Welcher Rahmen passt zu Ihrem Vorhaben?',
    budgetLabel: 'Geplanter Investitionsrahmen (Einmal-Setup)',
    budgetOptions: [
      {
        id: 'core',
        label: '€4.900 - €6.500 (Einmal-Setup Core)',
        scopeHint: 'High-Speed Corporate-Site oder isolierter Ad-Funnel + Fail-Safe Lead-API & Consent-Gate',
      },
      {
        id: 'engine',
        label: '€6.500 - €8.500 (Einmal-Setup Vector Engine)',
        scopeHint: 'Corporate-Site + Ad-Funnel (/apply) + KI-Vorqualifizierung, Attribution & Kalender-Routing',
      },
      {
        id: 'command',
        label: '€8.500 - €10.000+ (Einmal-Setup Command)',
        scopeHint: 'Multi-Markt DACH/UK/IE-Infrastruktur + individuelle KI-Lead- & Outreach-Automation',
      },
      {
        id: 'under',
        label: 'Aktuell unter €4.900',
        scopeHint: 'Wir prüfen ehrlich, ob ein fokussierter Einstieg oder ein späterer Start sinnvoller ist',
      },
    ],
    maintenanceLabel: 'Optionaler separater Wartungsvertrag nach Go-Live?',
    maintenanceOptions: [
      'Nur Einmal-Setup (interne Übergabe)',
      'Einmal-Setup + Interesse an optionalem Wartungsvertrag',
      'Im Erstgespräch klären',
    ],
    step4Title: 'Schritt 4 von 4: Wohin sollen wir Ihre Audit-Einschätzung senden?',
    estimatorSummaryLabel: 'Übernommene Estimator-Konfiguration',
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
    submitMicrocopy: 'Kostenlos & unverbindlich · Rückmeldung innerhalb 1 Werktags · 100 % DSGVO-konform',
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
    referenceLabel: 'Referenz-ID',
    queueLabel: 'Routing-Status',
    slaLabel: 'Ziel-Rückmeldung',
    channelMessages: {
      'cold-paid':
        'Ihre Anfrage aus unserer Kampagne ist priorisiert eingegangen. Sichern Sie sich direkt unten Ihren 15-Minuten-Slot oder warten Sie auf unsere persönliche Rückmeldung innerhalb des angegebenen Zeitfensters.',
      'warm-outreach':
        'Vielen Dank für Ihre Rückmeldung auf unseren direkten Kontakt bzw. Video-Audit. Wählen Sie direkt den passenden 15-Minuten-Termin im Kalender.',
      'high-intent-search':
        'Ihre Anfrage wurde strukturiert erfasst. Wir prüfen vor dem Gespräch Ihre Domain und Ihre aktuelle Anfrage-Strecke.',
      direct:
        'Ihre Anfrage wurde erfolgreich gespeichert. Sie können direkt unten einen kurzen 15-Minuten-Termin reservieren.',
    },
    checklistHeading: 'Kurze Vorbereitung für das 15-Minuten-Gespräch',
    checklistItems: [
      'Aktuelle Domain oder bestehende Kampagnen-Landingpage bereithalten.',
      'Ungefähre monatliche Anfragezahl und primäre Zielmärkte (DACH, UK, Irland) kennen.',
      'Entscheiden, wer eingehende qualifizierte Leads im Team übernimmt.',
    ],
    calendarHeading: 'Direkt 15-Minuten-Erstgespräch reservieren',
    calendarCta: 'Termin auf Cal.com auswählen',
    resetButton: 'Neue Anfrage starten',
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
