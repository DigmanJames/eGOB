import React from 'react';
import { ArrowRight, MapPin, Activity, CheckCircle2, PlayCircle, Camera } from 'lucide-react';
import FloatingCard from './FloatingCard';

interface HeroProps {
  onAction?: (action: string) => void;
}

const Hero: React.FC<HeroProps> = ({ onAction }) => {
  return (
    <section className="relative pt-36 pb-20 lg:pt-48 lg:pb-24 overflow-visible">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center z-10">
        
        {/* Badge */}
        <div className="inline-flex items-center gap-3 bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border border-white/40 dark:border-slate-700/60 rounded-full px-5 py-2 mb-10 shadow-sm animate-fade-in-up hover:scale-105 transition-transform cursor-default">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-500"></span>
          </span>
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
            Live in Your Barangay
          </span>
        </div>

        {/* Headline */}
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-slate-900 dark:text-white tracking-tight mb-8 leading-[1.1] drop-shadow-sm">
          Reimagine <br className="hidden md:block" />
          Barangay <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-600 dark:from-brand-400 dark:to-indigo-400 animate-gradient">Service</span>
        </h1>

        {/* Subtext */}
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-12 leading-relaxed font-light">
          Experience total transparency in <strong>your community</strong>. Report issues, track every step of the government response in real-time, and watch your neighborhood improve.
        </p>
        
        {/* CTA Buttons - Wired up */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-16">
            <button 
              onClick={() => onAction && onAction('Signup')}
              className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-4 rounded-full font-bold text-lg shadow-xl hover:scale-105 transition-transform flex items-center gap-2"
            >
              Sign Up Now <ArrowRight size={20} />
            </button>
            <button 
               onClick={() => onAction && onAction('Login')}
               className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-white/60 dark:border-slate-600 text-slate-700 dark:text-slate-200 px-8 py-4 rounded-full font-bold text-lg hover:bg-white dark:hover:bg-slate-800 transition-colors"
            >
               Log In
            </button>
        </div>

        {/* Visual Centerpiece Area */}
        <div className="relative w-full max-w-5xl mx-auto h-[400px] md:h-[550px] mb-8">
            
          {/* Main 3D-ish Element (Central Dashboard Card) */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[60%] w-full max-w-md md:max-w-2xl perspective-1000 z-0">
             <div className="relative glass-card rounded-[3rem] p-8 transform rotate-x-6 rotate-y-0 transition-transform hover:rotate-0 duration-700 ease-out border border-white/80 dark:border-slate-600/50 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)] dark:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.5)]">
                
                {/* Dashboard Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-100 to-brand-50 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center border border-white dark:border-slate-600 shadow-sm">
                            <span className="font-bold text-xl text-brand-600 dark:text-brand-400">JD</span>
                        </div>
                        <div className="text-left">
                            <div className="text-lg font-bold text-slate-900 dark:text-white">Juan Dela Cruz</div>
                            <div className="text-sm font-medium text-slate-500 dark:text-slate-400">Purok 2 Resident • Verified</div>
                        </div>
                    </div>
                    <div className="glass-panel px-4 py-2 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-2 shadow-sm">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        Active
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left Col: Map Snippet */}
                    <div className="bg-white/50 dark:bg-slate-800/50 p-1.5 rounded-[1.8rem] border border-white/60 dark:border-slate-600/50 shadow-inner">
                        <div className="w-full h-44 rounded-[1.4rem] bg-brand-100/50 dark:bg-slate-900/50 relative overflow-hidden flex items-center justify-center group">
                            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]"></div>
                            <MapPin className="text-brand-600 dark:text-brand-400 drop-shadow-xl transform group-hover:-translate-y-2 transition-transform duration-300" size={48} />
                            <div className="absolute bottom-4 left-4 bg-white/90 dark:bg-slate-800/90 backdrop-blur px-3 py-1.5 rounded-xl text-[10px] font-bold text-slate-700 dark:text-slate-200 shadow-lg">
                                Near Main St.
                            </div>
                        </div>
                    </div>

                    {/* Right Col: Stats */}
                    <div className="space-y-4">
                        <div className="bg-white/40 dark:bg-slate-800/40 p-5 rounded-[1.8rem] border border-white/60 dark:border-slate-600/50 backdrop-blur-sm shadow-sm hover:bg-white/60 dark:hover:bg-slate-700/60 transition-colors">
                            <div className="flex justify-between items-start mb-2">
                                <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Latest Status</div>
                                <CheckCircle2 size={18} className="text-orange-500" />
                            </div>
                            <div className="text-xl font-bold text-slate-800 dark:text-white leading-tight">Bantay Bayan Alerted</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">Ticket #8821 • Obstruction</div>
                        </div>

                         <div className="bg-white/40 dark:bg-slate-800/40 p-5 rounded-[1.8rem] border border-white/60 dark:border-slate-600/50 backdrop-blur-sm shadow-sm">
                            <div className="flex justify-between items-start mb-2">
                                <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Action Progress</div>
                            </div>
                            <div className="text-lg font-bold text-slate-800 dark:text-white">Clearing Operation</div>
                            <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full mt-3 overflow-hidden">
                                <div className="bg-gradient-to-r from-brand-500 to-indigo-500 w-3/4 h-full rounded-full animate-pulse"></div>
                            </div>
                        </div>
                    </div>
                </div>
             </div>
          </div>

          {/* Floating Feature Cards */}
          <FloatingCard 
            icon={<Camera size={24} />}
            title="Snap"
            subtitle="Send to LGU"
            positionClass="top-0 left-4 md:left-4 md:top-16"
            delayClass="animate-float"
          />

          <FloatingCard 
             icon={<Activity size={24} />}
             title="Track"
             subtitle="Barangay Feed"
             positionClass="bottom-24 -right-2 md:right-4 md:bottom-56"
             delayClass="animate-float-delayed"
          />

          <FloatingCard 
             icon={<CheckCircle2 size={24} />}
             title="Solve"
             subtitle="Resolved"
             positionClass="-bottom-4 left-8 md:left-24 md:bottom-20"
             delayClass="animate-float"
          />

        </div>
      </div>
    </section>
  );
};

export default Hero;