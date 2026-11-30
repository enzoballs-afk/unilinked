import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  isSupabaseConfigured,
  requireSupabase,
  supabase,
} from '../lib/supabase';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isConfigured: boolean;
  signUp: (params: {
    email: string;
    password: string;
    fullName: string;
    username: string;
    cardUid?: string;
  }) => Promise<{ needsEmailConfirmation: boolean }>;
  signIn: (email: string, password: string) => Promise<User | null>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  updateAccountMetadata: (params: {
    fullName?: string;
    email?: string;
  }) => Promise<{ emailConfirmationSent: boolean }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        if (!mounted) return;
        setSession(nextSession ?? null);
        setUser(nextSession?.user ?? null);
        setLoading(false);
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signUp = useCallback(
    async ({
      email,
      password,
      fullName,
      username,
      cardUid,
    }: {
      email: string;
      password: string;
      fullName: string;
      username: string;
      cardUid?: string;
    }) => {
      const sb = requireSupabase();
      const redirectTo = `${window.location.origin}/dashboard`;
      const cleanCardUid = cardUid?.trim().toUpperCase();
      const { data, error } = await sb.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: redirectTo,
          data: {
            full_name: fullName.trim(),
            username: username.trim().toLowerCase(),
            ...(cleanCardUid ? { card_uid: cleanCardUid } : {}),
          },
        },
      });

      if (error) throw error;
      return {
        needsEmailConfirmation: !data.session,
      };
    },
    []
  );

  const signIn = useCallback(async (email: string, password: string) => {
    const sb = requireSupabase();
    const { data, error } = await sb.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
    return data.user ?? null;
  }, []);

  const signOut = useCallback(async () => {
    const sb = requireSupabase();
    const { error } = await sb.auth.signOut();
    if (error) throw error;
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    const sb = requireSupabase();
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    const sb = requireSupabase();
    const { error } = await sb.auth.updateUser({
      password: newPassword,
    });
    if (error) throw error;
  }, []);

  const updateAccountMetadata = useCallback(
    async ({ fullName, email }: { fullName?: string; email?: string }) => {
      const sb = requireSupabase();
      const payload: {
        email?: string;
        data?: { full_name?: string };
      } = {};

      if (fullName !== undefined) {
        payload.data = { full_name: fullName.trim() };
      }
      const trimmedEmail = email?.trim();
      const emailChanged = Boolean(trimmedEmail && trimmedEmail !== user?.email);
      if (emailChanged && trimmedEmail) {
        payload.email = trimmedEmail;
      }

      const { error } = await sb.auth.updateUser(payload);
      if (error) throw error;

      return { emailConfirmationSent: emailChanged };
    },
    [user?.email]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      loading,
      isConfigured: isSupabaseConfigured,
      signUp,
      signIn,
      signOut,
      sendPasswordReset,
      updatePassword,
      updateAccountMetadata,
    }),
    [
      user,
      session,
      loading,
      signUp,
      signIn,
      signOut,
      sendPasswordReset,
      updatePassword,
      updateAccountMetadata,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
