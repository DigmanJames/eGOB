import React from 'react';
import { Megaphone, Map, Activity, ArrowRight } from 'lucide-react';

interface QuickActionsProps {
  onAction: (action: string) => void;
}

const actions = [
  {
    icon: <Megaphone size={24} className="text-white" />,
    title: "Report an Issue",
    desc: "Direct line to Barangay.",
    color: "from-orange-400 to-red-500",
    delay: "delay-0"
  },
  {
    icon: <Activity size={24} className="text-white" />,
    title: "Track Status",
    desc: "Monitor ongoing tickets.",
    color: "from-blue-400 to-indigo-500",
    delay: "delay-100"
  },
  {
    icon: <Map size={24} className="text-white" />,
    title: "Barangay Map",
    desc: "Hazard zones & projects.",
    color: "from-emerald-400 to-teal-500",
    delay: "delay-200"
  }
];

const QuickActions: React.FC<QuickActionsProps> = ({ onAction }) => {
  return (
    <section className="relative z-20 -mt-16 md:-mt-24 px-4 pb-12">
      <div className="max-w-5xl mx-auto">
        <div className="glass-panel p-2 rounded-[2.5rem] shadow-2xl backdrop-blur-3xl border border-white/50 dark:border-white/10 bg-white/40 dark:bg-slate-900/40">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {actions.map((action, index) => (
              <div 
                key={index} 
                onClick={() => onAction(action.title)}
                className={`group relative overflow-hidden rounded-[2rem] p-6 
                  hover:bg-white dark:hover:bg-slate-800 
                  hover:shadow-xl dark:hover:shadow-2xl hover:shadow-slate-200/50 dark:hover:shadow-black/50
                  transition-all duration-300 cursor-pointer border border-transparent hover:border-white/60 dark:hover:border-slate-600/60 ${action.delay}`}
              >
                <div className="flex items-center gap-4 relative z-10 h-full">
                  <div className={`shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500`}>
                    {action.icon}
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg leading-tight mb-0.5 group-hover:translate-x-1 transition-transform">{action.title}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-snug">{action.desc}</p>
                  </div>
                  <div className="shrink-0 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0 transition-all duration-300 shadow-sm">
                     <ArrowRight size={14} className="text-slate-600 dark:text-slate-300" />
                  </div>
                </div>
                
                {/* Hover gradient shimmer */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-400/10 dark:via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out pointer-events-none"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default QuickActions;