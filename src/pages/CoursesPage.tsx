import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Info, X } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import {
  CINEMATIC_EASE,
  EditorialReveal,
  ImageMaskReveal,
  ScrollHeadline,
  WordReveal,
} from '../components/motion/MotionPrimitives.tsx';
import {
  TRAINING_PROGRAMS,
  type TrainingProgram,
} from '../data/droneTvContent.ts';

const CATEGORIES = [
  'All',
  'Pilot Operations',
  'Mapping & GIS',
  'Agriculture',
  'Hardware',
] as const;

export function CoursesPage() {
  const [searchParams] = useSearchParams();
  const highlight = searchParams.get('highlight');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [selectedProgram, setSelectedProgram] =
    useState<TrainingProgram | null>(
      () => TRAINING_PROGRAMS.find((p) => p.id === highlight) ?? null,
    );

  useEffect(() => {
    if (!highlight) return;
    const match = TRAINING_PROGRAMS.find((p) => p.id === highlight);
    if (match) setSelectedProgram(match);
  }, [highlight]);

  useEffect(() => {
    if (!selectedProgram) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedProgram(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProgram]);

  const visiblePrograms = useMemo(() => {
    if (category === 'All') return TRAINING_PROGRAMS;
    return TRAINING_PROGRAMS.filter((p) => p.category === category);
  }, [category]);

  return (
    <div className="bg-white dark:bg-[#050914]">
      {/* Split editorial hero */}
      <section className="border-b border-slate-200 bg-[#F4F7FB] py-14 dark:border-white/10 dark:bg-[#070C17] lg:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-medium tracking-[0.12em] text-[#0B5FFF] dark:text-[#22D3EE]">
              TRAINING &amp; WORKSHOPS
            </p>
            <WordReveal
              text="Build real capability in drone operations."
              className="mt-4 font-display text-[clamp(2.2rem,4.8vw,4rem)] font-bold leading-[1.05] tracking-[-0.03em] text-[#070D19] dark:text-white"
            />
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              DroneTV helps students and working professionals discover training
              pathways across piloting, aerial mapping, precision agriculture,
              and hardware maintenance.
            </p>
            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-xs leading-relaxed text-slate-600 dark:border-white/10 dark:bg-[#0B1120] dark:text-slate-300">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-[#0B5FFF] dark:text-[#22D3EE]"
                aria-hidden="true"
              />
              <p>
                Pricing, durations, batch schedules, and official certification
                details are confirmed directly by the coordinating team or
                partner institute after you register interest.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ImageMaskReveal className="h-72 rounded-2xl border border-slate-200 dark:border-white/10 sm:h-96">
              <ResilientImage
                src={TRAINING_PROGRAMS[0].image!}
                alt={TRAINING_PROGRAMS[0].imageAlt ?? TRAINING_PROGRAMS[0].title}
                fallbackTitle="DroneTV Training Workshops"
                className="h-full w-full object-cover"
              />
            </ImageMaskReveal>
          </div>
        </div>
      </section>

      {/* Programs list */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <ScrollHeadline
            text="Available learning tracks"
            className="font-display text-3xl font-bold tracking-[-0.025em] text-[#070D19] dark:text-white"
          />

          <div
            role="tablist"
            aria-label="Filter courses by category"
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
                  className={`relative min-h-[36px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'text-[#070D19] dark:text-[#050914]'
                      : 'text-slate-600 hover:text-[#070D19] dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="courses-filter-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-white shadow-sm dark:bg-[#22D3EE]"
                    />
                  ) : null}
                  <span className="relative z-10">{item}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 divide-y divide-slate-200 border-y border-slate-200 dark:divide-white/10 dark:border-white/10">
          {visiblePrograms.map((program, idx) => (
            <EditorialReveal key={program.id} delay={idx * 0.05}>
              <article className="grid grid-cols-1 gap-6 py-10 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-4">
                  <p className="font-mono text-xs text-[#0B5FFF] dark:text-[#22D3EE]">
                    0{idx + 1} · {program.category}
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-[#070D19] dark:text-white">
                    {program.title}
                  </h2>
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    For: {program.audience}
                  </p>
                </div>

                <div className="lg:col-span-5">
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {program.summary}
                  </p>
                  <ul className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                    {program.focusAreas.map((area) => (
                      <li key={area} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#0B5FFF] dark:text-[#22D3EE]"
                          aria-hidden="true"
                        />
                        <span>{area}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {program.note}
                  </p>
                </div>

                <div className="flex lg:col-span-3 lg:justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedProgram(program)}
                    className="group inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#070D19] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#0B5FFF] dark:bg-[#22D3EE] dark:text-[#050914] dark:hover:bg-white whitespace-nowrap"
                  >
                    <span>Register Interest</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </article>
            </EditorialReveal>
          ))}
        </div>
      </section>

      {/* Registration Interest Modal */}
      <AnimatePresence>
        {selectedProgram ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#050914]/70 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-enquiry-title"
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
                  <p className="font-mono text-xs text-[#0B5FFF] dark:text-[#22D3EE]">
                    {selectedProgram.category}
                  </p>
                  <h3
                    id="course-enquiry-title"
                    className="mt-1 font-display text-lg font-bold text-[#070D19] dark:text-white"
                  >
                    {selectedProgram.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProgram(null)}
                  aria-label="Close registration interest form"
                  className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <EnquiryForm
                source="Website"
                defaultUserType="Student"
                defaultInterest={selectedProgram.title}
                submitLabel="Submit Registration Interest"
              />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
