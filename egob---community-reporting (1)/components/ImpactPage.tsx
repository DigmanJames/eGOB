
import React, { useState, useEffect } from 'react';
import { CheckCircle2, TrendingUp, Users, Clock, AlertTriangle, Download, Zap, MapPin, Calendar, Quote, ArrowUpRight, Trees, Waves, Sparkles, HeartPulse, Video, Palette } from 'lucide-react';

// Data for the interactive slider based on category
const PROJECT_DATA: Record<string, { title: string; location: string; date: string; cost: string; before: string; after: string }> = {
  Roads: {
    title: "Main Road Cementing Project",
    location: "Sampaguita Hills",
    date: "Oct 24, 2023",
    cost: "₱ 85,000",
    // User provided Google Drive Image
    before: "https://drive.google.com/thumbnail?id=1oTmBQz5G6RlouX06M74kNTxPgdJIipEj&sz=w2000", 
    after: "https://drive.google.com/thumbnail?id=1SdSJu7k2_tmTHgKXgt44X8P8x681gGag&sz=w2000" // User provided after image
  },
  Drainage: {
    title: "Canal De-clogging & Rehab",
    location: "Marcelo Green Village",
    date: "Nov 12, 2023",
    cost: "₱ 45,000",
    before: "https://drive.google.com/thumbnail?id=12QWVTIYeJ2LreHIXRPhG6XR8eWqWdvFB&sz=w2000",
    after: "https://drive.google.com/thumbnail?id=15it3Gw7zD0RFrdd_Y_KjqF1hgvwsB4uh&sz=w2000"
  },
  Lighting: {
    title: "Solar Streetlight Installation",
    location: "Severena Avenue",
    date: "Dec 05, 2023",
    cost: "₱ 120,000",
    before: "https://drive.google.com/thumbnail?id=1TrsCYqrfLA4yC8FLgPHrvI5q3tpngyM5&sz=w2000", // User provided before image
    after: "https://drive.google.com/thumbnail?id=1YXbCXIAbUrthIDKa28Bj2qzMrZq3eDSW&sz=w2000" // User provided after image
  }
};

const STORIES_DATA = [
  {
    title: "Sampaguita Hills Park Restoration",
    icon: <Trees size={28} className="text-green-500" />,
    quote: "The park is finally safe for our kids to play in. Thank you for fixing the fences!",
    resident: "Resident, Sampaguita Hills"
  },
  {
    title: "Marcelo Green Flood Control",
    icon: <Waves size={28} className="text-blue-500" />,
    quote: "No more flooding during heavy rains. Big relief for us in the lower block.",
    resident: "Resident, Marcelo Green"
  },
  {
    title: "Severena Avenue Cleanup",
    icon: <Sparkles size={28} className="text-yellow-500" />,
    quote: "The illegal dumpsite is gone, and the smell has finally cleared up.",
    resident: "Homeowner, Severena Ave"
  },
  {
    title: "Health Center Renovation",
    icon: <HeartPulse size={28} className="text-red-500" />,
    quote: "The new waiting area is much more comfortable for senior citizens.",
    resident: "Patient, Zone 3"
  },
  {
    title: "CCTV Network Expansion",
    icon: <Video size={28} className="text-purple-500" />,
    quote: "We feel much safer walking home at night knowing the blind spots are covered.",
    resident: "Tanod, Sector 7"
  },
  {
    title: "Daycare Center Upgrade",
    icon: <Palette size={28} className="text-orange-500" />,
    quote: "The fresh paint and new books make the kids so excited to learn.",
    resident: "Teacher, Purok 1"
  }
];

const StatCard: React.FC<{ icon: React.ReactNode; value: string; label: string; color: string; delay: string }> = ({ icon, value, label, color, delay }) => (
  <div className={`glass-card p-6 rounded-[2rem] flex items-center gap-5 animate-in slide-in-from-bottom-5 duration-700 ${delay} 
    hover:bg-white/60 dark:hover:bg-slate-800/60 transition-all duration-300 
    border border-white/40 dark:border-white/5 hover:border-white/80 dark:hover:border-slate-500/50 
    hover:scale-105 hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.15)] dark:hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)] cursor-default`}>
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-black/10 ${color}`}>
      {icon}
    </div>
    <div>
      <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{value}</h3>
      <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{label}</p>
    </div>
  </div>
);

const ComparisonSlider: React.FC<{ category: string }> = ({ category }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const data = PROJECT_DATA[category] || PROJECT_DATA['Roads'];

  // Reset slider when category changes
  useEffect(() => {
    setSliderPosition(50);
  }, [category]);

  return (
    <div className="relative w-full aspect-video md:aspect-[21/9] rounded-[2.5rem] overflow-hidden shadow-2xl select-none group border border-white/30 dark:border-slate-700/30 transition-all duration-500 hover:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]">
      
      {/* 1. After Image (Background) - Z-0 */}
      <img 
        src={data.after} 
        alt="After repair" 
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500 z-0"
      />
      
      {/* 2. Before Image (Foreground - Clipped) - Z-10 */}
      <div 
        className="absolute inset-0 w-full h-full z-10"
        style={{ 
            backgroundImage: `url('${data.before}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            clipPath: `inset(0 ${100 - sliderPosition}% 0 0)`
        }}
      />

      {/* 3. LABELS - Floating on top - Z-20 */}
      <div className="absolute top-6 left-6 glass-panel px-4 py-1.5 rounded-full text-xs font-bold text-slate-800 dark:text-white shadow-lg flex items-center gap-2 z-20 backdrop-blur-xl bg-white/30 dark:bg-slate-900/30 border border-white/40">
         <span className="w-2 h-2 rounded-full bg-red-500"></span>
         BEFORE
      </div>

      <div className="absolute top-6 right-6 glass-panel px-4 py-1.5 rounded-full text-xs font-bold text-slate-800 dark:text-white shadow-lg flex items-center gap-2 z-20 backdrop-blur-xl bg-white/30 dark:bg-slate-900/30 border border-white/40">
        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
        AFTER
      </div>

      {/* 4. Info Overlay - Z-30 */}
      <div className="absolute bottom-6 left-6 right-6 glass-panel p-6 rounded-3xl backdrop-blur-xl bg-white/40 dark:bg-slate-900/60 border border-white/40 dark:border-white/10 hidden md:block animate-in slide-in-from-bottom-2 duration-500 shadow-lg z-30" key={category}>
        <div className="flex justify-between items-center">
            <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{data.title}</h3>
                <div className="flex gap-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span className="flex items-center gap-1"><MapPin size={12}/> {data.location}</span>
                    <span className="flex items-center gap-1"><Calendar size={12}/> {data.date}</span>
                </div>
            </div>
            <div className="text-right">
                <div className="text-xs font-bold text-slate-500 uppercase">Project Cost</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">{data.cost}</div>
            </div>
        </div>
      </div>

      {/* 5. Slider Handle - Z-40 */}
      <div 
        className="absolute inset-y-0 w-1 bg-white/50 dark:bg-slate-500/50 cursor-ew-resize backdrop-blur-sm z-40 group-hover:bg-white/80 transition-colors"
        style={{ left: `${sliderPosition}%` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 glass-panel rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(0,0,0,0.2)] text-slate-700 dark:text-white border-2 border-white/60 dark:border-slate-400 group-hover:scale-110 transition-transform duration-300">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rotate-180 absolute"><path d="m9 18 6-6-6-6"/></svg>
        </div>
      </div>

      {/* 6. Invisible Range Input - Z-50 */}
      <input
        type="range"
        min="0"
        max="100"
        value={sliderPosition}
        onChange={(e) => setSliderPosition(Number(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-50"
      />
    </div>
  );
};

const ImpactPage: React.FC = () => {
  const [animateStats, setAnimateStats] = useState(false);
  const [activeCategory, setActiveCategory] = useState('Roads');

  useEffect(() => {
    setAnimateStats(true);
  }, []);

  return (
    <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16">
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          <StatCard 
            icon={<CheckCircle2 size={28} />} 
            value="1,248" 
            label="Issues Resolved" 
            color="bg-green-500"
            delay="delay-0"
          />
          <StatCard 
            icon={<Clock size={28} />} 
            value="24h" 
            label="Avg. Response" 
            color="bg-blue-500"
            delay="delay-100"
          />
          <StatCard 
            icon={<Users size={28} />} 
            value="85%" 
            label="Citizen Rate" 
            color="bg-purple-500"
            delay="delay-200"
          />
          <StatCard 
            icon={<AlertTriangle size={28} />} 
            value="312" 
            label="Hazards Fixed" 
            color="bg-orange-500"
            delay="delay-300"
          />
      </div>

      {/* Main Showcase */}
      <div className="space-y-8">
         <div className="flex flex-col md:flex-row md:items-center justify-between px-2 gap-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-brand-500/30">
                    <TrendingUp size={20} />
                </span>
                Infrastructure Progress
            </h2>
            {/* Glass Pill Toggle */}
            <div className="flex p-1 bg-white/30 dark:bg-slate-800/30 rounded-full border border-white/40 dark:border-slate-700 backdrop-blur-md">
                 {['Roads', 'Drainage', 'Lighting'].map((cat) => (
                    <button 
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-5 py-2 rounded-full text-xs font-bold transition-all duration-300 ${
                            activeCategory === cat 
                            ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-white shadow-lg scale-100' 
                            : 'text-slate-600 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-slate-600/50 hover:text-slate-900 dark:hover:text-white'
                        }`}
                    >
                        {cat}
                    </button>
                 ))}
            </div>
         </div>
         
         <ComparisonSlider category={activeCategory} />

         {/* Progress Bars */}
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
                { title: "Road Repairs", progress: 78, color: "bg-blue-500", icon: "🚧" },
                { title: "Flood Control", progress: 45, color: "bg-cyan-500", icon: "💧" },
                { title: "Street Lighting", progress: 92, color: "bg-yellow-500", icon: "💡" }
            ].map((item, i) => (
                <div key={i} className={`glass-panel p-6 rounded-[2rem] hover:bg-white/60 dark:hover:bg-slate-800/60 transition-all duration-300 border border-white/40 dark:border-white/5 hover:border-white/80 dark:hover:border-slate-500/50 hover:shadow-lg ${activeCategory === (item.title.includes('Road') ? 'Roads' : item.title.includes('Flood') ? 'Drainage' : 'Lighting') ? 'ring-2 ring-brand-500/50' : ''}`}>
                    <div className="flex justify-between items-start mb-6">
                        <div className="flex items-center gap-3">
                            <span className="text-2xl">{item.icon}</span>
                            <div>
                                <h4 className="font-bold text-slate-800 dark:text-white text-sm">{item.title}</h4>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Target: Q4 2024</p>
                            </div>
                        </div>
                        <span className="font-mono text-xl font-bold text-slate-900 dark:text-white">{item.progress}%</span>
                    </div>
                    <div className="w-full h-4 bg-slate-100 dark:bg-slate-700/50 rounded-full overflow-hidden shadow-inner">
                        <div 
                            className={`h-full rounded-full ${item.color} shadow-sm relative overflow-hidden transition-all duration-1000 ease-out`}
                            style={{ width: animateStats ? `${item.progress}%` : '0%' }}
                        >
                            <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]"></div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      </div>

      {/* Stories Grid */}
      <div className="py-10">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-10 text-center">Community Wins</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {STORIES_DATA.map((item, idx) => (
                <div key={idx} className="glass-card p-6 rounded-[2rem] hover:-translate-y-2 hover:shadow-2xl hover:bg-white/50 dark:hover:bg-slate-800/50 hover:border-white/70 dark:hover:border-slate-500/50 transition-all duration-300 group flex flex-col h-full">
                    <div className="flex items-start justify-between mb-4">
                        <div className="w-14 h-14 rounded-2xl bg-white/50 dark:bg-slate-800/50 flex items-center justify-center border border-white/60 dark:border-slate-700 shadow-sm group-hover:scale-110 transition-transform duration-300">
                            {item.icon}
                        </div>
                        <div className="glass-panel px-3 py-1 rounded-full text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                            <CheckCircle2 size={10} className="text-green-600" /> Done
                        </div>
                    </div>
                    
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-3 leading-tight">
                        {item.title}
                    </h3>
                    
                    <div className="mt-auto pt-4 border-t border-slate-200/50 dark:border-slate-700/50 relative">
                         <Quote size={20} className="text-brand-300 dark:text-slate-600 mb-2" />
                         <p className="text-sm italic text-slate-600 dark:text-slate-300 font-medium leading-relaxed mb-3">
                            "{item.quote}"
                        </p>
                        <div className="flex items-center gap-2">
                            <div className="w-1 h-1 rounded-full bg-slate-400"></div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase">{item.resident}</p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      </div>

    </div>
  );
};

export default ImpactPage;
