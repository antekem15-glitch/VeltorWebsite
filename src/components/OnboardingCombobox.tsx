import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import type { SelectOption } from '../data/onboardingOptions';

interface OnboardingComboboxProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSelectOption?: (option: SelectOption) => void;
  options: readonly SelectOption[];
  placeholder?: string;
  required?: boolean;
  autoComplete?: string;
  inputMode?: 'text' | 'numeric' | 'tel' | 'email' | 'url';
  maxLength?: number;
  helperText?: string;
  errorText?: string;
  emptyHint?: string;
  lang?: 'de' | 'en';
}

/**
 * Accessible, zero-dependency searchable combobox matching the VELTOR Vienna Slate design system.
 * Users can type to filter instantly, pick with keyboard/mouse, OR keep any custom value if not listed.
 */
export default function OnboardingCombobox({
  id,
  label,
  value,
  onChange,
  onSelectOption,
  options,
  placeholder,
  required,
  autoComplete = 'off',
  inputMode = 'text',
  maxLength,
  helperText,
  errorText,
  emptyHint,
  lang = 'de',
}: OnboardingComboboxProps) {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [hasTyped, setHasTyped] = useState(false);

  const filtered = useMemo(() => {
    const query = hasTyped ? value.trim().toLowerCase() : '';
    if (!query) return options.slice(0, 60);
    const terms = query.split(/\s+/).filter(Boolean);
    return options
      .filter((opt) => {
        const haystack = `${opt.value} ${opt.label || ''} ${opt.meta || ''} ${opt.keywords || ''}`.toLowerCase();
        return terms.every((term) => haystack.includes(term));
      })
      .slice(0, 40);
  }, [hasTyped, options, value]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (evt: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(evt.target as Node)) {
        setOpen(false);
        setHasTyped(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const selectItem = (opt: SelectOption) => {
    onChange(opt.value);
    if (onSelectOption) onSelectOption(opt);
    setOpen(false);
    setHasTyped(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(0);
      } else {
        setActiveIndex((prev) => (prev + 1 >= filtered.length ? 0 : prev + 1));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (open && filtered.length > 0) {
        setActiveIndex((prev) => (prev <= 0 ? filtered.length - 1 : prev - 1));
      }
    } else if (e.key === 'Enter' && open && activeIndex >= 0 && activeIndex < filtered.length) {
      e.preventDefault();
      selectItem(filtered[activeIndex]);
    } else if (e.key === 'Escape') {
      setOpen(false);
      setHasTyped(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={id} className="block text-xs font-bold uppercase tracking-[0.04em] text-ink">
        {label}
      </label>

      <div className="relative mt-1.5">
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-invalid={Boolean(errorText)}
          required={required}
          autoComplete={autoComplete}
          inputMode={inputMode}
          maxLength={maxLength}
          placeholder={placeholder}
          value={value}
          onFocus={() => {
            setOpen(true);
            setActiveIndex(-1);
          }}
          onChange={(e) => {
            onChange(e.target.value);
            setHasTyped(true);
            setOpen(true);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          className={`block min-h-[48px] w-full border bg-white py-2.5 pl-3.5 pr-10 text-sm text-ink placeholder:text-muted/70 ${
            errorText
              ? 'border-loss focus:border-loss'
              : 'border-stone-rule focus:border-basalt'
          }`}
        />

        <button
          type="button"
          tabIndex={-1}
          aria-label={
            lang === 'de'
              ? open
                ? 'Liste schließen'
                : 'Liste öffnen'
              : open
                ? 'Close options'
                : 'Open options'
          }
          onClick={() => {
            setOpen((prev) => !prev);
            setHasTyped(false);
          }}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted hover:text-ink"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-150 ${open ? 'rotate-180 text-ink' : ''}`}
            aria-hidden="true"
          />
        </button>

        {open && (
          <ul
            id={listboxId}
            role="listbox"
            className="absolute left-0 right-0 top-full z-50 mt-1 max-h-60 overflow-y-auto border-2 border-basalt bg-white shadow-lg"
          >
            {filtered.length === 0 ? (
              <li className="px-3.5 py-2.5 text-xs text-muted">
                {emptyHint ||
                  (lang === 'de'
                    ? 'Eigene Eingabe wird direkt übernommen.'
                    : 'Your custom entry will be saved directly.')}
              </li>
            ) : (
              filtered.map((opt, idx) => {
                const isSelected = opt.value.toLowerCase() === value.trim().toLowerCase();
                const isHighlighted = idx === activeIndex;
                return (
                  <li
                    key={opt.id || `${opt.value}-${opt.meta || idx}`}
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      selectItem(opt);
                    }}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-2 border-b border-stone-rule/60 px-3.5 py-2 text-xs last:border-b-0 ${
                      isHighlighted
                        ? 'bg-basalt text-ivory'
                        : isSelected
                          ? 'bg-brass-soft text-ink'
                          : 'bg-white text-ink hover:bg-ivory'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block truncate font-bold">
                        {opt.label || opt.value}
                      </span>
                      {opt.meta && (
                        <span
                          className={`block truncate text-[11px] ${
                            isHighlighted ? 'text-chalk-dim' : 'text-muted'
                          }`}
                        >
                          {opt.meta}
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Check
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isHighlighted ? 'text-brass' : 'text-signal'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </li>
                );
              })
            )}
          </ul>
        )}
      </div>

      {errorText ? (
        <p role="alert" className="mt-1 text-[11px] font-semibold leading-snug text-loss">
          {errorText}
        </p>
      ) : (
        helperText && (
          <p className="mt-1 text-[11px] leading-snug text-muted">{helperText}</p>
        )
      )}
    </div>
  );
}
