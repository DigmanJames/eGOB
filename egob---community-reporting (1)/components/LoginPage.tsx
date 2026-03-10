
import React, { useState, useEffect } from 'react';
import { signInWithEmailAndPassword, sendEmailVerification, signOut, sendPasswordResetEmail } from "firebase/auth";
import { auth, db } from '../services/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { ShieldCheck, ArrowRight, Lock, Mail, Loader2, User, Building2, CheckCircle2, Eye, EyeOff, AlertCircle, X, Smartphone, ArrowLeft, KeyRound, RefreshCw, MailWarning, ExternalLink } from 'lucide-react';

interface LoginPageProps {
  onVerificationSuccess: () => void;
  onNavigateToSignup: () => void;
}

type LoginStep = 'credentials' | 'verify_email' | '2fa_official' | '2fa_citizen';

const LoginPage: React.FC<LoginPageProps> = ({ onNavigateToSignup, onVerificationSuccess }) => {
  const [step, setStep] = useState<LoginStep>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [userType, setUserType] = useState<'citizen' | 'official'>('citizen');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // 2FA State
  const [officialPin, setOfficialPin] = useState('');
  const [citizenPin, setCitizenPin] = useState('');
  
  // Forgot Password State
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetStatus, setResetStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  // Auto-detect if a user is already authenticated but blocked by App.tsx
  useEffect(() => {
    const checkExistingSession = async () => {
      if (auth.currentUser && step === 'credentials') {
        setLoading(true);
        try {
          const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data() as any;
            
            // If already logged in as Official, jump to PIN
            if (data.role === 'official') {
              setUserType('official');
              setStep('2fa_official');
            } 
            // If already logged in as Citizen
            else if (data.role === 'citizen') {
              await auth.currentUser.reload(); // Ensure status is fresh
              if (auth.currentUser.emailVerified) {
                // If verified, jump to Citizen PIN 2FA
                setUserType('citizen');
                setStep('2fa_citizen');
              } else {
                // If not verified, jump to Verification screen
                setEmail(auth.currentUser.email || '');
                setUserType('citizen');
                setStep('verify_email');
              }
            }
          }
        } catch (e) {
          console.error("Session check failed", e);
        }
        setLoading(false);
      }
    };
    checkExistingSession();
  }, [auth.currentUser]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      let user = userCredential.user;
      
      // Fetch User Role
      const userDoc = await getDoc(doc(db, "users", user.uid));
      let role: 'citizen' | 'official' = 'citizen';

      if (userDoc.exists()) {
        const userData = userDoc.data() as any;
        role = userData.role;
      } else {
        console.warn("No user profile found, assuming citizen");
      }

      // Check for role mismatch
      if (role !== userType) {
          setError(`This account is registered as a ${role}. Please switch tabs.`);
          await signOut(auth); // Force logout
          setLoading(false);
          return;
      }

      if (role === 'citizen') {
        // STRICT CHECK: Reload user to get latest emailVerified status
        await user.reload();
        
        if (user.emailVerified) {
            setStep('2fa_citizen');
            setLoading(false);
        } else {
            // Send verification if not verified
            try {
              await sendEmailVerification(user);
            } catch (err: any) {
              console.log("Email sending limit hit or other error, showing UI anyway", err);
            }
            setStep('verify_email');
            setLoading(false);
        }
      } else {
        // Official
        setStep('2fa_official');
        setLoading(false);
      }

    } catch (error: any) {
      console.error("Login Error:", error.code);
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-email') {
        setError("Incorrect email or password. Please check your credentials.");
      } else if (error.code === 'auth/too-many-requests') {
        setError("Too many attempts. Account temporarily locked. Try again later.");
      } else if (error.code === 'auth/network-request-failed') {
        setError("Network error. Please check your connection.");
      } else {
        setError("Login failed. Please try again.");
      }
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!resetEmail) {
          alert("Please enter your email address.");
          return;
      }
      setResetStatus('sending');
      try {
          await sendPasswordResetEmail(auth, resetEmail);
          setResetStatus('sent');
      } catch (e: any) {
          console.error(e);
          setResetStatus('error');
          if (e.code === 'auth/user-not-found') {
              setError("No account found with this email.");
          } else {
              setError("Failed to send reset email. Try again.");
          }
      }
  };

  const checkEmailVerification = async () => {
      setLoading(true);
      setError(null);
      try {
          if (auth.currentUser) {
              await auth.currentUser.reload();
              if (auth.currentUser.emailVerified) {
                  // Switch to PIN verification instead of direct success
                  setStep('2fa_citizen');
                  setLoading(false);
              } else {
                  setError("Email not verified yet. Please check your inbox and spam folder.");
                  setLoading(false);
              }
          } else {
              setStep('credentials'); // Session lost
          }
      } catch (e) {
          setError("Error checking status.");
          setLoading(false);
      }
  };

  const resendEmail = async () => {
      if (auth.currentUser) {
          try {
              await sendEmailVerification(auth.currentUser);
              setError("Verification link resent! Check your inbox.");
          } catch (e: any) {
              if (e.code === 'auth/too-many-requests') {
                  setError("Please wait before requesting another email.");
              } else {
                  setError("Failed to resend email.");
              }
          }
      }
  };

  const verifyOfficialPin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Official PIN Hardcoded to 0609PH
    setTimeout(() => {
        if (officialPin === "0609PH") {
            onVerificationSuccess();
        } else {
            setError("Invalid Security PIN. Access Denied.");
            setLoading(false);
        }
    }, 1000);
  };

  const verifyCitizenPin = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setError(null);

      try {
          const uid = auth.currentUser?.uid;
          if (!uid) throw new Error("No user session");

          const userDoc = await getDoc(doc(db, "users", uid));
          if (userDoc.exists()) {
              const data = userDoc.data() as any;
              // Check if PIN matches stored PIN
              if (data.securityPin === citizenPin) {
                  onVerificationSuccess();
              } else {
                  setError("Incorrect PIN. Please try again.");
                  setLoading(false);
              }
          } else {
              throw new Error("Profile not found");
          }
      } catch (e) {
          console.error(e);
          setError("Verification failed.");
          setLoading(false);
      }
  };

  const handleInputChange = (setter: React.Dispatch<React.SetStateAction<string>>, value: string) => {
    setter(value);
    if (error) setError(null); 
  };

  const handleTypeSwitch = (type: 'citizen' | 'official') => {
    setUserType(type);
    if (error) setError(null);
  };

  // --- RENDERERS ---

  const renderEmailVerification = () => (
     <div className="w-full max-w-[450px] glass-panel p-8 md:p-10 rounded-[3rem] shadow-2xl border-white/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-[40px] animate-in zoom-in-95 duration-300">
         <div className="mb-6 text-center">
            <div className="w-16 h-16 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mx-auto text-orange-600 mb-4 animate-pulse">
                <MailWarning size={32} />
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Verify Your Email</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
                We've sent a verification link to <br/><span className="font-bold text-slate-800 dark:text-slate-200">{email}</span>.
            </p>
            <p className="text-xs text-slate-400 mt-2">
                Click the link in your email to activate your account.
            </p>
         </div>

         {error && (
            <div className={`mb-6 p-4 rounded-2xl border flex items-center gap-3 ${error.includes('resent') ? 'bg-green-50 border-green-100 text-green-700' : 'bg-rose-50 border-rose-100 text-rose-600'}`}>
              <AlertCircle size={18} className="shrink-0" />
              <p className="text-[11px] font-bold leading-tight">{error}</p>
            </div>
         )}

         <div className="space-y-4">
            <button 
                onClick={checkEmailVerification}
                disabled={loading}
                className="w-full bg-slate-900 dark:bg-brand-600 text-white font-black py-4 rounded-[1.8rem] flex items-center justify-center gap-3 transition-all shadow-xl hover:scale-[1.02] active:scale-95 disabled:opacity-50"
            >
                {loading ? <Loader2 className="animate-spin" size={20} /> : "I've Clicked the Link"}
            </button>

            <button 
                onClick={resendEmail}
                className="w-full py-3 text-xs font-bold text-slate-500 hover:text-brand-600 dark:hover:text-brand-400 flex items-center justify-center gap-2"
            >
                <RefreshCw size={14} /> Resend Link
            </button>
         </div>

         <button 
            onClick={async () => {
                await signOut(auth);
                setStep('credentials');
                setError(null);
            }}
            className="w-full mt-6 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center justify-center gap-2"
         >
            <ArrowLeft size={14} /> Back to Login
         </button>
     </div>
  );

  const renderOfficialPin = () => (
    <div className="w-full max-w-[450px] glass-panel p-8 md:p-10 rounded-[3rem] shadow-2xl border-white/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-[40px] animate-in zoom-in-95 duration-300">
        <div className="mb-6 text-center">
           <div className="w-16 h-16 rounded-full bg-slate-900 dark:bg-white flex items-center justify-center mx-auto text-white dark:text-slate-900 mb-4 shadow-lg">
               <KeyRound size={32} />
           </div>
           <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Official Access</h2>
           <p className="text-sm text-slate-500 dark:text-slate-400">
               Please enter your secure 6-character PIN to access the command center.
           </p>
        </div>

        {error && (
           <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 flex items-center gap-3">
             <AlertCircle size={18} className="text-rose-600 shrink-0" />
             <p className="text-[11px] font-bold text-rose-600 dark:text-rose-400 leading-tight">{error}</p>
           </div>
        )}

        <form onSubmit={verifyOfficialPin} className="space-y-6">
           <div className="space-y-2">
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Security PIN</label>
               <input 
                 type="password" 
                 value={officialPin}
                 onChange={(e) => {
                     setOfficialPin(e.target.value.toUpperCase());
                     setError(null);
                 }}
                 className="w-full bg-slate-50/50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] py-4 text-center text-2xl font-bold tracking-[0.2em] outline-none focus:ring-4 focus:ring-slate-500/20 focus:border-slate-500 transition-all uppercase placeholder:normal-case"
                 placeholder="Enter PIN"
                 autoFocus
                 maxLength={6}
               />
           </div>

           <button 
               type="submit"
               disabled={loading || officialPin.length < 4}
               className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black py-4 rounded-[1.8rem] flex items-center justify-center gap-3 transition-all shadow-xl hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
           >
               {loading ? <Loader2 className="animate-spin" size={20} /> : "Authenticate"}
           </button>
        </form>

        <button 
           onClick={async () => {
               await signOut(auth);
               setStep('credentials');
               setOfficialPin('');
               setError(null);
           }}
           className="w-full mt-6 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center justify-center gap-2"
        >
           <ArrowLeft size={14} /> Back to Login
        </button>
    </div>
  );

  const renderCitizenPin = () => (
    <div className="w-full max-w-[450px] glass-panel p-8 md:p-10 rounded-[3rem] shadow-2xl border-white/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-[40px] animate-in zoom-in-95 duration-300">
        <div className="mb-6 text-center">
           <div className="w-16 h-16 rounded-full bg-brand-500 dark:bg-brand-600 flex items-center justify-center mx-auto text-white mb-4 shadow-lg shadow-brand-500/30">
               <ShieldCheck size={32} />
           </div>
           <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">2-Step Verification</h2>
           <p className="text-sm text-slate-500 dark:text-slate-400">
               Enter the Security PIN you created during registration to access your dashboard.
           </p>
        </div>

        {error && (
           <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 flex items-center gap-3">
             <AlertCircle size={18} className="text-rose-600 shrink-0" />
             <p className="text-[11px] font-bold text-rose-600 dark:text-rose-400 leading-tight">{error}</p>
           </div>
        )}

        <form onSubmit={verifyCitizenPin} className="space-y-6">
           <div className="space-y-2">
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Your PIN</label>
               <input 
                 type="password" 
                 value={citizenPin}
                 onChange={(e) => {
                     // Only allow numbers
                     if (/^\d*$/.test(e.target.value)) {
                        setCitizenPin(e.target.value);
                        setError(null);
                     }
                 }}
                 className="w-full bg-slate-50/50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] py-4 text-center text-2xl font-bold tracking-[0.3em] outline-none focus:ring-4 focus:ring-brand-500/20 focus:border-brand-500 transition-all placeholder:normal-case placeholder:tracking-normal placeholder:text-sm"
                 placeholder="4-6 Digits"
                 autoFocus
                 maxLength={6}
               />
           </div>

           <button 
               type="submit"
               disabled={loading || citizenPin.length < 4}
               className="w-full bg-brand-600 hover:bg-brand-700 text-white font-black py-4 rounded-[1.8rem] flex items-center justify-center gap-3 transition-all shadow-xl shadow-brand-500/20 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
           >
               {loading ? <Loader2 className="animate-spin" size={20} /> : "Unlock Dashboard"}
           </button>
        </form>

        <button 
           onClick={async () => {
               await signOut(auth);
               setStep('credentials');
               setCitizenPin('');
               setError(null);
           }}
           className="w-full mt-6 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center justify-center gap-2"
        >
           <ArrowLeft size={14} /> Use Different Account
        </button>
    </div>
  );

  const renderForgotPassword = () => (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl p-8 relative overflow-hidden">
              <button 
                  onClick={() => setShowForgotPassword(false)}
                  className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                  <X size={20} className="text-slate-400" />
              </button>

              <div className="mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                      <Lock size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Reset Password</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Enter your email to receive a reset link.</p>
              </div>

              {resetStatus === 'sent' ? (
                  <div className="text-center py-8">
                      <CheckCircle2 size={48} className="text-green-500 mx-auto mb-4" />
                      <h4 className="font-bold text-slate-900 dark:text-white mb-2">Check your email!</h4>
                      <p className="text-sm text-slate-500">We've sent a password reset link to <br/><b>{resetEmail}</b></p>
                      <button 
                          onClick={() => {
                              setShowForgotPassword(false);
                              setResetStatus('idle');
                              setResetEmail('');
                          }}
                          className="mt-6 px-6 py-3 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold text-sm text-slate-600 dark:text-slate-300"
                      >
                          Close
                      </button>
                  </div>
              ) : (
                  <form onSubmit={handleForgotPassword} className="space-y-4">
                      <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Email Address</label>
                          <input 
                              type="email" 
                              value={resetEmail}
                              onChange={(e) => setResetEmail(e.target.value)}
                              required
                              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="name@example.com"
                          />
                      </div>
                      {error && resetStatus === 'error' && (
                          <p className="text-xs text-rose-500 font-bold">{error}</p>
                      )}
                      <button 
                          type="submit"
                          disabled={resetStatus === 'sending'}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-colors shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2"
                      >
                          {resetStatus === 'sending' ? <Loader2 size={18} className="animate-spin" /> : "Send Reset Link"}
                      </button>
                  </form>
              )}
          </div>
      </div>
  );

  if (step === 'verify_email') {
      return (
        <div className="relative min-h-screen pt-24 pb-12 px-6 flex items-center justify-center">
            {renderEmailVerification()}
        </div>
      );
  }

  if (step === '2fa_official') {
    return (
      <div className="relative min-h-screen pt-24 pb-12 px-6 flex items-center justify-center">
          {renderOfficialPin()}
      </div>
    );
  }

  if (step === '2fa_citizen') {
    return (
      <div className="relative min-h-screen pt-24 pb-12 px-6 flex items-center justify-center">
          {renderCitizenPin()}
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pt-24 pb-12 px-6 flex items-center justify-center">
      {showForgotPassword && renderForgotPassword()}
      
      <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        
        {/* Left Column: Welcome Info */}
        <div className="hidden lg:flex flex-col space-y-6 animate-in fade-in slide-in-from-left-6 duration-1000">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50/50 dark:bg-brand-900/20 border border-brand-100 dark:border-brand-800 text-brand-600 dark:text-brand-400 text-[10px] font-black uppercase tracking-[0.2em] w-fit">
            <ShieldCheck size={12} />
            SECURE ACCESS
          </div>
          
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white leading-tight tracking-tighter">
              Welcome <br />
              Back to <span className="text-brand-600 dark:text-brand-400">eGOB</span>
            </h1>
            <p className="text-lg text-slate-500 dark:text-slate-400 max-w-sm font-medium leading-relaxed">
              Log in to track your reports, view community updates, or manage barangay operations.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-[2rem] border-white/60 dark:border-slate-800 max-w-xs flex items-center gap-4 bg-white/40 dark:bg-slate-900/40">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200/50">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <h3 className="font-black text-slate-800 dark:text-white text-base leading-none">Verified Security</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight mt-1">
                256-bit encryption protecting your personal data and history.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Login Card */}
        <div className="w-full flex justify-center lg:justify-end animate-in fade-in slide-in-from-right-10 duration-1000">
          <div className="w-full max-w-[450px] glass-panel p-8 md:p-10 rounded-[3rem] shadow-2xl border-white/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-[40px]">
            
            <div className="flex p-1.5 bg-slate-100/50 dark:bg-slate-950/40 rounded-[1.8rem] mb-8 border border-slate-200/50 dark:border-slate-800">
              <button 
                onClick={() => handleTypeSwitch('citizen')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-[1.5rem] text-xs font-black transition-all ${userType === 'citizen' ? 'bg-white dark:bg-slate-800 text-brand-600 dark:text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <User size={16} /> Citizen
              </button>
              <button 
                onClick={() => handleTypeSwitch('official')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-[1.5rem] text-xs font-black transition-all ${userType === 'official' ? 'bg-white dark:bg-slate-800 text-brand-600 dark:text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <Building2 size={16} /> Official
              </button>
            </div>

            {/* Error Notification */}
            {error && (
              <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                <div className="shrink-0 w-8 h-8 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-600">
                  <AlertCircle size={18} />
                </div>
                <div className="flex-1">
                  <p className="text-[11px] font-bold text-rose-600 dark:text-rose-400 leading-tight">
                    {error}
                  </p>
                </div>
                <button 
                  onClick={() => setError(null)}
                  className="p-1.5 hover:bg-rose-500/10 rounded-lg text-rose-400 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Email or Mobile Number</label>
                <div className="relative group">
                  <Mail className={`absolute left-6 top-1/2 -translate-y-1/2 transition-colors ${error ? 'text-rose-400' : 'text-slate-400 group-focus-within:text-brand-500'}`} size={18} />
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => handleInputChange(setEmail, e.target.value)}
                    required
                    className={`w-full bg-slate-50/50 dark:bg-slate-950/40 border rounded-[1.5rem] py-4 pl-14 pr-6 text-sm font-medium outline-none focus:ring-4 transition-all ${error ? 'border-rose-200 dark:border-rose-800 focus:ring-rose-500/10 focus:border-rose-500' : 'border-slate-200 dark:border-slate-800 focus:ring-brand-500/10 focus:border-brand-500'}`}
                    placeholder="juan@example.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center ml-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Password</label>
                  <button 
                    type="button" 
                    onClick={() => { setShowForgotPassword(true); setResetEmail(email); }}
                    className="text-[10px] font-bold text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative group">
                  <Lock className={`absolute left-6 top-1/2 -translate-y-1/2 transition-colors ${error ? 'text-rose-400' : 'text-slate-400 group-focus-within:text-brand-500'}`} size={18} />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={password}
                    onChange={(e) => handleInputChange(setPassword, e.target.value)}
                    required
                    className={`w-full bg-slate-50/50 dark:bg-slate-950/40 border rounded-[1.5rem] py-4 pl-14 pr-12 text-sm font-medium outline-none focus:ring-4 transition-all ${error ? 'border-rose-200 dark:border-rose-800 focus:ring-rose-500/10 focus:border-rose-500' : 'border-slate-200 dark:border-slate-800 focus:ring-brand-500/10 focus:border-brand-500'}`}
                    placeholder="••••••••"
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                  </button>
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className={`w-full font-black py-4 rounded-[1.8rem] flex items-center justify-center gap-3 transition-all shadow-xl hover:scale-[1.02] active:scale-95 disabled:opacity-50 text-base ${error ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-slate-900 dark:bg-brand-600 hover:bg-slate-800 dark:hover:bg-brand-500 text-white'}`}
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : (
                  <>Log In <ArrowRight size={20} /></>
                )}
              </button>
            </form>

            <div className="mt-8 text-center border-t border-slate-100 dark:border-slate-800 pt-6">
              <p className="text-slate-500 dark:text-slate-400 font-bold text-sm">
                New to eGOB? <button onClick={onNavigateToSignup} className="text-brand-600 dark:text-brand-400 hover:underline ml-1">Create Account</button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
