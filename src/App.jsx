import React, { useState, useEffect, Suspense, lazy } from 'react';
import HeroAuthority from './components/HeroAuthority';
import CookieBanner from './components/CookieBanner';
import { CONTENT, JURISDICTIONS } from './i18n/veltorContent';
import AuditPage from './components/AuditPage';

const NicheMatrix = lazy(() => import('./components/NicheMatrix'));
const ProblemSpeedLeak = lazy(() => import('./components/ProblemSpeedLeak'));
const SolutionPillars = lazy(() => import('./components/SolutionPillars'));
const PricingMatrix = lazy(() => import('./components/PricingMatrix'));
const LeadQualifierFunnel = lazy(() => import('./components/LeadQualifierFunnel'));
const LegalFooter = lazy(() => import('./components/LegalFooter'));

export default function App() {
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  if (pathname.startsWith('/audit/')) {
    const slug = pathname.replace(/^\/audit\//, '').replace(/\/+$/, '');
    return <AuditPage slug={slug} />;
  }

  const [jurisdiction, setJurisdiction] = useState('dach');
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [loadBelowFold, setLoadBelowFold] = useState(false);

  const activeJur = JURISDICTIONS.find((j) => j.id === jurisdiction) || JURISDICTIONS[0];
  const t = CONTENT[jurisdiction] || CONTENT.dach;

  useEffect(() => {
    document.documentElement.lang = activeJur.lang;
    document.title = t.metaTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', t.metaDescription);
    }
  }, [activeJur, t]);

  useEffect(() => {
    const triggerLoad = () => {
      setLoadBelowFold(true);
    };

    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(triggerLoad, { timeout: 300 });
      return () => window.cancelIdleCallback(id);
    }

    const timer = setTimeout(triggerLoad, 50);
    return () => clearTimeout(timer);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToFunnel = (plan = null) => {
    if (plan) setSelectedPlan(plan);
    setLoadBelowFold(true);
    setTimeout(() => {
      const funnelEl = document.getElementById('funnel');
      if (funnelEl) {
        funnelEl.scrollIntoView({ behavior: 'smooth' });
      }
    }, 60);
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-white selection:bg-blue-600 selection:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-20 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-blue-600 focus:text-white focus:text-xs focus:font-bold"
      >
        {t.header.skipToContent}
      </a>

      <header className="fixed top-0 left-0 right-0 z-40 bg-[#0B0F17]/90 backdrop-blur-md border-b border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2.5 text-lg font-black tracking-[0.18em] text-white hover:text-blue-400 transition-colors cursor-pointer shrink-0"
            aria-label={t.header.topAria}
          >
            <img
              src="/favicon.svg"
              alt=""
              aria-hidden="true"
              className="w-7 h-7 object-contain"
            />
            <span>VELTOR</span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              role="group"
              aria-label="Jurisdiction & Language"
              className="inline-flex rounded-lg bg-[#1E293B] border border-slate-700 p-0.5"
            >
              {JURISDICTIONS.map((j) => (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => setJurisdiction(j.id)}
                  aria-pressed={jurisdiction === j.id}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                    jurisdiction === j.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {j.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollToFunnel()}
              className="text-xs font-bold px-3.5 sm:px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.header.cta}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content">
        <HeroAuthority content={t.hero} onCtaClick={() => scrollToFunnel()} />

        {loadBelowFold ? (
          <Suspense fallback={<div className="h-64 bg-[#0B0F17]" />}>
            <NicheMatrix content={t.niches} />
            <ProblemSpeedLeak content={t.leak} locale={activeJur.locale} />
            <SolutionPillars content={t.pillars} />
            <PricingMatrix content={t.pricing} onSelectTier={(tier) => scrollToFunnel(tier)} />
            <LeadQualifierFunnel
              content={t.funnel}
              jurisdiction={jurisdiction}
              selectedPlan={selectedPlan}
              onResetPlan={() => setSelectedPlan(null)}
            />
            <LegalFooter content={t.footer} jurisdiction={jurisdiction} />
          </Suspense>
        ) : (
          <div className="h-64 bg-[#0B0F17]" />
        )}
      </main>

      <CookieBanner content={t.cookie} jurisdiction={jurisdiction} />
    </div>
  );
}