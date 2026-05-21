import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const LoadingScreen: React.FC = () => (
  <div className="fixed inset-0 bg-dark-pure flex flex-col items-center justify-center gap-4 z-50">
    <div className="relative w-16 h-16">
      <div className="absolute inset-0 rounded-full border-t-2 border-brand animate-spin" />
      <div className="absolute inset-2 rounded-full border-t border-brand/50 animate-spin-reverse" style={{ animationDirection: 'reverse', animationDuration: '1s' }} />
    </div>
    <p className="text-sm font-semibold tracking-widest text-brand font-mono uppercase animate-pulse-subtle">
      syncing dna tech state...
    </p>
  </div>
);

export const UserGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // 1. BLOCK PREMATURE REDIRECTS: If isLoading is true, return the loading screen
  if (isLoading) {
    return <LoadingScreen />;
  }

  // 2. EVALUATE ONLY AFTER LOADING IS COMPLETE:
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export const AdminGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAdmin, isLoading } = useAuth();
  const location = useLocation();

  // 1. BLOCK PREMATURE REDIRECTS: If isLoading is true, return the loading screen
  if (isLoading) {
    return <LoadingScreen />;
  }

  // 2. EVALUATE ONLY AFTER LOADING IS COMPLETE:
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export const PublicGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: { pathname?: string } })?.from?.pathname || '/';

  // 1. BLOCK PREMATURE REDIRECTS: If isLoading is true, return the loading screen
  if (isLoading) {
    return <LoadingScreen />;
  }

  // 2. EVALUATE ONLY AFTER LOADING IS COMPLETE:
  if (user) {
    return <Navigate to={from} replace />;
  }

  return <>{children}</>;
};
