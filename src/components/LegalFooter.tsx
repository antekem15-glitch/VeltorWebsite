import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import type { JurisdictionId } from '../config/offerVariants';
import {
  JURISDICTIONS,
  OPERATOR,
  getOperatorPhoneDisplay,
  type ContentBundle,
} from '../i18n/shared';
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
  const phoneDisplay = getOperatorPhoneDisplay(jurisdiction);

  const statutoryLine =
    jurisdiction === 'uk'
      ? `${OPERATOR.brand} (${OPERATOR.owner}) · ${OPERATOR.companiesHousePlaceholderUk} · ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn}`
      : jurisdiction === 'ie'
      ? `${OPERATOR.brand} (${OPERATOR.owner}) · ${OPERATOR.croPlaceholderIe} · ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryEn}`
      : `${OPERATOR.brand} · Inhaber: ${OPERATOR.owner} · ${OPERATOR.street}, ${OPERATOR.cityZip}, ${OPERATOR.countryDe} · ${OPERATOR.chamberDe}`;

  if (mode === 'CAMPAIGN_LANDING_PAGE') {
    return (
      <footer className="border-t border-slate-800 bg-ink text-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="max-w-2xl text-xs leading-relaxed text-slate-300">
              <p className="font-semibold text-white">{t.footer.col1Title}</p>
              <p className="mt-1">{statutoryLine}</p>
              <p className="mt-1">
                <a
                  href={`mailto:${OPERATOR.email}`}
                  className="text-slate-200 underline hover:text-white"
                >
                  {OPERATOR.email}
                </a>{' '}
                · {phoneDisplay}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <a
                href={activeJur.legalNoticePath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1 font-medium text-slate-200 underline hover:text-white"
              >
                <span>{activeJur.legalNoticeLabel}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={activeJur.privacyPath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1 font-medium text-slate-200 underline hover:text-white"
              >
                <span>{activeJur.privacyLabel}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onOpenCookieSettings}
                className="inline-flex min-h-[44px] items-center font-medium text-slate-200 underline hover:text-white"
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
    <footer className="border-t border-slate-800 bg-ink text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Column 1: Jurisdiction-specific Operator & Anti-Scam Block */}
          <div>
            <h2 className="text-sm font-bold tracking-tight text-white">{t.footer.col1Title}</h2>
            <p className="mt-3 text-xs leading-relaxed text-slate-300">{t.footer.col1Note}</p>
            <ul className="mt-4 space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300" aria-hidden="true" />
                <span>{statutoryLine}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-slate-300" aria-hidden="true" />
                <a
                  href={`mailto:${OPERATOR.email}`}
                  className="text-slate-200 underline hover:text-white"
                >
                  {OPERATOR.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-slate-300" aria-hidden="true" />
                <span>{phoneDisplay}</span>
              </li>
              {jurisdiction === 'dach' && (
                <li className="text-slate-300">{OPERATOR.vatPlaceholderDe}</li>
              )}
              {jurisdiction === 'ie' && (
                <li className="text-slate-300">{OPERATOR.ieVatPlaceholder}</li>
              )}
            </ul>
          </div>

          {/* Column 2: Direct Funnel Route & Jurisdiction Switcher */}
          <div>
            <h2 className="text-sm font-bold tracking-tight text-white">{t.footer.col2Title}</h2>
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-300">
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
                  href={`/apply?region=${jurisdiction}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-slate-200 underline hover:text-white"
                >
                  <span>{t.footer.directAdRouteLabel}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Column 3: Mandatory Legal Pages (open in new tab) & Cookie Revoke */}
          <div>
            <h2 className="text-sm font-bold tracking-tight text-white">{t.footer.col3Title}</h2>
            <ul className="mt-3 space-y-1 text-xs">
              <li>
                <a
                  href={activeJur.legalNoticePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-slate-200 underline hover:text-white"
                >
                  <span>{activeJur.legalNoticeLabel}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={activeJur.privacyPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-slate-200 underline hover:text-white"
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
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-slate-200 underline hover:text-white"
                >
                  <span>{activeJur.accessibilityLabel}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCookieSettings}
                  className="inline-flex min-h-[44px] items-center text-left text-slate-200 underline hover:text-white"
                >
                  {t.footer.cookieSettings}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-xs text-slate-300">
          {t.footer.rightsNote}
        </div>
      </div>
    </footer>
  );
}
