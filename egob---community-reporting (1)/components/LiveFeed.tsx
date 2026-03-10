import React from 'react';
import { Clock, CheckCircle2, AlertCircle, Loader2, ArrowRight } from 'lucide-react';

const recentReports = [
  { id: '8821', type: 'Broken Streetlight', loc: 'Rizal Ave, Purok 4', status: 'Resolved', time: '2 hrs ago', icon: <CheckCircle2 className="text-green-500" /> },
  { id: '8822', type: 'Uncollected Garbage', loc: 'Main St. Corner 5th', status: 'In Progress', time: '15 mins ago', icon: <Loader2 className="text-blue-500 animate-spin" /> },
  { id: '8823', type: 'Pothole Hazard', loc: 'Jupiter Street', status: 'Submitted', time: 'Just now', icon: <AlertCircle className="text-orange-500" /> },
  { id: '8824', type: 'Water Leak', loc: 'Mabini Street', status: 'Resolved', time: 'Yesterday', icon: <CheckCircle2 className="text-green-500" /> },
  { id: '8825', type: 'Illegal Parking', loc: 'School Zone A', status: 'In Progress', time: '3 hrs ago', icon: <Loader2 className="text-blue-500 animate-spin" /> },
];

const LiveFeed: React.FC = () => {
  return (
    <section id="track" className="py-16 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="max-w-2xl">
            <h2 className="text-sm font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest mb-3">Live Pulse</h2>
            <h3 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">Neighborhood Watch</h3>
            <p className="text-slate-600 dark:text-slate-400 text-lg font-light">
              Real-time transparency. See what's being fixed in your area right now.
            </p>
          </div>
          <button className="glass-panel px-6 py-3 rounded-full text-brand-600 dark:text-brand-400 font-bold flex items-center gap-2 hover:bg-white dark:hover:bg-slate-800 transition-colors">
            Full Map View <ArrowRight size={18} />
          </button>
        </div>

        <div className="glass-panel rounded-[2rem] p-2 md:p-4 shadow-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="border-b border-slate-200/50 dark:border-slate-700/50">
                        <th className="p-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">ID</th>
                        <th className="p-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Issue</th>
                        <th className="p-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider hidden md:table-cell">Location</th>
                        <th className="p-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Status</th>
                        <th className="p-4 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-right">Time</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
                    {recentReports.map((report) => (
                        <tr key={report.id} className="hover:bg-white/40 dark:hover:bg-slate-800/40 transition-colors group cursor-pointer">
                            <td className="p-4 font-mono text-xs font-semibold text-slate-500 dark:text-slate-400 group-hover:text-brand-600 dark:group-hover:text-brand-400">#{report.id}</td>
                            <td className="p-4 font-bold text-slate-800 dark:text-slate-200 text-sm">{report.type}</td>
                            <td className="p-4 text-slate-500 dark:text-slate-400 text-sm hidden md:table-cell">{report.loc}</td>
                            <td className="p-4">
                                <div className="flex items-center gap-2">
                                    <div className="p-1.5 rounded-full bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700">
                                        {React.cloneElement(report.icon as React.ReactElement<any>, { size: 14 })}
                                    </div>
                                    <span className={`text-xs font-bold ${
                                        report.status === 'Resolved' ? 'text-green-600 dark:text-green-400' :
                                        report.status === 'In Progress' ? 'text-blue-600 dark:text-blue-400' : 'text-orange-500 dark:text-orange-400'
                                    }`}>
                                        {report.status}
                                    </span>
                                </div>
                            </td>
                            <td className="p-4 text-right text-xs text-slate-400 font-medium">
                                {report.time}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
          <div className="p-4 text-center border-t border-slate-200/50 dark:border-slate-700/50 bg-white/30 dark:bg-slate-900/30 backdrop-blur-sm rounded-b-[1.5rem]">
             <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                System Live
             </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LiveFeed;