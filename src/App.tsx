import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Landing } from './pages/Landing';
import { Dashboard } from './pages/Dashboard';
import { Statistics } from './pages/Statistics';
import { Settings } from './pages/Settings';
import { Leaderboard } from './pages/Leaderboard';
import { Navbar } from './components/Navbar';
import { motion, AnimatePresence } from 'motion/react';
import { Leaf } from 'lucide-react';

import { onSnapshot, collection, query, where, limit, orderBy } from 'firebase/firestore';
import { db } from './lib/firebase';
import { useToast } from './context/ToastContext';

function AppContent() {
  const { user, loading } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'timer' | 'stats' | 'profile' | 'leaderboard'>('timer');
  const [challengeDuelId, setChallengeDuelId] = useState<string | null>(null);

  // Challenge Listener
  React.useEffect(() => {
    if (!user) return;
    
    const q = query(
      collection(db, 'challenges'), 
      where('toId', '==', user.uid),
      where('status', '==', 'pending'),
      limit(1)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const ch = change.doc.data();
          showToast(`New challenge from ${ch.fromName}!`, 'info');
        }
      });
    }, (error) => {
       console.error("Challenge listener error", error);
    });

    return () => unsubscribe();
  }, [user, showToast]);

  // Achievement Listener
  React.useEffect(() => {
    if (!user) return;
    
    const q = query(
      collection(db, 'users', user.uid, 'achievements'),
      orderBy('unlockedAt', 'desc'),
      limit(1)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const ach = change.doc.data();
          showToast(`Achievement Unlocked: ${ach.title}! 🏆`, 'success');
        }
      });
    }, (error) => {
       console.error("Achievement listener error", error);
    });

    return () => unsubscribe();
  }, [user, showToast]);

  const handleStartDuel = (id: string) => {
    setChallengeDuelId(id);
    setActiveTab('timer');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center">
        <motion.div
          animate={{ 
            rotate: [0, 10, -10, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-emerald-500 mb-4"
        >
          <Leaf size={48} fill="currentColor" />
        </motion.div>
        <p className="text-gray-500 font-mono text-xs tracking-[0.3em] uppercase animate-pulse">
          Fueling Focus...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Landing />;
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-gray-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-500">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="max-w-7xl mx-auto px-4 pt-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {activeTab === 'timer' && <Dashboard challengeId={challengeDuelId} onDuelComplete={() => setChallengeDuelId(null)} />}
            {activeTab === 'stats' && <Statistics />}
            {activeTab === 'leaderboard' && <Leaderboard onStartDuel={handleStartDuel} />}
            {activeTab === 'profile' && <Settings />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Background elements */}
      <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/5 blur-[120px] rounded-full" />
        <div 
          className="absolute inset-0 opacity-[0.03]" 
          style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 0)', backgroundSize: '40px 40px' }} 
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AuthProvider>
  );
}
