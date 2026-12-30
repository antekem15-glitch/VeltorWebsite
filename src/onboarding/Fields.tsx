import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { AlertCircle, Check, ChevronDown } from 'lucide-react';

export const inputBaseClass =
  'min-h-[52px] w-full border bg-ivory-paper px-3.5 py-3 text-base text-ink placeholder:text-muted/75 transition-colors duration-150 hover:border-muted focus:border-basalt sm:text-[15px]';

export function describedBy(id: string, hint?: string, error?: string): string | undefined {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

interface FieldProps {
  id: string;
  label: ReactNode;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}

export function Field({ id, label, optional = false, hint, error, children, className = '' }: FieldProps) {
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="block text-[13px] font-bold leading-snug text-ink">
          {label}
          {!optional && (
            <>
              <span aria-hidden="true" className="ml-0.5 text-brass-ink">
                *
              </span>
              <span className="sr-only"> (Pflichtfeld)</span>
            </>
          )}
        </label>
        {optional && (
          <span className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
            Optional
          </span>
        )}
      </div>
      <div className="mt-2">{children}</div>
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold leading-relaxed text-loss"
        >
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs leading-relaxed text-body">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function TextInput({
  invalid = false,
  className = '',
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      {...props}
      aria-invalid={invalid ? true : undefined}
      className={`${inputBaseClass} ${invalid ? 'border-loss' : 'border-stone-rule'} ${className}`}
    />
  );
}

export function TextArea({
  invalid = false,
  className = '',
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea
      {...props}
      aria-invalid={invalid ? true : undefined}
      className={`min-h-[116px] w-full resize-y border bg-ivory-paper px-3.5 py-3 text-base leading-relaxed text-ink placeholder:text-muted/75 transition-colors duration-150 hover:border-muted focus:border-basalt sm:text-[15px] ${
        invalid ? 'border-loss' : 'border-stone-rule'
      } ${className}`}
    />
  );
}

export function SelectInput({
  invalid = false,
  className = '',
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <div className="relative">
      <select
        {...props}
        aria-invalid={invalid ? true : undefined}
        className={`${inputBaseClass} appearance-none pr-10 ${
          invalid ? 'border-loss' : 'border-stone-rule'
        } ${className}`}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
    </div>
  );
}

interface ChoiceCardProps {
  id?: string;
  active: boolean;
  onToggle: () => void;
  title: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  className?: string;
  ariaDescribedBy?: string;
}

export function ChoiceCard({
  id,
  active,
  onToggle,
  title,
  hint,
  icon,
  className = '',
  ariaDescribedBy,
}: ChoiceCardProps) {
  return (
    <button
      type="button"
      id={id}
      aria-pressed={active}
      aria-describedby={ariaDescribedBy}
      onClick={onToggle}
      className={`flex min-h-[60px] w-full items-start gap-3 border p-3.5 text-left transition-colors duration-150 ${
        active
          ? 'border-basalt bg-basalt text-ivory'
          : 'border-stone-rule bg-ivory-paper text-ink hover:border-basalt'
      } ${className}`}
    >
      {icon && (
        <span
          className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center ${
            active ? 'text-brass' : 'text-brass-ink'
          }`}
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-extrabold leading-snug">{title}</span>
        {hint && (
          <span
            className={`mt-1 block text-xs leading-relaxed ${
              active ? 'text-chalk-muted' : 'text-body'
            }`}
          >
            {hint}
          </span>
        )}
      </span>
      <span
        className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center border ${
          active
            ? 'border-brass bg-brass text-basalt'
            : 'border-stone-rule bg-ivory-paper text-transparent'
        }`}
        aria-hidden="true"
      >
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    </button>
  );
}

interface CheckboxRowProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  error?: string;
  className?: string;
}

export function CheckboxRow({
  id,
  checked,
  onChange,
  children,
  error,
  className = '',
}: CheckboxRowProps) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="flex min-h-[44px] cursor-pointer items-start gap-3 py-1.5 text-sm leading-relaxed text-body"
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-basalt"
        />
        <span>{children}</span>
      </label>
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1 flex items-start gap-1.5 text-xs font-semibold leading-relaxed text-loss"
        >
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

interface FieldsetLegendProps {
  children: ReactNode;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  id?: string;
}

export function FieldsetLegend({ children, optional = false, hint, error, id }: FieldsetLegendProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] font-bold leading-snug text-ink">
          {children}
          {!optional && (
            <>
              <span aria-hidden="true" className="ml-0.5 text-brass-ink">
                *
              </span>
              <span className="sr-only"> (Pflichtfeld)</span>
            </>
          )}
        </span>
        {optional && (
          <span className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
            Optional
          </span>
        )}
      </div>
      {error ? (
        <p
          id={id}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold leading-relaxed text-loss"
        >
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p id={id} className="mt-1.5 text-xs leading-relaxed text-body">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
