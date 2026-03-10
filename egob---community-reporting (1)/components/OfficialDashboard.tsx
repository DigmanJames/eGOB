
import React, { useState } from 'react';
import { 
  LayoutGrid, 
  ShieldCheck, 
  ClipboardList, 
  MessageSquare, 
  BarChart3, 
  Bell, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  LogOut,
  Sun,
  Moon,
  ChevronRight,
  MapPin,
  AlertCircle,
  Activity,
  Calendar as CalendarIcon,
  ChevronLeft,
  MoreHorizontal,
  GraduationCap,
  Briefcase,
  // Fix: Add Zap to imports to resolve the error
  Zap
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

const OfficialDashboard: React.FC<OfficialDashboardProps> = ({ 
  onAction, userName, officialRole, reports, onLogout, darkMode, setDarkMode 
}) => {
  const [activeTab, setActiveTab] = useState('Dashboard');

  const navItems = [
    { id: 'Dashboard', label: 'Dashboard', icon: <LayoutGrid size={20} /> },
    { id: 'Reports', label: 'Reports', icon: <ClipboardList size={20} /> },
    { id: 'Statistic', label: 'Statistic', icon: <BarChart3 size={20} /> },
    { id: 'Message', label: 'Message', icon: <MessageSquare size={20} /> },
    { id: 'Schedule', label: 'Schedule', icon: <CalendarIcon size={20} /> },
    { id: 'Grade', label: 'Performance', icon: <ShieldCheck size={20} /> },
  ];

  const BrandLogo = () => (
    <div className="flex items-end font-black tracking-tighter text-xl select-none mb-10">
      <span className="text-[#0055c4]">eG</span>
      <div className="relative w-4 h-4 mx-0.5 mb-[0.1em] rounded-full border-[2px] border-[#0055c4] overflow-hidden flex flex-wrap">
        <div className="w-1/2 h-1/2 bg-[#fcc111]"></div>
        <div className="w-1/2 h-1/2 bg-[#0055c4]"></div>
        <div className="w-1/2 h-1/2 bg-[#c4161c]"></div>
        <div className="w-1/2 h-1/2 bg-[#0055c4]"></div>
      </div>
      <span className="text-[#0055c4]">B</span>
      <span className="font-bold ml-0.5 mb-[0.2em] text-[#0055c4] text-[8px]">PH</span>
    </div>
  );

  return (
    <div className={`h-screen flex overflow-hidden transition-colors duration-500 ${darkMode ? 'bg-slate-950' : 'bg-[#f4f7fe]'}`}>
      
      {/* Column 1: Left Sidebar */}
      <aside className={`w-64 flex-shrink-0 flex flex-col p-6 border-r ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <BrandLogo />
        
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id 
                ? 'text-[#0055c4] font-bold' 
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-medium'
              }`}
            >
              <span className={`${activeTab === item.id ? 'text-[#0055c4]' : 'text-slate-400'}`}>
                {item.id === activeTab && <div className="absolute left-0 w-1 h-6 bg-[#0055c4] rounded-r-full" />}
                {item.icon}
              </span>
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-4">
          <button onClick={() => setDarkMode(!darkMode)} className="w-full flex items-center gap-4 px-4 py-2 text-slate-400 font-bold text-xs hover:text-indigo-600 transition-colors">
            {darkMode ? <Sun size={18}/> : <Moon size={18}/>} {darkMode ? 'Light' : 'Dark'} Mode
          </button>
          <button onClick={onLogout} className="w-full flex items-center gap-4 px-4 py-2 text-rose-500 font-bold text-xs hover:text-rose-600 transition-colors">
            <LogOut size={18}/> Logout
          </button>
        </div>
      </aside>

      {/* Column 2: Main Center Content */}
      <main className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
        {/* Header Search Area */}
        <header className="px-10 py-6 flex justify-between items-center sticky top-0 bg-inherit z-10">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search reports or tasks..."
              className={`w-full pl-12 pr-4 py-3 rounded-2xl text-sm outline-none transition-all shadow-sm ${darkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'}`}
            />
          </div>
          <div className="flex items-center gap-4">
            <button className={`p-3 rounded-2xl shadow-sm ${darkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-600'}`}>
              <MessageSquare size={20} />
            </button>
            <button className={`p-3 rounded-2xl shadow-sm ${darkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-600'}`}>
              <Bell size={20} />
            </button>
          </div>
        </header>

        <div className="px-10 pb-10 space-y-10">
          {/* Featured Sections (Replica of Course Cards) */}
          <section>
            <div className="flex justify-between items-center mb-6">
              <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>Featured Focus</h2>
              <div className="flex gap-2">
                <button className={`p-2 rounded-lg border ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}><ChevronLeft size={16} /></button>
                <button className={`p-2 rounded-lg bg-slate-900 text-white`}><ChevronRight size={16} /></button>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-6">
              {/* Card 1: Primary Blue */}
              <div className="bg-[#4e89ff] rounded-[2rem] p-8 text-white relative overflow-hidden shadow-xl shadow-blue-500/10 h-64 flex flex-col justify-between">
                <div className="relative z-10">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-6">
                    <Activity size={20} />
                  </div>
                  <h3 className="text-xl font-bold leading-tight mb-2">Active <br /> Infrastructure</h3>
                  <p className="text-white/60 text-xs font-medium uppercase tracking-widest">12 Tasks • 40 Hours Remaining</p>
                </div>
                <button className="bg-white text-[#4e89ff] py-2.5 rounded-xl font-bold text-xs relative z-10 hover:bg-slate-50 transition-colors">
                  Open Console
                </button>
                <div className="absolute right-[-10%] bottom-[-10%] w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
              </div>

              {/* Card 2: White/Lively */}
              <div className={`rounded-[2rem] p-8 relative overflow-hidden shadow-sm h-64 flex flex-col justify-between border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
                <div className="relative z-10">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-6 text-slate-600 dark:text-slate-300">
                    <AlertCircle size={20} />
                  </div>
                  <h3 className={`text-xl font-bold leading-tight mb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>Safety & <br /> Security Hazards</h3>
                  <p className="text-slate-400 text-xs font-medium uppercase tracking-widest">8 Tasks • High Priority</p>
                </div>
                <button className={`py-2.5 rounded-xl font-bold text-xs border ${darkMode ? 'border-slate-700 text-white hover:bg-slate-800' : 'border-slate-100 text-slate-600 hover:bg-slate-50'}`}>
                  Review Queue
                </button>
              </div>

              {/* Card 3: White/Lively */}
              <div className={`rounded-[2rem] p-8 relative overflow-hidden shadow-sm h-64 flex flex-col justify-between border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
                <div className="relative z-10">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-6 text-slate-600 dark:text-slate-300">
                    <Zap size={20} />
                  </div>
                  <h3 className={`text-xl font-bold leading-tight mb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>Barangay <br /> Sanitation</h3>
                  <p className="text-slate-400 text-xs font-medium uppercase tracking-widest">15 Tasks • Environmental</p>
                </div>
                <button className={`py-2.5 rounded-xl font-bold text-xs border ${darkMode ? 'border-slate-700 text-white hover:bg-slate-800' : 'border-slate-100 text-slate-600 hover:bg-slate-50'}`}>
                  Manage Feed
                </button>
              </div>
            </div>
          </section>

          {/* List Section (Replica of Recommended Courses) */}
          <section>
            <div className="flex justify-between items-center mb-6">
              <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>Priority Task List</h2>
              <button className="text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-[#0055c4]">See All</button>
            </div>
            
            <div className="space-y-4">
              {reports.slice(0, 3).map((r, i) => (
                <div key={i} className={`flex items-center gap-6 p-4 rounded-2xl transition-all border group ${i === 0 ? 'bg-[#0055c4] border-[#0055c4] text-white shadow-xl shadow-blue-500/20' : darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center overflow-hidden shrink-0 ${i === 0 ? 'bg-white/20' : 'bg-slate-50 dark:bg-slate-800'}`}>
                    {r.imageUrl ? (
                      <img src={r.imageUrl} className="w-full h-full object-cover" />
                    ) : (
                      <Briefcase className={i === 0 ? 'text-white' : 'text-[#0055c4]'} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${i === 0 ? 'text-white/60' : 'text-slate-400'}`}>
                      {r.category}
                    </p>
                    <h4 className={`font-bold truncate ${i === 0 ? 'text-white' : darkMode ? 'text-white' : 'text-slate-800'}`}>
                      {r.title || r.description.slice(0, 40) + '...'}
                    </h4>
                  </div>
                  <div className="flex items-center gap-8 px-6">
                    <div className="flex items-center gap-2">
                       <Clock size={14} className={i === 0 ? 'text-white/60' : 'text-slate-400'} />
                       <span className={`text-xs font-bold ${i === 0 ? 'text-white' : 'text-slate-500'}`}>Today</span>
                    </div>
                    <div className="flex items-center gap-2">
                       <CheckCircle2 size={14} className={i === 0 ? 'text-white/60' : 'text-slate-400'} />
                       <span className={`text-xs font-bold ${i === 0 ? 'text-white' : 'text-slate-500'}`}>High</span>
                    </div>
                  </div>
                  <button className={`p-2 rounded-lg transition-all ${i === 0 ? 'bg-white/20 text-white' : 'bg-slate-50 dark:bg-slate-800 text-slate-400 group-hover:text-[#0055c4]'}`}>
                    <ChevronRight size={20} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* Column 3: Right Profile/Calendar Panel */}
      <aside className={`w-96 flex-shrink-0 flex flex-col p-8 border-l overflow-y-auto custom-scrollbar ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        
        {/* User Profile Card (Academy Style) */}
        <div className={`rounded-[2.5rem] p-8 text-center relative overflow-hidden mb-10 ${darkMode ? 'bg-slate-950' : 'bg-[#1a1c3d] text-white shadow-2xl shadow-blue-900/40'}`}>
           <div className="relative z-10">
              <div className="w-20 h-20 rounded-full border-4 border-white/10 mx-auto mb-4 overflow-hidden shadow-lg">
                 <div className="w-full h-full bg-gradient-to-br from-[#4e89ff] to-[#0055c4] flex items-center justify-center text-white text-2xl font-black">
                    {userName.charAt(0)}
                 </div>
              </div>
              <h3 className="text-xl font-bold mb-1">{userName}</h3>
              <p className="text-white/60 text-xs font-medium uppercase tracking-widest flex items-center justify-center gap-2">
                <CheckCircle2 size={12} className="text-blue-400" /> {officialRole}
              </p>

              <div className="grid grid-cols-3 gap-2 mt-8">
                 <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                    <div className="text-lg font-black">{reports.filter(r => r.status === 'Resolved').length}</div>
                    <div className="text-[8px] font-bold text-white/40 uppercase">Resolved</div>
                 </div>
                 <div className={`bg-white/5 p-3 rounded-2xl border border-white/5`}>
                    <div className="text-lg font-black">94%</div>
                    <div className="text-[8px] font-bold text-white/40 uppercase">Efficiency</div>
                 </div>
                 <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                    <div className="text-lg font-black">4.9</div>
                    <div className="text-[8px] font-bold text-white/40 uppercase">Rating</div>
                 </div>
              </div>
           </div>
           {/* Abstract shapes for life */}
           <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl"></div>
        </div>

        {/* Calendar Section */}
        <div className="mb-10">
          <div className="flex justify-between items-center mb-6">
            <h4 className={`font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>December 2024</h4>
            <div className="flex gap-1">
               <button className="p-1 text-slate-400"><ChevronLeft size={14}/></button>
               <button className="p-1 text-slate-400"><ChevronRight size={14}/></button>
            </div>
          </div>
          
          <div className={`p-6 rounded-[2rem] border ${darkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-[#4e89ff] text-white shadow-xl shadow-blue-500/20'}`}>
             <div className="grid grid-cols-7 gap-y-4 text-center">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => (
                  <span key={d} className="text-[10px] font-black opacity-50">{d}</span>
                ))}
                {/* Visual Placeholder Days */}
                {[...Array(31)].map((_, i) => (
                  <div key={i} className="flex flex-col items-center">
                    <span className={`text-[10px] font-bold w-6 h-6 flex items-center justify-center rounded-full transition-all ${i + 1 === 21 ? 'bg-yellow-400 text-[#0055c4] scale-110 shadow-md' : 'hover:bg-white/10'}`}>
                      {i + 1}
                    </span>
                    {i % 7 === 2 && <div className="w-1 h-1 bg-white rounded-full mt-1"></div>}
                  </div>
                ))}
             </div>
          </div>
        </div>

        {/* Schedule/Tasks Section */}
        <div className="flex-1 min-h-0 flex flex-col">
           <div className="flex justify-between items-center mb-6">
              <h4 className={`font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>Official Schedule</h4>
              <button className="text-slate-400"><MoreHorizontal size={18}/></button>
           </div>
           
           <div className="space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-1">
              {[
                { time: "09:00 AM", task: "Site Verification - Zone 4", icon: <MapPin size={16}/>, color: "bg-slate-900" },
                { time: "11:30 AM", task: "Cleanup Coordination", icon: <Zap size={16}/>, color: "bg-blue-500" },
                { time: "03:00 PM", task: "Community Meeting", icon: <MessageSquare size={16}/>, color: "bg-slate-200" }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-4 group">
                   <div className="text-center shrink-0">
                      <div className={`text-[10px] font-black uppercase tracking-tighter ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{item.time.split(' ')[0]}</div>
                      <div className={`text-[8px] font-bold uppercase ${darkMode ? 'text-slate-600' : 'text-slate-400'}`}>{item.time.split(' ')[1]}</div>
                   </div>
                   <div className={`flex-1 flex items-center justify-between p-4 rounded-2xl shadow-sm border transition-all hover:translate-x-1 ${idx === 0 ? 'bg-slate-900 text-white' : darkMode ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-white border-slate-100 text-slate-700'}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${idx === 0 ? 'bg-white/10' : 'bg-slate-100 dark:bg-slate-800'}`}>
                           {item.icon}
                        </div>
                        <span className="text-xs font-bold truncate max-w-[120px]">{item.task}</span>
                      </div>
                      <ChevronRight size={14} className="text-slate-500" />
                   </div>
                </div>
              ))}
           </div>
        </div>
      </aside>
    </div>
  );
};

export default OfficialDashboard;
