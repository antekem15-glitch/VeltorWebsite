import { useEffect, useState } from 'react';
import type { ContentBundle } from '../i18n/shared';

interface MobileStickyBarProps {
  t: ContentBundle;
  cookieBannerVisible: boolean;
  onStartFunnel: () => void;
}

export default function MobileStickyBar({
  t,
  cookieBannerVisible,
  onStartFunnel,
}: MobileStickyBarProps) {
  const [pastHero, setPastHero] = useState(false);
  const [funnelVisible, setFunnelVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;

    const observers: IntersectionObserver[] = [];

    // Use a layout sentinel instead of reading window.scrollY during the effect,
    // which forced a synchronous layout right after React committed the DOM.
    const sentinel = document.getElementById('mobile-sticky-sentinel');
    if (sentinel) {
      const sentinelObserver = new IntersectionObserver((entries) => {
        const entry = entries[0];
        if (entry) {
          setPastHero(entry.boundingClientRect.bottom <= 0);
        }
      });
      sentinelObserver.observe(sentinel);
      observers.push(sentinelObserver);
    }

    const funnelEl = document.getElementById('funnel');
    if (funnelEl) {
      const funnelObserver = new IntersectionObserver(
        (entries) => {
          setFunnelVisible(Boolean(entries[0]?.isIntersecting));
        },
        { threshold: 0.12 }
      );
      funnelObserver.observe(funnelEl);
      observers.push(funnelObserver);
    }

    return () => {
      for (const observer of observers) {
        observer.disconnect();
      }
    };
  }, []);

  if (!pastHero || funnelVisible || cookieBannerVisible) {
    return null;
  }

  return (
    <>
      {/* Reserve the bar's height so it cannot cover the last footer links/focus targets. */}
      <div aria-hidden="true" className="h-[76px] md:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-brass/60 bg-basalt px-4 py-3 text-chalk md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-extrabold text-chalk">{t.nav.mobileStickyCta}</p>
            <p className="truncate font-mono-num text-[11px] text-chalk-dim">{t.nav.mobileStickySub}</p>
          </div>
          <button
            type="button"
            onClick={onStartFunnel}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center whitespace-nowrap bg-brass px-4 text-sm font-extrabold text-basalt transition-colors duration-150 hover:bg-brass-hover"
          >
            {t.nav.auditCtaShort}
          </button>
        </div>
      </div>
    </>
  );
}
