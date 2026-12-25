import { Building2, Check, Scale, Stethoscope, Sun, X } from 'lucide-react';
import type { ContentBundle, SectorId, TierId } from '../i18n/shared';

interface ProofMatrixProps {
  t: ContentBundle;
  onSelectSector: (sectorId: SectorId, tierId: TierId) => void;
}

const SECTOR_ICONS: Record<SectorId, typeof Stethoscope> = {
  medical: Stethoscope,
  legal: Scale,
  trades: Sun,
  b2b: Building2,
};

export default function ProofMatrix({ t, onSelectSector }: ProofMatrixProps) {
  const pm = t.proofMatrix;

  return (
    <section id="sectors" className="border-b border-stone-rule bg-stone py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-ink sm:text-4xl">
            {pm.heading}
          </h2>
          <p className="font-editorial mt-3.5 max-w-[66ch] text-lg leading-relaxed text-body">
            {pm.subtitle}
          </p>
        </div>

        {/* Continuous Hairline Engraved 2x2 Architectural Matrix (zero floating card shadows) */}
        <div className="mt-12 grid grid-cols-1 gap-px border border-basalt bg-basalt/25 md:grid-cols-2">
          {pm.sectors.map((sector) => {
            const Icon = SECTOR_ICONS[sector.id];
            return (
              <article
                key={sector.id}
                className="@container/sector flex flex-col justify-between bg-ivory-paper"
              >
                <div className="p-5 sm:p-8">
                  <div className="flex flex-col items-start gap-2.5 border-b border-stone-rule pb-4 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-basalt bg-basalt text-brass">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h3 className="min-w-0 break-words text-lg font-extrabold tracking-tight text-ink sm:text-xl">
                        {sector.name}
                      </h3>
                    </div>
                    <span className="shrink-0 whitespace-nowrap border border-stone-rule bg-ivory px-2.5 py-1 font-mono-num text-[11px] font-semibold text-muted">
                      {sector.regionBadge}
                    </span>
                  </div>

                  <p className="font-editorial mt-4 max-w-[62ch] text-base leading-relaxed text-ink">
                    {sector.outcome}
                  </p>

                  <dl className="mt-6 space-y-2.5 border-t border-stone-rule pt-4 text-xs">
                    <div className="flex flex-col gap-0.5 @sm/sector:flex-row @sm/sector:justify-between @sm/sector:gap-4">
                      <dt className="shrink-0 font-mono-num text-[11px] font-semibold text-muted">
                        {pm.mechanismLabel}
                      </dt>
                      <dd className="min-w-0 break-words font-bold text-ink @sm/sector:text-right">
                        {sector.mechanism}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-0.5 @sm/sector:flex-row @sm/sector:justify-between @sm/sector:gap-4">
                      <dt className="shrink-0 font-mono-num text-[11px] font-semibold text-muted">
                        {pm.timingLabel}
                      </dt>
                      <dd className="min-w-0 break-words font-semibold text-body tabular-nums @sm/sector:text-right">
                        {sector.operationalTiming}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-0.5 @sm/sector:flex-row @sm/sector:justify-between @sm/sector:gap-4">
                      <dt className="shrink-0 font-mono-num text-[11px] font-semibold text-muted">
                        {pm.complianceLabel}
                      </dt>
                      <dd className="min-w-0 break-words font-medium text-body @sm/sector:text-right">
                        {sector.complianceFocus}
                      </dd>
                    </div>
                    <div className="flex flex-col gap-0.5 border-t border-stone-rule/70 pt-2.5 @sm/sector:flex-row @sm/sector:items-center @sm/sector:justify-between @sm/sector:gap-4">
                      <dt className="shrink-0 font-mono-num text-[11px] font-semibold text-muted">
                        {pm.tierLabel}
                      </dt>
                      <dd className="min-w-0 break-words font-extrabold text-brass-ink tabular-nums @sm/sector:text-right">
                        {sector.tierBadge}
                      </dd>
                    </div>
                  </dl>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectSector(sector.id, sector.tierId)}
                  className="flex min-h-[52px] w-full items-center justify-between gap-3 border-t border-stone-rule bg-ivory px-5 py-3.5 text-left text-sm font-extrabold text-ink transition-colors duration-150 hover:bg-basalt hover:text-ivory sm:px-8"
                >
                  <span>{sector.ctaLabel}</span>
                  <span className="font-mono-num text-xs text-brass-ink" aria-hidden="true">
                    &rarr;
                  </span>
                </button>
              </article>
            );
          })}
        </div>

        {/* Architectural Unboxed Fit vs. Not-Fit Split */}
        <div className="mt-14 grid grid-cols-1 gap-10 border-t-2 border-basalt pt-10 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-stone-rule">
          <div className="lg:pr-10">
            <h3 className="text-base font-extrabold tracking-tight text-ink">{pm.fitTitle}</h3>
            <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-ink">
              {pm.fitItems.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:pl-10">
            <h3 className="text-base font-extrabold tracking-tight text-ink">{pm.notFitTitle}</h3>
            <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-body">
              {pm.notFitItems.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-loss" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
