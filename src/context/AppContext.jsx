import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [darkMode, setDarkMode] = useState(false);
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ── Listen for Supabase auth state changes ──
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) buildUserProfile(session.user);
      setAuthLoading(false);
    });

    // Subscribe to future auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) buildUserProfile(session.user);
      else setUser(null);
    });

    return () => subscription.unsubscribe();
  }, []);

  function buildUserProfile(supabaseUser) {
    const meta = supabaseUser.user_metadata || {};
    setUser({
      id: supabaseUser.id,
      email: supabaseUser.email,
      name: meta.full_name || meta.name || `${meta.first_name || ''} ${meta.last_name || ''}`.trim() || supabaseUser.email?.split('@')[0] || 'Traveller',
      firstName: meta.first_name || meta.given_name || meta.full_name?.split(' ')[0] || 'Traveller',
      avatar: meta.avatar_url || meta.picture || null,
      city: meta.city || '',
      country: meta.country || '',
    });
  }

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      return next;
    });
  };

  // ── Email / Password Login ──
  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { success: false, error: error.message };
    return { success: true, data };
  };

  // ── Email / Password Register ──
  const register = async (email, password, firstName, lastName) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
          full_name: `${firstName} ${lastName}`.trim(),
        },
      },
    });
    if (error) return { success: false, error: error.message };
    // If email confirmation is disabled in Supabase, user is immediately logged in
    return { success: true, data, needsConfirmation: !data.session };
  };

  // ── Google OAuth Login ──
  const loginWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  };

  // ── Password Reset ──
  const resetPassword = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  };

  // ── Logout ──
  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  };

  const isLoggedIn = !!session;

  return (
    <AppContext.Provider value={{
      darkMode, toggleDarkMode,
      user, session, isLoggedIn, authLoading,
      login, register, loginWithGoogle, resetPassword, logout,
      sidebarOpen, setSidebarOpen,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
