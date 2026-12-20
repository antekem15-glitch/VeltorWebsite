import type { JurisdictionId } from '../config/offerVariants';
import { ACTIVE_JURISDICTIONS } from '../i18n/shared';

interface JurisdictionSwitcherProps {
  jurisdiction: JurisdictionId;
  onSelect: (next: JurisdictionId) => void;
  ariaLabel: string;
  tone?: 'light' | 'dark';
}

export default function JurisdictionSwitcher({
  jurisdiction,
  onSelect,
  ariaLabel,
  tone = 'light',
}: JurisdictionSwitcherProps) {
  if (tone === 'dark') {
    return (
      <div
        role="group"
        aria-label={ariaLabel}
        className="inline-flex items-center border border-basalt-rule bg-basalt p-0.5"
      >
        {ACTIVE_JURISDICTIONS.map((jur) => {
          const active = jur.id === jurisdiction;
          return (
            <button
              key={jur.id}
              type="button"
              onClick={() => onSelect(jur.id)}
              aria-pressed={active}
              className={`min-h-[44px] min-w-[44px] shrink-0 whitespace-nowrap px-2 font-mono-num text-[11px] font-semibold tracking-wide transition-colors duration-150 sm:px-2.5 ${
                active
                  ? 'bg-brass text-basalt'
                  : 'text-chalk-muted hover:bg-basalt-raised hover:text-chalk'
              }`}
            >
              {jur.code}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center border border-stone-rule bg-ivory p-0.5"
    >
      {ACTIVE_JURISDICTIONS.map((jur) => {
        const active = jur.id === jurisdiction;
        return (
          <button
            key={jur.id}
            type="button"
            onClick={() => onSelect(jur.id)}
            aria-pressed={active}
            className={`min-h-[44px] min-w-[44px] shrink-0 whitespace-nowrap px-2.5 font-mono-num text-[11px] font-semibold tracking-wide transition-colors duration-150 ${
              active
                ? 'bg-basalt text-ivory'
                : 'text-body hover:bg-ivory-paper hover:text-ink'
            }`}
          >
            {jur.code}
          </button>
        );
      })}
    </div>
  );
}
