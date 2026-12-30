import {
  Inbox,
  Lock,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import {
  COUNTRY_OPTIONS,
  CHANNEL_OPTIONS,
  DOMAIN_STATUS_OPTIONS,
  LAUNCH_OPTIONS,
  LEGAL_FORM_OPTIONS,
  LIMITS,
  getCountryOption,
  isValidTaxId,
  normalizePhoneDisplay,
  normalizeTaxId,
  type ContactChannel,
  type FieldErrors,
  type OnboardingForm,
} from './types';
import {
  CheckboxRow,
  ChoiceCard,
  Field,
  FieldsetLegend,
  SelectInput,
  TextArea,
  TextInput,
  describedBy,
} from './Fields';

export interface StepProps {
  form: OnboardingForm;
  errors: FieldErrors;
  updateField: <K extends keyof OnboardingForm>(key: K, value: OnboardingForm[K]) => void;
}

function ChannelIcon({ channel }: { channel: ContactChannel }) {
  const Icon: LucideIcon =
    channel === 'phone'
      ? Phone
      : channel === 'whatsapp'
        ? MessageCircle
        : channel === 'email'
          ? Mail
          : Inbox;
  return <Icon className="h-4 w-4" aria-hidden="true" />;
}

export function ContactStep({ form, errors, updateField }: StepProps) {
  const nameHint = 'Ihre Hauptansprechperson für dieses Projekt.';
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <Field id="onboarding-fullName" label="Vor- und Nachname" error={errors.fullName} hint={nameHint}>
        <TextInput
          id="onboarding-fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          autoCapitalize="words"
          enterKeyHint="next"
          placeholder="z. B. Maria Huber"
          maxLength={LIMITS.fullName}
          value={form.fullName}
          onChange={(event) => updateField('fullName', event.target.value)}
          invalid={Boolean(errors.fullName)}
          aria-describedby={describedBy('onboarding-fullName', nameHint, errors.fullName)}
        />
      </Field>

      <Field id="onboarding-role" label="Rolle im Unternehmen" optional error={errors.role}>
        <TextInput
          id="onboarding-role"
          name="role"
          type="text"
          autoComplete="organization-title"
          autoCapitalize="words"
          enterKeyHint="next"
          placeholder="z. B. Geschäftsführerin"
          maxLength={LIMITS.role}
          value={form.role}
          onChange={(event) => updateField('role', event.target.value)}
          invalid={Boolean(errors.role)}
        />
      </Field>

      <Field
        id="onboarding-email"
        label="E-Mail-Adresse"
        error={errors.email}
        hint="Für Rückfragen und die Bestätigung Ihrer Angaben."
      >
        <TextInput
          id="onboarding-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          placeholder="z. B. maria.huber@firma.at"
          maxLength={LIMITS.email}
          value={form.email}
          onChange={(event) => updateField('email', event.target.value)}
          invalid={Boolean(errors.email)}
          aria-describedby={describedBy(
            'onboarding-email',
            'Für Rückfragen und die Bestätigung Ihrer Angaben.',
            errors.email
          )}
        />
      </Field>

      <Field
        id="onboarding-phone"
        label="Telefonnummer"
        optional
        error={errors.phone}
        hint="Am schnellsten für kurze Rückfragen."
      >
        <TextInput
          id="onboarding-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          enterKeyHint="next"
          placeholder="z. B. +43 660 1234567"
          maxLength={LIMITS.phone}
          value={form.phone}
          onChange={(event) => updateField('phone', event.target.value)}
          onBlur={() => updateField('phone', normalizePhoneDisplay(form.phone))}
          invalid={Boolean(errors.phone)}
          aria-describedby={describedBy('onboarding-phone', 'Am schnellsten für kurze Rückfragen.', errors.phone)}
        />
      </Field>

      <Field id="onboarding-company" label="Firmenname" error={errors.company}>
        <TextInput
          id="onboarding-company"
          name="company"
          type="text"
          autoComplete="organization"
          autoCapitalize="words"
          enterKeyHint="next"
          placeholder="z. B. Huber Elektrotechnik GmbH"
          maxLength={LIMITS.company}
          value={form.company}
          onChange={(event) => updateField('company', event.target.value)}
          invalid={Boolean(errors.company)}
        />
      </Field>

      <Field id="onboarding-legalForm" label="Rechtsform" optional error={errors.legalForm}>
        <SelectInput
          id="onboarding-legalForm"
          name="legalForm"
          autoComplete="organization-title"
          value={form.legalForm}
          onChange={(event) => updateField('legalForm', event.target.value)}
          invalid={Boolean(errors.legalForm)}
        >
          {LEGAL_FORM_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectInput>
      </Field>
    </div>
  );
}

export function AddressStep({ form, errors, updateField }: StepProps) {
  const countryOption = getCountryOption(form.country);
  const taxIdValid =
    Boolean(form.country) && form.taxId.trim().length > 0 && isValidTaxId(form.country as Exclude<typeof form.country, ''>, form.taxId);
  const taxHint = countryOption
    ? taxIdValid
      ? 'Format passt.'
      : countryOption.taxHint
    : 'Bitte wählen Sie zuerst Ihr Land.';
  const taxLabel = countryOption?.taxLabel ?? 'UID / Steuernummer';
  const postalLabel = countryOption?.postalLabel ?? 'PLZ';
  const postalPlaceholder = countryOption?.postalPlaceholder ?? 'z. B. 1130';

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <fieldset className="sm:col-span-2">
        <legend className="sr-only">Land</legend>
        <FieldsetLegend error={errors.country} id="onboarding-country-error">
          Land
        </FieldsetLegend>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {COUNTRY_OPTIONS.map((option, index) => {
            const active = form.country === option.code;
            return (
              <button
                key={option.code}
                id={index === 0 ? 'onboarding-country-AT' : `onboarding-country-${option.code}`}
                type="button"
                aria-pressed={active}
                onClick={() => updateField('country', option.code)}
                className={`flex min-h-[64px] flex-col items-center justify-center gap-0.5 border px-2 py-2.5 text-center transition-colors duration-150 ${
                  active
                    ? 'border-basalt bg-basalt text-ivory'
                    : 'border-stone-rule bg-ivory-paper text-ink hover:border-basalt'
                }`}
              >
                <span
                  className={`font-mono-num text-[11px] font-semibold tracking-[0.1em] ${
                    active ? 'text-brass' : 'text-brass-ink'
                  }`}
                >
                  {option.code}
                </span>
                <span className="text-xs font-bold leading-tight">{option.name}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <Field id="onboarding-street" label="Straße und Hausnummer" error={errors.street} className="sm:col-span-2">
        <TextInput
          id="onboarding-street"
          name="street"
          type="text"
          autoComplete="street-address"
          autoCapitalize="words"
          enterKeyHint="next"
          placeholder="z. B. Musterstraße 12"
          maxLength={LIMITS.street}
          value={form.street}
          onChange={(event) => updateField('street', event.target.value)}
          invalid={Boolean(errors.street)}
        />
      </Field>

      <Field id="onboarding-postalCode" label={postalLabel} error={errors.postalCode}>
        <TextInput
          id="onboarding-postalCode"
          name="postalCode"
          type="text"
          autoComplete="postal-code"
          autoCapitalize="characters"
          enterKeyHint="next"
          placeholder={postalPlaceholder}
          maxLength={LIMITS.postalCode}
          value={form.postalCode}
          onChange={(event) => updateField('postalCode', event.target.value)}
          invalid={Boolean(errors.postalCode)}
        />
      </Field>

      <Field id="onboarding-city" label="Ort" error={errors.city}>
        <TextInput
          id="onboarding-city"
          name="city"
          type="text"
          autoComplete="address-level2"
          autoCapitalize="words"
          enterKeyHint="next"
          placeholder="z. B. Wien"
          maxLength={LIMITS.city}
          value={form.city}
          onChange={(event) => updateField('city', event.target.value)}
          invalid={Boolean(errors.city)}
        />
      </Field>

      {form.country && (
        <div className="space-y-3 sm:col-span-2">
          {form.taxIdNone ? (
            <div className="flex items-start gap-2.5 border border-stone-rule bg-ivory px-4 py-3 text-xs leading-relaxed text-body">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
              <span>
                Kein Problem. Wir klären die {taxLabel} später mit Ihnen, bevor es an Rechnung oder
                Impressum geht.
              </span>
            </div>
          ) : (
            <Field id="onboarding-taxId" label={taxLabel} error={errors.taxId}>
              <TextInput
                id="onboarding-taxId"
                name="taxId"
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="next"
                placeholder={countryOption?.taxPlaceholder ?? ''}
                maxLength={LIMITS.taxId}
                value={form.taxId}
                onChange={(event) => updateField('taxId', event.target.value)}
                onBlur={() => {
                  if (form.country && form.taxId.trim()) {
                    updateField('taxId', normalizeTaxId(form.country, form.taxId));
                  }
                }}
                invalid={Boolean(errors.taxId)}
                aria-describedby={describedBy('onboarding-taxId', taxHint, errors.taxId)}
              />
              {!errors.taxId && (
                <p
                  id="onboarding-taxId-hint"
                  className={`mt-1.5 text-xs leading-relaxed ${
                    taxIdValid ? 'font-semibold text-signal' : 'text-body'
                  }`}
                >
                  {taxHint}
                </p>
              )}
            </Field>
          )}

          <CheckboxRow
            id="onboarding-taxIdNone"
            checked={form.taxIdNone}
            onChange={(checked) => {
              updateField('taxIdNone', checked);
              if (checked) updateField('taxId', '');
            }}
          >
            Keine UID / Steuernummer vorhanden{' '}
            <span className="text-muted">(z. B. Kleinunternehmer:in)</span>
          </CheckboxRow>
        </div>
      )}

      <Field
        id="onboarding-billingEmail"
        label="Rechnungs-E-Mail"
        optional
        error={errors.billingEmail}
        hint="Nur ausfüllen, falls Rechnungen an eine andere Adresse gehen sollen."
        className="sm:col-span-2"
      >
        <TextInput
          id="onboarding-billingEmail"
          name="billingEmail"
          type="email"
          inputMode="email"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          placeholder="z. B. buchhaltung@firma.at"
          maxLength={LIMITS.billingEmail}
          value={form.billingEmail}
          onChange={(event) => updateField('billingEmail', event.target.value)}
          invalid={Boolean(errors.billingEmail)}
          aria-describedby={describedBy(
            'onboarding-billingEmail',
            'Nur ausfüllen, falls Rechnungen an eine andere Adresse gehen sollen.',
            errors.billingEmail
          )}
        />
      </Field>

      <div className="flex items-start gap-2.5 border border-stone-rule bg-ivory px-4 py-3 text-xs leading-relaxed text-body sm:col-span-2">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
        <span>
          Ihre Angaben werden verschlüsselt übertragen und ausschließlich für Ihr Projekt verwendet.
        </span>
      </div>
    </div>
  );
}

export function ProjectStep({ form, errors, updateField }: StepProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          id="onboarding-existingWebsite"
          label="Bestehende Website"
          optional
          error={errors.existingWebsite}
          hint="Falls Sie schon eine Website haben."
        >
          <TextInput
            id="onboarding-existingWebsite"
            name="existingWebsite"
            type="text"
            inputMode="url"
            autoComplete="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="next"
            placeholder="z. B. meinefirma.at"
            maxLength={LIMITS.existingWebsite}
            value={form.existingWebsite}
            onChange={(event) => updateField('existingWebsite', event.target.value)}
            invalid={Boolean(errors.existingWebsite)}
            aria-describedby={describedBy(
              'onboarding-existingWebsite',
              'Falls Sie schon eine Website haben.',
              errors.existingWebsite
            )}
          />
        </Field>

        <Field
          id="onboarding-desiredDomain"
          label="Wunsch-Domain"
          optional
          error={errors.desiredDomain}
          hint="Falls bekannt. Wir prüfen Verfügbarkeit und Einrichtung."
        >
          <TextInput
            id="onboarding-desiredDomain"
            name="desiredDomain"
            type="text"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="next"
            placeholder="z. B. huber-elektro.at"
            maxLength={LIMITS.desiredDomain}
            value={form.desiredDomain}
            onChange={(event) => updateField('desiredDomain', event.target.value)}
            invalid={Boolean(errors.desiredDomain)}
            aria-describedby={describedBy(
              'onboarding-desiredDomain',
              'Falls bekannt. Wir prüfen Verfügbarkeit und Einrichtung.',
              errors.desiredDomain
            )}
          />
        </Field>
      </div>

      <fieldset>
        <legend className="sr-only">Domainsituation</legend>
        <FieldsetLegend optional>Domainsituation</FieldsetLegend>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {DOMAIN_STATUS_OPTIONS.map((option) => (
            <ChoiceCard
              key={option.value}
              active={form.domainStatus === option.value}
              onToggle={() =>
                updateField('domainStatus', form.domainStatus === option.value ? '' : option.value)
              }
              title={option.label}
              hint={option.hint}
            />
          ))}
        </div>
      </fieldset>

      <div className="flex items-start gap-3 border border-brass/50 bg-brass-soft px-4 py-3.5">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-brass-ink" aria-hidden="true" />
        <div className="text-xs leading-relaxed text-body">
          <p className="font-bold text-ink">Bitte keine Passwörter eintragen</p>
          <p className="mt-0.5">
            Zugangsdaten fordern wir bei Bedarf separat über einen sicheren Weg an.
          </p>
        </div>
      </div>

      <fieldset>
        <legend className="sr-only">Gewünschter Start</legend>
        <FieldsetLegend optional>Gewünschter Start</FieldsetLegend>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {LAUNCH_OPTIONS.map((option) => (
            <ChoiceCard
              key={option.value}
              active={form.launchWindow === option.value}
              onToggle={() =>
                updateField('launchWindow', form.launchWindow === option.value ? '' : option.value)
              }
              title={option.label}
            />
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export function ContentStep({ form, errors, updateField }: StepProps) {
  return (
    <div className="space-y-5">
      <Field
        id="onboarding-services"
        label="Leistungen und Angebote"
        optional
        hint="Ein Stichpunkt pro Zeile genügt. Die Texte schreiben wir für Sie."
      >
        <TextArea
          id="onboarding-services"
          name="services"
          rows={5}
          placeholder={'z. B.\nElektroinstallation für Neubauten\nPhotovoltaik und Speicher\nWartung und Notdienst'}
          maxLength={LIMITS.services}
          value={form.services}
          onChange={(event) => updateField('services', event.target.value)}
        />
      </Field>

      <Field
        id="onboarding-about"
        label="Über Ihr Unternehmen"
        optional
        hint="Was macht Sie besonders? Team, Erfahrung, Region."
      >
        <TextArea
          id="onboarding-about"
          name="about"
          rows={4}
          placeholder="z. B. Familienbetrieb seit 1998, 12 Mitarbeiter, tätig in Wien und Umgebung."
          maxLength={LIMITS.about}
          value={form.about}
          onChange={(event) => updateField('about', event.target.value)}
        />
      </Field>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          id="onboarding-openingHours"
          label="Öffnungszeiten / Erreichbarkeit"
          optional
          hint="Leer lassen, wenn es keine festen Zeiten gibt."
        >
          <TextArea
            id="onboarding-openingHours"
            name="openingHours"
            rows={3}
            placeholder="z. B. Mo bis Fr, 7:00 bis 17:00 Uhr"
            maxLength={LIMITS.openingHours}
            value={form.openingHours}
            onChange={(event) => updateField('openingHours', event.target.value)}
          />
        </Field>

        <Field
          id="onboarding-styleNotes"
          label="Gestaltung und Stimmung"
          optional
          hint="Farben, Vorbilder oder einfach Ihre Vorstellung."
        >
          <TextArea
            id="onboarding-styleNotes"
            name="styleNotes"
            rows={3}
            placeholder="z. B. schlicht und bodenständig, Blau und Grau, ähnlich wie firma.at"
            maxLength={LIMITS.styleNotes}
            value={form.styleNotes}
            onChange={(event) => updateField('styleNotes', event.target.value)}
          />
        </Field>
      </div>

      {Object.keys(errors).length > 0 && (
        <p className="text-xs text-loss">Bitte prüfen Sie die markierten Felder.</p>
      )}
    </div>
  );
}

export function ChannelsStep({ form, errors, toggleChannel, updateField }: StepProps & {
  toggleChannel: (channel: ContactChannel) => void;
}) {
  const hasPhone = form.channels.includes('phone');
  const hasWhatsapp = form.channels.includes('whatsapp');
  const hasContactForm = form.channels.includes('contact_form');
  const showWebsitePhone = hasPhone || hasWhatsapp;

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="sr-only">Kontaktwege auf der Website</legend>
        <FieldsetLegend optional>Kontaktwege auf der Website</FieldsetLegend>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {CHANNEL_OPTIONS.map((option) => (
            <ChoiceCard
              key={option.value}
              active={form.channels.includes(option.value)}
              onToggle={() => toggleChannel(option.value)}
              title={option.label}
              hint={option.hint}
              icon={<ChannelIcon channel={option.value} />}
            />
          ))}
        </div>
      </fieldset>

      {(showWebsitePhone || hasWhatsapp || hasContactForm) && (
        <div className="grid grid-cols-1 gap-5 border-l-2 border-brass pl-4 sm:grid-cols-2 sm:pl-5">
          {showWebsitePhone && (
            <Field
              id="onboarding-websitePhone"
              label="Telefonnummer für die Website"
              optional
              error={errors.websitePhone}
              hint="Leer lassen, dann nutzen wir die Nummer aus Schritt 1."
            >
              <TextInput
                id="onboarding-websitePhone"
                name="websitePhone"
                type="tel"
                inputMode="tel"
                autoComplete="off"
                enterKeyHint="next"
                placeholder="z. B. +43 660 1234567"
                maxLength={LIMITS.websitePhone}
                value={form.websitePhone}
                onChange={(event) => updateField('websitePhone', event.target.value)}
                invalid={Boolean(errors.websitePhone)}
                aria-describedby={describedBy(
                  'onboarding-websitePhone',
                  'Leer lassen, dann nutzen wir die Nummer aus Schritt 1.',
                  errors.websitePhone
                )}
              />
            </Field>
          )}

          {hasWhatsapp && (
            <Field
              id="onboarding-whatsapp"
              label="WhatsApp-Nummer"
              optional
              error={errors.whatsapp}
              hint="Leer lassen, wenn sie mit der Telefonnummer übereinstimmt."
            >
              <TextInput
                id="onboarding-whatsapp"
                name="whatsapp"
                type="tel"
                inputMode="tel"
                autoComplete="off"
                enterKeyHint="next"
                placeholder="z. B. +43 660 1234567"
                maxLength={LIMITS.whatsapp}
                value={form.whatsapp}
                onChange={(event) => updateField('whatsapp', event.target.value)}
                invalid={Boolean(errors.whatsapp)}
                aria-describedby={describedBy(
                  'onboarding-whatsapp',
                  'Leer lassen, wenn sie mit der Telefonnummer übereinstimmt.',
                  errors.whatsapp
                )}
              />
            </Field>
          )}

          {hasContactForm && (
            <Field
              id="onboarding-inquiryEmail"
              label="E-Mail für Formularanfragen"
              optional
              error={errors.inquiryEmail}
              hint="Leer lassen, dann nutzen wir Ihre E-Mail aus Schritt 1."
              className="sm:col-span-2"
            >
              <TextInput
                id="onboarding-inquiryEmail"
                name="inquiryEmail"
                type="email"
                inputMode="email"
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="next"
                placeholder="z. B. anfragen@firma.at"
                maxLength={LIMITS.inquiryEmail}
                value={form.inquiryEmail}
                onChange={(event) => updateField('inquiryEmail', event.target.value)}
                invalid={Boolean(errors.inquiryEmail)}
                aria-describedby={describedBy(
                  'onboarding-inquiryEmail',
                  'Leer lassen, dann nutzen wir Ihre E-Mail aus Schritt 1.',
                  errors.inquiryEmail
                )}
              />
            </Field>
          )}
        </div>
      )}

      <Field
        id="onboarding-socialLinks"
        label="Links zu Google Maps, Social Media und Co."
        optional
        error={errors.socialLinks}
        hint="Eine Adresse pro Zeile. Lassen Sie weg, was nicht existiert."
      >
        <TextArea
          id="onboarding-socialLinks"
          name="socialLinks"
          rows={3}
          placeholder={'z. B.\nhttps://maps.google.com/...\nhttps://instagram.com/...'}
          maxLength={LIMITS.socialLinks}
          value={form.socialLinks}
          onChange={(event) => updateField('socialLinks', event.target.value)}
          invalid={Boolean(errors.socialLinks)}
          aria-describedby={describedBy(
            'onboarding-socialLinks',
            'Eine Adresse pro Zeile. Lassen Sie weg, was nicht existiert.',
            errors.socialLinks
          )}
        />
      </Field>
    </div>
  );
}
