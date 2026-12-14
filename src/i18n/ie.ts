import { OPERATOR, type ContentBundle } from './shared';

export const IE_CONTENT: ContentBundle = {
  metaTitle: 'VELTOR | B2B Web Infrastructure, Landing Pages & AI Lead Automation (Ireland)',
  metaDescription:
    'Turnkey high-speed corporate websites (< 1.5 s mobile LCP), directly linkable Meta & Google Ads landing pages, and AI lead qualification pipelines for Irish B2B firms.',
  skipToContent: 'Skip to main content',
  nav: {
    solutions: 'Architecture',
    process: 'Scope & Terms',
    proof: 'Verification',
    auditCta: 'Request System Audit',
    auditCtaShort: 'Audit',
    campaignTopBarCta: 'Start Audit',
    mobileStickyCta: 'Start Free Audit',
    mobileStickySub: '60 sec · No retainer',
  },
  heroEyebrow: 'Ireland & EU · Fixed-Scope Build · Zero Retainer',
  heroProofStrip: [
    { value: '< 1.5 s', label: 'Target Mobile LCP' },
    { value: '< 60 sec', label: 'AI Lead Pipeline' },
    { value: '100%', label: 'Code Ownership' },
  ],
  riskReversal: {
    heading: 'What happens after you submit (zero pressure, clear deliverables)',
    steps: [
      {
        stepNumber: '1',
        title: 'Domain & Funnel Check (15 Min)',
        detail: 'We inspect your current page speed, mobile conversion friction, and consent setup ahead of the call.',
      },
      {
        stepNumber: '2',
        title: 'Fixed-Scope Blueprint',
        detail: 'You get a written scope covering architecture, launch window (14–28 working days), and one-time fee.',
      },
      {
        stepNumber: '3',
        title: 'Turnkey Handover',
        detail: '100% repository and data ownership on your stack. Optional maintenance stays a separate contract.',
      },
    ],
    guarantees: [
      'Direct response within 1 working day from Ante Katic',
      'Zero mandatory monthly retainers or vendor lock-in',
      'EU GDPR & Irish ePrivacy compliant processing with zero third-party resale',
    ],
  },
  founderSlot: {
    caption: 'Ante Katic · Founder & Lead Infrastructure Architect',
    subtitle: 'Vienna, Austria · EU B2B Operator (WKO UBIT)',
    directCallLabel: '15-Min Call (Cal.com)',
  },
  credibilityBridge: {
    heading: 'Measurable infrastructure proof instead of agency claims',
    subtitle:
      'Every figure below reflects inspectable engineering properties of this live site and verified EU operator disclosures—no inflated claims.',
    beforeAfterTitle: 'Before vs. After: where paid and search inquiries leak today',
    beforeLabel: 'Typical Agency Site',
    afterLabel: 'VELTOR Infrastructure',
    beforeAfterRows: [
      { metric: 'Mobile Load Time (LCP)', before: '3.2 – 5.4 s (render-blocked)', after: '< 1.5 s mobile (inlined CSS shell)' },
      { metric: 'First Lead Response', before: '24 – 48 hrs manual inbox', after: '< 60 sec automated triage + routing' },
      { metric: 'Ownership & Lock-in', before: 'Ongoing monthly retainer', after: '100% repository & data ownership' },
      { metric: 'Lead Reliability', before: 'Basic email form (silent drops)', after: 'Queue-First Postgres + API guard' },
    ],
    specs: [
      {
        label: 'Target Mobile LCP',
        value: '< 1.5 s',
        detail: 'Pre-rendered First-Fold HTML shell + inlined Critical CSS (0 render-blocking stylesheets)',
      },
      {
        label: 'AI Pipeline Response',
        value: '< 60 sec',
        detail: 'Automated confirmation, structured qualification and closer routing after submit',
      },
      {
        label: 'Lead Persistence',
        value: 'Queue-First',
        detail: 'Written durably to Supabase Postgres (RLS) before Resend or CRM forwarding',
      },
      {
        label: 'Consent Enforcement',
        value: 'Server-Verified',
        detail: 'Google Consent Mode v2 (default denied) + HttpOnly cookie check via /api/consent-state',
      },
    ],
    registryBlockTitle: 'Verified Operator Disclosure (EU / Ireland)',
    registryRows: [
      { label: 'Legal Operator', value: `${OPERATOR.brand} | ${OPERATOR.owner} (EU Sole Trader, Austria)` },
      { label: 'Registered Office Address', value: `${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn}` },
      { label: 'Chamber Membership', value: OPERATOR.chamberEn },
      { label: 'Contact & IE Data Scope', value: `${OPERATOR.email} | EU GDPR & S.I. No. 336/2011 (DPC)` },
    ],
  },
  estimator: {
    title: 'System Estimator: Recommended Architecture',
    subtitle: 'Select three inputs by click. Your architecture specification appears immediately before any email request.',
    sectorLabel: '1. Business sector',
    sectors: [
      { id: 'medical', label: 'Private Clinic / Aesthetics' },
      { id: 'legal', label: 'Solicitors / Advisory' },
      { id: 'trades', label: 'Construction / SEAI Energy' },
      { id: 'b2b', label: 'B2B Services / Consultancy' },
    ],
    volumeLabel: '2. Monthly inquiries (current)',
    volumes: [
      { id: 'v1', label: '10 - 30 / month' },
      { id: 'v2', label: '30 - 80 / month' },
      { id: 'v3', label: '80+ / month' },
    ],
    responseLabel: '3. Current first response time',
    responses: [
      { id: 'r1', label: '< 2 hours' },
      { id: 'r2', label: '2 - 24 hours' },
      { id: 'r3', label: '> 24 hours' },
    ],
    resultHeading: 'Instant recommendation (no email required)',
    deltaLabel: 'Response Delta',
    architectureLabel: 'Recommended System Architecture',
    responseTargetLabel: 'Technical Pipeline Response',
    deliveryWindowLabel: 'Typical One-Time Setup Window',
    includedLabel: 'Core Modules Included',
    auditCta: 'Request Detailed Audit for My Domain',
    auditCtaNote: 'Carries your selections into Step 1 · Investment frame shown in qualification Step 3',
    hydrationReadyLabel: 'Interactive',
    getResult: (sectorId, volumeId, responseId) => {
      const isHighVol = volumeId === 'v3' || responseId === 'r3';
      const isMidVol = volumeId === 'v2' || responseId === 'r2';
      const sectorMap: Record<string, string> = {
        medical: 'Private clinic consultation triage & EU GDPR privacy gate',
        legal: 'Matter screening funnel & solicitor partner routing',
        trades: 'Eircode & SEAI grant eligibility funnel + quote triage',
        b2b: 'High-ticket B2B funnel & CRM priority routing',
      };
      const sectorModule = sectorMap[sectorId] || sectorMap.b2b;

      if (isHighVol) {
        return {
          architectureName: 'Corporate Site + Isolated Ad Funnel + AI Lead & Outreach Pipeline',
          responseTarget: '< 60 sec automated acknowledgement + priority closer alert',
          deliveryWindow: '21 - 28 working days (one-time setup)',
          modules: [
            'High-speed main site (< 1.5 s LCP) + isolated Meta / Google Ads route (/apply)',
            sectorModule,
            'Supabase Queue-First + Resend (Reply-To & RFC-8058) + Server Consent Gate',
          ],
          summaryNote: 'At higher lead volume or > 24 h inbox lag, queue-first capture stops paid Irish inquiries from going cold.',
        };
      }
      if (isMidVol) {
        return {
          architectureName: 'Conversion Website + Multi-Step Funnel + AI Pre-Qualification',
          responseTarget: '< 60 sec automated triage + direct Cal.com handoff',
          deliveryWindow: '14 - 21 working days (one-time setup)',
          modules: [
            'High-speed corporate site (< 1.5 s LCP) + isolated campaign landing route',
            sectorModule,
            'UTM / Click-ID attribution + EU GDPR / S.I. No. 336/2011 compliance',
          ],
          summaryNote: 'Removes manual inbox delays and routes qualified Irish prospects directly into scheduled calls.',
        };
      }
      return {
        architectureName: 'High-Speed Core Website + Qualification Funnel',
        responseTarget: '< 60 sec confirmation + structured lead brief',
        deliveryWindow: '14 working days (one-time setup)',
        modules: [
          'High-speed website (< 1.5 s LCP) with inlined Critical CSS & WCAG 2.2 AA',
          sectorModule,
          'Serverless lead API (/api/lead-capture) + Consent Mode v2',
        ],
        summaryNote: 'Clean technical foundation for organic search and paid campaigns with zero mandatory retainer.',
      };
    },
  },
  proofMatrix: {
    heading: 'Built for established Irish B2B and specialist service firms',
    subtitle:
      'Every implementation combines verifiable page speed, structured lead qualification, and EU GDPR / Irish ePrivacy compliance.',
    sectors: [
      {
        id: 'medical',
        name: 'Private Clinics & Aesthetic Medicine',
        scope: 'Discreet consultation intake, structured clinical pathways, and privacy-first inquiry routing.',
        mechanism: '4-step consultation triage + preparation checklist confirmation',
        complianceFocus: 'EU GDPR, Irish Data Protection Act 2018, DPC, WCAG 2.2 AA',
      },
      {
        id: 'legal',
        name: 'Solicitors, Tax & B2B Advisory',
        scope: 'Structured matter screening that filters out non-viable inquiries before partner time is spent.',
        mechanism: 'Scope & budget-fit filter + priority routing to senior advisors',
        complianceFocus: 'Companies Act 2014 & E-Commerce Regs 2003 disclosures',
      },
      {
        id: 'trades',
        name: 'SEAI Renewables, Construction & Energy',
        scope: 'Eircode and grant-eligibility pre-screening for heat pumps, solar PV, and retrofits.',
        mechanism: 'Click-first estimator + isolated Meta / Google Ads route (/apply)',
        complianceFocus: 'Mobile click-to-call in First Fold, fail-safe lead queue',
      },
      {
        id: 'b2b',
        name: 'B2B Consultancies & Technical Vendors',
        scope: 'Clear technical positioning across Ireland, UK, and DACH with automated CRM handoffs.',
        mechanism: 'Switchable multi-market architecture + Resend / Make.com pipeline',
        complianceFocus: 'Strict separation of IE, UK and DACH statutory frameworks',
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
    heading: 'System architecture and clean contractual separation',
    subtitle:
      'No forced agency lock-in. Your one-time infrastructure setup and optional ongoing maintenance are governed by separate agreements.',
    architecturePillars: [
      {
        title: '1. High-Speed Corporate Website (< 1.5 s) & Isolated Ad Funnel',
        summary: 'Main site for organic and direct traffic plus a directly linkable campaign funnel (/apply) for Meta Ads and Google Ads with zero header distraction.',
        deliverables: [
          'Pre-rendered Above-the-Fold HTML shell & inlined Critical CSS',
          'Switchable Ireland, UK and DACH legal & language engine',
          'Agentic discovery stack (robots.txt, sitemap.xml, llms.txt, /.well-known/ard.json)',
        ],
      },
      {
        title: '2. AI Lead Qualification & Fail-Safe Backend Trio',
        summary: 'Every lead is validated, enriched with attribution (UTM, gclid, fbclid, audit_slug), scored, and persisted to Postgres before any CRM webhook runs.',
        deliverables: [
          'Serverless intake (/api/lead-capture) with Upstash rate limit, honeypot & Idempotency-Key',
          'Supabase Postgres (RLS) queue-first + Resend (Reply-To & RFC-8058 One-Click Unsubscribe)',
          'Server-validated Consent Mode v2 via HttpOnly cookie (/api/consent-state)',
        ],
      },
      {
        title: '3. Controlled A/B Testing & Conversion Handoff',
        summary: 'Flash-free variant routing (?v=A / ?v=B) paired with a channel-aware confirmation screen and direct 15-minute Cal.com booking.',
        deliverables: [
          'Progressive-enhancement First-Fold System Estimator',
          'Source-aware ThankYouView calibrated to Paid, Search, or Outreach',
          'Opt-in-gated event structure for analytics and server-side CAPI',
        ],
      },
    ],
    scopeSeparationTitle: 'Scope separation: one-time build vs. optional maintenance',
    setupCard: {
      title: 'Custom Infrastructure Build (One-Time Setup)',
      badge: 'Fixed-scope project contract',
      description:
        'Complete architecture, strict TypeScript codebase, AI lead qualification pipeline, IE/UK/DACH compliance setup, and turnkey deployment on your hosting.',
      points: [
        '100% code and data ownership on handover',
        'Zero mandatory monthly retainer after launch',
        'Investment frame and scope fit are reviewed openly inside qualification Step 3',
      ],
      cta: 'Request Audit & Check Budget Fit',
    },
    maintenanceCard: {
      title: 'Maintenance, Monitoring & A/B Iteration',
      badge: 'Optional separate agreement',
      description:
        'Available separately after launch: webhook and uptime monitoring, consent/legal updates, dependency security patches, and structured A/B test cycles.',
      points: [
        'Legally and commercially separate from the one-time setup',
        'Clear monthly or quarterly terms with no lock-in',
        'Your site runs independently even without a care plan',
      ],
      note: 'Optional maintenance terms are shared only after we confirm your project scope on the discovery call.',
    },
    highTicketNotice:
      'Commercial note: because each build is scoped to sector, jurisdictions, and automation depth, the investment range is presented directly inside Step 3 of the audit flow.',
  },
  funnel: {
    heading: 'Request Your Free System Audit & Discovery Call',
    subtitle:
      '4 quick clicks for a clear architecture and timeline assessment, followed by immediate 15-minute Cal.com booking.',
    estimatedTimeLabel: 'Takes ~45 sec',
    stepTitles: ['Sector', 'Scope', 'Budget', 'Delivery'],
    progressAriaLabel: 'System audit request progress',
    stepLabel: (step, total) => `Step ${step} of ${total}`,
    step1Title: 'Step 1 of 4: Which sector best describes your business?',
    step1Options: [
      { id: 'medical', label: 'Private Clinic / Aesthetics', hint: 'Consultation triage & EU GDPR intake' },
      { id: 'legal', label: 'Solicitors / Advisory', hint: 'Matter qualification & partner routing' },
      { id: 'trades', label: 'Construction / SEAI Energy', hint: 'Eircode eligibility funnel & paid ads route' },
      { id: 'b2b', label: 'B2B Services / Consultancy', hint: 'Corporate site + AI lead & outreach pipeline' },
    ],
    step2Title: 'Step 2 of 4: Typical project value & target timeline',
    ticketLabel: 'Average client or project value',
    ticketOptions: ['€3,000 - €8,000', '€8,000 - €25,000', '€25,000+'],
    timelineLabel: 'Target launch window',
    timelineOptions: ['Immediately (next 14 days)', 'Within 30 - 60 days', 'Next quarter'],
    step3Title: 'Step 3 of 4: Investment Range & Scope Preference',
    step3Intro:
      'One-time infrastructure builds (high-speed site/funnel + AI lead automation) start at €4,900 with zero mandatory retainer. Which bracket fits your project?',
    budgetLabel: 'Planned one-time setup budget',
    budgetOptions: [
      {
        id: 'core',
        label: '€4,900 - €6,500 (One-Time Setup Core)',
        scopeHint: 'High-speed corporate site or isolated ad funnel + fail-safe lead API & server consent gate',
      },
      {
        id: 'engine',
        label: '€6,500 - €8,500 (One-Time Setup Vector Engine)',
        scopeHint: 'Corporate site + ad funnel (/apply) + AI qualification, attribution & calendar handoff',
      },
      {
        id: 'command',
        label: '€8,500 - €10,000+ (One-Time Setup Command)',
        scopeHint: 'Multi-market IE/UK/DACH infrastructure + bespoke AI lead & outreach automation',
      },
      {
        id: 'under',
        label: 'Currently under €4,900',
        scopeHint: 'We will tell you honestly whether a narrower scope or later start makes sense',
      },
    ],
    maintenanceLabel: 'Optional separate maintenance contract after launch?',
    maintenanceOptions: [
      'One-time setup only (internal handover)',
      'One-time setup + interested in optional maintenance contract',
      'Decide during discovery call',
    ],
    step4Title: 'Step 4 of 4: Where should we send your audit summary?',
    estimatorSummaryLabel: 'Estimator configuration attached',
    nameLabel: 'Full Name *',
    namePlaceholder: 'Ciaran Murphy',
    companyLabel: 'Company Name *',
    companyPlaceholder: 'Murphy Engineering Ltd',
    companyInferredHint: 'Suggested from your work email domain (editable anytime).',
    domainLabel: 'Current Website / Domain (optional)',
    phoneLabel: 'Business Telephone (optional)',
    phoneToggleLabel: '+ Optional: Add a callback number for urgent timelines',
    phonePlaceholder: '+353 1 ...',
    phoneHelper: 'Optional: Add only if you prefer a direct callback for urgent timelines.',
    emailLabel: 'Work Email Address *',
    emailPlaceholder: 'name@company.ie',
    emailTypoSuggestion: (suggested) => `Did you mean ${suggested}?`,
    submitMicrocopy: 'Free & zero obligation · Direct reply within 1 working day · EU GDPR compliant',
    fieldErrorMessages: {
      fullName: 'Please enter your full name (e.g. Ciaran Murphy).',
      company: 'Please enter your company name.',
      phone: 'Please check the phone format or leave this optional field blank.',
      workEmail: 'Please enter a valid work email (e.g. name@company.ie).',
      privacyAccepted: 'Please confirm you have read the Privacy Policy.',
    },
    privacyTextBeforeLink: 'I have read and understood the ',
    privacyLinkText: 'Privacy Policy',
    privacyTextAfterLink:
      '. My details are processed to handle this pre-contractual inquiry under EU GDPR Art. 6(1)(b).',
    marketingOptInText:
      'Optional: Send me follow-up audit notes and technical updates by email (with one-click unsubscribe, EU GDPR Art. 6(1)(a) & S.I. No. 336/2011). Withdraw consent at any time.',
    backButton: 'Back',
    nextButton: 'Continue',
    submitButton: 'Get My Free System Audit',
    submittingButton: 'Submitting securely...',
    validationSummary: 'Please review the highlighted required fields.',
    statusChecking: 'Validating architecture scope and availability...',
    fallbackError:
      'Your request could not be submitted automatically. Please email ante.katic@veltorweb.com directly.',
  },
  thankYou: {
    heading: 'Your system audit request is confirmed',
    referenceLabel: 'Reference ID',
    queueLabel: 'Routing Queue',
    slaLabel: 'Target Response',
    channelMessages: {
      'cold-paid':
        'Your campaign inquiry has been prioritized. Book a 15-minute review slot below or wait for our direct response within the target SLA.',
      'warm-outreach':
        'Thank you for following up from our outreach or video audit. Pick your preferred 15-minute slot in the calendar below.',
      'high-intent-search':
        'Your inquiry has been logged cleanly. We will review your domain and current intake flow ahead of the call.',
      direct:
        'Your inquiry has been recorded securely. You can reserve a 15-minute discovery slot directly below.',
    },
    checklistHeading: 'Quick preparation for the 15-minute call',
    checklistItems: [
      'Have your current domain or active paid landing page URL ready.',
      'Know your approximate monthly inquiry volume and primary jurisdictions (IE, UK, DACH).',
      'Confirm who handles incoming qualified leads internally.',
    ],
    calendarHeading: 'Book your 15-minute discovery call directly',
    calendarCta: 'Select a slot on Cal.com',
    resetButton: 'Start another inquiry',
  },
  cookie: {
    title: 'Privacy & Cookie Preferences (EU GDPR & Irish ePrivacy)',
    body: 'We use strictly necessary cookies to operate this site. Optional analytics and marketing scripts (such as Microsoft Clarity and conversion tracking) remain blocked until you opt in and are verified server-side via an HttpOnly cookie (S.I. No. 336/2011).',
    rejectAll: 'Reject All',
    acceptAll: 'Accept All',
    manageLabel: 'Manage Cookie Preferences',
  },
  footer: {
    col1Title: 'VELTOR · Company Information (Ireland)',
    col1Note: 'B2B web infrastructure, campaign funnels and AI lead automation across Ireland, UK and DACH.',
    col2Title: 'Direct Access & Jurisdiction',
    col3Title: 'Legal & Compliance (opens in new tab)',
    directAdRouteLabel: 'Isolated Campaign Funnel (/apply)',
    cookieSettings: 'Change or withdraw cookie consent',
    jurisdictionSwitchLabel: 'Switch jurisdiction',
    rightsNote: '© 2026 VELTOR · Operated by Ante Katic, Vienna. All rights reserved.',
  },
  legal: {
    backToSite: 'Back to VELTOR',
    imprintTitle: 'Legal Notice & Company Information (Ireland / Companies Act 2014)',
    privacyTitle: 'Privacy Policy (EU GDPR & Irish Data Protection Act 2018)',
    accessibilityTitle: 'Accessibility Statement (S.I. No. 636/2023 & WCAG 2.2 AA)',
    imprintBlocks: [
      {
        heading: 'Operator & Registered Office',
        lines: [
          'Legal Operator: VELTOR (EU Sole Trader Ante Katic, Vienna, Austria, serving Irish B2B clients)',
          `Registered Office Address: ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn}`,
          `Chamber Membership: ${OPERATOR.chamberEn}`,
          `Contact Email: ${OPERATOR.email}`,
        ],
      },
      {
        heading: 'Regulatory Framework',
        lines: [
          'Disclosures follow the Companies Act 2014 and European Communities (Directive 2000/31/EC) Regulations 2003 (E-Commerce Regulations). B2B contracting terms and separate optional maintenance terms are defined in each signed agreement.',
        ],
      },
    ],
    privacyBlocks: [
      {
        heading: '1. Data Controller',
        lines: [
          `Ante Katic (VELTOR), ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn}`,
          `Privacy Contact: ${OPERATOR.email}`,
        ],
      },
      {
        heading: '2. Lawful Bases (EU GDPR & Irish DPA 2018)',
        lines: [
          'Audit & consultation requests: Processed under Art. 6(1)(b) EU GDPR (pre-contractual B2B steps).',
          'Optional follow-up emails: Sent strictly on opt-in consent under Art. 6(1)(a) EU GDPR and Irish ePrivacy Regulations (S.I. No. 336/2011) with RFC-8058 one-click unsubscribe headers.',
          'Cookies & server-side conversion tracking: Prior opt-in required. Client Consent Mode v2 defaults to denied and server-side events are gated by the HttpOnly veltor_consent_v2 cookie.',
        ],
      },
      {
        heading: '3. Processors, Retention & DPC Right to Complain',
        lines: [
          'Sub-processors: Vercel (hosting), Supabase / Upstash (durable lead storage), Resend (transactional email), Cal.com (optional scheduling).',
          'Inquiry records are deleted within 12 months of concluding communication unless statutory retention applies.',
          'Supervisory Authority: Data Protection Commission (DPC), 21 Fitzwilliam Square South, Dublin 2, D02 RD28, Ireland (https://www.dataprotection.ie).',
        ],
      },
    ],
    accessibilityBlocks: [
      {
        heading: 'Conformance Standard',
        lines: [
          'Target conformance: WCAG 2.2 Level AA aligned with the European Accessibility Act and S.I. No. 636/2023 (Ireland).',
        ],
      },
      {
        heading: 'Feedback & Enforcement',
        lines: [
          `Report accessibility issues to ${OPERATOR.email}. We aim to respond within 2 working days.`,
          'National enforcement context: Competition and Consumer Protection Commission (CCPC) / National Disability Authority (NDA) guidance under S.I. No. 636/2023.',
        ],
      },
    ],
  },
};
