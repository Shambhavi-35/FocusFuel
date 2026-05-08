import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Plus, X, Globe, AlertTriangle } from 'lucide-react';
import { productivityService } from '../services/productivityService';
import { UserProfile } from '../types';
import { cn } from '../lib/utils';
import { useToast } from '../context/ToastContext';

interface BlocklistManagerProps {
  profile: UserProfile;
  refreshProfile: () => void;
}

export const BlocklistManager: React.FC<BlocklistManagerProps> = ({ profile, refreshProfile }) => {
  const [newDistraction, setNewDistraction] = useState('');
  const { showToast } = useToast();
  const blocklist = profile.blocklist || [];

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDistraction.trim()) return;
    if (blocklist.includes(newDistraction.trim())) {
      showToast('Already in your guard list', 'info');
      return;
    }

    const newList = [...blocklist, newDistraction.trim()];
    await productivityService.updateBlocklist(profile.uid, newList);
    setNewDistraction('');
    refreshProfile();
    showToast('Added to focus guard', 'success');
  };

  const handleRemove = async (item: string) => {
    const newList = blocklist.filter(i => i !== item);
    await productivityService.updateBlocklist(profile.uid, newList);
    refreshProfile();
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 shadow-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center text-red-400">
          <Shield size={20} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Focus Guard</h2>
          <p className="text-gray-500 text-xs">Simulated app & site blocker</p>
        </div>
      </div>

      <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 mb-6 flex gap-3">
        <AlertTriangle className="text-amber-500 shrink-0" size={18} />
        <p className="text-[10px] text-amber-200/70 leading-relaxed italic">
          Sites added here will be flagged during "Deep Focus". Navigating away will trigger a Focus Breach notification.
        </p>
      </div>

      <form onSubmit={handleAdd} className="flex gap-2 mb-6">
        <div className="relative flex-1">
          <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" size={16} />
          <input
            type="text"
            value={newDistraction}
            onChange={(e) => setNewDistraction(e.target.value)}
            placeholder="e.g. twitter.com, Netflix"
            className="w-full bg-black/20 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-red-500/50 transition-colors"
          />
        </div>
        <button
          type="submit"
          className="p-2.5 bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-500/10"
        >
          <Plus size={20} />
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        <AnimatePresence initial={false}>
          {blocklist.map((item) => (
            <motion.div
              key={item}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/5 rounded-full group"
            >
              <span className="text-xs text-gray-300">{item}</span>
              <button 
                onClick={() => handleRemove(item)}
                className="text-gray-600 hover:text-red-400 transition-colors"
              >
                <X size={12} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        {blocklist.length === 0 && (
          <p className="text-[10px] text-gray-600 italic px-1">Your blocklist is empty. Add sites you want to avoid.</p>
        )}
      </div>
    </div>
  );
};
