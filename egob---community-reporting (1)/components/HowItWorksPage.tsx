import React, { useState } from 'react';
import { Camera, Cpu, Truck, CheckCircle2, Star, ArrowRight, ChevronDown, ChevronUp, ShieldQuestion, UserCheck, Smartphone, BellRing } from 'lucide-react';

const PROCESS_STEPS = [
  {
    title: "Snap & Report",
    desc: "See a problem? Just open the app and take a photo. Our system automatically grabs your location coordinates.",
    icon: <Camera size={28} className="text-white" />,
    color: "bg-blue-500",
    detail: "No need to fill out long forms. Just snap, add a short description, and hit send."
  },
  {
    title: "Review & Routing",
    desc: "Our system instantly analyzes your photo to categorize the issue (e.g., Pothole, Trash) and assigns a priority level.",
    icon: <Cpu size={28} className="text-white" />,
    color: "bg-purple-500",
    detail: "The report is automatically routed to the correct department (e.g., Sanitation, Engineering) without manual delays."
  },
  {
    title: "LGU Dispatch",
    desc: "Barangay officials receive the alert on their dashboard. A work order is created and a crew is dispatched.",
    icon: <Truck size={28} className="text-white" />,
    color: "bg-orange-500",
    detail: "You receive a notification that your report status has changed to 'In Progress' along with an estimated completion time."
  },
  {
    title: "Fix & Verify",
    desc: "The crew fixes the issue and uploads an 'After' photo as proof of completion to the system.",
    icon: <CheckCircle2 size={28} className="text-white" />,
    color: "bg-green-500",
    detail: "Total transparency. The result is posted on the public feed for everyone to see."
  },
  {
    title: "Rate & Close",
    desc: "You review the fix. If you're satisfied, mark it as Resolved and rate the speed and quality of the service.",
    icon: <Star size={28} className="text-white" />,
    color: "bg-yellow-500",
    detail: "Your ratings help the Mayor identify top-performing barangays and allocate budgets effectively."
  }
];

const FAQS = [
  {
    q: "Is my identity kept private?",
    a: "Yes. While you need an account to prevent spam, your name is hidden from the public feed by default. You appear as 'Verified Resident' unless you choose to reveal your name."
  },
  {
    q: "What if the issue isn't fixed?",
    a: "If a report is marked 'Resolved' but the issue persists, you can 'Reopen' the ticket within 48 hours. This flags the report for review by the DILG oversight committee."
  },
  {
    q: "Can I report issues in other Barangays?",
    a: "Yes! As long as you are physically present at the location to take a real-time photo, you can report issues anywhere the eGOB system is active."
  },
  {
    q: "Do I need data to use the app?",
    a: "The app has an offline mode. You can draft reports offline, and they will automatically upload once you connect to WiFi or mobile data."
  }
];

const HowItWorksPage: React.FC<{ onAction: (action: string) => void }> = ({ onAction }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="pt-36 md:pt-48 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-20">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/30 border border-brand-100 dark:border-brand-800 text-brand-600 dark:text-brand-400 text-xs font-bold uppercase tracking-wider mb-6 animate-in slide-in-from-bottom-5">
            <Smartphone size={14} />
            Digital Governance
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white mb-6 tracking-tight leading-tight">
          From Complaint to <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-600 dark:from-brand-400 dark:to-indigo-400">Solution in 5 Steps</span>
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 font-light leading-relaxed">
          We've replaced the suggestion box with a smart, transparent tracking system. <br className="hidden md:block"/> Here is how your report travels from your phone to a fixed problem.
        </p>
      </div>

      {/* Timeline Section */}
      <div className="relative">
        {/* Vertical Line */}
        <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-brand-500/20 via-brand-500/50 to-brand-500/20 hidden md:block"></div>
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800 md:hidden"></div>

        <div className="space-y-12">
          {PROCESS_STEPS.map((step, idx) => (
            <div key={idx} className={`relative flex flex-col md:flex-row gap-8 md:gap-0 items-start ${idx % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
              
              {/* Timeline Node */}
              <div className="absolute left-8 md:left-1/2 -translate-x-1/2 w-16 h-16 rounded-full border-4 border-slate-50 dark:border-slate-950 shadow-xl z-20 flex items-center justify-center bg-white dark:bg-slate-900">
                 <div className={`w-12 h-12 rounded-full ${step.color} flex items-center justify-center shadow-inner`}>
                    {step.icon}
                 </div>
              </div>

              {/* Content Card - Increased padding to prevent overlap with icon */}
              <div className="pl-32 md:pl-0 w-full md:w-1/2 md:px-20">
                <div className="glass-panel p-6 rounded-3xl hover:bg-white/60 dark:hover:bg-slate-800/60 transition-all duration-300 border border-white/40 dark:border-white/5 shadow-sm group overflow-hidden relative">
                  <div className="flex items-center gap-3 mb-3 relative z-10">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">{step.title}</h3>
                  </div>
                  
                  {/* Step Number - Positioned absolute in corner, behind text */}
                  <span className="text-7xl font-black text-slate-100 dark:text-slate-800/50 absolute -top-4 right-0 pointer-events-none select-none group-hover:text-brand-50 dark:group-hover:text-brand-900/20 transition-colors duration-300 z-0">
                    0{idx + 1}
                  </span>

                  <p className="text-slate-600 dark:text-slate-300 font-medium mb-4 relative z-10">
                    {step.desc}
                  </p>
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700/50 text-sm text-slate-500 dark:text-slate-400 italic relative z-10">
                     <span className="font-bold not-italic text-brand-600 dark:text-brand-400 mr-1">Detail:</span>
                     {step.detail}
                  </div>
                </div>
              </div>

              {/* Spacer for alternating layout */}
              <div className="hidden md:block w-1/2"></div>
            </div>
          ))}
        </div>
      </div>

      {/* Feature Highlights Mini-Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-10">
         <div className="glass-card p-6 rounded-[2rem] text-center hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <UserCheck size={24} />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Verified Citizens</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">One account per resident ensures all reports are genuine and actionable.</p>
         </div>
         <div className="glass-card p-6 rounded-[2rem] text-center hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <BellRing size={24} />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Real-time Alerts</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Get push notifications the moment an official updates your ticket.</p>
         </div>
         <div className="glass-card p-6 rounded-[2rem] text-center hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <ShieldQuestion size={24} />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Anti-Corruption</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">All data is immutable. Officials cannot delete valid reports without resolution.</p>
         </div>
      </div>

      {/* FAQ Section */}
      <div className="max-w-3xl mx-auto">
         <h2 className="text-3xl font-bold text-slate-900 dark:text-white text-center mb-8">Frequently Asked Questions</h2>
         <div className="space-y-4">
            {FAQS.map((faq, idx) => (
                <div key={idx} className="glass-panel overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
                    <button 
                        onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                        className="w-full flex items-center justify-between p-5 text-left font-bold text-slate-800 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                        {faq.q}
                        {openFaq === idx ? <ChevronUp size={20} className="text-brand-600" /> : <ChevronDown size={20} className="text-slate-400" />}
                    </button>
                    <div className={`px-5 text-slate-600 dark:text-slate-300 text-sm leading-relaxed transition-all duration-300 ease-in-out ${openFaq === idx ? 'max-h-40 py-5 border-t border-slate-100 dark:border-slate-800' : 'max-h-0 py-0 opacity-0'}`}>
                        {faq.a}
                    </div>
                </div>
            ))}
         </div>
      </div>

      {/* CTA Box */}
      <div className="relative rounded-[3rem] overflow-hidden p-8 md:p-12 text-center text-white shadow-2xl mx-auto max-w-5xl">
         <div className="absolute inset-0 bg-gradient-to-br from-slate-900 to-slate-800 dark:from-brand-900 dark:to-slate-900 z-0"></div>
         <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] z-0"></div>
         
         <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to improve your neighborhood?</h2>
            <p className="text-slate-300 mb-8 max-w-xl mx-auto">Join thousands of citizens who are already making a difference. It takes less than 30 seconds to send your first report.</p>
            <button 
                onClick={() => onAction('Report an Issue')}
                className="bg-brand-500 hover:bg-brand-400 text-white px-8 py-4 rounded-full font-bold text-lg shadow-lg shadow-brand-500/30 transition-all hover:scale-105 flex items-center gap-2 mx-auto"
            >
                Start Reporting Now <ArrowRight size={20} />
            </button>
         </div>
      </div>

    </div>
  );
};

export default HowItWorksPage;