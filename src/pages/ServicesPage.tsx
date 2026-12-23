import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, X } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import {
  CINEMATIC_EASE,
  EditorialReveal,
  WordReveal,
} from '../components/motion/MotionPrimitives.tsx';
import { SERVICES, type ServiceItem } from '../data/droneTvContent.ts';

const CATEGORIES = [
  'All',
  'Geospatial',
  'Agriculture',
  'Marketplace',
  'Media',
] as const;

export function ServicesPage() {
  const [searchParams] = useSearchParams();
  const initialHighlight = searchParams.get('highlight');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(
    () => SERVICES.find((s) => s.id === initialHighlight) ?? null,
  );
  const [enquiryService, setEnquiryService] = useState<ServiceItem | null>(null);

  useEffect(() => {
    if (!initialHighlight) return;
    const match = SERVICES.find((s) => s.id === initialHighlight);
    if (match) setSelectedService(match);
  }, [initialHighlight]);

  useEffect(() => {
    if (!selectedService && !enquiryService) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedService(null);
        setEnquiryService(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedService, enquiryService]);

  const visibleServices = useMemo(() => {
    if (category === 'All') return SERVICES;
    return SERVICES.filter((item) => item.category === category);
  }, [category]);

  return (
    <div className="bg-white dark:bg-[#050914]">
      {/* Dark cinematic header */}
      <section className="relative overflow-hidden bg-[#050914] pb-16 pt-32 text-white sm:pb-20 sm:pt-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-aerial-grid opacity-55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-[#22D3EE]/12 blur-[120px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <p className="font-mono text-xs font-medium tracking-[0.12em] text-[#22D3EE]">
            DRONETV SERVICES &amp; DIRECTORY
          </p>
          <WordReveal
            text="Connected capabilities across the aerial ecosystem."
            className="mt-4 max-w-4xl font-display text-[clamp(2.2rem,5vw,4.25rem)] font-bold leading-[1.04] tracking-[-0.03em] text-white"
          />
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300">
            Discover DroneTV service areas spanning GIS and aerial mapping,
            precision agriculture, B2B ecosystem listings, and industry media.
          </p>
        </div>
      </section>

      {/* Animated category selector + alternating editorial panels */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
        <div
          role="tablist"
          aria-label="Filter services by category"
          className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-[#0B1120]"
        >
          {CATEGORIES.map((item) => {
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(item)}
                className={`relative min-h-[38px] rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'text-[#070D19] dark:text-[#050914]'
                    : 'text-slate-600 hover:text-[#070D19] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="services-filter-indicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-white shadow-sm dark:bg-[#22D3EE]"
                  />
                ) : null}
                <span className="relative z-10">{item}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-12 space-y-10">
          {visibleServices.map((service, index) => {
            const reverse = index % 2 === 1;
            return (
              <EditorialReveal key={service.id}>
                <article className="group grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-[#0B5FFF]/35 dark:border-white/10 dark:bg-[#0B1120] lg:grid-cols-12">
                  {service.image ? (
                    <div
                      className={`h-64 overflow-hidden bg-slate-100 dark:bg-slate-900 lg:col-span-6 lg:h-auto lg:min-h-[360px] ${
                        reverse ? 'lg:order-2' : ''
                      }`}
                    >
                      <ResilientImage
                        src={service.image}
                        alt={service.imageAlt ?? service.title}
                        fallbackTitle={service.title}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </div>
                  ) : null}

                  <div
                    className={`flex flex-col justify-center p-7 sm:p-10 ${
                      service.image ? 'lg:col-span-6' : 'lg:col-span-12'
                    } ${reverse && service.image ? 'lg:order-1' : ''}`}
                  >
                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono text-[#0B5FFF] tabular-nums dark:text-[#22D3EE]">
                        {service.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{service.category}</span>
                    </div>

                    <h2 className="mt-3 font-display text-2xl font-bold tracking-[-0.025em] text-[#070D19] dark:text-white sm:text-3xl">
                      {service.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                      {service.description}
                    </p>

                    <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                      {service.highlights.map((highlight) => (
                        <li key={highlight} className="flex items-start gap-2.5">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#0B5FFF] dark:text-[#22D3EE]"
                            aria-hidden="true"
                          />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setEnquiryService(service)}
                        className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#070D19] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#0B5FFF] dark:bg-[#22D3EE] dark:text-[#050914] dark:hover:bg-white"
                      >
                        Enquire Now
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedService(service)}
                        className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-slate-300 bg-white px-5 text-xs font-semibold text-[#070D19] transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:bg-white/10"
                      >
                        Learn More
                      </button>
                    </div>
                  </div>
                </article>
              </EditorialReveal>
            );
          })}
        </div>

        {/* Contact CTA strip */}
        <div className="mt-16 flex flex-col items-start justify-between gap-5 rounded-2xl border border-slate-200 bg-[#F4F7FB] p-8 sm:flex-row sm:items-center dark:border-white/10 dark:bg-[#0B1120]">
          <div>
            <h2 className="font-display text-xl font-bold text-[#070D19] dark:text-white">
              Need help matching with the right DroneTV service?
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Speak with our team via the contact page or start in the guided
              assistant.
            </p>
          </div>
          <Link
            to="/contact"
            className="group inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#070D19] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0B5FFF] dark:bg-white dark:text-[#050914] dark:hover:bg-[#22D3EE] whitespace-nowrap"
          >
            <span>Contact Team</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </section>

      {/* Learn More Modal */}
      <AnimatePresence>
        {selectedService ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#050914]/70 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.24, ease: CINEMATIC_EASE }}
              className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-7 shadow-2xl dark:border-white/15 dark:bg-[#0B1120]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-[#0B5FFF] dark:text-[#22D3EE]">
                    {selectedService.number} · {selectedService.category}
                  </p>
                  <h3
                    id="service-modal-title"
                    className="mt-1.5 font-display text-2xl font-bold text-[#070D19] dark:text-white"
                  >
                    {selectedService.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  aria-label="Close service details"
                  className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {selectedService.description}
              </p>
              <ul className="mt-5 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {selectedService.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#0B5FFF] dark:text-[#22D3EE]"
                      aria-hidden="true"
                    />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  className="min-h-[40px] rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedService;
                    setSelectedService(null);
                    setEnquiryService(target);
                  }}
                  className="min-h-[40px] rounded-md bg-[#0B5FFF] px-5 text-sm font-semibold text-white hover:bg-[#0847C2] dark:bg-[#22D3EE] dark:text-[#050914] dark:hover:bg-white"
                >
                  Submit Enquiry
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Enquiry Modal */}
      <AnimatePresence>
        {enquiryService ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#050914]/70 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-enquiry-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.24, ease: CINEMATIC_EASE }}
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-7 shadow-2xl dark:border-white/15 dark:bg-[#0B1120]"
            >
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <h3
                    id="service-enquiry-title"
                    className="font-display text-lg font-bold text-[#070D19] dark:text-white"
                  >
                    Enquire: {enquiryService.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Saved directly to the DroneTV enquiry database.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEnquiryService(null)}
                  aria-label="Close enquiry modal"
                  className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <EnquiryForm
                source="Website"
                defaultUserType="Customer"
                defaultInterest={
                  enquiryService.title.includes('B2B')
                    ? 'B2B Marketplace & Directory Listing'
                    : enquiryService.title.includes('Media')
                      ? 'Media Channel & Industry Coverage'
                      : enquiryService.title
                }
              />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
