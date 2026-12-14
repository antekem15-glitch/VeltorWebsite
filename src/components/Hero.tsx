import { ArrowDownRight, Calendar, Check, Mail, ShieldCheck, X } from 'lucide-react';
import type { JurisdictionId, OfferVariantCopy } from '../config/offerVariants';
import { OPERATOR, type ContentBundle } from '../i18n/shared';
import type { LandingMode } from '../utils/attribution';
import SystemEstimator, { type EstimatorSelection } from './SystemEstimator';

interface HeroProps {
  mode: LandingMode;
  jurisdiction: JurisdictionId;
  t: ContentBundle;
  variant: OfferVariantCopy;
  onStartFunnel: (selection?: EstimatorSelection) => void;
}

export default function Hero({
  mode,
  jurisdiction,
  t,
  variant,
  onStartFunnel,
}: HeroProps) {
  return (
    <>
      {/* Viewport 1: VELTOR Obsidian Command Hero (Zero Clutter, Maximum Contrast, Single Dominant Action) */}
      <section className="bg-veltor-grid border-b border-slate-800 py-10 text-white sm:py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left 7 columns: Value Prop, Primary CTA, Telemetry Strip, Verified Operator Anchor */}
            <div className="animate-veltor-enter lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-sm border border-slate-700/80 bg-obsidian-surface/90 px-3 py-1.5 text-xs font-semibold text-slate-200">
                <span className="h-2 w-2 rounded-full bg-signal-bright" aria-hidden="true" />
                <span>{t.heroEyebrow}</span>
              </div>

              <h1 className="mt-5 max-w-3xl text-[clamp(2.1rem,4.2vw,3.45rem)] font-bold leading-[1.06] tracking-[-0.035em] text-white">
                {variant.heroTitle}
              </h1>

              <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-slate-300 sm:text-lg">
                {variant.heroSubtitle}
              </p>

              {/* Single Unmistakable Primary Conversion Action + Subtle Secondary Anchor */}
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => onStartFunnel()}
                  className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-sm bg-accent-bright px-7 py-3 text-base font-bold text-obsidian shadow-lg shadow-sky-500/15 transition-colors duration-150 hover:bg-sky-300"
                >
                  <span>{variant.primaryCta}</span>
                  <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>

                {mode === 'CORPORATE_SITE' ? (
                  <a
                    href="#proof"
                    className="inline-flex min-h-[54px] items-center justify-center rounded-sm border border-slate-600/90 bg-obsidian-surface/60 px-5 py-3 text-sm font-semibold text-slate-100 transition-colors duration-150 hover:border-accent-bright hover:text-white"
                  >
                    {variant.secondaryCta}
                  </a>
                ) : (
                  <a
                    href={OPERATOR.calLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-sm border border-slate-600/90 bg-obsidian-surface/60 px-5 py-3 text-sm font-semibold text-slate-100 transition-colors duration-150 hover:border-accent-bright hover:text-white"
                  >
                    <Calendar className="h-4 w-4 shrink-0 text-accent-bright" aria-hidden="true" />
                    <span>{t.founderSlot.directCallLabel}</span>
                  </a>
                )}
              </div>

              <p className="mt-3 text-xs font-medium text-slate-300">{variant.primaryCtaBridge}</p>

              {/* Scannable 3-Point Telemetry Bar */}
              <dl className="mt-8 grid grid-cols-3 divide-x divide-slate-800 rounded-sm border border-slate-800 bg-obsidian-surface/85 tabular-nums">
                {t.heroProofStrip.map((item, idx) => (
                  <div key={item.label} className="flex flex-col-reverse px-3.5 py-3.5 sm:px-5">
                    <dt className="mt-0.5 text-[11px] font-medium leading-snug text-slate-300 sm:text-xs">
                      {item.label}
                    </dt>
                    <dd
                      className={`font-display text-lg font-bold tracking-tight sm:text-2xl ${
                        idx === 0
                          ? 'text-accent-bright'
                          : idx === 1
                          ? 'text-signal-bright'
                          : 'text-white'
                      }`}
                    >
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Compact Verified Operator Anchor (Zero Placeholders) */}
              <div className="mt-6 flex flex-col gap-3 rounded-sm border border-slate-800 bg-obsidian-surface/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-signal-bright"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-bold text-white sm:text-sm">{t.founderSlot.caption}</p>
                    <p className="mt-0.5 text-xs text-slate-300">{t.founderSlot.subtitle}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <a
                    href={`mailto:${OPERATOR.email}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-slate-200 underline hover:text-white"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0 text-accent-bright" aria-hidden="true" />
                    <span>{OPERATOR.email}</span>
                  </a>
                  <a
                    href={OPERATOR.calLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-accent-bright underline hover:text-sky-300"
                  >
                    <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.founderSlot.directCallLabel}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right 5 columns: VELTOR Interactive Vector Spec Terminal */}
            <div className="lg:col-span-5">
              <SystemEstimator t={t} onRequestAudit={(sel) => onStartFunnel(sel)} />
            </div>
          </div>
        </div>
      </section>

      {/* Viewport 2: Crisp Light Proof, Before/After Transformation & Verified Operator Registry */}
      <section id="proof" className="bg-swiss-grid border-b border-slate-200 py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-end justify-between gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {t.credibilityBridge.heading}
              </h2>
              <p className="mt-2.5 max-w-[66ch] text-base leading-relaxed text-body">
                {t.credibilityBridge.subtitle}
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <div className="inline-block rounded-sm border border-slate-300 bg-canvas px-4 py-3 text-left text-xs leading-relaxed text-ink">
                {variant.damagingAdmission}
              </div>
            </div>
          </div>

          {/* Before vs. After Conversion Transformation Matrix */}
          <div className="mt-10 overflow-hidden rounded-sm border border-slate-200 bg-canvas shadow-xs">
            <div className="border-b border-slate-200 bg-surface px-5 py-3.5 sm:px-6">
              <h3 className="text-sm font-bold tracking-tight text-ink">
                {t.credibilityBridge.beforeAfterTitle}
              </h3>
            </div>
            <div className="divide-y divide-slate-200">
              <div className="hidden grid-cols-12 bg-surface/60 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-muted md:grid">
                <div className="col-span-4">{jurisdiction === 'dach' ? 'Kriterium' : 'Metric'}</div>
                <div className="col-span-4">{t.credibilityBridge.beforeLabel}</div>
                <div className="col-span-4 text-accent">{t.credibilityBridge.afterLabel}</div>
              </div>
              {t.credibilityBridge.beforeAfterRows.map((row) => (
                <div
                  key={row.metric}
                  className="grid grid-cols-1 gap-2 px-5 py-4 sm:px-6 md:grid-cols-12 md:items-center md:gap-4"
                >
                  <div className="text-sm font-bold text-ink md:col-span-4">{row.metric}</div>
                  <div className="flex items-start gap-2 text-xs text-muted md:col-span-4 sm:text-sm">
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <span>{row.before}</span>
                  </div>
                  <div className="flex items-start gap-2 rounded-sm bg-signal-soft/70 px-3 py-1.5 text-xs font-semibold text-ink md:col-span-4 sm:text-sm">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-signal"
                      aria-hidden="true"
                    />
                    <span className="tabular-nums">{row.after}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Inspectable Live Architecture Telemetry */}
          <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
            {t.credibilityBridge.specs.map((spec) => (
              <div key={spec.label} className="bg-canvas p-5">
                <p className="text-xs font-semibold text-muted">{spec.label}</p>
                <p className="mt-2 font-display text-2xl font-bold tracking-tight text-ink tabular-nums">
                  {spec.value}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-body">{spec.detail}</p>
              </div>
            ))}
          </div>

          {/* Verified Operator Disclosures (100% real data, zero placeholders) */}
          <div className="mt-8 rounded-sm border border-slate-200 bg-canvas p-5 sm:p-6">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <ShieldCheck className="h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
              <h3 className="text-sm font-bold text-ink">
                {t.credibilityBridge.registryBlockTitle}
              </h3>
            </div>
            <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
              {t.credibilityBridge.registryRows.map((row) => (
                <div key={row.label} className="border-b border-slate-100 pb-2.5">
                  <dt className="text-xs font-semibold text-muted">{row.label}</dt>
                  <dd className="mt-0.5 text-xs font-semibold text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
