import { useEffect } from 'react';
import { AUDITS } from '../data/audits';
import { OPERATOR } from '../i18n/shared';

interface AuditPageProps {
  slug: string;
}

const ALLOWED_CAL_ORIGINS = new Set(['https://cal.com', 'https://app.cal.com']);

function resolveSafeCalLink(rawUrl: string): string {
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

export default function AuditPage({ slug }: AuditPageProps) {
  const normalizedSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 64);
  const entry = Object.prototype.hasOwnProperty.call(AUDITS, normalizedSlug)
    ? AUDITS[normalizedSlug]
    : undefined;

  // Never reflect unverified URL slug text into headings (prevents URL content spoofing)
  const audit = entry || {
    firstName: 'there',
    companyName: 'your team',
    lang: 'en' as const,
    videoSrc: '',
    posterSrc: '',
    captionsSrc: '',
    calLink: OPERATOR.calLink,
  };

  const safeCalLink = resolveSafeCalLink(audit.calLink);
  const isGerman = audit.lang === 'de';

  useEffect(() => {
    document.documentElement.lang = isGerman ? 'de-AT' : 'en-GB';
    document.title = isGerman
      ? `VELTOR | Walkthrough für ${audit.companyName}`
      : `VELTOR | Walkthrough for ${audit.companyName}`;

    let metaRobots = document.querySelector('meta[name="robots"]');
    if (!metaRobots) {
      metaRobots = document.createElement('meta');
      metaRobots.setAttribute('name', 'robots');
      document.head.appendChild(metaRobots);
    }
    metaRobots.setAttribute('content', 'noindex, nofollow');
  }, [audit.companyName, isGerman]);

  return (
    <div className="min-h-screen bg-basalt px-4 py-8 text-chalk sm:py-12">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex items-center justify-between border-b border-basalt-rule pb-5">
          <a
            href="/"
            className="inline-flex min-h-[44px] items-center gap-3 text-base font-extrabold tracking-[0.2em] text-chalk"
            aria-label="VELTOR Home"
          >
            <img
              src="/favicon.svg"
              alt=""
              aria-hidden="true"
              width="30"
              height="30"
              className="h-[30px] w-[30px] border border-brass/75 object-contain"
            />
            <span>VELTOR</span>
          </a>
        </header>

        <main>
          <h1 className="mb-6 max-w-3xl text-2xl font-extrabold tracking-tight text-chalk sm:text-3xl">
            {isGerman
              ? `Hi ${audit.firstName}, hier ist ein kurzer Walkthrough für ${audit.companyName}:`
              : `Hi ${audit.firstName}, here is your quick walkthrough for ${audit.companyName}:`}
          </h1>

          {audit.videoSrc ? (
            <div className="mb-6 overflow-hidden border border-brass/60 bg-basalt-plaque">
              <video
                controls
                playsInline
                preload="metadata"
                poster={audit.posterSrc || undefined}
                src={audit.videoSrc}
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
            <div className="mb-6 border border-basalt-rule bg-basalt-plaque p-6 text-sm text-chalk-muted">
              {isGerman
                ? 'Dieser Walkthrough-Link ist nicht mehr aktiv. Buchen Sie direkt unten einen 15-Minuten-Termin oder schreiben Sie uns per E-Mail.'
                : 'This walkthrough link is not active. Book a 15-minute review directly below or reach out by email.'}
            </div>
          )}

          <p className="mb-8 max-w-[68ch] text-xs text-chalk-muted">
            {isGerman
              ? 'Benötigen Sie eine schriftliche Zusammenfassung oder Untertitel-Transkription? Schreiben Sie direkt an '
              : 'Need a written summary or caption transcript of this walkthrough? Email '}
            <a
              href={`mailto:${OPERATOR.email}`}
              className="font-semibold text-brass underline hover:text-brass-hover"
            >
              {OPERATOR.email}
            </a>
            .
          </p>

          <div className="overflow-hidden border border-basalt-rule bg-embed-dark">
            <iframe
              src={safeCalLink}
              title={`15-Minute Call with VELTOR: ${audit.companyName}`}
              loading="lazy"
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
              width="100%"
              height="720"
              className="h-[720px] w-full border-0"
            />
          </div>
        </main>
      </div>
    </div>
  );
}
