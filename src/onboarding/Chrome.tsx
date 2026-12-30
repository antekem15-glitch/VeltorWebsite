import type { ReactNode } from 'react';
import { OPERATOR } from '../i18n/shared';

interface OnboardingTopBarProps {
  status?: ReactNode;
}

/**
 * Minimal, isolated top bar for the onboarding route: no marketing navigation,
 * no cookie banner and no jurisdiction switcher, so clients stay focused.
 */
export function OnboardingTopBar({ status }: OnboardingTopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-brass/35 bg-basalt">
      <div className="mx-auto flex min-h-[64px] max-w-4xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <a
          href="/"
          aria-label={`${OPERATOR.brand} Startseite`}
          className="flex min-h-[44px] shrink-0 items-center gap-2.5 text-chalk no-underline transition-opacity hover:opacity-90"
        >
          <img
            src="/favicon.svg"
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 shrink-0 border border-brass/75"
          />
          <span className="block">
            <span className="block font-display text-sm font-extrabold leading-tight tracking-[0.22em] text-chalk">
              {OPERATOR.brand}
            </span>
            <span className="block font-mono-num text-[10px] uppercase leading-tight tracking-[0.08em] text-chalk-dim">
              Projekt-Onboarding
            </span>
          </span>
        </a>
        {status ? <div className="min-w-0 text-right">{status}</div> : null}
      </div>
    </header>
  );
}
