import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import type { JurisdictionId } from '../config/offerVariants';
import { JURISDICTIONS, OPERATOR, type ContentBundle } from '../i18n/shared';
import type { LandingMode } from '../utils/attribution';
import JurisdictionSwitcher from './JurisdictionSwitcher';

interface LegalFooterProps {
  mode: LandingMode;
  jurisdiction: JurisdictionId;
  onSelectJurisdiction: (next: JurisdictionId) => void;
  t: ContentBundle;
  onOpenCookieSettings: () => void;
}

export default function LegalFooter({
  mode,
  jurisdiction,
  onSelectJurisdiction,
  t,
  onOpenCookieSettings,
}: LegalFooterProps) {
  const activeJur = JURISDICTIONS.find((j) => j.id === jurisdiction) || JURISDICTIONS[0];

  const statutoryLine =
    jurisdiction === 'dach'
      ? `${OPERATOR.brand} · Inhaber: ${OPERATOR.owner} · ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryDe} · ${OPERATOR.chamberDe}`
      : `${OPERATOR.brand} (${OPERATOR.owner}) · ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn} · ${OPERATOR.chamberEn}`;

  if (mode === 'CAMPAIGN_LANDING_PAGE') {
    return (
      <footer className="border-t border-brass/35 bg-basalt text-chalk-muted">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="max-w-2xl text-xs leading-relaxed text-chalk-muted">
              <p className="font-extrabold text-chalk">{t.footer.col1Title}</p>
              <p className="mt-1">{statutoryLine}</p>
              <p className="mt-1">
                <a
                  href={`mailto:${OPERATOR.email}`}
                  className="inline-flex min-h-[24px] items-center text-brass underline hover:text-brass-hover"
                >
                  {OPERATOR.email}
                </a>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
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
                onClick={onOpenCookieSettings}
                className="inline-flex min-h-[44px] items-center font-semibold text-chalk underline hover:text-brass"
              >
                {t.footer.cookieSettings}
              </button>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-brass/40 bg-basalt text-chalk-muted">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <img
                src="/favicon.svg"
                alt=""
                width={30}
                height={30}
                className="h-[30px] w-[30px] shrink-0 border border-brass/70"
              />
              <h2 className="text-sm font-extrabold tracking-wide text-chalk">{t.footer.col1Title}</h2>
            </div>
            <p className="font-editorial mt-3 max-w-[44ch] text-sm leading-relaxed text-chalk-muted">
              {t.footer.col1Note}
            </p>
            <ul className="mt-5 space-y-2.5 text-xs text-chalk-muted">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass" aria-hidden="true" />
                <span>{statutoryLine}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-3.5 w-3.5 shrink-0 text-brass" aria-hidden="true" />
                <a
                  href={`mailto:${OPERATOR.email}`}
                  className="inline-flex min-h-[24px] items-center font-mono-num text-chalk underline hover:text-brass"
                >
                  {OPERATOR.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-3.5 w-3.5 shrink-0 text-brass" aria-hidden="true" />
                <a
                  href={OPERATOR.phoneHref}
                  className="inline-flex min-h-[24px] items-center font-mono-num text-chalk underline hover:text-brass"
                >
                  {OPERATOR.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-brass" aria-hidden="true" />
                <a
                  href={OPERATOR.calLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[24px] items-center text-chalk underline hover:text-brass"
                >
                  {t.founderSlot.directCallLabel}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-sm font-extrabold tracking-wide text-chalk">{t.footer.col2Title}</h2>
            <div className="mt-4 space-y-4">
              <div>
                <p className="font-mono-num text-xs font-semibold text-chalk-dim">
                  {t.footer.jurisdictionSwitchLabel}
                </p>
                <div className="mt-2">
                  <JurisdictionSwitcher
                    jurisdiction={jurisdiction}
                    onSelect={onSelectJurisdiction}
                    ariaLabel={t.footer.jurisdictionSwitchLabel}
                    tone="dark"
                  />
                </div>
              </div>

              <div>
                <a
                  href={jurisdiction === 'dach' ? '/apply' : `/apply?region=${jurisdiction}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-brass underline hover:text-brass-hover"
                >
                  <span>{t.footer.directAdRouteLabel}</span>
                </a>
              </div>
            </div>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-sm font-extrabold tracking-wide text-chalk">{t.footer.col3Title}</h2>
            <ul className="mt-3 space-y-1 text-xs">
              <li>
                <a
                  href={activeJur.legalNoticePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-chalk underline hover:text-brass"
                >
                  <span>{activeJur.legalNoticeLabel}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={`/privacy/${jurisdiction}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-chalk underline hover:text-brass"
                >
                  <span>{activeJur.privacyLabel}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="/accessibility"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-chalk underline hover:text-brass"
                >
                  <span>{activeJur.accessibilityLabel}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCookieSettings}
                  className="inline-flex min-h-[44px] items-center text-left text-chalk underline hover:text-brass"
                >
                  {t.footer.cookieSettings}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-basalt-rule pt-6 font-mono-num text-xs text-chalk-dim">
          {t.footer.rightsNote}
        </div>
      </div>
    </footer>
  );
}
