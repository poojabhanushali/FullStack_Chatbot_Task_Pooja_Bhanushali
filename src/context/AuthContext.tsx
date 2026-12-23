import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, logOut, signInWithGoogle } from '../lib/firebase.ts';
import {
  completeAdminLogin,
  fetchAuthProfile,
} from '../services/adminApi.ts';
import { ApiError, notifyServerLogout } from '../services/api.ts';
import type { AccountProfile } from '../types/index.ts';

interface AuthContextValue {
  firebaseUser: User | null;
  profile: AccountProfile | null;
  loading: boolean;
  error: string | null;
  loginWithGoogle: () => Promise<AccountProfile>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async (user: User | null) => {
    if (!user) {
      setProfile(null);
      setError(null);
      setLoading(false);
      return;
    }

    try {
      const account = await fetchAuthProfile();
      setProfile(account);
      setError(null);
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : 'Unable to verify your session right now.';
      setProfile(null);
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      void loadProfile(user);
    });
    return () => unsubscribe();
  }, [loadProfile]);

  const loginWithGoogle = useCallback(async (): Promise<AccountProfile> => {
    setError(null);
    await signInWithGoogle();
    try {
      const account = await completeAdminLogin();
      setProfile(account);
      return account;
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to sign in to the administrator dashboard.';
      setError(message);
      setProfile(null);
      if (err instanceof ApiError && err.status === 403) {
        await logOut();
      }
      throw new Error(message);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await notifyServerLogout();
    } catch {
      // Proceed with client sign-out regardless
    }
    await logOut();
    setProfile(null);
    setError(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    setLoading(true);
    await loadProfile(auth.currentUser);
  }, [loadProfile]);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        loading,
        error,
        loginWithGoogle,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider.');
  return ctx;
}
