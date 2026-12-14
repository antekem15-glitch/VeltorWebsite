import { useRef, useState } from 'react';
import { ArrowRight, Check, Cpu } from 'lucide-react';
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
      className="@container/estimator overflow-hidden rounded-sm border border-ink bg-canvas shadow-lg"
    >
      {/* Signature Architectural Spec Terminal Header */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-800 bg-ink px-6 py-5 text-white">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-white">{est.title}</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">{est.subtitle}</p>
        </div>
        <Cpu className="mt-0.5 h-5 w-5 shrink-0 text-slate-300" aria-hidden="true" />
      </div>

      <div className="space-y-4 px-6 py-5">
        <fieldset>
          <legend className="text-xs font-semibold text-ink">{est.sectorLabel}</legend>
          <div className="mt-2 grid grid-cols-1 gap-2.5 @sm/estimator:grid-cols-2">
            {est.sectors.map((item) => {
              const selected = item.id === sectorId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSectorId(item.id)}
                  aria-pressed={selected}
                  className={`flex min-h-[52px] items-center justify-between gap-2 rounded-sm border px-3.5 py-2 text-left text-xs font-semibold transition-colors duration-150 ${
                    selected
                      ? 'border-accent bg-accent-soft text-ink'
                      : 'border-slate-200 bg-canvas text-body hover:border-ink hover:text-ink'
                  }`}
                >
                  <span>{item.label}</span>
                  {selected && <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-xs font-semibold text-ink">{est.volumeLabel}</legend>
          <div className="mt-2 grid grid-cols-1 gap-2.5 @sm/estimator:grid-cols-3">
            {est.volumes.map((item) => {
              const selected = item.id === volumeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setVolumeId(item.id)}
                  aria-pressed={selected}
                  className={`min-h-[48px] rounded-sm border px-3 py-2 text-center text-xs font-semibold tabular-nums transition-colors duration-150 ${
                    selected
                      ? 'border-ink bg-ink text-white'
                      : 'border-slate-200 bg-canvas text-body hover:border-ink hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-xs font-semibold text-ink">{est.responseLabel}</legend>
          <div className="mt-2 grid grid-cols-1 gap-2.5 @sm/estimator:grid-cols-3">
            {est.responses.map((item) => {
              const selected = item.id === responseId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setResponseId(item.id)}
                  aria-pressed={selected}
                  className={`min-h-[48px] rounded-sm border px-3 py-2 text-center text-xs font-semibold tabular-nums transition-colors duration-150 ${
                    selected
                      ? 'border-ink bg-ink text-white'
                      : 'border-slate-200 bg-canvas text-body hover:border-ink hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      {/* Instant Architecture Output (zero email gate) */}
      <div
        aria-live="polite"
        className="border-y border-slate-200 bg-surface px-6 py-5"
      >
        <p className="text-xs font-bold text-ink">{est.resultHeading}</p>

        <dl className="mt-3 space-y-2.5 text-sm">
          <div>
            <dt className="text-xs font-medium text-body">{est.architectureLabel}</dt>
            <dd className="mt-0.5 font-bold text-ink">{result.architectureName}</dd>
          </div>
          <div className="grid grid-cols-1 gap-2.5 border-t border-slate-200 pt-2.5 @sm/estimator:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-body">{est.responseTargetLabel}</dt>
              <dd className="mt-0.5 text-xs font-semibold text-ink tabular-nums">
                {result.responseTarget}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-body">{est.deliveryWindowLabel}</dt>
              <dd className="mt-0.5 text-xs font-semibold text-ink tabular-nums">
                {result.deliveryWindow}
              </dd>
            </div>
          </div>
        </dl>

        <div className="mt-3 border-t border-slate-200 pt-3">
          <p className="text-xs font-semibold text-body">{est.includedLabel}</p>
          <ul className="mt-1.5 space-y-1 text-xs text-ink">
            {result.modules.map((mod) => (
              <li key={mod} className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span>{mod}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2.5 text-xs text-body">{result.summaryNote}</p>
        </div>
      </div>

      {/* Single High-Salience Primary Cobalt Conversion CTA */}
      <div className="bg-canvas px-6 py-5">
        <button
          type="button"
          onClick={handleAuditClick}
          className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-sm bg-accent px-5 py-3 text-sm font-bold text-white transition-colors duration-150 hover:bg-accent-hover"
        >
          <span>{est.auditCta}</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
        <p className="mt-2.5 text-center text-xs text-body">{est.auditCtaNote}</p>
      </div>
    </div>
  );
}
