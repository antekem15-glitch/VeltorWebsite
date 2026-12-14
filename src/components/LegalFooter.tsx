import type { JurisdictionId } from '../config/offerVariants';
import { JURISDICTIONS, OPERATOR, type RegionContent } from '../i18n/veltorContent';
import { clearConsentAndReopen } from '../utils/consentManager';

interface LegalFooterProps {
  content: RegionContent['footer'];
  jurisdiction: JurisdictionId;
}

export default function LegalFooter({ content, jurisdiction }: LegalFooterProps) {
  const activeJur = JURISDICTIONS.find((j) => j.id === jurisdiction) || JURISDICTIONS[0];
  const legalHref = `${activeJur.legalSlug}?region=${jurisdiction}`;
  const privacyHref = `${activeJur.privacySlug}?region=${jurisdiction}`;
  const accessHref = `/accessibility?region=${jurisdiction}`;

  return (
    <footer className="border-t border-slate-800 bg-[#0F172A] py-16 text-sm text-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Clean 3-Column High-Contrast Footer (>= 4.5:1 text-slate-200 / text-slate-300) */}
        <div className="grid grid-cols-1 gap-10 pb-12 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <div className="inline-flex items-center gap-2.5 text-lg font-bold tracking-[0.18em] text-white">
              <img
                src="/favicon.svg"
                alt=""
                aria-hidden="true"
                width="28"
                height="28"
                className="h-7 w-7 object-contain"
              />
              <span>{OPERATOR.brand}</span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-slate-300">
              {content.brandDesc}
            </p>
            <p className="inline-block border border-slate-700 bg-slate-900 px-3 py-1 font-mono-num text-xs font-semibold text-slate-200">
              {content.complianceBadge}
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-bold tracking-widest text-white uppercase">
              {content.colTitle}
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={legalHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-200 underline-offset-4 hover:text-white hover:underline"
                >
                  {content.legalLinkLabel}
                </a>
              </li>
              <li>
                <a
                  href={privacyHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-200 underline-offset-4 hover:text-white hover:underline"
                >
                  {content.privacyLinkLabel}
                </a>
              </li>
              <li>
                <a
                  href={accessHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-200 underline-offset-4 hover:text-white hover:underline"
                >
                  {content.accessibilityLinkLabel}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => clearConsentAndReopen(jurisdiction)}
                  className="bg-transparent p-0 text-left text-sm text-slate-200 underline underline-offset-4 hover:text-white"
                >
                  {content.revokeCookiesLabel}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-bold tracking-widest text-white uppercase">
              {content.locationTitle}
            </h2>
            <address className="mt-4 space-y-1.5 text-sm not-italic text-slate-300">
              <div className="font-semibold text-white">
                {OPERATOR.brand} ({OPERATOR.owner})
              </div>
              <div>{OPERATOR.street}</div>
              <div>
                {OPERATOR.cityZip}, {jurisdiction === 'dach' ? OPERATOR.countryDe : OPERATOR.countryEn}
              </div>
              <div className="pt-1">
                <a
                  href={`mailto:${OPERATOR.email}`}
                  className="font-semibold text-white underline underline-offset-4 hover:text-slate-200"
                >
                  {OPERATOR.email}
                </a>
              </div>
              <div className="text-xs text-slate-300">{OPERATOR.phoneDisplay}</div>
            </address>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-300 sm:flex-row">
          <div>
            © {new Date().getFullYear()} {content.copyright}
          </div>
          <div>{content.tagline}</div>
        </div>
      </div>
    </footer>
  );
}
