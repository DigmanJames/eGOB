
import React, { useState, useMemo } from 'react';
import { ThumbsUp, ThumbsDown, MapPin, Filter, ArrowUpDown, Search, ArrowLeft, Shield, Clock, AlertTriangle } from 'lucide-react';

interface Report {
  id: string;
  anonymousName: string;
  category: string;
  location: string;
  urgency: 'Low' | 'Medium' | 'High' | 'Critical';
  title: string;
  description: string;
  image: string;
  upvotes: number;
  downvotes: number;
  timestamp: string; // ISO-like or relative string for sorting
  displayTime: string;
  userVote?: 'up' | 'down';
}

const DUMMY_REPORTS: Report[] = [
  {
    id: 'r1',
    anonymousName: 'Anonymous Citizen #8821',
    category: 'Road Damage',
    location: 'Rizal Ave, Purok 4',
    urgency: 'High',
    title: 'Deep Pothole Causing Traffic Accidents',
    description: 'This pothole has been getting bigger for weeks. Two motorcycles nearly crashed last night due to poor visibility.',
    image: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=800',
    upvotes: 45,
    downvotes: 2,
    timestamp: '2023-10-27T10:00:00',
    displayTime: '2 hrs ago'
  },
  {
    id: 'r2',
    anonymousName: 'Anonymous Citizen #9932',
    category: 'Sanitation Issues',
    location: 'Main St. Corner 5th',
    urgency: 'Critical',
    title: 'Uncollected Trash Piling Up',
    description: 'Garbage collection missed this spot for 2 weeks. The smell is unbearable and attracting pests.',
    image: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&q=80&w=800',
    upvotes: 128,
    downvotes: 5,
    timestamp: '2023-10-27T09:30:00',
    displayTime: '4 hrs ago'
  },
  {
    id: 'r3',
    anonymousName: 'Anonymous Citizen #1024',
    category: 'Flooding / Drainage',
    location: 'San Jose St., Sector 2',
    urgency: 'Medium',
    title: 'Clogged Drainage Causing Flooding',
    description: 'Even light rain causes knee-deep water here because the drainage is blocked by debris.',
    image: 'https://images.unsplash.com/photo-1548685913-fe6678babe8d?auto=format&fit=crop&q=80&w=800',
    upvotes: 32,
    downvotes: 1,
    timestamp: '2023-10-26T15:00:00',
    displayTime: '1 day ago'
  },
  {
    id: 'r4',
    anonymousName: 'Anonymous Citizen #5541',
    category: 'Power Outage',
    location: 'Mabini Street',
    urgency: 'Low',
    title: 'Streetlight Bulb Bust',
    description: 'The third streetlight from the corner is out. It is a bit dark but manageable.',
    image: 'https://images.unsplash.com/photo-1565619624098-e65922093510?auto=format&fit=crop&q=80&w=800',
    upvotes: 12,
    downvotes: 0,
    timestamp: '2023-10-25T18:00:00',
    displayTime: '2 days ago'
  },
  {
    id: 'r5',
    anonymousName: 'Anonymous Citizen #3321',
    category: 'Public Disturbance',
    location: 'Near Elementary School',
    urgency: 'High',
    title: 'Exposed Live Wires',
    description: 'Wires hanging low near the school gate. Very dangerous for children.',
    image: 'https://images.unsplash.com/photo-1495573470761-55e19ce37d89?auto=format&fit=crop&q=80&w=800',
    upvotes: 89,
    downvotes: 0,
    timestamp: '2023-10-27T11:00:00',
    displayTime: 'Just now'
  }
];

interface TrackFeedPageProps {
  onBack: () => void;
}

const TrackFeedPage: React.FC<TrackFeedPageProps> = ({ onBack }) => {
  const [reports, setReports] = useState<Report[]>(DUMMY_REPORTS);
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterUrgency, setFilterUrgency] = useState('All');
  const [sortBy, setSortBy] = useState('Recent');

  // Updated categories to match new list
  const categories = [
    'All', 
    'Road Damage', 
    'Sanitation Issues', 
    'Flooding / Drainage', 
    'Power Outage', 
    'Crime-related',
    'Health Hazard',
    'Others'
  ];
  
  const urgencies = ['All', 'Low', 'Medium', 'High', 'Critical'];

  const handleVote = (id: string, type: 'up' | 'down') => {
    setReports(prev => prev.map(report => {
      if (report.id !== id) return report;
      
      const currentVote = report.userVote;
      let newUpvotes = report.upvotes;
      let newDownvotes = report.downvotes;
      let newVote: 'up' | 'down' | undefined = type;

      // If clicking same vote, toggle off
      if (currentVote === type) {
        newVote = undefined;
        if (type === 'up') newUpvotes--;
        else newDownvotes--;
      } 
      // If switching vote
      else if (currentVote) {
         if (type === 'up') {
           newUpvotes++;
           newDownvotes--;
         } else {
           newUpvotes--;
           newDownvotes++;
         }
      } 
      // If new vote
      else {
        if (type === 'up') newUpvotes++;
        else newDownvotes++;
      }

      return {
        ...report,
        upvotes: newUpvotes,
        downvotes: newDownvotes,
        userVote: newVote
      };
    }));
  };

  const filteredReports = useMemo(() => {
    let result = [...reports];

    if (filterCategory !== 'All') {
      result = result.filter(r => r.category === filterCategory);
    }
    if (filterUrgency !== 'All') {
      result = result.filter(r => r.urgency === filterUrgency);
    }

    // Sorting
    if (sortBy === 'Recent') {
      result.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    } else if (sortBy === 'Upvoted') {
      result.sort((a, b) => b.upvotes - a.upvotes);
    } else if (sortBy === 'Critical') {
      const urgencyMap = { 'Low': 0, 'Medium': 1, 'High': 2, 'Critical': 3 };
      result.sort((a, b) => urgencyMap[b.urgency] - urgencyMap[a.urgency]);
    }

    return result;
  }, [reports, filterCategory, filterUrgency, sortBy]);

  const getUrgencyColor = (level: string) => {
    switch (level) {
      case 'Low': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800';
      case 'High': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800';
      case 'Critical': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-20">
      {/* Sticky Header Filter Bar */}
      <div className="sticky top-20 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-y border-slate-200 dark:border-slate-800 mb-6 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
             <div className="flex items-center gap-4 w-full md:w-auto">
               <button onClick={onBack} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                 <ArrowLeft size={20} className="text-slate-600 dark:text-slate-300" />
               </button>
               <h1 className="text-xl font-bold text-slate-800 dark:text-white">Community Feed</h1>
             </div>

             <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 custom-scrollbar">
                <div className="relative group">
                    <select 
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="appearance-none bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 py-2 pl-4 pr-10 rounded-full text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
                    >
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <Filter size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>

                <div className="relative group">
                    <select 
                      value={filterUrgency}
                      onChange={(e) => setFilterUrgency(e.target.value)}
                      className="appearance-none bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 py-2 pl-4 pr-10 rounded-full text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
                    >
                        <option value="All">All Urgencies</option>
                        {urgencies.filter(u => u !== 'All').map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                    <AlertTriangle size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>

                <div className="relative group">
                    <select 
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="appearance-none bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 py-2 pl-4 pr-10 rounded-full text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
                    >
                        <option value="Recent">Most Recent</option>
                        <option value="Upvoted">Most Upvoted</option>
                        <option value="Critical">Critical First</option>
                    </select>
                    <ArrowUpDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Feed Container */}
      <div className="max-w-xl mx-auto px-4 space-y-6">
        {filteredReports.map((report) => (
          <div key={report.id} className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden animate-in slide-in-from-bottom-5 duration-500">
            
            {/* Card Header */}
            <div className="p-4 flex justify-between items-start">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
                   <Shield size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{report.anonymousName}</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    <span className="flex items-center gap-1">
                       <Clock size={10} />
                       {report.displayTime}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                       <MapPin size={10} />
                       {report.location}
                    </span>
                  </div>
                </div>
              </div>
              <div className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${getUrgencyColor(report.urgency)}`}>
                 {report.urgency}
              </div>
            </div>

            {/* Content */}
            <div className="px-4 pb-3">
               <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{report.title}</h2>
               <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{report.description}</p>
            </div>

            {/* Image */}
            <div className="relative w-full aspect-video bg-slate-100 dark:bg-slate-800">
              <img 
                src={report.image} 
                alt={report.title} 
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-semibold border border-white/20">
                {report.category}
              </div>
            </div>

            {/* Action Bar */}
            <div className="p-2 grid grid-cols-2 border-t border-slate-100 dark:border-slate-800">
               <button 
                 onClick={() => handleVote(report.id, 'up')}
                 className={`flex items-center justify-center gap-2 py-2 rounded-xl transition-all active:scale-95 ${
                    report.userVote === 'up' 
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-bold' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                 }`}
               >
                 <ThumbsUp size={18} className={report.userVote === 'up' ? 'fill-current' : ''} />
                 <span className="text-sm">{report.upvotes}</span>
               </button>

               <button 
                 onClick={() => handleVote(report.id, 'down')}
                 className={`flex items-center justify-center gap-2 py-2 rounded-xl transition-all active:scale-95 ${
                    report.userVote === 'down' 
                    ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-bold' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                 }`}
               >
                 <ThumbsDown size={18} className={report.userVote === 'down' ? 'fill-current' : ''} />
                 <span className="text-sm">{report.downvotes}</span>
               </button>
            </div>
          </div>
        ))}
        
        {filteredReports.length === 0 && (
            <div className="text-center py-20">
                <div className="inline-block p-4 rounded-full bg-slate-100 dark:bg-slate-800 mb-4">
                    <Search className="text-slate-400" size={32} />
                </div>
                <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No reports found</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Try adjusting your filters.</p>
            </div>
        )}

        <div className="text-center pt-8 pb-10">
           <p className="text-slate-400 dark:text-slate-600 text-xs uppercase tracking-widest font-bold">End of Feed</p>
        </div>
      </div>
    </div>
  );
};

export default TrackFeedPage;
