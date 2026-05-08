import React from 'react';
import { motion } from 'motion/react';
import { FocusSession } from '../types';
import { Clock, Zap, Swords, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface RecentSessionsListProps {
  sessions: FocusSession[];
}

export const RecentSessionsList: React.FC<RecentSessionsListProps> = ({ sessions }) => {
  if (sessions.length === 0) {
    return (
      <div className="text-center py-12 bg-white/5 border border-white/10 border-dashed rounded-3xl">
        <p className="text-gray-500 text-sm">No sessions yet. Time to focus!</p>
      </div>
    );
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    return `${mins}m`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-3">
      {sessions.map((session) => (
        <motion.div
          key={session.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="group flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-all"
        >
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center",
              session.type === 'focus' ? "bg-emerald-500/20 text-emerald-500" : "bg-blue-500/20 text-blue-500"
            )}>
              {session.type === 'focus' ? <Clock size={18} /> : <Zap size={18} />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-white font-bold text-sm capitalize">
                  {session.type.replace('_', ' ')}
                </h4>
                {session.challengeId && (
                  <span className="bg-emerald-500/20 text-emerald-500 text-[8px] px-1.5 py-0.5 rounded-full font-black uppercase tracking-widest flex items-center gap-1">
                    <Swords size={8} /> Dual
                  </span>
                )}
              </div>
              <p className="text-gray-500 text-[10px] mt-0.5">
                {formatDate(session.startTime)} • {formatDuration(session.duration)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-amber-400 font-bold text-sm flex items-center justify-end gap-1">
                +{session.xpEarned} <Zap size={10} fill="currentColor" />
              </span>
              <span className="text-[10px] text-gray-600 block uppercase tracking-widest font-bold">XP</span>
            </div>
            <div className="text-emerald-500 opacity-50 group-hover:opacity-100 transition-opacity">
              <CheckCircle2 size={16} />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};
