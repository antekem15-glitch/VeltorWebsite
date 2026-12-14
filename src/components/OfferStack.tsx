import { ArrowDownRight, Check, FileCheck } from 'lucide-react';
import type { ContentBundle } from '../i18n/shared';

interface OfferStackProps {
  t: ContentBundle;
  onStartAudit: () => void;
}

export default function OfferStack({ t, onStartAudit }: OfferStackProps) {
  const os = t.offerStack;

  return (
    <section id="architecture" className="border-b border-slate-200 bg-surface py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{os.heading}</h2>
          <p className="mt-3 max-w-[68ch] text-base leading-relaxed text-body">{os.subtitle}</p>
        </div>

        {/* 3 Core Architectural Pillars */}
        <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-slate-200 bg-slate-200 lg:grid-cols-3">
          {os.architecturePillars.map((pillar) => (
            <article key={pillar.title} className="flex flex-col justify-between bg-canvas p-6">
              <div>
                <h3 className="text-base font-bold tracking-tight text-ink">{pillar.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-body">{pillar.summary}</p>
              </div>
              <ul className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 text-xs text-ink">
                {pillar.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Explicit Contractual Scope Separation (HIGH_TICKET_TIER: No public prices before Funnel Step 3) */}
        <div id="process" className="mt-14">
          <h3 className="text-xl font-bold tracking-tight text-ink">{os.scopeSeparationTitle}</h3>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="flex flex-col justify-between rounded-sm border border-ink bg-canvas p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <h4 className="text-lg font-bold tracking-tight text-ink">{os.setupCard.title}</h4>
                  <span className="rounded-sm bg-ink px-2.5 py-1 text-xs font-semibold text-white">
                    {os.setupCard.badge}
                  </span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-body">{os.setupCard.description}</p>
                <ul className="mt-5 space-y-2.5 text-sm text-ink">
                  {os.setupCard.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <FileCheck
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-slate-200 pt-5">
                <button
                  type="button"
                  onClick={onStartAudit}
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-sm bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
                >
                  <span>{os.setupCard.cta}</span>
                  <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-sm border border-slate-200 bg-canvas p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <h4 className="text-lg font-bold tracking-tight text-ink">
                    {os.maintenanceCard.title}
                  </h4>
                  <span className="rounded-sm border border-slate-300 bg-surface px-2.5 py-1 text-xs font-semibold text-ink">
                    {os.maintenanceCard.badge}
                  </span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-body">
                  {os.maintenanceCard.description}
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-ink">
                  {os.maintenanceCard.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-body" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-6 border-t border-slate-200 pt-4 text-xs leading-relaxed text-body">
                {os.maintenanceCard.note}
              </p>
            </div>
          </div>

          <p className="mt-5 rounded-sm border border-slate-200 bg-canvas px-4 py-3 text-xs font-medium text-body">
            {os.highTicketNotice}
          </p>
        </div>
      </div>
    </section>
  );
}
