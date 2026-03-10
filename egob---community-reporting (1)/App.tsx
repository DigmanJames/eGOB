
import React, { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db } from './services/firebase';
import { doc, getDoc } from 'firebase/firestore';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import HowItWorks from './components/HowItWorks';
import LiveFeed from './components/LiveFeed';
import Features from './components/Features';
import Footer from './components/Footer';
import QuickActions from './components/QuickActions';
import ActionModal from './components/ActionModal';
import TrackFeedPage from './components/TrackFeedPage';
import ImpactPage from './components/ImpactPage';
import HowItWorksPage from './components/HowItWorksPage';
import CommunityMapPage from './components/CommunityMapPage';
import LoginPage from './components/LoginPage';
import SignUpPage from './components/SignUpPage';
import DashboardPage from './components/DashboardPage';

const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'home' | 'feed' | 'impact' | 'how-it-works' | 'map' | 'login' | 'signup' | 'dashboard'>('home');
  
  // User state from Firebase/Firestore
  const [user, setUser] = useState<{ 
    uid: string; 
    name: string; 
    role: 'citizen' | 'official'; 
    officialRole?: string; 
    verificationStatus?: string;
    emailVerified: boolean; 
  } | null>(null);
  
  // Gating state: Determines if the user has passed the app-level security (2FA/PIN)
  const [isSessionActive, setIsSessionActive] = useState(false);
  
  const [initializing, setInitializing] = useState(true);

  // Derived user object that the rest of the app sees. 
  // If session is not active (e.g. pending PIN), the app behaves as if logged out.
  const effectiveUser = useMemo(() => isSessionActive ? user : null, [user, isSessionActive]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Security Guard: Continuous check for email verification
  useEffect(() => {
    if (isSessionActive && user?.role === 'citizen' && !user.emailVerified) {
        console.warn("Security Alert: Unverified citizen session detected. Revoking access.");
        setIsSessionActive(false);
        if (currentView === 'dashboard') {
            setCurrentView('login');
        }
    }
  }, [user, isSessionActive, currentView]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
            // Force token refresh to get latest emailVerified status on load
            if (!firebaseUser.emailVerified) {
                await firebaseUser.reload().catch(() => {}); 
            }

            const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
            
            if (userDoc.exists()) {
                const userData = userDoc.data() as any;
                setUser({
                  uid: firebaseUser.uid,
                  name: userData?.name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || "Citizen",
                  role: userData?.role || 'citizen',
                  officialRole: userData?.officialRole,
                  verificationStatus: userData?.verificationStatus || 'unverified',
                  emailVerified: firebaseUser.emailVerified
                });
                
                // STRICT SECURITY CHECK ON INITIALIZATION
                if (initializing) {
                   if (userData.role === 'official') {
                       // SECURITY: Officials must ALWAYS re-enter PIN on page refresh/load
                       console.log("Official detected. Enforcing PIN check.");
                       setIsSessionActive(false);
                       setCurrentView('login');
                   } else if (userData.role === 'citizen') {
                       // Citizens: Always require PIN on fresh load, regardless of email status
                       // We direct them to 'login' where the LoginPage component will detect auth
                       // and show the PIN entry screen.
                       console.log("Citizen detected. Enforcing 2FA PIN check.");
                       setIsSessionActive(false);
                       setCurrentView('login');
                   }
                }
            } else {
                console.log("User authenticated but incomplete profile.");
                setUser({
                    uid: firebaseUser.uid,
                    name: firebaseUser.displayName || "Citizen",
                    role: 'citizen',
                    verificationStatus: 'unverified',
                    emailVerified: firebaseUser.emailVerified
                });
                if (initializing) {
                    setIsSessionActive(false);
                    setCurrentView('login');
                }
            }
        } catch (error) {
            console.error("Error fetching user profile:", error);
        }
      } else {
        setUser(null);
        setIsSessionActive(false);
        if (currentView === 'dashboard') setCurrentView('home');
      }
      setInitializing(false);
    });
    return () => unsubscribe();
  }, [initializing]);

  const handleOpenAction = (actionName: string) => {
    const views: Record<string, typeof currentView> = {
      'Track Status': 'feed',
      'Impact': 'impact',
      'How it Works': 'how-it-works',
      'Barangay Map': 'map',
      'Community Map': 'map',
      'Login': 'login',
      'Signup': 'signup',
      'Home': effectiveUser ? 'dashboard' : 'home'
    };

    if (views[actionName]) {
      setCurrentView(views[actionName]);
      window.scrollTo(0, 0);
    } else {
      setActiveModal(actionName);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setIsSessionActive(false);
    setCurrentView('home');
  };

  // STRICT ACCESS CONTROL
  const handleLoginSuccess = async () => {
      // 1. Get the current user directly from Auth (bypassing stale state)
      const currentUser = auth.currentUser;
      
      if (!currentUser) {
          console.error("No auth user found during success handler");
          return;
      }

      // 2. Force reload to ensure emailVerified is up to date
      await currentUser.reload();

      // 3. Fetch Role to determine if check is needed
      try {
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));
          const userData = userDoc.exists() ? (userDoc.data() as any) : null;
          const role = userData?.role || 'citizen';

          // 4. Verification Check
          if (role === 'citizen' && !currentUser.emailVerified) {
              alert("Access Denied. Please verify your email address first.");
              setIsSessionActive(false);
              setCurrentView('login');
              return;
          }

          // 5. CRITICAL FIX: Update local user state immediately to avoid race condition with Security Guard effect
          setUser(prev => ({
              uid: currentUser.uid,
              name: userData?.name || currentUser.displayName || "Citizen",
              role: role as 'citizen' | 'official',
              officialRole: userData?.officialRole,
              verificationStatus: userData?.verificationStatus || 'unverified',
              emailVerified: true // Force true since we just verified it
          }));

          // 6. Grant Access
          setIsSessionActive(true);
          setCurrentView('dashboard');

      } catch (e) {
          console.error("Error verifying login eligibility", e);
          setIsSessionActive(false);
      }
  };

  if (initializing) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-24 h-24 border-8 border-brand-500 border-t-transparent rounded-full animate-spin shadow-2xl"></div>
      </div>
    );
  }

  const renderContent = () => {
    switch (currentView) {
      case 'home':
        return (
          <main className="pb-0">
            <Hero onAction={handleOpenAction} />
            <QuickActions onAction={handleOpenAction} />
            <HowItWorks />
            <LiveFeed />
            <Features />
            <Footer onAction={handleOpenAction} />
          </main>
        );
      case 'feed': return <TrackFeedPage onBack={() => handleOpenAction('Home')} />;
      case 'impact': return <><ImpactPage /><Footer onAction={handleOpenAction} /></>;
      case 'how-it-works': return <><HowItWorksPage onAction={handleOpenAction} /><Footer onAction={handleOpenAction} /></>;
      case 'map': return <><CommunityMapPage onAction={handleOpenAction} /><Footer onAction={handleOpenAction} /></>;
      case 'login': 
        return (
            <>
                <LoginPage 
                    onVerificationSuccess={handleLoginSuccess}
                    onNavigateToSignup={() => setCurrentView('signup')} 
                />
                <Footer onAction={handleOpenAction} />
            </>
        );
      case 'signup': return <><SignUpPage onLogin={handleLoginSuccess} onNavigateToLogin={() => setCurrentView('login')} /><Footer onAction={handleOpenAction} /></>;
      case 'dashboard':
        return (
            <DashboardPage 
                onAction={handleOpenAction} 
                userRole={user?.role || 'citizen'} 
                officialRole={user?.officialRole}
                userName={user?.name}
                onLogout={handleLogout}
                darkMode={darkMode}
                setDarkMode={setDarkMode}
            />
        );
      default: return null;
    }
  };

  return (
    <div className={`min-h-screen relative overflow-x-hidden transition-colors duration-500 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <div className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden">
        {currentView === 'dashboard' ? (
             <div className="absolute inset-0 bg-slate-50 dark:bg-slate-950">
                 <div className="absolute inset-0 bg-grid-pattern opacity-[0.5]"></div>
             </div>
        ) : (
             <>
                <div className={`absolute top-[-10%] left-[20%] w-[500px] h-[500px] rounded-full mix-blend-multiply filter blur-[80px] animate-blob transition-opacity duration-700 ${darkMode ? 'bg-blue-600/20 opacity-40' : 'bg-blue-300 opacity-60'}`}></div>
                <div className={`absolute top-[10%] right-[10%] w-[400px] h-[400px] rounded-full mix-blend-multiply filter blur-[80px] animate-blob animation-delay-2000 transition-opacity duration-700 ${darkMode ? 'bg-indigo-600/20 opacity-40' : 'bg-purple-300 opacity-60'}`}></div>
             </>
        )}
      </div>

      <div className="relative z-10">
        {currentView !== 'dashboard' && (
            <Navbar 
                darkMode={darkMode} 
                setDarkMode={setDarkMode} 
                onAction={handleOpenAction} 
                onNavigateHome={() => handleOpenAction('Home')}
                activePage={currentView as any}
                user={effectiveUser} 
                onLogout={handleLogout}
            />
        )}
        {renderContent()}
        <ActionModal 
          isOpen={!!activeModal} 
          type={activeModal} 
          onClose={() => setActiveModal(null)}
          user={effectiveUser}
        />
      </div>
    </div>
  );
};

export default App;
