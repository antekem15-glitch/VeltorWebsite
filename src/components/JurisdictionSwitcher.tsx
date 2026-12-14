import type { JurisdictionId } from '../config/offerVariants';
import { JURISDICTIONS } from '../i18n/shared';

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
      <div role="group" aria-label={ariaLabel} className="flex flex-wrap gap-2">
        {JURISDICTIONS.map((jur) => {
          const active = jur.id === jurisdiction;
          return (
            <button
              key={jur.id}
              type="button"
              onClick={() => onSelect(jur.id)}
              aria-pressed={active}
              className={`min-h-[44px] min-w-[44px] shrink-0 whitespace-nowrap rounded-sm border px-3.5 text-xs font-semibold transition-colors ${
                active
                  ? 'border-canvas bg-canvas text-ink'
                  : 'border-slate-500 bg-transparent text-slate-200 hover:border-slate-300 hover:text-white'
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
      className="inline-flex items-center gap-1 rounded-sm border border-slate-200 bg-surface p-1"
    >
      {JURISDICTIONS.map((jur) => {
        const active = jur.id === jurisdiction;
        return (
          <button
            key={jur.id}
            type="button"
            onClick={() => onSelect(jur.id)}
            aria-pressed={active}
            className={`min-h-[44px] min-w-[44px] shrink-0 whitespace-nowrap rounded-sm px-2.5 text-xs font-semibold transition-colors ${
              active
                ? 'bg-ink text-white'
                : 'text-body hover:bg-canvas hover:text-ink'
            }`}
          >
            {jur.code}
          </button>
        );
      })}
    </div>
  );
}
