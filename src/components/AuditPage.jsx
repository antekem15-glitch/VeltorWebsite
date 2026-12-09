import React, { useEffect } from 'react';
import { AUDITS } from '../data/audits';

export default function AuditPage({ slug }) {
  const normalizedSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, '');
  const entry = AUDITS[normalizedSlug];

  const fallbackCompany = normalizedSlug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  const audit = entry || {
    firstName: 'there',
    companyName: fallbackCompany || 'your team',
    lang: 'en',
    videoSrc: `/audits/${normalizedSlug}.mp4`,
    posterSrc: '',
    calLink: 'https://cal.com/veltorcore/15min',
  };

  const isGerman = audit.lang === 'de';

  useEffect(() => {
    document.documentElement.lang = isGerman ? 'de' : 'en';
    document.title = isGerman
      ? `VELTOR | Walkthrough für ${audit.companyName}`
      : `VELTOR | Walkthrough for ${audit.companyName}`;

    let metaRobots = document.querySelector('meta[name="robots"]');
    if (!metaRobots) {
      metaRobots = document.createElement('meta');
      metaRobots.name = 'robots';
      document.head.appendChild(metaRobots);
    }
    metaRobots.content = 'noindex, nofollow';
  }, [audit.companyName, isGerman]);

  return (
    <div className="min-h-screen bg-[#0B0F17] text-white px-4 py-8 sm:py-12">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8 flex items-center justify-between">
          <a
            href="/"
            className="inline-flex items-center gap-2.5 text-lg font-black tracking-[0.18em] text-white"
            aria-label="VELTOR Home"
          >
            <img
              src="/favicon.svg"
              alt=""
              aria-hidden="true"
              className="w-7 h-7 object-contain"
            />
            <span>VELTOR</span>
          </a>
        </header>

        <main>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-6 leading-snug max-w-3xl">
            {isGerman ? (
              <>
                Hi {audit.firstName}, hier ist ein kurzer Walkthrough für{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-emerald-400">
                  {audit.companyName}
                </span>
                :
              </>
            ) : (
              <>
                Hi {audit.firstName}, here is your quick walkthrough for{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-emerald-400">
                  {audit.companyName}
                </span>
                :
              </>
            )}
          </h1>

          {/* 45s Video-Player */}
          <div className="max-w-3xl rounded-2xl overflow-hidden bg-[#1E293B] border border-slate-800 shadow-2xl mb-10">
            <video
              controls
              playsInline
              preload="metadata"
              poster={audit.posterSrc || undefined}
              src={audit.videoSrc}
              className="w-full aspect-video bg-black"
            />
          </div>

          {/* Cal.com Inline-Embed */}
          <div className="rounded-2xl overflow-hidden bg-[#111315] border border-slate-800 shadow-2xl">
            <iframe
              src={audit.calLink}
              title={`15-Minute Call with VELTOR — ${audit.companyName}`}
              loading="lazy"
              scrolling="no"
              className="w-full h-[720px] border-0 overflow-hidden"
            />
          </div>
        </main>
      </div>
    </div>
  );
}