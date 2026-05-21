import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { BookOpen, Smile, ShieldAlert, Sparkles, Trash2, Calendar, Target, Heart, Sunrise, Sun, SunDim, Sunset, Moon, Award, Check } from 'lucide-react';
import { motion } from 'framer-motion';

interface GrowthReflection {
  id: string;
  date: string;
  mentalState: string;
  dailyGoal: string;
  philosophy: string;
  notes: string;
}

interface PrayerStreakStats {
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string; // YYYY-MM-DD
  totalCompleted: number;
  history: Record<string, number>; // YYYY-MM-DD -> completed count
}


export const Journal: React.FC = () => {
  const { profile } = useAuth();
  const userEmail = profile?.email || 'guest';

  // Tabs: 'reflections' | 'prayers'
  const [activeTab, setActiveTab] = useState<'reflections' | 'prayers'>('reflections');

  // Growth Reflections States
  const [mentalState, setMentalState] = useState<string>('Focused');
  const [dailyGoal, setDailyGoal] = useState<string>('');
  const [philosophy, setPhilosophy] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [reflections, setReflections] = useState<GrowthReflection[]>([]);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Helper date utility strings
  const getTodayDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getYesterdayDateString = () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const year = yesterday.getFullYear();
    const month = String(yesterday.getMonth() + 1).padStart(2, '0');
    const day = String(yesterday.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // 5 Daily Prayers States
  const [completedPrayers, setCompletedPrayers] = useState<Record<string, boolean>>({
    fajr: false,
    dhuhr: false,
    asr: false,
    maghrib: false,
    isha: false,
  });

  const [streakStats, setStreakStats] = useState<PrayerStreakStats>({
    currentStreak: 0,
    bestStreak: 0,
    lastActiveDate: '',
    totalCompleted: 0,
    history: {},
  });

  // Load stats and daily checklist
  useEffect(() => {
    const todayStr = getTodayDateString();
    
    // 1. Load Streak Stats
    const savedStats = localStorage.getItem(`prayer_streak_stats_${userEmail}`);
    let currentStats: PrayerStreakStats = {
      currentStreak: 0,
      bestStreak: 0,
      lastActiveDate: '',
      totalCompleted: 0,
      history: {},
    };
    
    if (savedStats) {
      try {
        currentStats = JSON.parse(savedStats);
        if (!currentStats.history) currentStats.history = {};
        setStreakStats(currentStats);
      } catch (e) {
        console.error('Failed to parse prayer stats:', e);
      }
    }

    // 2. Load Completed Prayers Checklist for Today
    const savedChecklist = localStorage.getItem(`prayer_checklist_${userEmail}`);
    if (savedChecklist) {
      try {
        const parsed = JSON.parse(savedChecklist);
        if (parsed.date === todayStr) {
          setCompletedPrayers(parsed.prayers || {
            fajr: false,
            dhuhr: false,
            asr: false,
            maghrib: false,
            isha: false
          });
        } else {
          // It's a new day!
          // Auto rollover check: Let's check if the previous day was fully completed.
          const yesterdayStr = getYesterdayDateString();
          const prevDayChecked = parsed.prayers || {};
          const prevDayCompletedCount = Object.values(prevDayChecked).filter(Boolean).length;
          
          // Archive previous day's data if it wasn't archived yet
          if (!currentStats.history[parsed.date]) {
            currentStats.history[parsed.date] = prevDayCompletedCount;
            currentStats.totalCompleted += prevDayCompletedCount;
            
            // Check streak
            if (prevDayCompletedCount === 5) {
              if (currentStats.lastActiveDate === yesterdayStr || currentStats.lastActiveDate === parsed.date) {
                currentStats.currentStreak += 1;
              } else {
                currentStats.currentStreak = 1;
              }
              currentStats.lastActiveDate = parsed.date;
              if (currentStats.currentStreak > currentStats.bestStreak) {
                currentStats.bestStreak = currentStats.currentStreak;
              }
            } else {
              if (currentStats.lastActiveDate !== parsed.date) {
                currentStats.currentStreak = 0;
              }
            }
            
            localStorage.setItem(`prayer_streak_stats_${userEmail}`, JSON.stringify(currentStats));
            setStreakStats({ ...currentStats });
          }

          // Reset checkboxes for today
          const freshChecklist = {
            date: todayStr,
            prayers: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false }
          };
          localStorage.setItem(`prayer_checklist_${userEmail}`, JSON.stringify(freshChecklist));
          setCompletedPrayers(freshChecklist.prayers);
        }
      } catch (e) {
        console.error('Failed to parse prayer checklist:', e);
      }
    } else {
      // First time loading ever: init checklist for today
      const freshChecklist = {
        date: todayStr,
        prayers: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false }
      };
      localStorage.setItem(`prayer_checklist_${userEmail}`, JSON.stringify(freshChecklist));
      setCompletedPrayers(freshChecklist.prayers);
    }
  }, [userEmail]);

  // Prayer list static configuration
  const PRAYERS_CONFIG = [
    { id: 'fajr', name: 'Fajr', nameAr: 'الفجر', icon: Sunrise, color: 'from-blue-600/20 via-indigo-900/10 to-transparent', glowColor: 'rgba(59,130,246,0.3)', borderActive: 'border-blue-500/80 shadow-[0_0_15px_rgba(59,130,246,0.2)]' },
    { id: 'dhuhr', name: 'Dhuhr', nameAr: 'الظهر', icon: Sun, color: 'from-amber-600/20 via-yellow-900/10 to-transparent', glowColor: 'rgba(245,158,11,0.3)', borderActive: 'border-amber-500/80 shadow-[0_0_15px_rgba(245,158,11,0.2)]' },
    { id: 'asr', name: 'Asr', nameAr: 'العصر', icon: SunDim, color: 'from-orange-600/20 via-amber-900/10 to-transparent', glowColor: 'rgba(249,115,22,0.3)', borderActive: 'border-orange-500/80 shadow-[0_0_15px_rgba(249,115,22,0.2)]' },
    { id: 'maghrib', name: 'Maghrib', nameAr: 'المغرب', icon: Sunset, color: 'from-red-600/20 via-orange-950/10 to-transparent', glowColor: 'rgba(239,68,68,0.3)', borderActive: 'border-red-500/80 shadow-[0_0_15px_rgba(239,68,68,0.2)]' },
    { id: 'isha', name: 'Isha', nameAr: 'العشاء', icon: Moon, color: 'from-indigo-950/30 via-indigo-900/10 to-transparent', glowColor: 'rgba(99,102,241,0.3)', borderActive: 'border-indigo-500/80 shadow-[0_0_15px_rgba(99,102,241,0.2)]' }
  ] as const;

  const handleTogglePrayer = (prayerId: string) => {
    const todayStr = getTodayDateString();
    const updatedPrayers = {
      ...completedPrayers,
      [prayerId]: !completedPrayers[prayerId],
    };
    
    setCompletedPrayers(updatedPrayers);
    localStorage.setItem(`prayer_checklist_${userEmail}`, JSON.stringify({
      date: todayStr,
      prayers: updatedPrayers
    }));

    const completedCount = Object.values(updatedPrayers).filter(Boolean).length;
    
    const updatedStats = { ...streakStats };
    if (!updatedStats.history) updatedStats.history = {};

    const oldCount = updatedStats.history[todayStr] || 0;
    updatedStats.history[todayStr] = completedCount;
    updatedStats.totalCompleted += (completedCount - oldCount);

    if (completedCount === 5) {
      const yesterdayStr = getYesterdayDateString();
      if (updatedStats.lastActiveDate === yesterdayStr || updatedStats.lastActiveDate === todayStr) {
        if (updatedStats.lastActiveDate !== todayStr) {
          updatedStats.currentStreak += 1;
        }
      } else {
        updatedStats.currentStreak = 1;
      }
      updatedStats.lastActiveDate = todayStr;
      if (updatedStats.currentStreak > updatedStats.bestStreak) {
        updatedStats.bestStreak = updatedStats.currentStreak;
      }
    } else {
      if (oldCount === 5) {
        updatedStats.currentStreak = Math.max(0, updatedStats.currentStreak - 1);
        updatedStats.lastActiveDate = updatedStats.currentStreak > 0 ? getYesterdayDateString() : '';
      }
    }

    localStorage.setItem(`prayer_streak_stats_${userEmail}`, JSON.stringify(updatedStats));
    setStreakStats(updatedStats);
  };

  // Mental state options
  const mentalStates = [
    { label: 'Focused', emoji: '🎯', desc: 'عقل مركّز' },
    { label: 'Seeking Wisdom', emoji: '📖', desc: 'باحث عن الحكمة' },
    { label: 'Clear', emoji: '✨', desc: 'عقل نقي' },
    { label: 'Distressed', emoji: '🌊', desc: 'مشوش / قلق' }
  ];

  // Load reflections on mount
  useEffect(() => {
    const saved = localStorage.getItem(`mind_journal_${userEmail}`);
    if (saved) {
      try {
        setReflections(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, [userEmail]);

  // Save reflection
  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dailyGoal.trim() && !notes.trim()) return;

    const newReflection: GrowthReflection = {
      id: `ref-${Date.now()}`,
      date: new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      mentalState,
      dailyGoal: dailyGoal.trim(),
      philosophy: philosophy.trim(),
      notes: notes.trim()
    };

    const updated = [newReflection, ...reflections];
    setReflections(updated);
    localStorage.setItem(`mind_journal_${userEmail}`, JSON.stringify(updated));

    // Reset forms
    setDailyGoal('');
    setPhilosophy('');
    setNotes('');
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Delete a specific reflection
  const handleDeleteReflection = (id: string) => {
    const updated = reflections.filter(r => r.id !== id);
    setReflections(updated);
    localStorage.setItem(`mind_journal_${userEmail}`, JSON.stringify(updated));
  };



  return (
    <div className="flex-1 p-6 md:p-8 flex flex-col gap-6 md:gap-8 max-w-4xl mx-auto w-full">
      {/* Title Header */}
      <div className="flex flex-col gap-1.5 border-b border-dark-border/40 pb-5">
        <h1 className="text-3xl font-extrabold tracking-tight text-gradient-white">
          The Mind Journal <span className="text-brand">/</span> مفكرة الوعي
        </h1>
        <p className="text-xs text-white/50 leading-relaxed">
          Document your progress, track your emotional state, and incinerate your negative mental blocks.
        </p>
      </div>

      {/* Tabs Switcher */}
      <div className="flex bg-dark-pure/60 border border-dark-border p-1 rounded-xl w-fit">
        <button
          onClick={() => setActiveTab('reflections')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all focus:outline-none ${
            activeTab === 'reflections'
              ? 'bg-brand text-white glow-orange-sm'
              : 'text-white/60 hover:text-white hover:bg-white/[0.02]'
          }`}
        >
          <BookOpen size={14} />
          <span>Growth Reflections / بناء الوعي</span>
        </button>
        <button
          onClick={() => setActiveTab('prayers')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all focus:outline-none ${
            activeTab === 'prayers'
              ? 'bg-brand text-white shadow-[0_0_15px_rgba(249,115,22,0.3)]'
              : 'text-white/60 hover:text-white hover:bg-white/[0.02]'
          }`}
        >
          <Award size={14} />
          <span>Daily Prayers / الصلوات الخمس</span>
        </button>
      </div>

      {/* Tab A: Growth Reflections */}
      {activeTab === 'reflections' && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-8">
          {/* Editor Form */}
          <form 
            onSubmit={handleSaveReflection}
            className="md:col-span-3 flex flex-col gap-5 p-6 rounded-xl border border-dark-border bg-dark-card/60 backdrop-blur-md"
          >
            <div className="flex items-center gap-2 text-brand">
              <Sparkles size={16} />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">Log Reflections</h2>
            </div>

            {/* Mental State Selection */}
            <div className="flex flex-col gap-2">
              <label className="text-xs text-white/50">Current Mental State / الحالة الذهنية</label>
              <div className="grid grid-cols-2 gap-2">
                {mentalStates.map((state) => {
                  const isSelected = mentalState === state.label;
                  return (
                    <button
                      key={state.label}
                      type="button"
                      onClick={() => setMentalState(state.label)}
                      className={`p-3 rounded-lg border text-left flex items-center justify-between transition-all focus:outline-none ${
                        isSelected 
                          ? 'border-brand bg-brand/5 text-white shadow-[0_0_15px_rgba(255,107,0,0.05)]' 
                          : 'border-dark-border bg-dark-pure/30 text-white/60 hover:border-white/20'
                      }`}
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-bold">{state.label}</span>
                        <span className="text-[10px] text-white/40">{state.desc}</span>
                      </div>
                      <span className="text-base">{state.emoji}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Daily Goal */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50 flex items-center gap-1">
                <Target size={12} className="text-brand" />
                <span>Daily Commitment / هدف اليوم والتركيز</span>
              </label>
              <input
                type="text"
                value={dailyGoal}
                onChange={(e) => setDailyGoal(e.target.value)}
                placeholder="What is your singular point of focus today?"
                className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
              />
            </div>

            {/* Daily Philosophy */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50 flex items-center gap-1">
                <Heart size={12} className="text-brand" />
                <span>Stoic Philosophy / حكمة اليوم الشخصية</span>
              </label>
              <input
                type="text"
                value={philosophy}
                onChange={(e) => setPhilosophy(e.target.value)}
                placeholder="Write a principle or quote guiding your behavior..."
                className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
              />
            </div>

            {/* Reflections Textarea */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Detailed Notes / ملاحظات وتأملات اليوم</label>
              <textarea
                rows={5}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Analyze your actions, lessons learned, or mistakes made today..."
                className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-semibold glow-orange-sm transition-all focus:outline-none flex items-center justify-center gap-2"
            >
              <span>Commit Reflection / حفظ التدوينة</span>
            </button>

            {saveSuccess && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-[11px] text-green-400 font-medium text-center bg-green-500/5 p-2 rounded-lg border border-green-500/10"
              >
                Reflection committed successfully to your local repository.
              </motion.div>
            )}
          </form>

          {/* Saved History */}
          <div className="md:col-span-2 flex flex-col gap-4">
            <h3 className="text-xs font-mono uppercase tracking-widest text-white/40">Reflection Logs</h3>

            <div className="flex flex-col gap-3 overflow-y-auto max-h-[560px] pr-1">
              {reflections.length === 0 ? (
                <div className="text-center p-8 rounded-xl border border-dark-border bg-dark-card/20 flex flex-col items-center gap-2">
                  <Smile size={24} className="text-white/20" />
                  <span className="text-xs text-white/40">No reflection logs found.</span>
                </div>
              ) : (
                reflections.map((ref) => (
                  <motion.div
                    key={ref.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-4 rounded-xl border border-dark-border bg-dark-card/40 flex flex-col gap-3 relative group"
                  >
                    <button
                      onClick={() => handleDeleteReflection(ref.id)}
                      className="absolute top-4 right-4 text-white/30 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none"
                      title="Delete log"
                    >
                      <Trash2 size={13} />
                    </button>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-[10px] text-white/40">
                        <Calendar size={10} />
                        <span>{ref.date}</span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-[10px] bg-brand/10 border border-brand/20 text-brand px-1.5 py-0.5 rounded font-medium">
                          {ref.mentalState}
                        </span>
                      </div>
                    </div>

                    {ref.dailyGoal && (
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[10px] text-brand/80 font-bold uppercase tracking-wider">Goal</span>
                        <p className="text-xs text-white font-medium">{ref.dailyGoal}</p>
                      </div>
                    )}

                    {ref.philosophy && (
                      <div className="flex flex-col gap-0.5 border-l border-brand/30 pl-2">
                        <span className="text-[10px] text-white/50 italic">"{ref.philosophy}"</span>
                      </div>
                    )}

                    {ref.notes && (
                      <div className="flex flex-col gap-0.5 mt-1 border-t border-dark-border/40 pt-2">
                        <p className="text-xs text-white/70 whitespace-pre-wrap leading-relaxed">
                          {ref.notes}
                        </p>
                      </div>
                    )}
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab B: Daily Prayers Tracker */}
      {activeTab === 'prayers' && (
        <div className="flex flex-col gap-6 w-full relative">
          {/* Progress Header Box */}
          <div className="p-6 rounded-xl border border-dark-border bg-dark-card/60 backdrop-blur-md flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-mono uppercase tracking-widest text-white/40">Fortress of Prayer / حصن الصلاة</span>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  Daily Spiritual Track <span className="text-brand">/</span> الالتزام اليومي بالصلوات
                </h2>
              </div>
              
              {/* Stats badges */}
              <div className="flex gap-2">
                <div className="bg-orange-600/10 border border-brand/20 text-brand px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-bold shadow-[0_0_15px_rgba(249,115,22,0.05)]">
                  <span>🔥</span>
                  <span>Streak: {streakStats.currentStreak} Days</span>
                </div>
                <div className="bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-bold">
                  <Award size={13} />
                  <span>Best: {streakStats.bestStreak}</span>
                </div>
              </div>
            </div>

            {/* Visual Progress Bar */}
            {(() => {
              const completedCount = Object.values(completedPrayers).filter(Boolean).length;
              const percent = Math.round((completedCount / 5) * 100);
              
              let motivationMsg = "Establish your first prayer to build your daily fortress.";
              let motivationMsgAr = "ابدأ يومك بالصلاة لبناء حصنك الروحي.";
              
              if (completedCount === 5) {
                motivationMsg = "Alhamdulillah! Complete dedication. Your fortress is fully protected.";
                motivationMsgAr = "الحمد لله! تم إتمام جميع الصلوات. حصنك الروحي محمي بالكامل.";
              } else if (completedCount > 0) {
                motivationMsg = "Keep your light shining. Maintain your spiritual momentum.";
                motivationMsgAr = "حافظ على نورك مستمراً. واصل المحافظة على صلواتك.";
              }

              return (
                <div className="flex flex-col gap-3 mt-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-white/60 font-semibold">
                      {completedCount} of 5 Prayers Completed / {percent}%
                    </span>
                    <span className="text-[10px] text-white/40 italic">
                      Total historical prayers: {streakStats.totalCompleted}
                    </span>
                  </div>

                  {/* Outer bar container */}
                  <div className="w-full h-2.5 rounded-full bg-dark-pure/80 border border-dark-border/40 overflow-hidden relative p-0.5">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      className="h-full rounded-full bg-gradient-to-r from-brand via-orange-500 to-amber-400 shadow-[0_0_15px_rgba(249,115,22,0.6)]"
                    />
                  </div>

                  <div className="flex flex-col gap-0.5 mt-1 border-t border-dark-border/30 pt-3">
                    <p className="text-xs font-medium text-white/80 leading-relaxed">
                      {motivationMsg}
                    </p>
                    <p className="text-[10px] text-brand/90 font-medium">
                      {motivationMsgAr}
                    </p>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 w-full">
            {PRAYERS_CONFIG.map((prayer) => {
              const isCompleted = !!completedPrayers[prayer.id];
              const Icon = prayer.icon;

              return (
                <motion.button
                  key={prayer.id}
                  onClick={() => handleTogglePrayer(prayer.id)}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                  className={`p-5 rounded-xl border flex flex-col items-center justify-between gap-4 text-center cursor-pointer transition-all focus:outline-none relative overflow-hidden group ${
                    isCompleted
                      ? `${prayer.borderActive} bg-dark-card/90`
                      : 'border-dark-border/80 bg-dark-card/40 hover:border-white/20'
                  }`}
                >
                  {/* Subtle background glow active effect */}
                  <div 
                    className={`absolute inset-0 bg-gradient-to-b ${prayer.color} transition-opacity duration-300 pointer-events-none ${
                      isCompleted ? 'opacity-100' : 'opacity-0 group-hover:opacity-30'
                    }`}
                  />

                  {/* Glowing halo behind active icon */}
                  {isCompleted && (
                    <motion.div
                      layoutId={`halo-${prayer.id}`}
                      className="absolute w-12 h-12 rounded-full pointer-events-none"
                      style={{
                        background: prayer.glowColor,
                        filter: 'blur(12px)',
                        top: '15%',
                      }}
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ repeat: Infinity, duration: 2.5 }}
                    />
                  )}

                  {/* Icon wrapper */}
                  <div className="relative z-10 flex items-center justify-center w-12 h-12 rounded-full border border-dark-border/40 bg-dark-pure/60">
                    <motion.div
                      animate={isCompleted ? { rotate: [0, 15, 0], scale: [1, 1.12, 1] } : {}}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    >
                      <Icon 
                        size={22} 
                        className={`transition-colors duration-300 ${
                          isCompleted ? 'text-brand' : 'text-white/40'
                        }`} 
                      />
                    </motion.div>
                  </div>

                  {/* Labels */}
                  <div className="flex flex-col gap-0.5 relative z-10">
                    <span className={`text-sm font-extrabold tracking-wide uppercase ${
                      isCompleted ? 'text-white' : 'text-white/70'
                    }`}>
                      {prayer.name}
                    </span>
                    <span className={`text-xs font-medium font-sans ${
                      isCompleted ? 'text-brand' : 'text-white/30'
                    }`}>
                      {prayer.nameAr}
                    </span>
                  </div>

                  {/* Checkbox button state */}
                  <div className="relative z-10 w-full mt-1">
                    <div className={`py-1.5 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all border flex items-center justify-center gap-1 ${
                      isCompleted
                        ? 'bg-brand/10 border-brand/30 text-brand'
                        : 'bg-dark-pure/30 border-dark-border/60 text-white/30 group-hover:text-white/60 group-hover:border-white/20'
                    }`}>
                      {isCompleted ? (
                        <>
                          <Check size={10} strokeWidth={3} />
                          <span>Performed / تم</span>
                        </>
                      ) : (
                        <span>Mark Done / إتمام</span>
                      )}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Privacy & Information Alert Banner */}
          <div className="flex gap-2.5 p-3.5 rounded-lg bg-indigo-950/10 border border-indigo-500/10 text-indigo-400/80 items-start">
            <ShieldAlert size={14} className="mt-0.5 flex-shrink-0" />
            <p className="text-[10px] leading-relaxed">
              <strong>Local Commitment Data:</strong> Your prayers checked, streaks, and history data are stored locally in your secure repository. All operations run client-side, ensuring absolute confidentiality and zero external tracking.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
