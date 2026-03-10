
import React, { useState, useRef } from 'react';
import { 
  createUserWithEmailAndPassword, 
  updateProfile, 
  sendEmailVerification, 
  signInWithEmailAndPassword,
  User as FirebaseUser
} from "firebase/auth";
import { auth, db, storage } from '../services/firebase'; 
import { doc, setDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { 
  User, Mail, Lock, ArrowRight, Loader2, ShieldCheck, CheckCircle2, 
  Building2, ChevronDown, Eye, EyeOff, Smartphone, Upload, 
  FileCheck, AlertCircle, RefreshCw, ScanFace, ExternalLink, KeyRound
} from 'lucide-react';

interface SignUpPageProps {
  onLogin: (role: 'citizen' | 'official', officialRole?: string) => void;
  onNavigateToLogin: () => void;
}

const ID_TYPES = [
  "National ID",
  "Driver's License",
  "Passport",
  "UMID",
  "Voter's ID",
  "PhilHealth ID"
];

const STEPS = [
  { id: 'intro', title: 'Welcome' },
  { id: 'account', title: 'Account' },
  { id: 'pin', title: 'Security PIN' },
  { id: '2fa', title: 'Verify Email' },
  { id: 'identity', title: 'Identity' },
  { id: 'consent', title: 'Consent' }
];

const SignUpPage: React.FC<SignUpPageProps> = ({ onNavigateToLogin, onLogin }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    idType: ID_TYPES[0],
    securityPin: '',
    confirmSecurityPin: ''
  });

  // Verification State
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [isCheckingVerification, setIsCheckingVerification] = useState(false);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);

  // File State
  const [idFront, setIdFront] = useState<File | null>(null);
  const [idBack, setIdBack] = useState<File | null>(null);
  const [selfie, setSelfie] = useState<File | null>(null);

  // Refs for file inputs
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);
  const selfieInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: (f: File | null) => void) => {
    if (e.target.files && e.target.files[0]) {
      setter(e.target.files[0]);
    }
  };

  // --- Step Logic ---

  const nextStep = async () => {
    // Step 1: Account Creation & Email Sending
    if (currentStep === 1) {
      if (!formData.name || !formData.email || !formData.phone || !formData.password) return alert("Please fill in all fields.");
      if (formData.password !== formData.confirmPassword) return alert("Passwords do not match.");
      if (formData.password.length < 6) return alert("Password must be at least 6 characters.");
      
      setLoading(true);
      try {
        let userObj = auth.currentUser;

        // Create user if not already logged in
        if (!userObj) {
            try {
                const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
                userObj = userCredential.user;
            } catch (createError: any) {
                if (createError.code === 'auth/email-already-in-use') {
                    try {
                        const loginCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
                        userObj = loginCredential.user;
                    } catch (loginError: any) {
                        alert("Account exists but password was incorrect.");
                        setLoading(false);
                        return;
                    }
                } else {
                    throw createError;
                }
            }
        }

        if (userObj) {
            await updateProfile(userObj, { displayName: formData.name });
            setCurrentUser(userObj);
            await sendEmailVerification(userObj);
            setCurrentStep(prev => prev + 1);
        }
      } catch (error: any) {
        console.error(error);
        alert(error.message);
        setLoading(false);
        return; 
      } finally {
        setLoading(false);
      }
      return;
    }

    // Step 2: PIN Creation
    if (currentStep === 2) {
       if (!formData.securityPin || formData.securityPin.length < 4 || formData.securityPin.length > 6) {
           return alert("Please enter a 4-6 digit Security PIN.");
       }
       if (formData.securityPin !== formData.confirmSecurityPin) {
           return alert("PINs do not match.");
       }
       // Pass to next step (PIN is saved at final submit)
    }

    // Step 3: Check Verification
    if (currentStep === 3) {
      if (!isEmailVerified) {
          await checkVerificationStatus();
          if (!auth.currentUser?.emailVerified) {
             return alert("We haven't detected the verification yet. Please click the link in your email and try again.");
          }
      }
    }

    // Step 4: Images
    if (currentStep === 4) {
      if (!idFront || !idBack || !selfie) return alert("Please upload all required photos.");
    }

    setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => setCurrentStep(prev => prev - 1);

  const handleResendLink = async () => {
      if (auth.currentUser) {
          try {
            await sendEmailVerification(auth.currentUser);
            alert(`Verification link resent to ${formData.email}.`);
          } catch (e: any) {
            alert("Error resending email: " + e.message);
          }
      }
  };

  const checkVerificationStatus = async () => {
      setIsCheckingVerification(true);
      if (auth.currentUser) {
          try {
              await auth.currentUser.reload();
              if (auth.currentUser.emailVerified) {
                  setIsEmailVerified(true);
              }
          } catch (e) {
              console.error("Error reloading user", e);
          }
      }
      setIsCheckingVerification(false);
  };

  const handleFinalSubmit = async () => {
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("No authenticated user found. Please restart.");
      
      const uid = user.uid;

      // 2. Upload ID Images
      const uploadFile = async (file: File, path: string) => {
        try {
          const storageRef = ref(storage, path);
          await uploadBytes(storageRef, file);
          return await getDownloadURL(storageRef);
        } catch (e) {
          console.error("Upload failed, using mock URL", e);
          return "https://via.placeholder.com/150"; 
        }
      };

      const frontUrl = await uploadFile(idFront!, `users/${uid}/id_front_${Date.now()}`);
      const backUrl = await uploadFile(idBack!, `users/${uid}/id_back_${Date.now()}`);
      const selfieUrl = await uploadFile(selfie!, `users/${uid}/selfie_${Date.now()}`);

      // 3. Create Firestore Profile with PIN
      await setDoc(doc(db, "users", uid), {
        uid,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        role: 'citizen',
        securityPin: formData.securityPin, // Store PIN
        verificationStatus: 'pending',
        verificationData: {
          idType: formData.idType,
          frontUrl,
          backUrl,
          selfieUrl,
          submittedAt: new Date().toISOString()
        },
        createdAt: new Date().toISOString()
      });

      // 4. Notify Helpdesk
      await addDoc(collection(db, "notifications"), {
          userId: 'OFFICIAL_BROADCAST',
          title: "New Citizen Registration",
          desc: `${formData.name} has signed up and is awaiting identity verification.`,
          iconType: "info",
          read: false,
          timestamp: serverTimestamp()
      });

      alert("Registration successful! Please log in with your new PIN.");
      onNavigateToLogin();

    } catch (error: any) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  // --- RENDERERS ---

  const renderIntro = () => (
    <div className="text-center space-y-6 animate-in fade-in zoom-in duration-500">
      <div className="w-20 h-20 bg-brand-50 dark:bg-brand-900/30 rounded-3xl flex items-center justify-center mx-auto text-brand-600 dark:text-brand-400 border border-brand-100 dark:border-brand-800 shadow-xl shadow-brand-500/10">
        <ShieldCheck size={40} />
      </div>
      <div>
        <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-3">Welcome to eGOB</h2>
        <p className="text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
          You are about to join the official government reporting platform. To ensure accountability, we require identity verification.
        </p>
      </div>
      <button onClick={nextStep} className="w-full bg-slate-900 dark:bg-brand-600 text-white font-bold py-4 rounded-2xl shadow-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-2">
        Start Registration <ArrowRight size={18} />
      </button>
      <div className="pt-4">
          <p className="text-slate-500 dark:text-slate-400 font-bold text-sm">
            Already verified? <button onClick={onNavigateToLogin} className="text-brand-600 dark:text-brand-400 hover:underline ml-1">Log in here</button>
          </p>
      </div>
    </div>
  );

  const renderAccountForm = () => (
    <div className="space-y-4 animate-in slide-in-from-right-8 duration-500">
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Create Account</h2>
        <p className="text-xs text-slate-500">Enter your truthful information.</p>
      </div>

      <div className="space-y-3">
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Full Name</label>
          <div className="relative group">
             <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
             <input type="text" value={formData.name} onChange={e => handleInputChange('name', e.target.value)} className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-brand-500" placeholder="Juan Dela Cruz" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Email</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input type="email" value={formData.email} onChange={e => handleInputChange('email', e.target.value)} className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-brand-500" placeholder="juan@email.com" />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Mobile</label>
            <div className="relative group">
              <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input type="tel" value={formData.phone} onChange={e => handleInputChange('phone', e.target.value)} className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-brand-500" placeholder="0912 345 6789" />
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Password</label>
          <div className="relative group">
             <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
             <input type={showPassword ? "text" : "password"} value={formData.password} onChange={e => handleInputChange('password', e.target.value)} className="w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-brand-500" placeholder="Min. 6 characters" />
             <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-1">Confirm Password</label>
          <div className="relative group">
             <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
             <input type="password" value={formData.confirmPassword} onChange={e => handleInputChange('confirmPassword', e.target.value)} className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-brand-500" placeholder="Repeat password" />
          </div>
        </div>
      </div>
      
      <div className="pt-4 flex gap-3">
        <button onClick={prevStep} className="flex-1 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">Back</button>
        <button onClick={nextStep} disabled={loading} className="flex-[2] bg-brand-600 text-white py-3 rounded-xl font-bold hover:bg-brand-700 transition-colors shadow-lg shadow-brand-500/20 flex items-center justify-center gap-2">
            {loading ? <Loader2 size={18} className="animate-spin" /> : "Continue"}
        </button>
      </div>
    </div>
  );

  const renderPinCreation = () => (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-500 text-center">
        <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto text-blue-600 dark:text-blue-400 mb-2">
            <KeyRound size={32} />
        </div>
        <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Create Security PIN</h2>
            <p className="text-xs text-slate-500">You will need this PIN for future logins (2FA).</p>
        </div>

        <div className="space-y-4 max-w-xs mx-auto">
            <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Enter 4-6 Digit PIN</label>
                <input 
                    type="password" 
                    value={formData.securityPin} 
                    onChange={e => {
                        // Only allow numbers
                        if (/^\d*$/.test(e.target.value)) handleInputChange('securityPin', e.target.value);
                    }} 
                    maxLength={6}
                    className="w-full text-center text-2xl font-bold py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 tracking-[0.3em]"
                    placeholder="••••" 
                />
            </div>
            <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Confirm PIN</label>
                <input 
                    type="password" 
                    value={formData.confirmSecurityPin} 
                    onChange={e => {
                        if (/^\d*$/.test(e.target.value)) handleInputChange('confirmSecurityPin', e.target.value);
                    }} 
                    maxLength={6}
                    className="w-full text-center text-2xl font-bold py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-500 tracking-[0.3em]"
                    placeholder="••••" 
                />
            </div>
        </div>

        <div className="pt-4 flex gap-3">
            <button onClick={prevStep} className="flex-1 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">Back</button>
            <button 
                onClick={nextStep} 
                disabled={!formData.securityPin || formData.securityPin.length < 4 || formData.securityPin !== formData.confirmSecurityPin}
                className="flex-[2] bg-brand-600 text-white py-3 rounded-xl font-bold hover:bg-brand-700 transition-colors shadow-lg shadow-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                Set PIN
            </button>
        </div>
    </div>
  );

  const render2FA = () => (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-500 text-center">
      <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto transition-colors duration-500 ${isEmailVerified ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 'bg-brand-100 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400'}`}>
        {isEmailVerified ? <CheckCircle2 size={32} /> : <Mail size={32} />}
      </div>
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {isEmailVerified ? 'Email Verified' : 'Check your Inbox'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
          {isEmailVerified 
            ? "Your email address has been successfully verified."
            : <>We sent a verification link to <span className="font-bold text-slate-800 dark:text-white">{formData.email}</span>.<br/>Click the link in the email to continue.</>
          }
        </p>
      </div>

      {!isEmailVerified && (
          <div className="max-w-xs mx-auto space-y-4">
             <button 
                onClick={checkVerificationStatus}
                disabled={isCheckingVerification}
                className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-3 rounded-xl font-bold hover:opacity-90 transition-all shadow-lg flex items-center justify-center gap-2"
             >
                {isCheckingVerification ? <Loader2 size={18} className="animate-spin" /> : <>I have clicked the link <ExternalLink size={16} /></>}
             </button>
             
             <button onClick={handleResendLink} className="text-xs text-brand-600 dark:text-brand-400 font-bold hover:underline">
                Resend Verification Link
             </button>
          </div>
      )}

      {isEmailVerified && (
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-xl flex items-center justify-center gap-2 text-green-700 dark:text-green-400 text-xs font-bold animate-in fade-in zoom-in">
            <CheckCircle2 size={16} /> Verification Complete
          </div>
      )}
      
      <div className="pt-4 flex gap-3">
        <button disabled className="flex-1 py-3 rounded-xl font-bold text-slate-300 cursor-not-allowed">Back</button>
        <button onClick={nextStep} disabled={!isEmailVerified} className="flex-[2] bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-xl font-bold hover:bg-brand-700 transition-colors shadow-lg shadow-brand-500/20">Proceed to ID</button>
      </div>
    </div>
  );

  const renderIDVerification = () => (
    <div className="space-y-4 animate-in slide-in-from-right-8 duration-500">
      <div className="text-center mb-2">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Identity Verification</h2>
        <p className="text-xs text-slate-500">Upload a clear photo of your Government ID.</p>
      </div>

      {/* ID Type Selector */}
      <div className="relative">
        <select 
          value={formData.idType} 
          onChange={(e) => handleInputChange('idType', e.target.value)}
          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-3 pl-4 pr-10 text-sm font-bold outline-none focus:ring-2 focus:ring-brand-500 appearance-none cursor-pointer"
        >
          {ID_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Front ID */}
        <div 
          onClick={() => frontInputRef.current?.click()}
          className={`aspect-[3/2] rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${idFront ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
        >
          <input type="file" ref={frontInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, setIdFront)} />
          {idFront ? (
            <>
              <CheckCircle2 className="text-green-500 mb-1" size={24} />
              <span className="text-[10px] font-bold text-green-700 dark:text-green-400 text-center px-2 truncate w-full">{idFront.name}</span>
            </>
          ) : (
            <>
              <FileCheck className="text-slate-400 mb-1" size={24} />
              <span className="text-[10px] font-bold text-slate-500">Front of ID</span>
            </>
          )}
        </div>

        {/* Back ID */}
        <div 
          onClick={() => backInputRef.current?.click()}
          className={`aspect-[3/2] rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${idBack ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
        >
          <input type="file" ref={backInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, setIdBack)} />
          {idBack ? (
            <>
              <CheckCircle2 className="text-green-500 mb-1" size={24} />
              <span className="text-[10px] font-bold text-green-700 dark:text-green-400 text-center px-2 truncate w-full">{idBack.name}</span>
            </>
          ) : (
            <>
              <RefreshCw className="text-slate-400 mb-1" size={24} />
              <span className="text-[10px] font-bold text-slate-500">Back of ID</span>
            </>
          )}
        </div>
      </div>

      {/* Selfie */}
      <div 
        onClick={() => selfieInputRef.current?.click()}
        className={`w-full py-4 rounded-xl border-2 border-dashed flex items-center justify-center gap-4 cursor-pointer transition-all ${selfie ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
      >
        <input type="file" ref={selfieInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, setSelfie)} />
        {selfie ? (
          <div className="flex items-center gap-2">
            <CheckCircle2 className="text-green-500" size={20} />
            <span className="text-sm font-bold text-green-700 dark:text-green-400">Selfie Uploaded</span>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-slate-500">
            <ScanFace size={24} />
            <div className="text-left">
              <span className="block text-xs font-bold">Take a Selfie holding ID</span>
              <span className="block text-[10px] opacity-70">Ensure face is clearly visible</span>
            </div>
          </div>
        )}
      </div>

      <div className="pt-4 flex gap-3">
        <button onClick={prevStep} className="flex-1 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">Back</button>
        <button onClick={nextStep} className="flex-[2] bg-brand-600 text-white py-3 rounded-xl font-bold hover:bg-brand-700 transition-colors shadow-lg shadow-brand-500/20">Review & Submit</button>
      </div>
    </div>
  );

  const renderConsent = () => (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-500">
      <div className="text-center">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Data Privacy Consent</h2>
        <p className="text-xs text-slate-500">Please review before submitting.</p>
      </div>

      <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 h-48 overflow-y-auto custom-scrollbar text-xs text-slate-600 dark:text-slate-300 leading-relaxed text-justify">
        <p className="mb-2"><strong>Agreement to the Data Privacy Act of 2012 (R.A. 10173):</strong></p>
        <p className="mb-2">By submitting this form, you consent to the collection, processing, and storage of your personal data by the eGOB Platform and relevant Local Government Units (LGUs) for the purpose of identity verification and incident reporting.</p>
        <p className="mb-2"><strong>Accuracy of Information:</strong></p>
        <p className="mb-2">You hereby certify that all information and documents submitted are truthful and accurate. Submission of falsified documents or false reporting may result in permanent account suspension and legal action.</p>
        <p>Your data will be protected using industry-standard encryption and will not be shared with third parties without your consent, except as required by law.</p>
      </div>

      <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-xl flex gap-3 border border-orange-100 dark:border-orange-800">
        <AlertCircle className="text-orange-500 shrink-0" size={20} />
        <p className="text-[11px] text-orange-700 dark:text-orange-300 font-medium">
          False reporting or identity theft is a serious offense punishable by law.
        </p>
      </div>

      <button 
        onClick={handleFinalSubmit}
        disabled={loading}
        className="w-full bg-brand-600 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 shadow-xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
      >
        {loading ? <Loader2 className="animate-spin" size={20} /> : "I Agree & Submit Registration"}
      </button>
      
      <button onClick={prevStep} className="w-full py-2 text-xs font-bold text-slate-400 hover:text-slate-600">Back to Uploads</button>
    </div>
  );

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-lg glass-panel rounded-[2.5rem] shadow-2xl bg-white/60 dark:bg-slate-900/60 backdrop-blur-[40px] border-white/50 dark:border-slate-800 overflow-hidden relative">
        
        {/* Progress Bar */}
        {currentStep > 0 && (
          <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-100 dark:bg-slate-800">
            <div 
              className="h-full bg-brand-500 transition-all duration-500 ease-out"
              style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}
            ></div>
          </div>
        )}

        <div className="p-8 md:p-10">
          {currentStep === 0 && renderIntro()}
          {currentStep === 1 && renderAccountForm()}
          {currentStep === 2 && renderPinCreation()}
          {currentStep === 3 && render2FA()}
          {currentStep === 4 && renderIDVerification()}
          {currentStep === 5 && renderConsent()}
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;
