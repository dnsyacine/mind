import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ThreeCanvas } from '../components/ThreeCanvas';
import { authService } from '../lib/auth';
import { Globe, ArrowRight, CheckCircle2 } from 'lucide-react';

export const AccessRequest: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email.includes('@gmail.com') && !email.endsWith('@mind.com')) {
      setError('Please provide a valid Gmail address (@gmail.com).');
      setLoading(false);
      return;
    }

    try {
      await authService.requestAccess(email);
      setSuccess(true);
    } catch (e) {
      const err = e as Error;
      setError(err.message || 'Failed to submit request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 bg-dark-pure overflow-hidden bg-grid-pattern">
      <ThreeCanvas />

      <div className="relative w-full max-w-md p-8 rounded-2xl glass-panel border border-dark-border shadow-2xl z-10">
        <div className="flex flex-col items-center text-center gap-2 mb-8">
          <div className="w-12 h-12 rounded-xl bg-brand/10 border border-brand/20 flex items-center justify-center text-brand mb-2">
            <Globe size={24} />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gradient-orange">
            MIND
          </h1>
          <p className="text-sm text-white/50 px-2 mt-1">
            An exclusive workspace engineered for conscious individuals and mental mastery.
          </p>
        </div>

        {success ? (
          <div className="flex flex-col gap-6 text-center animate-fade-in">
            <div className="flex justify-center text-emerald-500">
              <CheckCircle2 size={48} className="animate-pulse" />
            </div>
            <div className="flex flex-col gap-2">
              <h2 className="text-lg font-bold text-white">Request Queued Successfully</h2>
              <p className="text-xs text-white/60 leading-relaxed">
                Your access request for <strong className="text-brand font-medium">{email}</strong> has been saved. 
              </p>
            </div>
            
            <div className="p-4 rounded-xl bg-brand/5 border border-brand/10 text-left">
              <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-brand">Next Steps:</span>
              <p className="text-xs text-white/70 leading-relaxed mt-1">
                An administrator will review your request shortly. Once approved, you can proceed to activate your account.
              </p>
            </div>

            <div className="flex flex-col gap-3 mt-2">
              <Link 
                to="/register" 
                className="w-full py-3 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all glow-orange-sm"
              >
                <span>Activate Account</span>
                <ArrowRight size={16} />
              </Link>
              <Link to="/login" className="text-xs text-white/40 hover:text-white transition-colors">
                Back to Log In
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-xs font-mono uppercase tracking-wider text-white/60 font-semibold">
                Your Gmail Address
              </label>
              <input
                id="email"
                type="email"
                required
                placeholder="address@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-dark-input border border-dark-border focus:border-brand rounded-lg px-4 py-3 text-sm text-white placeholder-white/20 focus:outline-none transition-colors"
              />
              <span className="text-[10px] text-white/30">
                Gmail authorization is required for platform entry validation.
              </span>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 rounded-lg bg-brand hover:bg-brand-hover disabled:bg-brand/50 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all glow-orange-sm focus:outline-none"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Request Workspace Access</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>

            <div className="flex flex-col gap-3 text-center mt-4 border-t border-dark-border pt-4">
              <Link to="/register" className="text-xs text-white/60 hover:text-white transition-colors">
                Already approved? <span className="text-brand font-medium hover:underline">Activate Account</span>
              </Link>
              <Link to="/login" className="text-xs text-white/40 hover:text-white transition-colors">
                Back to Log In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
