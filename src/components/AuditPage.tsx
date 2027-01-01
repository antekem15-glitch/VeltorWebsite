import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  ExternalLink,
  Mail,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { AUDITS, type AuditEntry } from '../data/audits';
import { DACH_CONTENT } from '../i18n/dach';
import { IE_CONTENT } from '../i18n/ie';
import { OPERATOR } from '../i18n/shared';
import CookieBanner from './CookieBanner';
import ExternalEmbedGate from './ExternalEmbedGate';
import SkipLink from './SkipLink';

interface AuditPageProps {
  slug: string;
}

const ALLOWED_CAL_ORIGINS = new Set(['https://cal.com', 'https://app.cal.com']);
const ALLOWED_LOOM_ORIGINS = new Set(['https://www.loom.com', 'https://loom.com']);

function resolveSafeCalEmbedUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (ALLOWED_CAL_ORIGINS.has(parsed.origin)) {
      parsed.searchParams.set('embed', 'true');
      parsed.searchParams.set('theme', 'light');
      return parsed.toString();
    }
  } catch {
    // Fall back to default operator link
  }
  return 'https://cal.com/veltorcore/15min?embed=true&theme=light';
}

function resolveSafeCalExternalUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (ALLOWED_CAL_ORIGINS.has(parsed.origin)) {
      return parsed.toString();
    }
  } catch {
    // Fall back to default operator link
  }
  return OPERATOR.calLink;
}

/**
 * Accepts Loom share or embed URLs (strictly https://www.loom.com or https://loom.com)
 * and converts them into a clean, distraction-free embed URL.
 */
function resolveSafeLoomEmbedUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (!ALLOWED_LOOM_ORIGINS.has(parsed.origin)) return null;
    const match = /^\/(?:share|embed)\/([a-zA-Z0-9]{16,64})\/?$/.exec(parsed.pathname);
    if (!match?.[1]) return null;
    const embed = new URL(`https://www.loom.com/embed/${match[1]}`);
    embed.searchParams.set('hide_owner', 'true');
    embed.searchParams.set('hide_share', 'true');
    embed.searchParams.set('hide_title', 'true');
    embed.searchParams.set('hideEmbedTopBar', 'true');
    return embed.toString();
  } catch {
    return null;
  }
}

export default function AuditPage({ slug }: AuditPageProps) {
  const normalizedSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 64);
  const entry: AuditEntry | undefined = Object.prototype.hasOwnProperty.call(AUDITS, normalizedSlug)
    ? AUDITS[normalizedSlug]
    : undefined;

  // Never reflect unverified URL slug text into headings (prevents URL content spoofing)
  const audit: AuditEntry = entry || {
    firstName: 'there',
    companyName: 'your team',
    lang: 'en',
    videoSrc: '',
    posterSrc: '',
    captionsSrc: '',
    calLink: OPERATOR.calLink,
  };

  const safeCalEmbedUrl = resolveSafeCalEmbedUrl(audit.calLink);
  const safeCalExternalUrl = resolveSafeCalExternalUrl(audit.calLink);
  const safeLoomEmbedUrl =
    resolveSafeLoomEmbedUrl(audit.loomUrl) || resolveSafeLoomEmbedUrl(audit.videoSrc);
  const safeDirectVideoSrc =
    !safeLoomEmbedUrl && audit.videoSrc && audit.videoSrc.startsWith('/') ? audit.videoSrc : '';

  const isGerman = audit.lang === 'de';
  const legalNoticePath = isGerman ? '/impressum' : '/legal-notice';
  const privacyPath = isGerman ? '/privacy/dach' : '/privacy/ie';
  const [cookieOpenCount, setCookieOpenCount] = useState(0);
  const cookieBundle = isGerman ? DACH_CONTENT : IE_CONTENT;
  const cookieJurisdiction = isGerman ? 'dach' : 'ie';

  useEffect(() => {
    document.documentElement.lang = isGerman ? 'de-AT' : 'en';
    document.title = isGerman
      ? `VELTOR | 60-Sekunden-Audit für ${audit.companyName}`
      : `VELTOR | 60-Second Audit for ${audit.companyName}`;

    let metaRobots = document.querySelector('meta[name="robots"]');
    if (!metaRobots) {
      metaRobots = document.createElement('meta');
      metaRobots.setAttribute('name', 'robots');
      document.head.appendChild(metaRobots);
    }
    metaRobots.setAttribute('content', 'noindex, nofollow');
  }, [audit.companyName, isGerman]);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-ivory text-ink">
      <SkipLink label={isGerman ? 'Direkt zum Inhalt springen' : 'Skip to main content'} />
      {/* Sticky Vienna Slate Basalt Header */}
      <header className="sticky top-0 z-40 border-b border-brass/35 bg-basalt">
        <div className="mx-auto flex min-h-[64px] max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
          <a
            href="/"
            className="flex min-h-[44px] shrink-0 items-center gap-2.5 text-chalk no-underline transition-opacity hover:opacity-90"
            aria-label="VELTOR Home"
          >
            <img
              src="/favicon.svg"
              alt=""
              width={32}
              height={32}
              className="h-8 w-8 shrink-0 border border-brass/75"
            />
            <div>
              <span className="block font-display text-sm font-extrabold leading-snug tracking-[0.22em] text-chalk">
                {OPERATOR.brand}
              </span>
              <span className="hidden text-xs leading-snug text-chalk-dim sm:block">
                {isGerman
                  ? 'B2B Web-Infrastruktur & KI-Lead-Automation'
                  : 'B2B Web Infrastructure & AI Lead Automation'}
              </span>
            </div>
          </a>

          <div className="flex shrink-0 items-center gap-2.5">
            <a
              href="#booking"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap bg-brass px-3.5 text-xs font-extrabold text-basalt transition-colors hover:bg-brass-hover sm:px-4"
            >
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{isGerman ? '15-Min.-Termin buchen' : 'Book 15-min call'}</span>
            </a>
            <a
              href="/"
              className="hidden min-h-[44px] items-center gap-1 border border-basalt-rule px-3 text-xs font-bold text-chalk-muted transition-colors hover:border-brass hover:text-chalk sm:inline-flex"
            >
              <span>{isGerman ? 'Website ansehen' : 'Visit VELTOR'}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main id="main-content">
        {/* Top Screening Plaque: Basalt Surface + Brass Rule + 60-Second Video */}
        <section className="bg-basalt px-3 py-6 text-chalk sm:px-6 sm:py-8 lg:px-8 lg:py-10">
          <div className="mx-auto max-w-6xl border border-brass/55 bg-basalt-plaque">
            <div className="h-1 w-full bg-brass" aria-hidden="true" />

            {/* Engraved Dossier Metadata Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-basalt-rule px-4 py-3 font-mono-num text-xs tracking-[0.06em] sm:px-8">
              <span className="flex items-center gap-2.5 text-brass">
                <span className="inline-block h-px w-5 bg-brass" aria-hidden="true" />
                <span>
                  {isGerman
                    ? `PERSÖNLICHES SYSTEM-AUDIT · ${audit.companyName.toUpperCase()}`
                    : `PERSONAL SYSTEM AUDIT · ${audit.companyName.toUpperCase()}`}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-chalk-dim">
                <Clock className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
                <span>
                  {isGerman ? '60 Sek. Walkthrough · Ante Katic (Wien)' : '60 sec walkthrough · Ante Katic (Vienna)'}
                </span>
              </span>
            </div>

            <div className="p-5 sm:p-8 lg:p-10">
              <div className="max-w-3xl">
                <h1 className="break-words text-2xl font-extrabold leading-[1.1] tracking-[-0.025em] text-chalk sm:text-3xl lg:text-4xl">
                  {isGerman
                    ? `Hi ${audit.firstName}, hier ist Ihr kurzer 60-Sekunden-Walkthrough für ${audit.companyName}:`
                    : `Hi ${audit.firstName}, here is your quick 60-second walkthrough for ${audit.companyName}:`}
                </h1>
                <p className="font-editorial mt-3 max-w-[66ch] text-base leading-relaxed text-chalk-muted sm:text-lg">
                  {isGerman
                    ? 'Ich habe mir Ihre aktuelle Website und Anfrage-Strecke angesehen und die konkreten Punkte für schnellere Ladezeiten am Handy und sofortige Anfrage-Vorprüfung zusammengefasst.'
                    : 'I reviewed your current website and enquiry flow and recorded the exact fixes for faster mobile load times and automated enquiry screening.'}
                </p>
              </div>

              {/* Video Stage: Loom Embed OR Self-Hosted MP4 */}
              <div className="mt-7">
                {safeLoomEmbedUrl ? (
                  <div className="overflow-hidden border-2 border-brass/70 bg-black shadow-plaque-plate">
                    <ExternalEmbedGate
                      providerName="Loom, Inc."
                      providerJurisdiction="USA"
                      embedLabel={
                        isGerman
                          ? `60-Sekunden-Video von Loom laden (${audit.companyName})`
                          : `Load 60-second Loom video (${audit.companyName})`
                      }
                      description={
                        isGerman
                          ? 'Das Video wird erst nach Ihrem Klick von Loom, Inc. (USA) geladen. Dabei werden Verbindungsdaten (u. a. IP-Adresse) an Loom übertragen und ggf. Cookies gesetzt.'
                          : 'This walkthrough video is loaded from Loom, Inc. (USA) only after you click below. Loading it transmits your IP address to Loom and may set third-party cookies.'
                      }
                      loadButtonLabel={
                        isGerman ? 'Video jetzt laden (Loom)' : 'Load video now (Loom)'
                      }
                      openExternalLabel={
                        isGerman ? 'Auf Loom öffnen' : 'Open on Loom'
                      }
                      externalUrl={audit.loomUrl || safeLoomEmbedUrl}
                      privacyPath={privacyPath}
                      privacyLinkLabel={isGerman ? 'Datenschutz' : 'Privacy Policy'}
                      minHeightClass="aspect-video w-full"
                      theme="dark"
                    >
                      <div className="relative aspect-video w-full">
                        <iframe
                          src={safeLoomEmbedUrl}
                          title={
                            isGerman
                              ? `60-Sekunden-Loom-Walkthrough für ${audit.companyName}`
                              : `60-second Loom walkthrough for ${audit.companyName}`
                          }
                          allow="fullscreen; picture-in-picture"
                          allowFullScreen
                          referrerPolicy="no-referrer"
                          aria-describedby="audit-video-note"
                          className="absolute inset-0 h-full w-full border-0"
                        />
                      </div>
                    </ExternalEmbedGate>
                  </div>
                ) : safeDirectVideoSrc ? (
                  <div className="overflow-hidden border-2 border-brass/70 bg-black shadow-plaque-plate">
                    <video
                      controls
                      playsInline
                      preload="metadata"
                      poster={audit.posterSrc || undefined}
                      src={safeDirectVideoSrc}
                      aria-describedby="audit-video-note"
                      className="aspect-video w-full bg-black"
                    >
                      {audit.captionsSrc && (
                        <track
                          kind="captions"
                          src={audit.captionsSrc}
                          srcLang={isGerman ? 'de' : 'en'}
                          label={isGerman ? 'Deutsch (Untertitel)' : 'English captions'}
                          default
                        />
                      )}
                      {isGerman
                        ? 'Ihr Browser unterstützt kein HTML5-Video. Fordern Sie eine schriftliche Zusammenfassung per E-Mail an.'
                        : 'Your browser does not support HTML5 video. Request a written walkthrough summary by email.'}
                    </video>
                  </div>
                ) : (
                  <div className="flex flex-col items-start gap-3 border border-basalt-rule bg-basalt p-6 text-sm text-chalk-muted sm:p-8">
                    <span className="inline-flex h-9 w-9 items-center justify-center border border-brass/50 text-brass">
                      <Play className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <p className="max-w-[65ch] leading-relaxed">
                      {isGerman
                        ? 'Dieser persönliche Walkthrough-Link ist nicht mehr aktiv. Buchen Sie direkt unten einen 15-Minuten-Termin oder schreiben Sie uns kurz per E-Mail.'
                        : 'This personal walkthrough link is no longer active. Book a 15-minute review directly below or reach out by email.'}
                    </p>
                  </div>
                )}

                <p id="audit-video-note" className="mt-2 text-xs leading-relaxed text-body">
                  {isGerman
                    ? 'Hinweis zur Barrierefreiheit: Das Video enthält Ton. Untertitel sind derzeit nicht hinterlegt; eine schriftliche Zusammenfassung erhalten Sie auf Anfrage per E-Mail.'
                    : 'Accessibility note: this video contains audio. Captions are currently not provided; a written summary is available on request by email.'}
                </p>

                {/* Optional Per-Client Audit Highlights Strip */}
                {audit.highlights && audit.highlights.length > 0 && (
                  <div className="mt-6 border-t border-basalt-rule pt-5">
                    <p className="font-mono-num text-xs font-semibold uppercase tracking-wider text-brass">
                      {isGerman ? 'Im Video analysierte Schwerpunkte' : 'Key points covered in this walkthrough'}
                    </p>
                    <ul className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                      {audit.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 border border-basalt-rule bg-basalt/60 p-3.5 text-xs leading-relaxed text-chalk"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-signal-bright" aria-hidden="true" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-basalt-rule pt-4 text-xs text-chalk-muted">
                  <p className="max-w-[68ch]">
                    {isGerman
                      ? 'Benötigen Sie eine schriftliche Zusammenfassung oder Transkription? Schreiben Sie direkt an '
                      : 'Need a written summary or caption transcript? Email '}
                    <a
                      href={`mailto:${OPERATOR.email}`}
                      className="font-semibold text-brass underline hover:text-brass-hover"
                    >
                      {OPERATOR.email}
                    </a>
                    .
                  </p>
                  <a
                    href="#booking"
                    className="inline-flex min-h-[44px] items-center gap-1.5 font-mono-num text-xs font-bold text-brass underline hover:text-brass-hover"
                  >
                    <span>{isGerman ? 'Direkt zum 15-Min.-Kalender ↓' : 'Jump to 15-min calendar ↓'}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Action Folio: Warm Ivory Surface + Direct Embedded Cal.com Scheduler */}
        <section id="booking" className="bg-ivory py-10 sm:py-14 lg:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left Context Column */}
              <div className="space-y-6 lg:col-span-4">
                <div>
                  <span className="font-mono-num text-xs font-semibold uppercase tracking-wider text-brass-ink">
                    {isGerman ? 'NÄCHSTER SCHRITT' : 'NEXT STEP'}
                  </span>
                  <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.025em] text-ink sm:text-3xl">
                    {isGerman
                      ? '15-Minuten-Termin direkt vereinbaren'
                      : 'Book your 15-minute review directly'}
                  </h2>
                  <p className="font-editorial mt-3 text-base leading-relaxed text-body">
                    {isGerman
                      ? 'Wir gehen die Punkte aus dem Video kurz gemeinsam durch und klären realistisch, ob und wie schnell sich ein Einmal-Setup für Ihren Betrieb rechnet.'
                      : 'We walk through the findings from your video together and assess clearly whether a fixed-fee one-time build makes sense for your team.'}
                  </p>
                </div>

                <div className="border-2 border-basalt bg-ivory-paper p-5">
                  <div className="flex items-center gap-2 border-b border-stone-rule pb-3">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
                    <h3 className="text-sm font-extrabold text-ink">
                      {isGerman ? 'Was Sie im Gespräch erwartet' : 'What to expect on the call'}
                    </h3>
                  </div>
                  <ul className="mt-4 space-y-3 text-xs leading-relaxed text-body">
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal" aria-hidden="true" />
                      <span>
                        {isGerman
                          ? 'Direktes Gespräch mit Gründer Ante Katic (kein Vertriebs-Skript).'
                          : 'Direct technical call with founder Ante Katic (no sales script).'}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal" aria-hidden="true" />
                      <span>
                        {isGerman
                          ? 'Konkreter Architektur-Vorschlag, Festpreis-Rahmen & Lieferzeit.'
                          : 'Concrete architecture scope, fixed one-time pricing & delivery window.'}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal" aria-hidden="true" />
                      <span>
                        {isGerman
                          ? '100 % unverbindlich, kein monatliches Agentur-Abo.'
                          : 'Zero obligation, fixed one-time build with 100% code ownership.'}
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="border border-stone-rule bg-ivory-paper p-5">
                  <p className="text-xs font-bold text-ink">
                    {isGerman ? 'Lieber kurz per E-Mail antworten?' : 'Prefer to reply by email?'}
                  </p>
                  <a
                    href={`mailto:${OPERATOR.email}`}
                    className="mt-2 inline-flex min-h-[44px] items-center gap-2 font-mono-num text-xs font-bold text-brass-ink underline hover:text-ink"
                  >
                    <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{OPERATOR.email}</span>
                  </a>
                  <div className="mt-3 border-t border-stone-rule pt-3">
                    <a
                      href={safeCalExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-basalt px-4 text-xs font-extrabold text-ivory transition-colors hover:bg-basalt-raised"
                    >
                      <Calendar className="h-4 w-4 shrink-0 text-brass" aria-hidden="true" />
                      <span>
                        {isGerman ? 'Kalender in neuem Tab öffnen' : 'Open calendar in a new tab'}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Right Column: Embedded Cal.com Scheduler */}
              <div className="lg:col-span-8">
                <div className="border-2 border-basalt bg-ivory-paper">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-rule bg-basalt px-5 py-4 text-chalk sm:px-6">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="h-4 w-4 shrink-0 text-brass" aria-hidden="true" />
                      <h3 className="text-sm font-extrabold tracking-tight text-chalk sm:text-base">
                        {isGerman
                          ? `15-Minuten-Slot für ${audit.companyName}`
                          : `15-Minute Slot for ${audit.companyName}`}
                      </h3>
                    </div>
                    <span className="font-mono-num text-xs font-semibold text-brass">
                      Cal.com · Direct
                    </span>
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
                      openExternalLabel={
                        isGerman ? 'Kalender in neuem Tab öffnen' : 'Open calendar in a new tab'
                      }
                      externalUrl={safeCalExternalUrl}
                      privacyPath={privacyPath}
                      privacyLinkLabel={isGerman ? 'Datenschutz' : 'Privacy Policy'}
                      minHeightClass="min-h-[420px]"
                    >
                      <iframe
                        src={safeCalEmbedUrl}
                        title={
                          isGerman
                            ? `15-Minuten-Gespräch mit VELTOR: ${audit.companyName}`
                            : `15-Minute Call with VELTOR: ${audit.companyName}`
                        }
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

      {/* Minimal Statutory Basalt Footer */}
      <footer className="border-t border-brass/35 bg-basalt text-chalk-muted">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 py-6 text-xs sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p className="font-mono-num text-xs text-chalk-dim">
            {isGerman
              ? `© ${new Date().getFullYear()} ${OPERATOR.brand} · ${OPERATOR.owner}, ${OPERATOR.cityZip}, ${OPERATOR.countryDe}`
              : `© ${new Date().getFullYear()} ${OPERATOR.brand} · Operated by ${OPERATOR.owner}, Vienna, Austria`}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={legalNoticePath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-chalk underline hover:text-brass"
            >
              <span>{isGerman ? 'Impressum' : 'Legal Notice'}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href={privacyPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-chalk underline hover:text-brass"
            >
              <span>{isGerman ? 'Datenschutz' : 'Privacy Policy'}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => setCookieOpenCount((c) => c + 1)}
              className="inline-flex min-h-[44px] items-center font-semibold text-chalk underline hover:text-brass"
            >
              {cookieBundle.footer.cookieSettings}
            </button>
          </div>
        </div>
      </footer>

      {cookieOpenCount > 0 && (
        <CookieBanner
          jurisdiction={cookieJurisdiction}
          t={cookieBundle}
          forceOpenCount={cookieOpenCount}
        />
      )}
    </div>
  );
}
