import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { JurisdictionId } from '../config/offerVariants';
import { CONTENT, JURISDICTIONS, OPERATOR } from '../i18n/veltorContent';

export type LegalPageType = 'imprint' | 'privacy' | 'accessibility';

interface LegalPagesProps {
  pageType: LegalPageType;
  jurisdiction: JurisdictionId;
  onChangeJurisdiction: (next: JurisdictionId) => void;
}

export default function LegalPages({
  pageType,
  jurisdiction,
  onChangeJurisdiction,
}: LegalPagesProps) {
  const activeJur = JURISDICTIONS.find((j) => j.id === jurisdiction) || JURISDICTIONS[0];
  const regionContent = CONTENT[jurisdiction] || CONTENT.dach;
  const pageData = regionContent.legalPages[pageType];

  useEffect(() => {
    document.documentElement.lang = activeJur.lang;
    document.title = `${pageData.title} | ${OPERATOR.brand}`;
  }, [activeJur.lang, pageData.title]);

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <a
            href={`/?region=${jurisdiction}`}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A] hover:text-[#1D4ED8]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{regionContent.legalPages.backToSite}</span>
          </a>

          <div
            role="group"
            aria-label="Jurisdiction"
            className="inline-flex border border-slate-300 bg-[#F1F5F9] p-0.5"
          >
            {JURISDICTIONS.map((j) => (
              <button
                key={j.id}
                type="button"
                aria-pressed={jurisdiction === j.id}
                onClick={() => onChangeJurisdiction(j.id)}
                className={`px-2.5 py-1 text-xs font-bold transition-colors ${
                  jurisdiction === j.id
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                {j.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <article className="rounded-sm border border-slate-300 bg-white p-6 sm:p-10">
          <p className="font-mono-num text-xs font-bold tracking-wide text-[#1D4ED8] uppercase">
            {pageData.eyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0F172A]">
            {pageData.title}
          </h1>

          <div className="mt-8 space-y-6 border-t border-slate-200 pt-6">
            {pageData.blocks.map((block) => (
              <section key={block.heading}>
                <h2 className="text-base font-bold text-[#0F172A]">{block.heading}</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#334155]">
                  {block.text}
                </p>
              </section>
            ))}
          </div>

          <div className="mt-8 border-t border-slate-200 pt-6 text-sm text-[#334155]">
            <p>
              Direct Email:{' '}
              <a
                href={`mailto:${OPERATOR.email}`}
                className="font-bold text-[#1D4ED8] underline underline-offset-4"
              >
                {OPERATOR.email}
              </a>
            </p>
          </div>
        </article>
      </main>
    </div>
  );
}
