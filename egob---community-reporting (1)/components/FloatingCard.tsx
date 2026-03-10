import React from 'react';

interface FloatingCardProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  positionClass: string;
  delayClass?: string;
}

const FloatingCard: React.FC<FloatingCardProps> = ({ icon, title, subtitle, positionClass, delayClass = '' }) => {
  return (
    <div className={`absolute hidden lg:flex ${positionClass} z-20 animate-float ${delayClass}`}>
      <div className="glass-panel p-3 pr-6 rounded-2xl flex items-center gap-4 transition-transform hover:scale-110 cursor-default bg-white/60 dark:bg-slate-800/60 backdrop-blur-md">
        <div className="bg-gradient-to-br from-white to-slate-100 dark:from-slate-700 dark:to-slate-600 p-3 rounded-xl shadow-sm text-brand-600 dark:text-brand-400 border border-white dark:border-slate-600">
          {icon}
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-none mb-1">
            {title}
          </h4>
          <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-400 uppercase tracking-wide">
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  );
};

export default FloatingCard;