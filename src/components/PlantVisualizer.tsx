import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sprout, Leaf, Flower2, Sun } from 'lucide-react';

interface PlantVisualizerProps {
  stage: number;
}

export const PlantVisualizer: React.FC<PlantVisualizerProps> = ({ stage }) => {
  // stage is 1-5
  
  const getStageIcon = () => {
    switch (stage) {
      case 1: return <Sprout size={48} className="text-emerald-400" />;
      case 2: return <div className="relative"><Leaf size={32} className="text-emerald-500 absolute -left-4 -top-2 rotate-[45deg]" /><Leaf size={32} className="text-emerald-500 absolute -right-4 -top-2 rotate-[-45deg]" /><Sprout size={48} className="text-emerald-400" /></div>;
      case 3: return <div className="flex flex-col items-center"><Leaf size={40} className="text-emerald-600 mb-[-10px]" /><Sprout size={64} className="text-emerald-500" /></div>;
      case 4: return <div className="flex flex-col items-center"><div className="w-8 h-8 rounded-full bg-amber-400 blur-[2px] mb-[-15px]" /><Sprout size={80} className="text-emerald-500" /></div>;
      case 5: return <div className="flex flex-col items-center animate-bounce-slow"><Flower2 size={96} className="text-amber-400" fill="currentColor" /><Sprout size={80} className="text-emerald-600 mt-[-20px]" /></div>;
      default: return <Sprout size={48} className="text-emerald-400" />;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-emerald-950/20 rounded-3xl border border-emerald-500/20 h-64 w-full relative overflow-hidden group">
      {/* Sunlight effect */}
      <div className="absolute top-4 right-4 opacity-20 group-hover:opacity-40 transition-opacity">
        <Sun size={120} className="text-amber-200 animate-spin-slow" />
      </div>

      <div className="relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={stage}
            initial={{ y: 20, opacity: 0, scale: 0.8 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -20, opacity: 0, scale: 1.2 }}
            transition={{ type: "spring", damping: 15 }}
            className="flex flex-col items-center"
          >
            {getStageIcon()}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-6 text-center">
        <h3 className="text-emerald-300 font-semibold text-lg">Focus Sunflower</h3>
        <p className="text-emerald-500/60 text-xs uppercase tracking-widest mt-1">
          Stage {stage} of 5
        </p>
      </div>

      {/* Dirt/Pot representation */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-4 bg-amber-900/40 rounded-t-full blur-[4px]" />
    </div>
  );
};
