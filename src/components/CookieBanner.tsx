import { useEffect, useRef, useState } from 'react';
import { Shield } from 'lucide-react';
import type { JurisdictionId } from '../config/offerVariants';
import type { ContentBundle } from '../i18n/shared';
import {
  applyConsentChoice,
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
  const [visible, setVisible] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    onVisibilityChange?.(visible);
  }, [visible, onVisibilityChange]);

  useEffect(() => {
    const saved = hydrateSavedConsent();
    if (saved) return;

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
      setVisible(true);
      // Only steal focus when the user explicitly opened cookie settings.
      dialogRef.current?.focus();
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
    applyConsentChoice({ analytics: false, marketing: false }, jurisdiction);
    setVisible(false);
  };

  const handleAcceptAll = () => {
    applyConsentChoice({ analytics: true, marketing: true }, jurisdiction);
    setVisible(false);
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      tabIndex={-1}
      aria-labelledby="veltor-cookie-title"
      aria-describedby="veltor-cookie-body"
      className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-basalt bg-ivory-paper shadow-lg"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 shrink-0 text-brass-ink" aria-hidden="true" />
            <h2 id="veltor-cookie-title" className="text-sm font-extrabold text-ink">
              {t.cookie.title}
            </h2>
          </div>
          <p id="veltor-cookie-body" className="mt-1.5 max-w-[70ch] text-xs leading-relaxed text-body">{t.cookie.body}</p>
        </div>

        <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center">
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
    </div>
  );
}
