import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Calendar, CheckCircle2, ExternalLink, Mail, ShieldCheck } from 'lucide-react';
import type { JurisdictionId } from '../config/offerVariants';
import { JURISDICTIONS, OPERATOR, type ContentBundle } from '../i18n/shared';
import type { LeadSubmissionResult } from '../utils/submissionStore';
import { applyDocumentSeoMeta } from '../utils/seoMeta';
import CookieBanner from './CookieBanner';
import ExternalEmbedGate from './ExternalEmbedGate';
import JurisdictionSwitcher from './JurisdictionSwitcher';
import SkipLink from './SkipLink';

const ALLOWED_CAL_ORIGINS = new Set(['https://cal.com', 'https://app.cal.com']);

function resolveSafeCalEmbedUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (ALLOWED_CAL_ORIGINS.has(parsed.origin)) {
      parsed.searchParams.set('embed', 'true');
      parsed.searchParams.set('theme', 'light');
      return parsed.toString();
    }
  } catch {
    // Fall back to canonical Cal.com link
  }
  return 'https://cal.com/veltorcore/15min?embed=true&theme=light';
}

interface ThankYouViewProps {
  result: LeadSubmissionResult | null;
  jurisdiction: JurisdictionId;
  t: ContentBundle;
  onChangeJurisdiction: (next: JurisdictionId) => void;
  onReturnHome: () => void;
}

export default function ThankYouView({
  result,
  jurisdiction,
  t,
  onChangeJurisdiction,
  onReturnHome,
}: ThankYouViewProps) {
  const ty = t.thankYou;
  const activeJur = JURISDICTIONS.find((j) => j.id === jurisdiction) || JURISDICTIONS[0];
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const [cookieOpenCount, setCookieOpenCount] = useState(0);
  const isGerman = jurisdiction === 'dach';

  useEffect(() => {
    headingRef.current?.focus();
  }, []);
  const channelText = result
    ? ty.channelMessages[result.channel] || ty.channelMessages.direct
    : ty.channelMessages.direct;
  const isPriority = result?.routingQueue === 'VELTOR_PRIORITY_CLOSER';
  const localizedQueue = isPriority ? ty.queueLabels.priority : ty.queueLabels.standard;
  const localizedSla = isPriority ? ty.slaLabels.priority : ty.slaLabels.standard;
  const calEmbedUrl = resolveSafeCalEmbedUrl(OPERATOR.calLink);

  useEffect(() => {
    const thankYouPath = jurisdiction === 'dach' ? '/danke' : '/thank-you';
    applyDocumentSeoMeta({
      lang: activeJur.lang,
      title: ty.pageTitle,
      description:
        jurisdiction === 'dach'
          ? 'Bestätigung Ihrer VELTOR Website-Check-Anfrage und direkte Buchung Ihres 15-Minuten-Termins.'
          : 'Confirmation of your VELTOR website audit request and direct 15-minute discovery call booking.',
      canonicalUrl: `${OPERATOR.domain}${thankYouPath}`,
    });

    let metaRobots = document.querySelector('meta[name="robots"]');
    if (!metaRobots) {
      metaRobots = document.createElement('meta');
      metaRobots.setAttribute('name', 'robots');
      document.head.appendChild(metaRobots);
    }
    metaRobots.setAttribute('content', 'noindex, nofollow');

    window.scrollTo({ top: 0, behavior: 'instant' });

    return () => {
      const robotsEl = document.querySelector('meta[name="robots"]');
      if (robotsEl) {
        robotsEl.setAttribute('content', 'index, follow');
      }
    };
  }, [activeJur.lang, jurisdiction, ty.pageTitle]);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-ivory text-ink">
      <SkipLink label={t.skipToContent} />
      {/* Minimal Distraction-Free Basalt Top Bar */}
      <header className="sticky top-0 z-40 border-b border-brass/35 bg-basalt">
        <div className="mx-auto flex min-h-[64px] max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <a
              href={jurisdiction === 'dach' ? '/' : `/?region=${jurisdiction}`}
              onClick={(e) => {
                e.preventDefault();
                onReturnHome();
              }}
              aria-label={`${OPERATOR.brand} Home`}
              className="flex min-h-[44px] shrink-0 items-center gap-2.5 text-chalk no-underline transition-opacity hover:opacity-90"
            >
              <img
                src="/favicon.svg"
                alt=""
                width={32}
                height={32}
                className="h-8 w-8 shrink-0 border border-brass/75"
              />
              <span className="font-display text-sm font-extrabold tracking-[0.22em] text-chalk">
                {OPERATOR.brand}
              </span>
            </a>

            <span className="hidden h-5 w-px bg-basalt-rule sm:inline-block" aria-hidden="true" />

            <button
              type="button"
              onClick={onReturnHome}
              className="hidden min-h-[44px] items-center gap-1.5 text-xs font-bold text-chalk-muted transition-colors hover:text-brass sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ty.backToSite}</span>
            </button>
          </div>

          <JurisdictionSwitcher
            jurisdiction={jurisdiction}
            onSelect={onChangeJurisdiction}
            ariaLabel={t.footer.jurisdictionSwitchLabel}
            tone="dark"
          />
        </div>
      </header>

      <main id="main-content">
        {/* Engraved Vienna Slate Confirmation Dossier Header */}
        <section className="bg-basalt px-3 py-6 text-chalk sm:px-6 sm:py-8 lg:px-8">
          <div className="mx-auto max-w-7xl border border-brass/55 bg-basalt-plaque">
            <div className="h-1 w-full bg-brass" aria-hidden="true" />

            <div className="p-5 sm:p-8 lg:p-10">
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center border border-signal-bright/50 bg-signal/20 text-signal-bright">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h1
                    ref={headingRef}
                    tabIndex={-1}
                    className="break-words text-2xl font-extrabold tracking-[-0.025em] text-chalk sm:text-3xl lg:text-4xl"
                  >
                    {result ? `${ty.heading}, ${result.fullName}.` : ty.fallbackHeading}
                  </h1>
                  <p className="font-editorial mt-2.5 max-w-[68ch] text-base leading-relaxed text-chalk-muted sm:text-lg">
                    {channelText}
                  </p>
                </div>
              </div>

              {result && (
                <dl className="mt-7 grid grid-cols-1 divide-y divide-basalt-rule border-t border-brass/50 pt-1 tabular-nums sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <div className="py-4 sm:pr-5">
                    <dt className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-chalk-dim">
                      {ty.referenceLabel}
                    </dt>
                    <dd className="mt-1 font-mono-num text-sm font-bold text-chalk sm:text-base">
                      {result.referenceId}
                    </dd>
                  </div>
                  <div className="py-4 sm:px-5">
                    <dt className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-chalk-dim">
                      {ty.queueLabel}
                    </dt>
                    <dd className="mt-1 text-sm font-extrabold text-brass sm:text-base">
                      {localizedQueue}
                    </dd>
                  </div>
                  <div className="py-4 sm:pl-5">
                    <dt className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-chalk-dim">
                      {ty.slaLabel}
                    </dt>
                    <dd className="mt-1 text-sm font-extrabold text-chalk sm:text-base">
                      {localizedSla}
                    </dd>
                  </div>
                </dl>
              )}
            </div>
          </div>
        </section>

        {/* Main 2-Column Action Area: Preparation Checklist + Embedded Cal.com Calendar */}
        <section className="bg-ivory py-10 sm:py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left Column: Preparation & Direct Contact */}
              <div className="order-2 space-y-6 lg:order-1 lg:col-span-5">
                <div className="border-2 border-basalt bg-ivory-paper p-5 sm:p-7">
                  <div className="flex items-center gap-2.5 border-b border-stone-rule pb-3.5">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
                    <h2 className="text-base font-extrabold tracking-tight text-ink">
                      {ty.checklistHeading}
                    </h2>
                  </div>
                  <ol className="mt-5 space-y-4">
                    {ty.checklistItems.map((item, idx) => (
                      <li key={item} className="flex items-start gap-3">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center bg-basalt font-mono-num text-[11px] font-bold text-brass">
                          0{idx + 1}
                        </span>
                        <span className="text-sm leading-relaxed text-body">{item}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="border border-stone-rule bg-ivory-paper p-5 sm:p-6">
                  <p className="text-xs font-bold text-ink">{ty.directContactNote}</p>
                  <a
                    href={`mailto:${OPERATOR.email}`}
                    className="mt-2.5 inline-flex min-h-[44px] items-center gap-2 font-mono-num text-xs font-bold text-brass-ink underline hover:text-ink"
                  >
                    <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{OPERATOR.email}</span>
                  </a>

                  <div className="mt-4 flex flex-col gap-2.5 border-t border-stone-rule pt-4 sm:flex-row sm:flex-wrap">
                    <a
                      href={OPERATOR.calLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-brass px-4 text-xs font-extrabold text-basalt transition-colors hover:bg-brass-hover"
                    >
                      <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{ty.calendarCta}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={onReturnHome}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-stone-rule bg-ivory px-4 text-xs font-bold text-ink transition-colors hover:border-basalt"
                    >
                      <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{ty.resetButton}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: Embedded Cal.com 15-Minute Scheduler */}
              <div className="order-1 lg:order-2 lg:col-span-7">
                <div className="border-2 border-basalt bg-ivory-paper">
                  <div className="border-b border-stone-rule bg-basalt px-5 py-4 text-chalk sm:px-6">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="h-4 w-4 shrink-0 text-brass" aria-hidden="true" />
                      <h2 className="text-base font-extrabold tracking-tight text-chalk sm:text-lg">
                        {ty.calendarHeading}
                      </h2>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-chalk-muted">
                      {ty.calendarSubline}
                    </p>
                  </div>

                  <div className="w-full overflow-hidden bg-white">
                    <ExternalEmbedGate
                      providerName="Cal.com, Inc."
                      providerJurisdiction="USA"
                      embedLabel={
                        isGerman
                          ? 'Externen Kalender von Cal.com laden'
                          : 'Load external Cal.com calendar'
                      }
                      description={
                        isGerman
                          ? 'Zum Schutz Ihrer Privatsphäre wird der Terminkalender erst nach Ihrem Klick geladen. Dabei werden Verbindungsdaten (u. a. IP-Adresse) an Cal.com, Inc. (USA) übertragen und ggf. technisch erforderliche Drittanbieter-Cookies (z. B. Cloudflare __cf_bm) gesetzt.'
                          : 'To protect your privacy, the booking calendar is loaded only after you click below. Loading it connects your browser to Cal.com, Inc. (USA), transmits your IP address, and may set third-party security cookies (such as Cloudflare __cf_bm).'
                      }
                      loadButtonLabel={
                        isGerman ? 'Kalender jetzt laden (Cal.com)' : 'Load calendar now (Cal.com)'
                      }
                      openExternalLabel={ty.calendarCta}
                      externalUrl={OPERATOR.calLink}
                      privacyPath={`/privacy/${jurisdiction}`}
                      privacyLinkLabel={activeJur.privacyLabel}
                      minHeightClass="min-h-[420px]"
                    >
                      <iframe
                        src={calEmbedUrl}
                        title={ty.calendarHeading}
                        loading="eager"
                        referrerPolicy="no-referrer"
                        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                        width="100%"
                        height="680"
                        className="block h-[620px] w-full border-0 sm:h-[680px]"
                      />
                    </ExternalEmbedGate>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Statutory Footer */}
      <footer className="border-t border-brass/35 bg-basalt text-chalk-muted">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 py-6 text-xs sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p className="font-mono-num text-[11px] text-chalk-dim">{t.footer.rightsNote}</p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={activeJur.legalNoticePath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-chalk underline hover:text-brass"
            >
              <span>{activeJur.legalNoticeLabel}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href={`/privacy/${jurisdiction}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-chalk underline hover:text-brass"
            >
              <span>{activeJur.privacyLabel}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => setCookieOpenCount((c) => c + 1)}
              className="inline-flex min-h-[44px] items-center font-semibold text-chalk underline hover:text-brass"
            >
              {t.footer.cookieSettings}
            </button>
          </div>
        </div>
      </footer>

      {cookieOpenCount > 0 && (
        <CookieBanner
          jurisdiction={jurisdiction}
          t={t}
          forceOpenCount={cookieOpenCount}
        />
      )}
    </div>
  );
}
