
import React, { useState } from 'react';
import { 
  LayoutGrid, AlertTriangle, ShieldAlert, MessageSquare, Bell, Search, 
  CheckCircle2, LogOut, Sun, Moon, ChevronRight, Waves, Thermometer, Map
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

const BDRRMCDashboard: React.FC<OfficialDashboardProps> = ({ 
  onAction, userName, officialRole, reports, onLogout, darkMode, setDarkMode 
}) => {
  const [activeTab, setActiveTab] = useState('Preparedness');

  const navItems = [
    { id: 'Preparedness', label: 'Disaster Prep', icon: <ShieldAlert size={20} /> },
    { id: 'Weather', label: 'Weather Watch', icon: <Thermometer size={20} /> },
    { id: 'Hazards', label: 'Hazard Map', icon: <Map size={20} /> },
    { id: 'Emergency', label: 'Emergency Logs', icon: <AlertTriangle size={20} /> },
  ];

  return (
    <div className={`h-screen flex overflow-hidden transition-colors duration-500 ${darkMode ? 'bg-slate-950' : 'bg-[#f4f7fe]'}`}>
      <aside className={`w-64 flex-shrink-0 flex flex-col p-6 border-r ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex items-end font-black tracking-tighter text-xl select-none mb-10 text-orange-600">BDRRMC OPS</div>
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeTab === item.id ? 'text-orange-600 font-bold' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-medium'}`}>
              <span className={`${activeTab === item.id ? 'text-orange-600' : 'text-slate-400'}`}>{item.icon}</span>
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
          <h1 className={`text-2xl font-black ${darkMode ? 'text-white' : 'text-slate-800'}`}>Disaster Risk Portal</h1>
          <div className="flex items-center gap-4">
            <button className={`p-3 rounded-2xl shadow-sm ${darkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-600'}`}><AlertTriangle size={20} /></button>
            <button className={`p-3 rounded-2xl shadow-sm ${darkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-600'}`}><Bell size={20} /></button>
          </div>
        </header>

        <div className="px-10 pb-10 space-y-10">
          <section>
            <div className="grid grid-cols-3 gap-6">
              <div className="bg-orange-500 rounded-[2rem] p-8 text-white relative overflow-hidden shadow-xl shadow-orange-500/10 h-64 flex flex-col justify-between">
                <div className="relative z-10"><h3 className="text-xl font-bold leading-tight mb-2">Flood <br /> Monitoring</h3><p className="text-white/60 text-xs font-medium uppercase tracking-widest">River Level: Normal</p></div>
                <button className="bg-white text-orange-600 py-2.5 rounded-xl font-bold text-xs">Live Sensors</button>
              </div>
              <div className={`rounded-[2rem] p-8 relative overflow-hidden shadow-sm h-64 flex flex-col justify-between border ${darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'}`}>
                <div className="relative z-10"><h3 className="text-xl font-bold leading-tight mb-2">Equipment <br /> Inventory</h3><p className="text-slate-400 text-xs font-medium uppercase tracking-widest">Rescues Boats: 2/2 Ready</p></div>
                <button className="py-2.5 rounded-xl font-bold text-xs border border-slate-100">Audit Status</button>
              </div>
              <div className={`rounded-[2rem] p-8 relative overflow-hidden shadow-sm h-64 flex flex-col justify-between border ${darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'}`}>
                <div className="relative z-10"><h3 className="text-xl font-bold leading-tight mb-2">Evacuation <br /> Status</h3><p className="text-slate-400 text-xs font-medium uppercase tracking-widest">Centers: Empty (Idle)</p></div>
                <button className="py-2.5 rounded-xl font-bold text-xs border border-slate-100">Capacity Map</button>
              </div>
            </div>
          </section>

          <section>
            <h2 className={`text-xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-slate-800'}`}>Disaster & Hazard Logs</h2>
            <div className="space-y-4">
              {reports.map((r, i) => (
                <div key={i} className={`flex items-center gap-6 p-4 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-800'}`}>
                  <div className="w-14 h-14 rounded-xl bg-orange-50 dark:bg-orange-900/30 flex items-center justify-center shrink-0 text-orange-600"><AlertTriangle size={24} /></div>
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
        <div className="rounded-[2.5rem] p-8 text-center bg-orange-600 text-white shadow-2xl mb-10">
           <div className="w-20 h-20 rounded-full border-4 border-white/10 mx-auto mb-4 bg-white flex items-center justify-center font-black text-orange-600">{userName.charAt(0)}</div>
           <h3 className="text-xl font-bold mb-1">{userName}</h3>
           <p className="text-white/60 text-xs font-medium uppercase tracking-widest">{officialRole}</p>
        </div>
        <div>
           <h4 className={`font-bold mb-6 ${darkMode ? 'text-white' : 'text-slate-800'}`}>Incident Alert Level</h4>
           <div className="p-6 rounded-[2rem] bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300">
              <div className="text-2xl font-black">Level 0</div>
              <div className="text-xs font-bold uppercase">No Active Threats</div>
           </div>
        </div>
      </aside>
    </div>
  );
};

export default BDRRMCDashboard;
