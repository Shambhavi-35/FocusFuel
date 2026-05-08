import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RotateCcw, Coffee, Brain, Timer, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface TimerDisplayProps {
  timeLeft: number;
  isActive: boolean;
  mode: 'focus' | 'short_break' | 'long_break';
  onToggle: () => void;
  onReset: () => void;
  onSwitchMode: (mode: 'focus' | 'short_break' | 'long_break') => void;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  timeLeft,
  isActive,
  mode,
  onToggle,
  onReset,
  onSwitchMode,
}) => {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  
  const progress = (timeLeft / (mode === 'focus' ? 25 * 60 : mode === 'short_break' ? 5 * 60 : 15 * 60)) * 100;

  const isComplete = timeLeft === 0 && !isActive;

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white/5 backdrop-blur-lg rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-1 bg-white/5 overflow-hidden">
        <motion.div 
          className={cn(
            "h-full transition-colors duration-500",
            mode === 'focus' ? "bg-emerald-500" : "bg-indigo-400"
          )}
          initial={{ width: "100%" }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1, ease: "linear" }}
        />
      </div>

      <AnimatePresence>
        {isComplete && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.2 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/40 backdrop-blur-md"
          >
            <motion.div
              animate={{ 
                scale: [1, 1.2, 1],
                rotate: [0, 10, -10, 0]
              }}
              transition={{ duration: 0.5 }}
            >
              <CheckCircle2 size={64} className="text-emerald-500 mb-4" />
            </motion.div>
            <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Session Complete!</h3>
            <p className="text-emerald-400 font-bold text-xs mt-1">Well deserved progress earned.</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-2 mb-8 bg-black/20 p-1 rounded-full border border-white/5">
        <button
          onClick={() => onSwitchMode('focus')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all ${
            mode === 'focus' ? 'bg-emerald-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Brain size={14} />
          Focus
        </button>
        <button
          onClick={() => onSwitchMode('short_break')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all ${
            mode === 'short_break' ? 'bg-indigo-400 text-white shadow-lg' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Coffee size={14} />
          Break
        </button>
      </div>

      <div className="relative mb-8">
        <motion.div 
          key={timeLeft}
          initial={{ scale: 0.95, opacity: 0.8 }}
          animate={{ scale: 1, opacity: 1 }}
          className={cn(
            "text-8xl font-mono font-bold tracking-tighter transition-colors duration-500",
            mode === 'focus' ? "text-white" : "text-indigo-200"
          )}
        >
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </motion.div>
        
        {isActive && (
          <motion.div 
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className={cn(
              "absolute -top-4 -right-4 w-4 h-4 rounded-full blur-[2px]",
              mode === 'focus' ? "bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]" : "bg-indigo-400 shadow-[0_0_15px_rgba(129,140,248,0.5)]"
            )}
          />
        )}
      </div>

      <div className="flex items-center gap-6 justify-center w-full">
        <button
          onClick={onReset}
          className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 text-white transition-colors"
          title="Reset Timer"
        >
          <RotateCcw size={20} />
        </button>
        
        <button
          onClick={onToggle}
          className={`p-6 rounded-[28px] transition-all transform hover:scale-105 active:scale-95 shadow-xl ${
            isActive 
              ? 'bg-amber-500 hover:bg-amber-400 shadow-amber-500/20' 
              : mode === 'focus' 
                ? 'bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/20'
                : 'bg-indigo-500 hover:bg-indigo-400 shadow-indigo-500/20'
          }`}
        >
          {isActive ? <Pause size={32} className="text-white" fill="white" /> : <Play size={32} className="text-white ml-1" fill="white" />}
        </button>
        
        <div className="p-4 w-12" /> {/* Balanced spacer */}
      </div>

      <p className="mt-8 text-gray-500 text-[10px] font-black uppercase tracking-[0.3em]">
        {mode === 'focus' ? 'Maximum Output' : 'Restoration mode'}
      </p>
    </div>
  );
};
