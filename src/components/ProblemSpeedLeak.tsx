import { useEffect, useState } from 'react';
import type { RegionContent } from '../i18n/veltorContent';

interface ProblemSpeedLeakProps {
  content: RegionContent['leak'];
  locale: string;
  currency: 'EUR' | 'GBP';
}

export default function ProblemSpeedLeak({ content, locale, currency }: ProblemSpeedLeakProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [ticketValue, setTicketValue] = useState(content.niches[0].defaultTicket);
  const [lostPerMonth, setLostPerMonth] = useState(content.niches[0].lostDealsMonth);

  useEffect(() => {
    const current = content.niches[selectedIdx] || content.niches[0];
    setTicketValue(current.defaultTicket);
    setLostPerMonth(current.lostDealsMonth);
  }, [content, selectedIdx]);

  const activeNiche = content.niches[selectedIdx] || content.niches[0];

  const handleNicheChange = (idx: number) => {
    setSelectedIdx(idx);
    setTicketValue(content.niches[idx].defaultTicket);
    setLostPerMonth(content.niches[idx].lostDealsMonth);
  };

  const stepTicket = (delta: number) => {
    setTicketValue((prev) =>
      Math.max(activeNiche.min, Math.min(activeNiche.max, prev + delta))
    );
  };

  const monthlyLoss = ticketValue * lostPerMonth;
  const annualLoss = monthlyLoss * 12;

  const formatMoney = (val: number) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(val);

  return (
    <section id="problem" className="border-b border-slate-200 bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left Argumentation */}
          <div className="space-y-6 lg:col-span-6">
            <p className="font-mono-num text-xs font-bold tracking-wide text-[#991B1B] uppercase">
              {content.eyebrow}
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
              {content.heading}
            </h2>
            <p className="text-base leading-relaxed text-[#334155]">
              {content.bodyBeforeStrong}{' '}
              <strong className="text-[#0F172A]">{content.bodyStrong}</strong>
            </p>

            <div className="divide-y divide-slate-200 border-y border-slate-200">
              <div className="py-4">
                <h3 className="text-sm font-bold text-[#0F172A]">{content.fact1Title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#334155]">{content.fact1Body}</p>
              </div>
              <div className="py-4">
                <h3 className="text-sm font-bold text-[#0F172A]">{content.fact2Title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#334155]">{content.fact2Body}</p>
              </div>
            </div>
          </div>

          {/* Right Interactive Model (WCAG 2.2 SC 2.5.7 compliant slider + click buttons) */}
          <div className="rounded-sm border border-slate-300 bg-[#F1F5F9] p-6 sm:p-8 lg:col-span-6">
            <div className="flex items-center justify-between border-b border-slate-300 pb-4">
              <h3 className="text-lg font-bold text-[#0F172A]">{content.calcTitle}</h3>
              <span className="font-mono-num bg-[#0F172A] px-2.5 py-1 text-[11px] font-bold text-white uppercase">
                {content.calcBadge}
              </span>
            </div>

            <div className="mt-6 space-y-6">
              <fieldset>
                <legend className="text-xs font-bold text-[#0F172A]">{content.step1Label}</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {content.niches.map((niche, idx) => (
                    <button
                      key={niche.id}
                      type="button"
                      aria-pressed={selectedIdx === idx}
                      onClick={() => handleNicheChange(idx)}
                      className={`min-h-[48px] rounded-sm border px-3 py-2 text-left text-xs font-bold transition-colors ${
                        selectedIdx === idx
                          ? 'border-[#0F172A] bg-[#0F172A] text-white'
                          : 'border-slate-300 bg-white text-[#0F172A] hover:border-[#0F172A]'
                      }`}
                    >
                      {niche.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <label htmlFor="veltor-ticket-slider" className="text-xs font-bold text-[#0F172A]">
                    {content.step2Label}
                  </label>
                  <span className="font-mono-num text-base font-bold text-[#1D4ED8]">
                    {formatMoney(ticketValue)}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => stepTicket(-activeNiche.step)}
                    aria-label={content.decreaseAria}
                    className="min-h-[44px] min-w-[44px] shrink-0 rounded-sm border border-slate-300 bg-white text-sm font-bold text-[#0F172A] hover:border-[#0F172A]"
                  >
                    -
                  </button>
                  <input
                    id="veltor-ticket-slider"
                    aria-label={content.sliderAria}
                    type="range"
                    min={activeNiche.min}
                    max={activeNiche.max}
                    step={activeNiche.step}
                    value={ticketValue}
                    onChange={(e) => setTicketValue(Number(e.target.value))}
                    className="h-2.5 w-full accent-[#1D4ED8]"
                  />
                  <button
                    type="button"
                    onClick={() => stepTicket(activeNiche.step)}
                    aria-label={content.increaseAria}
                    className="min-h-[44px] min-w-[44px] shrink-0 rounded-sm border border-slate-300 bg-white text-sm font-bold text-[#0F172A] hover:border-[#0F172A]"
                  >
                    +
                  </button>
                </div>
                <div className="mt-1 flex justify-between text-xs font-medium text-[#475569] tabular-nums">
                  <span>{formatMoney(activeNiche.min)}</span>
                  <span>{formatMoney(activeNiche.max)}</span>
                </div>
              </div>

              <fieldset>
                <div className="flex items-baseline justify-between gap-2">
                  <legend className="text-xs font-bold text-[#0F172A]">{content.step3Label}</legend>
                  <span className="font-mono-num text-sm font-bold text-[#991B1B]">
                    {lostPerMonth} {lostPerMonth === 1 ? content.dealSingular : content.dealPlural}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((num) => (
                    <button
                      key={num}
                      type="button"
                      aria-pressed={lostPerMonth === num}
                      onClick={() => setLostPerMonth(num)}
                      className={`min-h-[44px] rounded-sm border text-xs font-bold transition-colors ${
                        lostPerMonth === num
                          ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                          : 'border-slate-300 bg-white text-[#0F172A] hover:border-[#0F172A]'
                      }`}
                    >
                      {num} {content.perMonthSuffix}
                    </button>
                  ))}
                </div>
              </fieldset>

              <dl className="rounded-sm border border-slate-300 bg-white p-5 tabular-nums">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <dt className="text-[11px] font-bold tracking-wide text-[#475569] uppercase">
                      {content.annualLossLabel}
                    </dt>
                    <dd className="mt-1 font-mono-num text-3xl font-bold text-[#991B1B]">
                      {formatMoney(annualLoss)}
                    </dd>
                  </div>
                  <div className="text-right">
                    <dt className="text-xs font-semibold text-[#475569]">
                      {content.monthlyLossLabel}
                    </dt>
                    <dd className="font-mono-num text-base font-bold text-[#0F172A]">
                      {formatMoney(monthlyLoss)}
                    </dd>
                  </div>
                </div>
                <div className="mt-4 border-t border-slate-200 pt-3">
                  <dt className="sr-only">ROI Context</dt>
                  <dd className="text-xs leading-relaxed text-[#334155]">{content.counterNote}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
