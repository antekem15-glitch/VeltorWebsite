import { Suspense, lazy, useEffect, useState } from 'react';
import {
  OFFER_VARIANTS,
  resolveActiveVariant,
  type JurisdictionId,
  type VariantId,
} from './config/offerVariants';
import { JURISDICTIONS, type ContentBundle, type SectorId, type TierId } from './i18n/shared';
import { getCachedContent, loadJurisdictionContent } from './i18n/loadContent';
import { captureAttribution, type LandingMode } from './utils/attribution';
import { normalizeJurisdictionPath, REGION_STORAGE_KEY, resolveInitialJurisdiction } from './utils/detectJurisdiction';
import { scrollToSection } from './utils/scrollToSection';
import Header from './components/Header';
import Hero from './components/Hero';
import SkipLink from './components/SkipLink';
import type { EstimatorSelection } from './components/SystemEstimator';
import type { LegalPageType } from './components/LegalPages';
import {
  clearLastSubmission,
  readLastSubmission,
  type LeadSubmissionResult,
} from './utils/submissionStore';

const loadBelowFoldSections = () => import('./components/BelowFoldSections');

const BelowFoldMain = lazy(() =>
  loadBelowFoldSections().then((m) => ({ default: m.BelowFoldMain }))
);
const BelowFoldChrome = lazy(() =>
  loadBelowFoldSections().then((m) => ({ default: m.BelowFoldChrome }))
);
const LegalPages = lazy(() => import('./components/LegalPages'));
const AuditPage = lazy(() => import('./components/AuditPage'));
const ThankYouView = lazy(() => import('./components/ThankYouView'));

function resolveLandingMode(pathname: string): LandingMode {
  if (pathname === '/apply' || pathname === '/funnel') {
    return 'CAMPAIGN_LANDING_PAGE';
  }
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode')?.toLowerCase() === 'campaign') {
      return 'CAMPAIGN_LANDING_PAGE';
    }
  }
  return 'CORPORATE_SITE';
}

function getLegalPageType(pathname: string): LegalPageType | null {
  if (pathname === '/impressum' || pathname === '/legal-notice') return 'imprint';
  if (/^\/(datenschutz|privacy-policy|privacy)(?:\/(dach|ie|us|at|de))?$/.test(pathname)) {
    return 'privacy';
  }
  if (pathname === '/accessibility') return 'accessibility';
  return null;
}

function getCurrentPathname(): string {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => getCurrentPathname());
  const [submissionResult, setSubmissionResult] = useState<LeadSubmissionResult | null>(() =>
    readLastSubmission()
  );

  useEffect(() => {
    const onPopState = () => {
      setPathname(getCurrentPathname());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Disabled markets must not be reachable via a country privacy URL either.
  useEffect(() => {
    const current = getCurrentPathname();
    const normalized = normalizeJurisdictionPath(current);
    if (normalized !== current) {
      window.history.replaceState(null, '', normalized);
      setPathname(normalized);
    }
  }, []);

  const landingMode = resolveLandingMode(pathname);
  const [jurisdiction, setJurisdiction] = useState<JurisdictionId>(() =>
    resolveInitialJurisdiction(getCurrentPathname())
  );
  const [contentBundle, setContentBundle] = useState<ContentBundle>(() =>
    getCachedContent(resolveInitialJurisdiction(getCurrentPathname()))
  );
  const [variantId] = useState<VariantId>(() => resolveActiveVariant());
  const [estimatorSelection, setEstimatorSelection] = useState<EstimatorSelection | null>(null);
  const [preselectedSectorId, setPreselectedSectorId] = useState<SectorId | null>(null);
  const [preselectedTierId, setPreselectedTierId] = useState<TierId | null>(null);
  const [cookieOpenCount, setCookieOpenCount] = useState(0);
  const [cookieBannerVisible, setCookieBannerVisible] = useState(false);

  const activeJur = JURISDICTIONS.find((j) => j.id === jurisdiction) || JURISDICTIONS[0];
  const t = contentBundle;
  const activeVariant = OFFER_VARIANTS[jurisdiction][variantId];

  useEffect(() => {
    let active = true;
    void loadJurisdictionContent(jurisdiction).then((loaded) => {
      if (active) setContentBundle(loaded);
    });
    return () => {
      active = false;
    };
  }, [jurisdiction]);

  useEffect(() => {
    captureAttribution(landingMode);
  }, [landingMode]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefetch = () => {
      void loadBelowFoldSections();
    };
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(prefetch, { timeout: 600 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = globalThis.setTimeout(prefetch, 150);
    return () => globalThis.clearTimeout(timer);
  }, []);

  const handleSelectJurisdiction = (next: JurisdictionId) => {
    setJurisdiction(next);
    try {
      window.localStorage.setItem(REGION_STORAGE_KEY, next);
    } catch {
      // Ignore storage error
    }
    if (getLegalPageType(pathname) === 'privacy') {
      const nextPath = `/privacy/${next}`;
      if (pathname !== nextPath) {
        window.history.replaceState(null, '', nextPath);
        setPathname(nextPath);
      }
    }
  };

  const legalPageType = getLegalPageType(pathname);
  const isThankYouPage = pathname === '/danke' || pathname === '/thank-you';

  // Header CTA on legal pages: go back to the home funnel and scroll there once it is mounted.
  const jumpToFunnelFromLegalPage = () => {
    if (typeof window === 'undefined') return;
    window.history.pushState(null, '', '/');
    setPathname('/');
    let tries = 0;
    const attempt = () => {
      const target = document.getElementById('funnel');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (tries++ < 20) {
        window.setTimeout(attempt, 100);
      }
    };
    window.setTimeout(attempt, 0);
  };

  useEffect(() => {
    if (legalPageType || isThankYouPage || pathname.startsWith('/audit/')) return;
    document.documentElement.lang = activeJur.lang;
    document.title = t.metaTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', t.metaDescription);
    }
  }, [activeJur.lang, t.metaTitle, t.metaDescription, legalPageType, isThankYouPage, pathname]);

  if (pathname.startsWith('/audit/')) {
    const slug = pathname.replace(/^\/audit\//, '').replace(/\/+$/, '');
    return (
      <Suspense fallback={<div className="min-h-screen bg-obsidian" />}>
        <AuditPage slug={slug} />
      </Suspense>
    );
  }

  if (isThankYouPage) {
    const handleReturnHome = () => {
      clearLastSubmission();
      setSubmissionResult(null);
      const homePath = '/';
      window.history.pushState(null, '', homePath);
      setPathname(homePath);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };

    const handleThankYouJurisdiction = (next: JurisdictionId) => {
      handleSelectJurisdiction(next);
      const targetPath = next === 'dach' ? '/danke' : '/thank-you';
      if (pathname !== targetPath) {
        window.history.replaceState(null, '', targetPath);
        setPathname(targetPath);
      }
    };

    return (
      <Suspense fallback={<div className="min-h-screen bg-ivory" />}>
        <ThankYouView
          result={submissionResult}
          jurisdiction={jurisdiction}
          t={t}
          onChangeJurisdiction={handleThankYouJurisdiction}
          onReturnHome={handleReturnHome}
        />
      </Suspense>
    );
  }

  if (legalPageType) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-surface" />}>
        <LegalPages
          pageType={legalPageType}
          jurisdiction={jurisdiction}
          t={t}
          onChangeJurisdiction={handleSelectJurisdiction}
          mode={landingMode}
          variant={activeVariant}
          onJumpToFunnel={jumpToFunnelFromLegalPage}
        />
      </Suspense>
    );
  }

  const handleSubmissionComplete = (result: LeadSubmissionResult) => {
    setSubmissionResult(result);
    const targetPath = jurisdiction === 'dach' ? '/danke' : '/thank-you';
    window.history.pushState(null, '', targetPath);
    setPathname(targetPath);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const scrollToFunnel = () => {
    void loadBelowFoldSections();
    let tries = 0;
    const attempt = () => {
      if (scrollToSection('funnel')) return;
      tries += 1;
      if (tries < 10) {
        window.setTimeout(attempt, 80);
      }
    };
    attempt();
  };

  const jumpToFunnel = (selection?: EstimatorSelection) => {
    if (selection) {
      setEstimatorSelection(selection);
      setPreselectedSectorId(selection.sectorId as SectorId);
      setPreselectedTierId(selection.recommendedTierId);
    }
    scrollToFunnel();
  };

  const handleSelectSector = (sectorId: SectorId, tierId: TierId) => {
    setPreselectedSectorId(sectorId);
    setPreselectedTierId(tierId);
    scrollToFunnel();
  };

  const handleSelectTier = (tierId?: TierId) => {
    if (tierId) {
      setPreselectedTierId(tierId);
    }
    scrollToFunnel();
  };

  return (
      <div className="relative min-h-screen w-full max-w-full overflow-x-clip bg-ivory text-ink">
        <div
          id="mobile-sticky-sentinel"
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-[420px] h-px w-px"
        />
        <SkipLink label={t.skipToContent} />

      <Header
        mode={landingMode}
        jurisdiction={jurisdiction}
        onSelectJurisdiction={handleSelectJurisdiction}
        t={t}
        variant={activeVariant}
        onJumpToFunnel={() => jumpToFunnel()}
      />

      <main id="main-content">
        <Hero
          mode={landingMode}
          jurisdiction={jurisdiction}
          t={t}
          variant={activeVariant}
          onStartFunnel={jumpToFunnel}
        />

        <Suspense fallback={<div data-funnel-loading="true" className="min-h-[640px] bg-ivory" />}>
          <BelowFoldMain
            landingMode={landingMode}
            jurisdiction={jurisdiction}
            variantId={variantId}
            offerId={activeVariant.offerId}
            t={t}
            estimatorSelection={estimatorSelection}
            preselectedSectorId={preselectedSectorId}
            preselectedTierId={preselectedTierId}
            onSelectSector={handleSelectSector}
            onStartFunnel={handleSelectTier}
            onSubmissionComplete={handleSubmissionComplete}
          />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <BelowFoldChrome
          landingMode={landingMode}
          jurisdiction={jurisdiction}
          t={t}
          cookieOpenCount={cookieOpenCount}
          cookieBannerVisible={cookieBannerVisible}
          onSelectJurisdiction={handleSelectJurisdiction}
          onStartFunnel={() => jumpToFunnel()}
          onOpenCookieSettings={() => setCookieOpenCount((c) => c + 1)}
          onCookieVisibilityChange={setCookieBannerVisible}
        />
      </Suspense>
    </div>
  );
}
