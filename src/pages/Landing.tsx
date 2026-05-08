import React from 'react';
import { motion } from 'motion/react';
import { 
  Timer, 
  Leaf, 
  TrendingUp, 
  ShieldCheck, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { loginWithGoogle } from '../lib/firebase';

export const Landing: React.FC = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?q=80&w=2670&auto=format&fit=crop" 
            alt="Productive environment" 
            className="w-full h-full object-cover opacity-20 blur-[2px]"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#09090b] via-transparent to-[#09090b]" />
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-6 inline-block">
              Unlock Deep Focus
            </span>
            <h1 className="text-6xl md:text-8xl font-bold text-white tracking-tighter mb-8 leading-tight">
              Fuel your focus, <br />
              <span className="text-emerald-500">grow your mind.</span>
            </h1>
            <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
              Experience the visual power of productivity. FocusFuel combines the Pomodoro technique with a gamified growth system to help you build lasting discipline.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={loginWithGoogle}
                className="group relative px-8 py-4 bg-emerald-500 text-white rounded-2xl font-bold text-lg hover:bg-emerald-400 transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center gap-2"
              >
                Start Focusing Free
                <ArrowRight className="group-hover:translate-x-1 transition-transform" />
              </button>
              <a 
                href="#features" 
                className="px-8 py-4 bg-white/5 text-white rounded-2xl font-bold text-lg hover:bg-white/10 transition-all border border-white/10"
              >
                Learn More
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold text-white tracking-tight mb-4">Core Principles</h2>
            <p className="text-gray-500">Everything you need to master your time and energy.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Timer size={32} />}
              title="Adaptive Timer"
              description="Smart Pomodoro sessions designed to minimize cognitive load."
            />
            <FeatureCard 
              icon={<Leaf size={32} />}
              title="Visual Growth"
              description="Harness visual rewards as your virtual garden flourishes with your focus."
            />
            <FeatureCard 
              icon={<TrendingUp size={32} />}
              title="Deep Analytics"
              description="Track your productivity trends and celebrate your consistency streaks."
            />
            <FeatureCard 
              icon={<ShieldCheck size={32} />}
              title="Identity First"
              description="Privacy-conscious platform built to protect your flow state."
            />
            <FeatureCard 
              icon={<Sparkles size={32} />}
              title="Motivational Engine"
              description="Hand-picked wisdom to keep you inspired throughout your workday."
            />
            <FeatureCard 
              icon={<Zap size={32} />}
              title="Gamified XP"
              description="Level up as you work. Turn mundane tasks into epic achievements."
            />
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <footer className="py-32 border-t border-white/5 text-center">
        <h3 className="text-3xl font-bold text-white mb-8">Ready to transform your habits?</h3>
        <button 
          onClick={loginWithGoogle}
          className="px-12 py-5 bg-white text-black rounded-2xl font-black text-xl hover:bg-gray-200 transition-all"
        >
          Get Started Now
        </button>
        <p className="text-gray-600 mt-8 text-sm">© {new Date().getFullYear()} FocusFuel. Built for deep focus.</p>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="p-8 bg-white/5 border border-white/10 rounded-[32px] hover:border-emerald-500/50 transition-all group">
    <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500 mb-6 group-hover:scale-110 transition-transform">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
    <p className="text-gray-500 leading-relaxed text-sm">{description}</p>
  </div>
);

const Zap = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
);
