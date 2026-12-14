import { Calendar, CheckCircle2 } from 'lucide-react';
import { OPERATOR, type RegionContent } from '../i18n/veltorContent';
import type { TrafficChannel } from '../utils/attribution';

export interface LeadSubmissionResult {
  referenceId: string;
  routingQueue: string;
  responseSla: string;
  fullName: string;
  channel: TrafficChannel;
  mode: string;
}

interface ThankYouViewProps {
  content: RegionContent['thankYou'];
  submission: LeadSubmissionResult;
  onReset: () => void;
}

export default function ThankYouView({ content, submission, onReset }: ThankYouViewProps) {
  const channelText =
    content.channelMessages[submission.channel] || content.channelMessages.direct;

  return (
    <section id="funnel" className="bg-white py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-sm border-2 border-[#0F172A] bg-white p-6 sm:p-10">
          <div className="border-b border-slate-200 pb-6">
            <span className="inline-flex items-center gap-2 bg-[#1D4ED8] px-3 py-1 font-mono-num text-xs font-bold text-white uppercase">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{content.badge}</span>
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#0F172A]">
              {content.headingPrefix} {submission.fullName}.
            </h2>
            <p className="mt-2 text-base leading-relaxed text-[#334155]">{channelText}</p>
          </div>

          <dl className="mt-6 grid grid-cols-1 divide-y border-y border-slate-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0 divide-slate-200 tabular-nums">
            <div className="py-4 sm:pr-4">
              <dt className="text-xs font-bold text-[#475569] uppercase">{content.refLabel}</dt>
              <dd className="mt-1 font-mono-num text-base font-bold text-[#0F172A]">
                {submission.referenceId}
              </dd>
            </div>
            <div className="py-4 sm:px-4">
              <dt className="text-xs font-bold text-[#475569] uppercase">{content.queueLabel}</dt>
              <dd className="mt-1 font-mono-num text-base font-bold text-[#1D4ED8]">
                {submission.routingQueue}
              </dd>
            </div>
            <div className="py-4 sm:pl-4">
              <dt className="text-xs font-bold text-[#475569] uppercase">{content.slaLabel}</dt>
              <dd className="mt-1 text-base font-bold text-[#0F172A]">
                {submission.responseSla}
              </dd>
            </div>
          </dl>

          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">{content.nextStepsTitle}</h3>
              <ol className="mt-3 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-[#334155]">
                {content.nextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="border-l border-slate-200 pl-6">
              <h3 className="text-base font-bold text-[#0F172A]">{content.prepTitle}</h3>
              <ul className="mt-3 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-[#334155]">
                {content.prepItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-slate-200 pt-6">
            <a
              href={OPERATOR.calLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-sm bg-[#1D4ED8] px-6 text-sm font-bold text-white hover:bg-[#1E40AF]"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>{content.bookCallCta}</span>
            </a>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[52px] items-center justify-center rounded-sm border border-slate-300 bg-white px-5 text-sm font-semibold text-[#0F172A] hover:border-[#0F172A]"
            >
              {content.resetCta}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
