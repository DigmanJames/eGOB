
import React, { useState } from 'react';
import { 
  LayoutGrid, ShieldCheck, ClipboardList, MessageSquare, Bell, Search, 
  CheckCircle2, Clock, LogOut, Sun, Moon, ChevronRight, MapPin, AlertCircle, 
  Activity, Calendar as CalendarIcon, ChevronLeft, Zap, Eye, Radio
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

const TanodDashboard: React.FC<OfficialDashboardProps> = ({ 
  onAction, userName, officialRole, reports, onLogout, darkMode, setDarkMode 
}) => {
  const [activeTab, setActiveTab] = useState('Patrol');

  const navItems = [
    { id: 'Patrol', label: 'Patrol Hub', icon: <MapPin size={20} /> },
    { id: 'Security', label: 'Security Reports', icon: <ShieldCheck size={20} /> },
    { id: 'Surveillance', label: 'CCTV Feed', icon: <Eye size={20} /> },
    { id: 'Dispatch', label: 'Radio Dispatch', icon: <Radio size={20} /> },
    { id: 'Schedule', label: 'Shift Schedule', icon: <CalendarIcon size={20} /> },
  ];

  return (
    <div className={`h-screen flex overflow-hidden transition-colors duration-500 ${darkMode ? 'bg-slate-950' : 'bg-[#f4f7fe]'}`}>
      <aside className={`w-64 flex-shrink-0 flex flex-col p-6 border-r ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex items-end font-black tracking-tighter text-xl select-none mb-10"><span className="text-[#0055c4]">eG</span><span className="text-[#0055c4]">B</span><span className="font-bold ml-0.5 mb-[0.2em] text-[#0055c4] text-[8px]">PH</span></div>
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeTab === item.id ? 'text-[#0055c4] font-bold' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-medium'}`}>
              <span className={`${activeTab === item.id ? 'text-[#0055c4]' : 'text-slate-400'}`}>{item.icon}</span>
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-4">
          <button onClick={() => setDarkMode(!darkMode)} className="w-full flex items-center gap-4 px-4 py-2 text-slate-400 font-bold text-xs">
            {darkMode ? <Sun size={18}/> : <Moon size={18}/>} Mode
          </button>
          <button onClick={onLogout} className="w-full flex items-center gap-4 px-4 py-2 text-rose-500 font-bold text-xs"><LogOut size={18}/> Logout</button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
        <header className="px-10 py-6 flex justify-between items-center sticky top-0 bg-inherit z-10">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" placeholder="Search security logs..." className={`w-full pl-12 pr-4 py-3 rounded-2xl text-sm outline-none transition-all shadow-sm ${darkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'}`} />
          </div>
          <div className="flex items-center gap-4">
            <button className={`p-3 rounded-2xl shadow-sm ${darkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-600'}`}><Radio size={20} /></button>
            <button className={`p-3 rounded-2xl shadow-sm ${darkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-600'}`}><Bell size={20} /></button>
          </div>
        </header>

        <div className="px-10 pb-10 space-y-10">
          <section>
            <div className="flex justify-between items-center mb-6"><h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>Security Focus</h2></div>
            <div className="grid grid-cols-3 gap-6">
              <div className="bg-[#ef4444] rounded-[2rem] p-8 text-white relative overflow-hidden shadow-xl shadow-red-500/10 h-64 flex flex-col justify-between">
                <div className="relative z-10"><h3 className="text-xl font-bold leading-tight mb-2">High-Risk <br /> Incidents</h3><p className="text-white/60 text-xs font-medium uppercase tracking-widest">{reports.filter(r => r.urgency === 'Critical').length} Critical Alerts</p></div>
                <button className="bg-white text-[#ef4444] py-2.5 rounded-xl font-bold text-xs">Deploy Tanods</button>
              </div>
              <div className={`rounded-[2rem] p-8 relative overflow-hidden shadow-sm h-64 flex flex-col justify-between border ${darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'}`}>
                <div className="relative z-10"><h3 className="text-xl font-bold leading-tight mb-2">Night Watch <br /> Schedule</h3><p className="text-slate-400 text-xs font-medium uppercase tracking-widest">Shift B: 10PM - 6AM</p></div>
                <button className="py-2.5 rounded-xl font-bold text-xs border border-slate-100">View Roster</button>
              </div>
              <div className={`rounded-[2rem] p-8 relative overflow-hidden shadow-sm h-64 flex flex-col justify-between border ${darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'}`}>
                <div className="relative z-10"><h3 className="text-xl font-bold leading-tight mb-2">Purok <br /> Visibility</h3><p className="text-slate-400 text-xs font-medium uppercase tracking-widest">Active Patrols in 5 Zones</p></div>
                <button className="py-2.5 rounded-xl font-bold text-xs border border-slate-100">Live Map</button>
              </div>
            </div>
          </section>

          <section>
            <h2 className={`text-xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-slate-800'}`}>Safety Reports</h2>
            <div className="space-y-4">
              {reports.slice(0, 3).map((r, i) => (
                <div key={i} className={`flex items-center gap-6 p-4 rounded-2xl border ${i === 0 ? 'bg-slate-900 text-white' : darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'}`}>
                  <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center shrink-0 text-[#ef4444]"><ShieldCheck size={24} /></div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-[10px] font-bold uppercase ${i === 0 ? 'text-white/60' : 'text-slate-400'}`}>{r.category}</p>
                    <h4 className="font-bold truncate">{r.title}</h4>
                  </div>
                  <button className="p-2 rounded-lg bg-white/10"><ChevronRight size={20} /></button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <aside className={`w-96 flex-shrink-0 flex flex-col p-8 border-l ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className={`rounded-[2.5rem] p-8 text-center bg-[#1a1c3d] text-white shadow-2xl mb-10`}>
           <div className="w-20 h-20 rounded-full border-4 border-white/10 mx-auto mb-4 bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center font-black">{userName.charAt(0)}</div>
           <h3 className="text-xl font-bold mb-1">{userName}</h3>
           <p className="text-white/60 text-xs font-medium uppercase tracking-widest">{officialRole}</p>
        </div>
        <div>
           <h4 className={`font-bold mb-6 ${darkMode ? 'text-white' : 'text-slate-800'}`}>Dispatch Status</h4>
           <div className="p-6 rounded-[2rem] bg-slate-900 text-white">
              <div className="flex items-center gap-2 text-green-400 mb-2"><Radio size={16} className="animate-pulse" /> <span>Online</span></div>
              <div className="text-xs text-white/60">Frequency: 144.500 MHz</div>
           </div>
        </div>
      </aside>
    </div>
  );
};

export default TanodDashboard;
