import { Check, X } from 'lucide-react';
import type { RegionContent } from '../i18n/veltorContent';

interface ProofMatrixProps {
  content: RegionContent['proof'];
}

export default function ProofMatrix({ content }: ProofMatrixProps) {
  return (
    <section className="border-b border-slate-200 bg-[#F1F5F9] py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-mono-num text-xs font-bold tracking-wide text-[#1D4ED8] uppercase">
            {content.eyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            {content.heading}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#334155]">{content.lead}</p>
        </div>

        {/* 2x2 Architectural Sector Matrix */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {content.sectors.map((sector) => (
            <article
              key={sector.id}
              className="flex flex-col justify-between rounded-sm border border-slate-200 bg-white p-6"
            >
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-4">
                  <div>
                    <h3 className="text-xl font-bold tracking-tight text-[#0F172A]">
                      {sector.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-[#475569]">{sector.subtitle}</p>
                  </div>
                  <span className="font-mono-num bg-[#F1F5F9] px-2.5 py-1 text-xs font-bold text-[#0F172A]">
                    {sector.ticket}
                  </span>
                </div>

                <dl className="mt-4 space-y-4 text-sm">
                  <div>
                    <dt className="text-xs font-bold tracking-wide text-[#991B1B] uppercase">
                      {content.painLabel}
                    </dt>
                    <dd className="mt-1 leading-relaxed text-[#334155]">{sector.pain}</dd>
                  </div>
                  <div className="border-t border-slate-200 pt-3">
                    <dt className="text-xs font-bold tracking-wide text-[#1D4ED8] uppercase">
                      {content.solutionLabel}
                    </dt>
                    <dd className="mt-1 leading-relaxed text-[#0F172A]">{sector.solution}</dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>

        {/* Relevance Filter: Built For / Not Built For */}
        <div className="mt-12 grid grid-cols-1 gap-6 border-t border-slate-300 pt-10 md:grid-cols-2">
          <div className="rounded-sm border border-slate-200 bg-white p-6">
            <p className="font-mono-num text-xs font-bold text-[#1D4ED8] uppercase">
              {content.fitEyebrow}
            </p>
            <h3 className="mt-1 text-lg font-bold text-[#0F172A]">{content.fitGoodTitle}</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#0F172A]">
              {content.fitGoodItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-sm border border-slate-200 bg-white p-6">
            <p className="font-mono-num text-xs font-bold text-[#475569] uppercase">
              {content.fitEyebrow}
            </p>
            <h3 className="mt-1 text-lg font-bold text-[#0F172A]">{content.fitBadTitle}</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#334155]">
              {content.fitBadItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
