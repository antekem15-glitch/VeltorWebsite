import { OPERATOR, type ContentBundle } from './shared';

export const DACH_LEGAL_BLOCKS: Pick<
  ContentBundle['legal'],
  'imprintBlocks' | 'privacyBlocks' | 'accessibilityBlocks'
> = {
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
      lines: ['Zuletzt aktualisiert: Januar 2027. Datenkategorien und Zwecke der Verarbeitung: siehe Datenschutzhinweise (/datenschutz).'],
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
    {
      heading: '11. Geschütztes Kunden-Onboarding-Portal (/onboarding/…) & Datei-Uploads',
      lines: [
        'Zweck & Zugang: Für beauftragte oder konkret angefragte Website-Projekte stellen wir ein nicht öffentlich verlinktes, per signiertem Einladungslink (HMAC-Token) geschütztes Onboarding-Portal bereit, über das unsere B2B-Kunden die für den Website-Aufbau erforderlichen Unternehmens-, Rechts-, Angebots-, Team- und Mediendaten übermitteln.',
        'Verarbeitete Datenkategorien: Pflichtangaben für Impressum/Datenschutz (Firmenwortlaut, Rechtsform, Vertretung, Anschrift, Kontakt, UID/Register, Kammer, Berufshaftpflicht), Projekt- und Tech-Stack-Angaben, Angaben zu Ansprechpartnern/Team-Mitgliedern (Name, Titel, Rolle, Qualifikation, Kurz-Bio), Referenzprojekte, freigegebene Kundenstimmen sowie hochgeladene Dateien (Logos, Fotos, Videos, PDFs inkl. etwaiger Datei-/EXIF-Metadaten) oder optional verlinkte Cloud-Ordner.',
        'Rechtsgrundlage & Drittdaten-Verantwortung: Die Verarbeitung erfolgt zur Durchführung vorvertraglicher Maßnahmen bzw. zur Vertragserfüllung (Art. 6 Abs. 1 lit. b DSGVO). Soweit Kunden personenbezogene Daten oder Bildnisse Dritter (z. B. Mitarbeiterfotos oder Kundenstimmen) hochladen, bleibt der jeweilige Kunde gegenüber diesen Personen für das Vorliegen der erforderlichen Einwilligungen und Datenschutzinformationen (Art. 6 DSGVO / Bildnisschutz) verantwortlich und bestätigt dies vor dem Absenden im Portal.',
        'Speicherung, Sicherheit & kein Tracking: Auf /onboarding/… werden keine Analyse- oder Marketing-Skripte (insbesondere kein Microsoft Clarity) geladen. Strukturierte Angaben werden in unserer zugriffsgeschützten Supabase-Datenbank (Row Level Security) gespeichert; hochgeladene Dateien landen ausschließlich über kurzlebige, serverseitig signierte Upload-URLs in einem nicht-öffentlichen, privaten Supabase Storage Bucket (veltor-onboarding-assets). Nach erfolgreicher Link-Prüfung wird das Zugangs-Token in einem technisch notwendigen HttpOnly-Cookie (veltor_onboarding_session, SameSite=Strict) gehalten und aus der Adresszeile entfernt. Zur Vermeidung von Datenverlust beim Ausfüllen nutzt das Portal technisch notwendigen Browser-Speicher (localStorage: veltor_onboarding_draft_v2_* gemäß § 165 Abs. 3 TKG 2021 / § 25 Abs. 2 TDDDG), der beim Absenden entfernt wird, automatisch nach 14 Tagen abläuft und jederzeit über „Entwurf löschen“ manuell gelöscht werden kann.',
        'Speicherdauer: Hochgeladene Rohdateien (Fotos, Videos, Logos) im privaten Onboarding-Speicher werden nach vollständiger Website-Abnahme bzw. Projektabschluss spätestens nach 90 Tagen (oder bei Projektabbruch unverzüglich nach Abschluss der Rückabwicklung) gelöscht. Strukturierte Projekt- und Vertragsdaten unterliegen den allgemeinen Fristen in Abschnitt 6 (bei Vertragsabschluss gesetzliche Aufbewahrungspflichten nach § 132 BAO / § 212 UGB).',
      ],
    },
  ],
  accessibilityBlocks: [
    {
      heading: 'Konformitätsstatus',
      lines: [
        'Diese Website möchte WCAG 2.2 Level AA erfüllen (EAA / EN 301 549 v3.2.1; BaFG AT, BFSG DE). Ein vollständiger externer Audit liegt noch nicht vor.',
        'Stand: Januar 2027. Umgesetzte Maßnahmen: dynamisches lang-Attribut, Skip-to-Content-Link, Kontrastverhältnisse >= 4,5:1, sichtbarer Tastaturfokus inkl. scroll-margin-top (SC 2.4.11), Klick-Steuerung ohne Drag-Zwang (SC 2.5.7) und beschriftete Formular- & Progressbar-Elemente.',
        'Bekannte Einschränkungen: Untertitel für das Demo-Video fehlen teilweise; eingebettete Drittanbieter-Widgets (Cal.com, Loom) können eigene Einschränkungen haben; vollständige Screenreader-Tests stehen aus. Alternative Kontaktwege: E-Mail und Telefon.',
      ],
    },
    {
      heading: 'Technische Bedienung & Kompatibilität',
      lines: [
        'Alle zentralen Bereiche der Website sind per Tastatur (Tab, Shift+Tab, Enter, Escape) sowie über den Skip-to-Content-Link direkt am Seitenanfang erreichbar. Das Layout ist für gängige Desktop- und Mobilgeräte sowie für Browser-Zoom bis 200 % ohne horizontales Scrollen ausgelegt.',
        'Animationen respektieren die Betriebssystem-Einstellung „Bewegung reduzieren“ (prefers-reduced-motion). Sollten einzelne Formulare oder Terminbuchungen in Ihrer Umgebung schwer zugänglich sein, übernehmen wir die Anfrage jederzeit direkt per E-Mail oder Telefon.',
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
};
