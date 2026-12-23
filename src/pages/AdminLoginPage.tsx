import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Loader2, ShieldCheck } from 'lucide-react';
import heroDroneImg from '../assets/images/hero_drone_survey_1798015441049.jpg';
import { CINEMATIC_EASE, WordReveal } from '../components/motion/MotionPrimitives.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';

export function AdminLoginPage() {
  const { firebaseUser, profile, loading, error, loginWithGoogle } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [signingIn, setSigningIn] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  if (!loading && firebaseUser && profile?.isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    setLocalError(null);
    try {
      await loginWithGoogle();
      showToast('success', 'Signed in', 'Welcome to the DroneTV admin console.');
      navigate('/admin', { replace: true });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to complete sign-in. Please try again.';
      setLocalError(msg);
      showToast('error', 'Sign-in failed', msg);
    } finally {
      setSigningIn(false);
    }
  };

  const displayError = localError ?? error;

  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#F4F7FB] dark:bg-[#050914] lg:grid-cols-12">
      {/* Desktop Left: Cinematic Aerial Visual Panel */}
      <div className="relative hidden overflow-hidden bg-[#050914] lg:col-span-6 lg:flex lg:flex-col lg:justify-between xl:col-span-7">
        <img
          src={heroDroneImg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-[#050914] via-[#050914]/75 to-[#050914]/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-aerial-grid opacity-40"
        />

        {/* Subtle precision reticle linework */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 800"
          fill="none"
          className="pointer-events-none absolute -right-32 top-1/2 h-[640px] w-[640px] -translate-y-1/2 opacity-20"
        >
          <circle
            cx="400"
            cy="400"
            r="200"
            stroke="#22D3EE"
            strokeWidth="0.9"
            strokeDasharray="6 10"
          />
          <circle
            cx="400"
            cy="400"
            r="300"
            stroke="#0B5FFF"
            strokeWidth="0.7"
          />
          <line
            x1="400"
            y1="80"
            x2="400"
            y2="720"
            stroke="#22D3EE"
            strokeWidth="0.5"
            strokeDasharray="4 12"
          />
          <line
            x1="80"
            y1="400"
            x2="720"
            y2="400"
            stroke="#22D3EE"
            strokeWidth="0.5"
            strokeDasharray="4 12"
          />
        </svg>

        <div className="relative z-10 p-10 xl:p-14">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white"
          >
            <span className="inline-block h-2 w-2 rounded-sm bg-[#22D3EE]" aria-hidden="true" />
            <span>DroneTV</span>
          </Link>
        </div>

        <div className="relative z-10 max-w-xl p-10 xl:p-14">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#22D3EE]">
            Operations &amp; Lead Console
          </p>
          <WordReveal
            as="h1"
            text="Centralized command for every enquiry."
            delay={0.08}
            className="mt-4 font-display text-4xl font-bold leading-[1.06] tracking-tight text-white xl:text-5xl"
          />
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.32, ease: CINEMATIC_EASE }}
            className="mt-5 text-sm leading-relaxed text-slate-300"
          >
            Review customer and student submissions, update follow-up statuses,
            inspect live PostgreSQL breakdowns, and manage coordinator notes
            from a protected workspace.
          </motion.p>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 px-10 py-6 font-mono text-[11px] text-slate-400 xl:px-14">
          <span>Server-verified role access</span>
          <span>PostgreSQL persistent store</span>
        </div>
      </div>

      {/* Right: Clean Sign-In Panel */}
      <div className="flex min-h-screen flex-col items-center justify-center px-6 py-12 sm:px-10 lg:col-span-6 xl:col-span-5">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: CINEMATIC_EASE }}
          className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-900/5 sm:p-10 dark:border-white/10 dark:bg-[#0B1120] dark:shadow-black/30"
        >
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="font-display text-lg font-bold tracking-tight text-[#070D19] dark:text-white lg:hidden"
            >
              DroneTV
            </Link>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[#0B5FFF] dark:border-white/10 dark:bg-white/5 dark:text-[#22D3EE]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>

          <div className="mt-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#0B5FFF] dark:text-[#22D3EE]">
              Restricted Access
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#070D19] dark:text-white">
              Administrator Sign In
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Sign in with your authorized Google account to access the DroneTV
              enquiry dashboard.
            </p>
          </div>

          {displayError ? (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              {displayError}
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => void handleGoogleLogin()}
            disabled={signingIn || loading}
            className="group mt-7 inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#0B5FFF] px-5 text-sm font-semibold text-white hover:bg-[#0847C2] disabled:opacity-60 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5FFF] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B1120]"
          >
            {signingIn ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : null}
            <span>
              {signingIn ? 'Verifying account...' : 'Sign in with Google'}
            </span>
            {!signingIn ? (
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            ) : null}
          </button>

          <p className="mt-5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Public registration is disabled. Administrator permissions are
            verified on the server against PostgreSQL on every request.
          </p>

          <div className="mt-7 border-t border-slate-200 pt-5 dark:border-white/10">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#070D19] dark:text-slate-400 dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to DroneTV website</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
