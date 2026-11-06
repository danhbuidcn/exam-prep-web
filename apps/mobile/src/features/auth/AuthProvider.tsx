import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { setUnauthorizedHandler } from '@/lib/api';
import { supabase } from '@/lib/supabase';

type AuthState = { session: Session | null; loading: boolean; signOut: () => Promise<void> };

const AuthContext = createContext<AuthState>({ session: null, loading: true, signOut: async () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthState>(() => {
    const signOut = async () => {
      await supabase.auth.signOut();
    };
    return { session, loading, signOut };
  }, [session, loading]);

  // A 401 from the API means the token is no longer valid: drop the session.
  useEffect(() => {
    setUnauthorizedHandler(() => void value.signOut());
    return () => setUnauthorizedHandler(undefined);
  }, [value]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
