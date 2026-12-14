import { Check, X } from 'lucide-react';
import type { ContentBundle } from '../i18n/shared';

interface ProofMatrixProps {
  t: ContentBundle;
}

export default function ProofMatrix({ t }: ProofMatrixProps) {
  const pm = t.proofMatrix;

  return (
    <section className="border-b border-slate-200 bg-surface py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{pm.heading}</h2>
          <p className="mt-3 max-w-[66ch] text-base leading-relaxed text-body">{pm.subtitle}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
          {pm.sectors.map((sector, index) => (
            <article
              key={sector.id}
              className="@container/sector flex flex-col justify-between rounded-sm border border-slate-200 bg-canvas p-6 transition-colors duration-200 hover:border-accent/50"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-bold tracking-tight text-ink">{sector.name}</h3>
                  <span className="font-mono-num text-xs font-bold text-accent">
                    0{index + 1}
                  </span>
                </div>
                <p className="mt-2.5 max-w-[65ch] text-sm leading-relaxed text-body">
                  {sector.scope}
                </p>
              </div>
              <dl className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-xs">
                <div className="flex flex-col gap-0.5 @sm/sector:flex-row @sm/sector:justify-between @sm/sector:gap-4">
                  <dt className="font-semibold text-muted">Funnel / Automation</dt>
                  <dd className="font-semibold text-ink @sm/sector:text-right">{sector.mechanism}</dd>
                </div>
                <div className="flex flex-col gap-0.5 @sm/sector:flex-row @sm/sector:justify-between @sm/sector:gap-4">
                  <dt className="font-semibold text-muted">Compliance</dt>
                  <dd className="font-medium text-body @sm/sector:text-right">
                    {sector.complianceFocus}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>

        {/* Relevance Filter: Strong Fit vs. Not Fit */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-sm border border-signal/35 bg-canvas p-6">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-sm bg-signal-soft text-signal">
                <Check className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="text-base font-bold tracking-tight text-ink">{pm.fitTitle}</h3>
            </div>
            <ul className="mt-4 space-y-3 text-sm text-ink">
              {pm.fitItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-sm border border-slate-200 bg-canvas/80 p-6">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-sm bg-slate-100 text-muted">
                <X className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="text-base font-bold tracking-tight text-ink">{pm.notFitTitle}</h3>
            </div>
            <ul className="mt-4 space-y-3 text-sm text-body">
              {pm.notFitItems.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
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
