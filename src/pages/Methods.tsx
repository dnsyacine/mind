import React, { useState, useEffect } from 'react';
import { dbService } from '../lib/db';
import type { MockMethod } from '../lib/mockData';
import { supabase } from '../lib/supabaseClient';
import { Activity, ArrowLeft, ArrowRight, CheckCircle, Layers } from 'lucide-react';
export const Methods: React.FC = () => {
  const [methods, setMethods] = useState<MockMethod[]>([]);
  const [loading, setLoading] = useState(true);
  
  // 1. LOCAL AUTH COMPONENT STATE:
  const [isAuthReady, setIsAuthReady] = useState(false);

  // Walkthrough Wizard State
  const [selectedMethod, setSelectedMethod] = useState<MockMethod | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;

    const fetchMethods = async () => {
      try {
        const data = await dbService.getMethods();
        if (isMounted) {
          setMethods(data);
          setLoading(false);
        }
      } catch (e) {
        console.error('Error loading methods:', e);
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // 2. SELF-CONTAINED SESSION CHECK (The Ultimate Fix):
    const verifyAndFetch = async () => {
      try {
        setLoading(true);
        // Force local client recovery of the session from storage
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session && isMounted) {
          setIsAuthReady(true);
          // CRITICAL: ONLY trigger the data fetch function if the session is 100% verified and present
          await fetchMethods(); 
        } else {
          if (isMounted) {
            setLoading(false);
          }
        }
      } catch (error) {
        console.error("Local component auth verification failed:", error);
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    verifyAndFetch();

    return () => {
      isMounted = false;
    };
  }, []); // Run once on mount, but handle the async state internally safely

  const startMethod = (method: MockMethod) => {
    setSelectedMethod(method);
    setActiveStepIdx(0);
    setIsCompleted(false);
  };

  const handleNext = () => {
    if (!selectedMethod) return;
    if (activeStepIdx < selectedMethod.steps.length - 1) {
      setActiveStepIdx(prev => prev + 1);
    } else {
      setIsCompleted(true);
    }
  };

  const handlePrev = () => {
    if (activeStepIdx > 0) {
      setActiveStepIdx(prev => prev - 1);
    }
  };

  const progressPercent = selectedMethod
    ? ((activeStepIdx + 1) / selectedMethod.steps.length) * 100
    : 0;

  return (
    <div className="flex-1 p-6 md:p-8 flex flex-col gap-6 md:gap-8 max-w-5xl mx-auto w-full">
      {selectedMethod ? (
        // Interactive Method Wizard Walkthrough
        <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full animate-fade-in">
          {/* Header Back button */}
          <div className="flex items-center justify-between border-b border-dark-border pb-4">
            <button
              onClick={() => setSelectedMethod(null)}
              className="flex items-center gap-2 text-xs font-semibold text-white/60 hover:text-white transition-colors focus:outline-none"
            >
              <ArrowLeft size={16} />
              <span>Back to Methods List</span>
            </button>
            <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider font-bold">
              FRAMEWORK WIZARD
            </span>
          </div>

          {isCompleted ? (
            // Success Completion state
            <div className="glass-panel p-8 rounded-xl border border-dark-border flex flex-col items-center text-center gap-6 animate-slide-up">
              <div className="w-16 h-16 rounded-full bg-brand/10 border border-brand/20 flex items-center justify-center text-brand">
                <CheckCircle size={32} />
              </div>
              <div className="flex flex-col gap-2">
                <h2 className="text-xl font-bold text-white">Framework Implemented!</h2>
                <p className="text-xs text-white/50 leading-relaxed px-6">
                  You have successfully audited and configured the <strong className="text-brand font-medium">{selectedMethod.title}</strong> framework. Reflect on these configurations throughout the day.
                </p>
              </div>

              <div className="flex flex-col gap-3 w-full max-w-xs mt-2">
                <button
                  onClick={() => setSelectedMethod(null)}
                  className="w-full py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all glow-orange-sm focus:outline-none"
                >
                  <span>Select Another Framework</span>
                  <ArrowRight size={14} />
                </button>
                <button
                  onClick={() => {
                    setIsCompleted(false);
                    setActiveStepIdx(0);
                  }}
                  className="text-xs text-white/40 hover:text-white transition-colors focus:outline-none"
                >
                  Repeat Walkthrough
                </button>
              </div>
            </div>
          ) : (
            // Step Wizard state
            <div className="glass-panel rounded-xl border border-dark-border overflow-hidden flex flex-col shadow-xl">
              {/* Cover top info */}
              <div className="aspect-[3.2/1] w-full relative overflow-hidden bg-dark-pure">
                <img 
                  src={selectedMethod.cover_url} 
                  alt={selectedMethod.title} 
                  className="w-full h-full object-cover opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-card to-transparent" />
                <div className="absolute bottom-4 left-6 flex flex-col gap-0.5">
                  <span className="text-[10px] text-brand uppercase font-mono tracking-wider font-extrabold">ACTIVE PROTOCOL:</span>
                  <h2 className="text-lg font-bold text-white">{selectedMethod.title}</h2>
                </div>
              </div>

              {/* Progress indicator */}
              <div className="h-1 bg-white/5 w-full">
                <div 
                  className="h-full bg-brand transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* Step content */}
              <div className="p-6 md:p-8 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider font-bold">
                    STEP {activeStepIdx + 1} OF {selectedMethod.steps.length}
                  </span>
                  <span className="text-[10px] text-brand/70 font-mono">
                    {Math.round(progressPercent)}% Done
                  </span>
                </div>

                <div className="flex flex-col gap-2 mt-2 animate-fade-in" key={activeStepIdx}>
                  <h3 className="text-lg font-bold text-white leading-snug">
                    {selectedMethod.steps[activeStepIdx].title}
                  </h3>
                  <p className="text-sm text-white/60 leading-relaxed font-sans mt-1">
                    {selectedMethod.steps[activeStepIdx].content}
                  </p>
                </div>

                {/* Navigation Buttons */}
                <div className="flex justify-between items-center border-t border-dark-border/40 pt-6 mt-4">
                  <button
                    onClick={handlePrev}
                    disabled={activeStepIdx === 0}
                    className="px-4 py-2 text-xs font-semibold rounded border border-dark-border text-white/60 hover:text-white hover:bg-white/5 disabled:opacity-40 disabled:hover:bg-transparent transition-colors focus:outline-none"
                  >
                    Previous Step
                  </button>
                  <button
                    onClick={handleNext}
                    className="px-5 py-2 text-xs font-semibold rounded bg-brand hover:bg-brand-hover text-white flex items-center gap-1.5 transition-all glow-orange-sm focus:outline-none"
                  >
                    <span>{activeStepIdx === selectedMethod.steps.length - 1 ? 'Implement' : 'Next Step'}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        // Methods List Overview
        <div className="flex flex-col gap-6 animate-fade-in">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-gradient-white">
              Actionable Methods
            </h1>
            <p className="text-sm text-white/50">
              Interactive guides to reset focus, construct evenings, manage digital dependencies, and apply philosophy.
            </p>
          </div>

          {loading || !isAuthReady ? (
            <div className="flex justify-center items-center py-20">
              <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
            </div>
          ) : methods.length === 0 ? (
            <div className="text-center py-20 glass-panel border border-dark-border rounded-xl">
              <Activity size={36} className="text-white/20 mx-auto mb-3" />
              <p className="text-sm text-white/40">No actionable methods created yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {methods.map((method) => (
                <div
                  key={method.id}
                  className="glass-panel rounded-xl overflow-hidden border border-dark-border flex flex-col justify-between shadow-lg"
                >
                  <div className="flex flex-col">
                    {/* Cover image */}
                    <div className="aspect-[2.1/1] w-full bg-dark-pure overflow-hidden relative">
                      <img 
                        src={method.cover_url} 
                        alt={method.title} 
                        className="w-full h-full object-cover opacity-80"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-dark-card to-transparent" />
                    </div>

                    <div className="p-5 flex flex-col gap-2">
                      <h2 className="text-lg font-bold text-white leading-snug">
                        {method.title}
                      </h2>
                      <p className="text-xs text-white/50 leading-relaxed line-clamp-3">
                        {method.overview}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 pt-0">
                    <button
                      onClick={() => startMethod(method)}
                      className="w-full py-2.5 rounded-lg border border-brand/30 hover:border-brand bg-brand/5 hover:bg-brand/10 text-brand text-xs font-semibold flex items-center justify-center gap-1.5 transition-all focus:outline-none"
                    >
                      <Layers size={13} />
                      <span>Start Walkthrough ({method.steps.length} Steps)</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
