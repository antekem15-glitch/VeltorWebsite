import { Check, FileCheck } from 'lucide-react';
import type { ContentBundle, TierId } from '../i18n/shared';

interface OfferStackProps {
  t: ContentBundle;
  onStartAudit: (tierId?: TierId) => void;
}

export default function OfferStack({ t, onStartAudit }: OfferStackProps) {
  const os = t.offerStack;

  return (
    <section
      id="packages"
      className="border-b border-brass/35 bg-basalt py-16 text-chalk lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-chalk sm:text-4xl">
            {os.heading}
          </h2>
          <p className="font-editorial mt-3.5 max-w-[66ch] text-lg leading-relaxed text-chalk-muted">
            {os.subtitle}
          </p>
        </div>

        {/* Fixed-Price Tiers: Material Flip (Recessed Basalt vs. Elevated Warm Ivory Recommended Plate) */}
        <div className="mt-12">
          <div className="border-t border-brass/60 pt-6">
            <h3 className="text-lg font-extrabold tracking-tight text-chalk">{os.tiersHeading}</h3>
            <p className="mt-1 max-w-[68ch] text-sm text-chalk-muted">{os.tiersSubtitle}</p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
            {os.tiers.map((tier) => (
              <article
                key={tier.id}
                className={`flex flex-col justify-between ${
                  tier.recommended
                    ? 'shadow-plaque-plate border-t-4 border-brass bg-ivory text-ink'
                    : 'border border-basalt-rule bg-basalt-plaque text-chalk'
                }`}
              >
                <div className="p-6 sm:p-7">
                  <div className="border-b border-current/15 pb-5 text-center">
                    <div className="flex min-h-[26px] items-center justify-center">
                      {tier.badge && (
                        <span className="inline-flex items-center whitespace-nowrap bg-basalt px-3 py-1 font-mono-num text-[10px] font-semibold uppercase tracking-wider text-brass sm:text-[11px]">
                          {tier.badge}
                        </span>
                      )}
                    </div>
                    <h4
                      className={`mt-2 text-xl font-extrabold leading-tight tracking-tight ${
                        tier.recommended ? 'text-ink' : 'text-chalk'
                      }`}
                    >
                      {tier.name}
                    </h4>
                    <p
                      className={`mt-2.5 whitespace-nowrap font-display text-xl font-extrabold leading-none tracking-tight tabular-nums sm:text-2xl ${
                        tier.recommended ? 'text-ink' : 'text-brass'
                      }`}
                    >
                      {tier.priceRange}
                    </p>
                    <p
                      className={`mt-3 font-mono-num text-[11px] font-semibold ${
                        tier.recommended ? 'text-brass-ink' : 'text-chalk-dim'
                      }`}
                    >
                      {tier.deliveryWindow}
                    </p>
                  </div>

                  <p
                    className={`font-editorial mt-4 text-sm leading-relaxed ${
                      tier.recommended ? 'text-body' : 'text-chalk-muted'
                    }`}
                  >
                    {tier.bestFor}
                  </p>

                  <ul
                    className={`mt-5 space-y-3 border-t pt-5 text-xs ${
                      tier.recommended
                        ? 'border-stone-rule text-ink'
                        : 'border-basalt-rule text-chalk-muted'
                    }`}
                  >
                    {tier.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            tier.recommended ? 'text-signal' : 'text-signal-bright'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`border-t p-6 sm:px-7 ${
                    tier.recommended ? 'border-stone-rule' : 'border-basalt-rule'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onStartAudit(tier.id)}
                    className={`inline-flex min-h-[50px] w-full items-center justify-center px-4 py-3 text-sm font-extrabold transition-colors duration-150 ${
                      tier.recommended
                        ? 'bg-basalt text-ivory hover:bg-basalt-raised'
                        : 'border border-brass/70 text-chalk hover:bg-brass hover:text-basalt'
                    }`}
                  >
                    {tier.ctaLabel}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Horizontal Architectural Stack Rows */}
        <div id="architecture" className="mt-16 border-t border-brass/60 pt-10">
          <div className="divide-y divide-basalt-rule border-b border-basalt-rule">
            {os.architecturePillars.map((pillar) => (
              <article
                key={pillar.title}
                className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12 lg:items-start"
              >
                <div className="lg:col-span-6">
                  <h3 className="text-lg font-extrabold tracking-tight text-chalk sm:text-xl">
                    {pillar.title}
                  </h3>
                  <p className="font-editorial mt-2.5 max-w-[56ch] text-sm leading-relaxed text-chalk-muted">
                    {pillar.summary}
                  </p>
                </div>
                <ul className="space-y-2.5 text-xs text-chalk-muted lg:col-span-6 lg:border-l lg:border-basalt-rule lg:pl-8">
                  {pillar.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal-bright"
                        aria-hidden="true"
                      />
                      <span className="leading-relaxed text-chalk">{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>

        {/* Contractual Scope Separation Folio */}
        <div id="process" className="mt-16">
          <h3 className="text-xl font-extrabold tracking-tight text-chalk sm:text-2xl">
            {os.scopeSeparationTitle}
          </h3>

          <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="flex flex-col justify-between border-t-4 border-brass bg-ivory p-6 text-ink sm:p-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-rule pb-3.5">
                  <h4 className="text-lg font-extrabold tracking-tight text-ink">
                    {os.setupCard.title}
                  </h4>
                  <span className="bg-basalt px-2.5 py-1 font-mono-num text-[11px] font-semibold text-brass">
                    {os.setupCard.badge}
                  </span>
                </div>
                <p className="font-editorial mt-4 text-sm leading-relaxed text-body">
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

              <div className="mt-7 border-t border-stone-rule pt-5">
                <button
                  type="button"
                  onClick={() => onStartAudit()}
                  className="inline-flex min-h-[52px] w-full items-center justify-center bg-basalt px-5 py-3 text-sm font-extrabold text-ivory transition-colors duration-150 hover:bg-basalt-raised"
                >
                  {os.setupCard.cta}
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between border border-basalt-rule bg-basalt-plaque p-6 text-chalk sm:p-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-basalt-rule pb-3.5">
                  <h4 className="text-lg font-extrabold tracking-tight text-chalk">
                    {os.maintenanceCard.title}
                  </h4>
                  <span className="border border-basalt-rule bg-basalt px-2.5 py-1 font-mono-num text-[11px] font-semibold text-chalk-muted">
                    {os.maintenanceCard.badge}
                  </span>
                </div>
                <p className="font-editorial mt-4 text-sm leading-relaxed text-chalk-muted">
                  {os.maintenanceCard.description}
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-chalk">
                  {os.maintenanceCard.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-brass"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-7 border-t border-basalt-rule pt-4 font-mono-num text-[11px] leading-relaxed text-chalk-dim">
                {os.maintenanceCard.note}
              </p>
            </div>
          </div>

          <p className="mt-6 border border-basalt-rule bg-basalt-plaque px-5 py-3.5 font-mono-num text-[11px] leading-relaxed text-chalk-muted">
            {os.highTicketNotice}
          </p>
        </div>
      </div>
    </section>
  );
}
