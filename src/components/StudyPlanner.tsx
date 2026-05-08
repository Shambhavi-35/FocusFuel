import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Brain, Calendar, Target, Sparkles, Loader2, ListChecks, ArrowRight } from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { Task } from '../types';
import { cn } from '../lib/utils';

interface StudyPlannerProps {
  tasks: Task[];
}

export const StudyPlanner: React.FC<StudyPlannerProps> = ({ tasks }) => {
  const [goals, setGoals] = useState('');
  const [deadline, setDeadline] = useState('');
  const [plan, setPlan] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleGeneratePlan = async () => {
    if (!goals || !deadline) return;
    setLoading(true);
    try {
      const generatedPlan = await geminiService.generateStudyPlan(goals, deadline, tasks);
      setPlan(generatedPlan);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 shadow-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400">
          <Brain size={20} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">AI Study Planner</h2>
          <p className="text-gray-500 text-xs">Gemini-powered personalized schedules</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest px-1 block mb-2">Main Goal</label>
          <div className="relative">
            <Target className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" size={16} />
            <input
              type="text"
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
              placeholder="e.g. Master React Hooks for Exam"
              className="w-full bg-black/20 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-indigo-500/50 transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="text-[10px] text-gray-500 uppercase font-black tracking-widest px-1 block mb-2">Deadline</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" size={16} />
            <input
              type="text"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              placeholder="e.g. Next Friday"
              className="w-full bg-black/20 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500/50 transition-colors [color-scheme:dark]"
            />
          </div>
        </div>

        <button
          onClick={handleGeneratePlan}
          disabled={loading || !goals || !deadline}
          className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:grayscale disabled:hover:scale-100 shadow-lg shadow-indigo-500/20"
        >
          {loading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <>
              <Sparkles size={18} />
              Generate Sprint Plan
            </>
          )}
        </button>
      </div>

      <AnimatePresence>
        {plan && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-8 pt-8 border-t border-white/10 overflow-hidden"
          >
            <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-2xl p-5 mb-6">
              <h3 className="text-indigo-400 font-bold text-sm flex items-center gap-2 mb-2">
                <Sparkles size={14} /> {plan.title}
              </h3>
              <p className="text-gray-400 text-xs leading-relaxed">{plan.overview}</p>
            </div>

            <div className="space-y-4 mb-6">
              <h4 className="text-[10px] text-gray-500 uppercase font-black tracking-widest px-1">Milestones</h4>
              {plan.milestones.map((m: any, i: number) => (
                <div key={i} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-indigo-500" />
                    {i !== plan.milestones.length - 1 && <div className="w-px flex-1 bg-white/10 my-1" />}
                  </div>
                  <div className="pb-4">
                    <span className="text-indigo-400 font-mono text-[10px] block mb-1">{m.time}</span>
                    <p className="text-white text-sm font-bold">{m.task}</p>
                    <span className={cn(
                      "text-[8px] uppercase font-black tracking-widest px-1.5 py-0.5 rounded-full mt-1 inline-block",
                      m.focus === 'High' ? "bg-red-500/20 text-red-400" :
                      m.focus === 'Medium' ? "bg-amber-500/20 text-amber-400" :
                      "bg-emerald-500/20 text-emerald-400"
                    )}>
                      {m.focus} Intensity
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white/5 rounded-2xl p-4">
              <h4 className="text-[10px] text-gray-500 uppercase font-black tracking-widest px-1 mb-3">Coach's Tips</h4>
              <ul className="space-y-2">
                {plan.tips.map((tip: string, i: number) => (
                  <li key={i} className="text-gray-400 text-xs flex gap-2">
                    <ArrowRight className="shrink-0 text-indigo-500" size={12} />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
