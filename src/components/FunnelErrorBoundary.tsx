import { Component, type ErrorInfo, type ReactNode } from 'react';
import { OPERATOR } from '../i18n/shared';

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
    const isLocal =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    if (isLocal) {
      console.error('[veltor-funnel-boundary]', error.name, info.componentStack);
    } else {
      console.error('[veltor-funnel-boundary]', error.name || 'RenderError');
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <section id="funnel" className="bg-canvas py-20">
          <div className="mx-auto max-w-2xl px-4">
            <div className="rounded-sm border-2 border-ink bg-surface p-8">
              <h2 className="text-2xl font-bold text-ink">
                {this.props.isGerman
                  ? 'Direktkontakt zum VELTOR Team'
                  : 'Direct Contact to the VELTOR Team'}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-body">
                {this.props.isGerman
                  ? 'Das Anfrage-Modul konnte im Browser nicht geladen werden. Bitte schreiben Sie uns direkt per E-Mail oder buchen Sie direkt einen 15-Minuten-Termin.'
                  : 'The inquiry module could not be loaded in your browser. Please email us directly or book a 15-minute slot below.'}
              </p>
              <div className="mt-6 flex flex-wrap gap-4">
                <a
                  href={`mailto:${OPERATOR.email}`}
                  className="inline-flex min-h-[52px] items-center justify-center rounded-sm bg-accent px-6 text-sm font-bold text-white hover:bg-accent-hover"
                >
                  {OPERATOR.email}
                </a>
                <a
                  href={OPERATOR.calLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[52px] items-center justify-center rounded-sm border border-ink bg-canvas px-6 text-sm font-bold text-ink"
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
