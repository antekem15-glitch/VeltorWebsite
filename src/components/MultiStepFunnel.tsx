import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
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
import { type ContentBundle, type SectorId, type TierId } from '../i18n/shared';
import { getAttribution } from '../utils/attribution';
import { pushFunnelEvent } from '../utils/consentManager';
import type { EstimatorSelection } from './SystemEstimator';
import { saveLastSubmission, type LeadSubmissionResult } from '../utils/submissionStore';

interface MultiStepFunnelProps {
  jurisdiction: JurisdictionId;
  variantId: VariantId;
  offerId: string;
  t: ContentBundle;
  estimatorSelection: EstimatorSelection | null;
  preselectedSectorId?: SectorId | null;
  preselectedTierId?: TierId | null;
  onSubmissionComplete: (result: LeadSubmissionResult) => void;
}

interface FieldErrors {
  fullName?: string;
  company?: string;
  phone?: string;
  workEmail?: string;
  privacyAccepted?: string;
}

interface VerifyEmailApiPayload {
  ok?: boolean;
  valid?: boolean;
  error?: string | null;
  reason?:
    | 'invalid_syntax'
    | 'domain_typo'
    | 'disposable_domain'
    | 'no_mx_records'
    | 'mailbox_not_found'
    | 'dns_check_failed'
    | null;
  suggestedEmail?: string | null;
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
  'gnaol.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'gmial.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmail.con': 'gmail.com',
  'hotnail.com': 'hotmail.com',
  'hotmial.com': 'hotmail.com',
  'outlok.com': 'outlook.com',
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
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return `vl_${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`;
  }
  return `vl_${Date.now()}_fallback_key`;
}

interface SavedDraft {
  step?: 1 | 2 | 3 | 4;
  industryId?: string;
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
  preselectedSectorId = null,
  preselectedTierId = null,
  onSubmissionComplete,
}: MultiStepFunnelProps) {
  const formIdPrefix = useId();
  const f = t.funnel;
  const rr = t.riskReversal;
  const initialDraft = useRef<SavedDraft>(readDraft()).current;
  const firstFieldFocused = useRef(false);
  const completedFieldsRef = useRef<Set<string>>(new Set());
  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const prevStepRef = useRef<1 | 2 | 3 | 4 | null>(null);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(() =>
    initialDraft.step && initialDraft.step >= 1 && initialDraft.step <= 4 ? initialDraft.step : 1
  );

  const [industryId, setIndustryId] = useState<string>(
    estimatorSelection?.sectorId || initialDraft.industryId || ''
  );
  const [ticketSize, setTicketSize] = useState<string>(f.ticketOptions[1]);
  const [timeline, setTimeline] = useState<string>(f.timelineOptions[0]);
  const [budgetFit, setBudgetFit] = useState<string>(f.budgetOptions[1].label);
  const [maintenanceOption, setMaintenanceOption] = useState<string>(f.maintenanceOptions[0]);

  const [workEmail, setWorkEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [companyWasInferred, setCompanyWasInferred] = useState(false);
  const [domainUrl, setDomainUrl] = useState('');
  const [phone, setPhone] = useState('');
  const [showPhoneField, setShowPhoneField] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Partial<Record<keyof FieldErrors, boolean>>>({});
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => createIdempotencyKey());
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [emailCheckStatus, setEmailCheckStatus] = useState<'idle' | 'checking' | 'valid' | 'invalid'>('idle');
  const [emailCheckError, setEmailCheckError] = useState<string | null>(null);
  const emailCheckAbortRef = useRef<AbortController | null>(null);
  const emailCheckTargetRef = useRef<string>('');

  const emailTypo = detectEmailTypo(workEmail);

  useEffect(() => {
    return () => {
      emailCheckAbortRef.current?.abort();
    };
  }, []);

  // Persist non-PII funnel progress only after the visitor actually starts filling the funnel
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (step === 1 && !industryId) {
        window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
        return;
      }
      const draft: SavedDraft = {
        step,
        industryId,
      };
      window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage error
    }
  }, [step, industryId]);

  useEffect(() => {
    const incomingSector = preselectedSectorId || estimatorSelection?.sectorId;
    if (incomingSector) {
      setIndustryId(incomingSector);
      setStep((prev) => (prev === 1 ? 2 : prev));
    }
  }, [preselectedSectorId, estimatorSelection]);

  useEffect(() => {
    setTicketSize(f.ticketOptions[1]);
    setTimeline(f.timelineOptions[0]);
    const targetTierId = preselectedTierId || estimatorSelection?.recommendedTierId;
    const matchedBudget = targetTierId
      ? f.budgetOptions.find((opt) => opt.id === targetTierId)
      : undefined;
    setBudgetFit(matchedBudget?.label || f.budgetOptions[1].label);
    setMaintenanceOption(f.maintenanceOptions[0]);
  }, [
    jurisdiction,
    preselectedTierId,
    estimatorSelection,
    f.ticketOptions,
    f.timelineOptions,
    f.budgetOptions,
    f.maintenanceOptions,
  ]);

  // Keep keyboard/screen-reader users oriented when the visible step changes.
  useEffect(() => {
    if (prevStepRef.current === null) {
      prevStepRef.current = step;
      return;
    }
    if (prevStepRef.current !== step) {
      prevStepRef.current = step;
      stepHeadingRef.current?.focus();
    }
  }, [step]);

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
    pushFunnelEvent('funnel_step_complete', {
      step_number: 1,
      step_name: 'sector',
      offer_id: offerId,
      variant_id: variantId,
      jurisdiction,
      sector: id,
    });
    setStep(2);
  };

  const handleNextFromStep2 = () => {
    pushFunnelEvent('funnel_step_complete', {
      step_number: 2,
      step_name: 'deal_scope',
      offer_id: offerId,
      variant_id: variantId,
      jurisdiction,
      ticket_size: ticketSize,
      timeline,
    });
    setStep(3);
  };

  const handleNextFromStep3 = () => {
    pushFunnelEvent('funnel_step_complete', {
      step_number: 3,
      step_name: 'budget_fit',
      offer_id: offerId,
      variant_id: variantId,
      jurisdiction,
      budget_fit: budgetFit,
      maintenance_option: maintenanceOption,
    });
    setStep(4);
  };

  const validateSingleField = (field: keyof FieldErrors): string | undefined => {
    if (field === 'workEmail') {
      const normalized = workEmail.trim();
      const valid =
        normalized.length >= 5 &&
        normalized.length <= 160 &&
        !normalized.includes('..') &&
        /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(
          normalized
        );
      if (!valid) return f.fieldErrorMessages.workEmail;
      if (emailCheckStatus === 'invalid' && emailCheckError) return emailCheckError;
      return undefined;
    }
    if (field === 'fullName') {
      const len = fullName.trim().length;
      return len >= 2 && len <= 120 ? undefined : f.fieldErrorMessages.fullName;
    }
    if (field === 'company') {
      const len = company.trim().length;
      return len >= 2 && len <= 140 ? undefined : f.fieldErrorMessages.company;
    }
    if (field === 'phone') {
      const trimmed = phone.trim();
      if (trimmed.length === 0) return undefined;
      return /^[0-9+\s().-]{7,40}$/.test(trimmed) && trimmed.replace(/[^0-9]/g, '').length >= 7
        ? undefined
        : f.fieldErrorMessages.phone;
    }
    if (field === 'privacyAccepted') {
      return privacyAccepted ? undefined : f.fieldErrorMessages.privacyAccepted;
    }
    return undefined;
  };

  const verifyEmailRemote = async (rawEmail: string) => {
    const trimmed = rawEmail.trim().toLowerCase();
    if (!trimmed) return;
    emailCheckAbortRef.current?.abort();
    const controller = new AbortController();
    emailCheckAbortRef.current = controller;
    emailCheckTargetRef.current = trimmed;
    setEmailCheckStatus('checking');
    setEmailCheckError(null);

    try {
      const res = await fetch('/api/verify-email', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
        signal: controller.signal,
      });
      if (emailCheckTargetRef.current !== trimmed) return;

      let data: VerifyEmailApiPayload | null = null;
      try {
        data = (await res.json()) as VerifyEmailApiPayload;
      } catch {
        data = null;
      }
      if (emailCheckTargetRef.current !== trimmed) return;

      // A rejected domain is a definitive answer (HTTP 400 + valid:false). Never
      // treat a non-2xx response as valid just because res.ok is false.
      if (data?.valid === false || res.status === 400) {
        const msg =
          data?.reason === 'domain_typo' && data.suggestedEmail
            ? f.emailTypoSuggestion(data.suggestedEmail)
            : data?.reason === 'disposable_domain'
            ? f.fieldErrorMessages.workEmailDisposable
            : data?.reason === 'no_mx_records'
            ? f.fieldErrorMessages.workEmailDomainInvalid
            : data?.reason === 'mailbox_not_found'
            ? f.fieldErrorMessages.workEmailNotFound
            : f.fieldErrorMessages.workEmail;
        setEmailCheckStatus('invalid');
        setEmailCheckError(msg);
        setFieldErrors((prev) => ({ ...prev, workEmail: msg }));
        return;
      }

      // Rate limit or server outage: do not block the lead here. /api/lead-capture
      // repeats the authoritative MX check before anything is persisted or sent.
      setEmailCheckStatus('valid');
      setEmailCheckError(null);
    } catch {
      if (controller.signal.aborted || emailCheckTargetRef.current !== trimmed) return;
      setEmailCheckStatus('valid');
    }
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

    if (field === 'workEmail' && !err) {
      void verifyEmailRemote(workEmail);
    }

    if (err) {
      pushFunnelEvent('form_validation_error', {
        offer_id: offerId,
        variant_id: variantId,
        jurisdiction,
        step_number: 4,
        field,
        error_count: 1,
        source: 'blur',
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

    const errorKeys = Object.keys(errors);

    pushFunnelEvent('funnel_submit_attempt', {
      offer_id: offerId,
      variant_id: variantId,
      jurisdiction,
      error_count: errorKeys.length,
    });

    if (errorKeys.length > 0) {
      pushFunnelEvent('form_validation_error', {
        offer_id: offerId,
        variant_id: variantId,
        jurisdiction,
        step_number: 4,
        field: errorKeys[0],
        failed_fields: errorKeys.join(','),
        error_count: errorKeys.length,
        source: 'submit',
      });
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
          const serverErrorKeys = Object.keys(data.fieldErrors);
          if (serverErrorKeys.length > 0) {
            pushFunnelEvent('form_validation_error', {
              offer_id: offerId,
              variant_id: variantId,
              jurisdiction,
              step_number: 4,
              field: serverErrorKeys[0],
              failed_fields: serverErrorKeys.join(','),
              error_count: serverErrorKeys.length,
              source: 'server',
            });
          }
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

      pushFunnelEvent('funnel_step_complete', {
        step_number: 4,
        step_name: 'contact_submit',
        offer_id: offerId,
        variant_id: variantId,
        jurisdiction,
        has_phone: Boolean(phone.trim()),
        marketing_opt_in: marketingOptIn,
      });

      pushFunnelEvent('generate_lead', {
        offer_id: offerId,
        variant_id: variantId,
        jurisdiction,
        routing_queue: data.routingQueue || 'VELTOR_STANDARD_DISCOVERY',
        currency: jurisdiction === 'us' ? 'USD' : 'EUR',
        sector: industryId || 'other',
        has_estimator: Boolean(estimatorSelection),
      });

      const submissionResult: LeadSubmissionResult = {
        referenceId: data.referenceId || 'VL-CONFIRMED',
        routingQueue: data.routingQueue || 'VELTOR_STANDARD_DISCOVERY',
        responseSla: data.responseSla || t.thankYou.slaLabels.standard,
        fullName: data.fullName || fullName.trim(),
        channel: attribution.channel,
        jurisdiction,
      };

      saveLastSubmission(submissionResult);
      setIdempotencyKey(createIdempotencyKey());
      onSubmissionComplete(submissionResult);
    } catch {
      setSubmitError(f.fallbackError);
    } finally {
      setSubmitting(false);
    }
  };

  const isEmailValid = Boolean(touchedFields.workEmail && !fieldErrors.workEmail && workEmail.trim() && !validateSingleField('workEmail'));
  const isNameValid = Boolean(touchedFields.fullName && !fieldErrors.fullName && fullName.trim().length >= 2);
  const isCompanyValid = Boolean(touchedFields.company && !fieldErrors.company && company.trim().length >= 2);

  return (
    <section id="funnel" className="bg-ivory pt-10 pb-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-4 lg:hidden">
          <h2 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">{f.heading}</h2>
          <p className="font-editorial mt-1.5 text-sm leading-snug text-body">{f.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="order-2 lg:order-1 lg:col-span-5">
            <div className="hidden lg:block">
              <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-ink sm:text-4xl">
                {f.heading}
              </h2>
              <p className="font-editorial mt-3.5 max-w-[56ch] text-lg leading-relaxed text-body">
                {f.subtitle}
              </p>
            </div>

            <div className="border-t-2 border-basalt pt-6 lg:mt-8">
              <h3 className="text-sm font-extrabold tracking-tight text-ink">{rr.heading}</h3>
              <ol className="mt-5 space-y-5">
                {rr.steps.map((item) => (
                  <li key={item.stepNumber} className="flex items-start gap-3.5">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center bg-basalt font-mono-num text-xs font-bold text-brass">
                      {item.stepNumber}
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-ink">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-body">{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-8 border border-stone-rule bg-ivory-paper p-5">
              <ul className="space-y-2.5 text-xs font-bold text-ink">
                {rr.guarantees.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div id="funnel-card" className="@container/funnel order-1 lg:order-2 lg:col-span-7">
            <div className="border-2 border-basalt bg-ivory-paper">
              <div className="h-1 w-full bg-brass" aria-hidden="true" />

              <div className="p-4 sm:p-8">
                <div className="mb-4 sm:mb-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-ink">{f.stepLabel(step, 4)}</span>
                    <span className="inline-flex items-center gap-1.5 border border-stone-rule bg-ivory px-2.5 py-1 font-mono-num text-[11px] font-semibold text-body">
                      <Clock className="h-3.5 w-3.5 text-brass-ink" aria-hidden="true" />
                      <span>{f.estimatedTimeLabel}</span>
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {f.stepTitles.map((label, idx) => {
                      const stepNum = (idx + 1) as 1 | 2 | 3 | 4;
                      const isDone = stepNum < step;
                      const isCurrent = stepNum === step;
                      return (
                        <button
                          key={label}
                          type="button"
                          disabled={!isDone && !isCurrent}
                          aria-current={isCurrent ? 'step' : undefined}
                          onClick={() => isDone && setStep(stepNum)}
                          className={`flex min-h-[44px] items-center justify-center gap-1 border px-2 py-2 font-mono-num text-[11px] font-semibold transition-colors ${
                            isCurrent
                              ? 'border-basalt bg-basalt text-brass'
                              : isDone
                              ? 'border-signal/40 bg-signal-soft text-signal hover:border-signal'
                              : 'border-stone-rule bg-ivory text-muted'
                          }`}
                        >
                          {isDone && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
                          <span className="min-w-0 break-words text-center">{label}</span>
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
                    className="mt-3 h-1.5 w-full overflow-hidden bg-stone"
                  >
                    <div
                      className="h-full bg-basalt transition-[width] duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                <>
                    {step === 1 && (
                      <div>
                        <h3
                          ref={stepHeadingRef}
                          id="funnel-step-heading"
                          tabIndex={-1}
                          className="text-base font-extrabold tracking-tight text-ink sm:text-lg"
                        >
                          {f.step1Title}
                        </h3>
                        <div className="mt-3.5 grid grid-cols-1 gap-2 sm:mt-5 sm:gap-3 @md/funnel:grid-cols-2">
                          {f.step1Options.map((option) => {
                            const active = industryId === option.id;
                            return (
                              <button
                                key={option.id}
                                type="button"
                                onClick={() => handleSelectStep1(option.id)}
                                aria-pressed={active}
                                className={`flex min-h-[60px] items-center justify-between gap-3 border px-3.5 py-2.5 text-left transition-colors duration-150 sm:min-h-[78px] sm:p-4 ${
                                  active
                                    ? 'border-basalt bg-basalt text-ivory'
                                    : 'border-stone-rule bg-ivory text-ink hover:border-basalt hover:bg-ivory-paper'
                                }`}
                              >
                                <div>
                                  <span className="block text-sm font-extrabold">{option.label}</span>
                                  <span
                                    className={`mt-1 block text-xs ${
                                      active ? 'text-chalk-muted' : 'text-body'
                                    }`}
                                  >
                                    {option.hint}
                                  </span>
                                </div>
                                <ArrowRight
                                  className={`h-4 w-4 shrink-0 ${
                                    active ? 'text-brass' : 'text-brass-ink'
                                  }`}
                                  aria-hidden="true"
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="space-y-6">
                        {(estimatorSelection || preselectedSectorId) && (
                          <div className="flex items-start gap-2 border border-signal/35 bg-signal-soft p-3 text-xs text-ink">
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-signal"
                              aria-hidden="true"
                            />
                            <div>
                              <span className="font-bold">{f.estimatorSummaryLabel}: </span>
                              <span>
                                {estimatorSelection
                                  ? `${estimatorSelection.sectorLabel} · ${estimatorSelection.volumeLabel} · ${estimatorSelection.recommendedTierLabel}`
                                  : `${selectedIndustryLabel} · ${budgetFit}`}
                              </span>
                            </div>
                          </div>
                        )}

                        <h3
                          ref={stepHeadingRef}
                          id="funnel-step-heading"
                          tabIndex={-1}
                          className="text-lg font-extrabold tracking-tight text-ink"
                        >
                          {f.step2Title}
                        </h3>

                        <fieldset>
                          <legend className="text-sm font-bold text-ink">{f.ticketLabel}</legend>
                          <div className="mt-3 grid grid-cols-1 gap-2.5 @sm/funnel:grid-cols-3">
                            {f.ticketOptions.map((opt) => {
                              const active = ticketSize === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setTicketSize(opt)}
                                  aria-pressed={active}
                                  className={`min-h-[52px] border px-4 py-3 text-sm font-bold tabular-nums transition-colors duration-150 ${
                                    active
                                      ? 'border-basalt bg-basalt text-brass'
                                      : 'border-stone-rule bg-ivory text-ink hover:border-basalt'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>

                        <fieldset>
                          <legend className="text-sm font-bold text-ink">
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
                                  className={`min-h-[52px] border px-4 py-3 text-sm font-bold transition-colors duration-150 ${
                                    active
                                      ? 'border-basalt bg-basalt text-ivory'
                                      : 'border-stone-rule bg-ivory text-ink hover:border-basalt'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>

                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-rule pt-5">
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="inline-flex min-h-[52px] items-center gap-2 border border-stone-rule bg-ivory px-5 text-sm font-bold text-ink hover:border-basalt"
                          >
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            <span>{f.backButton}</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleNextFromStep2}
                            className="inline-flex min-h-[52px] items-center gap-2 bg-basalt px-6 text-sm font-extrabold text-ivory transition-colors duration-150 hover:bg-basalt-raised"
                          >
                            <span>{f.nextButton}</span>
                            <ArrowRight className="h-4 w-4 text-brass" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}

                    {step === 3 && (
                      <div className="space-y-5">
                        <div>
                          <h3
                            ref={stepHeadingRef}
                            id="funnel-step-heading"
                            tabIndex={-1}
                            className="text-lg font-extrabold tracking-tight text-ink"
                          >
                            {f.step3Title}
                          </h3>
                          <p className="mt-1.5 max-w-[64ch] text-sm leading-relaxed text-body">
                            {f.step3Intro}
                          </p>
                        </div>

                        <fieldset>
                          <legend className="text-sm font-bold text-ink">{f.budgetLabel}</legend>
                          <div className="mt-2.5 grid grid-cols-1 gap-2.5 @md/funnel:grid-cols-2">
                            {f.budgetOptions.map((opt) => {
                              const active = budgetFit === opt.label;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => setBudgetFit(opt.label)}
                                  aria-pressed={active}
                                  className={`flex min-h-[76px] w-full items-start justify-between gap-2.5 border p-3.5 text-left transition-colors duration-150 ${
                                    active
                                      ? 'border-basalt bg-basalt text-ivory'
                                      : 'border-stone-rule bg-ivory text-ink hover:border-basalt'
                                  }`}
                                >
                                  <div>
                                    <span className="block text-sm font-extrabold tabular-nums">
                                      {opt.label}
                                    </span>
                                    <span
                                      className={`mt-1 block text-xs leading-snug ${
                                        active ? 'text-chalk-muted' : 'text-body'
                                      }`}
                                    >
                                      {opt.scopeHint}
                                    </span>
                                  </div>
                                  {active && (
                                    <Check
                                      className="mt-0.5 h-4 w-4 shrink-0 text-brass"
                                      aria-hidden="true"
                                    />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>

                        <fieldset>
                          <legend className="text-sm font-bold text-ink">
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
                                  className={`flex min-h-[48px] items-center justify-between gap-2 border px-3.5 py-2.5 text-left text-xs font-bold transition-colors duration-150 ${
                                    active
                                      ? 'border-basalt bg-basalt text-ivory'
                                      : 'border-stone-rule bg-ivory text-ink hover:border-basalt'
                                  }`}
                                >
                                  <span>{opt}</span>
                                  {active && (
                                    <Check className="h-3.5 w-3.5 shrink-0 text-brass" aria-hidden="true" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>

                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-rule pt-5">
                          <button
                            type="button"
                            onClick={() => setStep(2)}
                            className="inline-flex min-h-[52px] items-center gap-2 border border-stone-rule bg-ivory px-5 text-sm font-bold text-ink hover:border-basalt"
                          >
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            <span>{f.backButton}</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleNextFromStep3}
                            className="inline-flex min-h-[52px] items-center gap-2 bg-basalt px-6 text-sm font-extrabold text-ivory transition-colors duration-150 hover:bg-basalt-raised"
                          >
                            <span>{f.nextButton}</span>
                            <ArrowRight className="h-4 w-4 text-brass" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}

                    {step === 4 && (
                      <form onSubmit={handleSubmit} noValidate className="relative space-y-4">
                        <h3
                          ref={stepHeadingRef}
                          id="funnel-step-heading"
                          tabIndex={-1}
                          className="text-lg font-extrabold tracking-tight text-ink"
                        >
                          {f.step4Title}
                        </h3>

                        {estimatorSelection && (
                          <div className="flex items-start gap-2 border border-signal/35 bg-signal-soft p-3 text-xs text-ink">
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-signal"
                              aria-hidden="true"
                            />
                            <div>
                              <span className="font-bold">{f.estimatorSummaryLabel}: </span>
                              <span>
                                {estimatorSelection.sectorLabel} · {estimatorSelection.volumeLabel} ·{' '}
                                {estimatorSelection.recommendedTierLabel}
                              </span>
                            </div>
                          </div>
                        )}

                        <div
                          className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                          inert
                        >
                          <label htmlFor={`${formIdPrefix}-website-url`}>Website</label>
                          <input
                            id={`${formIdPrefix}-website-url`}
                            type="text"
                            name="website_url"
                            tabIndex={-1}
                            autoComplete="new-password"
                            value={honeypot}
                            onChange={(e) => setHoneypot(e.target.value)}
                          />
                        </div>

                        {(Object.keys(fieldErrors).length > 0 || submitError) && (
                          <div
                            role="alert"
                            className="flex items-start gap-2.5 border border-loss bg-loss-soft p-4 text-sm font-medium text-loss"
                          >
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{submitError || f.validationSummary}</span>
                          </div>
                        )}

                        <div>
                          <label
                            htmlFor={`${formIdPrefix}-email`}
                            className="block text-xs font-bold text-ink"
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
                              autoCapitalize="none"
                              autoCorrect="off"
                              spellCheck={false}
                              enterKeyHint="next"
                              placeholder={f.emailPlaceholder}
                              value={workEmail}
                              onFocus={() => trackFirstFieldFocus('workEmail')}
                              onBlur={() => handleBlurField('workEmail')}
                              onChange={(e) => {
                                emailCheckAbortRef.current?.abort();
                                emailCheckTargetRef.current = '';
                                setEmailCheckStatus('idle');
                                setEmailCheckError(null);
                                setWorkEmail(e.target.value);
                                if (fieldErrors.workEmail) {
                                  setFieldErrors((prev) => ({ ...prev, workEmail: undefined }));
                                }
                              }}
                              aria-invalid={Boolean(fieldErrors.workEmail)}
                              aria-describedby={
                                fieldErrors.workEmail ? `${formIdPrefix}-email-error` : undefined
                              }
                              className={`min-h-[50px] w-full border bg-white px-3.5 pr-10 text-base text-ink placeholder:text-muted sm:text-sm ${
                                fieldErrors.workEmail
                                  ? 'border-loss'
                                  : isEmailValid && emailCheckStatus !== 'checking'
                                  ? 'border-signal'
                                  : 'border-muted'
                              }`}
                            />
                            {emailCheckStatus === 'checking' ? (
                              <Loader2
                                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 animate-spin text-muted"
                                aria-hidden="true"
                              />
                            ) : (
                              isEmailValid && (
                                <CheckCircle2
                                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-signal"
                                  aria-hidden="true"
                                />
                              )
                            )}
                          </div>
                          {emailTypo && (
                            <p className="mt-1.5 text-xs text-body">
                              <button
                                type="button"
                                onClick={() => {
                                  setWorkEmail(emailTypo);
                                  setEmailCheckStatus('idle');
                                  setEmailCheckError(null);
                                  setFieldErrors((prev) => ({ ...prev, workEmail: undefined }));
                                  void verifyEmailRemote(emailTypo);
                                }}
                                className="font-bold text-brass-ink underline hover:text-ink"
                              >
                                {f.emailTypoSuggestion(emailTypo)}
                              </button>
                            </p>
                          )}
                          {fieldErrors.workEmail && (
                            <p
                              id={`${formIdPrefix}-email-error`}
                              className="mt-1 text-xs font-semibold text-loss"
                            >
                              {fieldErrors.workEmail}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor={`${formIdPrefix}-name`}
                            className="block text-xs font-bold text-ink"
                          >
                            {f.nameLabel}
                          </label>
                          <div className="relative mt-1.5">
                            <input
                              id={`${formIdPrefix}-name`}
                              type="text"
                              required
                              autoComplete="name"
                              autoCapitalize="words"
                              enterKeyHint="next"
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
                              className={`min-h-[50px] w-full border bg-white px-3.5 pr-10 text-base text-ink placeholder:text-muted sm:text-sm ${
                                fieldErrors.fullName
                                  ? 'border-loss'
                                  : isNameValid
                                  ? 'border-signal'
                                  : 'border-muted'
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
                              className="mt-1 text-xs font-semibold text-loss"
                            >
                              {fieldErrors.fullName}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor={`${formIdPrefix}-company`}
                            className="block text-xs font-bold text-ink"
                          >
                            {f.companyLabel}
                          </label>
                          <div className="relative mt-1.5">
                            <input
                              id={`${formIdPrefix}-company`}
                              type="text"
                              required
                              autoComplete="organization"
                              autoCapitalize="words"
                              enterKeyHint="next"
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
                              className={`min-h-[50px] w-full border bg-white px-3.5 pr-10 text-base text-ink placeholder:text-muted sm:text-sm ${
                                fieldErrors.company
                                  ? 'border-loss'
                                  : isCompanyValid
                                  ? 'border-signal'
                                  : 'border-muted'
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
                            <p className="mt-1 text-xs font-semibold text-signal">
                              {f.companyInferredHint}
                            </p>
                          )}
                          {fieldErrors.company && (
                            <p
                              id={`${formIdPrefix}-company-error`}
                              className="mt-1 text-xs font-semibold text-loss"
                            >
                              {fieldErrors.company}
                            </p>
                          )}
                        </div>

                        {!showPhoneField ? (
                          <div>
                            <button
                              type="button"
                              onClick={() => setShowPhoneField(true)}
                              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-brass-ink underline hover:text-ink"
                            >
                              <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>{f.phoneToggleLabel.replace(/^\+\s*/, '')}</span>
                            </button>
                          </div>
                        ) : (
                          <div>
                            <label
                              htmlFor={`${formIdPrefix}-phone`}
                              className="block text-xs font-bold text-ink"
                            >
                              {f.phoneLabel}
                            </label>
                            <input
                              id={`${formIdPrefix}-phone`}
                              type="tel"
                              inputMode="tel"
                              autoComplete="tel"
                              enterKeyHint="done"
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
                              className={`mt-1.5 min-h-[50px] w-full border bg-white px-3.5 text-base text-ink placeholder:text-muted sm:text-sm ${
                                fieldErrors.phone ? 'border-loss' : 'border-muted'
                              }`}
                            />
                            {fieldErrors.phone ? (
                              <p
                                id={`${formIdPrefix}-phone-error`}
                                className="mt-1 text-xs font-semibold text-loss"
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

                        <div className="space-y-3 border border-stone-rule bg-ivory p-4">
                          <div>
                            <div className="flex items-start gap-3 text-xs leading-relaxed text-ink">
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
                                  `${formIdPrefix}-privacy-text` +
                                  (fieldErrors.privacyAccepted
                                    ? ` ${formIdPrefix}-privacy-error`
                                    : '')
                                }
                                className="mt-0.5 h-5 w-5 shrink-0 accent-basalt"
                              />
                              <span id={`${formIdPrefix}-privacy-text`}>
                                <label htmlFor={`${formIdPrefix}-privacy`}>
                                  {f.privacyTextBeforeLink}
                                </label>
                                <a
                                  href={`/privacy/${jurisdiction}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-bold text-brass-ink underline hover:text-ink"
                                >
                                  {f.privacyLinkText}
                                </a>
                                {f.privacyTextAfterLink}
                              </span>
                            </div>
                            {fieldErrors.privacyAccepted && (
                              <p
                                id={`${formIdPrefix}-privacy-error`}
                                className="mt-1.5 pl-8 text-xs font-semibold text-loss"
                              >
                                {fieldErrors.privacyAccepted}
                              </p>
                            )}
                          </div>

                          <label className="flex items-start gap-3 border-t border-stone-rule pt-3 text-xs leading-relaxed text-body">
                            <input
                              type="checkbox"
                              checked={marketingOptIn}
                              onChange={(e) => setMarketingOptIn(e.target.checked)}
                              className="mt-0.5 h-5 w-5 shrink-0 accent-basalt"
                            />
                            <span>{f.marketingOptInText}</span>
                          </label>
                        </div>

                        <div className="space-y-3 border-t border-stone-rule pt-5">
                          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <button
                              type="button"
                              onClick={() => setStep(3)}
                              disabled={submitting}
                              className="inline-flex min-h-[52px] items-center justify-center gap-2 border border-stone-rule bg-ivory px-5 text-sm font-bold text-ink hover:border-basalt"
                            >
                              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                              <span>{f.backButton}</span>
                            </button>

                            <button
                              type="submit"
                              disabled={submitting}
                              className="inline-flex min-h-[54px] flex-1 items-center justify-center gap-2 bg-brass px-6 text-sm font-extrabold text-basalt transition-colors duration-150 hover:bg-brass-hover disabled:opacity-60 sm:flex-initial"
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

                          <p className="text-center font-mono-num text-[11px] font-medium text-muted sm:text-right">
                            {f.submitMicrocopy}
                          </p>
                        </div>
                      </form>
                    )}
                </>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
