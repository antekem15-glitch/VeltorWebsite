import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Briefcase, Building2, Loader2, Stethoscope, Wrench } from 'lucide-react';
import type { JurisdictionId, VariantId } from '../config/offerVariants';
import { JURISDICTIONS, type RegionContent } from '../i18n/veltorContent';
import { getStoredAttribution } from '../utils/attribution';
import { pushFunnelEvent } from '../utils/consentManager';
import ThankYouView, { type LeadSubmissionResult } from './ThankYouView';

interface MultiStepFunnelProps {
  content: RegionContent['funnel'];
  thankYouContent: RegionContent['thankYou'];
  jurisdiction: JurisdictionId;
  offerId: string;
  variantId: VariantId;
  selectedPlan: string | null;
  preselectedIndustryId: string | null;
  onResetPlan: () => void;
}

const SECTOR_ICONS: Record<string, typeof Wrench> = {
  handwerk: Wrench,
  medizin: Stethoscope,
  immobilien: Building2,
  b2b: Briefcase,
};

interface FieldErrors {
  fullName?: string;
  company?: string;
  phone?: string;
  workEmail?: string;
  privacyAccepted?: string;
}

export default function MultiStepFunnel({
  content,
  thankYouContent,
  jurisdiction,
  offerId,
  variantId,
  selectedPlan,
  preselectedIndustryId,
  onResetPlan,
}: MultiStepFunnelProps) {
  const idempotencyKeyRef = useRef(
    `vl-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [industry, setIndustry] = useState('');
  const [ticketSize, setTicketSize] = useState('');
  const [timeline, setTimeline] = useState('');
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submission, setSubmission] = useState<LeadSubmissionResult | null>(null);

  const activeJur = JURISDICTIONS.find((j) => j.id === jurisdiction) || JURISDICTIONS[0];
  const privacyHref = `${activeJur.privacySlug}?region=${jurisdiction}`;

  useEffect(() => {
    if (preselectedIndustryId) {
      const matched = content.industries.find((item) => item.id === preselectedIndustryId);
      if (matched) {
        setIndustry(matched.label);
        setStep(2);
      }
    }
  }, [preselectedIndustryId, content.industries]);

  useEffect(() => {
    setTicketSize('');
    setTimeline('');
  }, [jurisdiction]);

  useEffect(() => {
    if (step !== 3) return;
    const timer = window.setTimeout(() => {
      pushFunnelEvent(jurisdiction, 'funnel_step_3_complete', {
        offer_id: offerId,
        variant_id: variantId,
      });
      setStep(4);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [step, jurisdiction, offerId, variantId]);

  const progressPercent = step === 1 ? 35 : step === 2 ? 60 : step === 3 ? 80 : 95;

  const handleSelectIndustry = (label: string) => {
    setIndustry(label);
    pushFunnelEvent(jurisdiction, 'funnel_step_1_complete', {
      offer_id: offerId,
      variant_id: variantId,
      sector: label,
    });
    setStep(2);
  };

  const handleContinueFromStep2 = () => {
    if (!ticketSize) return;
    pushFunnelEvent(jurisdiction, 'funnel_step_2_complete', {
      offer_id: offerId,
      variant_id: variantId,
      ticket_size: ticketSize,
      timeline: timeline || content.timelines[0],
    });
    setStep(3);
  };

  const validateContact = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (fullName.trim().length < 2) errs.fullName = content.errors.fullName;
    if (company.trim().length < 2) errs.company = content.errors.company;
    if (phone.replace(/[^0-9+]/g, '').length < 7) errs.phone = content.errors.phone;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail.trim())) {
      errs.workEmail = content.errors.workEmail;
    }
    if (!privacyAccepted) errs.privacyAccepted = content.errors.privacyAccepted;
    return errs;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError('');

    const errs = validateContact();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setSubmitError(content.validationSummary);
      const idMap: Record<keyof FieldErrors, string> = {
        fullName: 'veltor-fullname',
        company: 'veltor-company',
        phone: 'veltor-phone',
        workEmail: 'veltor-email',
        privacyAccepted: 'veltor-privacy',
      };
      const firstKey = Object.keys(errs)[0] as keyof FieldErrors | undefined;
      if (firstKey) {
        document.getElementById(idMap[firstKey])?.focus();
      }
      pushFunnelEvent(jurisdiction, 'form_validation_error', {
        offer_id: offerId,
        variant_id: variantId,
        invalid_fields: Object.keys(errs).join(','),
      });
      return;
    }

    setSubmitting(true);
    const attribution = getStoredAttribution();

    try {
      const response = await fetch('/api/lead-capture', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKeyRef.current,
        },
        body: JSON.stringify({
          jurisdiction,
          offerId,
          variantId,
          preferredTier: selectedPlan || 'Undecided',
          industry: industry || content.industries[0].label,
          ticketSize,
          timeline: timeline || content.timelines[0],
          fullName,
          company,
          phone,
          workEmail,
          privacyAccepted,
          marketingOptIn,
          website_url: honeypot,
          attribution,
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
        fieldErrors?: FieldErrors;
        referenceId?: string;
        routingQueue?: string;
        responseSla?: string;
        fullName?: string;
        mode?: string;
      };

      if (!response.ok) {
        if (payload.fieldErrors) setFieldErrors(payload.fieldErrors);
        setSubmitError(payload.error || content.networkError);
        pushFunnelEvent(jurisdiction, 'form_validation_error', {
          offer_id: offerId,
          variant_id: variantId,
          status: response.status,
        });
        return;
      }

      pushFunnelEvent(jurisdiction, 'generate_lead', {
        offer_id: offerId,
        variant_id: variantId,
        routing_queue: payload.routingQueue || 'VELTOR_DISCOVERY',
      });

      setSubmission({
        referenceId: payload.referenceId || 'VL-CONFIRMED',
        routingQueue: payload.routingQueue || 'VELTOR_DISCOVERY',
        responseSla: payload.responseSla || 'Within 1 working day',
        fullName: payload.fullName || fullName,
        channel: attribution.channel,
        mode: payload.mode || 'demo-fallback',
      });
    } catch {
      setSubmitError(content.networkError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    idempotencyKeyRef.current = `vl-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    setSubmission(null);
    setStep(1);
    setFieldErrors({});
    setSubmitError('');
    setPrivacyAccepted(false);
    setMarketingOptIn(false);
    setHoneypot('');
  };

  if (submission) {
    return (
      <ThankYouView
        content={thankYouContent}
        submission={submission}
        onReset={handleReset}
      />
    );
  }

  return (
    <section id="funnel" className="bg-white py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-slate-200 pb-6">
          <p className="font-mono-num text-xs font-bold tracking-wide text-[#1D4ED8] uppercase">
            {content.eyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            {content.heading}
          </h2>
          {selectedPlan ? (
            <div className="mt-4 inline-flex items-center gap-3 border border-slate-300 bg-[#F1F5F9] px-3.5 py-1.5 text-xs text-[#0F172A]">
              <span>
                {content.selectedPlanPrefix} <strong>{selectedPlan}</strong>
              </span>
              <button
                type="button"
                onClick={onResetPlan}
                className="font-bold text-[#1D4ED8] underline underline-offset-2"
              >
                {content.changePlan}
              </button>
            </div>
          ) : null}
        </div>

        <div className="mt-8 rounded-sm border border-slate-300 bg-[#F1F5F9] p-6 sm:p-8">
          {/* Progress Header + Accessible Progressbar (>= 35% start) */}
          <div className="mb-6">
            <div className="flex items-center justify-between text-xs font-bold text-[#334155]">
              {content.stepLabels.map((label, idx) => (
                <span
                  key={label}
                  className={step >= idx + 1 ? 'text-[#1D4ED8]' : 'text-[#475569]'}
                >
                  {label}
                </span>
              ))}
            </div>
            <div
              role="progressbar"
              aria-label={content.progressLabel}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercent}
              className="mt-2.5 h-2 w-full overflow-hidden bg-slate-300"
            >
              <div
                className="h-full bg-[#1D4ED8] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* STEP 1: Click-Tiles (Foot-in-the-Door) */}
          {step === 1 ? (
            <div>
              <h3 className="text-xl font-bold text-[#0F172A]">{content.step1Title}</h3>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {content.industries.map((item) => {
                  const Icon = SECTOR_ICONS[item.id] || Briefcase;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectIndustry(item.label)}
                      className="flex min-h-[64px] items-start gap-3 rounded-sm border border-slate-300 bg-white p-4 text-left transition-colors hover:border-[#1D4ED8] hover:bg-blue-50/40"
                    >
                      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
                      <span>
                        <span className="block text-sm font-bold text-[#0F172A]">{item.label}</span>
                        <span className="mt-0.5 block text-xs text-[#334155]">{item.sub}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* STEP 2: Deal Size & Timeline */}
          {step === 2 ? (
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-[#0F172A]">{content.step2Title}</h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {content.ticketSizes.map((val) => (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={ticketSize === val}
                    onClick={() => setTicketSize(val)}
                    className={`min-h-[52px] rounded-sm border px-4 py-3 text-left text-sm font-bold transition-colors ${
                      ticketSize === val
                        ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                        : 'border-slate-300 bg-white text-[#0F172A] hover:border-[#0F172A]'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>

              <div>
                <p className="text-xs font-bold text-[#0F172A]">{content.timelineLabel}</p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {content.timelines.map((item) => (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={timeline === item}
                      onClick={() => setTimeline(item)}
                      className={`min-h-[48px] rounded-sm border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                        timeline === item
                          ? 'border-[#0F172A] bg-[#0F172A] text-white'
                          : 'border-slate-300 bg-white text-[#334155] hover:border-[#0F172A]'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[52px] w-1/3 rounded-sm border border-slate-300 bg-white text-sm font-semibold text-[#0F172A] hover:border-[#0F172A]"
                >
                  {content.backBtn}
                </button>
                <button
                  type="button"
                  disabled={!ticketSize}
                  onClick={handleContinueFromStep2}
                  className="min-h-[52px] w-2/3 rounded-sm bg-[#1D4ED8] text-sm font-bold text-white transition-colors hover:bg-[#1E40AF] disabled:bg-slate-400"
                >
                  {content.nextBtn}
                </button>
              </div>
            </div>
          ) : null}

          {/* STEP 3: Brief Status Check */}
          {step === 3 ? (
            <div className="py-10 text-center" aria-live="polite">
              <Loader2
                className="mx-auto h-8 w-8 animate-spin text-[#1D4ED8]"
                aria-hidden="true"
              />
              <h3 className="mt-4 text-lg font-bold text-[#0F172A]">{content.step3Title}</h3>
              <p className="mt-2 text-sm text-[#334155]">{content.step3Body}</p>
            </div>
          ) : null}

          {/* STEP 4: Contact Details + Inline Validation + Strict Art. 6(1)(b) / Art. 6(1)(a) Split */}
          {step === 4 ? (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <h3 className="text-xl font-bold text-[#0F172A]">{content.step4Title}</h3>

              {/* Honeypot anti-bot field */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="veltor-website-url">Leave blank</label>
                <input
                  id="veltor-website-url"
                  name="website_url"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div aria-live="assertive">
                {submitError ? (
                  <div
                    role="alert"
                    className="rounded-sm border border-[#991B1B] bg-red-50 p-3.5 text-xs font-bold text-[#991B1B]"
                  >
                    {submitError}
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="veltor-fullname" className="block text-xs font-bold text-[#0F172A]">
                    {content.nameLabel}
                  </label>
                  <input
                    id="veltor-fullname"
                    type="text"
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: undefined }));
                    }}
                    aria-invalid={Boolean(fieldErrors.fullName)}
                    placeholder={content.namePlaceholder}
                    className="mt-1.5 min-h-[48px] w-full rounded-sm border border-slate-300 bg-white px-3.5 text-sm text-[#0F172A]"
                  />
                  {fieldErrors.fullName ? (
                    <p role="alert" className="mt-1 text-xs font-bold text-[#991B1B]">
                      {fieldErrors.fullName}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="veltor-company" className="block text-xs font-bold text-[#0F172A]">
                    {content.companyLabel}
                  </label>
                  <input
                    id="veltor-company"
                    type="text"
                    required
                    autoComplete="organization"
                    value={company}
                    onChange={(e) => {
                      setCompany(e.target.value);
                      if (fieldErrors.company) setFieldErrors((p) => ({ ...p, company: undefined }));
                    }}
                    aria-invalid={Boolean(fieldErrors.company)}
                    placeholder={content.companyPlaceholder}
                    className="mt-1.5 min-h-[48px] w-full rounded-sm border border-slate-300 bg-white px-3.5 text-sm text-[#0F172A]"
                  />
                  {fieldErrors.company ? (
                    <p role="alert" className="mt-1 text-xs font-bold text-[#991B1B]">
                      {fieldErrors.company}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="veltor-phone" className="block text-xs font-bold text-[#0F172A]">
                    {content.phoneLabel}
                  </label>
                  <input
                    id="veltor-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }));
                    }}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    placeholder={content.phonePlaceholder}
                    className="mt-1.5 min-h-[48px] w-full rounded-sm border border-slate-300 bg-white px-3.5 text-sm text-[#0F172A] tabular-nums"
                  />
                  {fieldErrors.phone ? (
                    <p role="alert" className="mt-1 text-xs font-bold text-[#991B1B]">
                      {fieldErrors.phone}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="veltor-email" className="block text-xs font-bold text-[#0F172A]">
                    {content.emailLabel}
                  </label>
                  <input
                    id="veltor-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={workEmail}
                    onChange={(e) => {
                      setWorkEmail(e.target.value);
                      if (fieldErrors.workEmail) setFieldErrors((p) => ({ ...p, workEmail: undefined }));
                    }}
                    aria-invalid={Boolean(fieldErrors.workEmail)}
                    placeholder={content.emailPlaceholder}
                    className="mt-1.5 min-h-[48px] w-full rounded-sm border border-slate-300 bg-white px-3.5 text-sm text-[#0F172A]"
                  />
                  {fieldErrors.workEmail ? (
                    <p role="alert" className="mt-1 text-xs font-bold text-[#991B1B]">
                      {fieldErrors.workEmail}
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Separate Legal Basis Checkboxes */}
              <div className="space-y-3 border-t border-slate-300 pt-4">
                <label htmlFor="veltor-privacy" className="flex items-start gap-3">
                  <input
                    id="veltor-privacy"
                    type="checkbox"
                    checked={privacyAccepted}
                    onChange={(e) => {
                      setPrivacyAccepted(e.target.checked);
                      if (fieldErrors.privacyAccepted) {
                        setFieldErrors((p) => ({ ...p, privacyAccepted: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.privacyAccepted)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#1D4ED8]"
                  />
                  <span className="text-xs leading-relaxed text-[#0F172A]">
                    {content.privacyNoticePrefix}
                    <a
                      href={privacyHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-[#1D4ED8] underline underline-offset-2"
                    >
                      {content.privacyLinkText}
                    </a>
                    {content.privacyNoticeSuffix}
                  </span>
                </label>
                {fieldErrors.privacyAccepted ? (
                  <p role="alert" className="text-xs font-bold text-[#991B1B]">
                    {fieldErrors.privacyAccepted}
                  </p>
                ) : null}

                <label htmlFor="veltor-marketing" className="flex items-start gap-3">
                  <input
                    id="veltor-marketing"
                    type="checkbox"
                    checked={marketingOptIn}
                    onChange={(e) => setMarketingOptIn(e.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#1D4ED8]"
                  />
                  <span className="text-xs leading-relaxed text-[#334155]">
                    {content.marketingOptIn}
                  </span>
                </label>
              </div>

              <div className="flex gap-4 pt-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="min-h-[52px] w-1/3 rounded-sm border border-slate-300 bg-white text-sm font-semibold text-[#0F172A] hover:border-[#0F172A]"
                >
                  {content.backBtn}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[52px] w-2/3 rounded-sm bg-[#1D4ED8] px-5 text-sm font-bold text-white transition-colors hover:bg-[#1E40AF] disabled:bg-slate-400"
                >
                  {submitting ? content.submittingBtn : content.submitBtn}
                </button>
              </div>
            </form>
          ) : null}
        </div>
      </div>
    </section>
  );
}
