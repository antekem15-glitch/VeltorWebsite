import { Suspense, lazy, useEffect, useState } from 'react';
import {
  OFFER_VARIANTS,
  resolveActiveVariant,
  type JurisdictionId,
  type VariantId,
} from './config/offerVariants';
import { CONTENT, JURISDICTIONS, OPERATOR } from './i18n/veltorContent';
import { captureAttribution } from './utils/attribution';
import Hero from './components/Hero';
import ProofMatrix from './components/ProofMatrix';
import ProblemSpeedLeak from './components/ProblemSpeedLeak';
import OfferStack from './components/OfferStack';
import MultiStepFunnel from './components/MultiStepFunnel';
import FunnelErrorBoundary from './components/FunnelErrorBoundary';
import CookieBanner from './components/CookieBanner';
import LegalFooter from './components/LegalFooter';
import type { LegalPageType } from './components/LegalPages';

const LegalPages = lazy(() => import('./components/LegalPages'));
const AuditPage = lazy(() => import('./components/AuditPage'));

const REGION_STORAGE_KEY = 'veltor_jurisdiction_v1';

function resolveInitialJurisdiction(pathname: string): JurisdictionId {
  if (typeof window === 'undefined') return 'dach';
  const params = new URLSearchParams(window.location.search);
  const qRegion = params.get('region')?.toLowerCase();
  if (qRegion === 'dach' || qRegion === 'uk' || qRegion === 'ie') {
    return qRegion;
  }
  if (pathname === '/legal-notice' || pathname === '/privacy-policy') {
    try {
      const saved = window.localStorage.getItem(REGION_STORAGE_KEY);
      if (saved === 'uk' || saved === 'ie') return saved;
    } catch {
      // Ignore storage failure
    }
    return 'uk';
  }
  try {
    const saved = window.localStorage.getItem(REGION_STORAGE_KEY);
    if (saved === 'dach' || saved === 'uk' || saved === 'ie') return saved;
  } catch {
    // Ignore storage failure
  }
  return 'dach';
}

function getLegalPageType(pathname: string): LegalPageType | null {
  if (pathname === '/impressum' || pathname === '/legal-notice') return 'imprint';
  if (pathname === '/datenschutz' || pathname === '/privacy-policy') return 'privacy';
  if (pathname === '/accessibility') return 'accessibility';
  return null;
}

export default function App() {
  const pathname =
    typeof window !== 'undefined'
      ? window.location.pathname.replace(/\/+$/, '') || '/'
      : '/';

  const [jurisdiction, setJurisdiction] = useState<JurisdictionId>(() =>
    resolveInitialJurisdiction(pathname)
  );
  const [variantId] = useState<VariantId>(() => resolveActiveVariant());
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [preselectedIndustryId, setPreselectedIndustryId] = useState<string | null>(null);

  const activeJur = JURISDICTIONS.find((j) => j.id === jurisdiction) || JURISDICTIONS[0];
  const t = CONTENT[jurisdiction] || CONTENT.dach;
  const activeVariant = OFFER_VARIANTS[jurisdiction][variantId];

  useEffect(() => {
    captureAttribution();
  }, []);

  const handleSelectJurisdiction = (next: JurisdictionId) => {
    setJurisdiction(next);
    try {
      window.localStorage.setItem(REGION_STORAGE_KEY, next);
    } catch {
      // Ignore storage error
    }
  };

  const legalPageType = getLegalPageType(pathname);

  useEffect(() => {
    if (legalPageType || pathname.startsWith('/audit/')) return;
    document.documentElement.lang = activeJur.lang;
    document.title = t.metaTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', t.metaDescription);
    }
  }, [activeJur.lang, t.metaTitle, t.metaDescription, legalPageType, pathname]);

  if (pathname.startsWith('/audit/')) {
    const slug = pathname.replace(/^\/audit\//, '').replace(/\/+$/, '');
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#0F172A]" />}>
        <AuditPage slug={slug} />
      </Suspense>
    );
  }

  if (legalPageType) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#F1F5F9]" />}>
        <LegalPages
          pageType={legalPageType}
          jurisdiction={jurisdiction}
          onChangeJurisdiction={handleSelectJurisdiction}
        />
      </Suspense>
    );
  }

  const scrollToFunnel = (opts?: { plan?: string; industryId?: string }) => {
    if (opts?.plan) setSelectedPlan(opts.plan);
    if (opts?.industryId) setPreselectedIndustryId(opts.industryId);
    const funnelEl = document.getElementById('funnel');
    if (funnelEl) {
      funnelEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#0F172A] selection:bg-[#1D4ED8] selection:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-sm focus:bg-[#1D4ED8] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
      >
        {t.header.skipToContent}
      </a>

      {/* Conversion-Isolated Header: Zero Navigation Menu! Logo + Authority + Region Switcher + Funnel CTA */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2.5 text-lg font-bold tracking-[0.18em] text-[#0F172A] shrink-0 whitespace-nowrap">
              <img
                src="/favicon.svg"
                alt=""
                aria-hidden="true"
                width="28"
                height="28"
                className="h-7 w-7 object-contain"
              />
              <span>{OPERATOR.brand}</span>
            </span>
            <span className="hidden border-l border-slate-300 pl-3 text-xs font-medium text-[#475569] xl:inline whitespace-nowrap">
              {activeVariant.authoritySubline}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div
              role="group"
              aria-label="Jurisdiction and language selector"
              className="inline-flex shrink-0 border border-slate-300 bg-[#F1F5F9] p-0.5"
            >
              {JURISDICTIONS.map((j) => (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => handleSelectJurisdiction(j.id)}
                  aria-pressed={jurisdiction === j.id}
                  className={`min-h-[36px] shrink-0 whitespace-nowrap px-2.5 text-[11px] font-bold transition-colors ${
                    jurisdiction === j.id
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-[#334155] hover:text-[#0F172A]'
                  }`}
                >
                  {j.label}
                </button>
              ))}
            </div>

            <a
              href={`mailto:${OPERATOR.email}`}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap border border-slate-300 bg-white px-3 text-xs font-bold text-[#0F172A] hover:border-[#0F172A] sm:hidden"
            >
              {t.header.callLabel}
            </a>

            <button
              type="button"
              onClick={() => scrollToFunnel()}
              className="hidden min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-sm bg-[#1D4ED8] px-4 text-xs font-bold text-white transition-colors hover:bg-[#1E40AF] sm:inline-flex"
            >
              {t.header.cta}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content">
        <Hero
          variant={activeVariant}
          heroContent={t.hero}
          onStartFunnel={(industryId) => scrollToFunnel({ industryId })}
        />

        <ProofMatrix content={t.proof} />

        <ProblemSpeedLeak
          content={t.leak}
          locale={activeJur.locale}
          currency={activeJur.currency}
        />

        <OfferStack
          content={t.offer}
          onSelectTier={(plan) => scrollToFunnel({ plan })}
        />

        <FunnelErrorBoundary isGerman={jurisdiction === 'dach'}>
          <MultiStepFunnel
            content={t.funnel}
            thankYouContent={t.thankYou}
            jurisdiction={jurisdiction}
            offerId={activeVariant.offerId}
            variantId={variantId}
            selectedPlan={selectedPlan}
            preselectedIndustryId={preselectedIndustryId}
            onResetPlan={() => setSelectedPlan(null)}
          />
        </FunnelErrorBoundary>
      </main>

      <LegalFooter content={t.footer} jurisdiction={jurisdiction} />
      <CookieBanner content={t.cookie} jurisdiction={jurisdiction} />
    </div>
  );
}
