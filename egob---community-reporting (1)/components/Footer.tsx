import React from 'react';
import { ShieldCheck, Facebook, Twitter, Instagram, ArrowUpRight } from 'lucide-react';

interface FooterProps {
  onAction: (action: string) => void;
}

const Footer: React.FC<FooterProps> = ({ onAction }) => {
  const links = [
    {
      title: "Services",
      items: ["Report an Issue", "Track Status", "Barangay Map"]
    },
    {
      title: "Barangay Hall",
      items: ["Pilot Your Barangay", "Official Login", "Transparency Board", "SK Projects"]
    },
    {
      title: "Support",
      items: ["Privacy Policy", "Terms of Service", "Cookie Policy", "Help Center"]
    }
  ];

  const handleLinkClick = (e: React.MouseEvent, item: string) => {
    // If the item matches our interactive services, prevent default and trigger action
    if (["Report an Issue", "Track Status", "Barangay Map"].includes(item)) {
      e.preventDefault();
      onAction(item);
    }
  };

  return (
    <footer className="relative z-10 mt-12">
      {/* Glass Footer Container */}
      <div className="glass-panel border-b-0 border-x-0 rounded-t-[3rem] shadow-[0_-10px_40px_rgba(0,0,0,0.05)] dark:shadow-[0_-10px_40px_rgba(0,0,0,0.2)]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 pt-20 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
            
            {/* Brand Column */}
            <div className="md:col-span-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white shadow-lg shadow-brand-500/20">
                   <ShieldCheck size={24} />
                </div>
                <span className="font-bold text-2xl tracking-tight text-slate-900 dark:text-white">eGOB</span>
              </div>
              <p className="text-base leading-relaxed text-slate-500 dark:text-slate-400 mb-8 pr-4 font-light">
                Empowering <strong className="text-slate-800 dark:text-slate-200 font-semibold">your Barangay</strong> with real-time tools for a safer, cleaner, and more transparent community.
              </p>
              <div className="flex gap-3">
                {[Facebook, Twitter, Instagram].map((Icon, i) => (
                  <a key={i} href="#" className="w-12 h-12 rounded-full glass-card flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-white hover:bg-brand-600 dark:hover:bg-brand-500 hover:scale-110 transition-all duration-300">
                    <Icon size={20} />
                  </a>
                ))}
              </div>
            </div>
            
            {/* Link Columns */}
            <div className="md:col-span-8 grid grid-cols-2 md:grid-cols-3 gap-10">
               {links.map((section, idx) => (
                 <div key={idx}>
                   <h4 className="font-bold text-slate-900 dark:text-white mb-6 text-lg">{section.title}</h4>
                   <ul className="space-y-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                     {section.items.map((item, i) => (
                       <li key={i}>
                         <a 
                           href="#" 
                           onClick={(e) => handleLinkClick(e, item)}
                           className="group flex items-center gap-1 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                         >
                            {item}
                            <ArrowUpRight size={12} className="opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all" />
                         </a>
                       </li>
                     ))}
                   </ul>
                 </div>
               ))}
            </div>
          </div>
          
          <div className="border-t border-slate-200/60 dark:border-slate-700/60 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-500 dark:text-slate-500 font-medium">
            <p>© 2024 eGOB Platform. All rights reserved.</p>
            <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                <p>System Operational</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;