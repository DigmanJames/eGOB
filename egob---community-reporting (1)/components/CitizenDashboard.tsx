
import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutGrid, FileText, Users, PlusCircle, Bell, User, LogOut, 
  ChevronRight, Clock, Shield, Search, Sun, Moon,
  AlertTriangle, Activity, CheckCircle2, Camera,
  MapPin, ArrowUpRight, Zap, Calendar, TrendingUp,
  CloudSun, Droplets, Wind, Star, Heart, Megaphone,
  Filter, MoreHorizontal, ThumbsUp, MessageSquare,
  ShieldCheck, MessageCircle, ShieldAlert, Timer, Lock, KeyRound, BellRing, ArrowRight, Leaf, Radio, ArrowLeft, Check,
  Menu, X, Send, Image as ImageIcon, Bot
} from 'lucide-react';
import AIChatWidget from './AIChatWidget';
import { 
  ReportData, 
  markNotificationAsRead, 
  subscribeToReportMessages, 
  sendReportMessage, 
  sendSystemAutoResponse,
  MessageData 
} from '../services/reportService';

interface CitizenDashboardProps {
  onAction: (action: string) => void;
  userName: string;
  reports: ReportData[];
  notifications: any[];
  onLogout: () => void;
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
  userVerificationStatus?: string;
}

const CitizenDashboard: React.FC<CitizenDashboardProps> = ({ 
  onAction, userName, reports, notifications, onLogout, darkMode, setDarkMode, userVerificationStatus = 'unverified'
}) => {
  const [activeTab, setActiveTab] = useState('Home');
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedReport, setSelectedReport] = useState<ReportData | null>(null);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatFilter, setChatFilter] = useState('All');

  // Chat State
  const [activeChatReport, setActiveChatReport] = useState<ReportData | null>(null);
  const [chatMessages, setChatMessages] = useState<MessageData[]>([]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Stats calculation
  const pendingCount = reports.filter(r => r.status === 'Submitted' || r.status === 'Reviewing').length;
  const inProgressCount = reports.filter(r => r.status === 'In Progress').length;
  const resolvedCount = reports.filter(r => r.status === 'Resolved').length;
  const totalReports = reports.length;
  
  // Weekly Stats Calculation
  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const resolvedThisWeek = reports.filter(r => 
    r.status === 'Resolved' && 
    (typeof r.timestamp === 'number' ? r.timestamp : 0) > oneWeekAgo
  ).length;

  // Gamification: Impact Score (Mock logic)
  const impactScore = (resolvedCount * 50) + (totalReports * 10) + 120; // Base score

  const unreadNotifs = notifications.filter(n => !n.read).length;

  const navItems = [
    { label: 'Home', icon: LayoutGrid },
    { label: 'My Reports', icon: FileText },
    { label: 'Messages', icon: MessageSquare },
    { label: 'Notifications', icon: Bell, badge: unreadNotifs },
    { label: 'Profile', icon: User },
  ];

  const firstName = userName.split(' ')[0];

  // Helper variables for glass styling
  const glassPanel = darkMode 
    ? 'bg-[#1C1C1E]/40 border-white/5 shadow-xl' 
    : 'bg-white/40 border-white/20 shadow-lg shadow-blue-900/5';
    
  const glassCard = darkMode
    ? 'bg-[#2C2C2E]/40 border-white/5 hover:bg-[#3A3A3C]/60'
    : 'bg-white/60 border-white/40 hover:bg-white/80';

  const inputGlass = darkMode
    ? 'bg-[#1C1C1E]/30 border-white/5'
    : 'bg-white/40 border-white/20';

  // Unified Panel Wrapper Style
  const unifiedPanelClasses = darkMode
    ? 'bg-[#1C1C1E]/40 border-white/5'
    : 'bg-white/40 border-white/20 shadow-2xl shadow-blue-900/5';

  const getComputedReportStatus = (report: ReportData) => {
    const status = report.chatStatus || 'Open';
    if (status === 'Resolved') {
        const twelveHoursInMs = 12 * 60 * 60 * 1000;
        const timeSinceResolved = Date.now() - (report.chatResolvedAt || report.resolvedAt || 0);
        const lastReply = report.lastCitizenReplyAt || 0;
        if (timeSinceResolved > twelveHoursInMs && lastReply < (report.chatResolvedAt || report.resolvedAt || 0)) {
            return 'Closed';
        }
    }
    return status;
  };

  const visibleChatReports = reports
    .filter(r => !r.chatDeleted)
    .map(r => ({ ...r, computedStatus: getComputedReportStatus(r) }))
    .filter(r => {
        if (chatFilter === 'All') return true;
        if (chatFilter === 'Open') return r.computedStatus === 'Open';
        if (chatFilter === 'Resolved') return r.computedStatus === 'Resolved';
        if (chatFilter === 'Closed') return r.computedStatus === 'Closed';
        return true;
    });

  // --- Chat Subscription Effect ---
  useEffect(() => {
    let unsubscribe = () => {};
    if (activeChatReport && activeChatReport.id) {
        unsubscribe = subscribeToReportMessages(activeChatReport.id, (msgs) => {
            setChatMessages(msgs);
        });
    }
    return () => unsubscribe();
  }, [activeChatReport]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (chatEndRef.current) {
        chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, activeChatReport]);

  const handleOpenChat = async (report: ReportData) => {
      if (report.id === 'new_other_concern') {
          // Create a new general ticket
          const { createReport } = await import('../services/reportService');
          const newTicketId = await createReport({
              title: "General Inquiry",
              description: "Citizen initiated a chat for other concerns.",
              category: "Other",
              location: "N/A",
              urgency: "Low",
              imageUrl: ""
          });
          
          // Wait briefly for the snapshot to catch up, or just set it manually
          // Actually, we can just set the active chat report to a mock object 
          // until the real one syncs, but it's better to find it in the reports list.
          // For now, we'll just set a basic object so the UI opens.
          setActiveChatReport({
              id: newTicketId,
              title: "General Inquiry",
              status: "In Progress",
              category: "Other",
              description: "Citizen initiated a chat for other concerns.",
              location: "N/A",
              timestamp: Date.now(),
              userId: '', // Will be filled by backend
              userName: userName
          });
      } else {
          setActiveChatReport(report);
      }
      setActiveTab('Messages');
      setIsMobileNavOpen(false); // Close mobile nav if open
  };

  const handleSendMessage = async () => {
      if (!chatInput.trim() || !activeChatReport?.id) return;
      
      const text = chatInput;
      setChatInput(''); // Clear input optimistically

      await sendReportMessage(activeChatReport.id, text, 'user', userName);

      // Automated Response Logic
      if (chatMessages.length === 0) {
          // Delay purely for UX feeling
          setTimeout(async () => {
              await sendSystemAutoResponse(activeChatReport.id!);
          }, 1000);
      }
  };

  const handleQuickAction = (actionText: string) => {
      setChatInput(actionText);
      // Optional: Auto-send or just fill input. Let's just fill for review.
      // Or auto-send:
      // sendReportMessage(activeChatReport!.id!, actionText, 'user', userName);
  };

  const renderVerificationBadge = () => {
    switch(userVerificationStatus) {
        case 'verified':
            return (
                <div className="flex items-center gap-1 mt-0.5">
                   <ShieldCheck size={10} className="text-emerald-500" />
                   <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Verified Citizen</span>
                </div>
            );
        case 'pending':
            return (
                <div className="flex items-center gap-1 mt-0.5">
                   <Timer size={10} className="text-orange-500" />
                   <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Verification Pending</span>
                </div>
            );
        case 'rejected':
            return (
                <div className="flex items-center gap-1 mt-0.5">
                   <AlertTriangle size={10} className="text-red-500" />
                   <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider">ID Rejected</span>
                </div>
            );
        default:
            return (
                <div className="flex items-center gap-1 mt-0.5">
                   <ShieldAlert size={10} className="text-slate-400" />
                   <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Unverified</span>
                </div>
            );
    }
  };

  const handleNotificationClick = async (n: any) => {
      if (!n.read) {
          await markNotificationAsRead(n.id);
      }
      if (n.title?.includes("Rejected")) {
          onAction('Resubmit Verification');
      }
  };

  const renderTimeline = (currentStatus: string, timestamp: number) => {
    const steps = [
        { label: 'Submitted', key: 'Submitted', icon: FileText },
        { label: 'Reviewing', key: 'Reviewing', icon: Search },
        { label: 'In Progress', key: 'In Progress', icon: Activity },
        { label: 'Resolved', key: 'Resolved', icon: CheckCircle2 }
    ];

    if (currentStatus === 'Duplicate') {
        return (
            <div className="flex items-center gap-4 p-6 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-3xl border border-red-100 dark:border-red-900 mb-8">
                <AlertTriangle size={32} />
                <div>
                    <h4 className="font-bold text-lg">Marked as Duplicate</h4>
                    <p className="text-sm opacity-90 mt-1">This report has been merged with an existing ticket to streamline the resolution process.</p>
                </div>
            </div>
        );
    }

    const currentStepIndex = steps.findIndex(s => s.key === currentStatus);
    const activeIndex = currentStepIndex === -1 ? 0 : currentStepIndex;

    return (
        <div className={`p-6 md:p-10 rounded-[2.5rem] mb-8 ${darkMode ? 'bg-[#1C1C1E] border border-white/5' : 'bg-white shadow-lg shadow-slate-200/50 border border-slate-100'}`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-2">
                <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Status Timeline</h3>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                    Updated {new Date(timestamp).toLocaleDateString()}
                </span>
            </div>
            
            <div className="relative flex justify-between items-center w-full px-2 md:px-6">
                 {/* Connecting Line */}
                 <div className="absolute left-6 right-6 top-[20px] h-[3px] bg-slate-100 dark:bg-slate-800 -z-10 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-brand-500 transition-all duration-1000 ease-out"
                        style={{ width: `${(activeIndex / (steps.length - 1)) * 100}%` }}
                    ></div>
                 </div>
                 
                 {steps.map((step, idx) => {
                     const isCompleted = idx < activeIndex;
                     const isActive = idx === activeIndex;
                     const isUpcoming = idx > activeIndex;
                     
                     return (
                         <div key={step.label} className="flex flex-col items-center gap-4 relative">
                             {/* Node */}
                             <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all duration-500 z-10 border-[4px] ${
                                 isActive 
                                 ? 'bg-brand-500 border-white dark:border-slate-900 text-white shadow-xl shadow-brand-500/40 scale-125' 
                                 : isCompleted
                                 ? 'bg-brand-500 border-brand-500 text-white'
                                 : 'bg-slate-100 dark:bg-slate-800 border-white dark:border-slate-900 text-slate-300 dark:text-slate-600'
                             }`}>
                                 {isCompleted ? <Check size={18} strokeWidth={4} /> : <step.icon size={18} strokeWidth={2.5} />}
                             </div>
                             
                             {/* Label */}
                             <div className={`flex flex-col items-center text-center transition-all duration-500 absolute top-14 w-32 ${isActive ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-70'}`}>
                                 <span className={`text-[10px] md:text-xs font-bold uppercase tracking-widest ${
                                     isActive ? 'text-brand-600 dark:text-brand-400' : 
                                     isCompleted ? 'text-slate-800 dark:text-slate-300' :
                                     'text-slate-400 dark:text-slate-600'
                                 }`}>
                                     {step.label}
                                 </span>
                                 {isActive && (
                                     <span className="text-[9px] font-medium text-slate-400 mt-0.5">Current Stage</span>
                                 )}
                             </div>
                         </div>
                     )
                 })}
            </div>
            {/* Spacer for labels */}
            <div className="h-12"></div>
        </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'Home':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
             {/* Hero Action Card */}
             <div 
               onClick={() => onAction('Report an Issue')}
               className="relative overflow-hidden rounded-[2rem] bg-[#007AFF] p-6 md:p-8 text-white shadow-xl shadow-blue-500/30 group cursor-pointer transition-all duration-300 hover:scale-[1.01] hover:shadow-2xl hover:shadow-blue-500/40"
             >
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/20 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-blue-600/40 rounded-full blur-3xl pointer-events-none"></div>

                <div className="relative z-10 flex flex-col md:flex-row items-start justify-between gap-6">
                   <div className="flex-1 pr-0 md:pr-8">
                     <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/20 text-[10px] font-bold uppercase tracking-widest shadow-sm mb-4">
                        <Zap size={10} fill="currentColor" /> Quick Action
                     </div>
                     
                     <h3 className="text-3xl sm:text-4xl font-black tracking-tight mb-2">Report an Issue</h3>
                     <p className="text-blue-100 text-sm font-medium leading-relaxed max-w-md opacity-90 mb-6">
                        Spot a problem? Snap a photo and let your LGU handle the rest instantly.
                     </p>

                     <button className="bg-white text-[#007AFF] px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-black/10 flex items-center gap-2 group-hover:scale-105 transition-transform pointer-events-none w-full md:w-auto justify-center">
                        Start Report <ArrowRight size={16} />
                     </button>
                   </div>
                   
                   <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/20 rounded-[1.5rem] flex items-center justify-center backdrop-blur-md border border-white/20 transform rotate-6 group-hover:rotate-12 group-hover:scale-110 transition-all duration-500 shadow-lg self-end md:self-auto">
                       <Camera size={32} className="text-white drop-shadow-md sm:w-10 sm:h-10" />
                   </div>
                </div>
             </div>

             {/* Need Help Card */}
             <div className="relative overflow-hidden rounded-[2rem] bg-red-500 p-6 md:p-8 text-white shadow-xl shadow-red-500/30 group cursor-pointer transition-all duration-300 hover:scale-[1.01] hover:shadow-2xl hover:shadow-red-500/40">
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/20 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-red-600/40 rounded-full blur-3xl pointer-events-none"></div>

                <div className="relative z-10 flex flex-col items-center text-center">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/20 mb-4 shadow-lg">
                        <MessageSquare size={32} className="text-white drop-shadow-md" />
                    </div>
                    
                    <h3 className="text-2xl font-black tracking-tight mb-2">Need Help?</h3>
                    <p className="text-red-100 text-sm font-medium leading-relaxed max-w-md opacity-90 mb-6">
                        Priority line to Safety Officers.
                    </p>

                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsChatOpen(true);
                        }}
                        className="bg-white text-red-500 px-8 py-3 rounded-xl font-bold text-sm shadow-lg shadow-black/10 flex items-center gap-2 group-hover:scale-105 transition-transform w-full md:w-auto justify-center"
                    >
                        <MessageCircle size={18} /> Chat Now
                    </button>
                </div>
             </div>

             <div className="px-1">
                <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">Status Overview</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                    { label: 'Pending Review', count: pendingCount, icon: Clock, color: 'text-orange-500', bg: 'bg-orange-500', status: 'Action Needed' },
                    { label: 'In Progress', count: inProgressCount, icon: Activity, color: 'text-blue-500', bg: 'bg-blue-500', status: 'On Track' },
                    { label: 'Resolved Cases', count: resolvedCount, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500', status: `+${resolvedThisWeek} This Week` }
                    ].map((stat, i) => (
                    <div key={i} className={`p-5 rounded-[2rem] border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg group ${darkMode ? 'bg-white/5 border-white/5' : 'bg-white/60 border-slate-100'}`}>
                        <div className="flex justify-between items-start mb-4">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${darkMode ? 'bg-white/10' : 'bg-slate-50'} shadow-sm ${stat.color} border ${darkMode ? 'border-white/5' : 'border-slate-100'}`}>
                                <stat.icon size={18} />
                            </div>
                            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-lg">{stat.status}</span>
                        </div>
                        <div className="text-3xl font-bold mb-1 tracking-tighter text-slate-900 dark:text-white">{stat.count}</div>
                        <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">{stat.label}</div>
                    </div>
                    ))}
                </div>
             </div>

             <div className="px-1">
                <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Recent Activity</h4>
                <div className="space-y-3">
                   {reports.length === 0 ? (
                      <div className="p-8 rounded-[2rem] border border-dashed border-slate-300 dark:border-slate-700 text-center text-slate-400">
                         <p className="text-sm font-medium">Your contributions will appear here.</p>
                      </div>
                   ) : (
                      reports.slice(0, 3).map((r, i) => (
                         <div key={i} onClick={() => { setSelectedReport(r); setActiveTab('My Reports'); }} className={`group flex flex-col md:flex-row items-start md:items-center justify-between p-4 rounded-[2rem] border transition-all duration-300 cursor-pointer ${darkMode ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-white/60 border-slate-100 hover:shadow-md'}`}>
                            <div className="flex items-center gap-4 w-full md:w-auto mb-2 md:mb-0">
                                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-sm shrink-0 ${
                                r.status === 'Resolved' ? 'bg-emerald-500' :
                                r.status === 'In Progress' ? 'bg-blue-500' :
                                'bg-orange-500'
                                }`}>
                                {r.status === 'Resolved' ? <CheckCircle2 size={18} /> : 
                                    r.status === 'In Progress' ? <Activity size={18} /> : 
                                    <AlertTriangle size={18} />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h5 className="font-bold text-sm text-slate-900 dark:text-white mb-0.5 truncate">{r.title}</h5>
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                                        Updated today • {r.category}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end pl-14 md:pl-0">
                                <span className={`inline-block text-[9px] font-bold uppercase px-2.5 py-1 rounded-lg tracking-wide ${
                                    r.status === 'Resolved' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' :
                                    r.status === 'In Progress' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' :
                                    'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400'
                                }`}>
                                    {r.status}
                                </span>
                                <div className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                                    <ChevronRight size={14} className="text-slate-400" />
                                </div>
                            </div>
                         </div>
                      ))
                   )}
                </div>
             </div>
          </div>
        );

      case 'My Reports':
        if (selectedReport) {
            return (
                <div className="animate-in fade-in slide-in-from-right-8 duration-300 h-full flex flex-col">
                    <div className="mb-4">
                        <button 
                            onClick={() => setSelectedReport(null)} 
                            className={`flex items-center gap-2 text-sm font-bold transition-colors ${darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                            <ArrowLeft size={18} /> Back to Reports
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-24 md:pb-10">
                        {/* Status Timeline Card */}
                        {renderTimeline(selectedReport.status, selectedReport.timestamp || Date.now())}

                        {/* Image Banner */}
                        <div className="w-full h-72 md:h-96 rounded-[2.5rem] overflow-hidden mb-8 bg-black/5 dark:bg-black/40 relative shadow-2xl group border border-slate-100 dark:border-slate-800">
                            {selectedReport.imageUrl ? (
                                <img src={selectedReport.imageUrl} className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105" alt="Report Evidence" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400 flex-col gap-2">
                                    <Camera size={48} className="opacity-50" />
                                    <span className="text-xs font-bold uppercase tracking-wider">No Image Provided</span>
                                </div>
                            )}
                            <div className="absolute top-6 left-6">
                                <span className="px-5 py-2.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-slate-900 dark:text-white text-[10px] font-black uppercase tracking-widest shadow-xl border border-white/20">
                                    {selectedReport.category}
                                </span>
                            </div>
                        </div>

                        {/* Details Header */}
                        <div className="mb-8 px-2">
                            <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white mb-6 leading-tight tracking-tight break-words">{selectedReport.title}</h1>
                            
                            <div className="flex flex-wrap gap-3 mb-8">
                                <div className={`flex items-center gap-2 px-5 py-2.5 rounded-full border ${darkMode ? 'bg-blue-900/20 border-blue-900/50 text-blue-300' : 'bg-blue-50 border-blue-100 text-blue-700'}`}>
                                    <MapPin size={16} className="fill-current shrink-0" />
                                    <span className="text-xs font-bold truncate max-w-[200px]">{selectedReport.location}</span>
                                </div>
                                <div className={`flex items-center gap-2 px-5 py-2.5 rounded-full border ${darkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
                                    <Clock size={16} className="shrink-0" />
                                    <span className="text-xs font-bold">{new Date(selectedReport.timestamp || 0).toLocaleString()}</span>
                                </div>
                                <div className={`flex items-center gap-2 px-5 py-2.5 rounded-full border ${
                                    selectedReport.urgency === 'Critical' ? 'bg-red-100 border-red-200 text-red-700 dark:bg-red-900/30 dark:border-red-900 dark:text-red-400' :
                                    selectedReport.urgency === 'High' ? 'bg-orange-100 border-orange-200 text-orange-700 dark:bg-orange-900/30 dark:border-orange-900 dark:text-orange-400' : 
                                    'bg-slate-100 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                                }`}>
                                    <AlertTriangle size={16} className="shrink-0" />
                                    <span className="text-xs font-bold">{selectedReport.urgency} Urgency</span>
                                </div>
                            </div>

                            {/* Chat CTA Button */}
                            <button 
                                onClick={() => handleOpenChat(selectedReport)}
                                className="w-full md:w-auto mb-8 px-8 py-4 bg-brand-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg hover:bg-brand-700 hover:scale-[1.02] transition-all"
                            >
                                <MessageCircle size={20} />
                                Chat with Support about this Report
                            </button>

                            {/* Description Card */}
                            <div className={`p-8 rounded-[2.5rem] ${darkMode ? 'bg-[#1C1C1E] border border-white/5' : 'bg-white shadow-lg shadow-slate-200/50 border border-slate-100'}`}>
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400">
                                        <FileText size={18} />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">Incident Details</h4>
                                        <p className="text-[10px] text-slate-500 dark:text-slate-400">Full description of the event</p>
                                    </div>
                                </div>
                                <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                                    {selectedReport.description}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        const filteredReports = filterStatus === 'All' 
          ? reports 
          : reports.filter(r => 
              filterStatus === 'Resolved' ? r.status === 'Resolved' : 
              filterStatus === 'Active' ? r.status !== 'Resolved' : true
            );

        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
              <div>
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white">My Reports</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Track the status of your submissions.</p>
              </div>
              <div className={`flex p-1 rounded-xl ${inputGlass} w-full md:w-auto`}>
                 {['All', 'Active', 'Resolved'].map(status => (
                    <button 
                      key={status}
                      onClick={() => setFilterStatus(status)}
                      className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${filterStatus === status ? 'bg-white dark:bg-slate-700 text-[#007AFF] shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
                    >
                      {status}
                    </button>
                 ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
               {filteredReports.map((r, i) => (
                  <div key={i} onClick={() => setSelectedReport(r)} className={`p-5 rounded-[2rem] border transition-all hover:scale-[1.005] cursor-pointer ${darkMode ? 'bg-white/5 border-white/5' : 'bg-white/60 border-slate-100 hover:shadow-md'}`}>
                     <div className="flex gap-4">
                        <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-slate-200 dark:bg-slate-700 shrink-0 overflow-hidden">
                           {r.imageUrl ? (
                             <img src={r.imageUrl} className="w-full h-full object-cover" />
                           ) : (
                             <div className="w-full h-full flex items-center justify-center text-slate-400"><Camera size={24}/></div>
                           )}
                        </div>
                        <div className="flex-1 min-w-0">
                           <div className="flex justify-between items-start mb-2">
                              <div className="min-w-0 pr-2">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">{r.category}</span>
                                <h3 className="font-bold text-base md:text-lg text-slate-900 dark:text-white leading-tight truncate">{r.title}</h3>
                              </div>
                              <div className={`shrink-0 px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                                  r.status === 'Resolved' ? 'bg-emerald-100 text-emerald-600' :
                                  r.status === 'In Progress' ? 'bg-blue-100 text-blue-600' :
                                  'bg-orange-100 text-orange-600'
                              }`}>
                                 {r.status}
                              </div>
                           </div>
                           <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">{r.description}</p>
                           <div className="flex items-center gap-4 text-xs text-slate-400 font-medium">
                              <span className="flex items-center gap-1 truncate"><MapPin size={12}/> {r.location}</span>
                              <span className="flex items-center gap-1 shrink-0"><Clock size={12}/> {new Date(r.timestamp || 0).toLocaleDateString()}</span>
                           </div>
                        </div>
                     </div>
                  </div>
               ))}
            </div>
          </div>
        );

      case 'Messages':
        if (activeChatReport) {
            return (
                <div className="h-full flex flex-col animate-in fade-in slide-in-from-right-4 duration-300">
                    {/* Chat Header */}
                    <div className={`flex items-center justify-between p-4 border-b ${darkMode ? 'border-white/10' : 'border-slate-100'}`}>
                        <div className="flex items-center gap-3">
                            <button onClick={() => setActiveChatReport(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                                <ArrowLeft size={20} />
                            </button>
                            <div>
                                <h3 className="font-bold text-slate-900 dark:text-white leading-tight">{activeChatReport.title}</h3>
                                <p className="text-xs text-slate-500">Ticket #{activeChatReport.ticketId || activeChatReport.id?.slice(-6).toUpperCase()}</p>
                            </div>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                            getComputedReportStatus(activeChatReport) === 'Closed' ? 'bg-slate-100 text-slate-600' :
                            getComputedReportStatus(activeChatReport) === 'Resolved' ? 'bg-emerald-100 text-emerald-600' :
                            getComputedReportStatus(activeChatReport) === 'Open' ? 'bg-blue-100 text-blue-600' :
                            'bg-orange-100 text-orange-600'
                        }`}>
                            {getComputedReportStatus(activeChatReport)}
                        </span>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                        {chatMessages.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                <MessageSquare size={48} className="mb-4 opacity-50" />
                                <p className="text-sm font-bold">Start a conversation</p>
                                <p className="text-xs">Connect directly with the assigned officer.</p>
                            </div>
                        ) : (
                            chatMessages.map((msg) => (
                                <div key={msg.id} className={`flex ${msg.isAutoReply ? 'justify-center my-4' : msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    {msg.isAutoReply ? (
                                        <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                            <Bot size={12} /> {msg.text}
                                        </div>
                                    ) : (
                                        <div className={`max-w-[80%] md:max-w-[60%] p-4 rounded-2xl shadow-sm ${
                                            msg.sender === 'user' 
                                            ? 'bg-brand-600 text-white rounded-tr-sm' 
                                            : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-tl-sm'
                                        }`}>
                                            <p className="text-sm leading-relaxed">{msg.text}</p>
                                            <div className={`text-[10px] mt-1 font-medium ${msg.sender === 'user' ? 'text-white/70' : 'text-slate-400'}`}>
                                                {msg.sender === 'user' ? 'You' : msg.senderName || 'Official'} • {msg.timestamp ? new Date(msg.timestamp.toMillis ? msg.timestamp.toMillis() : msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '...'}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    {/* Quick Actions */}
                    {getComputedReportStatus(activeChatReport) === 'Open' && (
                        <div className="px-4 pb-2 flex gap-2 overflow-x-auto custom-scrollbar">
                            {['Is there an update?', 'I have more photos.', 'Thank you!'].map(action => (
                                <button 
                                    key={action} 
                                    onClick={() => handleQuickAction(action)}
                                    className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${darkMode ? 'border-slate-700 text-slate-400 hover:bg-slate-800' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                                >
                                    {action}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input Area */}
                    <div className={`p-4 border-t ${darkMode ? 'border-white/10' : 'border-slate-100'} bg-white/50 dark:bg-slate-900/50 backdrop-blur-md`}>
                        {getComputedReportStatus(activeChatReport) === 'Resolved' || getComputedReportStatus(activeChatReport) === 'Closed' ? (
                            <div className="text-center text-sm font-medium text-slate-500 dark:text-slate-400 py-2">
                                This ticket has been resolved. Chat is closed.
                            </div>
                        ) : (
                            <div className="flex gap-2">
                                <button className={`p-3 rounded-2xl transition-colors ${darkMode ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-500 hover:text-brand-600'}`}>
                                    <PlusCircle size={20} />
                                </button>
                                <input 
                                    type="text" 
                                    value={chatInput}
                                    onChange={(e) => setChatInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                    placeholder="Type your message..."
                                    className={`flex-1 bg-transparent border-0 outline-none px-2 text-sm font-medium ${darkMode ? 'text-white placeholder:text-slate-600' : 'text-slate-900 placeholder:text-slate-400'}`}
                                />
                                <button 
                                    onClick={handleSendMessage}
                                    disabled={!chatInput.trim()}
                                    className={`p-3 rounded-2xl transition-all ${
                                        chatInput.trim() 
                                        ? 'bg-brand-600 text-white shadow-lg hover:scale-105' 
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                                    }`}
                                >
                                    <Send size={20} />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            );
        }

        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col">
             <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
              <div>
                <h2 className="text-3xl font-black text-slate-900 dark:text-white">Messages</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Select a report to start chatting.</p>
              </div>
              <div className={`flex p-1 rounded-xl ${inputGlass} w-full md:w-auto`}>
                 {['All', 'Open', 'Resolved', 'Closed'].map(status => (
                    <button 
                      key={status}
                      onClick={() => setChatFilter(status)}
                      className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${chatFilter === status ? 'bg-white dark:bg-slate-700 text-[#007AFF] shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}
                    >
                      {status}
                    </button>
                 ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
                <div className="space-y-3 h-full">
                    {visibleChatReports.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full py-20 text-slate-400">
                            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                                <MessageSquare size={32} className="opacity-50" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-1">No Active Conversations</h3>
                            <p className="text-sm font-medium max-w-xs text-center leading-relaxed">
                                Messages regarding your reports will appear here. Start a report to chat.
                            </p>
                        </div>
                    ) : (
                        visibleChatReports.map((report) => (
                            <div 
                                key={report.id} 
                                onClick={() => setActiveChatReport(report)}
                                className={`p-5 rounded-[1.5rem] border transition-all cursor-pointer hover:shadow-md group ${darkMode ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-white border-slate-100 hover:border-slate-200'}`}
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0 ${
                                        report.computedStatus === 'Closed' ? 'bg-slate-400' :
                                        report.computedStatus === 'Resolved' ? 'bg-emerald-500' :
                                        report.computedStatus === 'Open' ? 'bg-blue-500' :
                                        'bg-orange-500'
                                    }`}>
                                        {report.computedStatus === 'Closed' ? <Lock size={24} /> :
                                         report.computedStatus === 'Resolved' ? <CheckCircle2 size={24} /> :
                                         report.computedStatus === 'Open' ? <MessageSquare size={24} /> :
                                         <FileText size={24} />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-center mb-1">
                                            <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate">{report.title}</h4>
                                            <span className="text-[10px] font-bold text-slate-400">{new Date(report.timestamp || Date.now()).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate leading-relaxed">
                                            {report.id ? `Ticket #${report.ticketId || report.id.slice(-6).toUpperCase()}` : 'Report submitted'} • {report.computedStatus}
                                        </p>
                                    </div>
                                    <ChevronRight size={16} className="text-slate-400 group-hover:text-brand-600 transition-colors" />
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
          </div>
        );

      case 'Notifications':
        return (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col">
                <div className="mb-2">
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Notifications</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">Updates on your reports and account status.</p>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                            <BellRing size={48} className="mb-4 opacity-50" />
                            <p className="text-sm font-bold">No notifications yet</p>
                        </div>
                    ) : (
                        notifications.map((n, i) => (
                            <div 
                                key={i} 
                                onClick={() => handleNotificationClick(n)}
                                className={`p-5 rounded-[2rem] border transition-all cursor-pointer hover:scale-[1.01] ${darkMode ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-white/60 border-slate-100 hover:shadow-md'} ${!n.read ? 'bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/30' : ''}`}
                            >
                                <div className="flex gap-4">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border-2 ${
                                        n.iconType === 'alert' ? 'bg-red-50 border-red-100 text-red-500 dark:bg-red-900/20 dark:border-red-900' :
                                        n.iconType === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-500 dark:bg-emerald-900/20 dark:border-emerald-900' :
                                        'bg-blue-50 border-blue-100 text-blue-500 dark:bg-blue-900/20 dark:border-blue-900'
                                    }`}>
                                        {n.iconType === 'alert' ? <AlertTriangle size={24} /> : n.iconType === 'success' ? <CheckCircle2 size={24} /> : <Bell size={24} />}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start mb-1">
                                            <h4 className={`font-bold text-sm ${!n.read ? 'text-[#007AFF]' : 'text-slate-900 dark:text-white'}`}>
                                                {n.title}
                                                {!n.read && <span className="ml-2 inline-block w-2 h-2 rounded-full bg-red-500"></span>}
                                            </h4>
                                            <span className="text-[10px] font-bold text-slate-400">{new Date(n.timestamp).toLocaleDateString()}</span>
                                        </div>
                                        <p className={`text-xs leading-relaxed ${!n.read ? 'text-slate-700 dark:text-slate-200 font-medium' : 'text-slate-600 dark:text-slate-300'}`}>{n.desc}</p>
                                        
                                        {n.title.includes("Rejected") && (
                                            <button className="mt-3 text-[10px] font-black bg-red-500 text-white px-3 py-1.5 rounded-lg flex items-center gap-1 hover:bg-red-600 transition-colors">
                                                Resubmit Documents <ArrowUpRight size={10} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        );

      case 'Profile':
        return (
           <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className={`p-8 rounded-[3rem] text-center relative overflow-hidden ${glassPanel} border border-white/30`}>
                  <div className="relative z-10 flex flex-col items-center">
                     <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-[#007AFF] to-[#5856D6] mb-4">
                        <div className="w-full h-full rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-3xl font-bold text-slate-700 dark:text-white">
                           {userName.charAt(0)}
                        </div>
                     </div>
                     <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{userName}</h2>
                     <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-6">Barangay San Antonio • Resident since 2018</p>
                     
                     <div className="flex gap-4">
                        <div className="px-6 py-3 rounded-2xl bg-white/50 dark:bg-black/20 backdrop-blur-md">
                           <div className="text-2xl font-bold text-[#007AFF]">{impactScore}</div>
                           <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Impact Score</div>
                        </div>
                        <div className="px-6 py-3 rounded-2xl bg-white/50 dark:bg-black/20 backdrop-blur-md">
                           <div className="text-2xl font-bold text-emerald-500">{reports.length}</div>
                           <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Contributions</div>
                        </div>
                     </div>
                  </div>
                  <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-[#007AFF]/10 to-transparent"></div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className={`p-6 rounded-[2rem] border ${glassPanel}`}>
                     <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-4">Account Settings</h3>
                     
                     <div className={`mb-4 p-4 rounded-2xl border ${userVerificationStatus === 'rejected' ? 'bg-red-50 border-red-100 dark:bg-red-900/10 dark:border-red-900' : 'bg-slate-50 border-slate-100 dark:bg-white/5 dark:border-white/5'}`}>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Identity Status</span>
                            {renderVerificationBadge()}
                        </div>
                        {userVerificationStatus === 'rejected' && (
                            <div>
                                <p className="text-xs text-red-600 dark:text-red-400 mb-3">Your ID submission was rejected. Please upload clearer documents.</p>
                                <button 
                                    onClick={() => onAction('Resubmit Verification')}
                                    className="w-full py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-colors"
                                >
                                    Resubmit Verification
                                </button>
                            </div>
                        )}
                     </div>

                     <div className="space-y-2">
                        {['Edit Profile', 'Notification Preferences', 'Privacy & Security'].map(item => (
                           <button key={item} className="w-full flex justify-between items-center p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-white/5 transition-colors text-slate-600 dark:text-slate-300 font-medium text-sm">
                              {item} <ChevronRight size={16} />
                           </button>
                        ))}
                     </div>
                  </div>
                   <div className={`p-6 rounded-[2rem] border ${glassPanel}`}>
                     <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-4">Security</h3>
                     <div className="space-y-2">
                        <button 
                           onClick={() => onAction('Update Security PIN')}
                           className="w-full flex justify-between items-center p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-white/5 transition-colors text-slate-600 dark:text-slate-300 font-medium text-sm"
                        >
                           <div className="flex items-center gap-3">
                              <KeyRound size={18} className="text-slate-400" />
                              Update Security PIN
                           </div>
                           <ChevronRight size={16} />
                        </button>
                        <button className="w-full flex justify-between items-center p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-white/5 transition-colors text-slate-600 dark:text-slate-300 font-medium text-sm">
                           <div className="flex items-center gap-3">
                              <Lock size={18} className="text-slate-400" />
                              Change Password
                           </div>
                           <ChevronRight size={16} />
                        </button>
                     </div>
                  </div>
               </div>
           </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`relative h-screen w-full flex flex-col md:flex-row overflow-hidden font-sans transition-colors duration-700 selection:bg-[#007AFF] selection:text-white ${darkMode ? 'bg-[#050505] text-white' : 'bg-slate-50 text-[#1D1D1F]'}`}>
      
      <div className="fixed inset-0 z-0 pointer-events-none">
          <div className={`absolute top-[-10%] left-[-10%] w-[900px] h-[900px] rounded-full blur-[80px] animate-blob mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 ${darkMode ? 'bg-blue-600/20' : 'bg-blue-400/40'}`} />
          <div className={`absolute top-[5%] right-[-10%] w-[800px] h-[800px] rounded-full blur-[80px] animate-blob animation-delay-2000 mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 ${darkMode ? 'bg-purple-600/20' : 'bg-fuchsia-300/40'}`} />
          <div className={`absolute bottom-[-10%] left-[10%] w-[700px] h-[700px] rounded-full blur-[80px] animate-blob animation-delay-4000 mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 ${darkMode ? 'bg-indigo-600/20' : 'bg-violet-300/40'}`} />
          <div className={`absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full blur-[80px] animate-blob animation-delay-2000 mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 ${darkMode ? 'bg-teal-600/10' : 'bg-cyan-300/30'}`} />
      </div>

      {/* Mobile Header */}
      <div className="md:hidden flex justify-between items-center p-4 z-20 relative">
         <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-[#007AFF] to-[#0055D4] rounded-lg flex items-center justify-center text-white shadow-lg">
               <ShieldCheck size={16} fill="currentColor" />
            </div>
            <span className="text-lg font-bold text-slate-900 dark:text-white">eGOB</span>
         </div>
         <button onClick={() => setIsMobileNavOpen(true)} className="p-2 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
            <Menu size={20} className="text-slate-700 dark:text-white" />
         </button>
      </div>

      {/* Navigation (Sidebar / Mobile Drawer) */}
      <nav className={`
          fixed inset-y-0 left-0 z-50 w-64 p-6 bg-white dark:bg-slate-900 shadow-2xl transition-transform duration-300 transform 
          ${isMobileNavOpen ? 'translate-x-0' : '-translate-x-full'} 
          md:relative md:translate-x-0 md:flex md:w-24 lg:w-[280px] md:bg-transparent md:shadow-none md:flex-col md:h-full md:flex-shrink-0
      `}>
        {/* Mobile Close Button */}
        <button onClick={() => setIsMobileNavOpen(false)} className="md:hidden absolute top-4 right-4 p-2">
            <X size={24} className="text-slate-500" />
        </button>

        <div className={`flex-1 flex flex-col backdrop-blur-3xl border rounded-[2.5rem] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.05)] p-6 relative overflow-hidden group transition-all duration-300 ${glassPanel} h-full`}>
           
           <div className={`absolute inset-0 bg-gradient-to-b ${darkMode ? 'from-white/5' : 'from-white/30'} to-transparent pointer-events-none opacity-50`}></div>
           
           <div className="hidden md:flex items-center gap-4 mb-10 px-2 relative z-10">
              <div className="w-12 h-12 bg-gradient-to-br from-[#007AFF] to-[#0055D4] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30 ring-4 ring-white/20 dark:ring-black/10">
                 <ShieldCheck size={24} fill="currentColor" />
              </div>
              <span className="hidden lg:block text-2xl font-bold tracking-tight text-slate-900 dark:text-white">eGOB</span>
           </div>

           {/* Mobile Header inside Nav */}
           <div className="md:hidden mb-8 mt-2 px-2">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">Menu</h2>
           </div>

           <div className="flex-1 space-y-2 relative z-10">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => { setActiveTab(item.label); setSelectedReport(null); setIsMobileNavOpen(false); }}
                  className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all duration-300 group ${
                    activeTab === item.label 
                    ? `bg-white/60 dark:bg-white/10 text-[#007AFF] dark:text-white shadow-sm font-bold scale-[1.02] border border-white/50 dark:border-white/5` 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-white/20 dark:hover:bg-white/5 font-medium'
                  }`}
                >
                  <item.icon size={22} className={`shrink-0 transition-transform duration-300 ${activeTab === item.label ? 'scale-110 drop-shadow-md' : 'group-hover:scale-110'}`} />
                  <span className="block md:hidden lg:block text-sm tracking-wide">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                      <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">{item.badge}</span>
                  )}
                </button>
              ))}
           </div>

           <div className="mt-auto pt-6 border-t border-slate-200/20 dark:border-white/10 relative z-10 space-y-4">
              <div className="flex items-center gap-3 px-1">
                 <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#007AFF] to-[#5856D6] p-[2px] shadow-sm">
                    <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 flex items-center justify-center text-sm font-bold text-slate-900 dark:text-white">
                       {userName.charAt(0).toUpperCase()}
                    </div>
                 </div>
                 <div className="min-w-0">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-tight truncate max-w-[140px]">{userName}</h4>
                    {renderVerificationBadge()}
                 </div>
              </div>

              <div className="flex gap-2">
                  <button onClick={() => setDarkMode(!darkMode)} className={`flex-1 flex items-center justify-center p-3 rounded-2xl transition-colors ${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-white/40 hover:bg-white/60'} text-slate-600 dark:text-slate-400`}>
                     {darkMode ? <Sun size={18}/> : <Moon size={18}/>}
                  </button>
                  <button onClick={onLogout} className={`flex-1 flex items-center justify-center p-3 rounded-2xl transition-colors ${darkMode ? 'bg-rose-900/10 hover:bg-rose-900/30' : 'bg-rose-50/50 hover:bg-rose-100/50'} text-rose-500`}>
                     <LogOut size={18}/>
                  </button>
              </div>
           </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className={`flex-1 flex overflow-hidden rounded-[2.5rem] border backdrop-blur-3xl relative z-10 my-0 md:my-6 mr-0 md:mr-6 shadow-2xl transition-all duration-500 ${unifiedPanelClasses}`}>
          
          <main className="flex-1 h-full overflow-hidden flex flex-col relative min-w-0">
             <div className="h-full w-full overflow-y-auto custom-scrollbar p-4 md:p-8 lg:p-10 scroll-smooth">
                <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                    <div>
                      {activeTab === 'Home' && (
                        <>
                          <h1 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white mb-2 drop-shadow-sm">Hello, {firstName}</h1>
                          <p className="text-lg text-slate-600 dark:text-slate-400 font-medium">Welcome back to your community hub.</p>
                        </>
                      )}
                    </div>
                    <div className="md:hidden">
                        <button className={`p-3 rounded-full ${inputGlass}`}><Search size={20}/></button>
                    </div>
                </header>

                {renderContent()}
             </div>
          </main>

          <div className="w-[1px] bg-slate-200/50 dark:bg-white/10 my-8 hidden xl:block"></div>

          {/* Right Sidebar - Hidden on mobile/tablet */}
          <aside className="hidden xl:flex w-[380px] flex-col h-full flex-shrink-0 bg-slate-50/30 dark:bg-black/10 backdrop-blur-sm overflow-hidden">
             <div className="flex-1 w-full h-full flex flex-col p-8 space-y-6 overflow-hidden">
                {/* ... existing right sidebar content ... */}
                <div className="flex flex-col flex-1 min-h-0 pt-2">
                   <div className="flex justify-between items-center flex-shrink-0 mb-4 px-1">
                      <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                         Notifications
                      </h3>
                      <button onClick={() => setActiveTab('Notifications')} className="text-xs font-bold text-[#007AFF] hover:underline">View All</button>
                   </div>
                   
                   <div className="relative pl-2 flex-1 overflow-y-auto custom-scrollbar pr-2"> 
                      <div className="absolute left-[24px] top-2 bottom-0 w-[2px] bg-slate-300 dark:bg-white/20"></div>

                      <div className="space-y-5 relative">
                          {notifications.length === 0 ? (
                             <div className="py-8 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">All caught up</div>
                          ) : (
                             notifications.slice(0, 5).map((n, i) => (
                                <div key={i} className="flex gap-4 relative cursor-pointer group" onClick={() => handleNotificationClick(n)}>
                                   <div className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-[3px] border-slate-50 dark:border-black/20 ${
                                      n.iconType === 'success' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500 dark:text-white' : 
                                      n.iconType === 'alert' ? 'bg-red-100 text-red-600 dark:bg-red-500 dark:text-white' : 
                                      n.iconType === 'info' ? 'bg-blue-100 text-blue-600 dark:bg-blue-500 dark:text-white' :
                                      'bg-orange-100 text-orange-600 dark:bg-orange-500 dark:text-white'
                                   }`}>
                                      {n.iconType === 'success' ? <CheckCircle2 size={20} /> : 
                                       n.iconType === 'alert' ? <AlertTriangle size={20} /> : <MessageSquare size={20} />}
                                   </div>
                                   
                                   <div className={`flex-1 p-4 rounded-[1.5rem] border transition-all group-hover:scale-[1.02] ${glassCard}`}>
                                      <div className="flex justify-between items-start mb-1">
                                         <h5 className="text-xs font-bold text-slate-900 dark:text-white">{n.title}</h5>
                                         <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">Now</span>
                                      </div>
                                      <p className="text-[11px] text-slate-500 dark:text-slate-300 leading-relaxed line-clamp-2 font-medium">
                                         {n.desc}
                                      </p>
                                   </div>
                                </div>
                             ))
                          )}
                      </div>
                   </div>
                </div>

                <div className={`rounded-[2rem] p-5 border relative overflow-hidden group cursor-pointer transition-all hover:shadow-lg flex-shrink-0 bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-indigo-500/20`}>
                    <div className="absolute top-0 right-0 p-4 opacity-10 transform translate-x-2 -translate-y-2 pointer-events-none">
                        <Megaphone size={100} />
                    </div>
                    <div className="flex justify-between items-start relative z-10 mb-3">
                       <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white bg-white/20 backdrop-blur-sm border border-white/20 shadow-sm`}>
                          <Megaphone size={20} />
                       </div>
                       <span className="text-[9px] font-bold text-white bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm border border-white/20">Announcement</span>
                    </div>

                    <div className="relative z-10">
                       <h3 className="text-base font-bold text-white leading-tight mb-1">
                          Community Cleanup
                       </h3>
                       <p className="text-xs text-indigo-100 font-medium leading-relaxed">
                          Join us this Saturday at the Plaza.
                       </p>
                    </div>
                 </div>

                 <div className="relative rounded-[2rem] overflow-hidden p-6 text-white shadow-xl group cursor-pointer transform hover:scale-[1.02] transition-transform flex-shrink-0">
                    <div className="absolute inset-0 bg-gradient-to-br from-rose-500 to-red-600 z-0"></div>
                    <div className="relative z-10 text-center">
                       <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3 backdrop-blur-sm border border-white/30 shadow-inner">
                          <MessageCircle size={24} className="drop-shadow-sm" fill="currentColor" />
                       </div>
                       <h3 className="font-bold text-lg mb-1">Need Help?</h3>
                       <p className="text-white/80 text-xs mb-4 font-medium leading-relaxed">
                          Priority line to Safety Officers.
                       </p>
                       <button 
                          onClick={() => setIsChatOpen(true)}
                          className="w-full bg-white text-rose-600 py-3 rounded-xl font-bold text-xs shadow-lg hover:bg-rose-50 transition-colors flex items-center justify-center gap-2"
                       >
                          <MessageCircle size={14} /> Chat Now
                       </button>
                    </div>
                 </div>

             </div>
          </aside>

      </div>

      {/* Mobile Overlay for Nav */}
      {isMobileNavOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setIsMobileNavOpen(false)}></div>
      )}

      <AIChatWidget 
        isOpen={isChatOpen}
        onToggle={() => setIsChatOpen(!isChatOpen)}
        reports={reports}
        onOpenReportChat={handleOpenChat}
      />

    </div>
  );
};

export default CitizenDashboard;
