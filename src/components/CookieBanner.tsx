import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Shield } from 'lucide-react';
import type { JurisdictionId } from '../config/offerVariants';
import type { ContentBundle } from '../i18n/shared';
import {
  applyConsentChoice,
  getSavedConsent,
  hydrateSavedConsent,
} from '../utils/consentManager';

interface CookieBannerProps {
  jurisdiction: JurisdictionId;
  t: ContentBundle;
  forceOpenCount: number;
  onVisibilityChange?: (visible: boolean) => void;
}

export default function CookieBanner({
  jurisdiction,
  t,
  forceOpenCount,
  onVisibilityChange,
}: CookieBannerProps) {
  const idPrefix = useId();
  const [visible, setVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [marketingEnabled, setMarketingEnabled] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    onVisibilityChange?.(visible);
  }, [visible, onVisibilityChange]);

  useEffect(() => {
    const saved = hydrateSavedConsent();
    if (saved) {
      setAnalyticsEnabled(saved.analytics);
      setMarketingEnabled(saved.marketing);
      return;
    }

    let shown = false;
    const reveal = () => {
      if (shown) return;
      shown = true;
      setVisible(true);
    };

    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'scroll'];
    for (const evt of events) {
      window.addEventListener(evt, reveal, { once: true, passive: true });
    }
    const timer = window.setTimeout(reveal, 4500);

    return () => {
      window.clearTimeout(timer);
      for (const evt of events) {
        window.removeEventListener(evt, reveal);
      }
    };
  }, []);

  useEffect(() => {
    if (forceOpenCount > 0) {
      const saved = getSavedConsent();
      setAnalyticsEnabled(saved?.analytics ?? false);
      setMarketingEnabled(saved?.marketing ?? false);
      setShowDetails(true);
      setVisible(true);
      // Only steal focus when the user explicitly opened cookie settings.
      window.setTimeout(() => dialogRef.current?.focus(), 0);
    }
  }, [forceOpenCount]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setVisible(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible]);

  if (!visible) return null;

  const handleRejectAll = () => {
    setAnalyticsEnabled(false);
    setMarketingEnabled(false);
    applyConsentChoice({ analytics: false, marketing: false }, jurisdiction);
    setVisible(false);
  };

  const handleAcceptAll = () => {
    setAnalyticsEnabled(true);
    setMarketingEnabled(true);
    applyConsentChoice({ analytics: true, marketing: true }, jurisdiction);
    setVisible(false);
  };

  const handleSavePreferences = () => {
    applyConsentChoice(
      { analytics: analyticsEnabled, marketing: marketingEnabled },
      jurisdiction
    );
    setVisible(false);
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      tabIndex={-1}
      aria-labelledby="veltor-cookie-title"
      aria-describedby="veltor-cookie-body"
      className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto border-t-2 border-basalt bg-ivory-paper shadow-lg"
    >
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 shrink-0 text-brass-ink" aria-hidden="true" />
              <h2 id="veltor-cookie-title" className="text-sm font-extrabold text-ink">
                {t.cookie.title}
              </h2>
            </div>
            <p
              id="veltor-cookie-body"
              className="mt-1.5 max-w-[70ch] text-xs leading-relaxed text-body"
            >
              {t.cookie.body}{' '}
              <a
                href={`/privacy/${jurisdiction}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[24px] items-center font-semibold text-brass-ink underline hover:text-ink"
              >
                {t.cookie.privacyLinkLabel}
              </a>
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => setShowDetails((prev) => !prev)}
              aria-expanded={showDetails}
              aria-controls={`${idPrefix}-preferences`}
              className="inline-flex min-h-[48px] items-center justify-center gap-1.5 whitespace-nowrap border border-stone-rule bg-ivory px-4 text-xs font-bold text-ink transition-colors hover:border-basalt"
            >
              <span>{t.cookie.manageLabel}</span>
              {showDetails ? (
                <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={handleRejectAll}
              className="min-h-[48px] whitespace-nowrap border-2 border-basalt bg-basalt px-5 text-sm font-bold text-ivory transition-colors hover:bg-basalt-raised"
            >
              {t.cookie.rejectAll}
            </button>
            <button
              type="button"
              onClick={handleAcceptAll}
              className="min-h-[48px] whitespace-nowrap border-2 border-basalt bg-basalt px-5 text-sm font-bold text-ivory transition-colors hover:bg-basalt-raised"
            >
              {t.cookie.acceptAll}
            </button>
          </div>
        </div>

        {showDetails && (
          <div
            id={`${idPrefix}-preferences`}
            className="mt-4 border-t border-stone-rule pt-4"
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="border border-stone-rule bg-ivory p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`${idPrefix}-essential`}
                    className="text-xs font-extrabold text-ink"
                  >
                    {t.cookie.essentialTitle}
                  </label>
                  <span className="font-mono-num text-xs font-semibold uppercase tracking-wider text-signal">
                    {t.cookie.alwaysActive}
                  </span>
                </div>
                <input
                  id={`${idPrefix}-essential`}
                  type="checkbox"
                  checked
                  disabled
                  className="sr-only"
                />
                <p className="mt-1.5 text-xs leading-relaxed text-body">
                  {t.cookie.essentialDesc}
                </p>
              </div>

              <label
                htmlFor={`${idPrefix}-analytics`}
                className="flex cursor-pointer flex-col justify-between border border-stone-rule bg-ivory p-3.5 transition-colors hover:border-basalt"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-ink">
                      {t.cookie.analyticsTitle}
                    </span>
                    <input
                      id={`${idPrefix}-analytics`}
                      type="checkbox"
                      checked={analyticsEnabled}
                      onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                      className="h-5 w-5 shrink-0 accent-basalt"
                    />
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-body">
                    {t.cookie.analyticsDesc}
                  </p>
                </div>
              </label>

              <label
                htmlFor={`${idPrefix}-marketing`}
                className="flex cursor-pointer flex-col justify-between border border-stone-rule bg-ivory p-3.5 transition-colors hover:border-basalt"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-ink">
                      {t.cookie.marketingTitle}
                    </span>
                    <input
                      id={`${idPrefix}-marketing`}
                      type="checkbox"
                      checked={marketingEnabled}
                      onChange={(e) => setMarketingEnabled(e.target.checked)}
                      className="h-5 w-5 shrink-0 accent-basalt"
                    />
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-body">
                    {t.cookie.marketingDesc}
                  </p>
                </div>
              </label>
            </div>

            <div className="mt-3.5 flex justify-end">
              <button
                type="button"
                onClick={handleSavePreferences}
                className="min-h-[44px] border-2 border-basalt bg-brass px-5 text-xs font-extrabold text-basalt transition-colors hover:bg-brass-hover"
              >
                {t.cookie.savePreferences}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
