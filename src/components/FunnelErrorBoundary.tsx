import { Component, type ErrorInfo, type ReactNode } from 'react';
import { OPERATOR } from '../i18n/veltorContent';

interface Props {
  children: ReactNode;
  isGerman: boolean;
}

interface State {
  hasError: boolean;
}

export default class FunnelErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[veltor-funnel-boundary]', error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section id="funnel" className="bg-white py-20">
          <div className="mx-auto max-w-2xl px-4">
            <div className="rounded-sm border-2 border-[#0F172A] bg-[#F1F5F9] p-8">
              <h2 className="text-2xl font-bold text-[#0F172A]">
                {this.props.isGerman
                  ? 'Direktkontakt zum VELTOR Team'
                  : 'Direct Contact to the VELTOR Team'}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#334155]">
                {this.props.isGerman
                  ? 'Das Anfrage-Modul konnte im Browser nicht geladen werden. Bitte schreiben Sie uns direkt per E-Mail oder buchen Sie direkt einen 15-Minuten-Termin.'
                  : 'The enquiry module could not be loaded in your browser. Please email us directly or book a 15-minute slot below.'}
              </p>
              <div className="mt-6 flex flex-wrap gap-4">
                <a
                  href={`mailto:${OPERATOR.email}`}
                  className="inline-flex min-h-[52px] items-center justify-center rounded-sm bg-[#1D4ED8] px-6 text-sm font-bold text-white hover:bg-[#1E40AF]"
                >
                  {OPERATOR.email}
                </a>
                <a
                  href={OPERATOR.calLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[52px] items-center justify-center rounded-sm border border-[#0F172A] bg-white px-6 text-sm font-bold text-[#0F172A]"
                >
                  Cal.com (15 min)
                </a>
              </div>
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
