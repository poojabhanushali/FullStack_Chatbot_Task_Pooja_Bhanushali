import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.tsx';
import { CINEMATIC_EASE } from './motion/MotionPrimitives.tsx';

const NAV_LINKS = [
  { to: '/services', label: 'Services' },
  { to: '/courses', label: 'Training' },
  { to: '/chat', label: 'Assistant' },
  { to: '/contact', label: 'Contact' },
  { to: '/admin', label: 'Admin' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const overDarkHero =
    (location.pathname === '/' || location.pathname === '/services') &&
    !scrolled &&
    !mobileOpen;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-40 transition-all duration-300 ${
        overDarkHero
          ? 'border-b border-white/10 bg-[#050914]/35 backdrop-blur-md text-white'
          : 'border-b border-slate-200/80 bg-white/90 backdrop-blur-md text-[#070D19] dark:border-slate-800/80 dark:bg-[#050914]/90 dark:text-white'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-10">
        {/* Zone 1: Clean single-line wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="font-display text-lg font-bold tracking-[-0.03em] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] rounded"
        >
          DroneTV
        </Link>

        {/* Zone 2: 5 concise single-line navigation links with shared layout underline */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-[13px] font-medium"
        >
          {NAV_LINKS.map((item) => {
            const active =
              location.pathname === item.to ||
              (item.to !== '/' && location.pathname.startsWith(item.to));

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  overDarkHero
                    ? active
                      ? 'text-white'
                      : 'text-slate-300 hover:text-white'
                    : active
                      ? 'text-[#070D19] dark:text-white'
                      : 'text-slate-600 hover:text-[#070D19] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {item.label}
                {active ? (
                  <motion.span
                    layoutId="dronetv-nav-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className={`absolute -bottom-[19px] left-0 right-0 h-[2px] ${
                      overDarkHero ? 'bg-[#22D3EE]' : 'bg-[#0B5FFF] dark:bg-[#22D3EE]'
                    }`}
                  />
                ) : null}
              </NavLink>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (desktop) + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/contact"
            className={`group hidden md:inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] ${
              overDarkHero
                ? 'bg-white text-[#050914] hover:bg-[#22D3EE] hover:text-[#050914]'
                : 'bg-[#070D19] text-white hover:bg-[#0B5FFF] dark:bg-white dark:text-[#050914] dark:hover:bg-[#22D3EE]'
            }`}
          >
            <span>Enquire Now</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`inline-flex md:hidden h-10 w-10 items-center justify-center rounded-md border transition-colors ${
              overDarkHero
                ? 'border-white/20 text-white hover:bg-white/10'
                : 'border-slate-200 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Animated mobile drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: CINEMATIC_EASE }}
            className="md:hidden border-t border-slate-200 bg-white text-[#070D19] shadow-xl dark:border-slate-800 dark:bg-[#070C17] dark:text-white"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-5"
            >
              {NAV_LINKS.map((item, idx) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.2 }}
                >
                  <NavLink
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex min-h-[46px] items-center justify-between rounded-md px-3 text-base font-medium transition-colors ${
                        isActive
                          ? 'bg-slate-100 text-[#0B5FFF] dark:bg-slate-800/80 dark:text-[#22D3EE]'
                          : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/50'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-4 w-4 opacity-50" aria-hidden="true" />
                  </NavLink>
                </motion.div>
              ))}

              <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md px-3 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {theme === 'light' ? (
                    <>
                      <Moon className="h-4 w-4" aria-hidden="true" />
                      <span>Dark Mode</span>
                    </>
                  ) : (
                    <>
                      <Sun className="h-4 w-4" aria-hidden="true" />
                      <span>Light Mode</span>
                    </>
                  )}
                </button>

                <Link
                  to="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#0B5FFF] px-5 text-sm font-semibold text-white hover:bg-[#0847C2]"
                >
                  Enquire Now
                </Link>
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
