import React from 'react';
import { Camera, MapPin, Bell, CheckCircle } from 'lucide-react';

const steps = [
  {
    icon: <Camera className="w-6 h-6 text-brand-600 dark:text-brand-400" />,
    title: "Snap & Upload",
    desc: "Take a photo of the problem. Our system tags it (e.g., Uncollected Trash, Dark Street)."
  },
  {
    icon: <MapPin className="w-6 h-6 text-brand-600 dark:text-brand-400" />,
    title: "LGU Verification",
    desc: "Your report is automatically routed to the Barangay Local Government Unit (BLGU) for official assessment."
  },
  {
    icon: <Bell className="w-6 h-6 text-brand-600 dark:text-brand-400" />,
    title: "Track Updates",
    desc: "Watch as Barangay Tanods or maintenance crews respond to the issue."
  },
  {
    icon: <CheckCircle className="w-6 h-6 text-brand-600 dark:text-brand-400" />,
    title: "Verify & Rate",
    desc: "Receive proof of completion and rate the Barangay's response time."
  }
];

const HowItWorks: React.FC = () => {
  return (
    <section id="how-it-works" className="py-16 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-sm font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest mb-3">The Process</h2>
          <h3 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6">Simple as Parcel Tracking</h3>
          <p className="text-slate-600 dark:text-slate-400 text-lg font-light">We've removed the red tape. Reporting a problem to the Barangay Hall is now as easy as ordering lunch.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => (
            <div key={index} className="glass-card p-8 rounded-3xl relative group hover:-translate-y-2 transition-transform duration-300">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-400 to-indigo-400 rounded-t-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-800 shadow-lg shadow-brand-100 dark:shadow-none flex items-center justify-center mb-6 group-hover:scale-110 transition-transform border border-slate-50 dark:border-slate-700">
                {step.icon}
              </div>
              
              <div className="flex items-center gap-3 mb-3">
                 <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 text-xs font-bold border border-slate-200 dark:border-slate-600">
                    {index + 1}
                 </span>
                 <h4 className="text-lg font-bold text-slate-800 dark:text-white">{step.title}</h4>
              </div>
              
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;