import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading === true) {
    return (
      <div className="fixed inset-0 bg-dark-pure flex flex-col items-center justify-center gap-4 z-50">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-t-2 border-brand animate-spin" />
          <div className="absolute inset-2 rounded-full border-t border-brand/50 animate-spin-reverse" style={{ animationDirection: 'reverse', animationDuration: '1s' }} />
        </div>
        <p className="text-sm font-semibold tracking-widest text-brand font-mono uppercase animate-pulse-subtle">
          SYNCING MIND STATE...
        </p>
      </div>
    );
  }

  if (loading === false && user === null) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
