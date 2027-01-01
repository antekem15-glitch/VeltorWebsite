import { OPERATOR, type ContentBundle } from './shared';

export const US_LEGAL_BLOCKS: ContentBundle['legal'] = {
  backToSite: 'Back to VELTOR',
  imprintTitle: 'Legal Notice & Business Information (United States / International)',
  privacyTitle: 'Privacy Policy (EU GDPR as Primary Basis, US B2B, CAN-SPAM & CCPA/CPRA)',
  accessibilityTitle: 'Accessibility Statement (ADA / WCAG 2.2 AA)',
  imprintBlocks: [
    {
      heading: 'Operator & Business Details',
      lines: [
        `Operator / Service Provider: ${OPERATOR.owner} (${OPERATOR.brand}, EU sole trader, Vienna, Austria)`,
        `Business Address: ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn}`,
        `Telephone: ${OPERATOR.phoneDisplay}`,
        `Business & Legal Contact: ${OPERATOR.email}`,
        'Price information: All prices are net and exclude applicable taxes; sales tax may be added where required. Digital services – no shipping costs.',
      ],
    },
    {
      heading: 'Services & Commercial Scope',
      lines: [
        'VELTOR provides custom B2B web infrastructure, high-speed campaign landing pages, and automated lead pre-qualification systems exclusively to businesses and commercial entities (no consumer/B2C offers).',
        'All custom builds are scoped as one-time fixed-fee projects; ongoing maintenance is offered separately under an optional agreement. Governing terms, scope, and jurisdiction are defined in the individual written proposal/statement of work.',
      ],
    },
    {
      heading: 'Regulatory & Copyright Notice',
      lines: [
        'Supervisory/Trade Authority (place of establishment): Magistratisches Bezirksamt des 13. und 14. Bezirkes, Vienna, Austria. Chamber: Vienna Chamber of Commerce (WKO, UBIT). Applicable trade regulation: Austrian Gewerbeordnung (GewO), https://www.ris.bka.gv.at.',
        'Company/VAT registration: Austrian sole trader (Einzelunternehmen), VAT-exempt small business under Austrian § 6(1)(27) UStG; no US entity registration.',
        'Copyright: Website content, design, and code are protected by applicable copyright and intellectual property laws. Reproduction or reuse beyond statutory limits requires prior written consent.',
        'External links: Linked third-party sites are operated by their respective owners; we are not responsible for their content. Report unlawful links to info@veltorweb.com for prompt review/removal.',
        'Last updated: January 2027. Data categories and processing purposes: see the Privacy Policy (/privacy/us).',
      ],
    },
  ],
  privacyBlocks: [
    {
      heading: '1. Data Controller & Scope of This Notice',
      lines: [
        'This privacy notice explains how we collect, use, store, and protect personal data when you visit this website, submit a website audit inquiry, book a 15-minute call via Cal.com, receive direct B2B outreach from us, or manage cookie preferences. It is provided under Articles 12, 13 and 14 of the EU GDPR (primary legal basis, as VELTOR is established in Vienna, Austria) and applicable U.S. federal and state commercial rules.',
        `Data Controller: ${OPERATOR.owner} (${OPERATOR.brand}), ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn}. There are no joint controllers for this website.`,
        `Telephone: ${OPERATOR.phoneDisplay} · E-Mail: ${OPERATOR.email} (Privacy & Business Contact)`,
        'VELTOR is headquartered in Vienna, Austria, so processing is primarily subject to the EU General Data Protection Regulation (EU GDPR), alongside applicable U.S. federal and state commercial rules (including the CAN-SPAM Act).',
      ],
    },
    {
      heading: '2. Categories & Sources of Personal Data',
      lines: [
        'Data categories we process:',
        'Inquiry & Business Contact Data (collected directly from you): Full name, company name, work email, optional phone number, optional website URL, sector, typical project value, timeline, package/budget fit, and estimator selections.',
        'Scheduling Data (if you book via Cal.com): Name, email, selected slot, time zone, optional phone number, and meeting notes.',
        'Contract & Billing Data (if engaged): Company name, billing address, tax/VAT details, and payment records.',
        'B2B Outreach Data (from public business sources): Where we contact U.S. businesses directly about relevant B2B services, we obtain business contact details (company name, website, public role/name, and work email) from your company’s public website or business directories.',
        'Technical Security, Attribution & Consent Data: Hashed IP address (used for rate limiting), timestamps, browser/device metadata, the signed server-side HttpOnly consent cookie (__Host-veltor_consent_v2), and strictly necessary browser storage (veltor_consent_v2, selected region veltor_jurisdiction_v1, form progress veltor_funnel_draft_v1 only after input, and confirmation state veltor_last_submission_v1). Optional UTM/click-ID parameters are captured only after matching opt-in consent.',
        'No Sensitive or Children’s Data: We do not knowingly collect sensitive personal information, protected health information (PHI), or personal information from children under 13.',
        'Data Sources (Art. 14(2)(f) GDPR): We receive data directly from you (forms, emails, booking) and, for B2B outreach, from publicly available sources such as your company website, linked contact/imprint pages, and public business directories. Where data is not collected directly from you, we provide this notice at the latest with our first communication (Art. 14(3)(b) GDPR).',
      ],
    },
    {
      heading: '3. Purposes, How We Use Data & CAN-SPAM Compliance',
      lines: [
        'Reviewing Inquiries & Proposals: Mandatory fields in the audit form are used to review your website, assess project fit, and prepare a fixed-price B2B proposal.',
        'Direct B2B Email Outreach (CAN-SPAM Act): Commercial outreach emails include accurate sender identification, non-deceptive subject lines, our valid physical postal address in Vienna, Austria, and a working opt-out mechanism. Opt-out requests are honored promptly and well within the 10-business-day CAN-SPAM window by placing the address on our global suppression list.',
        'Cookies & Optional Analytics: Optional analytics and conversion scripts (such as Microsoft Clarity) remain blocked by default until you opt in via the cookie banner, verified server-side via the signed HttpOnly cookie __Host-veltor_consent_v2.',
        'Legal Bases (EU GDPR): Art. 6(1)(b) for pre-contractual inquiries, Art. 6(1)(a) for optional follow-up emails and analytics, Art. 6(1)(c) for tax/accounting and suppression-list obligations, and Art. 6(1)(f) for website security and strictly relevant B2B outreach.',
        'Suppression List: Opt-out email addresses (or their hash), domain and timestamp are retained on an internal suppression list solely to prevent re-contact and to evidence compliance (Art. 6(1)(c) and (f) EU GDPR).',
        'No Sale or Sharing for Third-Party Marketing: We never sell your personal information, rent it, or share it with third parties for their own cross-context behavioral advertising or marketing purposes.',
      ],
    },
    {
      heading: '4. Service Providers, Security & Retention',
      lines: [
        'Service Providers (we only disclose data to infrastructure vendors operating on our behalf or where required by law, such as court order or fraud prevention):',
        '• Vercel Inc. (USA — hosting & serverless API routes).',
        '• Supabase Inc. / Upstash Inc. (EU/USA — optional encrypted lead database & rate-limiting queues).',
        '• Cal.com Inc. (USA — optional 15-minute call scheduling, loaded only after an explicit click) and Loom Inc. (USA — optional video walkthrough embeds, loaded only after an explicit click).',
        '• Resend Inc. (USA/EU — transactional email).',
        '• Microsoft Corporation (Microsoft Clarity — USA, EU-US DPF / SCCs, only after explicit opt-in).',
        '• Telegram FZ-LLC (internal real-time operator alerts): Only internal reference IDs without personal data (e.g. "New inquiry #1042") are transmitted; no name, email address, phone number, IP address or message content. No AVV or SCCs with Telegram are claimed; any personal data remains in our own systems.',
        'Security Measures: Data is transmitted over encrypted HTTPS/TLS connections. Access to backend systems is protected by authentication and two-factor authentication, and rate-limit IP addresses are hashed.',
        'Retention: Security/rate-limit logs are kept for 10 minutes up to 30 days; consent cookies up to 180 days; inquiry records without a contract for a maximum of 12 months after communication ends; unused B2B outreach contacts without reply or engagement are deleted within 6 months of first contact; contract and accounting records for 7 years under Austrian law (§ 132 BAO / § 212 UGB). Suppression-list entries (email or hash, domain, timestamp) are retained solely to prevent re-contact and to meet statutory evidence obligations (Art. 6(1)(c) and (f) GDPR; Art. 21(3) GDPR). Retention lasts no longer than the suppression interest or the statutory evidence periods; the entry is then deleted.',
      ],
    },
    {
      heading: '5. Your Rights, External Links & Supervisory Authority',
      lines: [
        `Your Rights (EU GDPR and U.S. law): You may request access to, correction of, or deletion of your personal information, or opt out of B2B outreach at any time by emailing ${OPERATOR.email} or replying "no" / "opt out" to any email.`,
        'California Residents (CCPA/CPRA): We have assessed that we do not meet the CCPA/CPRA statutory thresholds and we do not sell or share personal information for cross-context behavioral advertising. Requests to know, delete or correct personal information can still be sent to the contact above, and we will not discriminate against you for making a request.',
        'Links to Other Websites: This privacy notice applies only to this website. If you follow a link to an external website or service (such as Cal.com), please review that service’s own privacy notice.',
        'Lead Supervisory Authority (Austria / EU): Österreichische Datenschutzbehörde (DSB), Barichgasse 40–42, 1030 Vienna, Austria, Tel. +43 1 52 152-0, dsb@dsb.gv.at (https://www.dsb.gv.at).',
        'US Authorities: Federal Trade Commission (FTC) for CAN-SPAM matters; where CCPA/CPRA applies, the California Privacy Protection Agency (CPPA) and the California Attorney General.',
        'Updates: This notice is reviewed annually. Last updated: January 2027.',
      ],
    },
    {
      heading: '6. Your Right to Object to Direct Marketing (Art. 21(4) GDPR)',
      emphasis: 'objection',
      lines: [
        'You have the right to object at any time to the processing of your personal data for direct marketing purposes; this also applies to profiling insofar as it is connected with such direct marketing (Art. 21(2) and (4) GDPR).',
        `On objection, your data will no longer be processed for these purposes (Art. 21(3) GDPR). A short email to ${OPERATOR.email} or replying "NO" / "OPT OUT" to any of our messages is sufficient.`,
      ],
    },
    {
      heading: '7. Automated Reading of Publicly Accessible Company Websites (LLM-Assisted Review)',
      lines: [
        'Purpose: In the course of B2B acquisition we automatically read and review publicly accessible company websites, with LLM assistance, for market and relevance indicators (e.g. target market US/IE/AT/DE, legal form, publicly visible form and conversion characteristics) and to prepare factual B2B outreach drafts.',
        'Data processed: publicly accessible website text, imprint and contact pages, footer information, and—where used to assist with drafting replies—business details from the relevant B2B correspondence. No sensitive personal information or special-category data (Art. 9 GDPR) is processed, and no automated decision-making or profiling producing legal or similarly significant effects within the meaning of Art. 22 GDPR takes place.',
        'Recipients / processors (Art. 28 GDPR): Groq, Inc. (USA) for GroqCloud Services under the GroqCloud Services Data Processing Addendum (effective October 15, 2025) and Google Cloud EMEA Limited / Google LLC (USA) for the Gemini API under the paid Google Cloud tier governed by the Google Cloud Data Processing Addendum (CDPA, last modified December 15, 2026), depending on the selected model. Both service providers process customer data solely on our documented instructions to provide their cloud services and do not sell or share personal information.',
        'International transfers (USA) & copies of safeguards (Art. 13/14(1)(f), Art. 45, 46 GDPR): For Google LLC the EU-US Data Privacy Framework applies as an Alternative Transfer Solution (Art. 45 GDPR; details at https://cloud.google.com/terms/alternative-transfer-solution), with the EU Standard Contractual Clauses (https://cloud.google.com/terms/sccs/eu-c2p) as fallback. For Groq, Inc. the EU Standard Contractual Clauses under Commission Implementing Decision (EU) 2021/914 apply (Art. 46(2)(c) GDPR, Module 2 Controller-to-Processor and Module 3) together with a Transfer Impact Assessment; no DPF certification is claimed for Groq. Information on transfer safeguards and copies of the applicable SCCs are available on request via info@veltorweb.com. Current subprocessor lists: https://trust.groq.com/subprocessors (Groq) and https://cloud.google.com/terms/subprocessors (Google Cloud).',
        'Retention & deletion at cloud processors: Processing occurs solely for the duration of the request or active service agreement; upon deletion instruction or termination, data is deleted under the applicable DPA as soon as reasonably practicable and within a maximum of 180 days (following up to a 30-day recovery window under the Google CDPA; isolated backups and legal retention requirements excluded).',
        'Legal basis: Art. 6(1)(f) GDPR (legitimate interest in relevant B2B communication). You may object at any time under Art. 21 GDPR (see section 6).',
      ],
    },
    {
      heading: '8. Private Client Onboarding Portal (/onboarding/...) & Media Uploads',
      lines: [
        'Purpose & Access: For engaged or active B2B website projects we provide an unlinked client onboarding portal protected by a signed invite token (HMAC) so clients can submit business details, compliance disclosures, offer briefs, team profiles, and media files.',
        'Data Categories Processed: Business and contact details (company name, entity type, representatives, address, contact info, licensing/registration details), tech stack and hosting details, team/contact profiles (name, title, role, credentials, short bio), reference projects, approved testimonials, and uploaded files (logos, photos, videos, PDFs including embedded file/EXIF metadata) or optional external cloud links.',
        'Legal Basis & Third-Party Media Responsibility: Processing is carried out for pre-contractual steps and contract performance (Art. 6(1)(b) EU GDPR). Where a client uploads personal information or images of third parties (such as staff portraits or client testimonials), the client remains responsible for holding all necessary rights and written consents from those individuals and confirms this explicitly before submission.',
        'Storage, Security & Zero Tracking: No analytics or marketing scripts (including Microsoft Clarity) are loaded on /onboarding/.... Structured submissions are stored in our access-restricted Supabase Postgres database (Row Level Security); uploaded files are transferred via short-lived server-signed upload URLs into a private, non-public Supabase Storage bucket (veltor-onboarding-assets). To prevent data loss while filling out the form, the portal uses strictly necessary browser storage (sessionStorage: veltor_onboarding_draft_v2_*), cleared automatically upon submission or closing the tab.',
        'Retention: Uploaded raw media files (photos, videos, logos) in the private onboarding storage bucket are deleted within 90 days after final website handover/project completion (or promptly if a project does not proceed). Structured project and contract records remain subject to the general retention periods in section 4 (7 years for statutory accounting records under Austrian law).',
      ],
    },
  ],
  accessibilityBlocks: [
    {
      heading: 'Conformance Status',
      lines: [
        'This website aims to meet WCAG 2.2 Level AA accessibility standards and ADA accessibility best practices for web content. A full external audit has not yet been completed.',
        'Last updated: January 2027.',
        'Implemented measures include dynamic lang attributes, a skip-to-content link, >= 4.5:1 contrast, visible keyboard focus, click alternatives without drag requirements, and labeled form controls.',
        'Known limitations: captions for the demo video are pending; third-party embeds (Cal.com, Loom) may have their own accessibility limitations; full screen-reader testing is pending. Alternative contact routes: email and telephone.',
      ],
    },
    {
      heading: 'Feedback',
      lines: [
        `Report accessibility barriers to ${OPERATOR.email} or call ${OPERATOR.phoneDisplay}. We aim to acknowledge within 2 business days and to answer within 10 business days.`,
        'Feedback privacy: your message (name, email address, content) is processed solely to handle your accessibility report under Art. 6(1)(f) GDPR and deleted 6 months after completion unless a statutory retention obligation applies.',
      ],
    },
  ],
};

export const US_CONTENT: ContentBundle = {
  metaTitle: 'VELTOR | Fast B2B Websites & Inquiry Filtering (US)',
  metaDescription:
    'Fast mobile B2B websites (under 1.5 s), Google & Meta Ads landing pages, and automated inquiry filtering in under 60 sec from $4,900.',
  skipToContent: 'Skip to main content',
  nav: {
    sectors: 'Sectors',
    solutions: 'Packages & Pricing',
    process: 'How It Works',
    proof: 'Proof',
    proofMobile: 'Proof',
    sectorsMobile: 'Sectors',
    solutionsMobile: 'Packages',
    auditCta: 'Get Free Website Audit',
    auditCtaShort: 'Free Audit',
    campaignTopBarCta: 'Start Audit',
    mobileStickyCta: 'Get Free Website Audit',
    mobileStickySub: '45 sec · One-time build from $4,900',
  },
  heroEyebrow: 'United States · Fixed Build from $4,900 · No Monthly Retainer',
  heroProofStrip: [
    { value: '< 1.5 s', label: 'Mobile Load Speed' },
    { value: '< 60 sec', label: 'First Reply & Filter' },
    { value: '100%', label: 'Ownership on Handover' },
  ],
  riskReversal: {
    heading: 'What happens after you submit',
    steps: [
      {
        stepNumber: '1',
        title: 'We review your current site before the call',
        detail: 'We check your mobile speed, contact form drop-off points, and consent/tracking setup ahead of time.',
      },
      {
        stepNumber: '2',
        title: 'You get a written scope and fixed price',
        detail: 'Clear recommendation covering the right package (Core, Vector Engine, or Command), build window (14 to 28 business days), and exact one-time fee.',
      },
      {
        stepNumber: '3',
        title: 'Turnkey handover on your own hosting',
        detail: 'You own 100% of the website code and lead data from day one. Ongoing maintenance is optional and always a separate agreement.',
      },
    ],
    guarantees: [
      'Direct reply within 1 business day from Ante Katic',
      'Fixed one-time build with zero mandatory monthly retainer',
      'Privacy-conscious handling with zero third-party data resale',
    ],
  },
  founderSlot: {
    caption: 'Ante Katic · Founder & Lead Infrastructure Architect',
    subtitle: 'Vienna, Austria · EU-based operator serving US B2B firms',
    directCallLabel: '15-Min Call (Cal.com)',
  },
  credibilityBridge: {
    heading: 'What this live site proves before you spend a dollar',
    subtitle:
      'Every benchmark below is verifiable on this live build today. We publish zero invented client numbers or unverified case studies.',
    beforeAfterTitle: 'Where good inquiries leak on most agency websites',
    beforeLabel: 'Typical Agency Site',
    afterLabel: 'With VELTOR',
    beforeAfterRows: [
      { metric: 'Mobile Load Speed', before: '3 to 5 seconds on mobile (buyers bounce)', after: 'Under 1.5 s on mobile' },
      { metric: 'First Reply to Inquiries', before: '24 to 48 hours sitting in an inbox', after: 'Under 60 sec automated screening & alert' },
      { metric: 'Ownership & Retainers', before: 'Ongoing monthly agency retainer', after: 'Pay once · 100% code & data ownership' },
      { metric: 'Form Reliability', before: 'Basic email form (silent lost leads)', after: 'Database-first backup so no lead drops' },
    ],
    specs: [
      {
        label: 'Mobile Speed Target',
        value: '< 1.5 s',
        detail: 'Built to load immediately on mobile so paid search and ad clicks do not bounce.',
      },
      {
        label: 'Inquiry Response',
        value: '< 60 sec',
        detail: 'Instant confirmation, structured scope summary, and priority alert to the right person.',
      },
      {
        label: 'Zero Dropped Leads',
        value: 'Saved First',
        detail: 'Every inquiry is stored safely in your database before email or CRM forwarding runs.',
      },
      {
        label: 'Consent Controls',
        value: 'Opt-In Ready',
        detail: 'Optional tracking stays blocked until explicit opt-in, verified server-side via a signed HttpOnly cookie.',
      },
    ],
    registryBlockTitle: 'Verified Operator Disclosure (US / International)',
    registryRows: [
      { label: 'Legal Operator', value: `${OPERATOR.brand} | ${OPERATOR.owner} (EU Sole Trader, Austria)` },
      { label: 'Business Address', value: `${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn}` },
      { label: 'Chamber Membership', value: OPERATOR.chamberEn },
      { label: 'Contact & Service Scope', value: `${OPERATOR.email} | B2B services for US firms (remote delivery)` },
    ],
  },
  estimator: {
    title: 'Package Matcher: See What Fits Your Firm',
    subtitle: 'Pick three options below for an instant package, price band, and timeline estimate. No email required.',
    sectorLabel: '1. Your sector',
    sectors: [
      { id: 'medical', label: 'Private Clinic / Med Spa' },
      { id: 'legal', label: 'Law / Accounting Firm' },
      { id: 'trades', label: 'Construction / HVAC / Solar' },
      { id: 'b2b', label: 'Industry / IT / B2B' },
    ],
    volumeLabel: '2. Monthly inquiries today',
    volumes: [
      { id: 'v1', label: '10 - 30 / month' },
      { id: 'v2', label: '30 - 80 / month' },
      { id: 'v3', label: '80+ / month' },
    ],
    responseLabel: '3. How fast you reply today',
    responses: [
      { id: 'r1', label: '< 2 hours' },
      { id: 'r2', label: '2 - 24 hours' },
      { id: 'r3', label: '> 24 hours' },
    ],
    resultHeading: 'Instant recommendation (no email required)',
    deltaLabel: 'Reply Speed Upgrade',
    tierLabelHeading: 'Recommended Package',
    architectureLabel: 'What We Build',
    responseTargetLabel: 'Automated First Reply',
    deliveryWindowLabel: 'One-Time Build Window',
    includedLabel: 'Included',
    auditCta: 'Start Free Audit With This Match',
    auditCtaNote: 'Carries your sector & package straight into the audit · Free & zero obligation',
    hydrationReadyLabel: 'Instant',
    getResult: (sectorId, volumeId, responseId) => {
      const isHighVol = volumeId === 'v3' || responseId === 'r3';
      const isMidVol = volumeId === 'v2' || responseId === 'r2';
      const sectorMap: Record<string, string> = {
        medical: 'Private clinic consultation triage & structured intake',
        legal: 'Matter screening funnel & partner routing',
        trades: 'ZIP code & project-fit estimator + ads route (/apply)',
        b2b: 'Technical discovery brief & CRM routing',
      };
      const sectorModule = sectorMap[sectorId] || sectorMap.b2b;

      if (isHighVol) {
        return {
          tierId: 'command',
          tierLabel: 'VELTOR Command ($7,800 - $9,000+ one-time build)',
          architectureName: 'Corporate Site + Isolated Ad Funnel + Multi-Market & AI Pipeline',
          responseTarget: '< 60 sec automated acknowledgement + priority closer alert',
          deliveryWindow: '21 - 28 business days (one-time build)',
          modules: [
            'High-speed main site (< 1.5 s LCP) + isolated Meta / Google Ads route (/apply)',
            sectorModule,
            'Supabase Queue-First + Resend (Reply-To & RFC-8058) + Server Consent Gate',
          ],
          summaryNote: 'At higher lead volume or > 24 h inbox lag, queue-first capture stops paid inquiries from going cold.',
        };
      }
      if (isMidVol) {
        return {
          tierId: 'engine',
          tierLabel: 'VELTOR Vector Engine ($6,000 - $7,800 one-time build)',
          architectureName: 'Conversion Website + 4-Step Funnel + AI Pre-Qualification',
          responseTarget: '< 60 sec automated triage + direct Cal.com handoff',
          deliveryWindow: '14 - 21 business days (one-time build)',
          modules: [
            'High-speed corporate site (< 1.5 s LCP) + isolated campaign route (/apply)',
            sectorModule,
            'UTM / Click-ID attribution + consent & privacy architecture',
          ],
          summaryNote: 'Removes manual inbox delays and routes qualified prospects directly into scheduled calls.',
        };
      }
      return {
        tierId: 'core',
        tierLabel: 'VELTOR Core ($4,900 - $6,000 one-time build)',
        architectureName: 'High-Speed Core Website or Isolated Campaign Landing Page',
        responseTarget: '< 60 sec confirmation + structured lead brief',
        deliveryWindow: '14 business days (one-time build)',
        modules: [
          'High-speed website (< 1.5 s LCP) with inlined Critical CSS & WCAG 2.2 AA',
          sectorModule,
          'Serverless lead API (/api/lead-capture) + consent controls',
        ],
        summaryNote: 'Clean technical foundation for organic search and paid campaigns with zero mandatory retainer.',
      };
    },
  },
  proofMatrix: {
    heading: 'Four specialist sector builds with clear package boundaries',
    subtitle:
      'Each build combines sub-1.5 s page load times with sector-specific lead qualification and a compliance-ready technical setup.',
    mechanismLabel: 'Funnel & Automation',
    timingLabel: 'Pipeline & Delivery',
    complianceLabel: 'Compliance & Technical Scope',
    tierLabel: 'Available from',
    sectors: [
      {
        id: 'medical',
        name: 'Private Clinics & Med Spas',
        regionBadge: 'United States',
        outcome:
          'Patients confirm treatment suitability and preferred timing privately before calling, freeing front-desk staff from unqualified phone inquiries.',
        mechanism:
          '4-step consultation triage + automated preparation checklist + Queue-First lead persistence',
        operationalTiming: 'Confirmation & checklist < 60 sec · Build window 14 - 21 business days',
        complianceFocus: 'HIPAA-aware intake flows (no PHI in ad tracking), WCAG 2.2 AA, CAN-SPAM for follow-ups',
        tierId: 'engine',
        tierBadge: 'VELTOR Vector Engine (from $6,000)',
        ctaLabel: 'Audit my clinic intake flow',
      },
      {
        id: 'legal',
        name: 'Law & Accounting Firms',
        regionBadge: 'United States',
        outcome:
          'Matter type, urgency, and budget fit are screened up front so partners only spend time on viable matters.',
        mechanism:
          'Matter & budget-fit triage + priority routing to senior advisors + separate opt-in logging',
        operationalTiming: 'Pre-qualification & partner alert < 60 sec · Build window 14 - 21 business days',
        complianceFocus: 'Clear service disclosures, WCAG 2.2 AA, CAN-SPAM for outreach, consent-gated tracking',
        tierId: 'engine',
        tierBadge: 'VELTOR Vector Engine (from $6,000)',
        ctaLabel: 'Audit my matter triage flow',
      },
      {
        id: 'trades',
        name: 'Construction, HVAC & Solar',
        regionBadge: 'United States',
        outcome:
          'ZIP code, property type, and project scope for HVAC, solar, or construction jobs are checked before any site visit is booked.',
        mechanism:
          'Click-first ZIP & project estimator + isolated Google / Meta Ads route (/apply) + Queue-First (zero dropped leads on CRM timeout)',
        operationalTiming: 'Confirmation & routing < 60 sec · Build window 14 - 21 business days',
        complianceFocus: 'Clear pricing/scope disclosures, WCAG 2.2 AA, consent-gated tracking',
        tierId: 'engine',
        tierBadge: 'VELTOR Vector Engine (from $6,000)',
        ctaLabel: 'Audit my installer funnel',
      },
      {
        id: 'b2b',
        name: 'Industry, IT & Technical B2B Providers',
        regionBadge: 'US · AT/DE · IE',
        outcome:
          'Technical buyers arrive at the first discovery call with a documented scope and budget range across your active markets.',
        mechanism:
          'Switchable multi-market architecture (US/AT-DE/IE) + Queue-First CRM & Resend pipeline + UTM / Click-ID attribution',
        operationalTiming: 'Automated routing < 60 sec · Build window 21 - 28 business days',
        complianceFocus: 'Strict separation of US, AT/DE, and IE consent/privacy rules per market version',
        tierId: 'command',
        tierBadge: 'VELTOR Command (from $7,800)',
        ctaLabel: 'Audit my B2B lead pipeline',
      },
    ],
    fitTitle: 'When VELTOR is a strong fit',
    fitItems: [
      'Active search, paid (Google / Meta), or B2B outreach traffic that needs reliable conversion.',
      'High-value services or projects where each lost inquiry carries clear commercial cost.',
      'Direct decision-making with founders, managing partners, or commercial directors.',
    ],
    notFitTitle: 'When VELTOR is not the right fit',
    notFitItems: [
      'Looking for a low-cost template brochure site without conversion or automation requirements.',
      'No internal capacity to follow up with qualified sales calls.',
      'Expecting guaranteed ad ROAS without an established offer or baseline traffic.',
    ],
  },
  offerStack: {
    heading: 'Three fixed-price packages. Pay once, own everything.',
    subtitle:
      'Every package lists its exact deliverables and price range up front. Your one-time website build and optional ongoing maintenance stay separate agreements.',
    tiersHeading: 'One-Time Build Packages (100% ownership, zero mandatory retainer)',
    tiersSubtitle:
      'Delivered turnkey on your own hosting. Pick a package below to carry it directly into your free website audit. All prices are net and exclude applicable taxes; sales tax may be added where required. Digital services – no shipping costs.',
    tiers: [
      {
        id: 'core',
        name: 'VELTOR Core',
        priceRange: '$4,900 - $6,000',
        deliveryWindow: '14 business days',
        bestFor: 'Firms needing one fast corporate website or one dedicated paid ads landing page in one market.',
        deliverables: [
          'Fast mobile website (under 1.5 s) or dedicated Google/Meta Ads landing page',
          'Reliable inquiry form backed by database storage so zero leads drop',
          'Consent-gated tracking setup and required legal pages',
          'Accessible design (WCAG 2.2 AA) and 100% code ownership on handover',
        ],
        ctaLabel: 'Check Core Fit in Free Audit',
      },
      {
        id: 'engine',
        name: 'VELTOR Vector Engine',
        priceRange: '$6,000 - $7,800',
        deliveryWindow: '14 - 21 business days',
        badge: 'Most Popular',
        recommended: true,
        bestFor: 'Clinics, law firms, and contractors that want low-fit inquiries filtered before calls.',
        deliverables: [
          'Everything in Core: main website plus dedicated Google & Meta Ads page',
          '4-step inquiry filter or instant ZIP/project calculator with < 60s automated reply',
          'Direct Cal.com booking for qualified buyers plus Google/Meta campaign tracking',
          'Tailored confirmation page with call prep checklist and A/B test readiness',
        ],
        ctaLabel: 'Check Vector Engine in Free Audit',
      },
      {
        id: 'command',
        name: 'VELTOR Command',
        priceRange: '$7,800 - $9,000+',
        deliveryWindow: '21 - 28 business days',
        bestFor: 'B2B firms selling across the US, Austria/Germany (AT/DE), and Ireland that need multi-market compliance and CRM routing.',
        deliverables: [
          'Everything in Vector Engine plus switchable US, AT/DE, and IE market versions',
          'Separate currency ($/€), language, consent rules, and legal pages per region',
          'Direct CRM and automated email routing with one-click opt-out handling',
          'Custom video audit pages (/audit/company) for high-ticket B2B outreach',
        ],
        ctaLabel: 'Check Command Fit in Free Audit',
      },
    ],
    architecturePillars: [
      {
        title: '1. Fast Mobile Site & Dedicated Paid Ads Page',
        summary: 'Your main site handles search and direct visitors cleanly, while Google and Meta Ads land on a distraction-free page built for one job: turning clicks into inquiries.',
        deliverables: [
          'Loads in under 1.5 seconds on mobile connections',
          'Dedicated campaign page without header links that leak paid clicks',
          'Clean technical SEO and structured business data for search and AI discovery',
        ],
      },
      {
        title: '2. Automated Inquiry Screening & Zero Dropped Leads',
        summary: 'Instead of a blank message box, buyers answer 3–4 quick clicks on scope, ZIP code, and timing. Every submission is saved safely before hitting your inbox or CRM.',
        deliverables: [
          'Automated acknowledgement and internal priority alert in under 60 seconds',
          'Database-first lead capture so CRM hiccups never lose a paid inquiry',
          'Full campaign source tracking (Google Ads, Meta Ads, organic, direct outreach)',
        ],
      },
      {
        title: '3. Built-In Compliance & Direct Calendar Booking',
        summary: 'Qualified buyers book a 15-minute call right on the confirmation screen while your tracking stays consent-gated and your outreach stays CAN-SPAM compliant.',
        deliverables: [
          'Tracking scripts stay blocked until explicit visitor opt-in',
          'Built-in A/B headline testing without page flicker',
          'Direct calendar handoff with a short call-prep checklist',
        ],
      },
    ],
    scopeSeparationTitle: 'One-time build vs. optional ongoing care',
    setupCard: {
      title: 'One-Time Website & Funnel Build',
      badge: 'Fixed-price project',
      description:
        'Full design, clean custom code, automated inquiry screening, consent setup, and launch on your own hosting.',
      points: [
        '100% code and lead data ownership on handover',
        'Zero mandatory monthly retainer after launch',
        'Fixed price range from $4,900 to $9,000+ based on package',
      ],
      cta: 'Get My Free Website Audit',
    },
    maintenanceCard: {
      title: 'Optional Care, Monitoring & Testing',
      badge: 'Separate optional plan',
      description:
        'Available after launch if you want us to handle uptime checks, legal/consent updates, security patches, and ongoing A/B tests.',
      points: [
        'Always a separate agreement from your one-time build',
        'Clear monthly or quarterly terms you can pause anytime',
        'Your website runs independently even without a care plan',
      ],
      note: 'Optional care details are shared only after we confirm your project scope on the call.',
    },
    highTicketNotice:
      'Legal note: VELTOR builds the technical infrastructure, consent gating, and structured disclosure templates for US, AT/DE, and IE markets. This is not formal legal advice.',
  },
  funnel: {
    heading: 'Get Your Free Website & Inquiry Audit',
    subtitle:
      '4 quick clicks so we can review your site before we speak. You can book a 15-minute call right after submitting.',
    estimatedTimeLabel: 'Takes ~45 sec',
    stepTitles: ['Sector', 'Scope', 'Package', 'Delivery'],
    progressAriaLabel: 'Website audit request progress',
    stepLabel: (step, total) => `Step ${step} of ${total}`,
    step1Title: 'Step 1 of 4: Which sector best describes your business?',
    step1Options: [
      { id: 'medical', label: 'Private Clinic / Med Spa', hint: 'Consultation screening & private patient intake' },
      { id: 'legal', label: 'Law / Accounting Firm', hint: 'Matter screening & partner routing' },
      { id: 'trades', label: 'Construction / HVAC / Solar', hint: 'ZIP code & project filter + paid ads landing page' },
      { id: 'b2b', label: 'Industry / IT / B2B Provider', hint: 'Fast corporate site + CRM routing' },
    ],
    step2Title: 'Step 2 of 4: Typical job value & target timeline',
    ticketLabel: 'Average client or project value',
    ticketOptions: ['$3,000 - $8,000', '$8,000 - $25,000', '$25,000+'],
    timelineLabel: 'When do you want to launch?',
    timelineOptions: ['Immediately (next 14 days)', 'Within 30 - 60 days', 'Next quarter'],
    step3Title: 'Step 3 of 4: Which package fits your project?',
    step3Intro:
      'One-time fixed builds start at $4,900 with zero mandatory retainer. Pick the closest match below.',
    budgetLabel: 'Planned one-time build budget',
    budgetOptions: [
      {
        id: 'core',
        label: '$4,900 - $6,000 (VELTOR Core)',
        scopeHint: 'Fast corporate website or dedicated ads landing page with reliable lead capture',
      },
      {
        id: 'engine',
        label: '$6,000 - $7,800 (VELTOR Vector Engine)',
        scopeHint: 'Main site + ads landing page + 4-step inquiry filter, <60s reply & direct booking',
      },
      {
        id: 'command',
        label: '$7,800 - $9,000+ (VELTOR Command)',
        scopeHint: 'Multi-market US/AT-DE/IE site + custom CRM & outreach video audit routes',
      },
      {
        id: 'under',
        label: 'Currently under $4,900',
        scopeHint: 'We will tell you honestly if a smaller scope or later start makes better sense',
      },
    ],
    maintenanceLabel: 'Interested in optional ongoing care after launch?',
    maintenanceOptions: [
      'One-time build only (handover to our team)',
      'One-time build + interested in optional care plan',
      'Decide on the call',
    ],
    step4Title: 'Step 4 of 4: Where should Ante Katic send your audit?',
    estimatorSummaryLabel: 'Selected match',
    nameLabel: 'Full Name *',
    namePlaceholder: 'Alex Morgan',
    companyLabel: 'Company Name *',
    companyPlaceholder: 'Morgan Engineering LLC',
    companyInferredHint: 'Suggested from your work email (editable anytime).',
    domainLabel: 'Website URL to review (optional)',
    phoneLabel: 'Business Phone (optional)',
    phoneToggleLabel: '+ Optional: Add a phone number for urgent timelines',
    phonePlaceholder: '+1 415 ...',
    phoneHelper: 'Optional: Add only if you prefer a quick callback.',
    emailLabel: 'Work Email Address *',
    emailPlaceholder: 'name@company.com',
    emailTypoSuggestion: (suggested) => `Did you mean ${suggested}?`,
    submitMicrocopy: 'Free & zero obligation · Reply within 1 business day from Ante Katic',
    fieldErrorMessages: {
      fullName: 'Please enter your full name (e.g. Alex Morgan).',
      company: 'Please enter your company name.',
      phone: 'Please check the phone format or leave this optional field blank.',
      workEmail: 'Please enter a valid work email (e.g. name@company.com).',
      workEmailDomainInvalid:
        'This email domain has no valid mail server (MX record). Please check for typos.',
      workEmailDisposable:
        'Please use a permanent business email address rather than a disposable or placeholder address.',
      workEmailNotFound:
        'This email address does not appear to exist. Please check your spelling.',
      privacyAccepted: 'Please confirm you have read the Privacy Policy.',
    },
    privacyTextBeforeLink: 'I have read and understood the ',
    privacyLinkText: 'Privacy Policy',
    privacyTextAfterLink:
      '. My details are processed to handle this pre-contractual inquiry.',
    marketingOptInText:
      'Optional: Send me follow-up audit notes and technical updates by email (one-click unsubscribe). You can withdraw consent at any time.',
    backButton: 'Back',
    nextButton: 'Continue',
    submitButton: 'Get My Free Website Audit',
    submittingButton: 'Submitting securely...',
    validationSummary: 'Please review the highlighted required fields.',
    statusChecking: 'Preparing final step...',
    fallbackError:
      `Your request could not be submitted automatically. Please email ${OPERATOR.email} directly.`,
  },
  thankYou: {
    heading: 'Your system audit request is confirmed',
    fallbackHeading: 'Thank you for contacting VELTOR',
    pageTitle: 'VELTOR | System Audit Confirmed',
    backToSite: 'Back to VELTOR',
    referenceLabel: 'Reference ID',
    queueLabel: 'Routing Queue',
    slaLabel: 'Target Response',
    queueLabels: {
      priority: 'Priority Review',
      standard: 'Standard Discovery',
    },
    slaLabels: {
      priority: 'Within 4 business hours',
      standard: 'Within 1 business day',
    },
    channelMessages: {
      'cold-paid':
        'Your campaign inquiry has been prioritized. Book your 15-minute review slot directly in the calendar or wait for our personal reply within the target window.',
      'warm-outreach':
        'Thank you for following up from our outreach or video audit. Pick your preferred 15-minute slot in the calendar.',
      'high-intent-search':
        'Your inquiry has been logged cleanly. We will review your domain and current intake flow ahead of the call.',
      direct:
        'Your inquiry has been recorded securely. Reserve a 15-minute technical discovery slot directly in the calendar.',
    },
    checklistHeading: 'Quick preparation for the 15-minute call',
    checklistItems: [
      'Have your current domain or active paid landing page URL ready.',
      'Know your approximate monthly inquiry volume and your primary markets (US, AT/DE, IE).',
      'Confirm who handles incoming qualified leads internally.',
    ],
    calendarHeading: 'Book your 15-minute discovery call directly',
    calendarSubline: 'Direct slot with Ante Katic · Focused technical architecture review, no sales pitch.',
    calendarCta: 'Open calendar in a new tab',
    directContactNote: 'Want to share your domain or campaign URL ahead of time?',
    resetButton: 'Return to homepage',
  },
  cookie: {
    title: 'Privacy & Cookie Preferences',
    body: 'We use strictly necessary storage to operate this site. Optional analytics (Microsoft Clarity) and marketing features (ad click IDs, conversion tracking) remain blocked by default until you opt in and are verified server-side via an HttpOnly cookie.',
    rejectAll: 'Reject All',
    acceptAll: 'Accept All',
    manageLabel: 'Manage Preferences',
    savePreferences: 'Save Preferences',
    essentialTitle: 'Strictly Necessary',
    essentialDesc: 'Stores your consent choice (__Host-veltor_consent_v2, veltor_consent_v2), selected region, and form step progress after you start filling the form.',
    alwaysActive: 'Always Active',
    analyticsTitle: 'Analytics (Microsoft Clarity)',
    analyticsDesc: 'Aggregated usability analytics, heatmaps, session replay (Clarity), A/B headline variant, and campaign source (UTM).',
    marketingTitle: 'Marketing & Conversion',
    marketingDesc: 'Ad click identifiers (gclid, fbclid, li_fat_id, msclkid) and server-side conversion measurement.',
    privacyLinkLabel: 'Privacy Policy',
  },
  footer: {
    col1Title: 'VELTOR · Company Information (United States)',
    col1Note: 'B2B web infrastructure, campaign funnels and lead automation for US, AT/DE, and IE firms.',
    col2Title: 'Direct Access & Jurisdiction',
    col3Title: 'Legal & Compliance (opens in new tab)',
    directAdRouteLabel: 'Isolated Campaign Funnel (/apply)',
    cookieSettings: 'Change or withdraw cookie consent',
    jurisdictionSwitchLabel: 'Switch jurisdiction',
    rightsNote: `© ${new Date().getFullYear()} VELTOR · Operated by Ante Katic, Vienna. All rights reserved.`,
  },
  legal: US_LEGAL_BLOCKS,
};
