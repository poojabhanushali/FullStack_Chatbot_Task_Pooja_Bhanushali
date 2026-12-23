import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import type { ReactNode } from 'react';

export function ProtectedAdminRoute({ children }: { children: ReactNode }) {
  const { firebaseUser, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7FB] text-slate-600 dark:bg-[#050914] dark:text-slate-300">
        <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.16em]">
          <Loader2
            className="h-4 w-4 animate-spin text-[#0B5FFF] dark:text-[#22D3EE]"
            aria-hidden="true"
          />
          <span>Verifying administrator session</span>
        </div>
      </div>
    );
  }

  if (!firebaseUser || !profile?.isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return <>{children}</>;
}
