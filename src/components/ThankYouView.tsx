import { Calendar, CheckCircle2 } from 'lucide-react';
import { OPERATOR, type ContentBundle } from '../i18n/shared';
import type { TrafficChannel } from '../utils/attribution';

export interface LeadSubmissionResult {
  referenceId: string;
  routingQueue: string;
  responseSla: string;
  fullName: string;
  channel: TrafficChannel;
}

interface ThankYouViewProps {
  result: LeadSubmissionResult;
  t: ContentBundle;
  onReset: () => void;
}

export default function ThankYouView({ result, t, onReset }: ThankYouViewProps) {
  const ty = t.thankYou;
  const channelText = ty.channelMessages[result.channel] || ty.channelMessages.direct;

  return (
    <div className="rounded-sm border-2 border-ink bg-canvas p-6 sm:p-8">
      <div className="border-b border-slate-200 pb-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink">
              {ty.heading}, {result.fullName}.
            </h2>
            <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-body">{channelText}</p>
          </div>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-1 divide-y divide-slate-200 border-y border-slate-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0 tabular-nums">
        <div className="py-4 sm:pr-4">
          <dt className="text-xs font-semibold text-body">{ty.referenceLabel}</dt>
          <dd className="mt-1 font-mono-num text-sm font-bold text-ink">{result.referenceId}</dd>
        </div>
        <div className="py-4 sm:px-4">
          <dt className="text-xs font-semibold text-body">{ty.queueLabel}</dt>
          <dd className="mt-1 font-mono-num text-sm font-bold text-accent">
            {result.routingQueue}
          </dd>
        </div>
        <div className="py-4 sm:pl-4">
          <dt className="text-xs font-semibold text-body">{ty.slaLabel}</dt>
          <dd className="mt-1 text-sm font-bold text-ink">{result.responseSla}</dd>
        </div>
      </dl>

      <div className="mt-6 rounded-sm border border-slate-200 bg-surface p-5">
        <h3 className="text-sm font-bold text-ink">{ty.checklistHeading}</h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-body">
          {ty.checklistItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="mt-6 border-t border-slate-200 pt-6">
        <h3 className="text-sm font-bold text-ink">{ty.calendarHeading}</h3>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <a
            href={OPERATOR.calLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-sm bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{ty.calendarCta}</span>
          </a>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[52px] items-center justify-center rounded-sm border border-slate-300 bg-canvas px-5 text-sm font-semibold text-ink transition-colors hover:border-ink"
          >
            {ty.resetButton}
          </button>
        </div>
      </div>
    </div>
  );
}
