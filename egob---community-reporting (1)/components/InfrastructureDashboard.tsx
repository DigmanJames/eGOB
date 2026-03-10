import React, { useState } from 'react';
import { 
  LayoutGrid, Construction, Zap, MessageSquare, Bell, Search, 
  CheckCircle2, LogOut, Sun, Moon, ChevronRight, MapPin, Briefcase, Activity
} from 'lucide-react';
import { ReportData } from '../services/reportService';

interface OfficialDashboardProps {
  onAction: (action: string) => void;
  userName: string;
  officialRole: string;
  reports: ReportData[];
  onLogout: () => void;
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
}

const InfrastructureDashboard: React.FC<OfficialDashboardProps> = ({ 
  onAction, userName, officialRole, reports, onLogout, darkMode, setDarkMode 
}) => {
  const [activeTab, setActiveTab] = useState('Projects');

  const navItems = [
    { id: 'Projects', label: 'Work Orders', icon: <Construction size={20} /> },
    { id: 'Streetlights', label: 'Lighting Grid', icon: <Zap size={20} /> },
    { id: 'Roads', label: 'Road Network', icon: <MapPin size={20} /> },
    { id: 'Materials', label: 'Inventory', icon: <Briefcase size={20} /> },
  ];

  return (
    <div className={`h-screen flex overflow-hidden transition-colors duration-500 ${darkMode ? 'bg-slate-950' : 'bg-[#f4f7fe]'}`}>
      <aside className={`w-64 flex-shrink-0 flex flex-col p-6 border-r ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex items-end font-black tracking-tighter text-xl select-none mb-10 text-blue-600">INFRA OPS</div>
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeTab === item.id ? 'text-blue-600 font-bold' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-medium'}`}>
              <span className={`${activeTab === item.id ? 'text-blue-600' : 'text-slate-400'}`}>{item.icon}</span>
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-4">
           <button onClick={onLogout} className="w-full flex items-center gap-4 px-4 py-2 text-rose-500 font-bold text-xs"><LogOut size={18}/> Logout</button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
        <header className="px-10 py-6 flex justify-between items-center sticky top-0 bg-inherit z-10">
          <h1 className={`text-2xl font-black ${darkMode ? 'text-white' : 'text-slate-800'}`}>Public Works Portal</h1>
          <div className="flex items-center gap-4">
            <button className={`p-3 rounded-2xl shadow-sm ${darkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-600'}`}><Bell size={20} /></button>
          </div>
        </header>

        <div className="px-10 pb-10 space-y-10">
          <section>
            <div className="grid grid-cols-3 gap-6">
              <div className="bg-blue-600 rounded-[2rem] p-8 text-white relative overflow-hidden shadow-xl shadow-blue-500/10 h-64 flex flex-col justify-between">
                <div className="relative z-10"><h3 className="text-xl font-bold leading-tight mb-2">Road <br /> Paving</h3><p className="text-white/60 text-xs font-medium uppercase tracking-widest">Zone 4: 45% Done</p></div>
                <button className="bg-white text-blue-600 py-2.5 rounded-xl font-bold text-xs">Project Docs</button>
              </div>
              <div className={`rounded-[2rem] p-8 relative overflow-hidden shadow-sm h-64 flex flex-col justify-between border ${darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'}`}>
                <div className="relative z-10"><h3 className="text-xl font-bold leading-tight mb-2">Streetlight <br /> Maintenance</h3><p className="text-slate-400 text-xs font-medium uppercase tracking-widest">{reports.filter(r => r.category.includes('Lighting')).length} Active Repairs</p></div>
                <button className="py-2.5 rounded-xl font-bold text-xs border border-slate-100">Dispatch Crew</button>
              </div>
              <div className={`rounded-[2rem] p-8 relative overflow-hidden shadow-sm h-64 flex flex-col justify-between border ${darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'}`}>
                <div className="relative z-10"><h3 className="text-xl font-bold leading-tight mb-2">Fleet <br /> Readiness</h3><p className="text-slate-400 text-xs font-medium uppercase tracking-widest">Excavator: Available</p></div>
                <button className="py-2.5 rounded-xl font-bold text-xs border border-slate-100">Check Inventory</button>
              </div>
            </div>
          </section>

          <section>
            <h2 className={`text-xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-slate-800'}`}>Civil Works Reports</h2>
            <div className="space-y-4">
              {reports.map((r, i) => (
                <div key={i} className={`flex items-center gap-6 p-4 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'}`}>
                  <div className="w-14 h-14 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center shrink-0 text-blue-600"><Construction size={24} /></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold uppercase text-slate-400">{r.category}</p>
                    <h4 className="font-bold truncate">{r.title}</h4>
                  </div>
                  <button className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800"><ChevronRight size={20} /></button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <aside className={`w-96 flex-shrink-0 flex flex-col p-8 border-l ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="rounded-[2.5rem] p-8 text-center bg-blue-600 text-white shadow-2xl mb-10">
           <div className="w-20 h-20 rounded-full border-4 border-white/10 mx-auto mb-4 bg-white flex items-center justify-center font-black text-blue-600">{userName.charAt(0)}</div>
           <h3 className="text-xl font-bold mb-1">{userName}</h3>
           <p className="text-white/60 text-xs font-medium uppercase tracking-widest">{officialRole}</p>
        </div>
        <div>
           <h4 className={`font-bold mb-6 ${darkMode ? 'text-white' : 'text-slate-800'}`}>Budget Utilization</h4>
           <div className="p-6 rounded-[2rem] bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
              <div className="text-2xl font-black">64%</div>
              <div className="text-xs font-bold uppercase">Infrastructure Allocation</div>
           </div>
        </div>
      </aside>
    </div>
  );
};

export default InfrastructureDashboard;