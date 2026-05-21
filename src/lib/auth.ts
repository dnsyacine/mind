import { supabase } from './supabaseClient';
import { dbService } from './db';
import { type MockProfile } from './mockData';

export interface UserSession {
  user: {
    id: string;
    email: string;
  } | null;
  profile: MockProfile | null;
}

// Session state listener callbacks
type AuthListener = (session: UserSession | null) => void;
const listeners = new Set<AuthListener>();

let currentSession: UserSession | null = null;

// Helper to notify all session listeners
const notifyListeners = () => {
  listeners.forEach(listener => listener(currentSession));
};

// Listen to Supabase Auth State
supabase.auth.onAuthStateChange(async (_event, supabaseSession) => {
  if (supabaseSession?.user) {
    try {
      const profile = await dbService.getProfile(supabaseSession.user.id);
      currentSession = {
        user: {
          id: supabaseSession.user.id,
          email: supabaseSession.user.email || '',
        },
        profile
      };
    } catch (e) {
      console.error('Error fetching user profile from Supabase:', e);
      currentSession = {
        user: {
          id: supabaseSession.user.id,
          email: supabaseSession.user.email || '',
        },
        profile: null
      };
    }
  } else {
    currentSession = null;
  }
  notifyListeners();
});

export const authService = {
  // Subscribe to auth state changes
  onAuthStateChange: (callback: AuthListener) => {
    listeners.add(callback);
    // Send current session immediately
    callback(currentSession);
    
    // Return unsubscribe function
    return () => {
      listeners.delete(callback);
    };
  },

  getCurrentSession: () => currentSession,

  // Direct Supabase Signup
  signUp: async (email: string, password: string, captchaToken?: string): Promise<UserSession> => {
    const cleanEmail = email.toLowerCase().trim();
    if (captchaToken) {
      console.log(`[Auth Backend] Verifying Captcha token: ${captchaToken}`);
    }

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
    });
    if (authError) throw authError;
    if (!authData.user) throw new Error('Sign up returned no user data.');

    // Fetch the profile created by the database trigger
    let profile: MockProfile | null = null;
    let retries = 5;
    while (retries > 0 && !profile) {
      try {
        profile = await dbService.getProfile(authData.user.id);
        if (!profile) throw new Error('profile not found yet');
      } catch {
        retries--;
        await new Promise(r => setTimeout(r, 500));
      }
    }

    const session: UserSession = {
      user: { id: authData.user.id, email: authData.user.email || '' },
      profile
    };
    currentSession = session;
    notifyListeners();
    return session;
  },

  // Direct Supabase Login
  signIn: async (email: string, password: string, captchaToken?: string): Promise<UserSession> => {
    const cleanEmail = email.toLowerCase().trim();
    if (captchaToken) {
      console.log(`[Auth Backend] Verifying Sign In Captcha token: ${captchaToken}`);
    }

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (authError) throw authError;

    const profile = await dbService.getProfile(authData.user.id);
    const session: UserSession = {
      user: { id: authData.user.id, email: authData.user.email || '' },
      profile
    };
    currentSession = session;
    notifyListeners();
    return session;
  },

  // Logout
  signOut: async (): Promise<void> => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    currentSession = null;
    notifyListeners();
  },

  // Request Access
  requestAccess: async (email: string, password?: string, captchaToken?: string): Promise<void> => {
    if (captchaToken) {
      console.log(`[Auth Backend] Verifying registration access Captcha token: ${captchaToken}`);
    }
    await dbService.createAccessRequest(email, password);
  }
};
