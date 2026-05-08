import React from 'react';
import { motion } from 'motion/react';
import { Achievement } from '../types';
import { cn } from '../lib/utils';
import { Award } from 'lucide-react';

interface AchievementCardProps {
  achievement: Achievement;
}

export const AchievementCard: React.FC<AchievementCardProps> = ({ achievement }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center gap-4 transition-all hover:bg-white/10"
    >
      <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center text-2xl">
        {achievement.icon}
      </div>
      <div>
        <h4 className="text-white font-bold text-sm">{achievement.title}</h4>
        <p className="text-gray-500 text-xs">{achievement.description}</p>
        <span className="text-[10px] text-emerald-500/50 mt-1 block">
          Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
        </span>
      </div>
    </motion.div>
  );
};
