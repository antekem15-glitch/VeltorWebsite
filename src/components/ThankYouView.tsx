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
    <div className="border-2 border-basalt bg-ivory-paper p-6 sm:p-8">
      <div className="border-b border-stone-rule pb-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-signal" aria-hidden="true" />
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink">
              {ty.heading}, {result.fullName}.
            </h2>
            <p className="font-editorial mt-2 max-w-[65ch] text-base leading-relaxed text-body">
              {channelText}
            </p>
          </div>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-1 divide-y divide-stone-rule border-y border-stone-rule sm:grid-cols-3 sm:divide-x sm:divide-y-0 tabular-nums">
        <div className="py-4 sm:pr-4">
          <dt className="font-mono-num text-[11px] font-semibold text-muted">{ty.referenceLabel}</dt>
          <dd className="mt-1 font-mono-num text-sm font-bold text-ink">{result.referenceId}</dd>
        </div>
        <div className="py-4 sm:px-4">
          <dt className="font-mono-num text-[11px] font-semibold text-muted">{ty.queueLabel}</dt>
          <dd className="mt-1 font-mono-num text-sm font-bold text-brass-ink">
            {result.routingQueue}
          </dd>
        </div>
        <div className="py-4 sm:pl-4">
          <dt className="font-mono-num text-[11px] font-semibold text-muted">{ty.slaLabel}</dt>
          <dd className="mt-1 text-sm font-extrabold text-ink">{result.responseSla}</dd>
        </div>
      </dl>

      <div className="mt-6 border border-stone-rule bg-ivory p-5">
        <h3 className="text-sm font-extrabold text-ink">{ty.checklistHeading}</h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-body">
          {ty.checklistItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="mt-6 border-t border-stone-rule pt-6">
        <h3 className="text-sm font-extrabold text-ink">{ty.calendarHeading}</h3>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <a
            href={OPERATOR.calLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[52px] items-center justify-center gap-2 bg-brass px-6 text-sm font-extrabold text-basalt transition-colors hover:bg-brass-hover"
          >
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{ty.calendarCta}</span>
          </a>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[52px] items-center justify-center border border-stone-rule bg-ivory px-5 text-sm font-bold text-ink transition-colors hover:border-basalt"
          >
            {ty.resetButton}
          </button>
        </div>
      </div>
    </div>
  );
}
