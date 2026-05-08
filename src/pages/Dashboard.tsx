import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy, TrendingUp, Calendar, Clock, Zap, Leaf } from 'lucide-react';
import { TimerDisplay } from '../components/TimerDisplay';
import { PlantVisualizer } from '../components/PlantVisualizer';
import { QuoteDisplay } from '../components/QuoteDisplay';
import { TaskList } from '../components/TaskList';
import { SoundscapeSelector } from '../components/SoundscapeSelector';
import { useAuth } from '../context/AuthContext';
import { useTimer } from '../hooks/useTimer';
import { productivityService } from '../services/productivityService';
import { geminiService } from '../services/geminiService';
import { Plant, FocusSession } from '../types';
import confetti from 'canvas-confetti';
import { cn } from '../lib/utils';
import { Sparkles, Swords, X as CloseIcon, History, Shield, EyeOff, Layout } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { RecentSessionsList } from '../components/RecentSessionsList';
import { StudyPlanner } from '../components/StudyPlanner';
import { BlocklistManager } from '../components/BlocklistManager';

interface DashboardProps {
  challengeId?: string | null;
  onDuelComplete?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ challengeId, onDuelComplete }) => {
  const { user, profile, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const [plant, setPlant] = useState<Plant | null>(null);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [recentSessions, setRecentSessions] = useState<FocusSession[]>([]);
  const [isDeepFocus, setIsDeepFocus] = useState(false);
  const [isFocusLocked, setIsFocusLocked] = useState(false);
  const [tasks, setTasks] = useState<any[]>([]);
  
  const timer = useTimer(profile?.settings || { focusTime: 25, shortBreak: 5, longBreak: 15 });

  useEffect(() => {
    if (user) {
      loadPlantData();
      loadRecentSessions();
      loadTasks();
    }
  }, [user]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && isFocusLocked && timer.isActive) {
        const distractionMsg = profile?.blocklist && profile.blocklist.length > 0 
          ? `⚠️ FOCUS BREACH! You were supposed to avoid distractions like ${profile.blocklist[0]}!`
          : "⚠️ FOCUS BREACH! You've left the focus zone!";
        showToast(distractionMsg, "error");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [isFocusLocked, timer.isActive]);

  const loadTasks = async () => {
    if (!user) return;
    const t = await productivityService.getTasks(user.uid);
    setTasks(t);
  };

  useEffect(() => {
    if (profile && user) {
        generateInsight();
    }
  }, [profile?.level]);

  const loadRecentSessions = async () => {
    if (!user) return;
    const sessions = await productivityService.getRecentSessions(user.uid, 5);
    if (sessions) setRecentSessions(sessions);
  };

  const generateInsight = async () => {
    if (!user || !profile) return;
    const recent = await productivityService.getRecentSessions(user.uid);
    const insight = await geminiService.getFocusInsights(profile, recent || []);
    setAiInsight(insight);
  };

  const loadPlantData = async () => {
    if (!user) return;
    let currentPlant = await productivityService.getPlant(user.uid);
    if (!currentPlant) {
      await productivityService.createInitialPlant(user.uid);
      currentPlant = await productivityService.getPlant(user.uid);
    }
    setPlant(currentPlant);
  };

  const handleSessionComplete = async () => {
    if (!user || !profile) return;
    
    const xpPerSession = timer.mode === 'focus' ? (challengeId ? 25 : 10) : 2;
    const durationInSeconds = timer.timeLeft === 0 ? (timer.mode === 'focus' ? profile.settings.focusTime * 60 : profile.settings.shortBreak * 60) : 0;
    
    if (durationInSeconds > 0) {
      await productivityService.saveSession({
        userId: user.uid,
        startTime: new Date().toISOString(),
        duration: durationInSeconds,
        type: timer.mode,
        status: 'completed',
        xpEarned: xpPerSession,
        challengeId: challengeId || undefined
      });

      await productivityService.updateUserStats(user.uid, xpPerSession, durationInSeconds);
      
      if (timer.mode === 'focus') {
        if (challengeId) {
          await productivityService.updateChallengeStatus(challengeId, 'completed');
          showToast('DUAL VICTORY! Extra XP earned!', 'success');
          
          // Special Duel Confetti
          const duration = 5 * 1000;
          const animationEnd = Date.now() + duration;
          const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };
          const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

          const interval: any = setInterval(function() {
            const timeLeft = animationEnd - Date.now();
            if (timeLeft <= 0) return clearInterval(interval);
            const particleCount = 50 * (timeLeft / duration);
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
          }, 250);

          onDuelComplete?.();
        } else {
          showToast('Focus session complete! XP earned.', 'success');
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#10b981', '#fbbf24', '#ffffff']
          });
        }

        if (plant) {
          await productivityService.updatePlantGrowth(user.uid, plant.id!, durationInSeconds);
        }
      } else {
        showToast('Break finished! Ready to focus?', 'info');
      }
      
      await refreshProfile();
      loadPlantData();
      loadRecentSessions();
    }
  };

  // Watch for timer completion
  useEffect(() => {
    if (timer.isActive === false && timer.timeLeft === 0) {
      handleSessionComplete();
      if (isFocusLocked) setIsFocusLocked(false);
      if (isDeepFocus) setIsDeepFocus(false);
    }
  }, [timer.isActive, timer.timeLeft]);

  if (isDeepFocus) {
    return (
      <div className="fixed inset-0 z-[100] bg-[#050505] flex flex-col items-center justify-center p-8">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="max-w-4xl w-full flex flex-col items-center gap-12"
        >
          <div className="flex flex-col items-center gap-4 text-center">
            <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">Deep Focus Enabled</h1>
            <p className="text-gray-500 text-sm max-w-md">No distractions. Just you, your plant, and your purpose.</p>
          </div>

          <div className="w-full max-w-lg">
            <TimerDisplay 
              timeLeft={timer.timeLeft}
              isActive={timer.isActive}
              mode={timer.mode}
              onToggle={timer.toggleTimer}
              onReset={timer.resetTimer}
              onSwitchMode={timer.switchMode}
            />
          </div>

          <div className="w-64">
            <PlantVisualizer stage={plant?.stage || 1} />
          </div>

          {(profile?.blocklist?.length || 0) > 0 && (
            <div className="flex flex-col items-center gap-2">
              <span className="text-[10px] text-gray-600 font-black uppercase tracking-[0.2em]">Guard Active For</span>
              <div className="flex flex-wrap justify-center gap-2 max-w-sm">
                {profile?.blocklist?.map(item => (
                  <span key={item} className="px-3 py-1 bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold rounded-full">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4">
             <button
                onClick={() => setIsDeepFocus(false)}
                className="px-8 py-3 bg-white/5 border border-white/10 rounded-2xl text-gray-400 hover:text-white transition-all text-xs font-bold uppercase tracking-widest"
             >
                Exit Deep Focus
             </button>
             {timer.isActive && (
                <button
                  onClick={() => setIsFocusLocked(!isFocusLocked)}
                  className={cn(
                    "px-8 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-2",
                    isFocusLocked ? "bg-red-500/20 text-red-400" : "bg-emerald-500 text-white"
                  )}
                >
                   {isFocusLocked ? <Shield size={14} /> : <EyeOff size={14} />}
                   {isFocusLocked ? 'Focus Locked' : 'Enable Lock'}
                </button>
             )}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-32">
      {/* Left Column: Timer & Quote */}
      <div className="lg:col-span-7 space-y-8">
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Clock className="text-emerald-500" size={24} />
              <h2 className="text-2xl font-bold text-white tracking-tight">Focus Session</h2>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsDeepFocus(true)}
                className="p-2 bg-white/5 border border-white/10 rounded-xl text-gray-400 hover:text-emerald-500 transition-all group relative"
              >
                <Layout size={18} />
                <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-black text-[8px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Deep Focus</span>
              </button>
              {challengeId && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 bg-emerald-500 px-4 py-2 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.4)]"
              >
                <Swords size={16} className="text-white animate-bounce" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">Dual Active</span>
                <button onClick={onDuelComplete} className="ml-2 hover:text-white/70 transition-colors">
                    <CloseIcon size={14} />
                </button>
              </motion.div>
            )}
            </div>
          </div>
          <TimerDisplay 
            timeLeft={timer.timeLeft}
            isActive={timer.isActive}
            mode={timer.mode}
            onToggle={timer.toggleTimer}
            onReset={timer.resetTimer}
            onSwitchMode={timer.switchMode}
          />
        </section>

        <TaskList userId={user.uid} />

        <StudyPlanner tasks={tasks} />
        
        {profile && (
          <BlocklistManager profile={profile} refreshProfile={refreshProfile} />
        )}

        {aiInsight && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl relative overflow-hidden"
          >
            <Sparkles className="absolute -right-2 -top-2 text-emerald-500/20 w-24 h-24 rotate-12" />
            <h4 className="text-emerald-500 text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                <Sparkles size={14} />
                AI Focus Insight
            </h4>
            <p className="text-emerald-100 text-sm italic leading-relaxed relative z-10">
                "{aiInsight}"
            </p>
          </motion.div>
        )}

        <QuoteDisplay />
      </div>

      {/* Right Column: Plant & Stats Summary */}
      <div className="lg:col-span-5 space-y-8">
        <section>
          <div className="flex items-center gap-3 mb-6">
            <Leaf className="text-emerald-500" size={24} />
            <h2 className="text-2xl font-bold text-white tracking-tight">Your Growth</h2>
          </div>
          <PlantVisualizer stage={plant?.stage || 1} />
        </section>

        <section>
           <SoundscapeSelector />
        </section>

        <section className="bg-white/5 border border-white/10 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white">Daily Summary</h3>
            <span className="text-xs font-semibold text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full uppercase tracking-wider">
              Today
            </span>
          </div>
          {/* ... existing StatCard grid ... */}
          <div className="grid grid-cols-2 gap-4">
            <StatCard 
              icon={<Zap size={18} />} 
              label="XP Progress" 
              value={`${profile?.xp || 0} / ${((profile?.level || 1) * 100)}`} 
              color="text-amber-400"
            />
            <StatCard 
              icon={<Trophy size={18} />} 
              label="Current Level" 
              value={profile?.level || 1} 
              color="text-emerald-400"
            />
            <StatCard 
              icon={<TrendingUp size={18} />} 
              label="Best Streak" 
              value={`${profile?.streak.max || 0} Days`} 
              color="text-orange-500"
            />
            <StatCard 
              icon={<Calendar size={18} />} 
              label="Today's Sessions" 
              value={timer.sessionsCompleted} 
              color="text-blue-400"
            />
          </div>

          <div className="mt-8">
             <div className="flex justify-between text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-2">
                <span>Progress to Level { (profile?.level || 1) + 1 }</span>
                <span>{ Math.round(((profile?.xp || 0) % 100)) }%</span>
             </div>
             <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(profile?.xp || 0) % 100}%` }}
                    className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                />
             </div>
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <History className="text-emerald-500" size={24} />
              <h2 className="text-2xl font-bold text-white tracking-tight">Recent Sessions</h2>
            </div>
          </div>
          <RecentSessionsList sessions={recentSessions} />
        </section>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, color }: { icon: React.ReactNode, label: string, value: string | number, color: string }) => (
  <div className="bg-white/5 border border-white/5 rounded-2xl p-4 transition-transform hover:scale-[1.02]">
    <div className={cn("mb-2", color)}>{icon}</div>
    <div className="text-2xl font-bold text-white tracking-tight">{value}</div>
    <div className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mt-1">{label}</div>
  </div>
);
