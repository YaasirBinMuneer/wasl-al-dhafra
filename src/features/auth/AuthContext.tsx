import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services';
import type { SignInCredentials } from '@/services/contracts/auth';
import type { User } from '@/services/contracts/types';

interface AuthState {
  user: User | null;
  status: 'loading' | 'ready';
  signIn: (credentials: SignInCredentials) => Promise<User>;
  signOut: () => Promise<void>;
  /** Re-reads the signed-in user, e.g. after the customer edits their name. */
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready'>('loading');
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    authService
      .getCurrentUser()
      .then((current) => {
        if (active) setUser(current);
      })
      .catch(() => {
        /* no session available: treat as signed out */
      })
      .finally(() => {
        if (active) setStatus('ready');
      });
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (credentials: SignInCredentials) => {
    const next = await authService.signIn(credentials);
    queryClient.clear();
    setUser(next);
    return next;
  }, [queryClient]);

  const signOut = useCallback(async () => {
    await authService.signOut();
    queryClient.clear();
    setUser(null);
  }, [queryClient]);

  const refreshUser = useCallback(async () => {
    setUser(await authService.getCurrentUser());
  }, []);

  const value = useMemo(() => ({ user, status, signIn, signOut, refreshUser }), [user, status, signIn, signOut, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
