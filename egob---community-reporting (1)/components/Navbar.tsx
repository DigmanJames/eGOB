import React, { useState, useEffect } from 'react';
import { Menu, X, ShieldCheck, MessageSquarePlus, Sun, Moon, User, LogOut, ChevronDown } from 'lucide-react';

interface NavbarProps {
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
  onAction: (action: string) => void;
  onNavigateHome?: () => void;
  activePage?: 'home' | 'feed' | 'impact' | 'how-it-works' | 'map' | 'dashboard';
  // Fix: Changed 'admin' to 'official' to match the role type used in App.tsx
  user?: { name: string; role: 'citizen' | 'official' } | null;
  onLogout?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ darkMode, setDarkMode, onAction, onNavigateHome, activePage, user, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', href: '#', action: 'Home' },
    { label: 'Impact', href: '#', action: 'Impact' },
    { label: 'How it Works', href: '#', action: 'How it Works' },
    { label: 'Community Map', href: '#', action: 'Barangay Map' },
  ];

  const handleNavClick = (e: React.MouseEvent, link: { label: string, href: string, action?: string }) => {
    e.preventDefault();
    if (link.action === 'Home' && onNavigateHome) {
      onNavigateHome();
    } else if (link.action) {
      onAction(link.action);
    } else {
      // Handle legacy anchor links if needed
      const element = document.querySelector(link.href);
      element?.scrollIntoView({ behavior: 'smooth' });
    }
    setIsOpen(false);
  };

  const getLinkClasses = (link: { label: string }) => {
    const isActive = (link.label === 'Home' && activePage === 'home') || 
                     (link.label === 'Impact' && activePage === 'impact') ||
                     (link.label === 'How it Works' && activePage === 'how-it-works') ||
                     (link.label === 'Community Map' && activePage === 'map');
    
    const baseClasses = "px-5 py-2.5 rounded-full font-medium transition-all text-sm";
    const activeClasses = "bg-brand-50/80 dark:bg-white/10 text-brand-600 dark:text-brand-400 shadow-sm border border-brand-100/50 dark:border-white/10";
    const inactiveClasses = "text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-white hover:bg-white/40 dark:hover:bg-white/5";

    return `${baseClasses} ${isActive ? activeClasses : inactiveClasses}`;
  };

  const getMobileLinkClasses = (link: { label: string }) => {
    const isActive = (link.label === 'Home' && activePage === 'home') || 
                     (link.label === 'Impact' && activePage === 'impact') ||
                     (link.label === 'How it Works' && activePage === 'how-it-works') ||
                     (link.label === 'Community Map' && activePage === 'map');

    const baseClasses = "block px-4 py-3 rounded-2xl text-base font-medium";
    const activeClasses = "bg-brand-50 dark:bg-slate-800 text-brand-600 dark:text-brand-400";
    const inactiveClasses = "text-slate-600 dark:text-slate-300 hover:text-brand-600 hover:bg-white/50 dark:hover:bg-slate-800/50";

    return `${baseClasses} ${isActive ? activeClasses : inactiveClasses}`;
  }

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'py-4' : 'py-6'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`glass-nav rounded-full px-8 h-16 md:h-20 flex justify-between items-center shadow-sm transition-all duration-500 ${scrolled ? 'shadow-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl' : 'bg-white/60 dark:bg-slate-900/60 border-transparent'}`}>
          {/* Logo */}
          <div 
            className="flex-shrink-0 flex items-center gap-3 cursor-pointer"
            onClick={() => onNavigateHome && onNavigateHome()}
          >
            <div className="bg-gradient-to-br from-brand-500 to-indigo-600 text-white p-2.5 rounded-xl shadow-lg shadow-brand-500/30">
              <ShieldCheck size={22} />
            </div>
            <span className="font-bold text-xl md:text-2xl text-slate-800 dark:text-white tracking-tight">eGOB</span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-2">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleNavClick(e, link)}
                className={getLinkClasses(link)}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* CTA Buttons / User Profile */}
          <div className="hidden md:flex items-center space-x-3">
             <button 
                onClick={() => setDarkMode(!darkMode)}
                className="p-3 rounded-full text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-white/50 dark:hover:bg-slate-800/50 transition-all"
             >
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
             </button>

             {user ? (
               <div className="relative">
                 <button 
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-3 pl-2 pr-1 py-1 rounded-full hover:bg-white/50 dark:hover:bg-slate-800/50 transition-all border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                 >
                    <div className="text-right">
                       <div className="text-xs font-bold text-slate-800 dark:text-white leading-tight">{user.name}</div>
                       <div className="text-[10px] font-semibold text-brand-600 dark:text-brand-400 uppercase leading-tight tracking-wide">{user.role}</div>
                    </div>
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-400 to-indigo-500 flex items-center justify-center text-white shadow-md">
                       <span className="font-bold text-xs">{user.name.charAt(0)}</span>
                    </div>
                    <ChevronDown size={14} className="text-slate-400 mr-2" />
                 </button>

                 {profileOpen && (
                   <div className="absolute top-full right-0 mt-2 w-48 glass-panel rounded-2xl shadow-xl overflow-hidden animate-in slide-in-from-top-2 border border-white/50 dark:border-slate-700">
                      <div className="p-1">
                         <button className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl flex items-center gap-2">
                            <User size={16} /> Profile
                         </button>
                         <button className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl flex items-center gap-2">
                             <MessageSquarePlus size={16} /> Reports
                         </button>
                         <div className="h-px bg-slate-100 dark:bg-slate-800 my-1"></div>
                         <button 
                            onClick={() => {
                              onLogout && onLogout();
                              setProfileOpen(false);
                            }}
                            className="w-full text-left px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl flex items-center gap-2"
                         >
                            <LogOut size={16} /> Log Out
                         </button>
                      </div>
                   </div>
                 )}
               </div>
             ) : (
               <>
                <button 
                    onClick={() => onAction('Login')}
                    className="text-slate-600 dark:text-slate-300 font-semibold text-sm hover:text-brand-600 dark:hover:text-brand-400 transition-colors px-4 py-2"
                 >
                  Log in
                </button>
                
                <button 
                  onClick={() => onAction('Signup')}
                  className="group flex items-center gap-2 bg-slate-900 dark:bg-brand-600 hover:bg-slate-800 dark:hover:bg-brand-500 text-white px-6 py-3 rounded-full font-semibold text-sm transition-all shadow-xl shadow-slate-900/20 dark:shadow-brand-500/20 hover:scale-105 active:scale-95"
                >
                  <MessageSquarePlus size={18} />
                  <span>Submit Report</span>
                </button>
               </>
             )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-2">
            <button 
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300"
             >
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
             </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white focus:outline-none p-2"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden absolute top-24 left-4 right-4 glass-panel rounded-3xl shadow-2xl animate-in slide-in-from-top-5 z-50 overflow-hidden">
          <div className="p-6 space-y-3">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleNavClick(e, link)}
                className={getMobileLinkClasses(link)}
              >
                {link.label}
              </a>
            ))}
            <div className="pt-4 border-t border-slate-200/50 dark:border-slate-700/50 mt-4 flex flex-col gap-3">
              {user ? (
                 <button 
                    onClick={() => {
                       onLogout && onLogout();
                       setIsOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-red-50 dark:bg-red-900/20 text-red-600 px-4 py-3.5 rounded-2xl font-bold"
                 >
                    <LogOut size={18} /> Log Out
                 </button>
              ) : (
                <>
                  <button 
                     onClick={() => {
                       onAction('Login');
                       setIsOpen(false);
                     }}
                     className="w-full text-center text-slate-600 dark:text-slate-300 py-3 font-semibold"
                  >
                     Log in
                  </button>
                  <button 
                    onClick={() => {
                      onAction('Signup');
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-slate-900 dark:bg-brand-600 text-white px-4 py-3.5 rounded-2xl font-bold shadow-lg"
                  >
                    <MessageSquarePlus size={18} />
                    Submit Report
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;