import { useEffect, useState } from 'react';
import { ArrowDownRight } from 'lucide-react';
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
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-700/90 bg-obsidian/95 px-4 py-3 text-white shadow-2xl backdrop-blur-md md:hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-white">{t.nav.mobileStickyCta}</p>
          <p className="truncate text-xs text-slate-300">{t.nav.mobileStickySub}</p>
        </div>
        <button
          type="button"
          onClick={onStartFunnel}
          className="inline-flex min-h-[48px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm bg-accent-bright px-4 text-sm font-bold text-obsidian transition-colors duration-150 hover:bg-sky-300"
        >
          <span>{t.nav.auditCtaShort}</span>
          <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
