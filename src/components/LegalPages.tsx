import { useEffect, useState } from 'react';
import type { JurisdictionId, OfferVariantCopy } from '../config/offerVariants';
import { OPERATOR, type ContentBundle } from '../i18n/shared';
import type { LandingMode } from '../utils/attribution';
import CookieBanner from './CookieBanner';
import Header from './Header';
import LegalFooter from './LegalFooter';
import SkipLink from './SkipLink';

export type LegalPageType = 'imprint' | 'privacy' | 'accessibility';

interface LegalPagesProps {
  pageType: LegalPageType;
  jurisdiction: JurisdictionId;
  t: ContentBundle;
  onChangeJurisdiction: (next: JurisdictionId) => void;
  mode: LandingMode;
  variant: OfferVariantCopy;
  onJumpToFunnel: () => void;
}

export default function LegalPages({
  pageType,
  jurisdiction,
  t,
  onChangeJurisdiction,
  mode,
  variant,
  onJumpToFunnel,
}: LegalPagesProps) {
  const [cookieOpenCount, setCookieOpenCount] = useState(0);
  const [dachLegal, setDachLegal] = useState<Pick<
    ContentBundle['legal'],
    'imprintBlocks' | 'privacyBlocks' | 'accessibilityBlocks'
  > | null>(null);

  useEffect(() => {
    if (jurisdiction !== 'dach' || dachLegal) return;
    let active = true;
    void import('../i18n/dachLegal').then((mod) => {
      if (active) setDachLegal(mod.DACH_LEGAL_BLOCKS);
    });
    return () => {
      active = false;
    };
  }, [jurisdiction, dachLegal]);

  const isUkPrivacyPath =
    typeof window !== 'undefined' &&
    /^\/(datenschutz|privacy-policy|privacy)\/uk\/?$/i.test(window.location.pathname);

  const ukPrivacyBlocks: ContentBundle['legal']['privacyBlocks'] = [
    {
      heading: '1. Controller & UK GDPR Scope',
      lines: [
        `${OPERATOR.brand} — Operated by ${OPERATOR.owner}, ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn}. Email: ${OPERATOR.legalEmail}.`,
        'This privacy notice applies to UK business visitors, prospects, and clients under the UK GDPR, the Data Protection Act 2018, and the Privacy and Electronic Communications Regulations (PECR).',
      ],
    },
    {
      heading: '2. Categories of Data & Lawful Bases',
      lines: [
        'Pre-contractual & Onboarding Data (Art. 6(1)(b) UK GDPR): Company details, address, contact email, website brief, and files submitted via the private onboarding portal (/onboarding/...).',
        'Private Corporate Naming Generator (/namen): Inputs are transmitted over HTTPS to AI providers (Google Gemini / Groq, US) to generate suggestions and are neither stored nor logged on VELTOR servers. Local draft and favourites storage remains inside your browser session (sessionStorage).',
        'Technical Security & Rate Limiting (Art. 6(1)(f) UK GDPR): Hashed IP addresses for abuse prevention and strictly necessary HttpOnly session cookies (veltor_onboarding_session, veltor_naming_session).',
      ],
    },
    {
      heading: '3. Client Onboarding Storage & Local Drafts',
      lines: [
        'No analytics or marketing scripts are loaded on /onboarding/... or /namen. Submitted onboarding records are stored in access-restricted Supabase Postgres (Row Level Security), and uploaded files are stored in a private Supabase Storage bucket (veltor-onboarding-assets).',
        'To prevent accidental data loss across tab reloads, /onboarding/... stores a strictly necessary local draft in browser localStorage (veltor_onboarding_draft_v2_*) which automatically expires after 14 days and can be cleared immediately via the "Clear draft" button.',
      ],
    },
    {
      heading: '4. Your UK GDPR Rights & Supervisory Authority (ICO)',
      emphasis: 'objection',
      lines: [
        'You have the right to access, rectify, erase, restrict, or port your personal data, and to object to processing based on legitimate interests (Art. 21 UK GDPR) by emailing info@veltorweb.com.',
        'UK Supervisory Authority: Information Commissioner’s Office (ICO), Wycliffe House, Water Lane, Wilmslow, Cheshire, SK9 5AF, United Kingdom (https://ico.org.uk).',
      ],
    },
  ];

  const title =
    pageType === 'imprint'
      ? t.legal.imprintTitle
      : pageType === 'privacy'
      ? isUkPrivacyPath
        ? 'Privacy Policy (United Kingdom — UK GDPR & PECR)'
        : t.legal.privacyTitle
      : t.legal.accessibilityTitle;

  const legalSource = jurisdiction === 'dach' && dachLegal ? dachLegal : t.legal;
  const blocks =
    pageType === 'imprint'
      ? legalSource.imprintBlocks
      : pageType === 'privacy'
      ? isUkPrivacyPath
        ? ukPrivacyBlocks
        : legalSource.privacyBlocks
      : legalSource.accessibilityBlocks;

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SkipLink label={t.skipToContent} />
      <Header
        mode={mode}
        jurisdiction={jurisdiction}
        onSelectJurisdiction={onChangeJurisdiction}
        t={t}
        variant={variant}
        onJumpToFunnel={onJumpToFunnel}
        navHrefPrefix="/"
      />

      <main id="main-content" className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <article className="border-2 border-basalt bg-ivory-paper p-6 sm:p-10">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{title}</h1>

          <div className="mt-8 space-y-6 border-t border-stone-rule pt-6">
            {blocks.map((block) => (
              <section
                key={block.heading}
                className={
                  block.emphasis === 'objection'
                    ? 'border-l-4 border-brass bg-brass-soft/50 p-4'
                    : undefined
                }
              >
                <h2 className="text-base font-extrabold text-ink">{block.heading}</h2>
                <div className="mt-2 space-y-1.5 text-sm leading-relaxed text-body">
                  {block.lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-8 space-y-1.5 border-t border-stone-rule pt-6 text-sm text-body">
            <p>
              {jurisdiction === 'dach'
                ? 'Kontakt (Impressum & Datenschutz): '
                : 'Legal & Privacy Contact: '}
              <a
                href={`mailto:${OPERATOR.legalEmail}`}
                className="font-bold text-brass-ink underline hover:text-ink"
              >
                {OPERATOR.legalEmail}
              </a>
              {' · '}
              <a
                href={OPERATOR.phoneHref}
                className="font-bold text-brass-ink underline hover:text-ink"
              >
                {OPERATOR.phoneDisplay}
              </a>
            </p>
            <p>
              {jurisdiction === 'dach' ? 'Geschäftliche Projektanfragen: ' : 'Business Inquiries: '}
              <a
                href={`mailto:${OPERATOR.email}`}
                className="font-bold text-brass-ink underline hover:text-ink"
              >
                {OPERATOR.email}
              </a>
            </p>
          </div>
        </article>
      </main>

      <LegalFooter
        mode={mode}
        jurisdiction={jurisdiction}
        onSelectJurisdiction={onChangeJurisdiction}
        t={t}
        onOpenCookieSettings={() => setCookieOpenCount((c) => c + 1)}
      />

      {/* Same consent dialog as the main page, mounted only when the footer button opens it. */}
      {cookieOpenCount > 0 && (
        <CookieBanner
          jurisdiction={jurisdiction}
          t={t}
          forceOpenCount={cookieOpenCount}
        />
      )}
    </div>
  );
}
