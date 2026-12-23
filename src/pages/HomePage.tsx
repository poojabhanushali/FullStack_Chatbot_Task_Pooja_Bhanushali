import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage.tsx';
import {
  CINEMATIC_EASE,
  EditorialReveal,
  ImageMaskReveal,
  MagneticWrap,
  ParallaxFrame,
  ScrollHeadline,
  SpotlightPanel,
  WordReveal,
} from '../components/motion/MotionPrimitives.tsx';
import {
  COMPANY_INFO,
  HERO_MEDIA,
  HOW_IT_WORKS_STEPS,
  SERVICES,
  TRAINING_PROGRAMS,
  WHY_DRONETV_POINTS,
} from '../data/droneTvContent.ts';

export function HomePage() {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImgY = useTransform(heroScroll, [0, 1], ['0%', '18%']);
  const heroImgScale = useTransform(heroScroll, [0, 1], [1.03, 1.12]);
  const heroTextY = useTransform(heroScroll, [0, 1], ['0%', '22%']);
  const heroOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.15]);

  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const activeTrack = TRAINING_PROGRAMS[activeTrackIndex];
  const activeStep = HOW_IT_WORKS_STEPS[activeStepIndex];

  return (
    <div className="bg-white dark:bg-[#050914]">
      {/* 1. CINEMATIC FULL-BLEED DARK HERO */}
      <section
        ref={heroRef}
        className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-[#050914] pt-24 pb-12 text-white sm:pb-16 lg:pb-20"
      >
        {/* Parallax aerial image layer */}
        <motion.div
          style={{ y: heroImgY, scale: heroImgScale }}
          className="absolute inset-0 z-0"
        >
          <ResilientImage
            src={HERO_MEDIA.image}
            alt={HERO_MEDIA.alt}
            fallbackTitle="DroneTV Aerial Ecosystem"
            loading="eager"
            fetchPriority="high"
            className="h-full w-full object-cover object-center"
          />
        </motion.div>

        {/* Measured atmospheric scrim for crisp WCAG AA+ contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 bg-gradient-to-t from-[#050914] via-[#050914]/65 to-[#050914]/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 bg-gradient-to-r from-[#050914]/85 via-[#050914]/35 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/4 z-10 h-96 w-96 rounded-full bg-[#22D3EE]/12 blur-[130px]"
        />

        {/* Lightweight animated SVG horizon contour linework */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 500"
          fill="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-auto w-full opacity-35"
        >
          <path
            d="M0 380 C 320 260, 620 460, 980 300 C 1220 200, 1360 280, 1440 240"
            stroke="url(#heroCyanLine)"
            strokeWidth="1"
            strokeDasharray="8 10"
            className="animate-contour-drift"
          />
          <path
            d="M0 430 C 420 330, 820 490, 1180 350 C 1320 295, 1390 320, 1440 310"
            stroke="rgba(148,163,184,0.3)"
            strokeWidth="1"
          />
          <defs>
            <linearGradient id="heroCyanLine" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="rgba(34,211,238,0)" />
              <stop offset="45%" stopColor="rgba(34,211,238,0.85)" />
              <stop offset="100%" stopColor="rgba(11,95,255,0)" />
            </linearGradient>
          </defs>
        </svg>

        {/* Foreground hero content */}
        <motion.div
          style={{ y: heroTextY, opacity: heroOpacity }}
          className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10"
        >
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: CINEMATIC_EASE }}
            className="font-mono text-xs font-medium tracking-[0.14em] text-[#22D3EE]"
          >
            DRONE · GIS · AI · ROBOTICS · INDIA
          </motion.p>

          <WordReveal
            text="SEE BEYOND THE ORDINARY."
            delay={0.12}
            className="mt-5 max-w-4xl font-display text-[clamp(2.65rem,7.2vw,6.25rem)] font-bold leading-[0.96] tracking-[-0.035em] text-white"
          />

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.42, ease: CINEMATIC_EASE }}
            className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg"
          >
            Explore the future of aerial technology, intelligent geospatial
            solutions, and professional drone training through one connected
            DroneTV platform.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.56, ease: CINEMATIC_EASE }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <MagneticWrap>
              <Link
                to="/contact"
                className="group inline-flex min-h-[48px] items-center gap-2 rounded-md bg-white px-6 text-sm font-semibold text-[#050914] transition-colors hover:bg-[#22D3EE] whitespace-nowrap"
              >
                <span>Submit Enquiry</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </MagneticWrap>

            <MagneticWrap strength={0.12}>
              <Link
                to="/chat"
                className="inline-flex min-h-[48px] items-center justify-center rounded-md border border-white/25 bg-white/5 px-6 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-[#22D3EE]/70 hover:bg-white/10 whitespace-nowrap"
              >
                Open Support Assistant
              </Link>
            </MagneticWrap>
          </motion.div>

          {/* Subtle scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="mt-14 flex items-center justify-between border-t border-white/15 pt-5 text-xs text-slate-400"
          >
            <span>{COMPANY_INFO.legalNote}</span>
            <a
              href="#overview"
              className="group inline-flex items-center gap-2 font-medium text-slate-300 transition-colors hover:text-[#22D3EE]"
            >
              <span>Scroll to explore</span>
              <ArrowDown
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-1"
                aria-hidden="true"
              />
            </a>
          </motion.div>
        </motion.div>
      </section>

      {/* 2. EDITORIAL BRAND INTRODUCTION (Bright contrast band) */}
      <section
        id="overview"
        className="relative border-b border-slate-200 bg-white bg-editorial-grid py-20 dark:border-white/10 dark:bg-[#070C17] sm:py-28"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-10">
          <EditorialReveal className="lg:col-span-4">
            <p className="font-mono text-xs font-medium tracking-[0.1em] text-[#0B5FFF] dark:text-[#22D3EE]">
              01. PLATFORM OVERVIEW
            </p>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              {COMPANY_INFO.city}
            </p>
          </EditorialReveal>

          <div className="lg:col-span-8">
            <ScrollHeadline
              text="India’s connected ecosystem for drones, geospatial mapping, precision agriculture, and robotics."
              className="font-display text-[clamp(1.85rem,3.6vw,3.15rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-[#070D19] dark:text-white"
            />
            <EditorialReveal delay={0.12} className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                DroneTV brings together aerial service providers, manufacturers,
                training institutes, startups, and students in one structured
                B2B directory and digital media platform.
              </p>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Every customer, partner, or student enquiry submitted on the
                site or inside the guided support assistant is validated,
                assigned a reference code, and routed directly to our team.
              </p>
            </EditorialReveal>
          </div>
        </div>
      </section>

      {/* 3. ASYMMETRIC SERVICES SHOWCASE (Editorial Light Band) */}
      <section className="border-b border-slate-200 bg-[#F4F7FB] py-20 dark:border-white/10 dark:bg-[#050914] sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs font-medium tracking-[0.1em] text-[#0B5FFF] dark:text-[#22D3EE]">
                02. SERVICES
              </p>
              <ScrollHeadline
                text="Core ecosystem capabilities"
                className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#070D19] dark:text-white sm:text-5xl"
              />
            </div>
            <Link
              to="/services"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#070D19] transition-colors hover:text-[#0B5FFF] dark:text-white dark:hover:text-[#22D3EE] whitespace-nowrap"
            >
              <span>View all services</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-12">
            {SERVICES.map((service, index) => {
              const spanClass =
                index === 0
                  ? 'md:col-span-7'
                  : index === 1
                    ? 'md:col-span-5'
                    : index === 2
                      ? 'md:col-span-5'
                      : 'md:col-span-7';

              return (
                <EditorialReveal
                  key={service.id}
                  delay={index * 0.06}
                  className={spanClass}
                >
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#0B5FFF]/40 hover:shadow-[0_24px_56px_-24px_rgba(7,13,25,0.16)] dark:border-white/10 dark:bg-[#0B1120] dark:hover:border-[#22D3EE]/40">
                    {service.image ? (
                      <div className="h-56 overflow-hidden border-b border-slate-200/80 bg-slate-100 dark:border-white/10 dark:bg-slate-900">
                        <ResilientImage
                          src={service.image}
                          alt={service.imageAlt ?? service.title}
                          fallbackTitle={service.title}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      </div>
                    ) : null}

                    <div className="flex flex-1 flex-col p-7">
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono tabular-nums text-[#0B5FFF] dark:text-[#22D3EE]">
                          {service.number}
                        </span>
                        <span>{service.category}</span>
                      </div>

                      <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em] text-[#070D19] dark:text-white">
                        {service.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {service.summary}
                      </p>

                      <div className="mt-auto pt-7">
                        <Link
                          to={`/services?highlight=${encodeURIComponent(service.id)}`}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#070D19] transition-colors group-hover:text-[#0B5FFF] dark:text-slate-100 dark:group-hover:text-[#22D3EE]"
                        >
                          <span>Explore service</span>
                          <ArrowUpRight
                            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </div>
                  </article>
                </EditorialReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. FULL-BLEED DARK AERIAL TECHNOLOGY STORYTELLING BAND */}
      <section className="relative overflow-hidden bg-[#050914] py-24 text-white sm:py-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-aerial-grid opacity-55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/4 top-0 h-80 w-80 rounded-full bg-[#0B5FFF]/20 blur-[120px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs font-medium tracking-[0.1em] text-[#22D3EE]">
                03. AERIAL PERSPECTIVE
              </p>
              <ScrollHeadline
                text="From farmland monitoring to corridor mapping."
                className="mt-4 font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl"
              />
              <EditorialReveal delay={0.1}>
                <p className="mt-5 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Aerial systems turn complex terrain into actionable data.
                  DroneTV connects project teams across India with specialists
                  operating in photogrammetry, LiDAR surveys, and precision
                  agricultural operations.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to="/services"
                    className="group inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#22D3EE] px-5 text-sm font-semibold text-[#050914] transition-colors hover:bg-white"
                  >
                    <span>Browse Directory Areas</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </EditorialReveal>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
              <ParallaxFrame
                offset={22}
                className="h-72 rounded-2xl border border-white/10 sm:h-96 sm:mt-10"
              >
                <ResilientImage
                  src={SERVICES[0].image!}
                  alt={SERVICES[0].imageAlt ?? SERVICES[0].title}
                  className="h-full w-full object-cover"
                />
              </ParallaxFrame>

              <ParallaxFrame
                offset={-22}
                className="h-72 rounded-2xl border border-white/10 sm:h-96"
              >
                <ResilientImage
                  src={SERVICES[1].image!}
                  alt={SERVICES[1].imageAlt ?? SERVICES[1].title}
                  className="h-full w-full object-cover"
                />
              </ParallaxFrame>
            </div>
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE TRAINING & COURSES SHOWCASE */}
      <section className="border-b border-slate-200 bg-white py-20 dark:border-white/10 dark:bg-[#070C17] sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs font-medium tracking-[0.1em] text-[#0B5FFF] dark:text-[#22D3EE]">
                04. TRAINING &amp; WORKSHOPS
              </p>
              <ScrollHeadline
                text="Pathways for future drone specialists"
                className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#070D19] dark:text-white sm:text-5xl"
              />
            </div>
            <Link
              to="/courses"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#070D19] transition-colors hover:text-[#0B5FFF] dark:text-white dark:hover:text-[#22D3EE] whitespace-nowrap"
            >
              <span>All training tracks</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="mt-14 grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            {/* Interactive track selector */}
            <div className="flex flex-col divide-y divide-slate-200 border-y border-slate-200 dark:divide-white/10 dark:border-white/10 lg:col-span-6">
              {TRAINING_PROGRAMS.map((program, idx) => {
                const isSelected = idx === activeTrackIndex;
                return (
                  <button
                    key={program.id}
                    type="button"
                    onClick={() => setActiveTrackIndex(idx)}
                    className={`group flex w-full items-start justify-between gap-4 py-6 text-left transition-colors ${
                      isSelected
                        ? 'text-[#070D19] dark:text-white'
                        : 'text-slate-500 hover:text-[#070D19] dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    <div>
                      <p className="font-mono text-[11px] tracking-[0.06em] text-[#0B5FFF] dark:text-[#22D3EE]">
                        0{idx + 1} · {program.category}
                      </p>
                      <h3 className="mt-1.5 font-display text-xl font-semibold tracking-[-0.02em]">
                        {program.title}
                      </h3>
                      <AnimatePresence initial={false}>
                        {isSelected ? (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.28, ease: CINEMATIC_EASE }}
                            className="overflow-hidden"
                          >
                            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                              {program.summary}
                            </p>
                            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B5FFF] dark:text-[#22D3EE]">
                              <span>Register interest in this track</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                    <ArrowUpRight
                      className={`mt-1 h-5 w-5 shrink-0 transition-transform duration-200 ${
                        isSelected
                          ? 'text-[#0B5FFF] dark:text-[#22D3EE] translate-x-0.5 -translate-y-0.5'
                          : 'opacity-40 group-hover:opacity-100'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {/* Live paired visual + detail panel */}
            <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-[#F4F7FB] dark:border-white/10 dark:bg-[#0B1120] lg:col-span-6">
              <ImageMaskReveal className="h-64 sm:h-80">
                <ResilientImage
                  src={TRAINING_PROGRAMS[0].image!}
                  alt={TRAINING_PROGRAMS[0].imageAlt ?? TRAINING_PROGRAMS[0].title}
                  className="h-full w-full object-cover"
                />
              </ImageMaskReveal>

              <div className="p-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTrack.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.24, ease: CINEMATIC_EASE }}
                  >
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Recommended for: {activeTrack.audience}
                    </p>
                    <ul className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                      {activeTrack.focusAreas.map((area) => (
                        <li key={area} className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="h-1 w-1 rounded-full bg-[#0B5FFF] dark:bg-[#22D3EE]"
                          />
                          <span>{area}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6">
                      <Link
                        to={`/courses?highlight=${encodeURIComponent(activeTrack.id)}`}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#070D19] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#0B5FFF] dark:bg-[#22D3EE] dark:text-[#050914] dark:hover:bg-white"
                      >
                        <span>Open Track Details</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. WHY DRONETV (Dark spotlight triptych) */}
      <section className="relative bg-[#050914] py-20 text-white sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium tracking-[0.1em] text-[#22D3EE]">
              05. WHY DRONETV
            </p>
            <ScrollHeadline
              text="Purpose-built for India’s aerial technology sector."
              className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl"
            />
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {WHY_DRONETV_POINTS.map((point, idx) => (
              <EditorialReveal key={point.title} delay={idx * 0.08}>
                <SpotlightPanel className="h-full rounded-2xl border border-white/10 bg-[#0B1120] p-8 transition-colors hover:border-[#22D3EE]/35">
                  <p className="font-mono text-xs text-[#22D3EE] tabular-nums">
                    0{idx + 1}
                  </p>
                  <h3 className="mt-5 font-display text-xl font-semibold text-white">
                    {point.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    {point.description}
                  </p>
                </SpotlightPanel>
              </EditorialReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. INTERACTIVE PROCESS SECTION */}
      <section className="border-b border-slate-200 bg-[#F4F7FB] py-20 dark:border-white/10 dark:bg-[#070C17] sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <p className="font-mono text-xs font-medium tracking-[0.1em] text-[#0B5FFF] dark:text-[#22D3EE]">
            06. PROCESS
          </p>
          <ScrollHeadline
            text="How enquiries move through the desk"
            className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#070D19] dark:text-white sm:text-5xl"
          />

          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const active = idx === activeStepIndex;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveStepIndex(idx)}
                  className={`relative rounded-xl border p-5 text-left transition-all duration-200 ${
                    active
                      ? 'border-[#0B5FFF] bg-white shadow-sm dark:border-[#22D3EE] dark:bg-[#0B1120]'
                      : 'border-slate-200 bg-white/50 text-slate-500 hover:border-slate-300 hover:bg-white dark:border-white/10 dark:bg-transparent dark:text-slate-400 dark:hover:bg-[#0B1120]/60'
                  }`}
                >
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active
                        ? 'text-[#0B5FFF] dark:text-[#22D3EE]'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {item.step}
                  </span>
                  <p className="mt-2 font-display text-sm font-semibold text-[#070D19] dark:text-white">
                    {item.title}
                  </p>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep.step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: CINEMATIC_EASE }}
              className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 dark:border-white/10 dark:bg-[#0B1120]"
            >
              <p className="font-mono text-xs text-[#0B5FFF] tabular-nums dark:text-[#22D3EE]">
                Step {activeStep.step}
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-[#070D19] dark:text-white">
                {activeStep.title}
              </h3>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {activeStep.description}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 8. FINAL ENQUIRY CTA & CONTACT DESK */}
      <section className="bg-white py-20 dark:bg-[#050914] sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <SpotlightPanel className="rounded-3xl border border-white/10 bg-[#050914] p-8 text-white sm:p-14">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <p className="font-mono text-xs font-medium tracking-[0.1em] text-[#22D3EE]">
                  07. START A CONVERSATION
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
                  Ready to connect with DroneTV?
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  Send a student, customer, or partnership enquiry directly to
                  our PostgreSQL-backed desk, or begin with our guided support
                  assistant.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <MagneticWrap>
                    <Link
                      to="/contact"
                      className="group inline-flex min-h-[46px] items-center gap-2 rounded-md bg-white px-6 text-sm font-semibold text-[#050914] transition-colors hover:bg-[#22D3EE]"
                    >
                      <span>Go to Contact Form</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </MagneticWrap>
                  <Link
                    to="/chat"
                    className="inline-flex min-h-[46px] items-center justify-center rounded-md border border-white/25 px-6 text-sm font-semibold text-white transition-colors hover:border-[#22D3EE] hover:text-[#22D3EE]"
                  >
                    Launch Assistant
                  </Link>
                </div>
              </div>

              <div className="space-y-4 border-t border-white/15 pt-6 text-sm text-slate-300 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                <div className="flex items-start gap-3">
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]"
                    aria-hidden="true"
                  />
                  <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-white">
                    {COMPANY_INFO.email}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <Phone
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]"
                    aria-hidden="true"
                  />
                  <a
                    href={COMPANY_INFO.phoneHref}
                    className="font-mono tabular-nums hover:text-white"
                  >
                    {COMPANY_INFO.phone}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]"
                    aria-hidden="true"
                  />
                  <span className="leading-relaxed text-slate-400">
                    {COMPANY_INFO.address}
                  </span>
                </div>
              </div>
            </div>
          </SpotlightPanel>
        </div>
      </section>
    </div>
  );
}
