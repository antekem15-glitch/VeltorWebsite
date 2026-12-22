import { useState, type ReactNode } from 'react';
import { ExternalLink, Shield } from 'lucide-react';

interface ExternalEmbedGateProps {
  providerName: string;
  providerJurisdiction: string;
  embedLabel: string;
  description: string;
  loadButtonLabel: string;
  openExternalLabel: string;
  externalUrl: string;
  privacyPath: string;
  privacyLinkLabel: string;
  minHeightClass?: string;
  theme?: 'light' | 'dark';
  children: ReactNode;
}

/**
 * 2-click consent facade for third-party embeds (Cal.com, Loom).
 * Guarantees zero third-party network requests or cookies until the visitor
 * explicitly requests loading the external widget.
 */
export default function ExternalEmbedGate({
  providerName,
  providerJurisdiction,
  embedLabel,
  description,
  loadButtonLabel,
  openExternalLabel,
  externalUrl,
  privacyPath,
  privacyLinkLabel,
  minHeightClass = 'min-h-[360px]',
  theme = 'light',
  children,
}: ExternalEmbedGateProps) {
  const [loaded, setLoaded] = useState(false);

  if (loaded) {
    return <>{children}</>;
  }

  const isDark = theme === 'dark';

  return (
    <div
      className={`flex flex-col items-center justify-center px-6 py-10 text-center ${minHeightClass} ${
        isDark ? 'bg-basalt text-chalk' : 'bg-ivory-paper text-ink'
      }`}
    >
      <span
        className={`inline-flex h-11 w-11 items-center justify-center border ${
          isDark
            ? 'border-brass/60 bg-basalt-plaque text-brass'
            : 'border-basalt bg-ivory text-brass-ink'
        }`}
      >
        <Shield className="h-5 w-5" aria-hidden="true" />
      </span>

      <p
        className={`mt-4 font-mono-num text-[11px] font-semibold uppercase tracking-wider ${
          isDark ? 'text-brass' : 'text-brass-ink'
        }`}
      >
        {providerName} · {providerJurisdiction}
      </p>

      <h3
        className={`mt-2 max-w-lg text-base font-extrabold tracking-tight sm:text-lg ${
          isDark ? 'text-chalk' : 'text-ink'
        }`}
      >
        {embedLabel}
      </h3>

      <p
        className={`mt-2.5 max-w-[56ch] text-xs leading-relaxed sm:text-sm ${
          isDark ? 'text-chalk-muted' : 'text-body'
        }`}
      >
        {description}{' '}
        <a
          href={privacyPath}
          target="_blank"
          rel="noopener noreferrer"
          className={`font-semibold underline ${
            isDark ? 'text-brass hover:text-brass-hover' : 'text-brass-ink hover:text-ink'
          }`}
        >
          {privacyLinkLabel}
        </a>
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
        <button
          type="button"
          onClick={() => setLoaded(true)}
          className={`inline-flex min-h-[48px] items-center justify-center px-6 text-sm font-extrabold transition-colors ${
            isDark
              ? 'bg-brass text-basalt hover:bg-brass-hover'
              : 'bg-basalt text-ivory hover:bg-basalt-raised'
          }`}
        >
          {loadButtonLabel}
        </button>

        <a
          href={externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex min-h-[48px] items-center justify-center gap-1.5 border px-5 text-xs font-bold transition-colors ${
            isDark
              ? 'border-basalt-rule text-chalk hover:border-brass hover:text-brass'
              : 'border-stone-rule bg-ivory text-ink hover:border-basalt'
          }`}
        >
          <span>{openExternalLabel}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
