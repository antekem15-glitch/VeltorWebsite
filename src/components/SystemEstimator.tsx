import { useRef, useState } from 'react';
import { Check } from 'lucide-react';
import type { ContentBundle, SectorId, TierId } from '../i18n/shared';
import { useDeferredEstimatorHydration } from '../utils/useDeferredEstimatorHydration';

export interface EstimatorSelection {
  sectorId: SectorId | string;
  sectorLabel: string;
  volumeId: string;
  volumeLabel: string;
  responseId: string;
  responseLabel: string;
  recommendedTierId: TierId;
  recommendedTierLabel: string;
  recommendedArchitecture: string;
  targetResponseSla: string;
}

interface SystemEstimatorProps {
  t: ContentBundle;
  onRequestAudit: (selection: EstimatorSelection) => void;
}

const LAG_BAR_PERCENT: Record<string, number> = {
  r1: 28,
  r2: 68,
  r3: 94,
};

export default function SystemEstimator({ t, onRequestAudit }: SystemEstimatorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hydrated = useDeferredEstimatorHydration(containerRef);

  const [sectorId, setSectorId] = useState<string>('legal');
  const [volumeId, setVolumeId] = useState<string>('v2');
  const [responseId, setResponseId] = useState<string>('r2');

  const est = t.estimator;
  const result = est.getResult(sectorId, volumeId, responseId);

  const activeSector = est.sectors.find((s) => s.id === sectorId) || est.sectors[1];
  const activeVolume = est.volumes.find((v) => v.id === volumeId) || est.volumes[1];
  const activeResponse = est.responses.find((r) => r.id === responseId) || est.responses[1];
  const currentLagPercent = LAG_BAR_PERCENT[responseId] ?? 68;

  const handleAuditClick = () => {
    onRequestAudit({
      sectorId: activeSector.id,
      sectorLabel: activeSector.label,
      volumeId: activeVolume.id,
      volumeLabel: activeVolume.label,
      responseId: activeResponse.id,
      responseLabel: activeResponse.label,
      recommendedTierId: result.tierId,
      recommendedTierLabel: result.tierLabel,
      recommendedArchitecture: result.architectureName,
      targetResponseSla: result.responseTarget,
    });
  };

  return (
    <div
      ref={containerRef}
      data-estimator-hydrated={hydrated ? 'true' : 'false'}
      className="@container/estimator shadow-plaque-plate flex h-full flex-col justify-between border-t-4 border-brass bg-ivory text-ink"
    >
      <div>
        <div className="border-b border-stone-rule px-5 py-3.5 sm:px-6">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-base font-extrabold tracking-tight text-ink sm:text-lg">
              {est.title}
            </h2>
            <span className="shrink-0 font-mono-num text-[11px] font-semibold text-signal">
              {est.hydrationReadyLabel}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-body">{est.subtitle}</p>
        </div>

        <div className="space-y-3 px-4 py-3.5 sm:px-6">
          <fieldset className="min-w-0">
            <legend className="text-xs font-bold tracking-wide text-ink">{est.sectorLabel}</legend>
            <div className="mt-1.5 grid grid-cols-1 gap-1.5 @sm/estimator:grid-cols-2">
              {est.sectors.map((item) => {
                const selected = item.id === sectorId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSectorId(item.id)}
                    aria-pressed={selected}
                    className={`flex min-h-[44px] min-w-0 items-center justify-between gap-2 border px-3 py-2 text-left text-xs font-bold transition-colors duration-150 ${
                      selected
                        ? 'border-basalt bg-basalt text-ivory'
                        : 'border-stone-rule bg-ivory-paper text-ink hover:border-basalt'
                    }`}
                  >
                    <span className="min-w-0 break-words">{item.label}</span>
                    {selected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-brass" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="min-w-0">
            <legend className="text-xs font-bold tracking-wide text-ink">{est.volumeLabel}</legend>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {est.volumes.map((item) => {
                const selected = item.id === volumeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setVolumeId(item.id)}
                    aria-pressed={selected}
                    className={`min-h-[44px] min-w-0 border px-1.5 py-1.5 text-center font-mono-num text-[11px] font-semibold leading-tight transition-colors duration-150 sm:px-2 ${
                      selected
                        ? 'border-basalt bg-basalt text-brass'
                        : 'border-stone-rule bg-ivory-paper text-ink hover:border-basalt'
                    }`}
                  >
                    {item.label.replace(' / Monat', '').replace(' / month', '')}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="min-w-0">
            <legend className="text-xs font-bold tracking-wide text-ink">{est.responseLabel}</legend>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {est.responses.map((item) => {
                const selected = item.id === responseId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setResponseId(item.id)}
                    aria-pressed={selected}
                    className={`min-h-[44px] min-w-0 border px-1 py-1.5 text-center font-mono-num text-[10px] font-semibold leading-tight transition-colors duration-150 sm:px-2 sm:text-[11px] ${
                      selected
                        ? 'border-basalt bg-basalt text-brass'
                        : 'border-stone-rule bg-ivory-paper text-ink hover:border-basalt'
                    }`}
                  >
                    {item.label.replace(' Stunden', ' Std.').replace(' hours', ' hrs')}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* Live Calibrated Lead-Recovery Output */}
        <div
          aria-live="polite"
          className="mx-4 border border-basalt bg-ivory-paper p-3.5 sm:mx-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-rule pb-2">
            <span className="font-mono-num text-[11px] font-semibold text-muted">
              {est.deltaLabel}
            </span>
            <span className="font-mono-num text-[11px] font-semibold text-signal">
              {activeResponse.label.replace(' Stunden', ' Std.').replace(' hours', ' hrs')} &rarr; &lt; 60 s
            </span>
          </div>

          <div className="mt-2.5 space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span className="w-[74px] shrink-0 font-mono-num text-[10px] font-semibold text-loss">
                {activeResponse.label.replace(' Stunden', ' Std.').replace(' hours', ' hrs')}
              </span>
              <div className="h-1.5 flex-1 bg-stone" aria-hidden="true">
                <div
                  className="h-full bg-loss transition-[width] duration-300 ease-out"
                  style={{ width: `${currentLagPercent}%` }}
                />
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-[74px] shrink-0 font-mono-num text-[10px] font-semibold text-signal">
                VELTOR
              </span>
              <div className="h-1.5 flex-1 bg-stone" aria-hidden="true">
                <div className="h-full w-[7%] bg-signal" />
              </div>
            </div>
          </div>

          <dl className="mt-3 grid grid-cols-1 gap-2 border-t border-stone-rule/80 pt-2.5 text-sm @sm/estimator:grid-cols-2">
            <div className="@sm/estimator:col-span-2">
              <dt className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-muted">
                {est.tierLabelHeading}
              </dt>
              <dd className="mt-0.5 text-sm font-extrabold leading-snug text-ink tabular-nums sm:text-base">
                {result.tierLabel}
              </dd>
              <dd className="mt-0.5 text-xs font-medium text-body">{result.architectureName}</dd>
            </div>
            <div className="border-t border-stone-rule/80 pt-2">
              <dt className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-muted">
                {est.responseTargetLabel}
              </dt>
              <dd className="mt-0.5 text-xs font-bold text-signal tabular-nums">
                {result.responseTarget}
              </dd>
            </div>
            <div className="border-t border-stone-rule/80 pt-2">
              <dt className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-muted">
                {est.deliveryWindowLabel}
              </dt>
              <dd className="mt-0.5 text-xs font-bold text-ink tabular-nums">
                {result.deliveryWindow}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={handleAuditClick}
          className="inline-flex min-h-[50px] w-full items-center justify-center bg-basalt px-5 py-3 text-sm font-extrabold tracking-wide text-ivory transition-colors duration-150 hover:bg-basalt-raised"
        >
          {est.auditCta}
        </button>
        <p className="mt-1.5 text-center font-mono-num text-[11px] text-muted">{est.auditCtaNote}</p>
      </div>
    </div>
  );
}
