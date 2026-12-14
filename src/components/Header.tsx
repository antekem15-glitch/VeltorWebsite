import { ArrowDownRight, Phone } from 'lucide-react';
import type { JurisdictionId, OfferVariantCopy } from '../config/offerVariants';
import {
  JURISDICTIONS,
  OPERATOR,
  getOperatorPhoneHref,
  type ContentBundle,
} from '../i18n/shared';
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
  const activeJur = JURISDICTIONS.find((j) => j.id === jurisdiction) || JURISDICTIONS[0];
  const phoneHref = getOperatorPhoneHref(jurisdiction);

  if (mode === 'CAMPAIGN_LANDING_PAGE') {
    return (
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-canvas/95 backdrop-blur-sm">
        <div className="mx-auto flex min-h-[60px] max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-ink text-xs font-bold tracking-tight text-white">
              V
            </span>
            <div className="min-w-0">
              <span className="block text-sm font-bold leading-snug tracking-tight text-ink">
                {OPERATOR.brand}
              </span>
              <span className="hidden truncate text-xs leading-snug text-body sm:block">
                {variant.authoritySubline}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <JurisdictionSwitcher
              jurisdiction={jurisdiction}
              onSelect={onSelectJurisdiction}
              ariaLabel={t.footer.jurisdictionSwitchLabel}
            />

            {activeJur.hasMandatoryPhoneCta &&
              (phoneHref ? (
                <a
                  href={phoneHref}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm border border-ink bg-canvas px-3 text-xs font-semibold text-ink transition-colors hover:bg-surface"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.nav.mobileCallLabel}</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onJumpToFunnel}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm border border-ink bg-canvas px-3 text-xs font-semibold text-ink transition-colors hover:bg-surface"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.nav.mobileCallFallbackLabel}</span>
                </button>
              ))}
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex min-h-[72px] max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <a
          href="/"
          className="flex shrink-0 items-center gap-3 whitespace-nowrap text-ink no-underline"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-ink text-sm font-bold tracking-tight text-white">
            V
          </span>
          <div>
            <span className="block text-base font-bold leading-snug tracking-tight text-ink">
              {OPERATOR.brand}
            </span>
            <span className="mt-0.5 hidden text-xs leading-snug text-body xl:block">
              {variant.authoritySubline}
            </span>
          </div>
        </a>

        <nav aria-label="Main navigation" className="hidden items-center gap-6 md:flex">
          <a
            href="#proof"
            className="shrink-0 whitespace-nowrap text-sm font-medium text-body transition-colors hover:text-ink"
          >
            {t.nav.proof}
          </a>
          <a
            href="#architecture"
            className="shrink-0 whitespace-nowrap text-sm font-medium text-body transition-colors hover:text-ink"
          >
            {t.nav.solutions}
          </a>
          <a
            href="#process"
            className="shrink-0 whitespace-nowrap text-sm font-medium text-body transition-colors hover:text-ink"
          >
            {t.nav.process}
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <JurisdictionSwitcher
            jurisdiction={jurisdiction}
            onSelect={onSelectJurisdiction}
            ariaLabel={t.footer.jurisdictionSwitchLabel}
          />

          <button
            type="button"
            onClick={onJumpToFunnel}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm bg-accent px-3.5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover sm:px-4 sm:text-sm"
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
        className="flex items-center gap-4 overflow-x-auto border-t border-slate-200 bg-surface px-4 py-1.5 md:hidden"
      >
        <a
          href="#proof"
          className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap text-xs font-semibold text-body hover:text-ink"
        >
          {t.nav.proof}
        </a>
        <a
          href="#architecture"
          className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap text-xs font-semibold text-body hover:text-ink"
        >
          {t.nav.solutions}
        </a>
        <a
          href="#process"
          className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap text-xs font-semibold text-body hover:text-ink"
        >
          {t.nav.process}
        </a>
      </nav>
    </header>
  );
}
