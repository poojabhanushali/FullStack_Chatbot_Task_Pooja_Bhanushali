import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useRef, type MouseEvent, type ReactNode } from 'react';

export const CINEMATIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Hairline scroll progress bar pinned to the very top of the viewport.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX, transformOrigin: '0% 50%' }}
      aria-hidden="true"
      className="fixed left-0 right-0 top-0 z-50 h-[2px] bg-gradient-to-r from-[#0B5FFF] via-[#22D3EE] to-[#0B5FFF] pointer-events-none"
    />
  );
}

/**
 * Masked word-by-word headline entrance with staggered settle.
 */
export function WordReveal({
  text,
  className = '',
  delay = 0,
  as = 'h1',
}: {
  text: string;
  className?: string;
  delay?: number;
  as?: 'h1' | 'h2' | 'h3';
}) {
  const words = text.split(' ');
  const Tag = as;

  return (
    <Tag className={className}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-top mr-[0.26em] last:mr-0"
        >
          <motion.span
            className="inline-block"
            initial={{ y: '108%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: 0.72,
              delay: delay + index * 0.06,
              ease: CINEMATIC_EASE,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Scroll-triggered masked heading reveal for below-the-fold editorial titles.
 */
export function ScrollHeadline({
  text,
  className = '',
  as = 'h2',
}: {
  text: string;
  className?: string;
  as?: 'h2' | 'h3';
}) {
  const words = text.split(' ');
  const Tag = as;

  return (
    <Tag className={className}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-top mr-[0.25em] last:mr-0"
        >
          <motion.span
            className="inline-block"
            initial={{ y: '105%', opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              duration: 0.6,
              delay: Math.min(index * 0.045, 0.36),
              ease: CINEMATIC_EASE,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Smooth scroll-triggered vertical reveal for editorial blocks and cards.
 */
export function EditorialReveal({
  children,
  className = '',
  delay = 0,
  y = 22,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.65, delay, ease: CINEMATIC_EASE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-linked image reveal with subtle vertical parallax depth.
 */
export function ParallaxFrame({
  children,
  className = '',
  offset = 30,
}: {
  children: ReactNode;
  className?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={{ y }}
        className="h-[calc(100%+60px)] w-full -mt-[30px]"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Cinematic mask reveal wrapper for feature photography.
 */
export function ImageMaskReveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={`overflow-hidden ${className}`}
      initial={{ opacity: 0, scale: 1.04 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.85, delay, ease: CINEMATIC_EASE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle magnetic pointer wrapper for desktop primary buttons only.
 */
export function MagneticWrap({
  children,
  className = '',
  strength = 0.18,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20 });
  const springY = useSpring(y, { stiffness: 260, damping: 20 });

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle cursor-tracking spotlight surface for dark storytelling panels.
 */
export function SpotlightPanel({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const spotX = useMotionValue(-300);
  const spotY = useMotionValue(-300);

  const background = useTransform(
    [spotX, spotY],
    ([x, y]) =>
      `radial-gradient(420px circle at ${x}px ${y}px, rgba(34, 211, 238, 0.11), transparent 65%)`,
  );

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) {
      return;
    }
    const rect = ref.current.getBoundingClientRect();
    spotX.set(event.clientX - rect.left);
    spotY.set(event.clientY - rect.top);
  };

  const handleLeave = () => {
    spotX.set(-300);
    spotY.set(-300);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative overflow-hidden ${className}`}
    >
      <motion.div
        aria-hidden="true"
        style={{ background }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
