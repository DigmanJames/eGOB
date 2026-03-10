
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  LayoutGrid, 
  UserCheck, 
  ClipboardList, 
  MessageSquare, 
  BarChart3, 
  Bell, 
  Search, 
  LogOut, 
  Sun, 
  Moon, 
  ChevronRight, 
  Mail,
  ShieldCheck,
  Activity,
  CheckCircle2,
  Info,
  Filter,
  CheckCircle,
  Play,
  ArrowUpRight,
  Trash2,
  Check,
  ArrowRight,
  CalendarDays,
  ShieldAlert,
  Leaf,
  Stethoscope,
  Scaling,
  Construction,
  Users,
  AlertCircle,
  FileText,
  SendHorizontal,
  Calendar,
  Hash,
  MapPin,
  Building2,
  Eye,
  ChevronDown,
  ExternalLink,
  Clock,
  Copy,
  TrendingUp,
  Award,
  Zap,
  AlertTriangle,
  X,
  Split,
  Link,
  Ban,
  BellRing,
  Smartphone,
  CreditCard,
  ScanFace,
  Menu,
  MoreVertical,
  ArrowLeft,
  Send,
  Bot,
  Lock,
  RefreshCw
} from 'lucide-react';
import { 
  ReportData, 
  updateReportStatus, 
  assignDepartment, 
  confirmDuplicateReport, 
  markReportAsUnique,
  UserData,
  subscribeToPendingUsers,
  verifyUser,
  rejectUser,
  markNotificationAsRead
} from '../services/reportService';

interface OfficialDashboardProps {
  onAction: (action: string) => void;
  userName: string;
  officialRole: string;
  reports: ReportData[];
  notifications: any[];
  onLogout: () => void;
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
}

const DEPARTMENTS = [
  "Barangay Tanod",
  "BDRRMC",
  "Clean and Green Committee",
  "Committee on Infrastructure",
  "Health Committee",
  "VAWCC"
].sort((a, b) => a.localeCompare(b));

const REJECTION_REASONS = [
  { id: 'mismatch', title: 'ID Type Mismatch', reason: 'The document uploaded does not match the ID type selected in the form.', guidance: 'Please ensure you select the correct ID type from the dropdown menu that matches the document you are uploading.' },
  { id: 'blurry', title: 'Blurry / Low Quality', reason: 'The details on the document are blurry or illegible.', guidance: 'Please retake the photo in a well-lit area. Ensure the camera focuses on the text so that your name and details are clearly readable.' },
  { id: 'invalid', title: 'Invalid Image', reason: 'The uploaded image does not appear to be a valid identification document.', guidance: 'Please upload a valid government-issued ID. Ensure the image is not a personal photo, object, or unrelated document.' },
  { id: 'cropped', title: 'Cropped / Incomplete', reason: 'Parts of the ID card are cut off or missing from the image.', guidance: 'Please take a new photo that captures the entire ID card. Ensure all four corners of the document are visible within the frame.' },
  { id: 'info_mismatch', title: 'Information Mismatch', reason: 'The name or details on the ID do not match the profile information provided.', guidance: 'Please ensure the name on your profile matches the name on your ID exactly. You may need to update your profile settings or upload an ID that matches your registered account.' },
  { id: 'expired', title: 'Expired ID', reason: 'The document submitted has passed its expiration date.', guidance: 'Please upload a valid, unexpired government-issued ID. We cannot accept documents that are no longer active.' },
  { id: 'unsupported', title: 'Unsupported ID Type', reason: 'The document type uploaded is not currently accepted for verification.', guidance: 'Please upload one of our supported ID types: National ID, Passport, Driver\'s License, UMID, Voter\'s ID, or PhilHealth ID.' },
  { id: 'photocopy', title: 'Photocopy / Screenshot', reason: 'The image appears to be a digital scan, photocopy, or screenshot.', guidance: 'Please take a direct photo of your original physical ID card using your camera. We cannot accept scans, photocopies, or screen captures.' },
  { id: 'glare', title: 'Glare or Reflection', reason: 'A glare or light reflection is obscuring important details on the ID.', guidance: 'Please retake the photo and adjust the angle or lighting to avoid reflections on the card surface. Ensure your photo and text are visible.' },
  { id: 'multiple', title: 'Multiple IDs', reason: 'We detected multiple documents or objects in the frame.', guidance: 'Please ensure only one ID card is visible in the photo. Place the ID on a plain background and frame it tightly.' },
  { id: 'unverifiable', title: 'Unverifiable (Catch-all)', reason: 'We were unable to verify the authenticity of the document provided.', guidance: 'Please ensure you ID is clean and undamaged. Try taking a clearer photo on a plain background, or try submitting a different government-issued ID.' },
];

const HelpdeskDashboard: React.FC<OfficialDashboardProps> = ({ 
  userName, officialRole, reports = [], notifications = [], onLogout, darkMode, setDarkMode 
}) => {
  const [activeTab, setActiveTab] = useState('Overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [reportsStatusFilter, setReportsStatusFilter] = useState('All');
  const [dispatchMenuData, setDispatchMenuData] = useState<{ id: string, x: number, y: number } | null>(null);
  const [reviewDuplicateData, setReviewDuplicateData] = useState<{ child: ReportData, parent: ReportData } | null>(null);
  const [pendingUsers, setPendingUsers] = useState<UserData[]>([]);
  
  // Mobile Nav States
  const [showLeftSidebar, setShowLeftSidebar] = useState(false);
  const [showRightSidebar, setShowRightSidebar] = useState(false);
  
  // Rejection Modal State
  const [selectedVerificationUser, setSelectedVerificationUser] = useState<UserData | null>(null);
  const [rejectModalData, setRejectModalData] = useState<{ uid: string, name: string } | null>(null);
  const [selectedReasonId, setSelectedReasonId] = useState<string>(REJECTION_REASONS[0].id);

  // Chat State
  const [activeChatReport, setActiveChatReport] = useState<ReportData | null>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatFilter, setChatFilter] = useState('All');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  
  const selectedDate = new Date().getDate();

  useEffect(() => {
    // Subscribe to pending users only if user has access (Helpdesk usually)
    const unsubscribe = subscribeToPendingUsers(setPendingUsers);
    return () => unsubscribe();
  }, []);

  // --- Chat Subscription Effect ---
  useEffect(() => {
    let unsubscribe = () => {};
    if (activeChatReport && activeChatReport.id) {
        import('../services/reportService').then(({ subscribeToReportMessages }) => {
            unsubscribe = subscribeToReportMessages(activeChatReport.id!, (msgs) => {
                setChatMessages(msgs);
            });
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

  const handleSendMessage = async () => {
      if (!chatInput.trim() || !activeChatReport?.id) return;
      
      const text = chatInput;
      setChatInput(''); // Clear input optimistically

      const { sendReportMessage } = await import('../services/reportService');
      await sendReportMessage(activeChatReport.id, text, 'official', userName);
  };

  const unreadNotifCount = useMemo(() => {
    return notifications?.filter(n => !n.read).length || 0;
  }, [notifications]);

  const operationalStats = useMemo(() => {
    const safeReports = reports || [];
    const total = safeReports.length;
    const dispatched = safeReports.filter(r => r.status === 'In Progress').length;
    const manualReviewCount = safeReports.filter(r => r.isPotentialDuplicate).length;
    const pendingAssessmentCount = safeReports.filter(r => r.status === 'Submitted' || r.status === 'Reviewing').length;
    
    return {
      total,
      dispatched,
      manualReviewCount,
      pending: pendingAssessmentCount
    };
  }, [reports]);

  const summaryStats = useMemo(() => {
    return {
      pending: operationalStats.pending,
      inProgress: operationalStats.dispatched,
      satisfaction: "92%",
      slaCompliance: "96%"
    };
  }, [operationalStats]);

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

  const navItems = [
    { id: 'Overview', label: 'Summary', icon: LayoutGrid },
    { id: 'Reports', label: 'Incidents', icon: ClipboardList, badge: operationalStats.pending },
    { id: 'Verification Queue', label: 'Residents', icon: UserCheck, badge: pendingUsers.length },
    { id: 'Messages', label: 'Messages', icon: MessageSquare },
    { id: 'Notifications', label: 'Alerts', icon: Bell, badge: unreadNotifCount },
    { id: 'Analytics', label: 'Insights', icon: BarChart3 },
  ];

  const filteredReports = useMemo(() => {
    const safeReports = reports || [];
    let result = safeReports;

    if (reportsStatusFilter !== 'All') {
      result = result.filter(r => {
        if (reportsStatusFilter === 'Submitted') return r.status === 'Submitted' || r.isPotentialDuplicate;
        if (reportsStatusFilter === 'Reviewing') return r.status === 'Reviewing';
        if (reportsStatusFilter === 'Dispatched') return r.status === 'In Progress';
        if (reportsStatusFilter === 'Duplicates') return r.status === 'Duplicate';
        return true;
      });
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(r => (
        r.title?.toLowerCase().includes(q) || 
        r.category?.toLowerCase().includes(q) ||
        r.userName?.toLowerCase().includes(q) ||
        r.location?.toLowerCase().includes(q) ||
        r.id?.toLowerCase().includes(q)
      ));
    }

    return result;
  }, [reports, searchQuery, reportsStatusFilter]);

  const handleUpdateStatus = async (reportId: string, newStatus: ReportData['status']) => {
    try {
      await updateReportStatus(reportId, newStatus);
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleDispatch = async (reportId: string, dept: string) => {
    try {
      await assignDepartment(reportId, dept);
      setDispatchMenuData(null);
    } catch (error) {
      console.error("Error dispatching report:", error);
    }
  };

  const openDispatchMenu = (e: React.MouseEvent, reportId: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    // Adjust position logic for mobile/desktop
    const isMobile = window.innerWidth < 768;
    setDispatchMenuData({
      id: reportId,
      x: isMobile ? 20 : rect.right - 250,
      y: isMobile ? rect.bottom + 10 : rect.top - 240
    });
  };

  const handleReviewDuplicate = (report: ReportData) => {
    if (report.relatedReportId) {
      const parent = reports.find(r => r.id === report.relatedReportId);
      if (parent) {
        setReviewDuplicateData({ child: report, parent });
      } else {
        alert("Parent report not found in current view.");
      }
    }
  };

  const confirmDuplicate = async () => {
    if (!reviewDuplicateData) return;
    try {
      await confirmDuplicateReport(
        reviewDuplicateData.child.id!, 
        reviewDuplicateData.parent.id!, 
        reviewDuplicateData.child.userId
      );
      setReviewDuplicateData(null);
    } catch (e) {
      console.error("Failed to confirm duplicate", e);
    }
  };

  const rejectDuplicate = async () => {
    if (!reviewDuplicateData) return;
    try {
      await markReportAsUnique(reviewDuplicateData.child.id!);
      setReviewDuplicateData(null);
    } catch (e) {
      console.error("Failed to reject duplicate", e);
    }
  };

  // User Verification Actions
  const handleApproveUser = async (uid: string) => {
      try {
          await verifyUser(uid);
          setSelectedVerificationUser(null); // Close modal on success
      } catch (e) {
          console.error("Verification failed", e);
          alert("Failed to verify user.");
      }
  };

  const handleRejectClick = (uid: string, name: string) => {
      // Open Rejection Reason Modal
      setRejectModalData({ uid, name });
      setSelectedReasonId(REJECTION_REASONS[0].id);
  };

  const confirmRejection = async () => {
      if (!rejectModalData) return;
      
      const reason = REJECTION_REASONS.find(r => r.id === selectedReasonId);
      if (!reason) return;

      try {
          await rejectUser(rejectModalData.uid, reason.title, reason.reason, reason.guidance);
          setRejectModalData(null);
          setSelectedVerificationUser(null); // Close detail modal as well
      } catch (e) {
          console.error("Rejection failed", e);
          alert("Error rejecting user.");
      }
  };

  const handleNotificationClick = async (n: any) => {
      if (!n.read) {
          await markNotificationAsRead(n.id);
      }
  };

  const selectedReasonData = REJECTION_REASONS.find(r => r.id === selectedReasonId);

  return (
    <div className={`h-screen w-full flex flex-col md:flex-row p-0 md:p-4 gap-4 overflow-hidden transition-all duration-700 font-sans ${darkMode ? 'bg-[#000000] text-white' : 'bg-[#F5F5F7] text-[#1D1D1F]'}`}>
      
      {/* 1. Mobile Header */}
      <div className="md:hidden flex justify-between items-center p-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-30">
         <button onClick={() => setShowLeftSidebar(true)} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
            <Menu size={20} />
         </button>
         <span className="font-bold text-lg">Helpdesk</span>
         <button onClick={() => setShowRightSidebar(true)} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 relative">
            <Bell size={20} />
            {unreadNotifCount > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>}
         </button>
      </div>

      {/* 1. Sidebar (Desktop & Mobile Drawer) */}
      <aside className={`
          fixed inset-y-0 left-0 z-50 w-64 p-6 bg-white dark:bg-slate-900 shadow-2xl transition-transform duration-300 transform 
          ${showLeftSidebar ? 'translate-x-0' : '-translate-x-full'}
          md:relative md:translate-x-0 md:flex md:w-64 lg:w-64 md:flex-col md:p-6 md:rounded-[2.5rem] md:border md:border-white/20 md:dark:border-white/5 md:shadow-2xl md:backdrop-blur-[50px] md:z-10 
          ${darkMode ? 'md:bg-white/5' : 'md:bg-white/70'}
      `}>
        {/* Mobile Close */}
        <button onClick={() => setShowLeftSidebar(false)} className="md:hidden absolute top-4 right-4 p-2 text-slate-500">
            <X size={24} />
        </button>

        <div className="flex items-center gap-3 mb-12 px-2 mt-2 md:mt-0">
          <div className="w-10 h-10 rounded-xl bg-[#007AFF] flex items-center justify-center text-white shadow-lg">
             <ShieldCheck size={22} />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">eGOB</span>
        </div>

        <nav className="flex-1 space-y-1.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setShowLeftSidebar(false); }}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-200 group relative ${
                activeTab === item.id 
                ? 'bg-[#007AFF] text-white shadow-lg shadow-blue-500/20' 
                : 'text-slate-500 hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <span className="shrink-0"><item.icon size={18} /></span>
              <span className="text-sm font-semibold tracking-tight">{item.label}</span>
              
              {item.badge !== undefined && item.badge > 0 && (
                <span className={`ml-auto min-w-[20px] h-5 px-1.5 flex items-center justify-center rounded-full text-[10px] font-black ${activeTab === item.id ? 'bg-white text-[#007AFF]' : 'bg-[#FF3B30] text-white animate-pulse shadow-[0_0_12px_rgba(255,59,48,0.4)]'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-4 pt-6 border-t border-black/5 dark:border-white/10">
          <button onClick={() => setDarkMode(!darkMode)} className="w-full flex items-center gap-4 px-4 py-2 text-slate-400 hover:text-[#007AFF] transition-colors">
            {darkMode ? <Sun size={18}/> : <Moon size={18}/>} 
            <span className="text-xs font-bold uppercase tracking-wider">Appearance</span>
          </button>
          <button onClick={onLogout} className="w-full flex items-center gap-4 px-4 py-2 text-rose-500 hover:opacity-80 transition-all">
            <LogOut size={18}/> 
            <span className="text-xs font-bold uppercase tracking-wider">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* 2. Main Stage */}
      <main className="flex-1 flex flex-col gap-4 overflow-hidden relative">
        <header className={`px-4 md:px-8 py-4 hidden md:flex justify-between items-center rounded-[2.5rem] shadow-xl border border-white/20 dark:border-white/5 backdrop-blur-[50px] z-10 ${darkMode ? 'bg-white/5' : 'bg-white/70'}`}>
          <div className="relative w-full max-w-xl group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search reports, residents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-12 pr-12 py-3.5 rounded-2xl text-sm font-medium outline-none transition-all ${darkMode ? 'bg-black/40 text-white border-white/10 border focus:border-[#007AFF]' : 'bg-[#F2F2F7] text-[#1D1D1F] focus:bg-white focus:ring-4 focus:ring-blue-500/10'}`}
            />
          </div>

          <div className="flex items-center gap-4">
            <button onClick={() => setActiveTab('Messages')} className={`p-3 rounded-2xl transition-all hover:bg-black/5 dark:hover:bg-white/5 text-slate-500 relative ${activeTab === 'Messages' ? 'bg-[#007AFF]/10 text-[#007AFF]' : ''}`}>
              <Mail size={20} />
            </button>
            <div className="w-10 h-10 rounded-2xl bg-[#007AFF] flex items-center justify-center text-white text-sm font-bold shadow-lg">{userName.charAt(0)}</div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto flex flex-col gap-6 pb-4 px-2 md:px-1 custom-scrollbar" ref={scrollRef}>
          {activeTab === 'Overview' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
               {/* Summary Section Header */}
               <div className="mb-6 px-4 pt-4">
                  <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white mb-1">Command Summary</h2>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Performance & compliance dashboard</p>
               </div>

               {/* Metrics Grid */}
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-2 mb-8">
                  {/* Pending Reports */}
                  <div className={`p-6 rounded-[2.5rem] border border-white/20 dark:border-white/5 shadow-xl backdrop-blur-[50px] flex flex-col justify-between h-44 ${darkMode ? 'bg-white/5' : 'bg-white/70'}`}>
                    <div className="flex justify-between items-start">
                       <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-orange-500 shadow-sm border border-orange-100/50">
                          <AlertCircle size={24} />
                       </div>
                       <span className="text-[9px] font-black bg-orange-100 text-orange-600 px-2.5 py-1 rounded-full uppercase tracking-tighter">Review</span>
                    </div>
                    <div>
                       <h3 className="text-4xl font-black text-slate-900 dark:text-white leading-none">{summaryStats.pending}</h3>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Pending Reports</p>
                    </div>
                  </div>

                  {/* In Progress */}
                  <div className={`p-6 rounded-[2.5rem] border border-white/20 dark:border-white/5 shadow-xl backdrop-blur-[50px] flex flex-col justify-between h-44 ${darkMode ? 'bg-white/5' : 'bg-white/70'}`}>
                    <div className="flex justify-between items-start">
                       <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-[#007AFF] shadow-sm border border-blue-100/50">
                          <Activity size={24} />
                       </div>
                       <span className="text-[9px] font-black bg-blue-100 text-blue-600 px-2.5 py-1 rounded-full uppercase tracking-tighter">Active</span>
                    </div>
                    <div>
                       <h3 className="text-4xl font-black text-slate-900 dark:text-white leading-none">{summaryStats.inProgress}</h3>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">In Progress</p>
                    </div>
                  </div>

                  {/* Pending Verifications */}
                  <div className={`p-6 rounded-[2.5rem] border border-white/20 dark:border-white/5 shadow-xl backdrop-blur-[50px] flex flex-col justify-between h-44 ${darkMode ? 'bg-white/5' : 'bg-white/70'}`}>
                    <div className="flex justify-between items-start">
                       <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-500 shadow-sm border border-emerald-100/50">
                          <UserCheck size={24} />
                       </div>
                       <span className="text-[9px] font-black bg-emerald-100 text-emerald-600 px-2.5 py-1 rounded-full uppercase tracking-tighter">Identity</span>
                    </div>
                    <div>
                       <h3 className="text-4xl font-black text-slate-900 dark:text-white leading-none">{pendingUsers.length}</h3>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Pending Residents</p>
                    </div>
                  </div>

                  {/* SLA Performance */}
                  <div className={`p-6 rounded-[2.5rem] border border-white/20 dark:border-white/5 shadow-xl backdrop-blur-[50px] flex flex-col justify-between h-44 ${darkMode ? 'bg-white/5' : 'bg-white/70'}`}>
                    <div className="flex justify-between items-start">
                       <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center text-purple-600 shadow-sm border border-purple-100/50">
                          <Zap size={24} />
                       </div>
                       <span className="text-[9px] font-black bg-purple-100 text-purple-600 px-2.5 py-1 rounded-full uppercase tracking-tighter">SLA</span>
                    </div>
                    <div>
                       <h3 className="text-4xl font-black text-slate-900 dark:text-white leading-none">{summaryStats.slaCompliance}</h3>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">SLA Performance</p>
                    </div>
                  </div>
               </div>
            </div>
          )}

          {activeTab === 'Reports' && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
               <div className={`mx-2 rounded-[2rem] md:rounded-[3rem] border border-white/20 dark:border-white/5 shadow-2xl backdrop-blur-[50px] ${darkMode ? 'bg-white/5' : 'bg-white/70'} overflow-hidden`}>
                <div className="overflow-x-auto custom-scrollbar p-2">
                  <table className="w-full text-left min-w-[800px] border-collapse">
                    <thead>
                      <tr className="border-b border-black/5 dark:border-white/5">
                        <th className="px-4 md:px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">ID & Date</th>
                        <th className="px-4 md:px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">Reporter</th>
                        <th className="px-4 md:px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">Issue & Location</th>
                        <th className="px-4 md:px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">Concern Type</th>
                        <th className="px-4 md:px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">Status</th>
                        <th className="px-4 md:px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">Assigned department</th>
                        <th className="px-4 md:px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right whitespace-nowrap">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5 dark:divide-white/5">
                      {filteredReports.map((report) => (
                        <tr key={report.id} className={`hover:bg-black/5 dark:hover:bg-white/5 transition-colors group ${report.isPotentialDuplicate ? 'bg-red-500/5' : ''}`}>
                          <td className="px-4 md:px-8 py-6">
                            <div className="flex items-center gap-2 mb-1">
                               <Hash size={12} className="text-[#007AFF]" />
                               <span className="text-[10px] font-bold text-[#007AFF] uppercase tracking-widest">{report.id?.slice(-6) || 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-400">
                               <Calendar size={12} />
                               <span className="text-[10px] font-medium">{report.timestamp ? new Date(report.timestamp).toLocaleDateString() : 'N/A'}</span>
                            </div>
                          </td>
                          <td className="px-4 md:px-8 py-6 text-sm font-bold text-slate-900 dark:text-white">
                            {report.userName}
                          </td>
                          <td className="px-4 md:px-8 py-6">
                            <div className="flex flex-col">
                              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1 truncate max-w-[180px]">{report.title}</h4>
                              <div className="flex items-center gap-1.5 text-slate-400">
                                 <MapPin size={12} />
                                 <span className="text-[10px] font-medium truncate max-w-[150px]">{report.location}</span>
                              </div>
                              {report.isPotentialDuplicate && (
                                <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 w-fit">
                                  <Copy size={10} />
                                  <span className="text-[8px] font-black uppercase tracking-widest">{report.similarityScore}% Match</span>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-4 md:px-8 py-6">
                            <div className="flex flex-wrap gap-1 max-w-[150px]">
                              <span className="inline-flex px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[9px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap border border-slate-200 dark:border-slate-700/50">
                                {report.category}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 md:px-8 py-6">
                            {report.isPotentialDuplicate ? (
                                <span className="bg-red-500 text-white px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-md shadow-red-500/30">
                                   Manual Review
                                </span>
                            ) : (
                                <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                  report.status === 'Resolved' ? 'bg-[#34C759]/20 text-[#34C759]' : 
                                  report.status === 'Submitted' ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500' :
                                  report.status === 'Reviewing' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' :
                                  report.status === 'In Progress' ? 'bg-amber-100/50 text-amber-600' :
                                  report.status === 'Duplicate' ? 'bg-slate-200 text-slate-500' :
                                  'bg-slate-100/30 text-slate-500'
                                }`}>
                                  {report.status === 'In Progress' ? 'Dispatched' : report.status}
                                </span>
                            )}
                          </td>
                          <td className="px-4 md:px-8 py-6">
                            <div className="flex items-center gap-2">
                              <Building2 size={12} className="text-slate-400" />
                              <span className="text-[10px] font-black text-slate-700 dark:text-slate-200 uppercase truncate max-w-[150px]">
                                {report.assignedDepartment || 'UNASSIGNED'}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 md:px-8 py-6 text-right">
                            <div className="flex justify-end gap-2 items-center">
                               {report.isPotentialDuplicate && (
                                   <button 
                                     onClick={() => handleReviewDuplicate(report)}
                                     className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-red-500/30"
                                   >
                                     <Split size={14} /> Review Match
                                   </button>
                               )}

                               {!report.isPotentialDuplicate && report.status === 'Submitted' && (
                                 <button 
                                   onClick={() => handleUpdateStatus(report.id!, 'Reviewing')}
                                   className="flex items-center gap-2 px-4 py-2 bg-[#007AFF] text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-blue-500/20"
                                 >
                                   <Eye size={14} /> Review
                                 </button>
                               )}
                               {!report.isPotentialDuplicate && report.status === 'Reviewing' && (
                                 <div className="relative">
                                   <button 
                                     onClick={(e) => openDispatchMenu(e, report.id!)}
                                     className={`dispatch-trigger flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg hover:scale-105 ${dispatchMenuData?.id === report.id ? 'bg-orange-600 text-white shadow-orange-500/30' : 'bg-orange-50 text-orange-600 border border-orange-200 shadow-orange-500/10'}`}
                                   >
                                     <SendHorizontal size={14} /> Dispatch <ChevronDown size={12} />
                                   </button>
                                 </div>
                               )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
               </div>
             </div>
          )}

          {activeTab === 'Messages' && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 h-[calc(100vh-120px)] flex flex-col">
                {activeChatReport ? (
                    <div className={`flex-1 flex flex-col rounded-[2rem] md:rounded-[3rem] border border-white/20 dark:border-white/5 shadow-2xl backdrop-blur-[50px] ${darkMode ? 'bg-white/5' : 'bg-white/70'} overflow-hidden`}>
                        {/* Chat Header */}
                        <div className={`flex items-center justify-between p-6 border-b ${darkMode ? 'border-white/10' : 'border-slate-100'}`}>
                            <div className="flex items-center gap-4">
                                <button onClick={() => setActiveChatReport(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                                    <ArrowLeft size={20} />
                                </button>
                                <div>
                                    <h3 className="font-bold text-slate-900 dark:text-white text-lg leading-tight">{activeChatReport.title}</h3>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Ticket #{activeChatReport.ticketId || activeChatReport.id?.slice(-6)} • {activeChatReport.userName}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                    getComputedReportStatus(activeChatReport) === 'Closed' ? 'bg-slate-100 text-slate-600' :
                                    getComputedReportStatus(activeChatReport) === 'Resolved' ? 'bg-emerald-100 text-emerald-600' :
                                    getComputedReportStatus(activeChatReport) === 'Open' ? 'bg-blue-100 text-blue-600' :
                                    'bg-orange-100 text-orange-600'
                                }`}>
                                    {getComputedReportStatus(activeChatReport)}
                                </span>
                                {getComputedReportStatus(activeChatReport) === 'Open' ? (
                                    <button 
                                        onClick={async () => {
                                            const { updateChatStatus } = await import('../services/reportService');
                                            await updateChatStatus(activeChatReport.id!, 'Resolved');
                                            setActiveChatReport({ ...activeChatReport, chatStatus: 'Resolved' });
                                        }}
                                        className="p-2 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-full transition-colors"
                                        title="Resolve Chat"
                                    >
                                        <CheckCircle2 size={18} />
                                    </button>
                                ) : (
                                    <button 
                                        onClick={async () => {
                                            const { updateChatStatus } = await import('../services/reportService');
                                            await updateChatStatus(activeChatReport.id!, 'Open');
                                            setActiveChatReport({ ...activeChatReport, chatStatus: 'Open' });
                                        }}
                                        className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-colors"
                                        title="Re-open Chat"
                                    >
                                        <RefreshCw size={18} />
                                    </button>
                                )}
                                <button 
                                    onClick={async () => {
                                        const { deleteReportChat } = await import('../services/reportService');
                                        await deleteReportChat(activeChatReport.id!);
                                        setActiveChatReport(null);
                                    }}
                                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                                    title="Delete Conversation"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                            {chatMessages.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                    <MessageSquare size={48} className="mb-4 opacity-50" />
                                    <p className="text-sm font-bold">No messages yet</p>
                                    <p className="text-xs">Start the conversation with the resident.</p>
                                </div>
                            ) : (
                                chatMessages.map((msg) => (
                                    <div key={msg.id} className={`flex ${msg.isAutoReply ? 'justify-center my-4' : msg.sender === 'official' ? 'justify-end' : 'justify-start'}`}>
                                        {msg.isAutoReply ? (
                                            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                                <Bot size={12} /> {msg.text}
                                            </div>
                                        ) : (
                                            <div className={`max-w-[80%] md:max-w-[60%] p-4 rounded-2xl shadow-sm ${
                                                msg.sender === 'official' 
                                                ? 'bg-[#007AFF] text-white rounded-tr-sm' 
                                                : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-tl-sm'
                                            }`}>
                                                <p className="text-sm leading-relaxed">{msg.text}</p>
                                                <div className={`text-[10px] mt-1 font-medium ${msg.sender === 'official' ? 'text-white/70' : 'text-slate-400'}`}>
                                                    {msg.sender === 'official' ? 'You' : msg.senderName || 'Resident'} • {msg.timestamp ? new Date(msg.timestamp.toMillis ? msg.timestamp.toMillis() : msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '...'}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className={`p-4 border-t ${darkMode ? 'border-white/10' : 'border-slate-100'} bg-white/50 dark:bg-slate-900/50 backdrop-blur-md`}>
                            {getComputedReportStatus(activeChatReport) === 'Resolved' || getComputedReportStatus(activeChatReport) === 'Closed' ? (
                                <div className="text-center text-sm font-medium text-slate-500 dark:text-slate-400 py-2">
                                    This ticket has been resolved. Chat is closed.
                                </div>
                            ) : (
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        value={chatInput}
                                        onChange={(e) => setChatInput(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                        placeholder="Type your message to the resident..."
                                        className={`flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm font-medium outline-none focus:ring-2 focus:ring-[#007AFF] transition-all ${darkMode ? 'text-white placeholder:text-slate-500' : 'text-slate-900 placeholder:text-slate-400'}`}
                                    />
                                    <button 
                                        onClick={handleSendMessage}
                                        disabled={!chatInput.trim()}
                                        className={`px-6 py-3 rounded-2xl font-bold text-sm transition-all flex items-center gap-2 ${
                                            chatInput.trim() 
                                            ? 'bg-[#007AFF] text-white shadow-lg shadow-blue-500/30 hover:scale-105' 
                                            : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                                        }`}
                                    >
                                        Send <Send size={16} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col">
                        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6 px-4 pt-4">
                            <div>
                                <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white mb-1">Messages</h2>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Communicate with residents</p>
                            </div>
                            <div className={`flex p-1 rounded-xl bg-white/40 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 w-full md:w-auto`}>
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
                        <div className={`flex-1 overflow-y-auto custom-scrollbar mx-2 rounded-[2rem] md:rounded-[3rem] border border-white/20 dark:border-white/5 shadow-2xl backdrop-blur-[50px] ${darkMode ? 'bg-white/5' : 'bg-white/70'} p-6`}>
                            {visibleChatReports.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full py-20 text-slate-400">
                                    <MessageSquare size={48} className="mb-4 opacity-50" />
                                    <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-1">No Conversations</h3>
                                    <p className="text-sm font-medium">There are no reports to discuss.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {visibleChatReports.map((report) => (
                                        <div 
                                            key={report.id} 
                                            onClick={() => setActiveChatReport(report as any)}
                                            className={`p-5 rounded-[2rem] border transition-all cursor-pointer hover:scale-[1.02] group ${darkMode ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-white border-slate-100 hover:shadow-lg'}`}
                                        >
                                            <div className="flex items-center gap-4 mb-4">
                                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0 ${
                                                    report.computedStatus === 'Closed' ? 'bg-slate-400' :
                                                    report.computedStatus === 'Resolved' ? 'bg-emerald-500' :
                                                    report.computedStatus === 'Open' ? 'bg-blue-500' :
                                                    'bg-orange-500'
                                                }`}>
                                                    {report.computedStatus === 'Closed' ? <Lock size={20} /> :
                                                     report.computedStatus === 'Resolved' ? <CheckCircle2 size={20} /> :
                                                     report.computedStatus === 'Open' ? <MessageSquare size={20} /> :
                                                     <FileText size={20} />}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate">{report.title}</h4>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate">Ticket #{report.ticketId || report.id?.slice(-6)} • {report.userName}</p>
                                                </div>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                                    report.computedStatus === 'Closed' ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400' :
                                                    report.computedStatus === 'Resolved' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                    report.computedStatus === 'Open' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' :
                                                    'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400'
                                                }`}>
                                                    {report.computedStatus}
                                                </span>
                                                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-[#007AFF] group-hover:text-white transition-all">
                                                    <ChevronRight size={16} />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
             </div>
          )}

          {activeTab === 'Notifications' && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
               <div className="mb-6 px-4 pt-4">
                  <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white mb-1">Alerts & Notifications</h2>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">System updates and resident activity</p>
               </div>

               <div className={`mx-2 rounded-[2rem] md:rounded-[3rem] border border-white/20 dark:border-white/5 shadow-2xl backdrop-blur-[50px] ${darkMode ? 'bg-white/5' : 'bg-white/70'} p-6`}>
                   {notifications.length === 0 ? (
                       <div className="p-20 text-center">
                           <BellRing size={48} className="mx-auto text-slate-300 mb-4" />
                           <h3 className="text-lg font-bold text-slate-500">No New Alerts</h3>
                           <p className="text-sm text-slate-400">Everything is quiet.</p>
                       </div>
                   ) : (
                       <div className="space-y-3">
                           {notifications.map((n, i) => (
                               <div 
                                   key={i} 
                                   onClick={() => { if(!n.read) markNotificationAsRead(n.id); }}
                                   className={`p-5 rounded-[2rem] border transition-all cursor-pointer hover:scale-[1.01] ${darkMode ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-white/60 border-slate-100 hover:shadow-md'} ${!n.read ? 'bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/30' : ''}`}
                               >
                                   <div className="flex gap-4">
                                       <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border-2 ${
                                           n.iconType === 'alert' ? 'bg-red-50 border-red-100 text-red-500 dark:bg-red-900/20 dark:border-red-900' :
                                           n.iconType === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-500 dark:bg-emerald-900/20 dark:border-emerald-900' :
                                           'bg-blue-50 border-blue-100 text-blue-500 dark:bg-blue-900/20 dark:border-blue-900'
                                       }`}>
                                           {n.iconType === 'alert' ? <AlertTriangle size={20} /> : n.iconType === 'success' ? <CheckCircle2 size={20} /> : <Bell size={20} />}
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
                                       </div>
                                   </div>
                               </div>
                           ))}
                       </div>
                   )}
               </div>
             </div>
          )}

          {activeTab === 'Verification Queue' && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
               {/* ... Verification Queue Code ... */}
               <div className="mb-6 px-4 pt-4">
                  <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white mb-1">Identity Verification</h2>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Residents awaiting approval</p>
               </div>

               <div className={`mx-2 rounded-[2rem] md:rounded-[3rem] border border-white/20 dark:border-white/5 shadow-2xl backdrop-blur-[50px] ${darkMode ? 'bg-white/5' : 'bg-white/70'} p-6`}>
                   {pendingUsers.length === 0 ? (
                       <div className="p-20 text-center">
                           <UserCheck size={48} className="mx-auto text-slate-300 mb-4" />
                           <h3 className="text-lg font-bold text-slate-500">No Pending Verifications</h3>
                           <p className="text-sm text-slate-400">All residents have been processed.</p>
                       </div>
                   ) : (
                       <div className="flex flex-col gap-3">
                           {pendingUsers.map((user) => (
                               <div 
                                  key={user.uid} 
                                  onClick={() => setSelectedVerificationUser(user)}
                                  className={`group flex items-center justify-between p-5 rounded-[2rem] border transition-all cursor-pointer ${darkMode ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-white/60 border-slate-100 hover:shadow-lg'}`}
                               >
                                   <div className="flex items-center gap-4">
                                       <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold text-slate-500 dark:text-slate-300 text-lg shadow-sm">
                                           {user.name.charAt(0)}
                                       </div>
                                       <div>
                                           <h4 className="font-bold text-base text-slate-900 dark:text-white mb-0.5 group-hover:text-[#007AFF] transition-colors">{user.name}</h4>
                                           <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                                              <span className="hidden md:inline">{user.email}</span>
                                              <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600 hidden md:block"></span>
                                              <span>{new Date(user.verificationData?.submittedAt || Date.now()).toLocaleDateString()}</span>
                                           </div>
                                       </div>
                                   </div>
                                   
                                   <div className="flex items-center gap-4">
                                       <span className="px-3 py-1 rounded-lg bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 text-[10px] font-black uppercase tracking-wider">
                                           Review
                                       </span>
                                       <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-[#007AFF] group-hover:text-white transition-all">
                                          <ChevronRight size={16} />
                                       </div>
                                   </div>
                               </div>
                           ))}
                       </div>
                   )}
               </div>
             </div>
          )}
        </div>
      </main>

      {/* DISPATCH POPUP */}
      {dispatchMenuData && (
        <>
          <div className="fixed inset-0 z-[90]" onClick={() => setDispatchMenuData(null)} />
          <div className="fixed z-[100] w-64 animate-in slide-in-from-bottom-2 duration-200" style={{ top: `${dispatchMenuData.y}px`, left: `${dispatchMenuData.x}px` }}>
            <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-[1.8rem] shadow-2xl border border-white/20 dark:border-white/5 py-4 px-2">
              <p className="px-4 pb-3 mb-2 text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-black/5">Direct To Department</p>
              <div className="space-y-1">
                {DEPARTMENTS.map(dept => (
                  <button key={dept} onClick={() => handleDispatch(dispatchMenuData.id, dept)} className="w-full text-left px-4 py-3 text-[11px] font-black text-slate-700 dark:text-slate-200 hover:bg-[#007AFF] hover:text-white rounded-2xl transition-all flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-orange-400"></div> {dept}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* VERIFICATION DETAIL MODAL */}
      {selectedVerificationUser && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
              <div className="w-full max-w-6xl h-[90vh] bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-[2rem] md:rounded-[3rem] shadow-2xl border border-white/20 dark:border-white/10 overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
                  
                  {/* Header */}
                  <div className="px-6 md:px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                      <div>
                          <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight">Identity Review</h2>
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Verify document authenticity</p>
                      </div>
                      <button onClick={() => setSelectedVerificationUser(null)} className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400">
                          <X size={24} />
                      </button>
                  </div>

                  <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
                      {/* Left: User Data */}
                      <div className="w-full md:w-1/3 p-6 md:p-8 border-r border-slate-100 dark:border-slate-800 overflow-y-auto custom-scrollbar bg-slate-50/50 dark:bg-black/10">
                          <div className="flex flex-col items-center text-center mb-8">
                              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#007AFF] to-[#5856D6] p-1 shadow-xl mb-4">
                                  <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 flex items-center justify-center text-3xl font-bold text-slate-700 dark:text-white">
                                      {selectedVerificationUser.name.charAt(0)}
                                  </div>
                              </div>
                              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selectedVerificationUser.name}</h3>
                              <span className="px-3 py-1 mt-2 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 text-[10px] font-black uppercase tracking-wider">Pending Verification</span>
                          </div>

                          <div className="space-y-6">
                              <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                                  <div className="flex items-center gap-3 mb-1 text-slate-400">
                                      <Mail size={16} />
                                      <span className="text-[10px] font-bold uppercase tracking-wider">Email Address</span>
                                  </div>
                                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200 break-all">{selectedVerificationUser.email}</p>
                              </div>

                              <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                                  <div className="flex items-center gap-3 mb-1 text-slate-400">
                                      <Smartphone size={16} />
                                      <span className="text-[10px] font-bold uppercase tracking-wider">Phone Number</span>
                                  </div>
                                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                                      {(selectedVerificationUser as any).phone || "Not Provided"}
                                  </p>
                              </div>

                              <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                                  <div className="flex items-center gap-3 mb-1 text-slate-400">
                                      <CreditCard size={16} />
                                      <span className="text-[10px] font-bold uppercase tracking-wider">ID Type Selected</span>
                                  </div>
                                  <p className="text-sm font-bold text-[#007AFF]">{selectedVerificationUser.verificationData?.idType || "N/A"}</p>
                              </div>

                              <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                                  <div className="flex items-center gap-3 mb-1 text-slate-400">
                                      <Clock size={16} />
                                      <span className="text-[10px] font-bold uppercase tracking-wider">Submitted</span>
                                  </div>
                                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{new Date(selectedVerificationUser.verificationData?.submittedAt || Date.now()).toLocaleString()}</p>
                              </div>
                          </div>
                      </div>

                      {/* Right: Images */}
                      <div className="flex-1 p-6 md:p-8 overflow-y-auto custom-scrollbar bg-slate-100 dark:bg-black/20">
                          <h4 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                              <ScanFace size={18} /> Document Proofs
                          </h4>
                          
                          <div className="grid grid-cols-1 gap-8">
                              {/* Front ID */}
                              <div className="space-y-2">
                                  <span className="text-xs font-bold text-slate-400 uppercase ml-1">Front of ID</span>
                                  <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-3xl overflow-hidden border-4 border-white dark:border-slate-700 shadow-xl">
                                      {selectedVerificationUser.verificationData?.frontUrl ? (
                                          <img src={selectedVerificationUser.verificationData.frontUrl} className="w-full h-auto object-contain max-h-[500px]" alt="Front ID" />
                                      ) : (
                                          <div className="h-64 flex items-center justify-center text-slate-400">No Image</div>
                                      )}
                                  </div>
                              </div>

                              {/* Back ID */}
                              <div className="space-y-2">
                                  <span className="text-xs font-bold text-slate-400 uppercase ml-1">Back of ID</span>
                                  <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-3xl overflow-hidden border-4 border-white dark:border-slate-700 shadow-xl">
                                      {selectedVerificationUser.verificationData?.backUrl ? (
                                          <img src={selectedVerificationUser.verificationData.backUrl} className="w-full h-auto object-contain max-h-[500px]" alt="Back ID" />
                                      ) : (
                                          <div className="h-64 flex items-center justify-center text-slate-400">No Image</div>
                                      )}
                                  </div>
                              </div>

                              {/* Selfie */}
                              <div className="space-y-2">
                                  <span className="text-xs font-bold text-slate-400 uppercase ml-1">Selfie with ID</span>
                                  <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-3xl overflow-hidden border-4 border-white dark:border-slate-700 shadow-xl">
                                      {selectedVerificationUser.verificationData?.selfieUrl ? (
                                          <img src={selectedVerificationUser.verificationData.selfieUrl} className="w-full h-auto object-contain max-h-[600px]" alt="Selfie" />
                                      ) : (
                                          <div className="h-64 flex items-center justify-center text-slate-400">No Image</div>
                                      )}
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="p-6 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-end gap-4">
                      <button 
                          onClick={() => handleRejectClick(selectedVerificationUser.uid, selectedVerificationUser.name)}
                          className="px-8 py-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 text-slate-500 font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                      >
                          <Ban size={18} /> Reject Application
                      </button>
                      <button 
                          onClick={() => handleApproveUser(selectedVerificationUser.uid)}
                          className="px-8 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-xl shadow-emerald-500/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
                      >
                          <Check size={18} /> Approve & Verify
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* REJECTION REASON MODAL */}
      {rejectModalData && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
              <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                  <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center">
                      <div>
                          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Reject Verification</h2>
                          <p className="text-sm text-slate-500 dark:text-slate-400">For {rejectModalData.name}</p>
                      </div>
                      <button onClick={() => setRejectModalData(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400">
                          <X size={20} />
                      </button>
                  </div>
                  
                  <div className="p-8 bg-slate-50 dark:bg-black/20 space-y-6">
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Reason for Rejection</label>
                          <select 
                              value={selectedReasonId}
                              onChange={(e) => setSelectedReasonId(e.target.value)}
                              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-red-500 transition-all"
                          >
                              {REJECTION_REASONS.map(r => (
                                  <option key={r.id} value={r.id}>{r.title}</option>
                              ))}
                          </select>
                      </div>

                      <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30 rounded-2xl p-5">
                          <div className="flex items-center gap-2 mb-2 text-orange-600 dark:text-orange-400">
                              <Info size={16} />
                              <span className="text-xs font-bold uppercase tracking-wide">Citizen will see:</span>
                          </div>
                          <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">
                              {selectedReasonData?.reason}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                              "{selectedReasonData?.guidance}"
                          </p>
                      </div>
                  </div>

                  <div className="p-6 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                      <button 
                          onClick={() => setRejectModalData(null)}
                          className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-sm"
                      >
                          Cancel
                      </button>
                      <button 
                          onClick={confirmRejection}
                          className="px-6 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-sm shadow-lg shadow-red-500/20 transition-all"
                      >
                          Confirm Rejection
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* DUPLICATE REVIEW MODAL */}
      {reviewDuplicateData && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
              <div className="w-full max-w-5xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl border border-white/20 dark:border-white/10 overflow-hidden flex flex-col max-h-[90vh]">
                  {/* Modal Header */}
                  <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white/50 dark:bg-slate-900/50">
                      <div>
                          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Duplicate Review</h2>
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Compare incoming report with existing record</p>
                      </div>
                      <button onClick={() => setReviewDuplicateData(null)} className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400">
                          <X size={24} />
                      </button>
                  </div>

                  {/* Comparison Body */}
                  <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50 dark:bg-black/20">
                      <div className="flex flex-col md:flex-row gap-8">
                          {/* Incoming Report (Left) */}
                          <div className="flex-1 space-y-4">
                              <div className="flex items-center gap-2 mb-2">
                                  <span className="bg-red-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Incoming Report</span>
                                  <span className="text-xs font-bold text-slate-400">#{reviewDuplicateData.child.id?.slice(-6)}</span>
                              </div>
                              
                              <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 shadow-xl border border-red-500/20 relative overflow-hidden">
                                  {/* Highlight border */}
                                  <div className="absolute top-0 left-0 w-1.5 h-full bg-red-500"></div>
                                  
                                  <div className="aspect-video rounded-xl bg-slate-100 dark:bg-slate-900 mb-4 overflow-hidden">
                                      {reviewDuplicateData.child.imageUrl && (
                                          <img src={reviewDuplicateData.child.imageUrl} className="w-full h-full object-cover" alt="Incoming issue" />
                                      )}
                                  </div>
                                  
                                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{reviewDuplicateData.child.title}</h3>
                                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">{reviewDuplicateData.child.description}</p>
                                  
                                  <div className="grid grid-cols-2 gap-4">
                                      <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl">
                                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Reporter</div>
                                          <div className="text-sm font-bold text-slate-800 dark:text-white">{reviewDuplicateData.child.userName}</div>
                                      </div>
                                      <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl">
                                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Time</div>
                                          <div className="text-sm font-bold text-slate-800 dark:text-white">Just now</div>
                                      </div>
                                  </div>
                              </div>
                          </div>

                          {/* Divider */}
                          <div className="flex items-center justify-center">
                              <div className="bg-white dark:bg-slate-800 p-3 rounded-full shadow-lg border border-slate-100 dark:border-slate-700 z-10">
                                  <Copy size={24} className="text-slate-400" />
                              </div>
                          </div>

                          {/* Parent Report (Right) */}
                          <div className="flex-1 space-y-4">
                              <div className="flex items-center gap-2 mb-2">
                                  <span className="bg-[#007AFF] text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Existing Parent</span>
                                  <span className="text-xs font-bold text-slate-400">#{reviewDuplicateData.parent.id?.slice(-6)}</span>
                              </div>

                              <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 shadow-xl border border-blue-500/20 relative overflow-hidden">
                                   {/* Highlight border */}
                                  <div className="absolute top-0 right-0 w-1.5 h-full bg-[#007AFF]"></div>

                                  <div className="aspect-video rounded-xl bg-slate-100 dark:bg-slate-900 mb-4 overflow-hidden">
                                      {reviewDuplicateData.parent.imageUrl && (
                                          <img src={reviewDuplicateData.parent.imageUrl} className="w-full h-full object-cover" alt="Existing issue" />
                                      )}
                                  </div>

                                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{reviewDuplicateData.parent.title}</h3>
                                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">{reviewDuplicateData.parent.description}</p>
                                  
                                  <div className="grid grid-cols-2 gap-4">
                                      <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl">
                                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status</div>
                                          <div className="text-sm font-bold text-[#007AFF]">{reviewDuplicateData.parent.status}</div>
                                      </div>
                                      <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl">
                                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Location</div>
                                          <div className="text-sm font-bold text-slate-800 dark:text-white truncate">{reviewDuplicateData.parent.location}</div>
                                      </div>
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="p-6 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-end gap-4">
                      <button 
                          onClick={rejectDuplicate}
                          className="px-8 py-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                          Reject Match (Unique)
                      </button>
                      <button 
                          onClick={confirmDuplicate}
                          className="px-8 py-4 rounded-2xl bg-[#007AFF] text-white font-bold text-sm shadow-xl shadow-blue-500/30 hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
                      >
                          <Link size={18} /> Confirm & Link Duplicate
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* 3. Right Sidebar (Desktop & Mobile Drawer) */}
      <aside className={`
          fixed inset-y-0 right-0 z-50 w-80 p-4 bg-white dark:bg-slate-900 shadow-2xl transition-transform duration-300 transform 
          ${showRightSidebar ? 'translate-x-0' : 'translate-x-full'}
          xl:relative xl:translate-x-0 xl:flex xl:w-80 xl:flex-col xl:gap-6 xl:p-4 xl:bg-transparent xl:shadow-none xl:z-10
      `}>
        {/* Mobile Close */}
        <button onClick={() => setShowRightSidebar(false)} className="xl:hidden absolute top-4 left-4 p-2 text-slate-500">
            <X size={24} />
        </button>

        {/* Profile Card */}
        <div className={`mt-10 xl:mt-0 rounded-[3rem] p-8 border border-white/20 dark:border-white/5 shadow-xl backdrop-blur-[50px] flex flex-col items-center text-center relative overflow-hidden ${darkMode ? 'bg-white/5' : 'bg-white/80'}`}>
           <div className="relative z-10 flex flex-col items-center">
              <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-500/30 mb-6 text-white">
                 <span className="text-4xl font-black">{userName.charAt(0)}</span>
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-1">{userName}</h3>
              <p className="text-xs font-bold text-[#007AFF] uppercase tracking-[0.2em]">{officialRole}</p>
           </div>
           {/* Decorative glow */}
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl -z-10"></div>
        </div>

        {/* Live Activity */}
        <div className={`flex-1 rounded-[3rem] p-6 border border-white/20 dark:border-white/5 shadow-xl backdrop-blur-[50px] flex flex-col overflow-hidden ${darkMode ? 'bg-white/5' : 'bg-white/80'}`}>
          <h3 className="text-lg font-black tracking-tight mb-6 px-2 text-slate-900 dark:text-white">Live Activity</h3>
          
          <div className="space-y-3 flex-1 overflow-y-auto pr-1 custom-scrollbar">
            {notifications.length > 0 ? (
              notifications.map((n, i) => (
                <div key={i} className={`p-4 rounded-3xl transition-all border group hover:scale-[1.02] cursor-pointer ${darkMode ? 'bg-slate-800/60 border-slate-700/40' : 'bg-white border-slate-100 shadow-sm'}`}>
                  <div className="flex gap-4 items-center">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${darkMode ? 'bg-slate-700 text-blue-400' : 'bg-slate-100 text-[#007AFF]'}`}>
                      <Bell size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-1">New Incident Reported</h4>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide truncate">
                        [{n.title.split(' ')[0] || 'GENERAL'}] {n.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
               <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-50">
                  <Bell size={32} className="mb-2"/>
                  <span className="text-xs font-bold uppercase tracking-widest">No Activity</span>
               </div>
            )}
          </div>
        </div>

        {/* Staff Roster */}
        <div className={`p-8 rounded-[3rem] border border-white/20 dark:border-white/5 shadow-xl backdrop-blur-[50px] ${darkMode ? 'bg-white/5' : 'bg-white/80'}`}>
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Staff Roster</h4>
            <CalendarDays size={18} className="text-[#007AFF]" />
          </div>
          
          <div className="grid grid-cols-7 gap-y-4 gap-x-2 text-center">
             {/* Weekday Headers */}
             {['S','M','T','W','T','F','S'].map((d,i) => (
                <span key={i} className="text-[10px] font-bold text-slate-400">{d}</span>
             ))}
             
             {/* Days */}
             {[...Array(31)].map((_, i) => {
               const day = i + 1;
               const isSelected = day === selectedDate;
               return (
                 <div key={i} className="flex items-center justify-center">
                    <div className={`w-8 h-8 flex items-center justify-center text-xs font-bold rounded-xl transition-all ${
                       isSelected 
                       ? 'bg-[#007AFF] text-white shadow-lg shadow-blue-500/30 scale-110' 
                       : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}>
                       {day}
                    </div>
                 </div>
               );
             })}
          </div>
        </div>

      </aside>

      {/* Mobile Overlay */}
      {(showLeftSidebar || showRightSidebar) && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => { setShowLeftSidebar(false); setShowRightSidebar(false); }}></div>
      )}

      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[10%] right-[-10%] w-[800px] h-[800px] bg-[#007AFF]/5 rounded-full blur-[150px]"></div>
        <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-[#5856D6]/5 rounded-full blur-[150px]"></div>
      </div>
    </div>
  );
};

export default HelpdeskDashboard;
