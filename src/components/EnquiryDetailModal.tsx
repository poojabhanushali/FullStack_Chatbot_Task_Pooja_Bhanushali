import { useEffect, useId, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Loader2, Trash2, X } from 'lucide-react';
import { INTEREST_OPTIONS } from '../data/droneTvContent.ts';
import type {
  EnquiryItem,
  EnquiryStatus,
  EnquiryUserType,
  UpdateEnquiryPayload,
} from '../types/index.ts';
import { CINEMATIC_EASE } from './motion/MotionPrimitives.tsx';

interface EnquiryDetailModalProps {
  enquiry: EnquiryItem;
  saving: boolean;
  onClose: () => void;
  onSave: (id: number, payload: UpdateEnquiryPayload) => Promise<void>;
  onRequestDelete: (enquiry: EnquiryItem) => void;
}

const STATUSES: EnquiryStatus[] = ['New', 'Contacted', 'In Progress', 'Closed'];
const USER_TYPES: EnquiryUserType[] = ['Student', 'Customer', 'Other'];
const PHONE_RE = /^[+]?[\d\s\-()]{7,20}$/;

export function EnquiryDetailModal({
  enquiry,
  saving,
  onClose,
  onSave,
  onRequestDelete,
}: EnquiryDetailModalProps) {
  const modalId = useId();
  const [fullName, setFullName] = useState(enquiry.fullName);
  const [email, setEmail] = useState(enquiry.email);
  const [phone, setPhone] = useState(enquiry.phone);
  const [userType, setUserType] = useState<EnquiryUserType>(enquiry.userType);
  const [interest, setInterest] = useState(enquiry.interest);
  const [status, setStatus] = useState<EnquiryStatus>(enquiry.status);
  const [subject, setSubject] = useState(enquiry.subject ?? '');
  const [message, setMessage] = useState(enquiry.message);
  const [notes, setNotes] = useState(enquiry.notes ?? '');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (saving) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [saving, onClose]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (fullName.trim().length < 2) {
      setFormError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please provide a valid email address.');
      return;
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (
      !PHONE_RE.test(phone.trim()) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15
    ) {
      setFormError('Please provide a valid phone number (7 to 15 digits).');
      return;
    }
    if (message.trim().length < 10) {
      setFormError('Message must be at least 10 characters.');
      return;
    }

    await onSave(enquiry.id, {
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      userType,
      interest: interest.trim(),
      status,
      subject: subject.trim() || null,
      message: message.trim(),
      notes: notes.trim() || null,
    });
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-[#070D19] transition-colors focus:border-[#0B5FFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/20 dark:border-white/10 dark:bg-[#050914] dark:text-slate-100 dark:focus:border-[#22D3EE] dark:focus:bg-[#050914] dark:focus:ring-[#22D3EE]/20';

  const labelClass =
    'mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400';

  const interestOptions = INTEREST_OPTIONS.includes(enquiry.interest)
    ? INTEREST_OPTIONS
    : [enquiry.interest, ...INTEREST_OPTIONS];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050914]/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${modalId}-title`}
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0B1120]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5 dark:border-white/10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#0B5FFF] tabular-nums dark:text-[#22D3EE]">
              {enquiry.referenceCode} · {enquiry.source}
            </p>
            <h2
              id={`${modalId}-title`}
              className="mt-1 font-display text-xl font-bold tracking-tight text-[#070D19] dark:text-white"
            >
              Enquiry Details
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close enquiry details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-transparent text-slate-500 hover:border-slate-200 hover:bg-slate-100 hover:text-[#070D19] dark:text-slate-400 dark:hover:border-white/10 dark:hover:bg-white/5 dark:hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 p-6">
          {formError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              {formError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${modalId}-fullName`} className={labelClass}>
                Full name
              </label>
              <input
                id={`${modalId}-fullName`}
                type="text"
                maxLength={120}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor={`${modalId}-status`} className={labelClass}>
                Status
              </label>
              <select
                id={`${modalId}-status`}
                value={status}
                onChange={(e) => setStatus(e.target.value as EnquiryStatus)}
                className={inputClass}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor={`${modalId}-email`} className={labelClass}>
                Email address
              </label>
              <input
                id={`${modalId}-email`}
                type="email"
                maxLength={160}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor={`${modalId}-phone`} className={labelClass}>
                Phone number
              </label>
              <input
                id={`${modalId}-phone`}
                type="tel"
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor={`${modalId}-userType`} className={labelClass}>
                User type
              </label>
              <select
                id={`${modalId}-userType`}
                value={userType}
                onChange={(e) => setUserType(e.target.value as EnquiryUserType)}
                className={inputClass}
              >
                {USER_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor={`${modalId}-interest`} className={labelClass}>
                Service / Course of interest
              </label>
              <select
                id={`${modalId}-interest`}
                value={interest}
                onChange={(e) => setInterest(e.target.value)}
                className={inputClass}
              >
                {interestOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor={`${modalId}-subject`} className={labelClass}>
              Subject
            </label>
            <input
              id={`${modalId}-subject`}
              type="text"
              maxLength={180}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Optional subject"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor={`${modalId}-message`} className={labelClass}>
              Message
            </label>
            <textarea
              id={`${modalId}-message`}
              rows={3}
              maxLength={2500}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={`${inputClass} resize-y`}
            />
          </div>

          <div>
            <label htmlFor={`${modalId}-notes`} className={labelClass}>
              Internal coordinator notes
            </label>
            <textarea
              id={`${modalId}-notes`}
              rows={2}
              maxLength={2000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional internal follow-up notes"
              className={`${inputClass} resize-y`}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 font-mono text-[11px] text-slate-500 tabular-nums dark:border-white/10 dark:text-slate-400">
            <span>Created: {new Date(enquiry.createdAt).toLocaleString()}</span>
            <span>Updated: {new Date(enquiry.updatedAt).toLocaleString()}</span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => onRequestDelete(enquiry)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-200 px-3.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete Enquiry</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={saving}
                onClick={onClose}
                className="min-h-[40px] rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#0B5FFF] px-5 text-sm font-semibold text-white hover:bg-[#0847C2] disabled:opacity-60 transition-colors"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : null}
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
