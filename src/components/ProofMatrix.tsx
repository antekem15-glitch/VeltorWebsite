import { Check, X } from 'lucide-react';
import type { ContentBundle } from '../i18n/shared';

interface ProofMatrixProps {
  t: ContentBundle;
}

export default function ProofMatrix({ t }: ProofMatrixProps) {
  const pm = t.proofMatrix;

  return (
    <section className="border-b border-slate-200 bg-canvas py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{pm.heading}</h2>
          <p className="mt-3 max-w-[68ch] text-base leading-relaxed text-body">{pm.subtitle}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-slate-200 bg-slate-200 md:grid-cols-2">
          {pm.sectors.map((sector) => (
            <article
              key={sector.id}
              className="@container/sector flex flex-col justify-between bg-canvas p-6"
            >
              <div>
                <h3 className="text-lg font-bold tracking-tight text-ink">{sector.name}</h3>
                <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-body">
                  {sector.scope}
                </p>
              </div>
              <dl className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-xs">
                <div className="flex flex-col gap-0.5 @sm/sector:flex-row @sm/sector:justify-between @sm/sector:gap-4">
                  <dt className="font-semibold text-body">Funnel / Automation</dt>
                  <dd className="font-medium text-ink @sm/sector:text-right">{sector.mechanism}</dd>
                </div>
                <div className="flex flex-col gap-0.5 @sm/sector:flex-row @sm/sector:justify-between @sm/sector:gap-4">
                  <dt className="font-semibold text-body">Compliance</dt>
                  <dd className="font-medium text-ink @sm/sector:text-right">
                    {sector.complianceFocus}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>

        {/* Relevance Filter: Fit vs. Not Fit */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-sm border border-slate-200 bg-surface p-6">
            <h3 className="text-base font-bold tracking-tight text-ink">{pm.fitTitle}</h3>
            <ul className="mt-4 space-y-3 text-sm text-ink">
              {pm.fitItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-sm border border-slate-200 bg-canvas p-6">
            <h3 className="text-base font-bold tracking-tight text-ink">{pm.notFitTitle}</h3>
            <ul className="mt-4 space-y-3 text-sm text-body">
              {pm.notFitItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-body" aria-hidden="true" />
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
