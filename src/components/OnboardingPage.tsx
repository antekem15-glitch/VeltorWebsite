import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Mail,
  Send,
  ShieldCheck,
} from 'lucide-react';
import SkipLink from './SkipLink';
import { OPERATOR } from '../i18n/shared';
import {
  FIELD_IDS,
  ONBOARDING_STEPS,
  ONBOARDING_STEP_COUNT,
  createEmptyForm,
  prefersReducedMotion,
  validateAllOnboarding,
  validateOnboardingStep,
  type FieldErrors,
  type OnboardingForm,
  type OnboardingSuccessResult,
  type UploadedFile,
} from '../onboarding/types';
import {
  OnboardingSubmitError,
  clearDraft,
  clearLastResult,
  generateIdempotencyKey,
  readDraft,
  readLastResult,
  saveDraft,
  saveLastResult,
  submitOnboarding,
} from '../onboarding/api';
import { useOnboardingUploads } from '../onboarding/useUploads';
import { OnboardingTopBar } from '../onboarding/Chrome';
import {
  AddressStep,
  ChannelsStep,
  ContactStep,
  ContentStep,
  ProjectStep,
} from '../onboarding/Steps';
import { UploadsStep } from '../onboarding/UploadsStep';
import { SummaryStep } from '../onboarding/SummaryStep';
import SuccessView from '../onboarding/SuccessView';

const STEP_FIELD_ORDER: Record<number, readonly string[]> = {
  1: ['fullName', 'role', 'email', 'phone', 'company', 'legalForm'],
  2: ['country', 'street', 'postalCode', 'city', 'taxId', 'billingEmail'],
  3: ['existingWebsite', 'desiredDomain'],
  5: ['websitePhone', 'whatsapp', 'inquiryEmail'],
  6: ['uploads'],
  7: ['rightsConfirmed', 'privacyAccepted'],
};

const FIELD_TO_STEP: Record<string, number> = {
  fullName: 1,
  role: 1,
  email: 1,
  phone: 1,
  company: 1,
  legalForm: 1,
  country: 2,
  street: 2,
  postalCode: 2,
  city: 2,
  taxId: 2,
  taxIdNone: 2,
  billingEmail: 2,
  existingWebsite: 3,
  desiredDomain: 3,
  domainStatus: 3,
  launchWindow: 3,
  services: 4,
  about: 4,
  openingHours: 4,
  styleNotes: 4,
  channels: 5,
  websitePhone: 5,
  whatsapp: 5,
  inquiryEmail: 5,
  socialLinks: 5,
  uploads: 6,
  noPhotos: 6,
  rightsConfirmed: 7,
  privacyAccepted: 7,
};

const UPLOAD_BUSY_MESSAGE =
  'Bitte warten Sie, bis alle Datei-Uploads abgeschlossen sind. Das dauert meist nur wenige Sekunden.';

function scrollPageToTop() {
  if (typeof window === 'undefined') return;
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

function revokePreviews(uploads: UploadedFile[]) {
  for (const upload of uploads) {
    if (upload.previewUrl) URL.revokeObjectURL(upload.previewUrl);
  }
}

export default function OnboardingPage() {
  const [initialDraft] = useState(() => readDraft());
  const [form, setForm] = useState<OnboardingForm>(() => initialDraft?.form ?? createEmptyForm());
  const [step, setStep] = useState<number>(() => initialDraft?.step ?? 1);
  const [visitedMax, setVisitedMax] = useState<number>(() =>
    Math.max(initialDraft?.visitedMax ?? initialDraft?.step ?? 1, initialDraft?.step ?? 1)
  );
  const [errorsByStep, setErrorsByStep] = useState<Record<number, FieldErrors>>({});
  const [submitError, setSubmitError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [success, setSuccess] = useState<OnboardingSuccessResult | null>(() => readLastResult());
  const [showRestoreNotice, setShowRestoreNotice] = useState<boolean>(() =>
    Boolean(initialDraft) && !readLastResult()
  );
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [hasEdited, setHasEdited] = useState<boolean>(() => Boolean(initialDraft));
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [autosaveFailed, setAutosaveFailed] = useState<boolean>(false);
  const [honeypot, setHoneypot] = useState<string>('');

  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const previousStepRef = useRef<number>(step);
  const uploadsRef = useRef<UploadedFile[]>(form.uploads);
  uploadsRef.current = form.uploads;
  const idempotencyKeyRef = useRef<string | null>(null);
  const submitAttemptedRef = useRef<boolean>(false);
  const submitInFlightRef = useRef<boolean>(false);

  const markFormChanged = () => {
    setHasEdited(true);
    if (submitAttemptedRef.current) {
      submitAttemptedRef.current = false;
      idempotencyKeyRef.current = null;
    }
  };

  const handleUploadAdded = (upload: UploadedFile) => {
    markFormChanged();
    setForm((prev) => ({
      ...prev,
      uploads: [...prev.uploads, upload],
      noPhotos: upload.kind === 'photo' ? false : prev.noPhotos,
    }));
  };

  const handleUploadRemoved = (id: string) => {
    markFormChanged();
    setForm((prev) => ({ ...prev, uploads: prev.uploads.filter((item) => item.id !== id) }));
  };

  const uploads = useOnboardingUploads({
    uploads: form.uploads,
    onAdd: handleUploadAdded,
    onRemove: handleUploadRemoved,
  });

  const setStepErrors = (targetStep: number, errors: FieldErrors) => {
    setErrorsByStep((prev) => {
      const next = { ...prev };
      if (Object.keys(errors).length === 0) delete next[targetStep];
      else next[targetStep] = errors;
      return next;
    });
  };

  const clearFieldError = (targetStep: number, key: string) => {
    setErrorsByStep((prev) => {
      const current = prev[targetStep];
      if (!current || !(key in current)) return prev;
      const nextCurrent = { ...current };
      delete nextCurrent[key];
      const next = { ...prev };
      if (Object.keys(nextCurrent).length === 0) delete next[targetStep];
      else next[targetStep] = nextCurrent;
      return next;
    });
  };

  const updateField = <K extends keyof OnboardingForm>(key: K, value: OnboardingForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    markFormChanged();
    setSubmitError('');
    clearFieldError(step, String(key));
  };

  const toggleChannel = (channel: OnboardingForm['channels'][number]) => {
    markFormChanged();
    setSubmitError('');
    setForm((prev) => ({
      ...prev,
      channels: prev.channels.includes(channel)
        ? prev.channels.filter((item) => item !== channel)
        : [...prev.channels, channel],
    }));
  };

  const focusFirstError = (targetStep: number, errors: FieldErrors) => {
    const order = STEP_FIELD_ORDER[targetStep] ?? [];
    const key = order.find((field) => Boolean(errors[field]));
    const elementId = key ? FIELD_IDS[key] : undefined;
    window.setTimeout(() => {
      if (elementId) {
        const target = document.getElementById(elementId);
        if (target) {
          target.focus({ preventScroll: true });
          target.scrollIntoView({
            block: 'center',
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          });
          return;
        }
      }
      stepHeadingRef.current?.focus({ preventScroll: true });
    }, 80);
  };

  const goToStep = (target: number) => {
    if (submitting || target < 1 || target > ONBOARDING_STEP_COUNT || target === step) return;
    if (target > visitedMax) return;
    if (target > step) {
      if (step === 6 && uploads.busy) {
        setStepErrors(6, { uploads: UPLOAD_BUSY_MESSAGE });
        return;
      }
      const errors = validateOnboardingStep(step, form);
      if (Object.keys(errors).length > 0) {
        setStepErrors(step, errors);
        focusFirstError(step, errors);
        return;
      }
    }
    setSubmitError('');
    setStep(target);
    setVisitedMax((prev) => Math.max(prev, target));
    scrollPageToTop();
  };

  const goNext = () => {
    if (submitting) return;
    if (step === 6 && uploads.busy) {
      setStepErrors(6, { uploads: UPLOAD_BUSY_MESSAGE });
      focusFirstError(6, { uploads: UPLOAD_BUSY_MESSAGE });
      return;
    }
    const errors = validateOnboardingStep(step, form);
    if (Object.keys(errors).length > 0) {
      setStepErrors(step, errors);
      focusFirstError(step, errors);
      return;
    }
    setStepErrors(step, {});
    setSubmitError('');
    const nextStep = Math.min(ONBOARDING_STEP_COUNT, step + 1);
    setStep(nextStep);
    setVisitedMax((prev) => Math.max(prev, nextStep));
    markFormChanged();
    scrollPageToTop();
  };

  const goPrev = () => {
    if (submitting || step <= 1) return;
    setSubmitError('');
    setStep((prev) => Math.max(1, prev - 1));
    scrollPageToTop();
  };

  const resetAll = () => {
    revokePreviews(form.uploads);
    clearDraft();
    clearLastResult();
    idempotencyKeyRef.current = null;
    submitAttemptedRef.current = false;
    submitInFlightRef.current = false;
    setForm(createEmptyForm());
    setStep(1);
    setVisitedMax(1);
    setErrorsByStep({});
    setSubmitError('');
    setSuccess(null);
    setShowRestoreNotice(false);
    setConfirmReset(false);
    setHasEdited(false);
    setSavedAt(null);
    setAutosaveFailed(false);
    setHoneypot('');
    scrollPageToTop();
  };

  const handleFinalSubmit = async () => {
    if (submitting || submitInFlightRef.current) return;
    const validation = validateAllOnboarding(form);
    const allErrors = { ...validation.errorsByStep };
    let firstInvalidStep = validation.firstInvalidStep;

    if (uploads.busy) {
      allErrors[6] = { ...(allErrors[6] ?? {}), uploads: UPLOAD_BUSY_MESSAGE };
      if (firstInvalidStep === null || firstInvalidStep > 6) firstInvalidStep = 6;
    }

    if (firstInvalidStep !== null) {
      setErrorsByStep(allErrors);
      setSubmitError(
        firstInvalidStep === 7
          ? 'Bitte bestätigen Sie die beiden Punkte unter „Abschluss“, bevor Sie absenden.'
          : 'Bitte prüfen Sie die markierten Angaben. Wir sind direkt zum passenden Schritt gesprungen.'
      );
      if (firstInvalidStep !== step) {
        setStep(firstInvalidStep);
        setVisitedMax((prev) => Math.max(prev, firstInvalidStep));
      }
      focusFirstError(firstInvalidStep, allErrors[firstInvalidStep] ?? {});
      scrollPageToTop();
      return;
    }

    if (!idempotencyKeyRef.current) idempotencyKeyRef.current = generateIdempotencyKey();
    const idempotencyKey = idempotencyKeyRef.current;
    submitInFlightRef.current = true;
    submitAttemptedRef.current = true;
    setSubmitting(true);
    setSubmitError('');
    setErrorsByStep({});

    try {
      const result = await submitOnboarding(form, { idempotencyKey, honeypot });
      const successResult: OnboardingSuccessResult = {
        referenceId: result.referenceId,
        confirmationEmailSent: result.confirmationEmailSent,
        firstName: form.fullName.trim().split(/\s+/)[0] || '',
        completedAt: new Date().toISOString(),
      };
      clearDraft();
      saveLastResult(successResult);
      setSuccess(successResult);
      setShowRestoreNotice(false);
      setStep(ONBOARDING_STEP_COUNT);
      scrollPageToTop();
    } catch (err) {
      if (err instanceof OnboardingSubmitError) {
        if (err.status === 409) idempotencyKeyRef.current = null;
        const serverErrors = err.fieldErrors;
        if (Object.keys(serverErrors).length > 0) {
          const mapped: Record<number, FieldErrors> = {};
          let targetStep = 7;
          for (const [key, message] of Object.entries(serverErrors)) {
            const stepNumber = FIELD_TO_STEP[key] ?? 7;
            mapped[stepNumber] = { ...(mapped[stepNumber] ?? {}), [key]: message };
            if (stepNumber < targetStep) targetStep = stepNumber;
          }
          setErrorsByStep((prev) => ({ ...prev, ...mapped }));
          setSubmitError(err.message);
          if (targetStep !== step) {
            setStep(targetStep);
            setVisitedMax((prev) => Math.max(prev, targetStep));
          }
          focusFirstError(targetStep, mapped[targetStep] ?? {});
          scrollPageToTop();
        } else {
          setSubmitError(err.message);
        }
      } else {
        setSubmitError(
          'Das Onboarding konnte nicht übermittelt werden. Bitte versuchen Sie es erneut oder schreiben Sie an info@veltorweb.com.'
        );
      }
    } finally {
      submitInFlightRef.current = false;
      setSubmitting(false);
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step < ONBOARDING_STEP_COUNT) {
      goNext();
      return;
    }
    void handleFinalSubmit();
  };

  // Autosave draft locally with a short debounce once the user has edited anything.
  useEffect(() => {
    if (success || !hasEdited) return;
    const timer = window.setTimeout(() => {
      const saved = saveDraft({ step, visitedMax, form });
      if (saved) {
        setSavedAt(Date.now());
        setAutosaveFailed(false);
      } else {
        setAutosaveFailed(true);
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [form, hasEdited, step, success, visitedMax]);

  // Move keyboard/screen-reader focus to the step heading after step changes.
  useEffect(() => {
    if (previousStepRef.current !== step) {
      previousStepRef.current = step;
      stepHeadingRef.current?.focus({ preventScroll: true });
    }
  }, [step]);

  // Release any blob preview URLs when the page unmounts.
  useEffect(
    () => () => {
      revokePreviews(uploadsRef.current);
    },
    []
  );

  // Keep the onboarding route out of search indexes and set document metadata.
  useEffect(() => {
    const previousTitle = document.title;
    const previousLang = document.documentElement.lang;
    let robots = document.querySelector('meta[name="robots"]');
    const previousRobots = robots?.getAttribute('content') ?? null;
    const createdRobots = !robots;
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex, nofollow, noarchive');
    const canonical = document.querySelector('link[rel="canonical"]');
    const previousCanonical = canonical?.getAttribute('href') ?? null;
    canonical?.remove();

    document.documentElement.lang = 'de-AT';
    document.title = success
      ? 'Vielen Dank · Projekt-Onboarding | VELTOR'
      : 'Projekt-Onboarding | VELTOR';

    return () => {
      document.title = previousTitle;
      document.documentElement.lang = previousLang;
      if (createdRobots) {
        robots?.remove();
      } else if (robots && previousRobots !== null) {
        robots.setAttribute('content', previousRobots);
      }
      if (previousCanonical && !document.querySelector('link[rel="canonical"]')) {
        const link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        link.setAttribute('href', previousCanonical);
        document.head.appendChild(link);
      }
    };
  }, [success]);

  if (success) {
    return <SuccessView result={success} onReset={resetAll} />;
  }

  const currentStepMeta = ONBOARDING_STEPS[step - 1] ?? ONBOARDING_STEPS[0];
  const stepErrors = errorsByStep[step] ?? {};
  const stepProps = { form, errors: stepErrors, updateField };

  let statusNode;
  if (autosaveFailed) {
    statusNode = (
      <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-semibold uppercase tracking-[0.06em] text-brass">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          <span className="hidden sm:inline">Nicht gespeichert</span>
          <span className="sm:hidden">Lokal</span>
        </span>
      </span>
    );
  } else if (savedAt !== null && hasEdited) {
    statusNode = (
      <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-semibold uppercase tracking-[0.06em] text-chalk-muted">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-signal-bright" aria-hidden="true" />
        <span>
          <span className="hidden sm:inline">Entwurf gespeichert</span>
          <span className="sm:hidden">Gespeichert</span>
        </span>
      </span>
    );
  } else {
    statusNode = (
      <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-semibold uppercase tracking-[0.06em] text-chalk-muted">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-signal-bright" aria-hidden="true" />
        <span>
          <span className="hidden sm:inline">Sicher &amp; verschlüsselt</span>
          <span className="sm:hidden">Sicher</span>
        </span>
      </span>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-ivory text-ink">
      <SkipLink label="Direkt zum Formular springen" />
      <OnboardingTopBar status={statusNode} />

      <main id="main-content" className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        {showRestoreNotice ? (
          <div className="mb-5 border border-brass/60 bg-brass-soft px-4 py-3 text-xs leading-relaxed text-body">
            {confirmReset ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-semibold text-ink">
                  Wirklich alle Angaben und Dateien auf diesem Gerät löschen?
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={resetAll}
                    className="inline-flex min-h-[44px] items-center justify-center border border-loss bg-loss px-4 text-xs font-bold text-chalk transition-colors hover:opacity-90"
                  >
                    Ja, alles löschen
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="inline-flex min-h-[44px] items-center justify-center border border-stone-rule bg-ivory-paper px-4 text-xs font-bold text-ink transition-colors hover:border-basalt"
                  >
                    Abbrechen
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <p>
                  Wir haben Ihren Entwurf auf diesem Gerät wiederhergestellt. Sie können dort
                  weitermachen, wo Sie aufgehört haben.
                </p>
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex min-h-[44px] shrink-0 items-center self-start px-1 text-xs font-bold text-brass-ink underline underline-offset-4 hover:text-ink sm:self-auto"
                >
                  Neu beginnen
                </button>
              </div>
            )}
          </div>
        ) : null}

        {/* Progress panel */}
        <div className="mb-5 border border-stone-rule bg-ivory-paper p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-mono-num text-xs font-bold uppercase tracking-[0.1em] text-brass-ink">
              Schritt {step} von {ONBOARDING_STEP_COUNT}
            </span>
            <span className="font-mono-num text-xs font-semibold text-body">
              {currentStepMeta.short}
            </span>
          </div>

          <div
            className="mt-2.5 grid grid-cols-7 gap-1.5"
            role="progressbar"
            aria-label="Fortschritt des Onboardings"
            aria-valuemin={1}
            aria-valuemax={ONBOARDING_STEP_COUNT}
            aria-valuenow={step}
            aria-valuetext={`Schritt ${step} von ${ONBOARDING_STEP_COUNT}: ${currentStepMeta.short}`}
          >
            {ONBOARDING_STEPS.map((item) => (
              <span
                key={item.number}
                aria-hidden="true"
                className={`h-1.5 w-full ${
                  item.number <= step ? 'bg-basalt' : 'bg-stone'
                }`}
              />
            ))}
          </div>

          <ol className="mt-4 hidden gap-1.5 sm:grid sm:grid-cols-7" aria-label="Schritte">
            {ONBOARDING_STEPS.map((item) => {
              const current = item.number === step;
              const done = item.number < step;
              const visited = item.number <= visitedMax;
              const reachable = visited && !submitting;
              const inner = (
                <>
                  <span
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center border font-mono-num text-[10px] font-bold ${
                      current
                        ? 'border-brass bg-brass text-basalt'
                        : done
                          ? 'border-signal bg-signal-soft text-signal'
                          : visited
                            ? 'border-basalt bg-ivory-paper text-ink'
                            : 'border-stone-rule bg-ivory text-muted'
                    }`}
                    aria-hidden="true"
                  >
                    {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : item.number}
                  </span>
                  <span className="hidden truncate text-[11px] font-bold leading-tight lg:inline">
                    {item.short}
                  </span>
                </>
              );
              const baseClass =
                'flex min-h-[44px] w-full items-center justify-center gap-2 border px-2 py-1.5 text-left transition-colors sm:justify-center lg:justify-start';
              return (
                <li key={item.number}>
                  {current ? (
                    <span
                      aria-current="step"
                      className={`${baseClass} border-basalt bg-basalt text-ivory`}
                    >
                      {inner}
                    </span>
                  ) : reachable ? (
                    <button
                      type="button"
                      onClick={() => goToStep(item.number)}
                      aria-label={`Schritt ${item.number}: ${item.short}${done ? ' (erledigt)' : ''}`}
                      className={`${baseClass} border-stone-rule bg-ivory-paper text-ink hover:border-basalt`}
                    >
                      {inner}
                    </button>
                  ) : (
                    <span
                      aria-disabled="true"
                      className={`${baseClass} border-stone-rule/70 bg-ivory text-muted`}
                    >
                      {inner}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <form
          onSubmit={handleFormSubmit}
          noValidate
          aria-labelledby="onboarding-step-heading"
          className="border-2 border-basalt bg-ivory-paper"
        >
          <div className="h-1 w-full bg-brass" aria-hidden="true" />
          <div className="p-5 sm:p-8">
            <p className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.12em] text-brass-ink">
              {currentStepMeta.sub}
            </p>
            <h1
              id="onboarding-step-heading"
              ref={stepHeadingRef}
              tabIndex={-1}
              className="mt-1.5 text-2xl font-extrabold leading-[1.15] tracking-[-0.025em] text-ink outline-none sm:text-3xl"
            >
              {currentStepMeta.title}
            </h1>
            <p className="mt-2.5 max-w-[62ch] text-sm leading-relaxed text-body">
              {currentStepMeta.intro}
            </p>

            {submitError ? (
              <div
                role="alert"
                aria-live="assertive"
                className="mt-5 flex items-start gap-2.5 border-l-4 border-loss bg-loss-soft p-3.5 text-sm font-semibold leading-relaxed text-loss"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            ) : null}

            <div className="mt-6">
              {step === 1 ? <ContactStep {...stepProps} /> : null}
              {step === 2 ? <AddressStep {...stepProps} /> : null}
              {step === 3 ? <ProjectStep {...stepProps} /> : null}
              {step === 4 ? <ContentStep {...stepProps} /> : null}
              {step === 5 ? <ChannelsStep {...stepProps} toggleChannel={toggleChannel} /> : null}
              {step === 6 ? (
                <UploadsStep
                  uploads={form.uploads}
                  active={uploads.active}
                  noPhotos={form.noPhotos}
                  errors={stepErrors}
                  onAddFiles={uploads.addFiles}
                  onRetry={uploads.retry}
                  onRemoveActive={uploads.removeActive}
                  onRemoveUploaded={uploads.removeUploaded}
                  onToggleNoPhotos={(checked) => updateField('noPhotos', checked)}
                />
              ) : null}
              {step === 7 ? (
                <SummaryStep
                  form={form}
                  errors={stepErrors}
                  updateField={updateField}
                  onEditStep={goToStep}
                  honeypot={honeypot}
                  onHoneypotChange={setHoneypot}
                  submitting={submitting}
                />
              ) : null}
            </div>

            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-stone-rule pt-5 sm:flex-row sm:items-center sm:justify-between">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={submitting}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 border border-stone-rule bg-ivory-paper px-5 text-sm font-bold text-ink transition-colors hover:border-basalt disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Zurück</span>
                </button>
              ) : (
                <span className="hidden text-xs leading-relaxed text-muted sm:block">
                  Ihre Angaben bleiben auf diesem Gerät gespeichert.
                </span>
              )}

              {step < ONBOARDING_STEP_COUNT ? (
                <button
                  type="button"
                  onClick={goNext}
                  disabled={uploads.busy || submitting}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 bg-basalt px-6 text-sm font-extrabold text-ivory transition-colors hover:bg-basalt-raised disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {uploads.busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-brass" aria-hidden="true" />
                      <span>Uploads werden verarbeitet…</span>
                    </>
                  ) : (
                    <>
                      <span>Weiter</span>
                      <ArrowRight className="h-4 w-4 text-brass" aria-hidden="true" />
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting || uploads.busy}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 bg-basalt px-6 text-sm font-extrabold text-ivory transition-colors hover:bg-basalt-raised disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-brass" aria-hidden="true" />
                      <span>Wird gesendet…</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 text-brass" aria-hidden="true" />
                      <span>Angaben absenden</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </form>

        <div className="mt-5 flex flex-col gap-2 text-xs leading-relaxed text-muted sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <p className="max-w-[52ch]">
            Pflichtfelder sind mit * markiert. Alles andere ist optional. Ihr Entwurf wird
            automatisch auf diesem Gerät gespeichert, bis Sie absenden.
          </p>
          <p className="shrink-0">
            Fragen?{' '}
            <a
              href={`mailto:${OPERATOR.email}`}
              className="inline-flex items-center gap-1 font-semibold text-brass-ink underline underline-offset-2 hover:text-ink"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {OPERATOR.email}
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}
