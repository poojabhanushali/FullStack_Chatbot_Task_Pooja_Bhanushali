import { Link } from 'react-router-dom';
import { ArrowUpRight, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.tsx';
import { COMPANY_INFO } from '../data/droneTvContent.ts';

export function Footer() {
  const { theme, toggleTheme } = useTheme();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#050914] text-slate-300">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-aerial-grid opacity-45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[600px] -translate-x-1/2 rounded-full bg-[#0B5FFF]/15 blur-[100px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-16 sm:px-6 lg:px-10 lg:pt-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link
              to="/"
              className="font-display text-2xl font-bold tracking-[-0.03em] text-white"
            >
              {COMPANY_INFO.brand}
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              {COMPANY_INFO.tagline} A unified enquiry platform connecting
              enterprises, service providers, training institutes, and learners.
            </p>
            <p className="mt-5 text-xs text-slate-500">
              {COMPANY_INFO.legalNote}
            </p>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold tracking-[0.08em] text-slate-400">
              Navigation
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              {[
                { to: '/services', label: 'Services' },
                { to: '/courses', label: 'Training & Workshops' },
                { to: '/chat', label: 'Support Assistant' },
                { to: '/contact', label: 'Contact & Enquiry' },
                { to: '/admin', label: 'Admin Dashboard' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-1.5 text-slate-300 transition-colors hover:text-[#22D3EE]"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h2 className="text-xs font-semibold tracking-[0.08em] text-slate-400">
              Contact Desk
            </h2>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <p>
                <a
                  href={`mailto:${COMPANY_INFO.email}`}
                  className="transition-colors hover:text-[#22D3EE]"
                >
                  {COMPANY_INFO.email}
                </a>
              </p>
              <p>
                <a
                  href={COMPANY_INFO.phoneHref}
                  className="font-mono tabular-nums transition-colors hover:text-[#22D3EE]"
                >
                  {COMPANY_INFO.phone}
                </a>
              </p>
              <p className="leading-relaxed text-slate-400">
                {COMPANY_INFO.address}
              </p>
              <p className="pt-1">
                <a
                  href={COMPANY_INFO.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#22D3EE] transition-colors hover:text-white"
                >
                  <span>Visit dronetv.in</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            © {year} {COMPANY_INFO.brand}. All rights reserved.
          </p>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex w-fit items-center gap-2 rounded-md border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[#22D3EE]/60 hover:bg-white/10 hover:text-white"
          >
            {theme === 'light' ? (
              <>
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Switch to dark mode</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Switch to light mode</span>
              </>
            )}
          </button>
        </div>
      </div>
    </footer>
  );
}
