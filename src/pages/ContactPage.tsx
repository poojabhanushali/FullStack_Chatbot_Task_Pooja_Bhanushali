import { motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EnquiryForm } from '../components/EnquiryForm.tsx';
import {
  CINEMATIC_EASE,
  EditorialReveal,
  SpotlightPanel,
  WordReveal,
} from '../components/motion/MotionPrimitives.tsx';
import { COMPANY_INFO } from '../data/droneTvContent.ts';

export function ContactPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F4F7FB] dark:bg-[#050914]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12">
        {/* Left: Midnight navy editorial contact desk */}
        <div className="lg:col-span-5 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)]">
          <SpotlightPanel className="h-full bg-[#050914] text-white">
            {/* Subtle aerial coordinate grid & contour arcs */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-aerial-grid opacity-55"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 600 600"
              fill="none"
              className="pointer-events-none absolute -bottom-24 -right-24 h-[440px] w-[440px] opacity-25"
            >
              <circle
                cx="300"
                cy="300"
                r="140"
                stroke="#22D3EE"
                strokeWidth="0.8"
                strokeDasharray="4 8"
              />
              <circle
                cx="300"
                cy="300"
                r="220"
                stroke="#0B5FFF"
                strokeWidth="0.8"
              />
              <circle
                cx="300"
                cy="300"
                r="285"
                stroke="#22D3EE"
                strokeWidth="0.5"
                strokeDasharray="2 10"
              />
            </svg>

            <div className="relative z-10 flex h-full flex-col justify-between px-6 py-12 sm:px-10 lg:px-12 lg:py-16">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#22D3EE]">
                  Contact &amp; Enquiry Desk
                </p>

                <WordReveal
                  as="h1"
                  text="Start a conversation with DroneTV."
                  delay={0.05}
                  className="mt-4 font-display text-3xl font-bold leading-[1.05] tracking-tight text-white sm:text-4xl lg:text-[2.65rem]"
                />

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3, ease: CINEMATIC_EASE }}
                  className="mt-5 max-w-md text-sm leading-relaxed text-slate-300"
                >
                  Reach out about aerial services, B2B directory listings,
                  media partnerships, or student training tracks. Every enquiry
                  is validated and recorded in PostgreSQL with a unique
                  reference code.
                </motion.p>

                <dl className="mt-10 divide-y divide-white/10 border-t border-b border-white/10 text-sm">
                  <div className="flex items-start gap-4 py-5">
                    <Mail
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                        Email
                      </dt>
                      <dd className="mt-1">
                        <a
                          href={`mailto:${COMPANY_INFO.email}`}
                          className="font-medium text-white hover:text-[#22D3EE] transition-colors break-all"
                        >
                          {COMPANY_INFO.email}
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 py-5">
                    <Phone
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                        Phone
                      </dt>
                      <dd className="mt-1">
                        <a
                          href={COMPANY_INFO.phoneHref}
                          className="font-mono font-medium tabular-nums text-white hover:text-[#22D3EE] transition-colors"
                        >
                          {COMPANY_INFO.phone}
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 py-5">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                        Office Address
                      </dt>
                      <dd className="mt-1 leading-relaxed text-slate-300">
                        {COMPANY_INFO.address}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/10 text-xs">
                <a
                  href={COMPANY_INFO.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[#22D3EE] hover:text-white transition-colors"
                >
                  <span>dronetv.in</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <Link
                  to="/chat"
                  className="inline-flex items-center gap-1.5 font-medium text-slate-300 hover:text-white transition-colors"
                >
                  <span>Try guided assistant</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </SpotlightPanel>
        </div>

        {/* Right: Elevated editorial enquiry form panel */}
        <div className="flex flex-col justify-center px-6 py-12 sm:px-10 lg:col-span-7 lg:px-16 lg:py-16">
          <EditorialReveal>
            <div className="mx-auto w-full max-w-xl rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-10 dark:border-white/10 dark:bg-[#0B1120]">
              <div className="mb-8 border-b border-slate-200 pb-5 dark:border-white/10">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#0B5FFF] dark:text-[#22D3EE]">
                  Direct Submission
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#070D19] dark:text-white">
                  Send an Enquiry
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Fields marked with an asterisk are required. You will receive
                  a confirmation reference immediately upon saving.
                </p>
              </div>

              <EnquiryForm
                source="Contact Form"
                showSubject
                submitLabel="Send Message"
              />
            </div>
          </EditorialReveal>
        </div>
      </div>
    </div>
  );
}
