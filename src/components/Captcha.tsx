import React, { useState } from 'react';
import { ShieldCheck, Loader2 } from 'lucide-react';

interface CaptchaProps {
  onVerify: (token: string) => void;
  className?: string;
}

export const Captcha: React.FC<CaptchaProps> = ({ onVerify, className = '' }) => {
  const [status, setStatus] = useState<'idle' | 'verifying' | 'verified'>('idle');

  const handleVerify = () => {
    if (status !== 'idle') return;
    setStatus('verifying');
    
    // Simulate Turnstile interactive challenge
    setTimeout(() => {
      setStatus('verified');
      const token = `mock-turnstile-token-${Date.now()}`;
      onVerify(token);
    }, 1500);
  };

  return (
    <div className={`my-3 w-full flex justify-center ${className}`}>
      <div 
        onClick={handleVerify}
        className={`w-full h-[65px] rounded-xl border border-dark-border bg-dark-input/50 hover:bg-dark-input flex items-center justify-between px-4 py-3 select-none cursor-pointer transition-all duration-300 ${
          status === 'verified' ? 'border-emerald-500/30 bg-emerald-950/10' : 'hover:border-brand/30'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div className="relative flex items-center justify-center">
            {status === 'idle' && (
              <div className="w-5 h-5 rounded-md border-2 border-white/20 hover:border-brand transition-all flex items-center justify-center bg-[#080808]" />
            )}
            
            {status === 'verifying' && (
              <Loader2 className="w-5 h-5 text-brand animate-spin" />
            )}

            {status === 'verified' && (
              <div className="w-5 h-5 rounded-md bg-emerald-500 flex items-center justify-center text-white scale-in duration-200">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
          </div>
          
          <div className="flex flex-col text-left">
            <span className="text-[11px] font-bold text-white/90">
              {status === 'idle' && "Verify you are human"}
              {status === 'verifying' && "Checking secure connection..."}
              {status === 'verified' && "Connection secure"}
            </span>
            <span className="text-[9px] text-white/40 font-mono tracking-tighter">
              {status === 'verified' ? "Verification Successful" : "Cloudflare Turnstile Tech"}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-0.5 opacity-60">
          <ShieldCheck size={16} className={status === 'verified' ? "text-emerald-500 animate-pulse" : "text-white/60"} />
          <span className="text-[7px] font-mono text-white/30 uppercase tracking-widest">
            MIND SECURE
          </span>
        </div>
      </div>
    </div>
  );
};
