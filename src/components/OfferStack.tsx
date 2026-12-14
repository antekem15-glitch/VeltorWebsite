import { Check, FileCheck, X } from 'lucide-react';
import type { RegionContent } from '../i18n/veltorContent';

interface OfferStackProps {
  content: RegionContent['offer'];
  onSelectTier: (tierValue: string) => void;
}

export default function OfferStack({ content, onSelectTier }: OfferStackProps) {
  return (
    <section id="pricing" className="border-b border-slate-200 bg-[#F1F5F9] py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* 3 Architecture Pillars */}
        <div className="max-w-3xl">
          <p className="font-mono-num text-xs font-bold tracking-wide text-[#1D4ED8] uppercase">
            {content.eyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            {content.heading}
          </h2>
          <p className="mt-3 text-base text-[#334155]">{content.lead}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {content.pillars.map((pillar) => (
            <article
              key={pillar.step}
              className="rounded-sm border border-slate-200 bg-white p-6"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <span className="font-mono-num text-2xl font-bold text-[#0F172A]">
                  {pillar.step}
                </span>
                <span className="font-mono-num bg-[#F1F5F9] px-2.5 py-1 text-[11px] font-bold text-[#334155]">
                  {pillar.tech}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#0F172A]">{pillar.name}</h3>
              <p className="mt-1.5 text-sm font-semibold text-[#1D4ED8]">{pillar.benefit}</p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">{pillar.desc}</p>
            </article>
          ))}
        </div>

        {/* Included Value Stack Strip */}
        <div className="mt-10 rounded-sm border border-slate-300 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <FileCheck className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
            <h3 className="text-base font-bold text-[#0F172A]">{content.bonusesTitle}</h3>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
            {content.bonuses.map((bonus) => (
              <div key={bonus.title}>
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#0F172A]">{bonus.title}</h4>
                  <span className="font-mono-num text-xs font-bold text-[#1D4ED8]">
                    {bonus.valueLabel}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#334155]">{bonus.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Fixed-Fee Pricing Matrix */}
        <div className="mt-16">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-bold tracking-tight text-[#0F172A]">
              {content.pricingHeading}
            </h2>
            <p className="mt-2 text-base text-[#334155]">{content.pricingLead}</p>
          </div>

          <div className="mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
            {content.tiers.map((tier) => (
              <article
                key={tier.name}
                className={`relative flex flex-col justify-between rounded-sm bg-white p-7 ${
                  tier.featured
                    ? 'border-2 border-[#1D4ED8] shadow-md'
                    : 'border border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-xs font-bold tracking-wide text-[#475569] uppercase">
                      {tier.badge}
                    </span>
                    {tier.pill ? (
                      <span className="bg-[#1D4ED8] px-2.5 py-0.5 text-[11px] font-bold text-white uppercase">
                        {tier.pill}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A]">
                    {tier.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#334155]">{tier.desc}</p>

                  <div className="mt-6 border-y border-slate-200 py-4 tabular-nums">
                    <span className="font-mono-num text-4xl font-bold text-[#0F172A]">
                      {tier.price}
                    </span>
                    <span className="ml-2 block text-xs font-medium text-[#475569] sm:inline">
                      {content.vatNote}
                    </span>
                  </div>

                  <ul className="mt-6 space-y-3 text-sm">
                    {tier.features.map((feat) => (
                      <li
                        key={feat.text}
                        className={`flex items-start gap-2.5 ${
                          feat.ok ? 'text-[#0F172A]' : 'text-[#475569]'
                        }`}
                      >
                        {feat.ok ? (
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]"
                            aria-hidden="true"
                          />
                        ) : (
                          <X
                            className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                            aria-hidden="true"
                          />
                        )}
                        <span className={feat.strong ? 'font-semibold' : ''}>{feat.text}</span>
                      </li>
                    ))}
                  </ul>

                  {tier.roiBox ? (
                    <p className="mt-5 border-l-2 border-[#1D4ED8] bg-[#F1F5F9] p-3.5 text-xs leading-relaxed text-[#0F172A]">
                      {tier.roiBox}
                    </p>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectTier(tier.value)}
                  className={`mt-8 inline-flex min-h-[52px] w-full items-center justify-center rounded-sm px-5 text-sm font-bold transition-colors ${
                    tier.featured
                      ? 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                      : 'border border-[#0F172A] bg-white text-[#0F172A] hover:bg-[#0F172A] hover:text-white'
                  }`}
                >
                  {tier.cta}
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
