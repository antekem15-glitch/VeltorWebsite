import { Suspense, lazy, useEffect, useId, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import type { JurisdictionId, VariantId } from '../config/offerVariants';
import { JURISDICTIONS, type ContentBundle } from '../i18n/shared';
import { getAttribution } from '../utils/attribution';
import { pushFunnelEvent } from '../utils/consentManager';
import type { EstimatorSelection } from './SystemEstimator';
import type { LeadSubmissionResult } from './ThankYouView';

const ThankYouView = lazy(() => import('./ThankYouView'));

interface MultiStepFunnelProps {
  jurisdiction: JurisdictionId;
  variantId: VariantId;
  offerId: string;
  t: ContentBundle;
  estimatorSelection: EstimatorSelection | null;
}

interface FieldErrors {
  fullName?: string;
  company?: string;
  phone?: string;
  workEmail?: string;
  privacyAccepted?: string;
}

const DRAFT_STORAGE_KEY = 'veltor_funnel_draft_v1';

const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'outlook.com',
  'outlook.de',
  'outlook.at',
  'hotmail.com',
  'live.com',
  'icloud.com',
  'me.com',
  'yahoo.com',
  'yahoo.de',
  'gmx.at',
  'gmx.de',
  'gmx.net',
  'web.de',
  't-online.de',
  'aon.at',
  'chello.at',
  'proton.me',
  'protonmail.com',
]);

const EMAIL_TYPO_MAP: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmail.con': 'gmail.com',
  'outlok.com': 'outlook.com',
  'hotmial.com': 'hotmail.com',
  'yaho.com': 'yahoo.com',
  'iclod.com': 'icloud.com',
  't-onlien.de': 't-online.de',
};

function detectEmailTypo(email: string): string | null {
  const trimmed = email.trim().toLowerCase();
  const atIdx = trimmed.indexOf('@');
  if (atIdx <= 0) return null;
  const local = trimmed.slice(0, atIdx);
  const domain = trimmed.slice(atIdx + 1);
  const fixedDomain = EMAIL_TYPO_MAP[domain];
  if (!fixedDomain) return null;
  return `${local}@${fixedDomain}`;
}

function inferCompanyFromEmail(email: string): { company: string; domain: string } | null {
  const trimmed = email.trim().toLowerCase();
  const atIdx = trimmed.indexOf('@');
  if (atIdx <= 0) return null;
  const domain = trimmed.slice(atIdx + 1);
  if (!domain.includes('.') || FREE_EMAIL_DOMAINS.has(domain)) return null;
  const rootLabel = domain.split('.')[0];
  if (!rootLabel || rootLabel.length < 2) return null;
  const formatted = rootLabel
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
  return { company: formatted, domain: `https://${domain}` };
}

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `vl_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

interface SavedDraft {
  step?: 1 | 2 | 3 | 4;
  industryId?: string;
  fullName?: string;
  company?: string;
  domainUrl?: string;
  phone?: string;
  workEmail?: string;
}

function readDraft(): SavedDraft {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as SavedDraft;
  } catch {
    return {};
  }
}

export default function MultiStepFunnel({
  jurisdiction,
  variantId,
  offerId,
  t,
  estimatorSelection,
}: MultiStepFunnelProps) {
  const formIdPrefix = useId();
  const f = t.funnel;
  const rr = t.riskReversal;
  const activeJur = JURISDICTIONS.find((j) => j.id === jurisdiction) || JURISDICTIONS[0];
  const initialDraft = useRef<SavedDraft>(readDraft()).current;
  const firstFieldFocused = useRef(false);
  const completedFieldsRef = useRef<Set<string>>(new Set());

  const [step, setStep] = useState<1 | 2 | 3 | 4>(() =>
    initialDraft.step && initialDraft.step >= 1 && initialDraft.step <= 4 ? initialDraft.step : 1
  );
  const [checkingStatus, setCheckingStatus] = useState(false);

  const [industryId, setIndustryId] = useState<string>(
    estimatorSelection?.sectorId || initialDraft.industryId || ''
  );
  const [ticketSize, setTicketSize] = useState<string>(f.ticketOptions[1]);
  const [timeline, setTimeline] = useState<string>(f.timelineOptions[0]);
  const [budgetFit, setBudgetFit] = useState<string>(f.budgetOptions[1].label);
  const [maintenanceOption, setMaintenanceOption] = useState<string>(f.maintenanceOptions[0]);

  const [workEmail, setWorkEmail] = useState(initialDraft.workEmail || '');
  const [fullName, setFullName] = useState(initialDraft.fullName || '');
  const [company, setCompany] = useState(initialDraft.company || '');
  const [companyWasInferred, setCompanyWasInferred] = useState(false);
  const [domainUrl, setDomainUrl] = useState(initialDraft.domainUrl || '');
  const [phone, setPhone] = useState(initialDraft.phone || '');
  const [showPhoneField, setShowPhoneField] = useState(Boolean(initialDraft.phone));
  const [touchedFields, setTouchedFields] = useState<Partial<Record<keyof FieldErrors, boolean>>>({});
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => createIdempotencyKey());
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<LeadSubmissionResult | null>(null);

  const emailTypo = detectEmailTypo(workEmail);

  // Persist draft across refreshes or region switches (Form-CRO anti-data-loss)
  useEffect(() => {
    if (typeof window === 'undefined' || result) return;
    try {
      const draft: SavedDraft = {
        step,
        industryId,
        workEmail,
        fullName,
        company,
        domainUrl,
        phone,
      };
      window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage error
    }
  }, [step, industryId, workEmail, fullName, company, domainUrl, phone, result]);

  useEffect(() => {
    if (estimatorSelection?.sectorId) {
      setIndustryId(estimatorSelection.sectorId);
      setStep((prev) => (prev === 1 ? 2 : prev));
    }
  }, [estimatorSelection]);

  useEffect(() => {
    setTicketSize(f.ticketOptions[1]);
    setTimeline(f.timelineOptions[0]);
    setBudgetFit(f.budgetOptions[1].label);
    setMaintenanceOption(f.maintenanceOptions[0]);
  }, [jurisdiction, f.ticketOptions, f.timelineOptions, f.budgetOptions, f.maintenanceOptions]);

  const progressPercent = step === 1 ? 25 : step === 2 ? 50 : step === 3 ? 75 : 95;

  const selectedIndustryLabel =
    f.step1Options.find((o) => o.id === industryId)?.label ||
    estimatorSelection?.sectorLabel ||
    f.step1Options[3].label;

  const trackFirstFieldFocus = (fieldName: string) => {
    if (firstFieldFocused.current) return;
    firstFieldFocused.current = true;
    pushFunnelEvent('funnel_field_focus', {
      offer_id: offerId,
      variant_id: variantId,
      jurisdiction,
      field: fieldName,
    });
  };

  const handleSelectStep1 = (id: string) => {
    setIndustryId(id);
    pushFunnelEvent('funnel_step_1_complete', {
      offer_id: offerId,
      variant_id: variantId,
      jurisdiction,
      sector: id,
    });
    setStep(2);
  };

  const handleNextFromStep2 = () => {
    pushFunnelEvent('funnel_step_2_complete', {
      offer_id: offerId,
      variant_id: variantId,
      jurisdiction,
      ticket_size: ticketSize,
    });
    setStep(3);
  };

  const handleNextFromStep3 = () => {
    pushFunnelEvent('funnel_step_3_complete', {
      offer_id: offerId,
      variant_id: variantId,
      jurisdiction,
      budget_fit: budgetFit,
    });
    setCheckingStatus(true);
    window.setTimeout(() => {
      setCheckingStatus(false);
      setStep(4);
    }, 280);
  };

  const validateSingleField = (field: keyof FieldErrors): string | undefined => {
    if (field === 'workEmail') {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail.trim())
        ? undefined
        : f.fieldErrorMessages.workEmail;
    }
    if (field === 'fullName') {
      return fullName.trim().length >= 2 ? undefined : f.fieldErrorMessages.fullName;
    }
    if (field === 'company') {
      return company.trim().length >= 2 ? undefined : f.fieldErrorMessages.company;
    }
    if (field === 'phone') {
      if (phone.trim().length === 0) return undefined;
      return phone.replace(/[^0-9+]/g, '').length >= 7 ? undefined : f.fieldErrorMessages.phone;
    }
    if (field === 'privacyAccepted') {
      return privacyAccepted ? undefined : f.fieldErrorMessages.privacyAccepted;
    }
    return undefined;
  };

  const handleBlurField = (field: keyof FieldErrors) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));

    if (field === 'workEmail') {
      const inferred = inferCompanyFromEmail(workEmail);
      if (inferred) {
        if (!company.trim()) {
          setCompany(inferred.company);
          setCompanyWasInferred(true);
          setTouchedFields((prev) => ({ ...prev, company: true }));
        }
        if (!domainUrl.trim()) {
          setDomainUrl(inferred.domain);
        }
      }
    }

    const err = validateSingleField(field);
    setFieldErrors((prev) => ({ ...prev, [field]: err }));

    if (err) {
      pushFunnelEvent('funnel_validation_error', {
        offer_id: offerId,
        variant_id: variantId,
        jurisdiction,
        field,
      });
    } else if (!completedFieldsRef.current.has(field)) {
      completedFieldsRef.current.add(field);
      pushFunnelEvent('funnel_field_complete', {
        offer_id: offerId,
        variant_id: variantId,
        jurisdiction,
        field,
      });
    }
  };

  const validateStep4 = (): FieldErrors => {
    const errors: FieldErrors = {};
    const fields: Array<keyof FieldErrors> = [
      'workEmail',
      'fullName',
      'company',
      'phone',
      'privacyAccepted',
    ];
    for (const field of fields) {
      const msg = validateSingleField(field);
      if (msg) errors[field] = msg;
    }
    return errors;
  };

  const focusFirstInvalidField = (errors: FieldErrors) => {
    const idMap: Record<keyof FieldErrors, string> = {
      workEmail: `${formIdPrefix}-email`,
      fullName: `${formIdPrefix}-name`,
      company: `${formIdPrefix}-company`,
      phone: `${formIdPrefix}-phone`,
      privacyAccepted: `${formIdPrefix}-privacy`,
    };
    const order: Array<keyof FieldErrors> = [
      'workEmail',
      'fullName',
      'company',
      'phone',
      'privacyAccepted',
    ];
    for (const key of order) {
      if (errors[key]) {
        document.getElementById(idMap[key])?.focus();
        break;
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const errors = validateStep4();
    setFieldErrors(errors);

    pushFunnelEvent('funnel_submit_attempt', {
      offer_id: offerId,
      variant_id: variantId,
      jurisdiction,
      error_count: Object.keys(errors).length,
    });

    if (Object.keys(errors).length > 0) {
      focusFirstInvalidField(errors);
      return;
    }

    setSubmitting(true);
    try {
      const attribution = getAttribution();
      const response = await fetch('/api/lead-capture', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({
          jurisdiction,
          offerId,
          variantId,
          industry: selectedIndustryLabel,
          ticketSize,
          timeline,
          budgetFit,
          maintenanceOption,
          fullName: fullName.trim(),
          company: company.trim(),
          domainUrl: domainUrl.trim(),
          phone: phone.trim(),
          workEmail: workEmail.trim(),
          privacyAccepted,
          marketingOptIn,
          website_url: honeypot,
          estimator: estimatorSelection
            ? {
                sector: estimatorSelection.sectorLabel,
                monthlyLeads: estimatorSelection.volumeLabel,
                currentResponse: estimatorSelection.responseLabel,
                recommendedArchitecture: estimatorSelection.recommendedArchitecture,
              }
            : null,
          attribution,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        referenceId?: string;
        routingQueue?: string;
        responseSla?: string;
        fullName?: string;
        error?: string;
        fieldErrors?: FieldErrors;
      };

      if (!response.ok || !data.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
          focusFirstInvalidField(data.fieldErrors);
        }
        setSubmitError(data.error || f.fallbackError);
        return;
      }

      try {
        window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Ignore
      }

      pushFunnelEvent('generate_lead', {
        offer_id: offerId,
        variant_id: variantId,
        jurisdiction,
        routing_queue: data.routingQueue || 'VELTOR_STANDARD_DISCOVERY',
      });

      setResult({
        referenceId: data.referenceId || 'VL-CONFIRMED',
        routingQueue: data.routingQueue || 'VELTOR_STANDARD_DISCOVERY',
        responseSla: data.responseSla || 'Within 1 working day',
        fullName: data.fullName || fullName.trim(),
        channel: attribution.channel,
      });
    } catch {
      setSubmitError(f.fallbackError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setStep(1);
    setFieldErrors({});
    setSubmitError(null);
    setTouchedFields({});
    completedFieldsRef.current.clear();
    setIdempotencyKey(createIdempotencyKey());
  };

  const isEmailValid = Boolean(touchedFields.workEmail && !fieldErrors.workEmail && workEmail.trim() && !validateSingleField('workEmail'));
  const isNameValid = Boolean(touchedFields.fullName && !fieldErrors.fullName && fullName.trim().length >= 2);
  const isCompanyValid = Boolean(touchedFields.company && !fieldErrors.company && company.trim().length >= 2);

  if (result) {
    return (
      <section id="funnel" className="bg-swiss-grid py-14 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="rounded-sm border border-slate-200 bg-canvas p-8 text-sm text-body">
                {f.statusChecking}
              </div>
            }
          >
            <ThankYouView result={result} t={t} onReset={handleReset} />
          </Suspense>
        </div>
      </section>
    );
  }

  return (
    <section id="funnel" className="bg-swiss-grid py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Compact mobile headline above the form so mobile visitors start interacting immediately */}
        <div className="mb-6 lg:hidden">
          <h2 className="text-2xl font-bold tracking-tight text-ink">{f.heading}</h2>
          <p className="mt-2 text-sm leading-relaxed text-body">{f.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left 5 columns on desktop (order-2 on mobile so interactive form appears FIRST on phones) */}
          <div className="order-2 lg:order-1 lg:col-span-5">
            <div className="hidden lg:block">
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{f.heading}</h2>
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-body">{f.subtitle}</p>
            </div>

            <div className="border-t border-slate-200 pt-6 lg:mt-8">
              <h3 className="text-sm font-bold tracking-tight text-ink">{rr.heading}</h3>
              <ol className="mt-4 space-y-4">
                {rr.steps.map((item) => (
                  <li key={item.stepNumber} className="flex items-start gap-3.5">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-obsidian font-mono-num text-xs font-bold text-accent-bright">
                      {item.stepNumber}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-ink">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-body">{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-7 rounded-sm border border-signal/30 bg-canvas p-5">
              <ul className="space-y-2.5 text-xs font-semibold text-ink">
                {rr.guarantees.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right 7 columns on desktop (order-1 on mobile for instant tap-to-convert UX) */}
          <div className="@container/funnel order-1 lg:order-2 lg:col-span-7">
            <div className="overflow-hidden rounded-sm border border-slate-300 bg-canvas shadow-lg">
              <div className="veltor-accent-bar h-[3px] w-full" aria-hidden="true" />

              <div className="p-5 sm:p-8">
                {/* 4-Step Visual Milestone Stepper + Duration Reassurance */}
                <div className="mb-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-ink">{f.stepLabel(step, 4)}</span>
                    <span className="inline-flex items-center gap-1.5 rounded-sm bg-surface px-2.5 py-1 font-semibold text-body tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      <span>{f.estimatedTimeLabel}</span>
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-4 gap-1.5">
                    {f.stepTitles.map((label, idx) => {
                      const stepNum = (idx + 1) as 1 | 2 | 3 | 4;
                      const isDone = stepNum < step;
                      const isCurrent = stepNum === step;
                      return (
                        <button
                          key={label}
                          type="button"
                          disabled={!isDone}
                          onClick={() => isDone && setStep(stepNum)}
                          className={`flex items-center justify-center gap-1 rounded-sm border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                            isCurrent
                              ? 'border-accent bg-accent-soft text-accent'
                              : isDone
                              ? 'border-signal/35 bg-signal-soft/70 text-signal hover:border-signal'
                              : 'border-slate-200 bg-surface text-muted'
                          }`}
                        >
                          {isDone && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
                          <span className="truncate">{label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    role="progressbar"
                    aria-label={f.progressAriaLabel}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progressPercent}
                    className="mt-3 h-1.5 w-full overflow-hidden rounded-sm bg-slate-200"
                  >
                    <div
                      className="veltor-accent-bar h-full transition-[width] duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {checkingStatus ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-sm border border-slate-200 bg-surface p-8 text-center"
                  >
                    <Loader2 className="h-6 w-6 animate-spin text-accent" aria-hidden="true" />
                    <p className="text-sm font-semibold text-ink">{f.statusChecking}</p>
                  </div>
                ) : (
                  <>
                    {/* STEP 1: Foot-in-the-door click tiles */}
                    {step === 1 && (
                      <div>
                        <h3 className="text-lg font-bold tracking-tight text-ink">{f.step1Title}</h3>
                        <div className="mt-5 grid grid-cols-1 gap-3 @md/funnel:grid-cols-2">
                          {f.step1Options.map((option) => {
                            const active = industryId === option.id;
                            return (
                              <button
                                key={option.id}
                                type="button"
                                onClick={() => handleSelectStep1(option.id)}
                                aria-pressed={active}
                                className={`flex min-h-[76px] items-center justify-between gap-3 rounded-sm border p-4 text-left transition-colors duration-150 ${
                                  active
                                    ? 'border-accent bg-accent-soft text-ink'
                                    : 'border-slate-200 bg-surface/50 text-ink hover:border-accent hover:bg-canvas'
                                }`}
                              >
                                <div>
                                  <span className="block text-sm font-bold">{option.label}</span>
                                  <span className="mt-1 block text-xs text-body">{option.hint}</span>
                                </div>
                                <ArrowRight
                                  className="h-4 w-4 shrink-0 text-accent"
                                  aria-hidden="true"
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* STEP 2: Deal size & Timeline */}
                    {step === 2 && (
                      <div className="space-y-6">
                        {estimatorSelection && (
                          <div className="flex items-start gap-2 rounded-sm border border-signal/35 bg-signal-soft/70 p-3 text-xs text-ink">
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-signal"
                              aria-hidden="true"
                            />
                            <div>
                              <span className="font-bold">{f.estimatorSummaryLabel}: </span>
                              <span>
                                {estimatorSelection.sectorLabel} · {estimatorSelection.volumeLabel}
                              </span>
                            </div>
                          </div>
                        )}

                        <h3 className="text-lg font-bold tracking-tight text-ink">{f.step2Title}</h3>

                        <fieldset>
                          <legend className="text-sm font-semibold text-ink">{f.ticketLabel}</legend>
                          <div className="mt-3 grid grid-cols-1 gap-2.5 @sm/funnel:grid-cols-3">
                            {f.ticketOptions.map((opt) => {
                              const active = ticketSize === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setTicketSize(opt)}
                                  aria-pressed={active}
                                  className={`min-h-[52px] rounded-sm border px-4 py-3 text-sm font-semibold tabular-nums transition-colors duration-150 ${
                                    active
                                      ? 'border-obsidian bg-obsidian text-white'
                                      : 'border-slate-200 bg-surface/50 text-ink hover:border-accent hover:bg-canvas'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>

                        <fieldset>
                          <legend className="text-sm font-semibold text-ink">
                            {f.timelineLabel}
                          </legend>
                          <div className="mt-3 grid grid-cols-1 gap-2.5 @sm/funnel:grid-cols-3">
                            {f.timelineOptions.map((opt) => {
                              const active = timeline === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setTimeline(opt)}
                                  aria-pressed={active}
                                  className={`min-h-[52px] rounded-sm border px-4 py-3 text-sm font-semibold transition-colors duration-150 ${
                                    active
                                      ? 'border-obsidian bg-obsidian text-white'
                                      : 'border-slate-200 bg-surface/50 text-ink hover:border-accent hover:bg-canvas'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>

                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="inline-flex min-h-[52px] items-center gap-2 rounded-sm border border-slate-300 bg-canvas px-5 text-sm font-semibold text-ink hover:bg-surface"
                          >
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            <span>{f.backButton}</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleNextFromStep2}
                            className="inline-flex min-h-[52px] items-center gap-2 rounded-sm bg-accent px-6 text-sm font-bold text-white transition-colors duration-150 hover:bg-accent-hover"
                          >
                            <span>{f.nextButton}</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* STEP 3: Streamlined Investment Range & Maintenance Preference */}
                    {step === 3 && (
                      <div className="space-y-5">
                        <div>
                          <h3 className="text-lg font-bold tracking-tight text-ink">
                            {f.step3Title}
                          </h3>
                          <p className="mt-1.5 max-w-[64ch] text-sm leading-relaxed text-body">
                            {f.step3Intro}
                          </p>
                        </div>

                        <fieldset>
                          <legend className="text-sm font-semibold text-ink">{f.budgetLabel}</legend>
                          <div className="mt-2.5 grid grid-cols-1 gap-2.5 @md/funnel:grid-cols-2">
                            {f.budgetOptions.map((opt) => {
                              const active = budgetFit === opt.label;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => setBudgetFit(opt.label)}
                                  aria-pressed={active}
                                  className={`flex min-h-[72px] w-full items-start justify-between gap-2.5 rounded-sm border p-3.5 text-left transition-colors duration-150 ${
                                    active
                                      ? 'border-accent bg-accent-soft text-ink'
                                      : 'border-slate-200 bg-surface/50 text-ink hover:border-accent hover:bg-canvas'
                                  }`}
                                >
                                  <div>
                                    <span className="block text-sm font-bold tabular-nums">
                                      {opt.label}
                                    </span>
                                    <span className="mt-0.5 block text-xs leading-snug text-body">
                                      {opt.scopeHint}
                                    </span>
                                  </div>
                                  {active && (
                                    <Check
                                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                                      aria-hidden="true"
                                    />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>

                        <fieldset>
                          <legend className="text-sm font-semibold text-ink">
                            {f.maintenanceLabel}
                          </legend>
                          <div className="mt-2.5 grid grid-cols-1 gap-2 @md/funnel:grid-cols-3">
                            {f.maintenanceOptions.map((opt) => {
                              const active = maintenanceOption === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setMaintenanceOption(opt)}
                                  aria-pressed={active}
                                  className={`flex min-h-[48px] items-center justify-between gap-2 rounded-sm border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors duration-150 ${
                                    active
                                      ? 'border-obsidian bg-obsidian text-white'
                                      : 'border-slate-200 bg-surface/50 text-ink hover:border-accent hover:bg-canvas'
                                  }`}
                                >
                                  <span>{opt}</span>
                                  {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>

                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
                          <button
                            type="button"
                            onClick={() => setStep(2)}
                            className="inline-flex min-h-[52px] items-center gap-2 rounded-sm border border-slate-300 bg-canvas px-5 text-sm font-semibold text-ink hover:bg-surface"
                          >
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            <span>{f.backButton}</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleNextFromStep3}
                            className="inline-flex min-h-[52px] items-center gap-2 rounded-sm bg-accent px-6 text-sm font-bold text-white transition-colors duration-150 hover:bg-accent-hover"
                          >
                            <span>{f.nextButton}</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* STEP 4: 3-Field Form-CRO Delivery Step with Positive Validation & Progressive Phone */}
                    {step === 4 && (
                      <form onSubmit={handleSubmit} noValidate className="space-y-4">
                        <h3 className="text-lg font-bold tracking-tight text-ink">{f.step4Title}</h3>

                        {estimatorSelection && (
                          <div className="flex items-start gap-2 rounded-sm border border-signal/35 bg-signal-soft/70 p-3 text-xs text-ink">
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-signal"
                              aria-hidden="true"
                            />
                            <div>
                              <span className="font-bold">{f.estimatorSummaryLabel}: </span>
                              <span>
                                {estimatorSelection.sectorLabel} · {estimatorSelection.volumeLabel} ·{' '}
                                {estimatorSelection.recommendedArchitecture}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Honeypot field */}
                        <div className="hidden" aria-hidden="true">
                          <label htmlFor={`${formIdPrefix}-website-url`}>Website</label>
                          <input
                            id={`${formIdPrefix}-website-url`}
                            type="text"
                            name="website_url"
                            tabIndex={-1}
                            autoComplete="off"
                            value={honeypot}
                            onChange={(e) => setHoneypot(e.target.value)}
                          />
                        </div>

                        {(Object.keys(fieldErrors).length > 0 || submitError) && (
                          <div
                            role="alert"
                            aria-live="assertive"
                            className="flex items-start gap-2.5 rounded-sm border border-red-300 bg-red-50 p-4 text-sm text-red-900"
                          >
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{submitError || f.validationSummary}</span>
                          </div>
                        )}

                        {/* 1. Work Email First (easiest field, unlocks smart company prefill + typo fix) */}
                        <div>
                          <label
                            htmlFor={`${formIdPrefix}-email`}
                            className="block text-xs font-semibold text-ink"
                          >
                            {f.emailLabel}
                          </label>
                          <div className="relative mt-1.5">
                            <input
                              id={`${formIdPrefix}-email`}
                              type="email"
                              inputMode="email"
                              required
                              autoComplete="email"
                              placeholder={f.emailPlaceholder}
                              value={workEmail}
                              onFocus={() => trackFirstFieldFocus('workEmail')}
                              onBlur={() => handleBlurField('workEmail')}
                              onChange={(e) => {
                                setWorkEmail(e.target.value);
                                if (fieldErrors.workEmail) {
                                  setFieldErrors((prev) => ({ ...prev, workEmail: undefined }));
                                }
                              }}
                              aria-invalid={Boolean(fieldErrors.workEmail)}
                              aria-describedby={
                                fieldErrors.workEmail ? `${formIdPrefix}-email-error` : undefined
                              }
                              className={`min-h-[50px] w-full rounded-sm border bg-canvas px-3.5 pr-10 text-base text-ink placeholder:text-slate-400 sm:text-sm ${
                                fieldErrors.workEmail
                                  ? 'border-red-700'
                                  : isEmailValid
                                  ? 'border-signal'
                                  : 'border-slate-300'
                              }`}
                            />
                            {isEmailValid && (
                              <CheckCircle2
                                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-signal"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          {emailTypo && (
                            <p className="mt-1.5 text-xs text-body">
                              <button
                                type="button"
                                onClick={() => {
                                  setWorkEmail(emailTypo);
                                  setFieldErrors((prev) => ({ ...prev, workEmail: undefined }));
                                }}
                                className="font-semibold text-accent underline hover:text-accent-hover"
                              >
                                {f.emailTypoSuggestion(emailTypo)}
                              </button>
                            </p>
                          )}
                          {fieldErrors.workEmail && (
                            <p
                              id={`${formIdPrefix}-email-error`}
                              className="mt-1 text-xs font-medium text-red-700"
                            >
                              {fieldErrors.workEmail}
                            </p>
                          )}
                        </div>

                        {/* 2. Full Name */}
                        <div>
                          <label
                            htmlFor={`${formIdPrefix}-name`}
                            className="block text-xs font-semibold text-ink"
                          >
                            {f.nameLabel}
                          </label>
                          <div className="relative mt-1.5">
                            <input
                              id={`${formIdPrefix}-name`}
                              type="text"
                              required
                              autoComplete="name"
                              placeholder={f.namePlaceholder}
                              value={fullName}
                              onFocus={() => trackFirstFieldFocus('fullName')}
                              onBlur={() => handleBlurField('fullName')}
                              onChange={(e) => {
                                setFullName(e.target.value);
                                if (fieldErrors.fullName) {
                                  setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
                                }
                              }}
                              aria-invalid={Boolean(fieldErrors.fullName)}
                              aria-describedby={
                                fieldErrors.fullName ? `${formIdPrefix}-name-error` : undefined
                              }
                              className={`min-h-[50px] w-full rounded-sm border bg-canvas px-3.5 pr-10 text-base text-ink placeholder:text-slate-400 sm:text-sm ${
                                fieldErrors.fullName
                                  ? 'border-red-700'
                                  : isNameValid
                                  ? 'border-signal'
                                  : 'border-slate-300'
                              }`}
                            />
                            {isNameValid && (
                              <CheckCircle2
                                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-signal"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          {fieldErrors.fullName && (
                            <p
                              id={`${formIdPrefix}-name-error`}
                              className="mt-1 text-xs font-medium text-red-700"
                            >
                              {fieldErrors.fullName}
                            </p>
                          )}
                        </div>

                        {/* 3. Company (auto-suggested from business work email) */}
                        <div>
                          <label
                            htmlFor={`${formIdPrefix}-company`}
                            className="block text-xs font-semibold text-ink"
                          >
                            {f.companyLabel}
                          </label>
                          <div className="relative mt-1.5">
                            <input
                              id={`${formIdPrefix}-company`}
                              type="text"
                              required
                              autoComplete="organization"
                              placeholder={f.companyPlaceholder}
                              value={company}
                              onBlur={() => handleBlurField('company')}
                              onChange={(e) => {
                                setCompany(e.target.value);
                                setCompanyWasInferred(false);
                                if (fieldErrors.company) {
                                  setFieldErrors((prev) => ({ ...prev, company: undefined }));
                                }
                              }}
                              aria-invalid={Boolean(fieldErrors.company)}
                              aria-describedby={
                                fieldErrors.company ? `${formIdPrefix}-company-error` : undefined
                              }
                              className={`min-h-[50px] w-full rounded-sm border bg-canvas px-3.5 pr-10 text-base text-ink placeholder:text-slate-400 sm:text-sm ${
                                fieldErrors.company
                                  ? 'border-red-700'
                                  : isCompanyValid
                                  ? 'border-signal'
                                  : 'border-slate-300'
                              }`}
                            />
                            {isCompanyValid && (
                              <CheckCircle2
                                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-signal"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          {companyWasInferred && !fieldErrors.company && (
                            <p className="mt-1 text-xs font-medium text-signal">
                              {f.companyInferredHint}
                            </p>
                          )}
                          {fieldErrors.company && (
                            <p
                              id={`${formIdPrefix}-company-error`}
                              className="mt-1 text-xs font-medium text-red-700"
                            >
                              {fieldErrors.company}
                            </p>
                          )}
                        </div>

                        {/* 4. Progressive Optional Phone Disclosure (keeps Step 4 to 3 crisp fields by default) */}
                        {!showPhoneField ? (
                          <div>
                            <button
                              type="button"
                              onClick={() => setShowPhoneField(true)}
                              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-accent underline hover:text-accent-hover"
                            >
                              <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>{f.phoneToggleLabel.replace(/^\+\s*/, '')}</span>
                            </button>
                          </div>
                        ) : (
                          <div>
                            <label
                              htmlFor={`${formIdPrefix}-phone`}
                              className="block text-xs font-semibold text-ink"
                            >
                              {f.phoneLabel}
                            </label>
                            <input
                              id={`${formIdPrefix}-phone`}
                              type="tel"
                              inputMode="tel"
                              autoComplete="tel"
                              placeholder={f.phonePlaceholder}
                              value={phone}
                              onBlur={() => handleBlurField('phone')}
                              onChange={(e) => {
                                setPhone(e.target.value);
                                if (fieldErrors.phone) {
                                  setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                                }
                              }}
                              aria-invalid={Boolean(fieldErrors.phone)}
                              aria-describedby={
                                fieldErrors.phone
                                  ? `${formIdPrefix}-phone-error`
                                  : `${formIdPrefix}-phone-helper`
                              }
                              className={`mt-1.5 min-h-[50px] w-full rounded-sm border bg-canvas px-3.5 text-base text-ink placeholder:text-slate-400 sm:text-sm ${
                                fieldErrors.phone ? 'border-red-700' : 'border-slate-300'
                              }`}
                            />
                            {fieldErrors.phone ? (
                              <p
                                id={`${formIdPrefix}-phone-error`}
                                className="mt-1 text-xs font-medium text-red-700"
                              >
                                {fieldErrors.phone}
                              </p>
                            ) : (
                              <p id={`${formIdPrefix}-phone-helper`} className="mt-1 text-xs text-body">
                                {f.phoneHelper}
                              </p>
                            )}
                          </div>
                        )}

                        {/* Art. 6(1)(b) mandatory privacy notice acknowledgement */}
                        <div className="space-y-3 rounded-sm border border-slate-200 bg-surface/60 p-4">
                          <div>
                            <label className="flex items-start gap-3 text-xs leading-relaxed text-ink">
                              <input
                                id={`${formIdPrefix}-privacy`}
                                type="checkbox"
                                checked={privacyAccepted}
                                onChange={(e) => {
                                  setPrivacyAccepted(e.target.checked);
                                  if (fieldErrors.privacyAccepted) {
                                    setFieldErrors((prev) => ({
                                      ...prev,
                                      privacyAccepted: undefined,
                                    }));
                                  }
                                }}
                                aria-invalid={Boolean(fieldErrors.privacyAccepted)}
                                aria-describedby={
                                  fieldErrors.privacyAccepted
                                    ? `${formIdPrefix}-privacy-error`
                                    : undefined
                                }
                                className="mt-0.5 h-5 w-5 shrink-0 accent-accent"
                              />
                              <span>
                                {f.privacyTextBeforeLink}
                                <a
                                  href={activeJur.privacyPath}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-semibold text-accent underline hover:text-accent-hover"
                                >
                                  {f.privacyLinkText}
                                </a>
                                {f.privacyTextAfterLink}
                              </span>
                            </label>
                            {fieldErrors.privacyAccepted && (
                              <p
                                id={`${formIdPrefix}-privacy-error`}
                                className="mt-1.5 pl-8 text-xs font-medium text-red-700"
                              >
                                {fieldErrors.privacyAccepted}
                              </p>
                            )}
                          </div>

                          {/* Art. 6(1)(a) separate voluntary follow-up opt-in */}
                          <label className="flex items-start gap-3 border-t border-slate-200/80 pt-3 text-xs leading-relaxed text-body">
                            <input
                              type="checkbox"
                              checked={marketingOptIn}
                              onChange={(e) => setMarketingOptIn(e.target.checked)}
                              className="mt-0.5 h-5 w-5 shrink-0 accent-accent"
                            />
                            <span>{f.marketingOptInText}</span>
                          </label>
                        </div>

                        <div className="space-y-3 border-t border-slate-200 pt-5">
                          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <button
                              type="button"
                              onClick={() => setStep(3)}
                              disabled={submitting}
                              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-sm border border-slate-300 bg-canvas px-5 text-sm font-semibold text-ink hover:bg-surface"
                            >
                              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                              <span>{f.backButton}</span>
                            </button>

                            <button
                              type="submit"
                              disabled={submitting}
                              className="inline-flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-sm bg-accent px-6 text-sm font-bold text-white shadow-md transition-colors duration-150 hover:bg-accent-hover disabled:opacity-60 sm:flex-initial"
                            >
                              {submitting ? (
                                <>
                                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                  <span>{f.submittingButton}</span>
                                </>
                              ) : (
                                <>
                                  <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                                  <span>{f.submitButton}</span>
                                </>
                              )}
                            </button>
                          </div>

                          <p className="text-center text-xs font-medium text-body sm:text-right">
                            {f.submitMicrocopy}
                          </p>
                        </div>
                      </form>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
