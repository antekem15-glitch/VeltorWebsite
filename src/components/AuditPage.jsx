import React, { useEffect } from 'react';
import { AUDITS } from '../data/audits';

export default function AuditPage({ slug }) {
  const normalizedSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, '');
  const entry = AUDITS[normalizedSlug];

  // Fallback: falls noch kein Eintrag in AUDITS steht, aber /audits/<slug>.mp4 abgelegt wurde
  const fallbackCompany = normalizedSlug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  const audit = entry || {
    firstName: 'there',
    companyName: fallbackCompany || 'your team',
    videoSrc: `/audits/${normalizedSlug}.mp4`,
    posterSrc: '',
    calLink: 'https://cal.com/dein-handle/15min?embed=true',
  };

  useEffect(() => {
    document.title = `VELTOR | Walkthrough for ${audit.companyName}`;
    let metaRobots = document.querySelector('meta[name="robots"]');
    if (!metaRobots) {
      metaRobots = document.createElement('meta');
      metaRobots.name = 'robots';
      document.head.appendChild(metaRobots);
    }
    metaRobots.content = 'noindex, nofollow';
  }, [audit.companyName]);

  return (
    <div className="min-h-screen bg-[#0B0F17] text-white px-4 py-10 sm:py-14">
      <div className="max-w-3xl mx-auto">
        {/* VELTOR-Logo ohne Navigation */}
        <header className="mb-10 flex items-center justify-between">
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
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-6 leading-snug">
            Hi {audit.firstName}, hier ist der 45-Sekunden-Walkthrough für{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-emerald-400">
              {audit.companyName}
            </span>
            :
          </h1>

          {/* 45s Video-Player */}
          <div className="rounded-2xl overflow-hidden bg-[#1E293B] border border-slate-800 shadow-2xl mb-10">
            <video
              controls
              playsInline
              preload="metadata"
              poster={audit.posterSrc || undefined}
              src={audit.videoSrc}
              className="w-full aspect-video bg-black"
            />
          </div>

          {/* Cal.com Inline-Embed (15-Minuten-Slot, lazy) */}
          <div className="rounded-2xl overflow-hidden bg-[#1E293B] border border-slate-800 shadow-2xl">
            <iframe
              src={audit.calLink}
              title={`15-Minute Call with VELTOR — ${audit.companyName}`}
              loading="lazy"
              className="w-full min-h-[640px] border-0"
            />
          </div>
        </main>
      </div>
    </div>
  );
}