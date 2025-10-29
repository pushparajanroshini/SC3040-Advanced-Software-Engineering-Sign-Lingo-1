"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { createClient } from '@supabase/supabase-js';
import { User } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Auto-login a real Supabase test user (frontend-only) to obtain a valid JWT
    if (process.env.NEXT_PUBLIC_AUTO_LOGIN_TEST_USER === 'true') {
      const autoLogin = async () => {
        try {
          const testEmail = process.env.NEXT_PUBLIC_TEST_EMAIL as string | undefined;
          const testPassword = process.env.NEXT_PUBLIC_TEST_PASSWORD as string | undefined;
          if (!testEmail || !testPassword) {
            setLoading(false);
            return;
          }

          const { data: sessionData } = await supabase.auth.getSession();
          if (sessionData?.session) {
            setUser(sessionData.session.user);
            setLoading(false);
            return;
          }

          const { data, error } = await supabase.auth.signInWithPassword({
            email: testEmail,
            password: testPassword,
          });
          if (error) {
            setUser(null);
          } else {
            setUser(data.user ?? null);
          }
        } catch {
          setUser(null);
        } finally {
          setLoading(false);
        }
      };
      autoLogin();
      return;
    }

    // Bypass Supabase auth in test mode
    if (process.env.NEXT_PUBLIC_TEST_MODE === 'true') {
      setUser({
        id: 'test-user-id',
        aud: 'authenticated',
        email: 'test@example.com',
        role: 'authenticated',
        app_metadata: {},
        user_metadata: {},
        created_at: new Date().toISOString(),
        confirmed_at: new Date().toISOString(),
        last_sign_in_at: new Date().toISOString(),
        phone: '',
        identities: [],
      } as User);
      setLoading(false);
      return;
    }

    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user ?? null);
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null);
        setLoading(false);

        // Only redirect on sign out, not on every auth state change
        if (event === 'SIGNED_OUT') {
          router.push('/');
        }
        // Removed automatic redirect to /main/progress to prevent constant redirects
      }
    );

    return () => subscription.unsubscribe();
  }, [router]);

  const signOut = async () => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      // Clear any local state
      setUser(null);
      
      // Redirect will be handled by onAuthStateChange
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    loading,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
