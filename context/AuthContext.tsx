import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole, UserStatus } from '../types';
import { supabase } from '../src/supabase';
import { Session } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  login: (email: string, password: string) => Promise<{ error: any }>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (userId: string): Promise<{ success: boolean; data?: User }> => {
    try {
      console.log('[Auth] Querying user profile:', userId);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.error('[Auth] Database fetch failed:', error.message);
        return { success: false };
      }

      if (data) {
        const mappedUser: User = {
          id: data.id,
          name: data.full_name,
          role: data.role as UserRole,
          branch: data.branch_id,
          email: data.email || '',
          status: data.status as UserStatus,
          lastLogin: data.last_login
        };
        return { success: true, data: mappedUser };
      }
      return { success: false };
    } catch (err) {
      console.error('[Auth] Exception in fetchProfile:', err);
      return { success: false };
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        console.log('[Auth] Initializing session check...');
        const { data: { session: initialSession } } = await supabase.auth.getSession();

        if (mounted) {
          setSession(initialSession);
          if (initialSession) {
            const profile = await fetchProfile(initialSession.user.id);
            if (profile.success && profile.data) {
              setUser(profile.data);
            }
          }
        }
      } catch (err) {
        console.error('[Auth] Bootstrap error:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      console.log('[Auth] Auth Event Triggered:', event);

      if (mounted) {
        setSession(currentSession);
        if (currentSession) {
          // Trigger profile fetch in background
          fetchProfile(currentSession.user.id).then(result => {
            if (mounted && result.success && result.data) {
              setUser(result.data);
            }
          });
        } else {
          setUser(null);
        }
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const login = async (email: string, password: string) => {
    try {
      console.log('[Auth] Login request received.');
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) return { error };

      // We don't wait for profile here. onAuthStateChange will handle it.
      // This ensures the login button returns control immediately.
      return { error: null };
    } catch (err: any) {
      console.error('[Auth] Login exception:', err);
      return { error: { message: err.message || 'Network communication fault' } };
    }
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
    } catch (err) {
      console.error('[Auth] Signout failed:', err);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      session,
      login,
      logout,
      isAuthenticated: !!session, // AUTH IS BASED ON SESSION, NOT PROFILE
      loading
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
