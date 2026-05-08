import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, X, Trophy, Zap, Clock, Share2, Play, Volume2 } from 'lucide-react';
import { FocusSession } from '../types';
import { geminiService } from '../services/geminiService';
import { cn } from '../lib/utils';

interface FocusRecapReelProps {
  session: FocusSession;
  onClose: () => void;
}

export const FocusRecapReel: React.FC<FocusRecapReelProps> = ({ session, onClose }) => {
  const [recap, setRecap] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const fetchRecap = async () => {
      const data = await geminiService.getSessionRecap(session);
      setRecap(data);
      setLoading(false);
    };
    fetchRecap();
  }, [session]);

  useEffect(() => {
    if (!loading && recap) {
      const timer = setInterval(() => {
        setStage((prev) => (prev + 1) % 4);
      }, 4000);
      return () => clearInterval(timer);
    }
  }, [loading, recap]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center p-8">
        <motion.div
           animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
           transition={{ repeat: Infinity, duration: 2 }}
           className="text-emerald-500 mb-6"
        >
          <Sparkles size={48} />
        </motion.div>
        <p className="text-gray-500 font-mono text-sm uppercase tracking-[0.3em] font-black animate-pulse">
           Generating Cinematic Recap...
        </p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[200] bg-black overflow-hidden flex flex-col items-center justify-center">
      {/* Background Cinematic Shimmer */}
      <div className="absolute inset-0 opacity-40">
         <motion.div 
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 bg-gradient-to-tr from-emerald-900/40 via-indigo-900/40 to-black"
         />
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(16,185,129,0.1),transparent_70%)]" />
      </div>

      <button 
        onClick={onClose}
        className="absolute top-8 right-8 z-50 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all border border-white/10"
      >
        <X size={24} />
      </button>

      <div className="relative z-10 w-full max-w-lg h-full flex flex-col items-center justify-center p-8 text-center">
        <AnimatePresence mode="wait">
          {stage === 0 && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="flex justify-center">
                <div className="w-20 h-20 bg-emerald-500/20 rounded-3xl flex items-center justify-center text-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                  <Trophy size={40} />
                </div>
              </div>
              <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter leading-none">
                The Mission <br /> <span className="text-emerald-500">Completed</span>
              </h2>
              <p className="text-gray-400 font-mono text-sm tracking-widest">SESSION HIGHLIGHTS</p>
            </motion.div>
          )}

          {stage === 1 && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="grid grid-cols-2 gap-4 w-full"
            >
              <StatCard label="Duration" value={`${Math.round(session.duration / 60)}m`} icon={<Clock size={20} />} />
              <StatCard label="Energy Gained" value={`+${session.xpEarned} XP`} icon={<Zap size={20} />} color="text-amber-400" />
              <div className="col-span-2 bg-white/5 border border-white/10 p-6 rounded-[32px] backdrop-blur-xl">
                 <p className="text-gray-500 text-[10px] uppercase font-black tracking-widest mb-2">Vibe Detected</p>
                 <p className="text-2xl font-bold text-white tracking-tight italic">"{recap?.headline}"</p>
              </div>
            </motion.div>
          )}

          {stage === 2 && (
            <motion.div
              key="story"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <Sparkles className="mx-auto text-emerald-500" size={40} />
              <p className="text-3xl font-black text-white leading-tight italic tracking-tighter">
                {recap?.narrative}
              </p>
            </motion.div>
          )}

          {stage === 3 && (
            <motion.div
              key="share"
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="space-y-8"
            >
              <div className="text-center">
                 <h3 className="text-white text-xl font-bold mb-2">Ready to Inspire?</h3>
                 <p className="text-gray-500 text-sm">Your focus journey is a beacon for others.</p>
              </div>
              <div className="flex flex-col gap-4 w-full">
                 <button className="w-full py-5 bg-emerald-500 text-white rounded-[24px] font-black uppercase tracking-widest text-sm flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                    <Share2 size={20} /> Share Achievement
                 </button>
                 <button 
                  onClick={() => setStage(0)}
                  className="w-full py-5 bg-white/5 text-gray-400 rounded-[24px] font-black uppercase tracking-widest text-sm border border-white/10 hover:bg-white/10"
                 >
                    Watch Again
                 </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Progress Bars */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-2 w-full max-w-[200px]">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-1 flex-1 bg-white/10 rounded-full overflow-hidden">
            {stage === i && (
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ duration: 4, ease: "linear" }}
                className="h-full bg-emerald-500"
              />
            )}
            {stage > i && <div className="h-full w-full bg-emerald-500/40" />}
          </div>
        ))}
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon, color = "text-emerald-500" }: { label: string, value: string, icon: React.ReactNode, color?: string }) => (
  <div className="bg-white/5 border border-white/10 p-6 rounded-[32px] backdrop-blur-xl flex flex-col items-center gap-2">
    <div className={cn("p-2 bg-white/5 rounded-xl", color)}>
      {icon}
    </div>
    <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest">{label}</span>
    <span className="text-2xl font-black text-white tracking-tighter">{value}</span>
  </div>
);
