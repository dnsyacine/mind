import React from 'react';

export interface AuthContextType {
  user: any;
  loading: boolean;
  isLoading: boolean;
  profile: any;
  role: string;
  isAdmin: boolean;
  isDemo: boolean;
  logout: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }>;
export const useAuth: () => AuthContextType;