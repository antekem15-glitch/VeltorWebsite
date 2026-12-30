import { ArrowLeft, CheckCircle2, Mail, Phone, RotateCcw, ShieldCheck } from 'lucide-react';
import { OPERATOR } from '../i18n/shared';
import SkipLink from '../components/SkipLink';
import { OnboardingTopBar } from './Chrome';
import type { OnboardingSuccessResult } from './types';

interface SuccessViewProps {
  result: OnboardingSuccessResult;
  onReset: () => void;
}

const NEXT_STEPS = [
  {
    title: 'Wir prüfen Ihre Angaben',
    text: 'Wir sehen uns Kontaktdaten, Inhalte und hochgeladene Dateien in Ruhe an.',
  },
  {
    title: 'Rückfragen, falls etwas fehlt',
    text: 'Sollte eine Angabe oder Datei fehlen, melden wir uns kurz per E-Mail oder Telefon.',
  },
  {
    title: 'Ihr nächster Schritt',
    text: 'Wir senden Ihnen das weitere Vorgehen und schlagen einen Termin für den Kickoff vor.',
  },
];

export default function SuccessView({ result, onReset }: SuccessViewProps) {
  const greeting = result.firstName ? `Vielen Dank, ${result.firstName}.` : 'Vielen Dank.';

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-ivory text-ink">
      <SkipLink label="Direkt zum Inhalt springen" />
      <OnboardingTopBar
        status={
          <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-semibold uppercase tracking-[0.06em] text-chalk-muted">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-signal-bright" aria-hidden="true" />
            <span>Übermittelt</span>
          </span>
        }
      />

      <main id="main-content" className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <section className="border-2 border-basalt bg-ivory-paper">
          <div className="h-1 w-full bg-brass" aria-hidden="true" />
          <div className="p-5 sm:p-8">
            <span className="inline-flex items-center gap-2 bg-signal-soft px-3 py-1.5 font-mono-num text-[11px] font-bold uppercase tracking-[0.08em] text-signal">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Angaben erfolgreich übermittelt</span>
            </span>

            <h1 className="mt-4 text-2xl font-extrabold leading-[1.15] tracking-[-0.025em] text-ink sm:text-3xl">
              {greeting} Ihre Angaben sind bei uns.
            </h1>
            <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-body sm:text-base">
              Wir haben Ihr Projekt-Onboarding erhalten und melden uns innerhalb eines Werktags bei
              Ihnen. Sie müssen nichts weiter tun.
            </p>

            <div className="mt-6 border border-basalt bg-basalt px-4 py-4 text-chalk sm:px-5">
              <p className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                Ihre Referenznummer
              </p>
              <p className="mt-1 font-mono-num text-lg font-bold tracking-[0.04em] text-chalk">
                {result.referenceId}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-chalk-muted">
                Bitte nennen Sie diese Nummer, falls Sie sich zu Ihrem Projekt melden.
              </p>
            </div>

            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-body">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brass-ink" aria-hidden="true" />
              <span>
                {result.confirmationEmailSent
                  ? 'Eine Bestätigung mit Ihrer Referenznummer haben wir Ihnen per E-Mail geschickt. Bitte prüfen Sie auch Ihren Spam-Ordner.'
                  : 'Wir melden uns per E-Mail bei Ihnen. Notieren Sie sich die Referenznummer gerne bis dahin.'}
              </span>
            </p>

            <div className="mt-8 border-t border-stone-rule pt-6">
              <h2 className="text-sm font-extrabold text-ink">So geht es weiter</h2>
              <ol className="mt-3 space-y-4">
                {NEXT_STEPS.map((item, index) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <span
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-basalt bg-basalt font-mono-num text-xs font-bold text-brass"
                      aria-hidden="true"
                    >
                      {index + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-ink">{item.title}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-body">
                        {item.text}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-8 border-t border-stone-rule pt-5">
              <p className="text-xs leading-relaxed text-body">
                Fragen zu Ihrem Projekt? Schreiben Sie uns an{' '}
                <a
                  href={`mailto:${OPERATOR.email}`}
                  className="font-semibold text-brass-ink underline underline-offset-2 hover:text-ink"
                >
                  {OPERATOR.email}
                </a>{' '}
                oder rufen Sie an:{' '}
                <a
                  href={OPERATOR.phoneHref}
                  className="inline-flex items-center gap-1 font-semibold text-brass-ink underline underline-offset-2 hover:text-ink"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  {OPERATOR.phoneDisplay}
                </a>
                .
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="/"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 bg-basalt px-5 text-sm font-extrabold text-ivory transition-colors hover:bg-basalt-raised"
              >
                <ArrowLeft className="h-4 w-4 text-brass" aria-hidden="true" />
                <span>Zurück zur Website</span>
              </a>
              <button
                type="button"
                onClick={onReset}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 border border-stone-rule bg-ivory-paper px-5 text-sm font-bold text-ink transition-colors hover:border-basalt"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Weiteres Projekt eintragen</span>
              </button>
            </div>
          </div>
        </section>

        <p className="mt-4 text-center text-xs leading-relaxed text-muted">
          Ihre Angaben werden vertraulich behandelt und ausschließlich für die Umsetzung Ihres
          Website-Projekts verwendet.
        </p>
      </main>
    </div>
  );
}
