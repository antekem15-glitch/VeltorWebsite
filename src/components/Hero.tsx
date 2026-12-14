import { ArrowDownRight, Camera, Mail, Phone, ShieldCheck } from 'lucide-react';
import type { JurisdictionId, OfferVariantCopy } from '../config/offerVariants';
import {
  JURISDICTIONS,
  OPERATOR,
  getOperatorPhoneDisplay,
  getOperatorPhoneHref,
  type ContentBundle,
} from '../i18n/shared';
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
  const activeJur = JURISDICTIONS.find((j) => j.id === jurisdiction) || JURISDICTIONS[0];
  const phoneDisplay = getOperatorPhoneDisplay(jurisdiction);
  const phoneHref = getOperatorPhoneHref(jurisdiction);

  return (
    <>
      <section className="bg-swiss-grid border-b border-slate-200 py-10 sm:py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left 7 columns: Expressive Swiss Display Typography, Scannable Proof Strip, Authority Anchor */}
            <div className="lg:col-span-7">
              <h1 className="max-w-3xl text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ink">
                {variant.heroTitle}
              </h1>

              <p className="mt-5 max-w-[64ch] text-base leading-relaxed text-body sm:text-lg">
                {variant.heroSubtitle}
              </p>

              {/* Scannable 3-Point Verifiable Architecture Strip */}
              <dl className="mt-6 grid grid-cols-3 divide-x divide-slate-200 rounded-sm border border-slate-200 bg-canvas tabular-nums">
                {t.heroProofStrip.map((item) => (
                  <div key={item.label} className="px-3.5 py-3 sm:px-4">
                    <dt className="text-xs font-medium text-body">{item.label}</dt>
                    <dd className="mt-0.5 text-base font-bold tracking-tight text-ink sm:text-lg">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Action Row: Ink Anchor CTA (leaves Cobalt salience to the interactive Spec Terminal CTA) */}
              <div className="mt-7 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => onStartFunnel()}
                  className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-sm bg-ink px-6 py-3 text-base font-semibold text-white transition-colors duration-150 hover:bg-ink-elevated"
                >
                  <span>{variant.primaryCta}</span>
                  <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>

                {activeJur.hasMandatoryPhoneCta ? (
                  phoneHref ? (
                    <a
                      href={phoneHref}
                      className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-sm border border-ink bg-canvas px-5 py-3 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-surface"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      <span>{t.nav.mobileCallLabel}</span>
                    </a>
                  ) : (
                    <a
                      href={`mailto:${OPERATOR.email}`}
                      className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-sm border border-ink bg-canvas px-5 py-3 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-surface"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      <span>{t.nav.mobileCallFallbackLabel}</span>
                    </a>
                  )
                ) : (
                  mode === 'CORPORATE_SITE' && (
                    <a
                      href="#proof"
                      className="inline-flex min-h-[54px] items-center justify-center rounded-sm border border-slate-300 bg-canvas px-5 py-3 text-sm font-semibold text-ink transition-colors duration-150 hover:border-ink hover:bg-surface"
                    >
                      {variant.secondaryCta}
                    </a>
                  )
                )}
              </div>

              <p className="mt-2.5 text-xs font-medium text-body">{variant.primaryCtaBridge}</p>

              {/* Damaging Admission (honest boundary builds instant B2B trust) */}
              <div className="mt-6 rounded-sm border border-slate-200 bg-canvas p-4">
                <p className="max-w-[66ch] text-sm leading-relaxed text-ink">
                  {variant.damagingAdmission}
                </p>
              </div>

              {/* DACH Mandatory Real Founder Photo Slot (4:5 - NEVER an initials circle) */}
              {activeJur.showFounderPhotoSlot ? (
                <div className="mt-6 grid grid-cols-1 items-center gap-4 rounded-sm border border-slate-200 bg-canvas p-4 sm:grid-cols-[84px_1fr]">
                  {OPERATOR.founderPhotoPlaceholderUrl ? (
                    <img
                      src={OPERATOR.founderPhotoPlaceholderUrl}
                      alt={`${OPERATOR.owner}, ${OPERATOR.ownerRoleDe}`}
                      width={84}
                      height={105}
                      className="aspect-[4/5] w-[84px] rounded-sm border border-slate-200 object-cover"
                    />
                  ) : (
                    <figure className="m-0 flex aspect-[4/5] w-[84px] flex-col items-center justify-center rounded-sm border border-dashed border-slate-400 bg-surface p-2 text-center">
                      <Camera className="h-4 w-4 text-body" aria-hidden="true" />
                      <figcaption className="mt-1 text-xs font-semibold leading-tight text-ink">
                        FOTO 4:5
                      </figcaption>
                    </figure>
                  )}

                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink">{t.founderSlot.caption}</p>
                    <p className="mt-0.5 text-xs text-body">{t.founderSlot.slotCode}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-body">
                      <a
                        href={`mailto:${OPERATOR.email}`}
                        className="inline-flex items-center gap-1 font-semibold text-ink underline hover:text-accent"
                      >
                        <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{OPERATOR.email}</span>
                      </a>
                      <span>{phoneDisplay}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-slate-200 bg-canvas px-4 py-3.5 text-xs text-body">
                  <div className="flex items-center gap-2 font-semibold text-ink">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>
                      {OPERATOR.brand} | {OPERATOR.owner} ({OPERATOR.ownerRoleEn})
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <a
                      href={`mailto:${OPERATOR.email}`}
                      className="font-semibold text-ink underline hover:text-accent"
                    >
                      {OPERATOR.email}
                    </a>
                    {phoneHref ? (
                      <a
                        href={phoneHref}
                        className="font-semibold text-ink underline hover:text-accent"
                      >
                        {phoneDisplay}
                      </a>
                    ) : (
                      <span className="font-medium text-body">{phoneDisplay}</span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right 5 columns: Signature Dark-Header SystemEstimator */}
            <div className="lg:col-span-5">
              <SystemEstimator t={t} onRequestAudit={(sel) => onStartFunnel(sel)} />
            </div>
          </div>
        </div>
      </section>

      {/* Viewport 2: Credibility Bridge (Verifiable Architecture & Registry Proof BEFORE Mechanism) */}
      <section id="proof" className="border-b border-slate-200 bg-surface py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {t.credibilityBridge.heading}
            </h2>
            <p className="mt-2.5 max-w-[68ch] text-base text-body">
              {t.credibilityBridge.subtitle}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
            {t.credibilityBridge.specs.map((spec) => (
              <div key={spec.label} className="bg-canvas p-5">
                <p className="text-xs font-semibold text-body">{spec.label}</p>
                <p className="mt-2 text-2xl font-bold tracking-tight text-ink tabular-nums">
                  {spec.value}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-body">{spec.detail}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-sm border border-slate-200 bg-canvas p-5 sm:p-6">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <ShieldCheck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <h3 className="text-sm font-bold text-ink">
                {t.credibilityBridge.registryBlockTitle}
              </h3>
            </div>
            <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
              {t.credibilityBridge.registryRows.map((row) => (
                <div key={row.label} className="border-b border-slate-100 pb-2.5">
                  <dt className="text-xs font-semibold text-body">{row.label}</dt>
                  <dd className="mt-0.5 text-xs font-medium text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
