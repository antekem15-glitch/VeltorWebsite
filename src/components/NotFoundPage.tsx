import { useEffect, useRef, useState } from 'react';
import { OPERATOR, type ContentBundle } from '../i18n/shared';
import SkipLink from './SkipLink';

interface NotFoundPageProps {
  t: ContentBundle;
}

export default function NotFoundPage({ t }: NotFoundPageProps) {
  const [copied, setCopied] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof globalThis.setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        globalThis.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleEmailClick = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard
        .writeText(OPERATOR.email)
        .then(() => {
          setCopied(true);
          if (resetTimerRef.current !== null) {
            globalThis.clearTimeout(resetTimerRef.current);
          }
          resetTimerRef.current = globalThis.setTimeout(() => setCopied(false), 3500);
        })
        .catch(() => {
          // Native mailto: still handles the click
        });
    }
  };

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-clip bg-basalt text-chalk">
      <SkipLink label={t.skipToContent} />
      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="shadow-plaque-plate w-full max-w-xl border border-brass/55 bg-basalt-plaque p-6 sm:p-10">
          <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.12em] text-brass">
            Fehler 404 · Seite nicht gefunden
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-chalk sm:text-4xl">
            Diese Seite existiert nicht.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-chalk-muted">
            Die aufgerufene Adresse ist ungültig oder wurde verschoben. Nutzen Sie die Startseite
            oder kontaktieren Sie uns direkt.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href="/"
              className="inline-flex min-h-[48px] items-center justify-center bg-brass px-6 text-sm font-extrabold text-basalt transition-colors duration-150 hover:bg-brass-hover"
            >
              Zur Startseite
            </a>
            <a
              href={`mailto:${OPERATOR.email}`}
              onClick={handleEmailClick}
              className={`inline-flex min-h-[48px] items-center justify-center border px-6 text-sm font-bold transition-colors duration-150 ${
                copied
                  ? 'border-signal-bright/50 text-signal-bright'
                  : 'border-chalk-dim/55 text-chalk hover:border-brass hover:text-brass'
              }`}
            >
              {copied ? `Kopiert: ${OPERATOR.email}` : OPERATOR.email}
            </a>
          </div>
          <p aria-live="polite" className="sr-only">
            {copied ? `E-Mail-Adresse ${OPERATOR.email} wurde in die Zwischenablage kopiert.` : ''}
          </p>
          <p className="mt-5 text-xs leading-relaxed text-chalk-dim">
            Oder direkt weiter zu{' '}
            <a
              href="/#packages"
              className="inline-flex min-h-[24px] items-center font-semibold text-brass underline hover:text-brass-hover"
            >
              Pakete &amp; Preise
            </a>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
