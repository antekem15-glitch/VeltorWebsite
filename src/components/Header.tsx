import { ArrowDownRight } from 'lucide-react';
import type { JurisdictionId, OfferVariantCopy } from '../config/offerVariants';
import { OPERATOR, type ContentBundle } from '../i18n/shared';
import type { LandingMode } from '../utils/attribution';
import JurisdictionSwitcher from './JurisdictionSwitcher';

interface HeaderProps {
  mode: LandingMode;
  jurisdiction: JurisdictionId;
  onSelectJurisdiction: (next: JurisdictionId) => void;
  t: ContentBundle;
  variant: OfferVariantCopy;
  onJumpToFunnel: () => void;
}

export default function Header({
  mode,
  jurisdiction,
  onSelectJurisdiction,
  t,
  variant,
  onJumpToFunnel,
}: HeaderProps) {
  if (mode === 'CAMPAIGN_LANDING_PAGE') {
    return (
      <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-obsidian/95 backdrop-blur-md">
        <div className="veltor-accent-bar h-[2px] w-full" aria-hidden="true" />
        <div className="mx-auto flex min-h-[62px] max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-8">
          <a
            href={`/?region=${jurisdiction}`}
            aria-label={`${OPERATOR.brand} Home`}
            className="flex min-h-[44px] min-w-0 items-center gap-3 text-white no-underline transition-opacity duration-150 hover:opacity-90"
          >
            <img
              src="/favicon.svg"
              alt=""
              aria-hidden="true"
              width={32}
              height={32}
              className="h-8 w-8 shrink-0 rounded-sm border border-slate-700/80"
            />
            <div className="min-w-0">
              <span className="block font-display text-sm font-bold leading-snug tracking-[0.14em] text-white">
                {OPERATOR.brand}
              </span>
              <span className="hidden truncate text-xs leading-snug text-slate-300 sm:block">
                {variant.authoritySubline}
              </span>
            </div>
          </a>

          <div className="flex shrink-0 items-center gap-2.5">
            <JurisdictionSwitcher
              jurisdiction={jurisdiction}
              onSelect={onSelectJurisdiction}
              ariaLabel={t.footer.jurisdictionSwitchLabel}
              tone="dark"
            />

            <button
              type="button"
              onClick={onJumpToFunnel}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm bg-accent-bright px-4 text-xs font-bold text-obsidian transition-colors duration-150 hover:bg-sky-300"
            >
              <span>{t.nav.campaignTopBarCta}</span>
              <ArrowDownRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-obsidian/95 backdrop-blur-md">
      <div className="veltor-accent-bar h-[2px] w-full" aria-hidden="true" />
      <div className="mx-auto flex min-h-[70px] max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <a
          href="/"
          className="flex shrink-0 items-center gap-3 whitespace-nowrap text-white no-underline"
        >
          <img
            src="/favicon.svg"
            alt=""
            aria-hidden="true"
            width={36}
            height={36}
            className="h-9 w-9 shrink-0 rounded-sm border border-slate-700/80"
          />
          <div>
            <span className="block font-display text-base font-bold leading-snug tracking-[0.14em] text-white">
              {OPERATOR.brand}
            </span>
            <span className="mt-0.5 hidden text-xs leading-snug text-slate-300 xl:block">
              {variant.authoritySubline}
            </span>
          </div>
        </a>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
          <a
            href="#proof"
            className="shrink-0 whitespace-nowrap text-sm font-medium text-slate-300 transition-colors duration-150 hover:text-white"
          >
            {t.nav.proof}
          </a>
          <a
            href="#architecture"
            className="shrink-0 whitespace-nowrap text-sm font-medium text-slate-300 transition-colors duration-150 hover:text-white"
          >
            {t.nav.solutions}
          </a>
          <a
            href="#process"
            className="shrink-0 whitespace-nowrap text-sm font-medium text-slate-300 transition-colors duration-150 hover:text-white"
          >
            {t.nav.process}
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <JurisdictionSwitcher
            jurisdiction={jurisdiction}
            onSelect={onSelectJurisdiction}
            ariaLabel={t.footer.jurisdictionSwitchLabel}
            tone="dark"
          />

          <button
            type="button"
            onClick={onJumpToFunnel}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm bg-accent-bright px-3.5 text-xs font-bold text-obsidian transition-colors duration-150 hover:bg-sky-300 sm:px-4 sm:text-sm"
          >
            <span className="sm:hidden">{t.nav.auditCtaShort}</span>
            <span className="hidden sm:inline">{t.nav.auditCta}</span>
            <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Compact mobile section jump bar below md breakpoint */}
      <nav
        aria-label="Mobile section navigation"
        className="flex items-center gap-5 overflow-x-auto border-t border-slate-800/80 bg-obsidian-surface px-4 py-1 md:hidden"
      >
        <a
          href="#proof"
          className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap text-xs font-semibold text-slate-300 hover:text-white"
        >
          {t.nav.proof}
        </a>
        <a
          href="#architecture"
          className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap text-xs font-semibold text-slate-300 hover:text-white"
        >
          {t.nav.solutions}
        </a>
        <a
          href="#process"
          className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap text-xs font-semibold text-slate-300 hover:text-white"
        >
          {t.nav.process}
        </a>
      </nav>
    </header>
  );
}
