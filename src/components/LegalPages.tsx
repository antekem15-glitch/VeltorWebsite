import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { JurisdictionId } from '../config/offerVariants';
import { JURISDICTIONS, OPERATOR, type ContentBundle } from '../i18n/shared';
import type { LandingMode } from '../utils/attribution';
import CookieBanner from './CookieBanner';
import JurisdictionSwitcher from './JurisdictionSwitcher';
import LegalFooter from './LegalFooter';
import SkipLink from './SkipLink';

export type LegalPageType = 'imprint' | 'privacy' | 'accessibility';

interface LegalPagesProps {
  pageType: LegalPageType;
  jurisdiction: JurisdictionId;
  t: ContentBundle;
  onChangeJurisdiction: (next: JurisdictionId) => void;
  mode: LandingMode;
}

export default function LegalPages({
  pageType,
  jurisdiction,
  t,
  onChangeJurisdiction,
  mode,
}: LegalPagesProps) {
  const activeJur = JURISDICTIONS.find((j) => j.id === jurisdiction) || JURISDICTIONS[0];
  const [cookieOpenCount, setCookieOpenCount] = useState(0);

  const title =
    pageType === 'imprint'
      ? t.legal.imprintTitle
      : pageType === 'privacy'
      ? t.legal.privacyTitle
      : t.legal.accessibilityTitle;

  const blocks =
    pageType === 'imprint'
      ? t.legal.imprintBlocks
      : pageType === 'privacy'
      ? t.legal.privacyBlocks
      : t.legal.accessibilityBlocks;

  useEffect(() => {
    document.documentElement.lang = activeJur.lang;
    document.title = `${title} | ${OPERATOR.brand}`;
  }, [activeJur.lang, title]);

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SkipLink label={t.skipToContent} />
      <header className="border-b border-stone-rule bg-ivory-paper">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <a
            href={`/?region=${jurisdiction}`}
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-extrabold text-ink hover:text-brass-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.legal.backToSite}</span>
          </a>

          <JurisdictionSwitcher
            jurisdiction={jurisdiction}
            onSelect={onChangeJurisdiction}
            ariaLabel={t.footer.jurisdictionSwitchLabel}
          />
        </div>
      </header>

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
