import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import emailjs from '@emailjs/browser';
import { ThreeCanvas } from '../components/ThreeCanvas';
import { Captcha } from '../components/Captcha';
import { supabase } from '../lib/supabaseClient';
import { ArrowRight, ShieldCheck, Mail, KeyRound, CheckCircle2, Lock } from 'lucide-react';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  
  // Registration Flow State
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  
  // UI Loading & Feedback States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Captcha security state
  const [registerCaptchaToken, setRegisterCaptchaToken] = useState<string | null>(null);
  const [isRegisterCaptchaVerified, setIsRegisterCaptchaVerified] = useState(false);

  // VIP STEP 1: Submit email & password, generate 6-digit OTP, insert into vip_requests
  const handleVipRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isRegisterCaptchaVerified || !registerCaptchaToken) {
      setError('Please complete the Captcha verification challenge.');
      return;
    }
    setError('');
    setLoading(true);

    const cleanEmail = email.toLowerCase().trim();

    try {
      // 1. Generate a random 6-digit numeric OTP code
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

      // 2. Insert or update the request in the vip_requests table
      const { error: dbError } = await supabase
        .from('vip_requests')
        .upsert(
          [{ email: cleanEmail, password, otp: generatedOtp }],
          { onConflict: 'email' }
        );

      if (dbError) throw dbError;

      // Log the simulation details in the developer console to facilitate testing
      console.log(
        `%c[MIND VIP SYSTEM SIMULATION] New Access Request!
Email: ${cleanEmail}
VIP Code: ${generatedOtp}`,
        "color: #FF6B00; font-weight: bold; font-size: 14px;"
      );

      // 3. Send email notification to administrator via EmailJS using EXACT requested signature
      try {
        await emailjs.send(
          import.meta.env.VITE_EMAILJS_SERVICE_ID,
          import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
          { 
            user_email: cleanEmail, 
            otp_code: generatedOtp 
          },
          import.meta.env.VITE_EMAILJS_PUBLIC_KEY
        );
      } catch (emailErr) {
        console.error('EmailJS transmission failure:', emailErr);
        throw new Error('Unable to dispatch security verification email to the platform administrator. Please try again.');
      }

      // Transition to Step 2 ONLY if successful
      setSuccess('Verification request dispatched successfully to the administrator.');
      setStep(2);
    } catch (err) {
      const e = err as Error;
      // Show secure error message and prevent raw leakage
      setError(e.message || 'Failed to submit VIP access request.');
    } finally {
      setLoading(false);
    }
  };

  // VIP STEP 2: Verify code, retrieve password, execute supabase auth sign up
  const handleVerifyAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const cleanEmail = email.toLowerCase().trim();
    const cleanCode = verificationCode.trim();

    try {
      // 1. Query the vip_requests table to match email & code
      const { data, error: fetchError } = await supabase
        .from('vip_requests')
        .select('password')
        .eq('email', cleanEmail)
        .eq('otp', cleanCode)
        .maybeSingle();

      if (fetchError) throw fetchError;
      if (!data) {
        throw new Error('Invalid VIP access code. Please check with your MIND administrator.');
      }

      const retrievedPassword = data.password;

      // 2. Execute official Supabase auth sign up pipeline
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: cleanEmail,
        password: retrievedPassword,
      });

      if (signUpError) throw signUpError;
      if (!authData.user) throw new Error('Registration failed to create user session.');

      // 3. Clear VIP request now that it is fulfilled
      await supabase
        .from('vip_requests')
        .delete()
        .eq('email', cleanEmail);

      setSuccess('Account created and activated successfully! Redirecting you to sign in...');
      
      setTimeout(() => {
        navigate('/login');
      }, 3500);
    } catch (err) {
      const e = err as Error;
      setError(e.message || 'Verification and sign up failed.');
    } finally {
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

        {/* Right Column: Form Container (The VIP Activation Form) */}
        <div className="relative flex items-center justify-center p-6 sm:p-10 md:p-16 lg:p-24 bg-[#0B0F19]/95 lg:bg-[#0B0F19]/90 backdrop-blur-md overflow-y-auto">
          {/* Subtle grid pattern for texture */}
          <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
          
          <div className="relative w-full max-w-md flex flex-col justify-center z-10 py-8">
            <div className="flex flex-col items-center text-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-brand/10 border border-brand/20 flex items-center justify-center text-brand mb-2 glow-orange-sm">
                <ShieldCheck size={24} />
              </div>
              <h1 className="text-3xl font-black tracking-widest text-gradient-orange uppercase">
                {step === 1 ? 'JOIN MIND' : 'VIP VERIFY'}
              </h1>
              <p className="text-sm text-white/50 px-2 max-w-xs leading-relaxed">
                {step === 1 
                  ? 'Configure your credentials to request dynamic VIP access to the platform.' 
                  : 'Enter the security code authorized by your platform administrator.'
                }
              </p>
            </div>

            {success && (
              <div className="p-4 mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 flex items-start gap-2.5 animate-fade-in">
                <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            {error && (
              <div className="p-4 mb-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-medium animate-fade-in">
                {error}
              </div>
            )}

            {step === 1 ? (
              /* STEP 1: Registration Input Form */
              <form onSubmit={handleVipRequestSubmit} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className="text-xs font-mono uppercase tracking-wider text-white/60 font-bold flex items-center gap-2">
                    <Mail size={12} className="text-brand" />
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
                  <label htmlFor="password" className="text-xs font-mono uppercase tracking-wider text-white/60 font-bold flex items-center gap-2">
                    <KeyRound size={12} className="text-brand" />
                    Create Password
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

                {/* Secure Captcha Challenge */}
                <Captcha onVerify={(token) => {
                  setRegisterCaptchaToken(token);
                  setIsRegisterCaptchaVerified(true);
                }} />

                <button
                  type="submit"
                  disabled={loading || !isRegisterCaptchaVerified}
                  className="w-full py-3.5 mt-2 rounded-xl bg-brand hover:bg-brand-hover disabled:bg-brand/50 text-white text-sm font-bold flex items-center justify-center gap-2 transition-all glow-orange cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Request VIP Access</span>
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>

                <div className="flex justify-center mt-6 border-t border-dark-border pt-6">
                  <Link to="/login" className="text-xs text-white/55 hover:text-brand transition-colors font-medium">
                    Already registered? <span className="text-brand font-semibold hover:underline">Log In</span>
                  </Link>
                </div>
              </form>
            ) : (
              /* STEP 2: OTP Verification Form */
              <form onSubmit={handleVerifyAndRegister} className="flex flex-col gap-5">
                <div className="p-4 rounded-xl bg-brand/5 border border-brand/10 text-left mb-2">
                  <p className="text-xs text-white/70 leading-relaxed font-sans">
                    Request sent. Please enter the VIP access code provided by the MIND administrator.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="otp" className="text-xs font-mono uppercase tracking-wider text-white/60 font-bold flex items-center gap-2">
                    <Lock size={12} className="text-brand" />
                    MIND VIP Code
                  </label>
                  <input
                    id="otp"
                    type="text"
                    required
                    maxLength={6}
                    placeholder="123456"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-dark-input border border-dark-border focus:border-brand focus:ring-1 focus:ring-brand rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none transition-all shadow-inner tracking-widest text-center text-lg font-bold"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || verificationCode.length !== 6}
                  className="w-full py-3.5 mt-2 rounded-xl bg-brand hover:bg-brand-hover disabled:bg-brand/50 text-white text-sm font-bold flex items-center justify-center gap-2 transition-all glow-orange cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Verify & Join</span>
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>

                <div className="flex flex-col gap-3 text-center mt-6 border-t border-dark-border pt-6">
                  <button 
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setVerificationCode('');
                      setSuccess('');
                      setError('');
                    }}
                    className="text-xs text-white/55 hover:text-white transition-colors font-medium focus:outline-none"
                  >
                    ← Back to credentials setup
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
