
import React, { useState, useRef, useEffect } from 'react';
import { X, Camera, MapPin, Upload, Search, Filter, AlertTriangle, CheckCircle2, Clock, ChevronRight, Navigation, MoreHorizontal, ThumbsUp, MessageCircle, Loader2, ShieldAlert, KeyRound, Lock, FileCheck, RefreshCw, ScanFace, Building2, Construction, Leaf, ChevronDown, Check, Globe, Map as MapIcon, Crosshair, Maximize2 } from 'lucide-react';
import { uploadReportImage, createReport, resubmitVerification } from '../services/reportService';
import { auth, db } from '../services/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { Map as GLMap, NavigationControl, Marker } from 'maplibre-gl';

interface ActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: string | null;
  user?: { uid: string; name: string; role: string; verificationStatus?: string } | null;
}

// Data Structure for Rich Categories
const REPORT_CATEGORIES = [
  {
    id: 'gov',
    label: 'Governance & Public Services',
    icon: Building2,
    color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20',
    items: ["Corruption", "Abuse of Authority", "Public Service Delay", "Misuse of Funds", "Bribery"]
  },
  {
    id: 'safe',
    label: 'Safety & Security',
    icon: ShieldAlert,
    color: 'text-red-500 bg-red-50 dark:bg-red-900/20',
    items: ["Crime-related", "Domestic Violence (VAWCC)", "Child Protection", "Public Disturbance", "Illegal Activities"]
  },
  {
    id: 'infra',
    label: 'Infrastructure & Utilities',
    icon: Construction,
    color: 'text-orange-500 bg-orange-50 dark:bg-orange-900/20',
    items: ["Road Damage", "Flooding / Drainage", "Power Outage", "Water Supply Issue", "Public Facility Damage"]
  },
  {
    id: 'env',
    label: 'Environment & Health',
    icon: Globe, // or Leaf
    color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20',
    items: ["Illegal Dumping", "Pollution", "Health Hazard", "Sanitation Issues"]
  },
  {
    id: 'other',
    label: 'Other Concerns',
    icon: MoreHorizontal,
    color: 'text-slate-500 bg-slate-50 dark:bg-slate-800',
    items: ["Others"]
  }
];

const ReportForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [uploading, setUploading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // Map State - Default to true to make it "first"
  const [showMap, setShowMap] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<GLMap | null>(null);
  const markerInstance = useRef<Marker | null>(null);
  
  // Custom Dropdown State
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Road Damage', 
    location: '',
    description: '',
    urgency: 'Medium' as const
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsCategoryOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Initialize Map
  useEffect(() => {
    let timeoutId: any;

    if (showMap && mapContainer.current && !mapInstance.current) {
        // Default to Manila/Philippines roughly if no geo
        const defaultCenter: [number, number] = [121.0423, 14.5509]; 

        // Delay initialization slightly to ensure modal transition finishes and container has dimensions
        timeoutId = setTimeout(() => {
            if (!mapContainer.current) return;

            try {
                mapInstance.current = new GLMap({
                    container: mapContainer.current,
                    style: 'https://tiles.openfreemap.org/styles/liberty',
                    center: defaultCenter,
                    zoom: 13,
                    attributionControl: false // Simplified UI
                });

                // Ensure map resizes correctly after load to prevent black screen
                mapInstance.current.on('load', () => {
                    mapInstance.current?.resize();
                });

                // Add navigation controls
                mapInstance.current.addControl(new NavigationControl(), 'top-right');

                // Handle Map Click
                mapInstance.current.on('click', async (e: any) => {
                    const { lng, lat } = e.lngLat;
                    
                    // Move/Create marker
                    if (!markerInstance.current) {
                        markerInstance.current = new Marker({ color: '#ef4444' })
                            .setLngLat([lng, lat])
                            .addTo(mapInstance.current!);
                    } else {
                        markerInstance.current.setLngLat([lng, lat]);
                    }

                    // Reverse Geocode (Nominatim)
                    try {
                        setFormData(prev => ({...prev, location: "Fetching address..."}));
                        
                        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
                        const data = await res.json();
                        
                        if (data.display_name) {
                            const addr = data.address || {};
                            const shortAddr = [
                                addr.road || addr.pedestrian || addr.building,
                                addr.suburb || addr.neighbourhood || addr.village || addr.city_district,
                                addr.city || addr.town
                            ].filter(Boolean).join(", ");

                            setFormData(prev => ({...prev, location: shortAddr || data.display_name}));
                        } else {
                            setFormData(prev => ({...prev, location: `${lat.toFixed(5)}, ${lng.toFixed(5)}`}));
                        }
                    } catch (err) {
                        console.error("Geocoding error", err);
                        setFormData(prev => ({...prev, location: `${lat.toFixed(5)}, ${lng.toFixed(5)}`}));
                    }
                });

                // Try to get user location
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition((pos) => {
                        const { latitude, longitude } = pos.coords;
                        if(mapInstance.current) {
                            mapInstance.current.flyTo({ center: [longitude, latitude], zoom: 15 });
                        }
                    }, (error) => {
                        console.warn("Geolocation failed", error);
                    });
                }
            } catch (error) {
                console.error("Error initializing map:", error);
                setMapError("Map unavailable. Please enter location manually.");
            }
        }, 300); // 300ms delay for modal animation
    }

    // Cleanup
    return () => {
        clearTimeout(timeoutId);
        if (!showMap && mapInstance.current) {
            mapInstance.current.remove();
            mapInstance.current = null;
            markerInstance.current = null;
        }
    };
  }, [showMap]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      alert("Please upload a photo as evidence.");
      return;
    }

    try {
      setUploading(true);
      const imageUrl = await uploadReportImage(imageFile);
      await createReport({
        ...formData,
        imageUrl
      });
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to submit report. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // Helper to get current icon
  const getCurrentCategoryIcon = () => {
    const group = REPORT_CATEGORIES.find(g => g.items.includes(formData.category));
    if (group) return <group.icon size={16} className={group.color.split(' ')[0]} />;
    return <AlertTriangle size={16} className="text-slate-400" />;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
      
      {/* Upload Area - Updated to use object-contain for full image visibility */}
      <div 
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-[1.5rem] p-1 text-center hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer overflow-hidden group flex flex-col items-center justify-center relative bg-slate-50/30 dark:bg-slate-800/20 ${imagePreview ? 'h-64 md:h-80 bg-black/5 dark:bg-black/40' : 'h-40 md:h-52'}`}
      >
        {imagePreview ? (
          <>
            <img src={imagePreview} className="w-full h-full object-contain rounded-[1.2rem]" />
            <div className="absolute bottom-3 right-3 bg-black/50 text-white p-2 rounded-full backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 size={16} />
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 md:w-14 md:h-14 bg-brand-50 dark:bg-slate-700/50 rounded-full flex items-center justify-center mb-1 text-brand-600 dark:text-brand-400 group-hover:scale-110 transition-transform">
              <Camera size={20} className="md:w-6 md:h-6" />
            </div>
            <h3 className="text-xs md:text-sm font-bold text-slate-700 dark:text-slate-200">Tap to add photo</h3>
            <p className="text-[10px] md:text-xs text-slate-400">Required evidence</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 relative">
        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Subject</label>
          <input 
            type="text" 
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
            placeholder="What's the issue?"
            required
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-sm font-medium focus:ring-2 focus:ring-brand-500 outline-none transition-all"
          />
        </div>

        {/* Custom Category Select */}
        <div ref={dropdownRef} className="relative">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Category</label>
          
          {/* Trigger Button */}
          <button 
            type="button"
            onClick={() => setIsCategoryOpen(!isCategoryOpen)}
            className="w-full flex items-center justify-between bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-sm font-medium focus:ring-2 focus:ring-brand-500 outline-none transition-all text-left"
          >
            <div className="flex items-center gap-3 truncate">
                {getCurrentCategoryIcon()}
                <span className="truncate text-slate-800 dark:text-slate-200">{formData.category}</span>
            </div>
            <ChevronDown size={16} className={`text-slate-400 transition-transform ${isCategoryOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Custom Dropdown Menu */}
          {isCategoryOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl z-50 max-h-[300px] overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-top-2 duration-200">
               <div className="p-2 space-y-4">
                  {REPORT_CATEGORIES.map((group) => (
                    <div key={group.id}>
                       <div className="px-3 py-2 flex items-center gap-2 mb-1 sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm z-10">
                          <div className={`p-1.5 rounded-md ${group.color}`}>
                             <group.icon size={14} />
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{group.label}</span>
                       </div>
                       <div className="grid grid-cols-1 gap-1">
                          {group.items.map((item) => (
                             <button
                                key={item}
                                type="button"
                                onClick={() => {
                                   setFormData({...formData, category: item});
                                   setIsCategoryOpen(false);
                                }}
                                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-colors ${
                                   formData.category === item 
                                   ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300' 
                                   : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                                }`}
                             >
                                {item}
                                {formData.category === item && <Check size={16} className="text-brand-600 dark:text-brand-400" />}
                             </button>
                          ))}
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          )}
        </div>
      </div>

      {/* Location */}
      <div>
        <div className="flex justify-between items-center mb-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Location</label>
            <button 
                type="button" 
                onClick={() => setShowMap(!showMap)}
                className={`text-[10px] font-bold flex items-center gap-1 ${showMap ? 'text-brand-600' : 'text-slate-400 hover:text-brand-500'}`}
            >
                <MapIcon size={12} /> {showMap ? 'Hide Map' : 'Select on Map'}
            </button>
        </div>
        
        {/* Map Container - Made much bigger as requested */}
        {showMap && (
            <div className="relative mb-3 w-full h-64 md:h-80 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-inner">
                {mapError ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-400">
                        <AlertTriangle size={32} className="mb-2" />
                        <p className="text-xs">{mapError}</p>
                        <button onClick={() => setShowMap(false)} className="mt-4 text-xs font-bold text-brand-600">Close Map</button>
                    </div>
                ) : (
                    <>
                        <div ref={mapContainer} className="w-full h-full bg-slate-100 dark:bg-slate-800" />
                        <div className="absolute top-3 left-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur px-3 py-1.5 rounded-lg text-[10px] font-bold shadow-sm pointer-events-none z-10 text-slate-600 dark:text-slate-300">
                            Click map to set location
                        </div>
                        <button 
                            type="button"
                            className="absolute bottom-3 right-3 bg-white dark:bg-slate-800 p-2 rounded-lg shadow-md z-10 hover:bg-slate-50 dark:hover:bg-slate-700"
                            onClick={() => {
                                if (navigator.geolocation && mapInstance.current) {
                                    navigator.geolocation.getCurrentPosition((pos) => {
                                        mapInstance.current?.flyTo({ center: [pos.coords.longitude, pos.coords.latitude], zoom: 15 });
                                    });
                                }
                            }}
                            title="Current Location"
                        >
                            <Crosshair size={16} className="text-slate-600 dark:text-slate-300" />
                        </button>
                    </>
                )}
            </div>
        )}

        <div className="relative">
            <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input 
                type="text" 
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                placeholder="Street name or landmark"
                required
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-11 pr-4 py-3.5 text-sm font-medium focus:ring-2 focus:ring-brand-500 outline-none transition-all"
            />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Description</label>
        <textarea 
          rows={3} 
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          placeholder="Describe the issue in detail..."
          required
          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-sm font-medium focus:ring-2 focus:ring-brand-500 outline-none resize-none transition-all"
        ></textarea>
      </div>

      <button 
        disabled={uploading}
        className="w-full bg-brand-600 hover:bg-brand-700 disabled:bg-slate-400 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-xl shadow-brand-500/20 active:scale-95 text-base mt-2"
      >
        {uploading ? <Loader2 className="animate-spin" size={20} /> : "Submit Report"}
      </button>
    </form>
  );
};

const UpdatePinForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [currentPin, setCurrentPin] = useState('');
    const [newPin, setNewPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        if (newPin.length < 4 || newPin.length > 6) {
            setError("New PIN must be 4-6 digits.");
            setLoading(false);
            return;
        }
        if (newPin !== confirmPin) {
            setError("New PINs do not match.");
            setLoading(false);
            return;
        }

        try {
            const user = auth.currentUser;
            if (!user) throw new Error("No user found");

            const userRef = doc(db, "users", user.uid);
            const userDoc = await getDoc(userRef);
            
            if (userDoc.exists()) {
                const data = userDoc.data() as any;
                if (data.securityPin !== currentPin) {
                    setError("Current PIN is incorrect.");
                    setLoading(false);
                    return;
                }

                await updateDoc(userRef, { securityPin: newPin });
                alert("Security PIN updated successfully.");
                onClose();
            } else {
                throw new Error("User profile not found");
            }
        } catch (e: any) {
            console.error(e);
            setError("Failed to update PIN.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex justify-center mb-4">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400">
                    <KeyRound size={24} />
                </div>
            </div>
            
            <div className="space-y-3">
                <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Current PIN</label>
                    <input 
                        type="password" 
                        value={currentPin}
                        onChange={(e) => {
                            if (/^\d*$/.test(e.target.value)) setCurrentPin(e.target.value);
                        }}
                        maxLength={6}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-center font-bold tracking-widest focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">New PIN (4-6 Digits)</label>
                    <input 
                        type="password" 
                        value={newPin}
                        onChange={(e) => {
                            if (/^\d*$/.test(e.target.value)) setNewPin(e.target.value);
                        }}
                        maxLength={6}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-center font-bold tracking-widest focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Confirm New PIN</label>
                    <input 
                        type="password" 
                        value={confirmPin}
                        onChange={(e) => {
                            if (/^\d*$/.test(e.target.value)) setConfirmPin(e.target.value);
                        }}
                        maxLength={6}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-center font-bold tracking-widest focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
            </div>

            {error && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-bold rounded-xl flex items-center gap-2">
                    <AlertTriangle size={14} /> {error}
                </div>
            )}

            <button 
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20 active:scale-95 text-sm"
            >
                {loading ? <Loader2 className="animate-spin" size={18} /> : "Update PIN"}
            </button>
        </form>
    );
};

const ResubmitVerificationForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [loading, setLoading] = useState(false);
    const [idType, setIdType] = useState("National ID");
    const [idFront, setIdFront] = useState<File | null>(null);
    const [idBack, setIdBack] = useState<File | null>(null);
    const [selfie, setSelfie] = useState<File | null>(null);

    const frontRef = useRef<HTMLInputElement>(null);
    const backRef = useRef<HTMLInputElement>(null);
    const selfieRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: (f: File | null) => void) => {
        if (e.target.files?.[0]) setter(e.target.files[0]);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!idFront || !idBack || !selfie) {
            alert("Please upload all required photos.");
            return;
        }

        setLoading(true);
        try {
            const user = auth.currentUser;
            if (!user) throw new Error("No user session");
            
            await resubmitVerification(user.uid, idType, idFront, idBack, selfie);
            alert("Verification submitted successfully!");
            onClose();
        } catch (e) {
            console.error(e);
            alert("Failed to resubmit verification.");
        } finally {
            setLoading(false);
        }
    };

    const ID_TYPES = ["National ID", "Driver's License", "Passport", "UMID", "Voter's ID", "PhilHealth ID"];

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-xl text-xs text-orange-800 dark:text-orange-200 mb-4">
                <p className="font-bold flex items-center gap-2 mb-1"><AlertTriangle size={14}/> Submission Rejected</p>
                <p>Please ensure your photos are clear, legible, and match the selected ID type. Avoid glare and ensure the entire card is visible.</p>
            </div>

            <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">ID Type</label>
                <select value={idType} onChange={e => setIdType(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-brand-500">
                    {ID_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div onClick={() => frontRef.current?.click()} className={`aspect-[3/2] rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${idFront ? 'border-green-500 bg-green-50' : 'border-slate-300 hover:bg-slate-50'}`}>
                    <input type="file" ref={frontRef} className="hidden" accept="image/*" onChange={e => handleFileChange(e, setIdFront)} />
                    {idFront ? <CheckCircle2 className="text-green-500" size={24} /> : <FileCheck className="text-slate-400" size={24} />}
                    <span className="text-[10px] font-bold text-slate-500 mt-1">Front ID</span>
                </div>
                <div onClick={() => backRef.current?.click()} className={`aspect-[3/2] rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${idBack ? 'border-green-500 bg-green-50' : 'border-slate-300 hover:bg-slate-50'}`}>
                    <input type="file" ref={backRef} className="hidden" accept="image/*" onChange={e => handleFileChange(e, setIdBack)} />
                    {idBack ? <CheckCircle2 className="text-green-500" size={24} /> : <RefreshCw className="text-slate-400" size={24} />}
                    <span className="text-[10px] font-bold text-slate-500 mt-1">Back ID</span>
                </div>
            </div>

            <div onClick={() => selfieRef.current?.click()} className={`w-full py-3 rounded-xl border-2 border-dashed flex items-center justify-center gap-3 cursor-pointer transition-all ${selfie ? 'border-green-500 bg-green-50' : 'border-slate-300 hover:bg-slate-50'}`}>
                <input type="file" ref={selfieRef} className="hidden" accept="image/*" onChange={e => handleFileChange(e, setSelfie)} />
                {selfie ? <CheckCircle2 className="text-green-500" size={20} /> : <ScanFace className="text-slate-400" size={20} />}
                <span className="text-xs font-bold text-slate-500">{selfie ? 'Selfie Added' : 'Take Selfie holding ID'}</span>
            </div>

            <button type="submit" disabled={loading} className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-brand-500/20 active:scale-95 text-sm mt-2">
                {loading ? <Loader2 className="animate-spin" size={18} /> : "Resubmit Verification"}
            </button>
        </form>
    );
};

const VerificationBlocked: React.FC<{ status?: string }> = ({ status }) => (
    <div className="flex flex-col items-center justify-center py-10 text-center px-4">
        <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-6 shadow-xl ${
            status === 'verified' ? 'bg-emerald-100 text-emerald-600' :
            status === 'rejected' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'
        }`}>
            {status === 'verified' ? <CheckCircle2 size={40} /> : <ShieldAlert size={40} />}
        </div>
        <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">
            {status === 'verified' ? "Identity Verified" : "Verification In Progress"}
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed mb-6">
            {status === 'verified' 
                ? "You have already completed the identity verification process. Thank you for being a verified citizen."
                : status === 'pending'
                ? "You have already submitted your documents. We are currently reviewing your application. You will be notified once there is an update."
                : "To submit official reports, you must first complete the government identity verification process."}
        </p>
        <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300">
            Current Status: <span className="uppercase">{status || 'Unverified'}</span>
        </div>
    </div>
);

const ActionModal: React.FC<ActionModalProps> = ({ isOpen, onClose, type, user }) => {
  if (!isOpen) return null;

  const isVerified = user?.verificationStatus === 'verified';
  const canReport = isVerified || user?.role === 'official'; 
  
  // Make Report modal larger
  const isReportModal = type === 'Report an Issue';
  const widthClass = isReportModal ? 'w-[95%] md:w-full md:max-w-2xl' : 'w-[95%] md:w-full md:max-w-md';

  const renderContent = () => {
      switch(type) {
          case 'Report an Issue':
              return canReport ? <ReportForm onClose={onClose} /> : <VerificationBlocked status={user?.verificationStatus} />;
          case 'Update Security PIN':
              return <UpdatePinForm onClose={onClose} />;
          case 'Resubmit Verification':
              // Block upload if already pending or verified
              if (user?.verificationStatus === 'pending' || user?.verificationStatus === 'verified') {
                  return <VerificationBlocked status={user?.verificationStatus} />;
              }
              // Only show form if rejected or unverified
              return <ResubmitVerificationForm onClose={onClose} />;
          default:
              return <div className="text-center py-20 text-slate-400 text-sm">This feature is coming soon.</div>;
      }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
      <div className={`relative ${widthClass} bg-white dark:bg-slate-900 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 border border-white/20 dark:border-slate-700`}>
        <div className="px-5 py-4 md:px-6 md:py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-10">
          <h2 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white">{type}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500"><X size={20} /></button>
        </div>
        <div className={`flex-1 overflow-y-auto ${isReportModal ? 'p-5 md:p-8' : 'p-5'} bg-white dark:bg-slate-900 custom-scrollbar`}>
           {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default ActionModal;
