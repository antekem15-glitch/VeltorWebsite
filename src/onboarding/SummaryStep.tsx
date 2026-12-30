import type { ReactNode } from 'react';
import { AlertCircle, FileImage, Pencil } from 'lucide-react';
import {
  CHANNEL_LABELS,
  COUNTRY_OPTIONS,
  DOMAIN_STATUS_LABELS,
  LAUNCH_LABELS,
  LEGAL_FORM_OPTIONS,
  getCountryOption,
  normalizeTaxId,
  type FieldErrors,
  type OnboardingForm,
} from './types';
import { CheckboxRow } from './Fields';

interface SummaryStepProps {
  form: OnboardingForm;
  errors: FieldErrors;
  updateField: <K extends keyof OnboardingForm>(key: K, value: OnboardingForm[K]) => void;
  onEditStep: (step: number) => void;
  honeypot: string;
  onHoneypotChange: (value: string) => void;
  submitting: boolean;
}

interface SummarySectionProps {
  number: number;
  title: string;
  onEdit: () => void;
  disabled: boolean;
  children: ReactNode;
}

function SummarySection({ number, title, onEdit, disabled, children }: SummarySectionProps) {
  return (
    <section className="border border-stone-rule bg-ivory-paper">
      <div className="flex items-center justify-between gap-3 border-b border-stone-rule px-4 py-3 sm:px-5">
        <h2 className="flex items-baseline gap-2 text-sm font-extrabold text-ink">
          <span className="font-mono-num text-[11px] font-semibold tracking-[0.08em] text-brass-ink">
            {String(number).padStart(2, '0')}
          </span>
          <span>{title}</span>
        </h2>
        <button
          type="button"
          onClick={onEdit}
          disabled={disabled}
          aria-label={`Abschnitt ${title} bearbeiten`}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 border border-transparent px-2 text-xs font-bold text-brass-ink underline underline-offset-4 transition-colors hover:border-stone-rule hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Bearbeiten</span>
        </button>
      </div>
      <div className="px-4 py-4 sm:px-5">{children}</div>
    </section>
  );
}

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-0.5 py-1.5 sm:grid-cols-[11rem_1fr] sm:gap-4">
      <dt className="text-xs font-semibold leading-relaxed text-muted">{label}</dt>
      <dd className="min-w-0 text-sm leading-relaxed text-ink [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

function ValueOrEmpty({ value, empty = 'Nicht angegeben' }: { value: string; empty?: string }) {
  const trimmed = value.trim();
  if (!trimmed) return <span className="text-muted">{empty}</span>;
  return <span className="whitespace-pre-line">{trimmed}</span>;
}

export function SummaryStep({
  form,
  errors,
  updateField,
  onEditStep,
  honeypot,
  onHoneypotChange,
  submitting,
}: SummaryStepProps) {
  const country = getCountryOption(form.country);
  const legalFormLabel =
    LEGAL_FORM_OPTIONS.find((option) => option.value === form.legalForm)?.label ?? form.legalForm;
  const domainStatusLabel = form.domainStatus ? DOMAIN_STATUS_LABELS[form.domainStatus] : '';
  const launchLabel = form.launchWindow ? LAUNCH_LABELS[form.launchWindow] : '';
  const uploads = form.uploads;
  const hasPhoneChannel = form.channels.includes('phone') || form.channels.includes('whatsapp');
  const showsWhatsapp = form.channels.includes('whatsapp');
  const showsContactForm = form.channels.includes('contact_form');
  const hasContentInput =
    form.services.trim() !== '' ||
    form.about.trim() !== '' ||
    form.openingHours.trim() !== '' ||
    form.styleNotes.trim() !== '';
  const hasProjectInput =
    form.existingWebsite.trim() !== '' ||
    form.desiredDomain.trim() !== '' ||
    form.domainStatus !== '' ||
    form.launchWindow !== '';
  const taxValue = form.taxIdNone
    ? 'Keine UID / Steuernummer vorhanden'
    : form.country && form.taxId.trim()
      ? normalizeTaxId(form.country, form.taxId)
      : '';

  return (
    <div className="space-y-4">
      <SummarySection
        number={1}
        title="Kontakt"
        onEdit={() => onEditStep(1)}
        disabled={submitting}
      >
        <dl className="divide-y divide-stone/70">
          <SummaryRow label="Ansprechperson">
            {form.fullName.trim() || <span className="text-muted">Nicht angegeben</span>}
            {form.role.trim() ? (
              <span className="block text-xs text-body">{form.role.trim()}</span>
            ) : null}
          </SummaryRow>
          <SummaryRow label="E-Mail">{form.email.trim()}</SummaryRow>
          <SummaryRow label="Telefon">
            <ValueOrEmpty value={form.phone} />
          </SummaryRow>
          <SummaryRow label="Firma">{form.company.trim()}</SummaryRow>
          <SummaryRow label="Rechtsform">
            <ValueOrEmpty value={form.legalForm ? legalFormLabel : ''} />
          </SummaryRow>
        </dl>
      </SummarySection>

      <SummarySection
        number={2}
        title="Adresse & UID"
        onEdit={() => onEditStep(2)}
        disabled={submitting}
      >
        <dl className="divide-y divide-stone/70">
          <SummaryRow label="Land">
            {country
              ? `${country.name} (${country.code})`
              : COUNTRY_OPTIONS.find((option) => option.code === form.country)?.name || (
                  <span className="text-muted">Nicht angegeben</span>
                )}
          </SummaryRow>
          <SummaryRow label="Adresse">
            {form.street.trim() || form.postalCode.trim() || form.city.trim() ? (
              <>
                <span className="block">{form.street.trim()}</span>
                <span className="block">
                  {form.postalCode.trim()} {form.city.trim()}
                </span>
              </>
            ) : (
              <span className="text-muted">Nicht angegeben</span>
            )}
          </SummaryRow>
          <SummaryRow label={country?.taxLabel ?? 'UID / Steuernummer'}>
            <ValueOrEmpty value={taxValue} />
          </SummaryRow>
          <SummaryRow label="Rechnungs-E-Mail">
            <ValueOrEmpty value={form.billingEmail} empty="Wie Kontakt-E-Mail" />
          </SummaryRow>
        </dl>
      </SummarySection>

      <SummarySection
        number={3}
        title="Projekt & Domain"
        onEdit={() => onEditStep(3)}
        disabled={submitting}
      >
        {hasProjectInput ? (
          <dl className="divide-y divide-stone/70">
            <SummaryRow label="Bestehende Website">
              <ValueOrEmpty value={form.existingWebsite} />
            </SummaryRow>
            <SummaryRow label="Wunsch-Domain">
              <ValueOrEmpty value={form.desiredDomain} />
            </SummaryRow>
            <SummaryRow label="Domainsituation">
              <ValueOrEmpty value={domainStatusLabel} />
            </SummaryRow>
            <SummaryRow label="Gewünschter Start">
              <ValueOrEmpty value={launchLabel} />
            </SummaryRow>
          </dl>
        ) : (
          <p className="text-sm text-muted">
            Keine Angaben. Wir klären Domain und Zeitrahmen im Kickoff mit Ihnen.
          </p>
        )}
      </SummarySection>

      <SummarySection
        number={4}
        title="Inhalte"
        onEdit={() => onEditStep(4)}
        disabled={submitting}
      >
        {hasContentInput ? (
          <dl className="divide-y divide-stone/70">
            {form.services.trim() ? (
              <SummaryRow label="Leistungen">
                <ValueOrEmpty value={form.services} />
              </SummaryRow>
            ) : null}
            {form.about.trim() ? (
              <SummaryRow label="Über das Unternehmen">
                <ValueOrEmpty value={form.about} />
              </SummaryRow>
            ) : null}
            {form.openingHours.trim() ? (
              <SummaryRow label="Öffnungszeiten">
                <ValueOrEmpty value={form.openingHours} />
              </SummaryRow>
            ) : null}
            {form.styleNotes.trim() ? (
              <SummaryRow label="Gestaltung">
                <ValueOrEmpty value={form.styleNotes} />
              </SummaryRow>
            ) : null}
          </dl>
        ) : (
          <p className="text-sm text-muted">
            Keine Inhalte angegeben. Wir formulieren die Texte im Kickoff mit Ihnen.
          </p>
        )}
      </SummarySection>

      <SummarySection
        number={5}
        title="Kontaktwege"
        onEdit={() => onEditStep(5)}
        disabled={submitting}
      >
        <dl className="divide-y divide-stone/70">
          <SummaryRow label="Auf der Website">
            {form.channels.length > 0 ? (
              <span className="flex flex-wrap gap-1.5">
                {form.channels.map((channel) => (
                  <span
                    key={channel}
                    className="inline-flex items-center border border-stone-rule bg-ivory px-2 py-1 text-xs font-bold text-ink"
                  >
                    {CHANNEL_LABELS[channel]}
                  </span>
                ))}
              </span>
            ) : (
              <span className="text-muted">Keine Kontaktwege ausgewählt</span>
            )}
          </SummaryRow>
          {hasPhoneChannel && form.websitePhone.trim() ? (
            <SummaryRow label="Telefon auf der Website">
              <ValueOrEmpty value={form.websitePhone} />
            </SummaryRow>
          ) : null}
          {showsWhatsapp && form.whatsapp.trim() ? (
            <SummaryRow label="WhatsApp-Nummer">
              <ValueOrEmpty value={form.whatsapp} />
            </SummaryRow>
          ) : null}
          {showsContactForm && form.inquiryEmail.trim() ? (
            <SummaryRow label="E-Mail für Formularanfragen">
              <ValueOrEmpty value={form.inquiryEmail} />
            </SummaryRow>
          ) : null}
          {form.socialLinks.trim() ? (
            <SummaryRow label="Weitere Links">
              <ValueOrEmpty value={form.socialLinks} />
            </SummaryRow>
          ) : null}
        </dl>
      </SummarySection>

      <SummarySection
        number={6}
        title="Logo & Fotos"
        onEdit={() => onEditStep(6)}
        disabled={submitting}
      >
        {errors.uploads ? (
          <p
            id="onboarding-uploads"
            role="alert"
            className="mb-3 flex items-start gap-2 border-l-4 border-loss bg-loss-soft px-3 py-2 text-xs font-semibold leading-relaxed text-loss"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.uploads}</span>
          </p>
        ) : null}
        {uploads.length > 0 ? (
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {uploads.map((upload) => (
              <li
                key={upload.id}
                className="flex min-w-0 items-center gap-3 border border-stone-rule bg-ivory p-2.5"
              >
                {upload.previewUrl ? (
                  <img
                    src={upload.previewUrl}
                    alt=""
                    className={`h-12 w-12 shrink-0 border border-stone-rule bg-ivory-paper ${
                      upload.kind === 'logo' ? 'object-contain p-1' : 'object-cover'
                    }`}
                  />
                ) : (
                  <span
                    className="inline-flex h-12 w-12 shrink-0 items-center justify-center border border-stone-rule bg-ivory-paper text-muted"
                    aria-hidden="true"
                  >
                    <FileImage className="h-5 w-5" />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold text-ink" title={upload.name}>
                    {upload.name}
                  </span>
                  <span className="mt-0.5 block font-mono-num text-[10px] uppercase tracking-[0.08em] text-muted">
                    {upload.kind === 'logo' ? 'Logo' : 'Foto'}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">
            {form.noPhotos
              ? 'Keine Dateien hochgeladen. Wir verwenden passende Bilder für Ihre Website.'
              : 'Keine Dateien hochgeladen. Sie können Logo und Fotos auch später per E-Mail nachreichen.'}
          </p>
        )}
      </SummarySection>

      <section className="border-2 border-basalt bg-ivory-paper p-4 sm:p-5">
        <h2 className="text-sm font-extrabold text-ink">Abschluss</h2>
        <p className="mt-1 text-xs leading-relaxed text-body">
          Bitte bestätigen Sie diese beiden Punkte, bevor Sie absenden.
        </p>
        <div className="mt-3 space-y-2">
          <CheckboxRow
            id="onboarding-rightsConfirmed"
            checked={form.rightsConfirmed}
            onChange={(checked) => updateField('rightsConfirmed', checked)}
            error={errors.rightsConfirmed}
          >
            Ich besitze die Rechte an den hochgeladenen Bildern und Texten und bin damit
            einverstanden, dass VELTOR sie für mein Website-Projekt verwendet.
          </CheckboxRow>
          <CheckboxRow
            id="onboarding-privacyAccepted"
            checked={form.privacyAccepted}
            onChange={(checked) => updateField('privacyAccepted', checked)}
            error={errors.privacyAccepted}
          >
            Ich habe die{' '}
            <a
              href="/datenschutz"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brass-ink underline underline-offset-2 hover:text-ink"
            >
              Datenschutzhinweise
            </a>{' '}
            gelesen und bin mit der Verarbeitung meiner Angaben für dieses Projekt einverstanden.
          </CheckboxRow>
        </div>
      </section>

      {/* Honeypot: hidden from humans and assistive tech; bots that fill it are silently accepted. */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="onboarding-honeypot">Website (bitte leer lassen)</label>
        <input
          id="onboarding-honeypot"
          name="website_url"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => onHoneypotChange(event.target.value)}
        />
      </div>
    </div>
  );
}
