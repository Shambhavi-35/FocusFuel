import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Volume2, VolumeX, Wind, Trees, Waves } from 'lucide-react';

// Move helper component to the top to avoid initialization errors
const Raindrop = ({ size, className }: { size: number, className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5s-3 3.5-3 5.5a7 7 0 0 0 7 7z"/></svg>
);

interface Soundscape {
  id: string;
  name: string;
  icon: React.ReactNode;
  url: string;
}

const SOUNDSCAPES: Soundscape[] = [
  { id: 'lofi', name: 'Lofi Beats', icon: <Trees size={18} />, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 'rain', name: 'Rain', icon: <Raindrop size={18} />, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 'white_noise', name: 'Focus', icon: <Wind size={18} />, url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

export const SoundscapeSelector: React.FC = () => {
  const [playing, setPlaying] = useState<string | null>(null);
  const [audio] = useState(new Audio());

  const toggleSound = (sound: Soundscape) => {
    if (playing === sound.id) {
      audio.pause();
      setPlaying(null);
    } else {
      audio.src = sound.url;
      audio.loop = true;
      audio.play();
      setPlaying(sound.id);
    }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Volume2 size={20} className="text-emerald-500" />
          Focus Sounds
        </h3>
      </div>
      
      <div className="grid grid-cols-1 gap-2">
        {SOUNDSCAPES.map((s) => (
          <button
            key={s.id}
            onClick={() => toggleSound(s)}
            className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
              playing === s.id 
                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' 
                : 'bg-black/20 border-white/5 text-gray-400 hover:border-white/10'
            }`}
          >
            <div className="flex items-center gap-3">
              {s.icon}
              <span className="text-sm font-medium">{s.name}</span>
            </div>
            {playing === s.id ? <Volume2 size={16} className="animate-pulse" /> : <VolumeX size={16} />}
          </button>
        ))}
      </div>
    </div>
  );
};
