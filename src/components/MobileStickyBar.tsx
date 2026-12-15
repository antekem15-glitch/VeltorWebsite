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
    if (typeof window === 'undefined') return;

    const onScroll = () => {
      setPastHero(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const funnelEl = document.getElementById('funnel');
    let observer: IntersectionObserver | null = null;
    if (funnelEl && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          setFunnelVisible(Boolean(entries[0]?.isIntersecting));
        },
        { threshold: 0.12 }
      );
      observer.observe(funnelEl);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    };
  }, []);

  if (!pastHero || funnelVisible || cookieBannerVisible) {
    return null;
  }

  return (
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
  );
}
