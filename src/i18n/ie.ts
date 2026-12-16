import { OPERATOR, type ContentBundle } from './shared';

export const IE_CONTENT: ContentBundle = {
  metaTitle: 'VELTOR | B2B Web Infrastructure, Landing Pages & AI Lead Automation (Ireland)',
  metaDescription:
    'Turnkey sub-1.5 s corporate websites, isolated Meta & Google Ads landing pages, and fail-safe AI lead pipelines from €4,900 one-time build for Irish B2B firms.',
  skipToContent: 'Skip to main content',
  nav: {
    sectors: 'Sectors',
    solutions: 'Pricing & Scope',
    process: 'Architecture',
    proof: 'Proof',
    auditCta: 'Start Free Audit',
    auditCtaShort: 'Free Audit',
    campaignTopBarCta: 'Start Audit',
    mobileStickyCta: 'Start Free Audit',
    mobileStickySub: '45 sec · One-time build from €4,900',
  },
  heroEyebrow: 'Ireland & EU · Fixed-Scope Build from €4,900 · Zero Retainer',
  heroProofStrip: [
    { value: '< 1.5 s', label: 'Target Mobile LCP' },
    { value: '< 60 sec', label: 'AI Lead Triage' },
    { value: '100%', label: 'Code Ownership' },
  ],
  riskReversal: {
    heading: 'What happens after you submit in 3 clear steps',
    steps: [
      {
        stepNumber: '1',
        title: 'Pre-Call Domain & Funnel Check (15 Min)',
        detail: 'Before we speak, we inspect your current page speed, mobile form friction, and consent setup.',
      },
      {
        stepNumber: '2',
        title: 'Written Tier & Scope Blueprint',
        detail: 'You get a concrete recommendation covering package (Core, Vector Engine, or Command), delivery window (14 to 28 working days), and fixed fee.',
      },
      {
        stepNumber: '3',
        title: 'Turnkey Handover on Your Stack',
        detail: '100% repository and data ownership on your infrastructure. Optional maintenance stays a separate contract.',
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
    heading: 'Inspectable engineering benchmarks from this live build',
    subtitle:
      'Every figure below reflects verifiable technical properties of this live site and real EU operator disclosures. We publish zero unverified case-study statistics.',
    beforeAfterTitle: 'Before vs. After: where paid and search inquiries leak today',
    beforeLabel: 'Typical Agency Site',
    afterLabel: 'VELTOR Infrastructure',
    beforeAfterRows: [
      { metric: 'Mobile Load Time (LCP)', before: '3.2 - 5.4 s (render-blocked)', after: '< 1.5 s mobile (inlined CSS shell)' },
      { metric: 'First Lead Response', before: '24 - 48 hrs manual inbox', after: '< 60 sec automated triage + routing' },
      { metric: 'Ownership & Contract', before: 'Ongoing monthly agency retainer', after: '100% repository & data ownership' },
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
        detail: 'Automated confirmation, structured qualification and priority routing after submit',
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
    title: 'System Estimator: Match Your VELTOR Tier',
    subtitle: 'Select three inputs by click. Your recommended tier, architecture, and build window appear before any email request.',
    sectorLabel: '1. Business sector',
    sectors: [
      { id: 'medical', label: 'Private Clinic / Aesthetics' },
      { id: 'legal', label: 'Solicitors / Tax Practice' },
      { id: 'trades', label: 'Construction / SEAI Energy' },
      { id: 'b2b', label: 'Industry / IT / B2B' },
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
    tierLabelHeading: 'Recommended VELTOR Tier',
    architectureLabel: 'System Architecture',
    responseTargetLabel: 'Technical Pipeline Response',
    deliveryWindowLabel: 'Typical One-Time Setup Window',
    includedLabel: 'Core Modules Included',
    auditCta: 'Use This Spec in My Free Audit',
    auditCtaNote: 'Pre-fills your sector & tier in the audit · Free & zero obligation',
    hydrationReadyLabel: 'Interactive',
    getResult: (sectorId, volumeId, responseId) => {
      const isHighVol = volumeId === 'v3' || responseId === 'r3';
      const isMidVol = volumeId === 'v2' || responseId === 'r2';
      const sectorMap: Record<string, string> = {
        medical: 'Private clinic consultation triage & EU GDPR Art. 9 intake',
        legal: 'Matter screening funnel & solicitor partner routing',
        trades: 'Eircode & SEAI grant eligibility estimator + ads route (/apply)',
        b2b: 'Technical discovery brief & multi-market CRM routing',
      };
      const sectorModule = sectorMap[sectorId] || sectorMap.b2b;

      if (isHighVol) {
        return {
          tierId: 'command',
          tierLabel: 'VELTOR Command (€8,500 - €10,000+ one-time build)',
          architectureName: 'Corporate Site + Isolated Ad Funnel + Multi-Market & AI Pipeline',
          responseTarget: '< 60 sec automated acknowledgement + priority closer alert',
          deliveryWindow: '21 - 28 working days (one-time build)',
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
          tierId: 'engine',
          tierLabel: 'VELTOR Vector Engine (€6,500 - €8,500 one-time build)',
          architectureName: 'Conversion Website + 4-Step Funnel + AI Pre-Qualification',
          responseTarget: '< 60 sec automated triage + direct Cal.com handoff',
          deliveryWindow: '14 - 21 working days (one-time build)',
          modules: [
            'High-speed corporate site (< 1.5 s LCP) + isolated campaign route (/apply)',
            sectorModule,
            'UTM / Click-ID attribution + EU GDPR / S.I. No. 336/2011 compliance',
          ],
          summaryNote: 'Removes manual inbox delays and routes qualified Irish prospects directly into scheduled calls.',
        };
      }
      return {
        tierId: 'core',
        tierLabel: 'VELTOR Core (€4,900 - €6,500 one-time build)',
        architectureName: 'High-Speed Core Website or Isolated Campaign Landing Page',
        responseTarget: '< 60 sec confirmation + structured lead brief',
        deliveryWindow: '14 working days (one-time build)',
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
    heading: 'Four specialist sector builds with clear package boundaries',
    subtitle:
      'Each build combines sub-1.5 s page load times with sector-specific lead qualification and Irish / EU statutory compliance architecture.',
    mechanismLabel: 'Funnel & Automation',
    timingLabel: 'Pipeline & Delivery',
    complianceLabel: 'Legal Framework (Technical Scope)',
    tierLabel: 'Available from',
    sectors: [
      {
        id: 'medical',
        name: 'Private Clinics & Aesthetic Medicine',
        regionBadge: 'Republic of Ireland',
        outcome:
          'Patients confirm treatment suitability and preferred timing privately before calling, freeing reception staff from unqualified phone inquiries.',
        mechanism:
          '4-step consultation triage + automated preparation checklist + Queue-First lead persistence',
        operationalTiming: 'Confirmation & checklist < 60 sec · Build window 14 - 21 working days',
        complianceFocus: 'EU GDPR (Art. 6/9), Irish DPA 2018, HPRA / Medical Council rules, WCAG 2.2 AA',
        tierId: 'engine',
        tierBadge: 'VELTOR Vector Engine (from €6,500)',
        ctaLabel: 'Audit my clinic intake flow',
      },
      {
        id: 'legal',
        name: 'Solicitors & Tax Practices',
        regionBadge: 'Republic of Ireland',
        outcome:
          'Matter type, urgency, and fee fit are screened up front so senior solicitors only spend time on viable mandates.',
        mechanism:
          'Matter & budget-fit triage + priority routing to senior advisors + separate opt-in logging',
        operationalTiming: 'Pre-qualification & partner alert < 60 sec · Build window 14 - 21 working days',
        complianceFocus: 'Companies Act 2014, E-Commerce Regs 2003, Law Society disclosures, DPC',
        tierId: 'engine',
        tierBadge: 'VELTOR Vector Engine (from €6,500)',
        ctaLabel: 'Audit my matter triage flow',
      },
      {
        id: 'trades',
        name: 'SEAI Renewables, Construction & Energy',
        regionBadge: 'Republic of Ireland',
        outcome:
          'Eircode, property suitability, and SEAI grant eligibility for heat pumps, solar PV, and retrofits are checked before any site survey is booked.',
        mechanism:
          'Click-first Eircode & SEAI estimator + isolated Google / Meta Ads route (/apply) + Queue-First (zero dropped leads on CRM timeout)',
        operationalTiming: 'Confirmation & routing < 60 sec · Build window 14 - 21 working days',
        complianceFocus: 'Consumer Rights Act 2022 price clarity, EU GDPR, S.I. No. 336/2011, WCAG 2.2 AA',
        tierId: 'engine',
        tierBadge: 'VELTOR Vector Engine (from €6,500)',
        ctaLabel: 'Audit my SEAI & installer funnel',
      },
      {
        id: 'b2b',
        name: 'Industry, IT & Technical B2B Providers',
        regionBadge: 'IE · UK · DACH',
        outcome:
          'Technical buyers arrive at the first discovery call with a documented scope and budget range across your active markets.',
        mechanism:
          'Switchable multi-market architecture (IE/UK/DACH) + Queue-First CRM & Resend pipeline + UTM / Click-ID attribution',
        operationalTiming: 'Automated routing < 60 sec · Build window 21 - 28 working days',
        complianceFocus: 'Strict separation of Ireland (DPC/S.I. 336/2011), UK (ICO/PECR) & DACH statutory frameworks',
        tierId: 'command',
        tierBadge: 'VELTOR Command (from €8,500)',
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
    heading: 'Three fixed-price packages and clean contractual separation',
    subtitle:
      'You see upfront which deliverables sit in each tier. Your one-time infrastructure build and optional ongoing maintenance remain separate contracts.',
    tiersHeading: 'One-Time Setup Packages (100% code ownership, zero mandatory retainer)',
    tiersSubtitle:
      'Every package ships turnkey on your own hosting stack. Pick a tier below to carry it straight into your free audit.',
    tiers: [
      {
        id: 'core',
        name: 'VELTOR Core',
        priceRange: '€4,900 - €6,500',
        deliveryWindow: '14 working days',
        bestFor: 'Firms needing one high-speed corporate site or one isolated campaign landing page in a single jurisdiction.',
        deliverables: [
          'Sub-1.5 s corporate site or isolated paid ads landing page (/apply)',
          'Serverless lead API (/api/lead-capture) with Queue-First Postgres & email handoff',
          'Server-verified Consent Mode v2 (HttpOnly cookie) & Irish legal disclosure pages',
          'WCAG 2.2 AA accessibility baseline + 100% repository ownership on handover',
        ],
        ctaLabel: 'Select Core for Audit',
      },
      {
        id: 'engine',
        name: 'VELTOR Vector Engine',
        priceRange: '€6,500 - €8,500',
        deliveryWindow: '14 - 21 working days',
        badge: 'Most Popular',
        recommended: true,
        bestFor: 'Clinics, solicitors, and SEAI energy contractors that want to filter out low-fit inquiries before calls.',
        deliverables: [
          'Everything in Core: corporate website plus isolated Google & Meta Ads route (/apply)',
          '4-step intake or click estimator with AI pre-qualification & priority routing (< 60 sec)',
          'UTM, gclid & fbclid attribution plus direct Cal.com handoff for qualified buyers',
          'Source-aware confirmation view with checklist and A/B variant routing (?v=A / ?v=B)',
        ],
        ctaLabel: 'Select Vector Engine for Audit',
      },
      {
        id: 'command',
        name: 'VELTOR Command',
        priceRange: '€8,500 - €10,000+',
        deliveryWindow: '21 - 28 working days',
        bestFor: 'Technical B2B providers and multi-region firms operating across Ireland, UK, and DACH with CRM pipelines.',
        deliverables: [
          'Everything in Vector Engine plus switchable multi-market engine (IE / UK / DACH)',
          'Separated language, currency (EUR/GBP), consent, and statutory legal pages per market',
          'Bespoke CRM, Resend & Make.com automation with RFC-8058 one-click unsubscribe',
          'Personalized video audit routes (/audit/:slug) for direct B2B outreach',
        ],
        ctaLabel: 'Select Command for Audit',
      },
    ],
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
    scopeSeparationTitle: 'Contractual separation: one-time build vs. optional maintenance',
    setupCard: {
      title: 'Custom Infrastructure Build (One-Time Setup)',
      badge: 'Fixed-scope project contract',
      description:
        'Complete architecture, strict TypeScript codebase, AI lead qualification pipeline, IE/UK/DACH compliance setup, and turnkey deployment on your hosting.',
      points: [
        '100% code and data ownership on handover',
        'Zero mandatory monthly retainer after launch',
        'Fixed investment frame from €4,900 to €10,000+ based on tier (Core, Vector Engine, Command)',
      ],
      cta: 'Start Free System Audit',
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
      'Legal notice: VELTOR implements technical infrastructure, server-verified consent gating, and structured statutory templates for Ireland, UK, and DACH. This does not constitute formal legal advice.',
  },
  funnel: {
    heading: 'Request Your Free System Audit & Discovery Call',
    subtitle:
      '4 quick clicks for a clear tier, architecture, and timeline assessment, followed by immediate 15-minute Cal.com booking.',
    estimatedTimeLabel: 'Takes ~45 sec',
    stepTitles: ['Sector', 'Scope', 'Tier', 'Delivery'],
    progressAriaLabel: 'System audit request progress',
    stepLabel: (step, total) => `Step ${step} of ${total}`,
    step1Title: 'Step 1 of 4: Which sector best describes your business?',
    step1Options: [
      { id: 'medical', label: 'Private Clinic / Aesthetics', hint: 'Consultation triage & EU GDPR Art. 9 intake' },
      { id: 'legal', label: 'Solicitors / Tax Practice', hint: 'Matter qualification & partner routing' },
      { id: 'trades', label: 'Construction / SEAI Energy', hint: 'Eircode eligibility funnel & paid ads route' },
      { id: 'b2b', label: 'Industry / IT / B2B Provider', hint: 'Corporate site + multi-market & CRM pipeline' },
    ],
    step2Title: 'Step 2 of 4: Typical project value & target timeline',
    ticketLabel: 'Average client or project value',
    ticketOptions: ['€3,000 - €8,000', '€8,000 - €25,000', '€25,000+'],
    timelineLabel: 'Target launch window',
    timelineOptions: ['Immediately (next 14 days)', 'Within 30 - 60 days', 'Next quarter'],
    step3Title: 'Step 3 of 4: Matching Tier & Investment Range',
    step3Intro:
      'One-time infrastructure builds start at €4,900 with zero mandatory retainer. Which package fits your project?',
    budgetLabel: 'Planned one-time setup budget',
    budgetOptions: [
      {
        id: 'core',
        label: '€4,900 - €6,500 (VELTOR Core)',
        scopeHint: 'High-speed corporate site or isolated ad funnel + fail-safe lead API & server consent gate',
      },
      {
        id: 'engine',
        label: '€6,500 - €8,500 (VELTOR Vector Engine)',
        scopeHint: 'Corporate site + ad funnel (/apply) + 4-step AI qualification, attribution & calendar handoff',
      },
      {
        id: 'command',
        label: '€8,500 - €10,000+ (VELTOR Command)',
        scopeHint: 'Multi-market IE/UK/DACH infrastructure + bespoke CRM & outreach automation',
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
    estimatorSummaryLabel: 'Selected configuration',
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
      priority: 'Within 4 working hours',
      standard: 'Within 1 working day',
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
      'Know your approximate monthly inquiry volume and primary jurisdictions (IE, UK, DACH).',
      'Confirm who handles incoming qualified leads internally.',
    ],
    calendarHeading: 'Book your 15-minute discovery call directly',
    calendarSubline: 'Direct slot with Ante Katic · Focused technical architecture review, no sales pitch.',
    calendarCta: 'Open calendar in a new tab',
    directContactNote: 'Want to share your domain or campaign URL ahead of time?',
    resetButton: 'Return to homepage',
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
