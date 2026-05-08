import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Settings as SettingsIcon, Save, Clock, Bell, User as UserIcon, Medal } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Achievement } from '../types';
import { productivityService } from '../services/productivityService';
import { AchievementCard } from '../components/AchievementCard';

export const Settings: React.FC = () => {
  const { profile, refreshProfile, user } = useAuth();
  const [focusTime, setFocusTime] = useState(profile?.settings.focusTime || 25);
  const [shortBreak, setShortBreak] = useState(profile?.settings.shortBreak || 5);
  const [longBreak, setLongBreak] = useState(profile?.settings.longBreak || 15);
  const [saving, setSaving] = useState(false);
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    if (user) {
        productivityService.getAchievements(user.uid).then(data => {
            if (data) setAchievements(data);
        });
    }
  }, [user]);

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        'settings.focusTime': focusTime,
        'settings.shortBreak': shortBreak,
        'settings.longBreak': longBreak,
        updatedAt: serverTimestamp(),
      });
      await refreshProfile();
      alert('Settings saved!');
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-12 pb-32">
      <div>
          <div className="flex items-center gap-3 mb-6">
            <SettingsIcon className="text-emerald-500" size={24} />
            <h2 className="text-2xl font-bold text-white tracking-tight">Preferences</h2>
          </div>

          <section className="bg-white/5 border border-white/10 rounded-3xl p-8 space-y-8">
            <div className="flex items-center gap-4 border-b border-white/5 pb-6">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border border-emerald-500/30">
                    <img src={profile?.photoURL || ''} alt="" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white">{profile?.displayName}</h3>
                    <p className="text-gray-500 text-sm">{profile?.email}</p>
                </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-emerald-500 text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                <Clock size={14} />
                Timer Intervals (Minutes)
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <SettingField 
                  label="Focus" 
                  value={focusTime} 
                  onChange={setFocusTime} 
                  min={1} 
                  max={60} 
                />
                <SettingField 
                  label="Short Break" 
                  value={shortBreak} 
                  onChange={setShortBreak} 
                  min={1} 
                  max={30} 
                />
                <SettingField 
                  label="Long Break" 
                  value={longBreak} 
                  onChange={setLongBreak} 
                  min={1} 
                  max={45} 
                />
              </div>
            </div>

            <div className="pt-6 border-t border-white/5 flex justify-end">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-white rounded-2xl font-bold hover:bg-emerald-400 transition-all disabled:opacity-50"
              >
                <Save size={18} />
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </section>
      </div>

      <div>
        <div className="flex items-center gap-3 mb-6">
            <Medal className="text-amber-400" size={24} />
            <h2 className="text-2xl font-bold text-white tracking-tight">Achievements</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map((ach) => (
                <AchievementCard key={ach.id} achievement={ach} />
            ))}
            {achievements.length === 0 && (
                <div className="col-span-2 py-12 bg-white/5 border border-white/10 border-dashed rounded-3xl text-center">
                    <p className="text-gray-500">Unlock milestones to earn achievements!</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

const SettingField = ({ label, value, onChange, min, max }: { label: string, value: number, onChange: (v: number) => void, min: number, max: number }) => (
  <div className="space-y-2">
    <label className="text-sm font-medium text-gray-400">{label}</label>
    <input
      type="number"
      value={value}
      onChange={(e) => onChange(parseInt(e.target.value) || min)}
      min={min}
      max={max}
      className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-500/50 outline-none transition-colors"
    />
  </div>
);
