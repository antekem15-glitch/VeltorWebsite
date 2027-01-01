import { OPERATOR, type ContentBundle } from './shared';

export const IE_CONTENT: ContentBundle = {
  metaTitle: 'VELTOR | Fast B2B Websites & Enquiry Filtering (IE)',
  metaDescription:
    'Fast mobile B2B websites (under 1.5 s), Google & Meta Ads landing pages, and automated enquiry filtering in under 60 sec from €4,900.',
  skipToContent: 'Skip to main content',
  nav: {
    sectors: 'Sectors',
    solutions: 'Packages & Prices',
    process: 'How It Works',
    proof: 'Proof',
    proofMobile: 'Proof',
    sectorsMobile: 'Sectors',
    solutionsMobile: 'Packages',
    auditCta: 'Get Free Website Audit',
    auditCtaShort: 'Free Audit',
    campaignTopBarCta: 'Start Audit',
    mobileStickyCta: 'Get Free Website Audit',
    mobileStickySub: '45 sec · One-time build from €4,900',
  },
  heroEyebrow: 'Ireland & EU · Fixed Build from €4,900 · No Monthly Retainer',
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
        detail: 'We check your mobile speed, contact form drop-off points, and EU GDPR/ePrivacy consent setup ahead of time.',
      },
      {
        stepNumber: '2',
        title: 'You get a written scope and fixed price',
        detail: 'Clear recommendation covering the right package (Core, Vector Engine, or Command), build window (14 to 28 working days), and exact one-time fee.',
      },
      {
        stepNumber: '3',
        title: 'Turnkey handover on your own hosting',
        detail: 'You own 100% of the website code and lead data from day one. Ongoing maintenance is optional and always a separate agreement.',
      },
    ],
    guarantees: [
      'Direct reply within 1 working day from Ante Katic',
      'Fixed one-time build with zero mandatory monthly retainer',
      'EU GDPR & Irish ePrivacy compliant handling with zero third-party data resale',
    ],
  },
  founderSlot: {
    caption: 'Ante Katic · Founder & Lead Infrastructure Architect',
    subtitle: 'Vienna, Austria · EU B2B Operator (WKO UBIT)',
    directCallLabel: '15-Min Call (Cal.com)',
  },
  credibilityBridge: {
    heading: 'What this live site proves before you spend a cent',
    subtitle:
      'Every benchmark below is verifiable on this live build today. We publish zero invented client numbers or unverified case studies.',
    beforeAfterTitle: 'Where good enquiries leak on most agency websites',
    beforeLabel: 'Typical Agency Site',
    afterLabel: 'With VELTOR',
    beforeAfterRows: [
      { metric: 'Mobile Load Speed', before: '3 to 5 seconds on mobile (buyers bounce)', after: 'Under 1.5 s on mobile' },
      { metric: 'First Reply to Enquiries', before: '24 to 48 hours sitting in an inbox', after: 'Under 60 sec automated screening & alert' },
      { metric: 'Ownership & Retainers', before: 'Ongoing monthly agency retainer', after: 'Pay once · 100% code & data ownership' },
      { metric: 'Form Reliability', before: 'Basic email form (silent lost leads)', after: 'Database-first backup so no lead drops' },
    ],
    specs: [
      {
        label: 'Mobile Speed Target',
        value: '< 1.5 s',
        detail: 'Built to load immediately on 4G mobile so paid search and ad clicks do not bounce.',
      },
      {
        label: 'Enquiry Response',
        value: '< 60 sec',
        detail: 'Instant confirmation, structured scope summary, and priority alert to the right person.',
      },
      {
        label: 'Zero Dropped Leads',
        value: 'Saved First',
        detail: 'Every enquiry is stored safely in your database before email or CRM forwarding runs.',
      },
      {
        label: 'Consent Compliance',
        value: 'EU GDPR Ready',
        detail: 'Optional tracking stays blocked until explicit opt-in under EU GDPR and S.I. No. 336/2011.',
      },
    ],
    registryBlockTitle: 'Verified Operator Disclosure (EU / Ireland)',
    registryRows: [
      { label: 'Legal Operator', value: `${OPERATOR.brand} | ${OPERATOR.owner} (EU Sole Trader, Austria)` },
      { label: 'Business Address', value: `${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn}` },
      { label: 'Chamber Membership', value: OPERATOR.chamberEn },
      { label: 'Contact & IE Data Scope', value: `${OPERATOR.email} | EU GDPR & S.I. No. 336/2011 (DPC)` },
    ],
  },
  estimator: {
    title: 'Package Matcher: See What Fits Your Firm',
    subtitle: 'Pick three options below for an instant package, price band, and timeline estimate. No email required.',
    sectorLabel: '1. Your sector',
    sectors: [
      { id: 'medical', label: 'Private Clinic / Aesthetics' },
      { id: 'legal', label: 'Solicitors / Tax Practice' },
      { id: 'trades', label: 'Construction / SEAI Energy' },
      { id: 'b2b', label: 'Industry / IT / B2B' },
    ],
    volumeLabel: '2. Monthly enquiries today',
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
        regionBadge: 'IE · US · AT/DE',
        outcome:
          'Technical buyers arrive at the first discovery call with a documented scope and budget range across your active markets.',
        mechanism:
          'Switchable multi-market architecture (IE/US/AT-DE) + Queue-First CRM & Resend pipeline + UTM / Click-ID attribution',
        operationalTiming: 'Automated routing < 60 sec · Build window 21 - 28 working days',
        complianceFocus: 'Strict separation of Ireland (DPC/S.I. 336/2011), US (CAN-SPAM) & AT/DE statutory frameworks',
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
    heading: 'Three fixed-price packages. Pay once, own everything.',
    subtitle:
      'Every package lists its exact deliverables and price range up front. Your one-time website build and optional ongoing maintenance stay separate agreements.',
    tiersHeading: 'One-Time Build Packages (100% ownership, zero mandatory retainer)',
    tiersSubtitle:
      'Delivered turnkey on your own hosting. Pick a package below to carry it directly into your free website audit. All prices exclude VAT; B2B reverse charge may apply to cross-border services. Digital services – no shipping costs.',
    tiers: [
      {
        id: 'core',
        name: 'VELTOR Core',
        priceRange: '€4,900 - €6,500',
        deliveryWindow: '14 working days',
        bestFor: 'Firms needing one fast corporate website or one dedicated paid ads landing page in one market.',
        deliverables: [
          'Fast mobile website (under 1.5 s) or dedicated Google/Meta Ads landing page',
          'Reliable enquiry form backed by database storage so zero leads drop',
          'EU GDPR & Irish ePrivacy cookie consent setup and statutory legal pages',
          'Accessible design (WCAG 2.2 AA) and 100% code ownership on handover',
        ],
        ctaLabel: 'Check Core Fit in Free Audit',
      },
      {
        id: 'engine',
        name: 'VELTOR Vector Engine',
        priceRange: '€6,500 - €8,500',
        deliveryWindow: '14 - 21 working days',
        badge: 'Most Popular',
        recommended: true,
        bestFor: 'Clinics, solicitors, and SEAI energy contractors that want low-fit enquiries filtered before calls.',
        deliverables: [
          'Everything in Core: main website plus dedicated Google & Meta Ads page',
          '4-step enquiry filter or instant Eircode/SEAI calculator with < 60s automated reply',
          'Direct Cal.com booking for qualified buyers plus Google/Meta campaign tracking',
          'Tailored confirmation page with call prep checklist and A/B test readiness',
        ],
        ctaLabel: 'Check Vector Engine in Free Audit',
      },
      {
        id: 'command',
        name: 'VELTOR Command',
        priceRange: '€8,500 - €10,000+',
        deliveryWindow: '21 - 28 working days',
        bestFor: 'B2B firms selling across Ireland, US, and Austria/Germany (AT/DE) that need multi-market compliance and CRM routing.',
        deliverables: [
          'Everything in Vector Engine plus switchable Ireland, US, and AT/DE market versions',
          'Separate currency (€/$), language, consent rules, and legal pages per region',
          'Direct CRM and automated email routing with one-click opt-out handling',
          'Custom video audit pages (/audit/company) for high-ticket B2B outreach',
        ],
        ctaLabel: 'Check Command Fit in Free Audit',
      },
    ],
    architecturePillars: [
      {
        title: '1. Fast Mobile Site & Dedicated Paid Ads Page',
        summary: 'Your main site handles search and direct visitors cleanly, while Google and Meta Ads land on a distraction-free page built for one job: turning clicks into enquiries.',
        deliverables: [
          'Loads in under 1.5 seconds on mobile connections',
          'Dedicated campaign page without header links that leak paid clicks',
          'Clean technical SEO and structured business data for search and AI discovery',
        ],
      },
      {
        title: '2. Automated Enquiry Screening & Zero Dropped Leads',
        summary: 'Instead of a blank message box, buyers answer 3–4 quick clicks on scope, Eircode, and timing. Every submission is saved safely before hitting your inbox or CRM.',
        deliverables: [
          'Automated acknowledgement and internal priority alert in under 60 seconds',
          'Database-first lead capture so CRM hiccups never lose a paid enquiry',
          'Full campaign source tracking (Google Ads, Meta Ads, organic, direct outreach)',
        ],
      },
      {
        title: '3. Built-In Irish Compliance & Direct Calendar Booking',
        summary: 'Qualified buyers book a 15-minute call right on the confirmation screen while your tracking stays strictly compliant with EU GDPR and Irish ePrivacy rules.',
        deliverables: [
          'Tracking scripts stay blocked until explicit visitor opt-in (S.I. No. 336/2011)',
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
        'Full design, clean custom code, automated enquiry screening, IE/US/AT-DE compliance setup, and launch on your own hosting.',
      points: [
        '100% code and lead data ownership on handover',
        'Zero mandatory monthly retainer after launch',
        'Fixed price range from €4,900 to €10,000+ based on package',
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
      'Legal note: VELTOR builds the technical infrastructure, consent gating, and structured disclosure templates for Ireland, US, and AT/DE. This is not formal legal advice.',
  },
  funnel: {
    heading: 'Get Your Free Website & Enquiry Audit',
    subtitle:
      '4 quick clicks so we can review your site before we speak. You can book a 15-minute call right after submitting.',
    estimatedTimeLabel: 'Takes ~45 sec',
    stepTitles: ['Sector', 'Scope', 'Package', 'Delivery'],
    progressAriaLabel: 'Website audit request progress',
    stepLabel: (step, total) => `Step ${step} of ${total}`,
    step1Title: 'Step 1 of 4: Which sector best describes your business?',
    step1Options: [
      { id: 'medical', label: 'Private Clinic / Aesthetics', hint: 'Consultation screening & private patient intake' },
      { id: 'legal', label: 'Solicitors / Tax Practice', hint: 'Matter screening & senior partner routing' },
      { id: 'trades', label: 'Construction / SEAI Energy', hint: 'Eircode & SEAI grant filter + paid ads landing page' },
      { id: 'b2b', label: 'Industry / IT / B2B Provider', hint: 'Fast corporate site + multi-market CRM routing' },
    ],
    step2Title: 'Step 2 of 4: Typical job value & target timeline',
    ticketLabel: 'Average client or project value',
    ticketOptions: ['€3,000 - €8,000', '€8,000 - €25,000', '€25,000+'],
    timelineLabel: 'When do you want to launch?',
    timelineOptions: ['Immediately (next 14 days)', 'Within 30 - 60 days', 'Next quarter'],
    step3Title: 'Step 3 of 4: Which package fits your project?',
    step3Intro:
      'One-time fixed builds start at €4,900 with zero mandatory retainer. Pick the closest match below.',
    budgetLabel: 'Planned one-time build budget',
    budgetOptions: [
      {
        id: 'core',
        label: '€4,900 - €6,500 (VELTOR Core)',
        scopeHint: 'Fast corporate website or dedicated ads landing page with reliable lead capture',
      },
      {
        id: 'engine',
        label: '€6,500 - €8,500 (VELTOR Vector Engine)',
        scopeHint: 'Main site + ads landing page + 4-step enquiry filter, <60s reply & direct booking',
      },
      {
        id: 'command',
        label: '€8,500 - €10,000+ (VELTOR Command)',
        scopeHint: 'Multi-market IE/US/AT-DE site + custom CRM & outreach video audit routes',
      },
      {
        id: 'under',
        label: 'Currently under €4,900',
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
    namePlaceholder: 'Ciaran Murphy',
    companyLabel: 'Company Name *',
    companyPlaceholder: 'Murphy Engineering Ltd',
    companyInferredHint: 'Suggested from your work email (editable anytime).',
    domainLabel: 'Website URL to review (optional)',
    phoneLabel: 'Business Telephone (optional)',
    phoneToggleLabel: '+ Optional: Add a phone number for urgent timelines',
    phonePlaceholder: '+353 1 ...',
    phoneHelper: 'Optional: Add only if you prefer a quick callback.',
    emailLabel: 'Work Email Address *',
    emailPlaceholder: 'name@company.ie',
    emailTypoSuggestion: (suggested) => `Did you mean ${suggested}?`,
    submitMicrocopy: 'Free & zero obligation · Reply within 1 working day from Ante Katic · EU GDPR compliant',
    fieldErrorMessages: {
      fullName: 'Please enter your full name (e.g. Ciaran Murphy).',
      company: 'Please enter your company name.',
      phone: 'Please check the phone format or leave this optional field blank.',
      workEmail: 'Please enter a valid work email (e.g. name@company.ie).',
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
      '. My details are processed to handle this pre-contractual inquiry under EU GDPR Art. 6(1)(b).',
    marketingOptInText:
      'Optional: Send me follow-up audit notes and technical updates by email (with one-click unsubscribe, EU GDPR Art. 6(1)(a) & S.I. No. 336/2011). Withdraw consent at any time.',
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
      'Know your approximate monthly inquiry volume and primary jurisdictions (IE, US, AT/DE).',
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
    body: 'We use strictly necessary storage to operate this site. Optional analytics (Microsoft Clarity) and marketing features (ad click IDs, conversion tracking) remain blocked by default until you opt in and are verified server-side via an HttpOnly cookie (S.I. No. 336/2011).',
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
    col1Title: 'VELTOR · Company Information (Ireland)',
    col1Note: 'B2B web infrastructure, campaign funnels and AI lead automation across Ireland, US and AT/DE.',
    col2Title: 'Direct Access & Jurisdiction',
    col3Title: 'Legal & Compliance (opens in new tab)',
    directAdRouteLabel: 'Isolated Campaign Funnel (/apply)',
    cookieSettings: 'Change or withdraw cookie consent',
    jurisdictionSwitchLabel: 'Switch jurisdiction',
    rightsNote: `© ${new Date().getFullYear()} VELTOR · Operated by Ante Katic, Vienna. All rights reserved.`,
  },
  legal: {
    backToSite: 'Back to VELTOR',
    imprintTitle: 'Legal Notice & Company Information (Ireland / Austrian ECG & UGB)',
    privacyTitle: 'Privacy Policy (EU GDPR & Irish Data Protection Act 2018)',
    accessibilityTitle: 'Accessibility Statement (S.I. No. 636/2023 & WCAG 2.2 AA)',
    imprintBlocks: [
      {
        heading: 'Website Operator & Statutory Disclosures (§ 5 ECG, § 25 MedienG, § 63 GewO, § 14 UGB)',
        lines: [
          `Website Operator: ${OPERATOR.owner} (${OPERATOR.brand}, EU sole trader, Vienna, Austria, serving Irish B2B clients)`,
          `Business Address: ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn}`,
          `Telephone: ${OPERATOR.phoneDisplay} (${OPERATOR.phoneLocal})`,
          `Legal & Privacy Email: ${OPERATOR.legalEmail} (Business Inquiries: ${OPERATOR.email})`,
          'Price information: All prices are net and exclude VAT. For B2B services supplied to customers in another EU Member State or outside the EU, VAT may be reverse-charged to the recipient; Austrian VAT is generally invoiced to Austrian customers. Digital services – no shipping costs.',
        ],
      },
      {
        heading: 'Regulatory Authority, Chamber Membership & Business Scope',
        lines: [
          `Trade Supervisory Authority: ${OPERATOR.authorityEn}`,
          `Chamber Membership: ${OPERATOR.chamberEn}`,
          'Applicable Trade Regulations: Austrian Trade Regulation Act (Gewerbeordnung, GewO), available at https://www.ris.bka.gv.at.',
          'Business Scope: Conception, development, and technical implementation of B2B websites, campaign landing pages, and automated lead qualification systems.',
          'Company/VAT registration: Austrian sole trader (Einzelunternehmen), VAT-exempt small business under Austrian § 6(1)(27) UStG; no Irish company registration.',
        ],
      },
      {
        heading: 'Regulatory Framework, Copyright & External Links',
        lines: [
          'Disclosures follow the European Communities (Directive 2000/31/EC) Regulations 2003 (E-Commerce Regulations, S.I. No. 68/2003) and applicable Austrian disclosure law (§ 5 ECG, § 14 UGB, § 63 GewO). Services are offered exclusively to commercial B2B entities.',
          'Copyright: All content on this website is protected by copyright and related intellectual property rights. Any reproduction or distribution beyond statutory limits requires prior written consent from the operator.',
          'External Links Liability: Despite careful content checks, the operator assumes no liability for external links. The operators of linked pages are solely responsible for their content. Upon notification of unlawful content or copyright infringement, the relevant link or content will be removed immediately (§ 17(2) ECG).',
          'Last updated: January 2027. Data categories and processing purposes: see the Privacy Policy (/privacy/ie).',
        ],
      },
    ],
    privacyBlocks: [
  {
    heading: '1. Data Controller & Scope of Processing',
    lines: [
      'This notice provides information under Articles 12, 13 and 14 of the EU GDPR (primary legal basis, as VELTOR is established in Vienna, Austria) and the Irish Data Protection Act 2018. It explains how we process personal data when you visit this website, submit an audit inquiry, schedule a 15-minute call via Cal.com, receive direct B2B outreach, or manage cookie preferences.',
      `Data Controller: ${OPERATOR.owner} (${OPERATOR.brand}), ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn}`,
      `Telephone: ${OPERATOR.phoneDisplay} · E-Mail: ${OPERATOR.legalEmail} (Privacy & Business Contact)`,
      'Data Protection Officer: No DPO is appointed because the statutory thresholds under Art. 37 EU GDPR do not apply.',
    ],
  },
  {
    heading: '2. Data Categories & Sources Processed',
    lines: [
      'Data categories we process:',
      'Contact, Company & Inquiry Data: Full name, company name, work email, optional phone number, optional website URL, sector, typical project value, timeline, package/budget fit, and estimator selections.',
      'Scheduling Data (if you book via Cal.com): Name, email, selected slot, time zone, optional phone number, and meeting notes.',
      'Contract & Billing Data (if engaged): Company name, billing address, VAT details, and payment records.',
      'Technical Security, Attribution & Consent Data: IP address (hashed for rate limiting), timestamps, browser/device metadata, the signed server-side HttpOnly consent cookie (__Host-veltor_consent_v2), and strictly necessary browser storage (veltor_consent_v2, selected region veltor_jurisdiction_v1, form progress veltor_funnel_draft_v1 only after input, and confirmation state veltor_last_submission_v1). Optional UTM/click-ID parameters are captured only after matching opt-in consent.',
      'Data Sources (Art. 14(2)(f) GDPR): We receive data directly from you (forms, emails, booking) and, for B2B outreach, from publicly available sources such as your company website, linked contact/imprint pages, and public business directories. Where data is not collected directly from you, we provide this notice at the latest with our first communication (Art. 14(3)(b) GDPR).',
      'Notice timing for indirectly collected data: We provide this notice at the latest with our first contact (Art. 14(3)(b) GDPR), and otherwise within one month of collection.',
    ],
  },
  {
    heading: '3. Lawful Bases & Purposes (EU GDPR Art. 6, Irish DPA 2018 & S.I. No. 336/2011)',
    lines: [
      'Contract & Pre-Contractual Steps (Art. 6(1)(b) GDPR): Mandatory audit form fields are required to review your inquiry and prepare a fixed-price B2B proposal. Without these details we cannot handle your inquiry. The form privacy checkbox confirms acknowledgement of this notice only.',
      'Consent (Art. 6(1)(a) GDPR & Irish ePrivacy Regulations S.I. No. 336/2011): (1) Optional follow-up emails only on explicit opt-in (with RFC-8058 one-click unsubscribe); (2) optional analytics/marketing tags (e.g. Microsoft Clarity, conversion tracking) remain blocked by default (Consent Mode v2 default denied) until explicit opt-in verified via the signed HttpOnly cookie __Host-veltor_consent_v2.',
      `Right to Withdraw Consent: You may withdraw any consent independently at any time with future effect without affecting prior lawful processing, by emailing ${OPERATOR.legalEmail}, using the unsubscribe link, or via "Change or withdraw cookie consent" in the footer.`,
      'Legal Obligation (Art. 6(1)(c) GDPR): Statutory tax and accounting retention duties upon contracting (Austrian BAO § 132 / UGB § 212) and consent proof obligations (Art. 7(1) GDPR).',
      'Legitimate Interests (Art. 6(1)(f) GDPR): Secure, reliable operation of this website, spam/bot mitigation, rate limiting, duplicate-submission protection, and relevant B2B direct communication with corporate entities (with immediate opt-out). We have documented the purpose, necessity and balancing test in a Legitimate Interests Assessment (LIA, last reviewed December 2026); you can request information about the balancing test at info@veltorweb.com.',
      'Suppression List (Art. 6(1)(c) and (f) EU GDPR): Opt-out email addresses (or their hash), domain and timestamp are retained on an internal suppression list solely to prevent re-contact and to evidence compliance; the retention period is set out below.',
      'B2B Outreach Basis (Irish ePrivacy Regulations S.I. No. 336/2011): For B2B outreach we use generic company mailboxes (e.g. info@, contact@, sales@) under the opt-out regime of Regulation 13(4). Where only a named individual address is available, we treat it as an individual subscriber and do not contact it without prior consent. Every message offers an immediate opt-out.',
    ],
  },
  {
    heading: '4. Processors, International Transfers & Retention',
    lines: [
      'Processors: Vercel Inc. (hosting & serverless API, USA — EU-US Data Privacy Framework Art. 45 & SCCs Art. 46(2)(c)), Supabase Inc. / Upstash Inc. (lead database, queue & rate limiting — Art. 28 DPA & SCCs), Cal.com Inc. (scheduling, loaded only via active 2-click action — EU-US DPF / SCCs), Loom Inc. (optional audit video embeds, loaded only via active 2-click action — USA), Microsoft Corporation (Microsoft Clarity, only after explicit opt-in — EU-US DPF / SCCs), and Resend Inc. (transactional email). Internal real-time operator alerts via Telegram FZ-LLC transmit only internal reference IDs without personal data (e.g. "New inquiry #1042"); no name, email, phone, IP address or message content is sent. No AVV or SCCs with Telegram are claimed; any personal data remains in our own systems. We never sell your data.',
      'Retention: Security/rate-limit logs are kept briefly (10 minutes to max. 30 days); consent cookies up to 180 days; inquiry records without contract max. 12 months after concluding communication; unused B2B outreach contacts without reply or engagement are deleted within 6 months of first contact; statutory contract/accounting records for 7 years under Austrian law (§ 132 BAO / § 212 UGB). Suppression-list entries (email or hash, domain, timestamp) are retained solely to prevent re-contact and to meet statutory evidence obligations (Art. 6(1)(c) and (f) GDPR; Art. 21(3) GDPR). Retention lasts no longer than the suppression interest or the statutory evidence periods; the entry is then deleted.',
    ],
  },
  {
    heading: '5. Automated Decision-Making, EU AI Act Art. 50, Rights & Supervisory Authorities',
    lines: [
      'No automated decision-making or profiling producing legal or similarly significant effects (Art. 22 EU GDPR) takes place, and no AI chatbot is active on this website. Every inquiry is reviewed personally by Ante Katic.',
      `Your Rights: Access, rectification, erasure, restriction, data portability, consent withdrawal, and objection to legitimate-interest processing including B2B direct marketing (Art. 15–21 EU GDPR). Contact ${OPERATOR.legalEmail} or reply "no" / "opt out" to any email to exercise any right.`,
      'Complaint to the DPC: You have the right to lodge a complaint directly with the Data Protection Commission (DPC), 21 Fitzwilliam Square South, Dublin 2, D02 RD28, Ireland (https://www.dataprotection.ie), or with any other supervisory authority, in particular in the EU Member State of your residence, workplace or the place of the alleged infringement (Art. 77 GDPR).',
      'Supervisory Authorities: Irish Data Protection Commission (DPC), 21 Fitzwilliam Square South, Dublin 2, D02 RD28, Ireland (https://www.dataprotection.ie); Lead EU Supervisory Authority (Austria): Österreichische Datenschutzbehörde (DSB), Barichgasse 40–42, 1030 Vienna, Austria, Tel. +43 1 52 152-0, dsb@dsb.gv.at (https://www.dsb.gv.at).',
    ],
  },
  {
    heading: '6. Right to Object to Direct Marketing (Art. 21(4) GDPR)',
    emphasis: 'objection',
    lines: [
      'You have the right to object at any time to the processing of your personal data for direct marketing purposes; this also applies to profiling insofar as it is connected with such direct marketing (Art. 21(2) and (4) GDPR).',
      `On objection, your data will no longer be processed for these purposes (Art. 21(3) GDPR). A short email to ${OPERATOR.legalEmail} or replying "NO" / "OPT OUT" to any of our messages is sufficient.`,
    ],
  },
  {
    heading: '7. Automated Reading of Publicly Accessible Company Websites (LLM-Assisted Review)',
    lines: [
      'Purpose: In the course of B2B acquisition we automatically read and review publicly accessible company websites, with LLM assistance, for market and relevance indicators (e.g. target market US/IE/AT/DE, legal form, publicly visible form and conversion characteristics) and to prepare factual B2B outreach drafts.',
      'Data processed: publicly accessible website text, imprint and contact pages, footer information, and—where used to assist with drafting replies—business details from the relevant B2B correspondence. No special-category personal data (Art. 9 GDPR) is processed, and no automated decision-making or profiling producing legal or similarly significant effects within the meaning of Art. 22 GDPR takes place.',
      'Recipients / processors (Art. 28 GDPR): Groq, Inc. (USA) for GroqCloud Services under the GroqCloud Services Data Processing Addendum (effective 15 October 2025) and Google Cloud EMEA Limited / Google LLC (USA) for the Gemini API under the paid Google Cloud tier governed by the Google Cloud Data Processing Addendum (CDPA, last modified 15 December 2026), depending on the selected model. Both processors process customer data solely on our documented instructions to provide their cloud services (no sale or sharing for third-party advertising).',
      'International transfers (USA) & copies of safeguards (Art. 13/14(1)(f), Art. 45, 46 GDPR): For Google LLC the EU-US Data Privacy Framework applies as an Alternative Transfer Solution (Art. 45 GDPR; details at https://cloud.google.com/terms/alternative-transfer-solution), with the EU Standard Contractual Clauses (https://cloud.google.com/terms/sccs/eu-c2p) as fallback. For Groq, Inc. the EU Standard Contractual Clauses under Commission Implementing Decision (EU) 2021/914 apply (Art. 46(2)(c) GDPR, Module 2 Controller-to-Processor and Module 3) together with a Transfer Impact Assessment; no DPF certification is claimed for Groq. Information on transfer safeguards and copies of the applicable SCCs are available on request via info@veltorweb.com. Current subprocessor lists: https://trust.groq.com/subprocessors (Groq) and https://cloud.google.com/terms/subprocessors (Google Cloud).',
      'Retention & deletion at cloud processors: Processing occurs solely for the duration of the request or active service agreement; upon deletion instruction or termination, data is deleted under the applicable DPA as soon as reasonably practicable and within a maximum of 180 days (following up to a 30-day recovery window under the Google CDPA; isolated backups and statutory retention duties excluded).',
      'Legal basis: Art. 6(1)(f) GDPR (legitimate interest in relevant B2B communication). You may object at any time under Art. 21 GDPR (see section 6).',
    ],
  },
  {
    heading: '8. Private Client Onboarding Portal (/onboarding/...) & Media Uploads',
    lines: [
      'Purpose & Access: For engaged or active B2B website projects we provide an unlinked client onboarding portal protected by a signed invite token (HMAC) so clients can submit required legal disclosures, company details, offer briefs, team profiles, and media files.',
      'Data Categories Processed: Statutory company and legal notice details (legal name, legal form, representatives, address, contact details, VAT/CRO/Companies House numbers, regulators, insurance), tech stack and hosting details, team/contact profiles (name, title, role, qualifications, short bio), reference projects, approved testimonials, and uploaded files (logos, photos, videos, PDFs including embedded file/EXIF metadata) or optional external cloud links.',
      'Legal Basis & Third-Party Media Responsibility: Processing is carried out for pre-contractual steps and contract performance (Art. 6(1)(b) GDPR). Where a client uploads personal data or images of third parties (such as staff portraits or client testimonials), the client remains responsible for having obtained valid prior consent and providing required notices to those individuals, and confirms this explicitly before submission.',
      'Storage, Security & Zero Tracking: No analytics or marketing scripts (including Microsoft Clarity) are loaded on /onboarding/.... Structured submissions are stored in our access-restricted Supabase Postgres database (Row Level Security); uploaded files are transferred via short-lived server-signed upload URLs into a private, non-public Supabase Storage bucket (veltor-onboarding-assets). After invite verification, the token is held in a strictly necessary HttpOnly cookie (veltor_onboarding_session, SameSite=Strict) and removed from the address bar. To prevent data loss while completing the form, the portal uses strictly necessary browser storage (localStorage: veltor_onboarding_draft_v2_* under S.I. No. 336/2011), cleared on submission, automatically expired after 14 days, and removable anytime via "Clear draft".',
      'Retention: Uploaded raw media files (photos, videos, logos) in the private onboarding storage bucket are deleted within 90 days after final website handover/project completion (or promptly if a project does not proceed). Structured project and contract records remain subject to the general retention periods in section 4 (7 years for statutory tax/accounting records under Austrian law).',
    ],
  },
],
    accessibilityBlocks: [
      {
        heading: 'Conformance Standard',
        lines: [
          'This website aims to meet WCAG 2.2 Level AA, aligned with the European Accessibility Act and S.I. No. 636/2023 (Ireland). A full external audit has not yet been completed.',
          'Last updated: January 2027.',
          'Known limitations: captions for the demo video are pending; third-party embeds (Cal.com, Loom) may have their own accessibility limitations; full screen-reader testing is pending. Alternative contact routes: email and telephone.',
        ],
      },
      {
        heading: 'Feedback & Enforcement',
        lines: [
          `Report accessibility issues to ${OPERATOR.legalEmail} or by telephone on ${OPERATOR.phoneDisplay}. We aim to acknowledge within 2 working days and to answer within 10 working days.`,
          'Feedback privacy: your message (name, email address, content) is processed solely to handle your accessibility report under Art. 6(1)(f) GDPR and deleted 6 months after completion unless a statutory retention obligation applies.',
          'National enforcement context: Competition and Consumer Protection Commission (CCPC) / National Disability Authority (NDA) guidance under S.I. No. 636/2023.',
        ],
      },
    ],
  },
};
