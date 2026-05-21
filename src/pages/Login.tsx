import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ThreeCanvas } from '../components/ThreeCanvas';
import { Captcha } from '../components/Captcha';
import { supabase } from '../lib/supabaseClient';
import { KeyRound, ArrowRight } from 'lucide-react';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [isLoginCaptchaVerified, setIsLoginCaptchaVerified] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoginCaptchaVerified || !captchaToken) {
      setError('Please complete the Captcha verification challenge.');
      return;
    }
    setError('');
    setLoading(true);

    // 1. PRE-CLEAN: Clear storage synchronously first to ensure it's wiped instantly
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (storageError) {
      console.warn('Failed to clear storage:', storageError);
    }

    // Call signOut without blocking/awaiting it, to avoid blocking login if the network hangs
    try {
      supabase.auth.signOut().catch((err) => {
        console.warn('Async signOut failed (safe to ignore):', err);
      });
    } catch (signOutErr) {
      console.warn('SignOut call threw synchronously:', signOutErr);
    }

    try {
      // 2. Wrap login call in a strict try/catch
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.toLowerCase().trim(),
        password,
      });

      console.log("Supabase Auth Result:", { data, error: authError });

      if (authError) {
        // Trigger error nuke on failure to prevent lingering bad credentials
        try {
          localStorage.clear();
          sessionStorage.clear();
        } catch (e) {
          console.error('Storage clearing failed on error:', e);
        }
        setError(authError.message || 'Invalid email or password.');
      } else {
        navigate('/');
      }
    } catch (e) {
      // 3. ERROR NUKE
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch (clearErr) {
        console.error('Error clearing storage on login failure:', clearErr);
      }
      const err = e as Error;
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      // Guaranteed dismiss of the spinner
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-dark-pure overflow-x-hidden flex flex-col lg:flex-row">
      {/* Background 3D Canvas */}
      <ThreeCanvas />

      {/* Full-Screen Grid Layout */}
      <div className="relative w-full min-h-screen z-10 grid grid-cols-1 lg:grid-cols-2">
        
        {/* Left Column: Visual Showcase (The Brand Landing) */}
        <div className="relative p-12 md:p-20 lg:p-24 hidden lg:flex flex-col justify-between bg-black/95 lg:bg-black/90 border-b lg:border-b-0 lg:border-r border-dark-border overflow-hidden">
          {/* Elegant orange radial gradient mesh / glow background */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-brand/10 blur-[150px] pointer-events-none animate-pulse-subtle" />
          <div className="absolute inset-0 bg-grid-pattern opacity-25 pointer-events-none" />
          
          {/* Brand Logo */}
          <div className="relative flex items-center gap-2 select-none z-10">
            <span className="text-2xl font-black tracking-widest text-white">M I N D</span>
            <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
          </div>

          {/* Premium Editorial Headline (Vertically Centered) */}
          <div className="relative my-auto py-12 max-w-lg z-10">
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-white select-none">
              Welcome to the <span className="text-gradient-orange">real world</span>, where knowledge, science, and intelligence converge.
            </h2>
            <div className="mt-8 w-20 h-1 bg-brand rounded-full glow-orange-sm" />
          </div>

          {/* Footer Version Tag */}
          <div className="relative z-10 flex items-center justify-between">
            <p className="text-xs text-white/30 uppercase font-mono tracking-widest select-none">
              Conscious Mindset Platform // v1.0.0
            </p>
          </div>
        </div>

        {/* Right Column: Form Container (The Authentication Form) */}
        <div className="relative flex items-center justify-center p-6 sm:p-10 md:p-16 lg:p-24 bg-[#0B0F19]/95 lg:bg-[#0B0F19]/90 backdrop-blur-md overflow-y-auto">
          {/* Subtle grid pattern for texture */}
          <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
          
          <div className="relative w-full max-w-md flex flex-col justify-center z-10 py-8">
            <div className="flex flex-col items-center text-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-brand/10 border border-brand/20 flex items-center justify-center text-brand mb-2 glow-orange-sm">
                <KeyRound size={24} />
              </div>
              <h1 className="text-3xl font-black tracking-widest text-gradient-orange uppercase">
                ENTER MIND
              </h1>
              <p className="text-sm text-white/50 px-2 max-w-xs leading-relaxed mb-4">
                Access your conscious development dashboard and study courses.
              </p>
              
              {/* Connection secure visual feedback */}
              <div className="flex items-center gap-1.5 py-1.5 px-3.5 rounded-full bg-brand/5 border border-brand/10 w-fit text-[10px] uppercase font-mono tracking-widest text-brand glow-orange-sm select-none">
                <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
                <span>Connection secure</span>
              </div>
            </div>

            <form onSubmit={handleLogin} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-xs font-mono uppercase tracking-wider text-white/60 font-bold">
                  Gmail Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="address@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-dark-input border border-dark-border focus:border-brand focus:ring-1 focus:ring-brand rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none transition-all shadow-inner"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="password" className="text-xs font-mono uppercase tracking-wider text-white/60 font-bold">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-dark-input border border-dark-border focus:border-brand focus:ring-1 focus:ring-brand rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none transition-all shadow-inner"
                />
              </div>

              {error && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-medium animate-fade-in">
                  {error}
                </div>
              )}

              {/* Secure Captcha Challenge */}
              <Captcha onVerify={(token) => {
                setCaptchaToken(token);
                setIsLoginCaptchaVerified(true);
              }} />

              <button
                type="submit"
                disabled={loading || !isLoginCaptchaVerified}
                className="w-full py-3.5 mt-2 rounded-xl bg-brand hover:bg-brand-hover disabled:bg-brand/50 text-white text-sm font-bold flex items-center justify-center gap-2 transition-all glow-orange cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <div className="flex flex-col gap-3 text-center mt-8 border-t border-dark-border pt-6">
              <Link to="/register" className="text-xs text-white/55 hover:text-brand transition-colors font-medium">
                New here or got a verification code? <span className="text-brand font-semibold hover:underline">Register & Activate Account</span>
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
