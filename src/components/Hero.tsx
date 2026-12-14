import { ArrowRight, Building2, Briefcase, ShieldCheck, Stethoscope, Wrench } from 'lucide-react';
import type { OfferVariantCopy } from '../config/offerVariants';
import type { RegionContent } from '../i18n/veltorContent';

interface HeroProps {
  variant: OfferVariantCopy;
  heroContent: RegionContent['hero'];
  onStartFunnel: (industryId?: string) => void;
}

const OPTION_ICONS: Record<string, typeof Wrench> = {
  handwerk: Wrench,
  medizin: Stethoscope,
  immobilien: Building2,
  b2b: Briefcase,
};

export default function Hero({ variant, heroContent, onStartFunnel }: HeroProps) {
  return (
    <section className="border-b border-slate-200 bg-white pt-10 pb-16 lg:pt-16 lg:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Asymmetric 12-Col Swiss Typographic Grid: 7 Cols Argumentation / 5 Cols Funnel Entry */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left 7 Columns */}
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 border-l-2 border-[#1D4ED8] pl-3 text-xs font-bold tracking-wide text-[#0F172A] uppercase">
              <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
              <span>{variant.authoritySubline}</span>
            </p>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-5xl sm:leading-[1.08]">
              {variant.h1}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#334155] sm:text-lg">
              {variant.subheadline}
            </p>

            {/* Primary CTA + Secondary Anchor (Fitts's Law: min-h-[52px], gap-4) */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onStartFunnel()}
                className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-sm bg-[#1D4ED8] px-6 text-base font-bold text-white transition-colors hover:bg-[#1E40AF]"
              >
                <span>{variant.primaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href="#problem"
                className="inline-flex min-h-[52px] items-center justify-center rounded-sm border border-slate-300 bg-white px-6 text-base font-semibold text-[#0F172A] transition-colors hover:border-[#0F172A] hover:bg-[#F1F5F9]"
              >
                {variant.secondaryCta}
              </a>
            </div>
            <p className="mt-2.5 text-xs font-semibold text-[#334155]">{variant.ctaBridge}</p>

            {/* Honest Damaging Admission */}
            <p className="mt-6 border-l-2 border-slate-300 bg-[#F1F5F9] px-4 py-3 text-xs leading-relaxed text-[#334155]">
              {variant.damagingAdmission}
            </p>

            {/* Tabular Swiss Operational Trust Ledger */}
            <dl className="mt-8 grid grid-cols-2 divide-y border-y border-slate-200 sm:grid-cols-4 sm:divide-x sm:divide-y-0 divide-slate-200 tabular-nums">
              {heroContent.trustLedger.map((item) => (
                <div key={item.label} className="px-3 py-4 first:pl-0">
                  <dt className="text-[11px] font-bold tracking-wide text-[#475569] uppercase">
                    {item.label}
                  </dt>
                  <dd className="mt-1 text-lg font-bold text-[#0F172A]">{item.value}</dd>
                  <dd className="mt-0.5 text-xs text-[#334155]">{item.detail}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right 5 Columns: Sticky-Style Immediate Step-1 Funnel Starter */}
          <div className="rounded-sm border border-slate-300 bg-[#F1F5F9] p-6 lg:col-span-5 lg:p-7">
            <div className="border-b border-slate-300 pb-4">
              <p className="font-mono-num text-xs font-bold tracking-wide text-[#1D4ED8] uppercase">
                {heroContent.quickStartEyebrow}
              </p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-[#0F172A]">
                {heroContent.quickStartTitle}
              </h2>
              <p className="mt-1 text-xs text-[#334155]">{heroContent.quickStartSub}</p>
            </div>

            <div className="mt-4 space-y-3">
              {heroContent.quickStartOptions.map((opt) => {
                const Icon = OPTION_ICONS[opt.id] || Briefcase;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onStartFunnel(opt.id)}
                    className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-sm border border-slate-300 bg-white px-4 py-3 text-left transition-colors hover:border-[#1D4ED8] hover:bg-blue-50/40"
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-5 w-5 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
                      <span>
                        <span className="block text-sm font-bold text-[#0F172A]">
                          {opt.label}
                        </span>
                        <span className="block text-xs text-[#334155]">{opt.sub}</span>
                      </span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#475569] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1D4ED8]"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-[#334155]">
              {heroContent.quickStartFootnote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
