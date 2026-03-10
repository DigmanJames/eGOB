import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Loader2, ChevronRight, FileText } from 'lucide-react';
import { sendMessageToAssistant } from '../services/geminiService';
import { ChatMessage } from '../types';
import { ReportData } from '../services/reportService';

interface AIChatWidgetProps {
  reports?: ReportData[];
  onOpenReportChat?: (report: ReportData) => void;
  isOpen: boolean;
  onToggle: () => void;
}

const AIChatWidget: React.FC<AIChatWidgetProps> = ({ reports = [], onOpenReportChat, isOpen, onToggle }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hi! I can help you with common questions. What would you like to know?' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [showOptions, setShowOptions] = useState(true);
  const [flowState, setFlowState] = useState<'initial' | 'faq_answer' | 'ask_official' | 'select_report'>('initial');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen, flowState]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);
    setShowOptions(false);

    // Simulate system thinking for typed messages
    setTimeout(() => {
        setIsLoading(false);
        setMessages(prev => [...prev, { role: 'model', text: "I'm a system assistant. Please select one of the options above, or choose to chat with an official." }]);
        setFlowState('ask_official');
    }, 800);
  };

  const handleOptionClick = (option: string) => {
      setMessages(prev => [...prev, { role: 'user', text: option }]);
      setShowOptions(false);
      setIsLoading(true);

      // Simulate system thinking
      setTimeout(() => {
          setIsLoading(false);
          let answer = "";
          
          switch(option) {
              case "How do I report an issue?":
                  answer = "You can report an issue by clicking the 'Report an Issue' card on your dashboard home screen. Take a photo and fill in the details.";
                  break;
              case "How can I track my report?":
                  answer = "Go to the 'My Reports' tab to see the real-time status timeline of all your submitted issues.";
                  break;
              case "What if it's an emergency?":
                  answer = "For immediate emergencies (fire, crime in progress, medical), please call 911 or your local Barangay Hotline directly. Do not use this app for life-threatening situations.";
                  break;
              default:
                  answer = "I'm not sure about that. Would you like to chat with an official?";
          }

          setMessages(prev => [...prev, { role: 'model', text: answer }]);
          setFlowState('ask_official');
      }, 800);
  };

  const handleOfficialChatRequest = (wantToChat: boolean) => {
      if (wantToChat) {
          setMessages(prev => [...prev, { role: 'user', text: "Chat with officials" }]);
          setMessages(prev => [...prev, { role: 'model', text: "Please select the report you have a concern with, or choose 'Other Concern':" }]);
          setFlowState('select_report');
      } else {
          setMessages(prev => [...prev, { role: 'user', text: "No, thanks" }]);
          setMessages(prev => [...prev, { role: 'model', text: "Okay! Let me know if you need anything else." }]);
          setFlowState('initial');
          setShowOptions(true);
      }
  };

  const handleReportSelect = (report: ReportData | 'other') => {
      onToggle(); // Close widget
      if (onOpenReportChat) {
          if (report === 'other') {
              // We pass a special object to indicate a new general ticket
              onOpenReportChat({ id: 'new_other_concern' } as any);
          } else {
              onOpenReportChat(report);
          }
      }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div className="mb-4 w-[350px] glass-panel rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-5 duration-300 backdrop-blur-xl border-white/50 dark:border-slate-700/50">
          {/* Header */}
          <div className="bg-gradient-to-r from-brand-600 to-indigo-600 p-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-2">
              <div className="bg-white/20 p-1.5 rounded-lg backdrop-blur-md">
                <Sparkles size={16} className="text-yellow-300" />
              </div>
              <div>
                <h3 className="font-bold text-sm leading-tight">Assistant</h3>
                <p className="text-[10px] opacity-80 leading-tight">Online</p>
              </div>
            </div>
            <button onClick={onToggle} className="hover:bg-white/20 p-1.5 rounded-lg transition-colors">
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="h-[350px] overflow-y-auto p-4 space-y-3 custom-scrollbar bg-white/40 dark:bg-slate-900/40">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div 
                  className={`max-w-[85%] p-3 text-sm rounded-2xl shadow-sm ${
                    msg.role === 'user' 
                      ? 'bg-brand-600 text-white rounded-tr-sm' 
                      : 'bg-white/80 dark:bg-slate-800 border border-white/50 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-tl-sm backdrop-blur-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                 <div className="bg-white/80 dark:bg-slate-800 p-3 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-2 border border-white/50 dark:border-slate-700">
                    <Loader2 size={14} className="animate-spin text-brand-600 dark:text-brand-400" />
                    <span className="text-xs text-slate-500 dark:text-slate-400">Processing...</span>
                 </div>
              </div>
            )}

            {/* Interactive Elements based on Flow State */}
            {!isLoading && flowState === 'initial' && showOptions && (
                <div className="flex flex-col gap-2 mt-2">
                    {["How do I report an issue?", "How can I track my report?", "What if it's an emergency?"].map(opt => (
                        <button 
                            key={opt}
                            onClick={() => handleOptionClick(opt)}
                            className="text-left p-3 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-white/50 dark:border-slate-700 hover:bg-brand-50 dark:hover:bg-brand-900/20 hover:border-brand-200 transition-all text-xs font-medium text-slate-700 dark:text-slate-200"
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            )}

            {!isLoading && flowState === 'ask_official' && (
                <div className="flex flex-col gap-2 mt-2 animate-in fade-in slide-in-from-bottom-2">
                    <p className="text-xs text-slate-500 text-center mb-1">Is this answer helpful?</p>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => handleOfficialChatRequest(false)}
                            className="flex-1 p-2 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-white/50 dark:border-slate-700 hover:bg-emerald-50 hover:text-emerald-600 transition-all text-xs font-bold"
                        >
                            Yes, thanks!
                        </button>
                        <button 
                            onClick={() => handleOfficialChatRequest(true)}
                            className="flex-1 p-2 rounded-xl bg-brand-600 text-white shadow-lg shadow-brand-500/20 hover:bg-brand-700 transition-all text-xs font-bold"
                        >
                            Chat with Officials
                        </button>
                    </div>
                </div>
            )}

            {!isLoading && flowState === 'select_report' && (
                <div className="flex flex-col gap-2 mt-2 animate-in fade-in slide-in-from-bottom-2">
                    <button 
                        onClick={() => handleReportSelect('other')}
                        className="flex items-center gap-3 p-3 rounded-xl bg-brand-50 dark:bg-brand-900/20 border border-brand-200 dark:border-brand-800 hover:border-brand-500 hover:shadow-md transition-all text-left group"
                    >
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0 bg-brand-500">
                            <MessageSquare size={14} />
                        </div>
                        <div className="min-w-0">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">Other Concern</h4>
                            <p className="text-[10px] text-slate-500 truncate">General inquiry or feedback</p>
                        </div>
                        <ChevronRight size={14} className="ml-auto text-slate-400 group-hover:text-brand-500" />
                    </button>
                    {reports.length === 0 ? (
                        <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-center">
                            <p className="text-xs text-slate-500">You don't have any active reports to discuss.</p>
                            <button 
                                onClick={() => {
                                    setFlowState('initial');
                                    setShowOptions(true);
                                }}
                                className="mt-2 text-xs font-bold text-brand-600"
                            >
                                Back to Menu
                            </button>
                        </div>
                    ) : (
                        reports.map(report => (
                            <button 
                                key={report.id}
                                onClick={() => handleReportSelect(report)}
                                className="flex items-center gap-3 p-3 rounded-xl bg-white/80 dark:bg-slate-800 border border-white/50 dark:border-slate-700 hover:border-brand-500 hover:shadow-md transition-all text-left group"
                            >
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0 ${
                                    report.status === 'Resolved' ? 'bg-emerald-500' :
                                    report.status === 'In Progress' ? 'bg-blue-500' :
                                    'bg-orange-500'
                                }`}>
                                    <FileText size={14} />
                                </div>
                                <div className="min-w-0">
                                    <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">{report.title}</h4>
                                    <p className="text-[10px] text-slate-500 truncate">{report.status} • {new Date(report.timestamp || Date.now()).toLocaleDateString()}</p>
                                </div>
                                <ChevronRight size={14} className="ml-auto text-slate-400 group-hover:text-brand-500" />
                            </button>
                        ))
                    )}
                </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>
      )}
    </div>
  );
};

export default AIChatWidget;