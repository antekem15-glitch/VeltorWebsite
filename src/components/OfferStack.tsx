import { ArrowDownRight, Check, FileCheck } from 'lucide-react';
import type { ContentBundle } from '../i18n/shared';

interface OfferStackProps {
  t: ContentBundle;
  onStartAudit: () => void;
}

export default function OfferStack({ t, onStartAudit }: OfferStackProps) {
  const os = t.offerStack;
  const [featuredPillar, ...secondaryPillars] = os.architecturePillars;

  return (
    <section id="architecture" className="bg-veltor-grid border-b border-slate-800 py-14 text-white lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{os.heading}</h2>
          <p className="mt-3 max-w-[66ch] text-base leading-relaxed text-slate-300">{os.subtitle}</p>
        </div>

        {/* Asymmetric Bento Grid: Featured Full-Width Core Pillar + 2 Companion Engineering Pillars */}
        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {featuredPillar && (
            <article className="overflow-hidden rounded-sm border border-slate-700/80 bg-obsidian-surface lg:col-span-12">
              <div className="veltor-accent-bar h-[2px] w-full" aria-hidden="true" />
              <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12 lg:items-center lg:p-7">
                <div className="lg:col-span-6">
                  <span className="font-mono-num text-[11px] font-bold uppercase tracking-[0.14em] text-accent-bright">
                    CORE LAYER // 01
                  </span>
                  <h3 className="mt-2 text-lg font-bold tracking-tight text-white sm:text-xl">
                    {featuredPillar.title}
                  </h3>
                  <p className="mt-2.5 max-w-[60ch] text-sm leading-relaxed text-slate-300">
                    {featuredPillar.summary}
                  </p>
                </div>
                <ul className="space-y-2.5 border-t border-slate-800 pt-4 text-xs text-slate-100 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
                  {featuredPillar.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-signal-bright"
                        aria-hidden="true"
                      />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          )}

          {secondaryPillars.map((pillar, idx) => (
            <article
              key={pillar.title}
              className="flex flex-col justify-between rounded-sm border border-slate-700/80 bg-obsidian-surface p-6 lg:col-span-6"
            >
              <div>
                <span className="font-mono-num text-[11px] font-bold uppercase tracking-[0.14em] text-accent-bright">
                  SYSTEM LAYER // 0{idx + 2}
                </span>
                <h3 className="mt-2 text-base font-bold tracking-tight text-white sm:text-lg">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{pillar.summary}</p>
              </div>
              <ul className="mt-5 space-y-2.5 border-t border-slate-800 pt-4 text-xs text-slate-200">
                {pillar.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-bright"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Explicit Contractual Scope Separation */}
        <div id="process" className="mt-14">
          <h3 className="text-xl font-bold tracking-tight text-white">{os.scopeSeparationTitle}</h3>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Highlighted Primary Card: One-Time Build */}
            <div className="flex flex-col justify-between overflow-hidden rounded-sm border border-accent-bright/60 bg-canvas text-ink shadow-xl">
              <div className="veltor-accent-bar h-[3px] w-full" aria-hidden="true" />
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <h4 className="text-lg font-bold tracking-tight text-ink">
                      {os.setupCard.title}
                    </h4>
                    <span className="rounded-sm bg-obsidian px-2.5 py-1 text-xs font-semibold text-white">
                      {os.setupCard.badge}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-body">
                    {os.setupCard.description}
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-ink">
                    {os.setupCard.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <FileCheck
                          className="mt-0.5 h-4 w-4 shrink-0 text-signal"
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
                    className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-sm bg-accent px-5 py-3 text-sm font-bold text-white transition-colors duration-150 hover:bg-accent-hover"
                  >
                    <span>{os.setupCard.cta}</span>
                    <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Secondary Card: Optional Separate Maintenance */}
            <div className="flex flex-col justify-between rounded-sm border border-slate-700/80 bg-obsidian-surface p-6 text-white">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <h4 className="text-lg font-bold tracking-tight text-white">
                    {os.maintenanceCard.title}
                  </h4>
                  <span className="rounded-sm border border-slate-600 bg-obsidian px-2.5 py-1 text-xs font-semibold text-slate-200">
                    {os.maintenanceCard.badge}
                  </span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  {os.maintenanceCard.description}
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-slate-100">
                  {os.maintenanceCard.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent-bright"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-6 border-t border-slate-800 pt-4 text-xs leading-relaxed text-slate-300">
                {os.maintenanceCard.note}
              </p>
            </div>
          </div>

          <p className="mt-5 rounded-sm border border-slate-800 bg-obsidian-surface/80 px-4 py-3 text-xs font-medium text-slate-300">
            {os.highTicketNotice}
          </p>
        </div>
      </div>
    </section>
  );
}
