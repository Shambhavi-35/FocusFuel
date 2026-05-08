import React from 'react';
import { motion } from 'motion/react';
import { 
  Timer, 
  Settings, 
  LogOut, 
  Flame, 
  Leaf,
  LayoutDashboard,
  Trophy,
  BarChart3
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { logout, loginWithGoogle } from '../lib/firebase';
import { cn } from '../lib/utils';

interface NavbarProps {
  activeTab: 'timer' | 'stats' | 'profile' | 'leaderboard';
  setActiveTab: (tab: 'timer' | 'stats' | 'profile' | 'leaderboard') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { user, profile } = useAuth();

  return (
    <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-black/60 backdrop-blur-xl border border-white/10 rounded-full px-4 py-3 shadow-2xl flex items-center gap-2">
      <NavButton 
        active={activeTab === 'timer'} 
        onSelect={() => setActiveTab('timer')}
        icon={<Timer size={20} />}
        label="Timer"
      />
      <NavButton 
        active={activeTab === 'stats'} 
        onSelect={() => setActiveTab('stats')}
        icon={<BarChart3 size={20} />}
        label="Stats"
      />
      <NavButton 
        active={activeTab === 'leaderboard'} 
        onSelect={() => setActiveTab('leaderboard')}
        icon={<Trophy size={20} />}
        label="Hall"
      />
      
      <NavButton 
        active={activeTab === 'profile'} 
        onSelect={() => setActiveTab('profile')}
        icon={<Settings size={20} />}
        label="Settings"
      />
      
      <div className="w-[1px] h-6 bg-white/10 mx-2" />
      
      {user ? (
        <button 
          onClick={logout}
          className="flex items-center gap-2 px-4 py-2 rounded-full text-gray-400 hover:text-red-400 transition-colors text-sm font-medium"
        >
          <LogOut size={20} />
          <span className="hidden md:inline">Sign Out</span>
        </button>
      ) : (
        <button 
          onClick={loginWithGoogle}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500 text-white hover:bg-emerald-400 transition-colors text-sm font-medium"
        >
          Login
        </button>
      )}

      {profile && (
        <div className="flex items-center gap-3 px-3 py-1 bg-white/5 rounded-full border border-white/5 ml-2">
          <div className="flex items-center gap-1 text-amber-500">
            <Flame size={16} fill="currentColor" />
            <span className="text-xs font-bold tracking-tight">{profile.streak.current}</span>
          </div>
          <div className="w-8 h-8 rounded-full overflow-hidden border border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
            <img src={profile.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.uid}`} alt="Profile" referrerPolicy="no-referrer" />
          </div>
        </div>
      )}
    </nav>
  );
};

const NavButton = ({ active, onSelect, icon, label }: { active: boolean, onSelect: () => void, icon: React.ReactNode, label: string }) => (
  <button 
    onClick={onSelect}
    className={cn(
      "flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 relative overflow-hidden group",
      active ? "text-emerald-400" : "text-gray-400 hover:text-white"
    )}
  >
    {active && (
      <motion.div 
        layoutId="nav-active"
        className="absolute inset-0 bg-emerald-500/10 rounded-full"
        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
      />
    )}
    <div className={cn("relative z-10 transition-transform duration-300", active && "scale-110")}>
      {icon}
    </div>
    <span className="relative z-10 text-xs font-semibold uppercase tracking-wider hidden md:inline">{label}</span>
  </button>
);
