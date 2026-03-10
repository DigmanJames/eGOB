import React from 'react';
import { Shield, BarChart3, Users, Zap, Globe, Laptop } from 'lucide-react';

const features = [
  {
    icon: <Shield className="text-brand-600 dark:text-brand-400" size={24} />,
    title: "Public Ledger",
    desc: "Every report is permanently logged. Officials cannot ignore what the community can see."
  },
  {
    icon: <Zap className="text-yellow-500" size={24} />,
    title: "Direct Routing",
    desc: "AI sends reports directly to the specific Committee Head or Kagawad in charge."
  },
  {
    icon: <Laptop className="text-purple-500 dark:text-purple-400" size={24} />,
    title: "Instant Web Access",
    desc: "No download needed. Access eGOB directly from any browser on your phone or laptop."
  },
  {
    icon: <BarChart3 className="text-green-500 dark:text-green-400" size={24} />,
    title: "Smart Analytics",
    desc: "Heatmaps help the Sangguniang Barangay identify chronic problem areas for budget allocation."
  },
  {
    icon: <Users className="text-pink-500 dark:text-pink-400" size={24} />,
    title: "Community Upvotes",
    desc: "Neighbors validate urgent issues. More votes mean higher priority on the Kapitan's dashboard."
  },
  {
    icon: <Globe className="text-blue-400 dark:text-blue-300" size={24} />,
    title: "Community Projects",
    desc: "Data can be used to propose and justify new projects like streetlights or drainage repairs."
  }
];

const Features: React.FC = () => {
  return (
    <section id="features" className="py-16 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-sm font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest mb-3">Why eGOB?</h2>
          <h3 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6">Built for Accountability</h3>
          <p className="text-slate-600 dark:text-slate-400 text-lg font-light">Bridging the gap between neighbors and the Barangay Hall.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, idx) => (
            <div key={idx} className="glass-card p-8 rounded-3xl hover:bg-white/60 dark:hover:bg-slate-800/60 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 shadow-md shadow-brand-100 dark:shadow-none border border-white dark:border-slate-700 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-3">{feature.title}</h4>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-sm">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;