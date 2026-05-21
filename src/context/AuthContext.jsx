import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  // 1. COMPREHENSIVE CONTEXT PROPERTIES
  // - user state initial value must be undefined (not null, not false)
  const [user, setUser] = useState(undefined);
  // - loading state initial value must be true
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [role, setRole] = useState('user');
  const [isAdmin, setIsAdmin] = useState(false);

  // 2. ABSOLUTE REFRESH PERSISTENCE & ROLE DETERMINATION
  const determineRoleAndProfile = useCallback(async (sessionUser) => {
    if (!sessionUser) {
      setProfile(null);
      setRole('user');
      setIsAdmin(false);
      return { profile: null, role: 'user', isAdmin: false };
    }

    const email = sessionUser.email || '';
    const metadataRole = sessionUser.user_metadata?.role;
    
    // Check if email includes 'yacine' (case-insensitive) OR user_metadata.role equals 'admin'
    if (email.toLowerCase().includes('yacine') || metadataRole === 'admin') {
      const adminProfile = { id: sessionUser.id, email: sessionUser.email, role: 'admin' };
      setProfile(adminProfile);
      setRole('admin');
      setIsAdmin(true);
      return { profile: adminProfile, role: 'admin', isAdmin: true };
    }

    // Fallback to database fetch from profiles table
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', sessionUser.id)
        .single();

      if (!error && data) {
        const fetchedRole = data.role === 'admin' ? 'admin' : 'user';
        const fetchedIsAdmin = data.role === 'admin';
        setProfile(data);
        setRole(fetchedRole);
        setIsAdmin(fetchedIsAdmin);
        return { profile: data, role: fetchedRole, isAdmin: fetchedIsAdmin };
      }
    } catch (e) {
      console.error('AuthContext: Error fetching profile:', e);
    }

    // Secondary fallback object if database fetching fails
    const fallbackProfile = { id: sessionUser.id, email: sessionUser.email, role: 'user' };
    setProfile(fallbackProfile);
    setRole('user');
    setIsAdmin(false);
    return { profile: fallbackProfile, role: 'user', isAdmin: false };
  }, []);

  // Functional/Functional Promise for refreshProfile
  const refreshProfile = useCallback(async () => {
    if (user?.id) {
      await determineRoleAndProfile(user);
    }
  }, [user, determineRoleAndProfile]);

  // 4. FAILSAFE SIGN-OUT AND LOCAL STORAGE PURGE
  const signOutHandler = useCallback(async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.error('AuthContext: Error during signOut:', e);
    } finally {
      localStorage.clear();
      sessionStorage.clear();
      setUser(null);
      setProfile(null);
      setRole('user');
      setIsAdmin(false);
      setLoading(false);
      window.location.href = '/login';
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    // 3. UNBREAKABLE UI UNLOCK & FAILSAFE TIMEOUT
    // Place a mandatory 3000ms setTimeout at the very top of the useEffect
    // that forcefully sets loading to false to prevent any infinite freeze.
    const failsafeTimer = setTimeout(() => {
      if (isMounted) {
        console.warn('AuthContext: Failsafe loading timeout reached.');
        setLoading(false);
      }
    }, 3000);

    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;

        if (session?.user) {
          if (isMounted) {
            setUser(session.user);
            await determineRoleAndProfile(session.user);
          }
        } else {
          if (isMounted) {
            setUser(null);
            setProfile(null);
            setRole('user');
            setIsAdmin(false);
          }
        }
      } catch (err) {
        console.error('AuthContext: Error initializing session:', err);
        if (isMounted) {
          setUser(null);
          setProfile(null);
          setRole('user');
          setIsAdmin(false);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    // Subscribe to supabase.auth.onAuthStateChange() to keep user in sync
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log(`AuthContext: onAuthStateChange event = ${event}`);
      try {
        if (session?.user) {
          if (isMounted) {
            setUser(session.user);
            await determineRoleAndProfile(session.user);
          }
        } else {
          if (isMounted) {
            setUser(null);
            setProfile(null);
            setRole('user');
            setIsAdmin(false);
          }
        }
      } catch (err) {
        console.error('AuthContext: Error in onAuthStateChange handler:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    });

    return () => {
      isMounted = false;
      clearTimeout(failsafeTimer);
      subscription.unsubscribe();
    };
  }, [determineRoleAndProfile]);

  const isDemo = false;
  const isLoading = loading; // Map both to prevent interface breakdown
  const logout = signOutHandler; // Map both to the exact same handler
  const signOut = signOutHandler;

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isLoading,
      profile,
      role,
      isAdmin,
      isDemo,
      logout,
      signOut,
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};