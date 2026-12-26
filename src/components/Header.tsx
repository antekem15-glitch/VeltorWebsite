import type { MouseEvent } from 'react';
import { nextEnabledJurisdiction, type JurisdictionId, type OfferVariantCopy } from '../config/offerVariants';
import { OPERATOR, type ContentBundle } from '../i18n/shared';
import type { LandingMode } from '../utils/attribution';
import { scrollToSection } from '../utils/scrollToSection';
import JurisdictionSwitcher from './JurisdictionSwitcher';

interface HeaderProps {
  mode: LandingMode;
  jurisdiction: JurisdictionId;
  onSelectJurisdiction: (next: JurisdictionId) => void;
  t: ContentBundle;
  variant: OfferVariantCopy;
  onJumpToFunnel: () => void;
  /** On legal/standalone pages use "/" so section links navigate back to the home page. */
  navHrefPrefix?: string;
}

export default function Header({
  mode,
  jurisdiction,
  onSelectJurisdiction,
  t,
  variant,
  onJumpToFunnel,
  navHrefPrefix = '',
}: HeaderProps) {
  const regionShort = jurisdiction === 'dach' ? 'DE' : jurisdiction === 'ie' ? 'IE' : 'US';

  if (mode === 'CAMPAIGN_LANDING_PAGE') {
    return (
      <header className="sticky top-0 z-40 border-b border-brass/35 bg-basalt">
        <div className="mx-auto flex min-h-[66px] max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-8">
          <a
            href={jurisdiction === 'dach' ? '/' : `/?region=${jurisdiction}`}
            aria-label={`${OPERATOR.brand} Home`}
            className="flex min-h-[44px] min-w-0 items-center gap-3 text-chalk no-underline transition-opacity duration-150 hover:opacity-90"
          >
            <img
              src="/favicon.svg"
              alt=""
              width={32}
              height={32}
              className="h-8 w-8 shrink-0 border border-brass/70"
            />
            <div className="min-w-0">
              <span className="block font-display text-sm font-extrabold leading-snug tracking-[0.2em] text-chalk">
                {OPERATOR.brand}
              </span>
              <span className="hidden truncate text-xs leading-snug text-chalk-muted sm:block">
                {variant.authoritySubline}
              </span>
            </div>
          </a>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden sm:block">
              <JurisdictionSwitcher
                jurisdiction={jurisdiction}
                onSelect={onSelectJurisdiction}
                ariaLabel={t.footer.jurisdictionSwitchLabel}
                tone="dark"
              />
            </div>

            <button
              type="button"
              onClick={() => onSelectJurisdiction(nextEnabledJurisdiction(jurisdiction))}
              aria-label={`${regionShort} – ${t.footer.jurisdictionSwitchLabel}`}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border border-basalt-rule px-2.5 font-mono-num text-xs font-semibold text-brass sm:hidden"
            >
              {regionShort}
            </button>

            <button
              type="button"
              onClick={onJumpToFunnel}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap bg-brass px-3.5 text-xs font-bold text-basalt transition-colors duration-150 hover:bg-brass-hover sm:px-4"
            >
              {t.nav.campaignTopBarCta}
            </button>
          </div>
        </div>
      </header>
    );
  }

  const handleSectionLink = (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (scrollToSection(sectionId)) {
      e.preventDefault();
      window.history.replaceState(null, '', `#${sectionId}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-brass/35 bg-basalt">
      <div className="mx-auto flex h-[60px] max-w-7xl flex-nowrap items-center justify-between gap-3 px-4 py-1.5 sm:h-[70px] sm:px-6 lg:px-8">
        <a
          href="/"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-chalk no-underline sm:gap-3"
        >
          <img
            src="/favicon.svg"
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 shrink-0 border border-brass/75 sm:h-[34px] sm:w-[34px]"
          />
          <div>
            <span className="block font-display text-[15px] font-extrabold leading-snug tracking-[0.22em] text-chalk">
              {OPERATOR.brand}
            </span>
            <span className="mt-0.5 hidden max-w-[340px] truncate text-xs leading-snug text-chalk-dim xl:block">
              {variant.authoritySubline}
            </span>
          </div>
        </a>

        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          <a
            href={`${navHrefPrefix}#proof`}
            onClick={(e) => handleSectionLink(e, 'proof')}
            className="inline-flex min-h-[24px] shrink-0 items-center whitespace-nowrap text-[13px] font-semibold tracking-wide text-chalk-muted transition-colors duration-150 hover:text-chalk"
          >
            {t.nav.proof}
          </a>
          <a
            href={`${navHrefPrefix}#sectors`}
            onClick={(e) => handleSectionLink(e, 'sectors')}
            className="inline-flex min-h-[24px] shrink-0 items-center whitespace-nowrap text-[13px] font-semibold tracking-wide text-chalk-muted transition-colors duration-150 hover:text-chalk"
          >
            {t.nav.sectors}
          </a>
          <a
            href={`${navHrefPrefix}#packages`}
            onClick={(e) => handleSectionLink(e, 'packages')}
            className="inline-flex min-h-[24px] shrink-0 items-center whitespace-nowrap text-[13px] font-semibold tracking-wide text-chalk-muted transition-colors duration-150 hover:text-chalk"
          >
            {t.nav.solutions}
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <div className="hidden sm:block">
            <JurisdictionSwitcher
              jurisdiction={jurisdiction}
              onSelect={onSelectJurisdiction}
              ariaLabel={t.footer.jurisdictionSwitchLabel}
              tone="dark"
            />
          </div>

          <button
            type="button"
            onClick={onJumpToFunnel}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap bg-ivory px-3.5 text-xs font-bold text-basalt transition-colors duration-150 hover:bg-brass sm:px-5 sm:text-[13px]"
          >
            <span className="sm:hidden">{t.nav.auditCtaShort}</span>
            <span className="hidden sm:inline">{t.nav.auditCta}</span>
          </button>
        </div>
      </div>

      <nav
        aria-label="Mobile section navigation"
        className="flex h-[46px] items-stretch border-t border-basalt-rule bg-basalt-plaque md:hidden"
      >
        <div className="flex min-w-0 flex-1 items-stretch">
          <a
            href={`${navHrefPrefix}#proof`}
            onClick={(e) => handleSectionLink(e, 'proof')}
            className="flex min-h-[44px] flex-1 items-center justify-center whitespace-nowrap border-l border-basalt-rule px-1 text-xs font-semibold tracking-tight text-chalk-muted transition-colors duration-150 first:border-l-0 hover:bg-basalt hover:text-chalk focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-brass min-[360px]:tracking-normal sm:text-xs"
          >
            {t.nav.proofMobile}
          </a>
          <a
            href={`${navHrefPrefix}#sectors`}
            onClick={(e) => handleSectionLink(e, 'sectors')}
            className="flex min-h-[44px] flex-1 items-center justify-center whitespace-nowrap border-l border-basalt-rule px-1 text-xs font-semibold tracking-tight text-chalk-muted transition-colors duration-150 hover:bg-basalt hover:text-chalk focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-brass min-[360px]:tracking-normal sm:text-xs"
          >
            {t.nav.sectorsMobile}
          </a>
          <a
            href={`${navHrefPrefix}#packages`}
            onClick={(e) => handleSectionLink(e, 'packages')}
            className="flex min-h-[44px] flex-1 items-center justify-center whitespace-nowrap border-l border-basalt-rule px-1 text-xs font-semibold tracking-tight text-chalk-muted transition-colors duration-150 hover:bg-basalt hover:text-chalk focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-brass min-[360px]:tracking-normal sm:text-xs"
          >
            {t.nav.solutionsMobile}
          </a>
        </div>
        <button
          type="button"
          onClick={() => onSelectJurisdiction(nextEnabledJurisdiction(jurisdiction))}
          aria-label={`${regionShort} – ${t.footer.jurisdictionSwitchLabel}`}
          className="inline-flex min-h-[44px] min-w-[50px] shrink-0 items-center justify-center gap-1 border-l border-basalt-rule px-2.5 font-mono-num text-xs font-semibold text-brass transition-colors duration-150 hover:bg-basalt hover:text-brass-hover focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-brass sm:hidden"
        >
          <span>{regionShort}</span>
          <span aria-hidden="true">&darr;</span>
        </button>
      </nav>
    </header>
  );
}
