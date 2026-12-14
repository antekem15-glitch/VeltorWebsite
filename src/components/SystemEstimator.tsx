import { useRef, useState } from 'react';
import { ArrowRight, Check, Cpu, Zap } from 'lucide-react';
import type { ContentBundle } from '../i18n/shared';
import { useDeferredEstimatorHydration } from '../utils/useDeferredEstimatorHydration';

export interface EstimatorSelection {
  sectorId: string;
  sectorLabel: string;
  volumeId: string;
  volumeLabel: string;
  responseId: string;
  responseLabel: string;
  recommendedArchitecture: string;
  targetResponseSla: string;
}

interface SystemEstimatorProps {
  t: ContentBundle;
  onRequestAudit: (selection: EstimatorSelection) => void;
}

export default function SystemEstimator({ t, onRequestAudit }: SystemEstimatorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hydrated = useDeferredEstimatorHydration(containerRef);

  const [sectorId, setSectorId] = useState<string>('b2b');
  const [volumeId, setVolumeId] = useState<string>('v2');
  const [responseId, setResponseId] = useState<string>('r2');

  const est = t.estimator;
  const result = est.getResult(sectorId, volumeId, responseId);

  const activeSector = est.sectors.find((s) => s.id === sectorId) || est.sectors[3];
  const activeVolume = est.volumes.find((v) => v.id === volumeId) || est.volumes[1];
  const activeResponse = est.responses.find((r) => r.id === responseId) || est.responses[1];

  const handleAuditClick = () => {
    onRequestAudit({
      sectorId: activeSector.id,
      sectorLabel: activeSector.label,
      volumeId: activeVolume.id,
      volumeLabel: activeVolume.label,
      responseId: activeResponse.id,
      responseLabel: activeResponse.label,
      recommendedArchitecture: result.architectureName,
      targetResponseSla: result.responseTarget,
    });
  };

  return (
    <div
      ref={containerRef}
      data-estimator-hydrated={hydrated ? 'true' : 'false'}
      className="@container/estimator shadow-veltor-terminal overflow-hidden rounded-sm border border-slate-700/80 bg-obsidian-surface text-white"
    >
      <div className="veltor-accent-bar h-[3px] w-full" aria-hidden="true" />

      {/* Signature VELTOR Vector Spec Terminal Header */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-800 px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-signal-bright" aria-hidden="true" />
            <span className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.12em] text-accent-bright">
              VELTOR // {est.hydrationReadyLabel}
            </span>
          </div>
          <h2 className="mt-1 text-base font-bold tracking-tight text-white sm:text-lg">
            {est.title}
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{est.subtitle}</p>
        </div>
        <Cpu className="mt-0.5 h-5 w-5 shrink-0 text-accent-bright" aria-hidden="true" />
      </div>

      {/* Compact 3-Parameter Click Controls (fits comfortably above the fold) */}
      <div className="space-y-3.5 px-5 py-4">
        <fieldset>
          <legend className="text-xs font-semibold text-slate-200">{est.sectorLabel}</legend>
          <div className="mt-1.5 grid grid-cols-1 gap-2 @sm/estimator:grid-cols-2">
            {est.sectors.map((item) => {
              const selected = item.id === sectorId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSectorId(item.id)}
                  aria-pressed={selected}
                  className={`flex min-h-[44px] items-center justify-between gap-2 rounded-sm border px-3 py-2 text-left text-xs font-semibold transition-colors duration-150 ${
                    selected
                      ? 'border-accent-bright bg-accent-bright/15 text-white'
                      : 'border-slate-700/90 bg-obsidian/70 text-slate-300 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {selected && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-accent-bright" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 gap-3.5 @md/estimator:grid-cols-2">
          <fieldset>
            <legend className="text-xs font-semibold text-slate-200">{est.volumeLabel}</legend>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {est.volumes.map((item) => {
                const selected = item.id === volumeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setVolumeId(item.id)}
                    aria-pressed={selected}
                    className={`min-h-[44px] rounded-sm border px-2 py-1.5 text-center text-[11px] font-semibold tabular-nums transition-colors duration-150 ${
                      selected
                        ? 'border-canvas bg-canvas text-obsidian'
                        : 'border-slate-700/90 bg-obsidian/70 text-slate-300 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    {item.label.replace(' / Monat', '').replace(' / month', '')}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-xs font-semibold text-slate-200">{est.responseLabel}</legend>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {est.responses.map((item) => {
                const selected = item.id === responseId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setResponseId(item.id)}
                    aria-pressed={selected}
                    className={`min-h-[44px] rounded-sm border px-2 py-1.5 text-center text-[11px] font-semibold tabular-nums transition-colors duration-150 ${
                      selected
                        ? 'border-canvas bg-canvas text-obsidian'
                        : 'border-slate-700/90 bg-obsidian/70 text-slate-300 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
      </div>

      {/* Live Telemetry Output + Before/After Response Delta (zero email gate) */}
      <div
        aria-live="polite"
        className="border-y border-slate-800 bg-obsidian/90 px-5 py-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-slate-200">{est.resultHeading}</p>
          <span className="inline-flex items-center gap-1.5 rounded-sm border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 font-mono-num text-[11px] font-semibold text-emerald-300">
            <Zap className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>
              {est.deltaLabel}: {activeResponse.label} → &lt; 60 s
            </span>
          </span>
        </div>

        <dl className="mt-3 grid grid-cols-1 gap-2 text-sm @sm/estimator:grid-cols-2">
          <div className="@sm/estimator:col-span-2">
            <dt className="text-[11px] font-medium text-slate-400">{est.architectureLabel}</dt>
            <dd className="mt-0.5 text-sm font-bold leading-snug text-white">
              {result.architectureName}
            </dd>
          </div>
          <div className="border-t border-slate-800 pt-2">
            <dt className="text-[11px] font-medium text-slate-400">{est.responseTargetLabel}</dt>
            <dd className="mt-0.5 text-xs font-semibold text-accent-bright tabular-nums">
              {result.responseTarget}
            </dd>
          </div>
          <div className="border-t border-slate-800 pt-2">
            <dt className="text-[11px] font-medium text-slate-400">{est.deliveryWindowLabel}</dt>
            <dd className="mt-0.5 text-xs font-semibold text-slate-100 tabular-nums">
              {result.deliveryWindow}
            </dd>
          </div>
        </dl>

        <ul className="mt-3 space-y-1 border-t border-slate-800 pt-2.5 text-xs text-slate-200">
          {result.modules.map((mod) => (
            <li key={mod} className="flex items-start gap-2">
              <Check
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal-bright"
                aria-hidden="true"
              />
              <span>{mod}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Single High-Salience Primary Action */}
      <div className="bg-obsidian-surface px-5 py-4">
        <button
          type="button"
          onClick={handleAuditClick}
          className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-sm bg-accent-bright px-5 py-3 text-sm font-bold text-obsidian transition-colors duration-150 hover:bg-sky-300"
        >
          <span>{est.auditCta}</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
        <p className="mt-2 text-center text-[11px] text-slate-300">{est.auditCtaNote}</p>
      </div>
    </div>
  );
}
