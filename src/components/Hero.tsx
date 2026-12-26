import { Calendar, Check, Mail, ShieldCheck, X } from 'lucide-react';
import type { JurisdictionId, OfferVariantCopy } from '../config/offerVariants';
import { OPERATOR, type ContentBundle } from '../i18n/shared';
import type { LandingMode } from '../utils/attribution';
import { scrollToSection } from '../utils/scrollToSection';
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
      <section className="bg-basalt px-3 py-4 text-chalk sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-7xl border border-brass/55 bg-basalt-plaque">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-basalt-rule px-4 py-2.5 font-mono-num text-xs tracking-[0.06em] sm:px-8 lg:px-10">
            <span className="flex items-center gap-2.5 text-brass">
              <span className="inline-block h-px w-5 bg-brass" aria-hidden="true" />
              <span>{t.heroEyebrow}</span>
            </span>
            <span className="hidden text-chalk-dim sm:inline">{t.founderSlot.subtitle}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex min-w-0 flex-col justify-between p-5 sm:p-8 lg:col-span-7 lg:border-r lg:border-basalt-rule lg:p-9">
              <div className="min-w-0">
                <h1 className="max-w-3xl break-words text-[clamp(1.75rem,3.9vw,3.3rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-chalk">
                  {mode === 'CAMPAIGN_LANDING_PAGE' ? variant.campaignHeroTitle : variant.heroTitle}
                </h1>

                <p className="font-editorial mt-4 max-w-[60ch] text-base leading-relaxed text-chalk-muted sm:mt-5 sm:text-[1.16rem]">
                  {variant.heroSubtitle}
                </p>

                <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:items-center">
                  <button
                    id="hero-primary-cta"
                    type="button"
                    onClick={() => onStartFunnel()}
                    className="inline-flex min-h-[52px] items-center justify-center bg-brass px-7 py-3 text-[15px] font-extrabold text-basalt transition-colors duration-150 hover:bg-brass-hover"
                  >
                    {variant.primaryCta}
                  </button>

                  {mode === 'CORPORATE_SITE' ? (
                    <a
                      href="#packages"
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        if (scrollToSection('packages')) {
                          e.preventDefault();
                          window.history.replaceState(null, '', '#packages');
                        }
                      }}
                      className="inline-flex min-h-[54px] items-center justify-center border border-chalk-dim/55 px-6 py-3 text-sm font-bold text-chalk transition-colors duration-150 hover:border-brass hover:text-brass"
                    >
                      {variant.secondaryCta}
                    </a>
                  ) : (
                    <a
                      href={OPERATOR.calLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[54px] items-center justify-center gap-2 border border-chalk-dim/55 px-6 py-3 text-sm font-bold text-chalk transition-colors duration-150 hover:border-brass hover:text-brass"
                    >
                      <Calendar className="h-4 w-4 shrink-0 text-brass" aria-hidden="true" />
                      <span>{t.founderSlot.directCallLabel}</span>
                    </a>
                  )}
                </div>

                <p className="mt-3.5 font-mono-num text-xs text-chalk-dim">
                  {variant.primaryCtaBridge}
                </p>
              </div>

              <div className="mt-7 lg:mt-8">
                <dl className="grid grid-cols-3 gap-3 border-t border-brass/75 pt-5 tabular-nums sm:gap-6">
                  {t.heroProofStrip.map((item, idx) => (
                    <div key={item.label} className="flex min-w-0 flex-col-reverse">
                      <dt className="mt-1 break-words text-xs font-medium leading-snug text-chalk-dim sm:text-xs">
                        {item.label}
                      </dt>
                      <dd
                        className={`font-display text-lg font-extrabold tracking-tight sm:text-3xl ${
                          idx === 1 ? 'text-brass' : 'text-chalk'
                        }`}
                      >
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                {/* Engraved Founder Sign-Off */}
                <div className="mt-6 flex flex-col gap-3 border-t border-basalt-rule pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-brass" aria-hidden="true" />
                    <span className="text-xs font-bold text-chalk">{t.founderSlot.caption}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 font-mono-num text-xs">
                    <a
                      href={`mailto:${OPERATOR.email}`}
                      className="inline-flex min-h-[24px] items-center gap-1.5 py-1 text-chalk-muted underline hover:text-chalk"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0 text-brass" aria-hidden="true" />
                      <span>{OPERATOR.email}</span>
                    </a>
                    <a
                      href={OPERATOR.calLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[24px] items-center gap-1.5 py-1 font-semibold text-brass underline hover:text-brass-hover"
                    >
                      <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{t.founderSlot.directCallLabel}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="min-w-0 border-t border-basalt-rule bg-basalt/40 p-4 sm:p-6 lg:col-span-5 lg:border-t-0 lg:p-7">
              <SystemEstimator t={t} onRequestAudit={(sel) => onStartFunnel(sel)} />
            </div>
          </div>
        </div>
      </section>

      {/* Viewport 2: Warm Ivory Editorial Proof Folio & Before/After Engineering Ledger */}
      <section id="proof" className="border-b border-stone-rule bg-ivory py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-ink sm:text-4xl">
                {t.credibilityBridge.heading}
              </h2>
              <p className="font-editorial mt-3.5 max-w-[64ch] text-lg leading-relaxed text-body">
                {t.credibilityBridge.subtitle}
              </p>
            </div>
            <div className="border-t-2 border-basalt pt-4 lg:col-span-5 lg:mt-2">
              <p className="text-xs leading-relaxed text-body">{variant.damagingAdmission}</p>
            </div>
          </div>

          {/* Full-Width Hairline Before vs. After Ledger */}
          <div className="mt-12 border-t-2 border-basalt">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-rule py-4">
              <h3 className="text-sm font-extrabold tracking-tight text-ink">
                {t.credibilityBridge.beforeAfterTitle}
              </h3>
              <span className="font-mono-num text-xs font-semibold text-brass-ink">
                {jurisdiction === 'dach' ? 'LIVE-VERGLEICH' : 'LIVE COMPARISON'}
              </span>
            </div>

            <div className="hidden grid-cols-12 border-b border-stone-rule py-3 font-mono-num text-xs font-semibold uppercase tracking-wider text-muted md:grid">
              <div className="col-span-4">{jurisdiction === 'dach' ? 'Kriterium' : 'Metric'}</div>
              <div className="col-span-4">{t.credibilityBridge.beforeLabel}</div>
              <div className="col-span-4 text-signal">{t.credibilityBridge.afterLabel}</div>
            </div>

            <div className="divide-y divide-stone-rule border-b border-stone-rule">
              {t.credibilityBridge.beforeAfterRows.map((row) => (
                <div
                  key={row.metric}
                  className="grid grid-cols-1 gap-2 py-4 md:grid-cols-12 md:items-center md:gap-4"
                >
                  <div className="text-sm font-extrabold text-ink md:col-span-4">{row.metric}</div>
                  <div className="flex items-start gap-2 text-xs text-body md:col-span-4 sm:text-sm">
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-loss" aria-hidden="true" />
                    <span>{row.before}</span>
                  </div>
                  <div className="flex items-start gap-2 bg-signal-soft/80 px-3 py-2 text-xs font-bold text-ink md:col-span-4 sm:text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
                    <span className="tabular-nums">{row.after}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Unboxed 4-Column Ruled Engineering Specs */}
          <div className="mt-12 grid grid-cols-1 divide-y divide-stone-rule border-y border-stone-rule sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {t.credibilityBridge.specs.map((spec) => (
              <div key={spec.label} className="py-6 sm:px-5 first:sm:pl-0 last:sm:pr-0">
                <p className="font-mono-num text-xs font-semibold uppercase tracking-wider text-muted">
                  {spec.label}
                </p>
                <p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink tabular-nums">
                  {spec.value}
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-body">{spec.detail}</p>
              </div>
            ))}
          </div>

          {/* Engraved Operator Registry Bar */}
          <div className="mt-12 border border-stone-rule bg-ivory-paper p-6">
            <div className="flex items-center gap-2.5 border-b border-stone-rule pb-3">
              <ShieldCheck className="h-4 w-4 shrink-0 text-brass-ink" aria-hidden="true" />
              <h3 className="text-sm font-extrabold tracking-tight text-ink">
                {t.credibilityBridge.registryBlockTitle}
              </h3>
            </div>
            <dl className="mt-4 grid grid-cols-1 gap-x-10 gap-y-3.5 text-sm sm:grid-cols-2">
              {t.credibilityBridge.registryRows.map((row) => (
                <div key={row.label} className="border-b border-stone-rule/60 pb-2.5">
                  <dt className="font-mono-num text-xs font-semibold text-muted">{row.label}</dt>
                  <dd className="mt-0.5 text-xs font-bold text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="leistungen" className="border-t border-stone-rule bg-ivory px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <p className="font-mono-num text-xs font-semibold uppercase tracking-wider text-brass-ink">
            Leistungen im Überblick
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            B2B-Websites, Landingpages und Anfrage-Automatik aus einer Hand
          </h2>
          <p className="font-editorial mt-4 text-base leading-relaxed text-body">
            VELTOR entwickelt schnelle B2B-Websites, die auf Smartphones in unter 1,5 Sekunden laden,
            sowie eigene Landingpages für Google Ads und Meta Ads. Jede Seite ist darauf ausgelegt,
            passende B2B-Anfragen in unter 60 Sekunden vorzuprüfen und direkt in Ihren Kalender zu
            leiten.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-body">
            Die Anfrage-Automatik ersetzt leere Kontaktformulare durch einen kurzen, mehrstufigen
            Website-Check: Interessenten wählen Branche, Projektumfang und Zeitrahmen. Ihre Angaben
            werden sicher in einer Datenbank gespeichert, automatisch bestätigt und als strukturierte
            Zusammenfassung an Ihr Team weitergeleitet. So erreichen qualifizierte Anfragen schneller
            die richtige Person, während unpassende Kontakte vorab aussortiert werden.
          </p>
          <h3 className="mt-8 text-lg font-extrabold tracking-tight text-ink">
            Feste Pakete für jede Ausgangslage
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-body">
            Ob VELTOR Core für eine schnelle Unternehmenswebsite, Vector Engine mit eigener
            Ads-Landingpage und Terminbuchung oder Command für mehrere Märkte in AT/DE, den USA und Irland:
            Alle Pakete werden als Einmal-Setup ab €4.900 mit vollem Code-Eigentum übergeben. Ein
            monatliches Agentur-Abo ist nicht erforderlich; Wartung und Weiterentwicklung bleiben
            optional.
          </p>
          <h3 className="mt-8 text-lg font-extrabold tracking-tight text-ink">
            Häufige Fragen zu Website, Landingpage und Anfrage-Prüfung
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-body">
            <strong>Wie schnell sollte eine B2B-Website laden?</strong> Gerade Besucher aus Google-
            und Meta-Kampagnen springen bei langsamen Seiten sofort ab. Deshalb optimieren wir
            Ladezeit, Bilder und Schriften für mobile Geräte auf unter 1,5 Sekunden und halten die
            Seite auch bei langsamer Verbindung stabil.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-body">
            <strong>Was passiert nach dem Absenden des Website-Checks?</strong> Jede Anfrage wird
            zuerst sicher gespeichert und anschließend automatisch bestätigt. Passende Interessenten
            erhalten direkt die Möglichkeit, einen 15-Minuten-Termin im Kalender zu buchen; Ihr Team
            bekommt eine klare Übersicht über Branche, Umfang und Paketwunsch.
          </p>
        </div>
      </section>
    </>
  );
}
