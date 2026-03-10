import React, { useState } from 'react';
import { MapPin, Filter, Navigation, Layers, AlertTriangle, Construction, Zap, Trash2, Shield, Search, X, ChevronRight, Info, LocateFixed } from 'lucide-react';

interface MapPinData {
  id: string;
  type: 'Hazard' | 'Project' | 'Report' | 'Facility';
  category: string;
  lat: number; // Percentage from top
  lng: number; // Percentage from left
  title: string;
  desc: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  icon: React.ReactNode;
}

const MAP_PINS: MapPinData[] = [
  {
    id: 'p1',
    type: 'Hazard',
    category: 'Flooding',
    lat: 30,
    lng: 45,
    title: 'Clogged Drainage',
    desc: 'Water rising quickly during heavy rain.',
    status: 'Open',
    icon: <AlertTriangle size={16} className="text-white" />
  },
  {
    id: 'p2',
    type: 'Report',
    category: 'Sanitation',
    lat: 55,
    lng: 60,
    title: 'Uncollected Garbage',
    desc: 'Pile up at corner of 5th Ave.',
    status: 'In Progress',
    icon: <Trash2 size={16} className="text-white" />
  },
  {
    id: 'p3',
    type: 'Project',
    category: 'Infrastructure',
    lat: 20,
    lng: 25,
    title: 'Road Widening',
    desc: 'Ongoing construction. Expect delays.',
    status: 'In Progress',
    icon: <Construction size={16} className="text-white" />
  },
  {
    id: 'p4',
    type: 'Report',
    category: 'Lighting',
    lat: 70,
    lng: 35,
    title: 'Broken Streetlight',
    desc: 'Dark area, potential safety risk.',
    status: 'Open',
    icon: <Zap size={16} className="text-white" />
  },
  {
    id: 'p5',
    type: 'Facility',
    category: 'Safety',
    lat: 40,
    lng: 80,
    title: 'Barangay Outpost',
    desc: '24/7 Security Assistance.',
    status: 'Resolved',
    icon: <Shield size={16} className="text-white" />
  }
];

const FILTERS = ['All', 'Hazard', 'Project', 'Report', 'Facility'];

const CommunityMapPage: React.FC<{ onAction: (action: string) => void }> = ({ onAction }) => {
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedPin, setSelectedPin] = useState<MapPinData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPins = MAP_PINS.filter(pin => {
    const matchesFilter = activeFilter === 'All' || pin.type === activeFilter;
    const matchesSearch = pin.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          pin.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getPinColor = (type: string) => {
    switch (type) {
      case 'Hazard': return 'bg-red-500 shadow-red-500/40';
      case 'Project': return 'bg-blue-500 shadow-blue-500/40';
      case 'Report': return 'bg-orange-500 shadow-orange-500/40';
      case 'Facility': return 'bg-emerald-500 shadow-emerald-500/40';
      default: return 'bg-slate-500 shadow-slate-500/40';
    }
  };

  return (
    <div className="pt-24 md:pt-32 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto h-[calc(100vh-80px)] min-h-[800px] flex flex-col gap-6 mb-24">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-2">
        <div>
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
            Community Map
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            Real-time visualization of reports, projects, and hazard zones.
          </p>
        </div>
        <div className="flex gap-2">
           <button className="bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-xl font-bold text-sm shadow-sm border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-2">
              <Layers size={16} /> Layers
           </button>
           <button 
              onClick={() => onAction('Report an Issue')}
              className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 rounded-xl font-bold text-sm shadow-lg shadow-brand-500/20 transition-all flex items-center gap-2"
           >
              <MapPin size={16} /> Report Here
           </button>
        </div>
      </div>

      {/* Main Map Interface */}
      <div className="flex-1 flex flex-col lg:flex-row gap-6 relative">
        
        {/* Map Container */}
        <div className="flex-1 relative rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/40 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 group">
            
            {/* Mock Map Background */}
            <div className="absolute inset-0 bg-[#e5e7eb] dark:bg-[#1e293b]">
                {/* Simplified Grid Pattern to simulate map */}
                <div className="absolute inset-0 opacity-10 dark:opacity-20 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                
                {/* Roads/Features (CSS Art) */}
                <div className="absolute top-0 left-[30%] w-[40px] h-full bg-white dark:bg-slate-800 border-x border-slate-300 dark:border-slate-700 transform -skew-x-12"></div>
                <div className="absolute top-[40%] left-0 w-full h-[30px] bg-white dark:bg-slate-800 border-y border-slate-300 dark:border-slate-700 transform skew-y-6"></div>
                <div className="absolute top-[20%] right-[20%] w-[100px] h-[100px] rounded-full bg-green-200/50 dark:bg-green-900/20 border border-green-300/50"></div>
                
                {/* Interactive Pins */}
                {filteredPins.map((pin) => (
                    <button
                        key={pin.id}
                        onClick={() => setSelectedPin(pin)}
                        className={`absolute w-10 h-10 -ml-5 -mt-10 rounded-full flex items-center justify-center text-white shadow-lg transition-all duration-300 hover:scale-125 hover:z-50 ${getPinColor(pin.type)} ${selectedPin?.id === pin.id ? 'scale-125 z-40 ring-4 ring-white/50' : 'z-30'}`}
                        style={{ top: `${pin.lat}%`, left: `${pin.lng}%` }}
                    >
                        {pin.icon}
                        {/* Pulse effect for open issues */}
                        {pin.status === 'Open' && (
                            <span className="absolute -inset-1 rounded-full bg-inherit opacity-40 animate-ping"></span>
                        )}
                    </button>
                ))}
            </div>

            {/* Map Controls Overlay */}
            <div className="absolute top-6 left-6 right-6 flex flex-col sm:flex-row justify-between gap-4 pointer-events-none">
                {/* Search */}
                <div className="pointer-events-auto relative max-w-xs w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Search map..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 dark:border-slate-700 text-sm font-medium outline-none focus:ring-2 focus:ring-brand-500"
                    />
                </div>

                {/* Filters */}
                <div className="pointer-events-auto flex gap-2 overflow-x-auto pb-2 sm:pb-0 max-w-full custom-scrollbar">
                    {FILTERS.map(filter => (
                        <button
                            key={filter}
                            onClick={() => setActiveFilter(filter)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold shadow-lg backdrop-blur-md transition-all whitespace-nowrap ${
                                activeFilter === filter 
                                ? 'bg-brand-600 text-white scale-105' 
                                : 'bg-white/90 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
                            }`}
                        >
                            {filter}
                        </button>
                    ))}
                </div>
            </div>

            {/* Zoom Controls (Dummy) */}
            <div className="absolute bottom-6 right-6 flex flex-col gap-2 pointer-events-auto">
                 <button className="w-10 h-10 bg-white/90 dark:bg-slate-800/90 backdrop-blur rounded-xl shadow-lg flex items-center justify-center text-slate-700 dark:text-white hover:bg-white dark:hover:bg-slate-700 font-bold text-xl">+</button>
                 <button className="w-10 h-10 bg-white/90 dark:bg-slate-800/90 backdrop-blur rounded-xl shadow-lg flex items-center justify-center text-slate-700 dark:text-white hover:bg-white dark:hover:bg-slate-700 font-bold text-xl">-</button>
                 <button className="w-10 h-10 bg-white/90 dark:bg-slate-800/90 backdrop-blur rounded-xl shadow-lg flex items-center justify-center text-brand-600 dark:text-brand-400 hover:bg-white dark:hover:bg-slate-700 mt-2">
                    <LocateFixed size={20} />
                 </button>
            </div>

            {/* Selected Pin Card (Mobile Overlay) */}
            {selectedPin && (
                <div className="absolute bottom-6 left-6 right-16 lg:hidden pointer-events-auto animate-in slide-in-from-bottom-5">
                    <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl p-4 rounded-3xl shadow-2xl border border-white/20 dark:border-slate-700">
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${getPinColor(selectedPin.type)}`}>
                                    {selectedPin.icon}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900 dark:text-white text-sm">{selectedPin.title}</h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{selectedPin.category}</p>
                                </div>
                            </div>
                            <button onClick={() => setSelectedPin(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                                <X size={18} />
                            </button>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mb-3">{selectedPin.desc}</p>
                        <div className="flex justify-between items-center">
                            <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${selectedPin.status === 'Open' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                                {selectedPin.status}
                            </span>
                            <button className="text-xs font-bold text-brand-600 flex items-center gap-1">View Details <ChevronRight size={14}/></button>
                        </div>
                    </div>
                </div>
            )}
        </div>

        {/* Sidebar Info Panel (Desktop) */}
        <div className="hidden lg:flex w-80 flex-col gap-4">
            {selectedPin ? (
                <div className="glass-panel p-6 rounded-[2rem] border border-white/60 dark:border-slate-700 shadow-xl animate-in slide-in-from-right-5">
                    <button onClick={() => setSelectedPin(null)} className="mb-4 flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-brand-600 transition-colors">
                        <ChevronRight className="rotate-180" size={14} /> Back to List
                    </button>
                    
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg ${getPinColor(selectedPin.type)}`}>
                        {React.cloneElement(selectedPin.icon as React.ReactElement<any>, { size: 32 })}
                    </div>
                    
                    <span className="inline-block px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
                        {selectedPin.type} • {selectedPin.category}
                    </span>
                    
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{selectedPin.title}</h2>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                        {selectedPin.desc}
                    </p>
                    
                    <div className="space-y-3">
                         <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                             <span className="text-xs font-semibold text-slate-400">Status</span>
                             <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{selectedPin.status}</span>
                         </div>
                         <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                             <span className="text-xs font-semibold text-slate-400">Coordinates</span>
                             <span className="text-xs font-bold text-slate-700 dark:text-slate-200">14.5995° N, 120.9842° E</span>
                         </div>
                    </div>
                    
                    <button className="w-full mt-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-3 rounded-xl font-bold shadow-lg hover:scale-[1.02] transition-transform">
                        Detailed Report
                    </button>
                </div>
            ) : (
                <div className="glass-panel p-6 rounded-[2rem] h-full flex flex-col border border-white/60 dark:border-slate-700 shadow-xl">
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <Info size={18} className="text-brand-500" />
                        Zone Analytics
                    </h3>
                    
                    <div className="space-y-4 mb-6">
                        <div className="bg-white/50 dark:bg-slate-800/50 p-4 rounded-2xl border border-white/50 dark:border-slate-700">
                            <div className="text-xs font-bold text-slate-400 uppercase mb-1">Active Hazards</div>
                            <div className="text-2xl font-black text-slate-900 dark:text-white">12</div>
                            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2">
                                <div className="bg-red-500 w-[60%] h-full rounded-full"></div>
                            </div>
                        </div>
                        <div className="bg-white/50 dark:bg-slate-800/50 p-4 rounded-2xl border border-white/50 dark:border-slate-700">
                            <div className="text-xs font-bold text-slate-400 uppercase mb-1">Pending Cleanups</div>
                            <div className="text-2xl font-black text-slate-900 dark:text-white">8</div>
                            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2">
                                <div className="bg-orange-500 w-[40%] h-full rounded-full"></div>
                            </div>
                        </div>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-3">Nearby Items</h3>
                    <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                        {filteredPins.map(pin => (
                            <div 
                                key={pin.id}
                                onClick={() => setSelectedPin(pin)}
                                className="group flex items-center gap-3 p-3 rounded-xl hover:bg-white/80 dark:hover:bg-slate-800/80 cursor-pointer transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-700"
                            >
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs shadow-sm ${getPinColor(pin.type)}`}>
                                    {pin.icon}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm truncate">{pin.title}</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{pin.category}</p>
                                </div>
                                <ChevronRight size={14} className="text-slate-300 group-hover:text-brand-500" />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default CommunityMapPage;