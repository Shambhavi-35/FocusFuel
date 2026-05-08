import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Swords, Zap, MessageSquare, Send, Check, X, Clock, Flame, Sparkles } from 'lucide-react';
import { productivityService } from '../services/productivityService';
import { useAuth } from '../context/AuthContext';
import { LeaderboardEntry, Challenge } from '../types';
import { cn } from '../lib/utils';
import { useToast } from '../context/ToastContext';


const EmptyState = ({ message }: { message: string }) => (
  <div className="text-center py-20 bg-white/5 border border-white/10 border-dashed rounded-[32px]">
    <MessageSquare className="mx-auto text-gray-700 mb-4" size={48} />
    <p className="text-gray-500">{message}</p>
  </div>
);

export const Leaderboard: React.FC<{ onStartDuel?: (id: string) => void }> = ({ onStartDuel }) => {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [receivedChallenges, setReceivedChallenges] = useState<Challenge[]>([]);
  const [sentChallenges, setSentChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'received' | 'sent'>('leaderboard');
  const [selectedUser, setSelectedUser] = useState<LeaderboardEntry | null>(null);
  const [acceptedChallenge, setAcceptedChallenge] = useState<Challenge | null>(null);
  const [challengeMsg, setChallengeMsg] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    const [lbData, recvData, sentData] = await Promise.all([
      productivityService.getLeaderboard(),
      productivityService.getChallenges(user.uid),
      productivityService.getSentChallenges(user.uid)
    ]);
    if (lbData) setEntries(lbData);
    if (recvData) setReceivedChallenges(recvData);
    if (sentData) setSentChallenges(sentData);
    setLoading(false);
  };

  const handleSendChallenge = async () => {
    if (!selectedUser || !user || !profile) return;
    setSending(true);
    try {
      await productivityService.createChallenge(
        selectedUser.uid,
        selectedUser.displayName || 'User',
        profile.displayName || 'Focus User',
        challengeMsg || "I challenge you to a focus duel!"
      );
      showToast(`Challenge sent to ${selectedUser.displayName}`, 'success');
      setSelectedUser(null);
      setChallengeMsg('');
      loadData();
    } catch (e) {
      showToast('Failed to send challenge', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleUpdateChallenge = async (ch: Challenge, status: 'accepted' | 'completed') => {
    try {
      await productivityService.updateChallengeStatus(ch.id!, status);
      if (status === 'accepted') {
        setAcceptedChallenge(ch);
        showToast('Challenge accepted! Prepare for focus.', 'success');
      }
      loadData();
    } catch (e) {
      showToast('Failed to update challenge', 'error');
    }
  };

  const handleCancelChallenge = async (id: string) => {
    try {
      await productivityService.deleteChallenge(id);
      showToast('Challenge cancelled', 'info');
      loadData();
    } catch (e) {
      showToast('Failed to cancel challenge', 'error');
    }
  };

  const currentChallenger = entries.find(e => e.uid === acceptedChallenge?.fromId);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-32">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <Trophy className="text-amber-400" size={32} />
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight">Hall of Focus</h2>
            <p className="text-gray-500 text-sm">See how you stack up against the community</p>
          </div>
        </div>

        <div className="flex gap-1 bg-white/5 p-1 rounded-2xl border border-white/10">
          {(['leaderboard', 'received', 'sent'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all capitalize",
                activeTab === tab 
                  ? "bg-emerald-500 text-white shadow-lg" 
                  : "text-gray-500 hover:text-white"
              )}
            >
              {tab}
              {tab === 'received' && receivedChallenges.length > 0 && (
                <span className="ml-2 bg-red-500 text-[10px] px-1.5 py-0.5 rounded-full text-white">
                  {receivedChallenges.filter(c => c.status === 'pending').length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-8">
          <AnimatePresence mode="wait">
            {activeTab === 'leaderboard' ? (
          <motion.div
            key="lb"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white/5 border border-white/10 rounded-[32px] overflow-hidden shadow-2xl"
          >
            {/* List entries Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                {/* ... (keep table header) */}
                <thead>
                  <tr className="border-b border-white/10 text-[10px] uppercase tracking-widest text-gray-500 font-bold">
                    <th className="px-8 py-4">Rank</th>
                    <th className="px-8 py-4">Focuser</th>
                    <th className="px-8 py-4">Level</th>
                    <th className="px-8 py-4">XP</th>
                    <th className="px-8 py-4">Streak</th>
                    <th className="px-8 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {entries.map((entry) => (
                    <tr 
                      key={entry.uid} 
                      className={cn(
                        "group hover:bg-white/5 transition-colors",
                        entry.uid === user?.uid && "bg-emerald-500/10"
                      )}
                    >
                      <td className="px-8 py-6">
                        <div className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm",
                          entry.rank === 1 ? "bg-amber-400 text-black" :
                          entry.rank === 2 ? "bg-slate-300 text-black" :
                          entry.rank === 3 ? "bg-amber-700 text-white" :
                          "bg-white/10 text-gray-400"
                        )}>
                          {entry.rank}
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/10 bg-black/20">
                            {entry.photoURL ? (
                              <img src={entry.photoURL} alt="" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-emerald-500 font-bold">
                                {entry.displayName[0]}
                              </div>
                            )}
                          </div>
                          <div>
                            <span className="text-white font-bold block">{entry.displayName}</span>
                            {entry.uid === user?.uid && (
                              <span className="text-emerald-500 text-[10px] font-bold uppercase tracking-widest">You</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 font-mono text-gray-300">Lvl {entry.level}</td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-1.5 text-amber-400">
                          <Zap size={14} />
                          <span className="font-bold">{entry.xp}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        {entry.streak.current > 0 && (
                          <div className="flex items-center gap-1.5 text-orange-500">
                            <Flame size={14} />
                            <span className="font-bold">{entry.streak.current}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-8 py-6 text-right">
                        {entry.uid !== user?.uid && (
                          <button
                            onClick={() => setSelectedUser(entry)}
                            className="p-2 text-gray-500 hover:text-emerald-500 transition-colors opacity-0 group-hover:opacity-100"
                          >
                            <Swords size={20} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        ) : activeTab === 'received' ? (
          <motion.div
            key="recv"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            {receivedChallenges.map((ch) => (
              <div 
                key={ch.id}
                className="bg-white/5 border border-white/10 rounded-3xl p-6 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-500">
                    <Swords size={24} />
                  </div>
                  <div>
                    <h4 className="text-white font-bold">
                      {ch.fromName} <span className="text-gray-500 font-normal"> challenged you</span>
                    </h4>
                    <p className="text-gray-400 text-sm mt-1">"{ch.message}"</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {ch.status === 'pending' ? (
                    <>
                      <button 
                        onClick={() => handleUpdateChallenge(ch, 'accepted')}
                        className="px-4 py-2 bg-emerald-500 text-white rounded-xl text-sm font-bold hover:bg-emerald-400 transition-colors flex items-center gap-2"
                      >
                        <Check size={16} /> Accept
                      </button>
                      <button 
                         onClick={() => handleCancelChallenge(ch.id!)}
                        className="px-4 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm font-bold hover:bg-red-500/30 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </>
                  ) : ch.status === 'accepted' ? (
                    <button 
                      onClick={() => setAcceptedChallenge(ch)}
                      className="px-4 py-2 bg-white/10 text-emerald-400 rounded-xl text-sm font-bold hover:bg-white/20 transition-colors border border-emerald-500/30"
                    >
                      View Dual
                    </button>
                  ) : (
                    <span className="px-4 py-2 bg-white/5 text-gray-500 rounded-xl text-sm font-bold capitalize">
                      {ch.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
            
            {receivedChallenges.length === 0 && (
              <EmptyState message="No received challenges yet." />
            )}
          </motion.div>
        ) : (
          <motion.div
            key="sent"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            {sentChallenges.map((ch) => (
              <div 
                key={ch.id}
                className="bg-white/5 border border-white/10 rounded-3xl p-6 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-gray-500">
                    <Send size={20} />
                  </div>
                  <div>
                    <h4 className="text-white font-bold">
                       Challenge to <span className="text-emerald-500">{ch.toName || 'User'}</span>
                    </h4>
                    <p className="text-gray-400 text-sm mt-1">Status: <span className="text-emerald-500 font-bold capitalize italic">{ch.status}</span></p>
                  </div>
                </div>

                {ch.status === 'pending' ? (
                  <button 
                    onClick={() => handleCancelChallenge(ch.id!)}
                    className="px-4 py-2 bg-red-500/10 text-red-400 rounded-xl text-xs font-bold hover:bg-red-500/20 transition-all border border-red-500/20"
                  >
                    Cancel Challenge
                  </button>
                ) : (
                   <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{ch.status}</span>
                )}
              </div>
            ))}
            
            {sentChallenges.length === 0 && (
              <EmptyState message="You haven't sent any challenges yet." />
            )}
          </motion.div>
        )}
      </AnimatePresence>
        </div>

        {/* Info Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-white/5 border border-white/10 rounded-3xl p-6 shadow-xl">
            <h3 className="text-white font-bold mb-4 flex items-center gap-2">
              <Zap className="text-amber-400" size={18} />
              Hall Rules
            </h3>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-500 shrink-0">
                  <Flame size={16} />
                </div>
                <div>
                  <h4 className="text-white text-[10px] font-bold uppercase tracking-widest">Streaks</h4>
                  <p className="text-gray-500 text-[10px] mt-1 leading-relaxed">Focus daily to keep your rank.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-500 shrink-0">
                  <Zap size={16} />
                </div>
                <div>
                  <h4 className="text-white text-[10px] font-bold uppercase tracking-widest">XP Points</h4>
                  <p className="text-gray-500 text-[10px] mt-1 leading-relaxed">Rank based on focus time.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-emerald-500/10 border border-emerald-500/20 rounded-3xl p-6 relative overflow-hidden group">
             <Sparkles className="absolute -right-4 -bottom-4 w-24 h-24 text-emerald-500/10 group-hover:scale-110 transition-transform" />
             <h3 className="text-emerald-500 font-bold mb-1 text-sm uppercase tracking-wide">Elite Goal</h3>
             <p className="text-emerald-100/70 text-[10px] leading-relaxed">Top 3 users gain early access to new plant species!</p>
          </section>
        </div>
      </div>

      {/* Duel Start Modal */}
      <AnimatePresence>
        {acceptedChallenge && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAcceptedChallenge(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-[#0c0c0c] border border-emerald-500/20 p-10 rounded-[48px] z-[101] shadow-[0_0_50px_rgba(16,185,129,0.1)]"
            >
              <div className="flex items-center justify-between mb-8">
                  <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-500">
                    <Swords size={32} />
                  </div>
                  <div className="text-right">
                    <h3 className="text-2xl font-bold text-white">Focus Dual</h3>
                    <p className="text-emerald-500 text-xs font-bold uppercase tracking-widest">Extra XP Active</p>
                  </div>
              </div>

              <div className="flex items-center justify-center gap-8 mb-8 p-6 bg-white/5 rounded-[32px] border border-white/5 relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/5 to-emerald-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                  
                  {/* Participant A: Challenger */}
                  <div className="flex flex-col items-center gap-3 relative z-10">
                    <div className="w-20 h-20 rounded-[24px] border-2 border-white/10 overflow-hidden shadow-2xl rotate-[-3deg]">
                        {currentChallenger?.photoURL ? (
                          <img src={currentChallenger.photoURL} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 font-bold text-xl">
                            {acceptedChallenge.fromName[0]}
                          </div>
                        )}
                    </div>
                    <div className="text-center">
                      <span className="text-xs font-black text-white uppercase tracking-tighter block truncate max-w-[100px]">
                        {acceptedChallenge.fromName}
                      </span>
                      <div className="flex items-center justify-center gap-1 mt-1">
                        <Zap size={10} className="text-amber-400" />
                        <span className="text-[10px] text-gray-500 font-mono">{currentChallenger?.xp || '?'} XP</span>
                      </div>
                    </div>
                  </div>

                  <div className="relative flex items-center justify-center">
                    <div className="w-px h-12 bg-white/10" />
                    <div className="absolute bg-[#0c0c0c] px-3 py-1 border border-white/10 rounded-full text-[10px] font-black text-gray-400 italic">
                      VS
                    </div>
                  </div>

                  {/* Participant B: Current User */}
                  <div className="flex flex-col items-center gap-3 relative z-10">
                    <div className="w-20 h-20 rounded-[24px] border-2 border-emerald-500 overflow-hidden shadow-[0_0_20px_rgba(16,185,129,0.3)] rotate-[3deg]">
                        {profile?.photoURL ? (
                          <img src={profile.photoURL} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 font-bold text-xl">
                            {profile?.displayName?.[0] || 'U'}
                          </div>
                        )}
                    </div>
                    <div className="text-center">
                      <span className="text-xs font-black text-emerald-500 uppercase tracking-tighter block truncate max-w-[100px]">
                        You
                      </span>
                      <div className="flex items-center justify-center gap-1 mt-1">
                        <Zap size={10} className="text-amber-400" />
                        <span className="text-[10px] text-gray-500 font-mono">{profile?.xp || 0} XP</span>
                      </div>
                    </div>
                  </div>
              </div>
              
              <div className="bg-emerald-500/10 rounded-3xl p-6 mb-8 text-left border border-emerald-500/20 relative overflow-hidden">
                <Sparkles className="absolute -right-4 -top-4 w-24 h-24 text-emerald-500/10" />
                <span className="text-[10px] uppercase tracking-widest text-emerald-500 font-bold mb-2 block">Mission</span>
                <p className="text-gray-200 italic relative z-10">"{acceptedChallenge.message}"</p>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  onClick={() => {
                    onStartDuel?.(acceptedChallenge.id!);
                    setAcceptedChallenge(null);
                  }}
                  className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-bold hover:bg-emerald-400 transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center justify-center gap-3 group"
                >
                  <Flame size={20} className="group-hover:animate-bounce" />
                  Start Focus Duel
                </button>
                <button
                  onClick={() => setAcceptedChallenge(null)}
                  className="w-full py-4 bg-white/5 text-gray-400 rounded-2xl font-bold hover:bg-white/10 transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Challenge Modal */}
      <AnimatePresence>
        {selectedUser && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedUser(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-[#0a0a0a] border border-white/10 p-8 rounded-[40px] z-[101] shadow-2xl"
            >
              <Swords className="text-emerald-500 mb-6" size={40} />
              <h3 className="text-2xl font-bold text-white mb-2">Challenge {selectedUser.displayName}</h3>
              <p className="text-gray-500 text-sm mb-6">Send a friendly focus challenge to motivate each other.</p>
              
              <div className="space-y-4">
                <textarea
                  value={challengeMsg}
                  onChange={(e) => setChallengeMsg(e.target.value)}
                  placeholder="I challenge you to a focus duel!"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white text-sm focus:border-emerald-500/50 outline-none transition-colors h-32 resize-none"
                />
                
                <div className="flex gap-3">
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="flex-1 px-6 py-3 bg-white/5 text-gray-400 rounded-2xl font-bold hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSendChallenge}
                    disabled={sending}
                    className="flex-1 px-6 py-3 bg-emerald-500 text-white rounded-2xl font-bold hover:bg-emerald-400 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Send size={18} />
                    {sending ? 'Sending...' : 'Send Duel'}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
