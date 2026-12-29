import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, requireSupabase, supabase } from '@/lib/supabase';
import { normalizeError } from '@/utils/errors';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProfileLoading, setIsProfileLoading] = useState(false);

  const fetchOrCreateProfile = useCallback(async (authUser) => {
    if (!authUser || !supabase) {
      setProfile(null);
      return null;
    }

    setIsProfileLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setProfile(data);
        return data;
      }

      // Fallback profile creation if database trigger wasn't installed yet
      const emailPrefix = authUser.email?.split('@')[0] || 'listener';
      const fallbackProfile = {
        id: authUser.id,
        username: `${emailPrefix.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase() || 'user'}_${authUser.id.slice(0, 5)}`,
        display_name:
          authUser.user_metadata?.display_name ||
          authUser.user_metadata?.full_name ||
          authUser.user_metadata?.name ||
          emailPrefix,
        avatar_url:
          authUser.user_metadata?.avatar_url ||
          authUser.user_metadata?.picture ||
          '',
        bio: '',
        favorite_genres: [],
      };

      const { data: inserted, error: insertError } = await supabase
        .from('profiles')
        .upsert(fallbackProfile, { onConflict: 'id' })
        .select()
        .single();

      if (insertError) throw insertError;
      setProfile(inserted);
      return inserted;
    } catch (err) {
      console.error('Profile sync warning:', err);
      return null;
    } finally {
      setIsProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    let initialResolved = false;

    async function initAuth() {
      if (!isSupabaseConfigured || !supabase) {
        if (active) setIsLoading(false);
        return;
      }

      try {
        const {
          data: { session: currentSession },
          error,
        } = await supabase.auth.getSession();

        if (error) throw error;
        if (!active) return;

        initialResolved = true;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);

        if (currentSession?.user) {
          await fetchOrCreateProfile(currentSession.user);
        }
      } catch (err) {
        console.error('Failed to restore session:', err);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    initAuth();

    if (!supabase) return undefined;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      if (event === 'INITIAL_SESSION' && initialResolved) return;

      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (nextSession?.user) {
        fetchOrCreateProfile(nextSession.user);
      } else {
        setProfile(null);
      }
      setIsLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [fetchOrCreateProfile]);

  const signUp = useCallback(async ({ email, password, displayName, username }) => {
    const client = requireSupabase();
    const redirectTo = `${window.location.origin}/auth/callback`;

    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectTo,
        data: {
          display_name: displayName?.trim() || email.split('@')[0],
          username: username?.trim().toLowerCase() || undefined,
        },
      },
    });

    if (error) throw new Error(normalizeError(error));
    return data;
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    const client = requireSupabase();
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw new Error(normalizeError(error));
    return data;
  }, []);

  const signInWithOAuth = useCallback(async (provider) => {
    const client = requireSupabase();
    const { data, error } = await client.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        ...(provider === 'google'
          ? { queryParams: { access_type: 'offline', prompt: 'select_account' } }
          : {}),
      },
    });
    if (error) throw new Error(normalizeError(error));
    return data;
  }, []);

  const resetPassword = useCallback(async (email) => {
    const client = requireSupabase();
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback`,
    });
    if (error) throw new Error(normalizeError(error));
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(normalizeError(error));
    setSession(null);
    setUser(null);
    setProfile(null);
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      const client = requireSupabase();
      if (!user) throw new Error('You must be signed in to update your profile.');

      const payload = {
        id: user.id,
        ...updates,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await client
        .from('profiles')
        .upsert(payload, { onConflict: 'id' })
        .select()
        .single();

      if (error) throw new Error(normalizeError(error));
      setProfile(data);
      return data;
    },
    [user]
  );

  const refreshProfile = useCallback(() => {
    if (!user) return Promise.resolve(null);
    return fetchOrCreateProfile(user);
  }, [user, fetchOrCreateProfile]);

  const value = useMemo(
    () => ({
      session,
      user,
      profile,
      isAuthenticated: Boolean(user),
      isLoading,
      isProfileLoading,
      isSupabaseConfigured,
      signUp,
      signIn,
      signInWithOAuth,
      resetPassword,
      signOut,
      updateProfile,
      refreshProfile,
    }),
    [
      session,
      user,
      profile,
      isLoading,
      isProfileLoading,
      signUp,
      signIn,
      signInWithOAuth,
      resetPassword,
      signOut,
      updateProfile,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
