import { useId, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { INTEREST_OPTIONS } from '../data/droneTvContent.ts';
import { ApiError, submitEnquiry } from '../services/api.ts';
import { useToast } from '../context/ToastContext.tsx';
import { CINEMATIC_EASE } from './motion/MotionPrimitives.tsx';
import type {
  EnquiryItem,
  EnquirySource,
  EnquiryUserType,
} from '../types/index.ts';

interface EnquiryFormProps {
  source: EnquirySource;
  defaultUserType?: EnquiryUserType;
  defaultInterest?: string;
  showSubject?: boolean;
  compact?: boolean;
  chatSessionKey?: string;
  submitLabel?: string;
  onSuccess?: (enquiry: EnquiryItem) => void;
}

interface FormState {
  fullName: string;
  email: string;
  phone: string;
  userType: EnquiryUserType;
  interest: string;
  subject: string;
  message: string;
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[\d\s\-()]{7,20}$/;

function validateForm(state: FormState): FieldErrors {
  const errors: FieldErrors = {};

  if (state.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }
  if (!EMAIL_RE.test(state.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  const phoneDigits = state.phone.replace(/\D/g, '');
  if (
    !PHONE_RE.test(state.phone.trim()) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15
  ) {
    errors.phone = 'Please enter a valid phone number (7 to 15 digits).';
  }
  if (!state.interest.trim()) {
    errors.interest = 'Please choose a service or course of interest.';
  }
  if (state.message.trim().length < 10) {
    errors.message = 'Please include at least 10 characters in your message.';
  }

  return errors;
}

export function EnquiryForm({
  source,
  defaultUserType = 'Customer',
  defaultInterest = INTEREST_OPTIONS[0],
  showSubject = false,
  compact = false,
  chatSessionKey,
  submitLabel = 'Submit Enquiry',
  onSuccess,
}: EnquiryFormProps) {
  const formId = useId();
  const { showToast } = useToast();
  const [form, setForm] = useState<FormState>({
    fullName: '',
    email: '',
    phone: '',
    userType: defaultUserType,
    interest: defaultInterest,
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<EnquiryItem | null>(
    null,
  );

  const fieldId = (name: keyof FormState) => `${formId}-${name}`;
  const errorId = (name: keyof FormState) => `${formId}-${name}-error`;

  const updateField = <K extends keyof FormState>(
    key: K,
    value: FormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (serverError) {
      setServerError(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setServerError(null);

    try {
      const saved = await submitEnquiry({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        userType: form.userType,
        interest: form.interest.trim(),
        subject: form.subject.trim() || undefined,
        message: form.message.trim(),
        source,
        chatSessionKey,
      });

      setSubmittedRecord(saved);
      showToast(
        'success',
        'Enquiry submitted',
        `Reference ${saved.referenceCode} has been saved.`,
      );
      onSuccess?.(saved);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        if (err.fieldErrors) {
          const mapped: FieldErrors = {};
          for (const [k, msgs] of Object.entries(err.fieldErrors)) {
            if (msgs && msgs.length > 0) {
              mapped[k as keyof FormState] = msgs[0];
            }
          }
          setErrors(mapped);
        }
        showToast('error', 'Could not submit enquiry', err.message);
      } else {
        const fallback =
          'Network error while saving your enquiry. Please check your connection and try again.';
        setServerError(fallback);
        showToast('error', 'Submission failed', fallback);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRecord) {
    return (
      <motion.div
        role="status"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: CINEMATIC_EASE }}
        className="rounded-xl border border-emerald-200 bg-emerald-50/75 p-6 dark:border-emerald-900/60 dark:bg-emerald-950/30"
      >
        <div className="flex items-start gap-3.5">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
            aria-hidden="true"
          />
          <div>
            <h3 className="font-display text-lg font-semibold text-emerald-950 dark:text-emerald-200">
              Enquiry received
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-emerald-900/80 dark:text-emerald-300/90">
              Thank you, {submittedRecord.fullName}. Your enquiry has been saved
              with reference{' '}
              <span className="font-mono font-semibold tabular-nums text-emerald-950 dark:text-white">
                {submittedRecord.referenceCode}
              </span>
              .
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmittedRecord(null);
                setForm({
                  fullName: '',
                  email: '',
                  phone: '',
                  userType: defaultUserType,
                  interest: defaultInterest,
                  subject: '',
                  message: '',
                });
              }}
              className="mt-5 inline-flex min-h-[40px] items-center rounded-md border border-emerald-300 bg-white px-4 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-50 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-200 dark:hover:bg-slate-800"
            >
              Submit another enquiry
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  const inputBase =
    'w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#070D19] placeholder:text-slate-400 transition-all duration-200 focus:border-[#0B5FFF] focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/15 dark:bg-[#0B1120] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#22D3EE] dark:focus:ring-[#22D3EE]/15';
  const normalBorder =
    'border-slate-200 hover:border-slate-300 dark:border-slate-700/80 dark:hover:border-slate-600';
  const errorBorder = 'border-red-500 dark:border-red-500';
  const labelClass =
    'mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300';

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      noValidate
      className={compact ? 'space-y-3.5' : 'space-y-5'}
    >
      {serverError ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {serverError}
        </div>
      ) : null}

      <div className={compact ? 'space-y-3.5' : 'grid grid-cols-1 gap-5 sm:grid-cols-2'}>
        <div>
          <label htmlFor={fieldId('fullName')} className={labelClass}>
            Full name <span className="text-red-600">*</span>
          </label>
          <input
            id={fieldId('fullName')}
            type="text"
            autoComplete="name"
            maxLength={120}
            value={form.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? errorId('fullName') : undefined}
            className={`${inputBase} ${errors.fullName ? errorBorder : normalBorder}`}
            placeholder="Your full name"
          />
          {errors.fullName ? (
            <p
              id={errorId('fullName')}
              role="alert"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {errors.fullName}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor={fieldId('email')} className={labelClass}>
            Email address <span className="text-red-600">*</span>
          </label>
          <input
            id={fieldId('email')}
            type="email"
            autoComplete="email"
            maxLength={160}
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? errorId('email') : undefined}
            className={`${inputBase} ${errors.email ? errorBorder : normalBorder}`}
            placeholder="you@example.com"
          />
          {errors.email ? (
            <p
              id={errorId('email')}
              role="alert"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className={compact ? 'space-y-3.5' : 'grid grid-cols-1 gap-5 sm:grid-cols-2'}>
        <div>
          <label htmlFor={fieldId('phone')} className={labelClass}>
            Phone number <span className="text-red-600">*</span>
          </label>
          <input
            id={fieldId('phone')}
            type="tel"
            autoComplete="tel"
            maxLength={20}
            value={form.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? errorId('phone') : undefined}
            className={`${inputBase} font-mono tabular-nums ${errors.phone ? errorBorder : normalBorder}`}
            placeholder="+91 98765 43210"
          />
          {errors.phone ? (
            <p
              id={errorId('phone')}
              role="alert"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {errors.phone}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor={fieldId('userType')} className={labelClass}>
            I am a <span className="text-red-600">*</span>
          </label>
          <select
            id={fieldId('userType')}
            value={form.userType}
            onChange={(e) =>
              updateField('userType', e.target.value as EnquiryUserType)
            }
            className={`${inputBase} ${normalBorder}`}
          >
            <option value="Student">Student</option>
            <option value="Customer">Customer</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={fieldId('interest')} className={labelClass}>
          Service or course of interest <span className="text-red-600">*</span>
        </label>
        <select
          id={fieldId('interest')}
          value={form.interest}
          onChange={(e) => updateField('interest', e.target.value)}
          aria-invalid={Boolean(errors.interest)}
          aria-describedby={errors.interest ? errorId('interest') : undefined}
          className={`${inputBase} ${errors.interest ? errorBorder : normalBorder}`}
        >
          {INTEREST_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {errors.interest ? (
          <p
            id={errorId('interest')}
            role="alert"
            className="mt-1.5 text-xs text-red-600 dark:text-red-400"
          >
            {errors.interest}
          </p>
        ) : null}
      </div>

      {showSubject ? (
        <div>
          <label htmlFor={fieldId('subject')} className={labelClass}>
            Subject
          </label>
          <input
            id={fieldId('subject')}
            type="text"
            maxLength={180}
            value={form.subject}
            onChange={(e) => updateField('subject', e.target.value)}
            className={`${inputBase} ${normalBorder}`}
            placeholder="Brief subject for your enquiry"
          />
        </div>
      ) : null}

      <div>
        <label htmlFor={fieldId('message')} className={labelClass}>
          Message <span className="text-red-600">*</span>
        </label>
        <textarea
          id={fieldId('message')}
          rows={compact ? 3 : 4}
          maxLength={2500}
          value={form.message}
          onChange={(e) => updateField('message', e.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? errorId('message') : undefined}
          className={`${inputBase} resize-y ${errors.message ? errorBorder : normalBorder}`}
          placeholder="Tell us about your requirement, training interest, or question."
        />
        {errors.message ? (
          <p
            id={errorId('message')}
            role="alert"
            className="mt-1.5 text-xs text-red-600 dark:text-red-400"
          >
            {errors.message}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="group inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#070D19] px-5 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#0B5FFF] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5FFF] focus-visible:ring-offset-2 dark:bg-[#22D3EE] dark:text-[#050914] dark:hover:bg-white dark:focus-visible:ring-offset-slate-900"
      >
        {submitting ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : null}
        <span>{submitting ? 'Submitting...' : submitLabel}</span>
        {!submitting ? (
          <ArrowRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        ) : null}
      </button>
    </form>
  );
}
