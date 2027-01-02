import { Component, Suspense, lazy, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import {
  OFFER_VARIANTS,
  resolveActiveVariant,
  type JurisdictionId,
  type VariantId,
} from './config/offerVariants';
import { type ContentBundle, type SectorId, type TierId } from './i18n/shared';
import { getCachedContent, loadJurisdictionContent } from './i18n/loadContent';
import { captureAttribution, type LandingMode } from './utils/attribution';
import { normalizeJurisdictionPath, REGION_STORAGE_KEY, resolveInitialJurisdiction } from './utils/detectJurisdiction';
import { scrollToSection } from './utils/scrollToSection';
import { applyDocumentSeoMeta, applyNotFoundSeoMeta, getRouteSeoMeta } from './utils/seoMeta';
import Header from './components/Header';
import Hero from './components/Hero';
import LegalFooter from './components/LegalFooter';
import NotFoundPage from './components/NotFoundPage';
import SkipLink from './components/SkipLink';
import type { EstimatorSelection } from './components/SystemEstimator';
import type { LegalPageType } from './components/LegalPages';
import {
  clearLastSubmission,
  readLastSubmission,
  type LeadSubmissionResult,
} from './utils/submissionStore';

const CHUNK_RELOAD_KEY = 'veltor_chunk_reload_v1';

function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      const mod = await importer();
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage.removeItem(CHUNK_RELOAD_KEY);
        } catch {
          // Ignore storage error
        }
      }
      return mod;
    } catch (err) {
      if (typeof window !== 'undefined') {
        let alreadyReloaded = false;
        try {
          alreadyReloaded = window.sessionStorage.getItem(CHUNK_RELOAD_KEY) === '1';
          if (!alreadyReloaded) {
            window.sessionStorage.setItem(CHUNK_RELOAD_KEY, '1');
            window.location.reload();
            return new Promise<{ default: T }>(() => {});
          }
        } catch {
          // Ignore storage error
        }
      }
      throw err;
    }
  });
}

class SectionErrorBoundary extends Component<
  { fallback?: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

const loadBelowFoldSections = () => import('./components/BelowFoldSections');

const BelowFoldMain = lazyWithRetry(() =>
  loadBelowFoldSections().then((m) => ({ default: m.BelowFoldMain }))
);
const BelowFoldChrome = lazyWithRetry(() =>
  loadBelowFoldSections().then((m) => ({ default: m.BelowFoldChrome }))
);
const LegalPages = lazyWithRetry(() => import('./components/LegalPages'));
const AuditPage = lazyWithRetry(() => import('./components/AuditPage'));
const OnboardingPage = lazyWithRetry(() => import('./components/OnboardingPage'));
const ThankYouView = lazyWithRetry(() => import('./components/ThankYouView'));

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
  if (/^\/(datenschutz|privacy-policy|privacy)(?:\/(dach|ie|uk|us|at|de))?$/.test(pathname)) {
    return 'privacy';
  }
  if (pathname === '/accessibility') return 'accessibility';
  return null;
}

function getCurrentPathname(): string {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

function isKnownPathname(pathname: string): boolean {
  if (
    pathname === '/' ||
    pathname === '/apply' ||
    pathname === '/funnel' ||
    pathname === '/danke' ||
    pathname === '/thank-you'
  ) {
    return true;
  }
  if (pathname.startsWith('/audit/') && pathname.replace(/^\/audit\//, '').length > 0) {
    return true;
  }
  if (pathname.startsWith('/onboarding/') && pathname.replace(/^\/onboarding\//, '').length > 0) {
    return true;
  }
  if (getLegalPageType(pathname) !== null) {
    return true;
  }
  return /^\/(datenschutz|privacy-policy|privacy)\/(dach|ie|uk|us|at|de)$/.test(pathname);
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
  const isNotFound = !isKnownPathname(pathname);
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

  // Scroll to hash targets (e.g. /#packages from 404 or external links) once lazy below-fold sections mount.
  useEffect(() => {
    if (typeof window === 'undefined' || pathname !== '/') return;
    const rawHash = window.location.hash.replace(/^#/, '').trim();
    if (!rawHash || !/^[a-z0-9-]+$/i.test(rawHash)) return;

    void loadBelowFoldSections();
    let cancelled = false;
    let tries = 0;
    let timerId: ReturnType<typeof globalThis.setTimeout> | null = null;

    const attempt = () => {
      if (cancelled) return;
      if (scrollToSection(rawHash)) return;
      tries += 1;
      if (tries < 30) {
        timerId = globalThis.setTimeout(attempt, 100);
      }
    };

    timerId = globalThis.setTimeout(attempt, 50);
    return () => {
      cancelled = true;
      if (timerId !== null) globalThis.clearTimeout(timerId);
    };
  }, [pathname]);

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
    if (isNotFound) {
      applyNotFoundSeoMeta();
      return;
    }
    if (isThankYouPage || pathname.startsWith('/audit/') || pathname.startsWith('/onboarding/')) return;
    applyDocumentSeoMeta(getRouteSeoMeta(pathname, jurisdiction, legalPageType));
  }, [jurisdiction, legalPageType, isThankYouPage, isNotFound, pathname]);

  if (isNotFound) {
    return <NotFoundPage t={t} />;
  }

  if (pathname.startsWith('/audit/')) {
    const slug = pathname.replace(/^\/audit\//, '').replace(/\/+$/, '');
    return (
      <Suspense fallback={<div className="min-h-screen bg-obsidian" />}>
        <AuditPage slug={slug} />
      </Suspense>
    );
  }

  if (pathname.startsWith('/onboarding/')) {
    const slug = pathname.replace(/^\/onboarding\//, '').replace(/\/+$/, '');
    return (
      <Suspense
        fallback={
          <div className="min-h-screen w-full max-w-full overflow-x-clip bg-ivory text-ink">
            <div className="min-h-[64px] border-b border-brass/35 bg-basalt" />
            <div className="min-h-[360px] bg-basalt" />
          </div>
        }
      >
        <OnboardingPage slug={slug} />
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
      <Suspense fallback={<div className="min-h-screen bg-ivory" />}>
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

        <SectionErrorBoundary
          fallback={
            <div className="bg-ivory px-4 py-12 text-center text-sm text-body">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex min-h-[44px] items-center justify-center bg-basalt px-5 py-2.5 text-xs font-bold text-ivory"
              >
                Seite neu laden
              </button>
            </div>
          }
        >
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
        </SectionErrorBoundary>
      </main>

      <LegalFooter
        mode={landingMode}
        jurisdiction={jurisdiction}
        onSelectJurisdiction={handleSelectJurisdiction}
        t={t}
        onOpenCookieSettings={() => setCookieOpenCount((c) => c + 1)}
      />

      <SectionErrorBoundary>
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
      </SectionErrorBoundary>
    </div>
  );
}
