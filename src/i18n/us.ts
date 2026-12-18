import { IE_CONTENT } from './ie';
import { OPERATOR, type ContentBundle } from './shared';

// Hinweis: Kopiere für hero/estimator/proofMatrix/offerStack/funnel/thankYou/cookie/footer
// deine bestehende ie.ts, benenne IE_CONTENT -> US_CONTENT um und stelle Preise auf $ um.
// Hier ist der fertige US-Rechts- & Privacy-Block (CAN-SPAM + EU GDPR/DSB):
export const US_LEGAL_BLOCKS: ContentBundle['legal'] = {
  backToSite: 'Back to VELTOR',
  imprintTitle: 'Legal Notice & Business Information (USA / International)',
  privacyTitle: 'Privacy Policy (US B2B, CAN-SPAM Act & EU GDPR)',
  accessibilityTitle: 'Accessibility Statement (ADA / WCAG 2.2 AA)',
  imprintBlocks: [
    {
      heading: 'Operator & Business Details',
      lines: [
        `Operator: ${OPERATOR.owner} (${OPERATOR.brand})`,
        `Principal Address: ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn}`,
        `Telephone: ${OPERATOR.phoneDisplay}`,
        `Business & Legal Contact: ${OPERATOR.email}`,
      ],
    },
    {
      heading: 'Services & Commercial Scope',
      lines: [
        'VELTOR provides custom B2B web infrastructure, high-speed campaign landing pages, and automated lead pre-qualification systems strictly to businesses and corporate entities.',
        'All custom builds are scoped as one-time fixed-fee projects; ongoing maintenance is offered separately under an optional agreement.',
      ],
    },
  ],
  privacyBlocks: [
    {
      heading: '1. Data Controller & Scope of This Notice',
      lines: [
        'This privacy notice explains how we collect, use, store, and protect personal data when you visit this website, submit a website audit inquiry, book a 15-minute call via Cal.com, receive direct B2B outreach from us, or manage cookie preferences.',
        `Data Controller: ${OPERATOR.owner} (${OPERATOR.brand}), ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn}. There are no joint controllers for this website.`,
        `Telephone: ${OPERATOR.phoneDisplay} · Privacy & Business Contact: ${OPERATOR.email}`,
        'Because VELTOR is headquartered in Vienna, Austria, processing is also subject to the EU General Data Protection Regulation (EU GDPR) alongside applicable U.S. federal and state commercial rules (including the CAN-SPAM Act).',
      ],
    },
    {
      heading: '2. Categories & Sources of Personal Data',
      lines: [
        'Inquiry & Business Contact Data (collected directly from you): Full name, company name, work email, optional phone number, optional website URL, sector, typical project value, timeline, package/budget fit, and estimator selections.',
        'Scheduling Data (if you book via Cal.com): Name, email, selected slot, time zone, optional phone number, and meeting notes.',
        'Contract & Billing Data (if engaged): Company name, billing address, tax/VAT details, and payment records.',
        'B2B Outreach Data (from public business sources): Where we contact U.S. businesses directly about relevant B2B services, we obtain business contact details (company name, website, public role/name, and work email) from your company’s public website or business directories.',
        'Technical Security, Attribution & Consent Data: Hashed IP address (used for rate limiting), timestamps, browser/device metadata, UTM/click parameters where present, and the signed server-side HttpOnly consent cookie (__Host-veltor_consent_v2).',
        'No Sensitive or Children’s Data: We do not knowingly collect sensitive personal information, protected health information (PHI), or personal information from children under 13.',
      ],
    },
    {
      heading: '3. Purposes, How We Use Data & CAN-SPAM Compliance',
      lines: [
        'Reviewing Inquiries & Proposals: Mandatory fields in the audit form are used to review your website, assess project fit, and prepare a fixed-price B2B proposal.',
        'Direct B2B Email Outreach (CAN-SPAM Act): Commercial outreach emails include accurate sender identification, non-deceptive subject lines, our valid physical postal address in Vienna, Austria, and a working opt-out mechanism. Opt-out requests are honored promptly and well within the 10-business-day CAN-SPAM window by placing the address on our global suppression list.',
        'Cookies & Optional Analytics: Optional analytics and conversion scripts (such as Microsoft Clarity) remain blocked by default until you opt in via the cookie banner, verified server-side via the signed HttpOnly cookie __Host-veltor_consent_v2.',
        'No Sale or Sharing for Third-Party Marketing: We never sell your personal information, rent it, or share it with third parties for their own cross-context behavioral advertising or marketing purposes.',
      ],
    },
    {
      heading: '4. Service Providers, Security & Retention',
      lines: [
        'Service Providers (we only disclose data to infrastructure vendors operating on our behalf or where required by law, such as court order or fraud prevention):',
        '• Vercel Inc. (USA — hosting & serverless API routes).',
        '• Supabase Inc. / Upstash Inc. (EU/USA — optional encrypted lead database & rate-limiting queues).',
        '• Cal.com Inc. (USA — optional 15-minute call scheduling).',
        '• Resend Inc. / Make (USA/EU — optional transactional email or CRM routing).',
        '• Microsoft Corporation (Microsoft Clarity — USA, only after explicit opt-in).',
        '• Telegram FZ-LLC (internal real-time operator alerts, if enabled — non-personal reference IDs or secured under Art. 46 SCCs).',
        'Security Measures: Data is transmitted over encrypted HTTPS/TLS connections. Access to backend systems is protected by authentication and two-factor authentication, and rate-limit IP addresses are hashed.',
        'Retention: Security/rate-limit logs are kept for 10 minutes up to 30 days; consent cookies up to 180 days; inquiry records without a contract for a maximum of 12 months after communication ends; contract and accounting records for 7 years under Austrian law (§ 132 BAO / § 212 UGB).',
      ],
    },
    {
      heading: '5. Your Rights, External Links & Supervisory Authority',
      lines: [
        `Your Rights: You may request access to, correction of, or deletion of your personal information, or opt out of B2B outreach at any time by emailing ${OPERATOR.email} or replying "no" / "opt out" to any email.`,
        'Links to Other Websites: This privacy notice applies only to this website. If you follow a link to an external website or service (such as Cal.com), please review that service’s own privacy notice.',
        'Lead Supervisory Authority (Austria / EU): Österreichische Datenschutzbehörde (DSB), Barichgasse 40–42, 1030 Vienna, Austria, Tel. +43 1 52 152-0, dsb@dsb.gv.at (https://www.dsb.gv.at).',
        'Updates: This notice is reviewed annually. Last updated: December 2026.',
      ],
    },
  ],
  accessibilityBlocks: [
    {
      heading: 'Conformance Status',
      lines: [
        'This website is built to align with WCAG 2.2 Level AA accessibility standards.',
        'Implemented measures include dynamic lang attributes, a skip-to-content link, >= 4.5:1 contrast, visible keyboard focus, click alternatives without drag requirements, and labeled form controls.',
      ],
    },
    {
      heading: 'Feedback',
      lines: [`Report accessibility barriers to ${OPERATOR.email} or call ${OPERATOR.phoneDisplay}.`],
    },
  ],
};

export const US_CONTENT: ContentBundle = {
  ...IE_CONTENT,
  metaTitle: 'VELTOR | Fast B2B Websites, Landing Pages & Automated Inquiry Filtering (USA)',
  metaDescription:
    'Fast mobile websites (under 1.5 s), dedicated Google and Meta Ads landing pages, and automated inquiry filtering in under 60 seconds from $4,900 one-time build for US firms.',
  legal: US_LEGAL_BLOCKS,
};