import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  TrendingUp, 
  Calendar, 
  Clock, 
  History,
  Info,
  Zap,
  ChevronRight,
  Filter,
  Play
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { productivityService } from '../services/productivityService';
import { FocusSession } from '../types';
import { 
  format, 
  subDays, 
  startOfDay, 
  isSameDay, 
  startOfMonth, 
  isSameMonth, 
  subMonths,
  getYear,
  getMonth,
  isSameYear,
  subYears
} from 'date-fns';
import { cn } from '../lib/utils';
import { FocusRecapReel } from '../components/FocusRecapReel';

export const Statistics: React.FC = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'weekly' | 'monthly' | 'yearly'>('weekly');
  const [selectedSession, setSelectedSession] = useState<FocusSession | null>(null);

  useEffect(() => {
    if (user) {
      loadHistory();
    }
  }, [user]);

  const loadHistory = async () => {
    if (!user) return;
    const data = await productivityService.getRecentSessions(user.uid, 500); // More for trends
    if (data) setSessions(data);
    setLoading(false);
  };

  const getChartData = () => {
    if (timeRange === 'weekly') {
      return Array.from({ length: 7 }, (_, i) => {
        const date = subDays(new Date(), 6 - i);
        const daySessions = sessions.filter(s => isSameDay(new Date(s.startTime), date));
        const totalMinutes = daySessions.reduce((acc, s) => acc + (s.duration / 60), 0);
        return {
          name: format(date, 'EEE'),
          minutes: Math.round(totalMinutes),
          fullDate: format(date, 'MMM dd'),
        };
      });
    } else if (timeRange === 'monthly') {
      // Last 30 days grouped by week or every few days
      return Array.from({ length: 12 }, (_, i) => {
        const date = subDays(new Date(), (11 - i) * 3);
        const rangeSessions = sessions.filter(s => {
          const sDate = new Date(s.startTime);
          return sDate <= date && sDate > subDays(date, 3);
        });
        const totalMinutes = rangeSessions.reduce((acc, s) => acc + (s.duration / 60), 0);
        return {
          name: format(date, 'MMM dd'),
          minutes: Math.round(totalMinutes),
        };
      });
    } else {
      // Yearly: 12 months
      return Array.from({ length: 12 }, (_, i) => {
        const date = subMonths(new Date(), 11 - i);
        const monthSessions = sessions.filter(s => isSameMonth(new Date(s.startTime), date));
        const totalMinutes = monthSessions.reduce((acc, s) => acc + (s.duration / 60), 0);
        return {
          name: format(date, 'MMM'),
          minutes: Math.round(totalMinutes),
        };
      });
    }
  };

  const getFocusDistribution = () => {
    const focus = sessions.filter(s => s.type === 'focus').length;
    const breaks = sessions.filter(s => s.type !== 'focus').length;
    return [
      { name: 'Focus', value: focus, color: '#10b981' },
      { name: 'Breaks', value: breaks, color: '#6366f1' }
    ];
  };

  const totalFocusMinutes = sessions.reduce((acc, s) => acc + (s.duration / 60), 0);
  const avgFocusMinutes = sessions.filter(s => s.type === 'focus').length > 0 
    ? sessions.filter(s => s.type === 'focus').reduce((acc, s) => acc + (s.duration / 60), 0) / sessions.filter(s => s.type === 'focus').length 
    : 0;

  return (
    <div className="space-y-8 pb-32">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <TrendingUp className="text-emerald-500" size={32} />
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight">Focus Analytics</h2>
            <p className="text-gray-500 text-sm">Deep dive into your productivity patterns</p>
          </div>
        </div>

        <div className="flex gap-1 bg-white/5 p-1 rounded-2xl border border-white/10">
          {(['weekly', 'monthly', 'yearly'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold transition-all capitalize",
                timeRange === range 
                  ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" 
                  : "text-gray-500 hover:text-white"
              )}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatSummaryCard 
          label="Cumulative Focus" 
          value={`${Math.round(totalFocusMinutes / 60)}h ${Math.round(totalFocusMinutes % 60)}m`} 
          subValue="Time spent in deep work"
          icon={<Clock size={20} />}
        />
        <StatSummaryCard 
          label="Total Velocity" 
          value={sessions.length} 
          subValue="Completed focus sprints"
          icon={<History size={20} />}
        />
        <StatSummaryCard 
          label="Sprint Average" 
          value={`${Math.round(avgFocusMinutes)}m`} 
          subValue="Duration per session"
          icon={<Zap size={20} />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white/5 border border-white/10 rounded-[32px] p-8 shadow-xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold text-white">Focus Intensity</h3>
              <p className="text-gray-500 text-sm">Minutes focused per {timeRange === 'weekly' ? 'day' : timeRange === 'monthly' ? 'period' : 'month'}</p>
            </div>
            <Filter size={18} className="text-gray-600" />
          </div>

          <div className="h-80 w-full font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={getChartData()}>
                <defs>
                  <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#444" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                  dy={10}
                />
                <YAxis 
                  stroke="#444" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(value) => `${value}m`}
                />
                <Tooltip 
                  cursor={{ stroke: '#10b981', strokeWidth: 1 }}
                  contentStyle={{ 
                    backgroundColor: '#0c0c0c', 
                    border: '1px solid #10b98133', 
                    borderRadius: '16px',
                    boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)'
                  }}
                  itemStyle={{ color: '#10b981', fontWeight: 'bold' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="minutes" 
                  stroke="#10b981" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorMinutes)" 
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white/5 border border-white/10 rounded-[32px] p-8">
          <h3 className="text-lg font-bold text-white mb-6">Ratio Summary</h3>
          <div className="h-56 relative focus-pie-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={getFocusDistribution()}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {getFocusDistribution().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
               <span className="text-2xl font-black text-white">
                 {Math.round((sessions.filter(s => s.type === 'focus').length / sessions.length) * 100 || 0)}%
               </span>
               <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Focus Rate</span>
            </div>
          </div>
          <div className="space-y-4 mt-8">
             <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-emerald-500" />
                   <span className="text-gray-400">Deep Focus</span>
                </div>
                <span className="text-white font-bold">{sessions.filter(s => s.type === 'focus').length}</span>
             </div>
             <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-indigo-500" />
                   <span className="text-gray-400">Rest Periods</span>
                </div>
                <span className="text-white font-bold">{sessions.filter(s => s.type !== 'focus').length}</span>
             </div>
          </div>
        </div>
      </div>

      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <History className="text-emerald-500" size={24} />
            <h2 className="text-xl font-bold text-white tracking-tight">Recent Sessions</h2>
          </div>
          <p className="text-gray-500 text-xs font-mono">Showing last 10 activities</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sessions.slice(0, 10).map((session, idx) => (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              key={session.id}
              className="flex items-center justify-between p-5 bg-white/5 border border-white/10 rounded-[28px] hover:bg-white/10 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                  <Zap size={24} />
                </div>
                <div>
                  <p className="text-white font-black uppercase tracking-tight text-sm">
                    {session.type === 'focus' ? 'Deep Work' : 'Rest Session'}
                  </p>
                  <p className="text-gray-500 text-[10px] font-mono mt-0.5">
                    {format(new Date(session.startTime), 'MMM dd • HH:mm')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-white font-black tracking-tighter">+{session.xpEarned} XP</p>
                  <p className="text-emerald-500 text-[10px] font-black uppercase">{Math.round(session.duration / 60)} MIN</p>
                </div>
                <button 
                  onClick={() => setSelectedSession(session)}
                  className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-emerald-500 hover:text-white"
                >
                  <Play size={16} />
                </button>
              </div>
            </motion.div>
          ))}
          {sessions.length === 0 && !loading && (
            <div className="col-span-full text-center py-20 bg-white/5 rounded-[40px] border border-dashed border-white/10">
              <Info className="mx-auto text-gray-700 mb-4" size={48} />
              <p className="text-gray-500 font-medium">No energy recorded yet. Let's fuel up!</p>
            </div>
          )}
        </div>
      </section>

      <AnimatePresence>
        {selectedSession && (
          <FocusRecapReel 
            session={selectedSession} 
            onClose={() => setSelectedSession(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const StatSummaryCard = ({ label, value, subValue, icon }: { label: string, value: string | number, subValue: string, icon: React.ReactNode }) => (
  <div className="bg-white/5 border border-white/10 rounded-3xl p-6 flex items-start gap-4">
    <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-500">
      {icon}
    </div>
    <div>
      <p className="text-gray-500 text-xs font-bold uppercase tracking-widest leading-none mb-2">{label}</p>
      <p className="text-3xl font-bold text-white tracking-tight leading-none mb-2">{value}</p>
      <p className="text-gray-600 text-xs">{subValue}</p>
    </div>
  </div>
);
