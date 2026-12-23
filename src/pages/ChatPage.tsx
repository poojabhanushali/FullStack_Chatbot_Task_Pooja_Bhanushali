import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Mail } from 'lucide-react';
import { ChatbotPanel } from '../components/ChatbotWidget.tsx';
import {
  EditorialReveal,
  SpotlightPanel,
  WordReveal,
} from '../components/motion/MotionPrimitives.tsx';
import { INITIAL_QUICK_REPLIES } from '../services/chatbotEngine.ts';

export function ChatPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F4F7FB] dark:bg-[#050914]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Midnight editorial guide rail */}
          <aside className="lg:col-span-4">
            <SpotlightPanel className="rounded-2xl bg-[#050914] p-7 text-white border border-white/10 sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-aerial-grid opacity-45"
              />

              <div className="relative z-10 space-y-7">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#22D3EE]">
                    Guided Support Desk
                  </p>
                  <WordReveal
                    as="h1"
                    text="DroneTV Assistant"
                    delay={0.05}
                    className="mt-3 font-display text-3xl font-bold leading-[1.08] tracking-tight text-white"
                  />
                  <p className="mt-3.5 text-sm leading-relaxed text-slate-300">
                    Explore services, training pathways, registration steps, and
                    verified contact details. This assistant runs on a curated
                    rule-based knowledge engine so answers remain accurate and
                    consistent.
                  </p>
                </div>

                <div className="border-t border-white/10 pt-6">
                  <div className="flex items-center gap-2 text-white">
                    <Compass
                      className="h-4 w-4 text-[#22D3EE]"
                      aria-hidden="true"
                    />
                    <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-300">
                      Supported Topics
                    </h2>
                  </div>

                  <ul className="mt-4 divide-y divide-white/10 text-xs text-slate-300">
                    {INITIAL_QUICK_REPLIES.map((item, idx) => (
                      <li
                        key={item.id}
                        className="flex items-center gap-3 py-2.5"
                      >
                        <span className="font-mono text-[10px] tabular-nums text-[#22D3EE]/80">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{item.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-white/10 pt-6">
                  <div className="flex items-start gap-3">
                    <Mail
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs leading-relaxed text-slate-400">
                        Prefer a standalone form? Submit your details directly
                        through the contact page.
                      </p>
                      <Link
                        to="/contact"
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#22D3EE] hover:text-white transition-colors"
                      >
                        <span>Open Contact Page</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </SpotlightPanel>
          </aside>

          {/* Right: Full-page assistant surface */}
          <div className="lg:col-span-8">
            <EditorialReveal y={16}>
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-900/5 dark:border-white/10 dark:shadow-black/30">
                <ChatbotPanel variant="page" />
              </div>
            </EditorialReveal>
          </div>
        </div>
      </div>
    </div>
  );
}
