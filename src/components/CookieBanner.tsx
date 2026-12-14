import { useEffect, useState } from 'react';
import type { JurisdictionId } from '../config/offerVariants';
import { JURISDICTIONS, type RegionContent } from '../i18n/veltorContent';
import {
  getStoredConsent,
  initConsentModeDefault,
  saveConsent,
  subscribeToOpenCookieBanner,
} from '../utils/consentManager';

interface CookieBannerProps {
  content: RegionContent['cookie'];
  jurisdiction: JurisdictionId;
}

/**
 * Delayed Cookie Banner (no dark patterns):
 * - Consent Mode v2 default 'denied' runs immediately on load.
 * - Banner UI renders ONLY after first interaction (pointerdown, keydown, scroll) or 4500ms timeout
 *   so initial LCP and Speed Index remain completely unobstructed.
 * - Reject All & Accept All buttons are visually and color-equally prominent.
 */
export default function CookieBanner({ content, jurisdiction }: CookieBannerProps) {
  const [visible, setVisible] = useState(false);
  const activeJur = JURISDICTIONS.find((j) => j.id === jurisdiction) || JURISDICTIONS[0];
  const privacyHref = `${activeJur.privacySlug}?region=${jurisdiction}`;

  useEffect(() => {
    initConsentModeDefault(jurisdiction);

    const unsubscribe = subscribeToOpenCookieBanner(() => {
      setVisible(true);
    });

    const existing = getStoredConsent(jurisdiction);
    if (existing) {
      setVisible(false);
      return unsubscribe;
    }

    let triggered = false;
    const reveal = () => {
      if (triggered) return;
      triggered = true;
      if (!getStoredConsent(jurisdiction)) {
        setVisible(true);
      }
      cleanup();
    };

    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'scroll'];
    const cleanup = () => {
      events.forEach((evt) => window.removeEventListener(evt, reveal));
      window.clearTimeout(timeoutId);
    };

    events.forEach((evt) =>
      window.addEventListener(evt, reveal, { passive: true, once: true })
    );
    const timeoutId = window.setTimeout(reveal, 4500);

    return () => {
      cleanup();
      unsubscribe();
    };
  }, [jurisdiction]);

  const handleReject = () => {
    saveConsent(jurisdiction, { analytics: false, marketing: false });
    setVisible(false);
  };

  const handleAccept = () => {
    saveConsent(jurisdiction, { analytics: true, marketing: true });
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={content.ariaLabel}
      className="fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-lg rounded-sm border-2 border-[#0F172A] bg-white p-5 shadow-2xl sm:left-auto sm:right-6"
    >
      <h2 className="text-sm font-bold text-[#0F172A]">{content.title}</h2>
      <p className="mt-2 text-xs leading-relaxed text-[#334155]">
        {content.body}{' '}
        <a
          href={privacyHref}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-[#1D4ED8] underline underline-offset-2"
        >
          {content.privacyLinkLabel}
        </a>
        .
      </p>

      {/* Equal visual & colour weight for Reject All and Accept All (Zero Dark Patterns) */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleReject}
          className="min-h-[48px] rounded-sm border-2 border-[#0F172A] bg-[#0F172A] px-4 text-xs font-bold text-white transition-colors hover:bg-slate-800"
        >
          {content.rejectAll}
        </button>
        <button
          type="button"
          onClick={handleAccept}
          className="min-h-[48px] rounded-sm border-2 border-[#0F172A] bg-[#0F172A] px-4 text-xs font-bold text-white transition-colors hover:bg-slate-800"
        >
          {content.acceptAll}
        </button>
      </div>
    </div>
  );
}
