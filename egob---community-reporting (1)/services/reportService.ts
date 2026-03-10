
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp, 
  where,
  updateDoc,
  doc,
  Timestamp,
  getDocs,
  limit,
  deleteDoc,
  QuerySnapshot,
  DocumentData
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage, auth } from "./firebase";

export interface ReportData {
  id?: string;
  ticketId?: string;
  userId: string;
  userName: string;
  title: string;
  category: string;
  description: string;
  location: string;
  imageUrl: string;
  status: 'Submitted' | 'Reviewing' | 'In Progress' | 'Resolved' | 'Duplicate' | 'Closed';
  urgency: 'Low' | 'Medium' | 'High' | 'Critical';
  timestamp: number | null;
  upvotes: number;
  assignedDepartment?: string;
  // Duplicate Detection Fields
  isPotentialDuplicate?: boolean;
  similarityScore?: number;
  relatedReportId?: string; // If duplicate, this is the Parent ID
  chatDeleted?: boolean;
  chatStatus?: 'Open' | 'Resolved' | 'Closed';
  chatResolvedAt?: number;
  resolvedAt?: number;
  lastCitizenReplyAt?: number;
}

export interface MessageData {
  id?: string;
  text: string;
  sender: 'user' | 'official' | 'system';
  senderName?: string;
  timestamp: any;
  isAutoReply?: boolean;
}

export interface UserData {
  uid: string;
  name: string;
  email: string;
  role: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  verificationData?: {
    idType: string;
    frontUrl: string;
    backUrl: string;
    selfieUrl: string;
    submittedAt: string;
  };
  rejectionReason?: {
    title: string;
    message: string;
    guidance: string;
  };
  createdAt: string;
}

/**
 * Recursively sanitizes data to ensure it is JSON-safe and free of circular references.
 * Converts Timestamps to milliseconds and DocumentReferences to paths.
 */
const sanitizeData = (data: any): any => {
  if (data === null || data === undefined) return data;

  // Handle Timestamp (instanceof check might fail across bundles, so we check properties)
  if (data instanceof Timestamp || (typeof data.toMillis === 'function')) {
    return data.toMillis();
  }
  
  // Handle raw object-like Timestamp
  if (typeof data === 'object' && data.seconds !== undefined && data.nanoseconds !== undefined && Object.keys(data).length <= 2) {
    return new Timestamp(data.seconds, data.nanoseconds).toMillis();
  }

  // Handle DocumentReference (Circular structure!)
  if (typeof data === 'object' && data.firestore && data.path) {
    return data.path; 
  }

  // Handle Array
  if (Array.isArray(data)) {
    return data.map(item => sanitizeData(item));
  }

  // Handle Object
  if (typeof data === 'object') {
    const sanitized: any = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        sanitized[key] = sanitizeData(data[key]);
      }
    }
    return sanitized;
  }

  // Return primitive
  return data;
};

// Text Normalization for Similarity Check
const normalizeText = (text: string): string => {
  if (!text) return "";
  return String(text)
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\bst\b/g, "street")
    .replace(/\bbrgy\b/g, "barangay")
    .replace(/\bave\b/g, "avenue")
    .replace(/\bpurok\b/g, "p")
    .replace(/\bsubd\b/g, "subdivision")
    .trim();
};

// Aggressive normalization for strict checking
const strictNormalize = (text: string): string => {
    return String(text).toLowerCase().replace(/[^a-z0-9]/g, "");
};

// Jaccard Similarity Algorithm (Intersection over Union)
const calculateJaccardSimilarity = (str1: string, str2: string): number => {
  const norm1 = normalizeText(str1);
  const norm2 = normalizeText(str2);
  
  if (!norm1 || !norm2) return 0;
  if (norm1 === norm2) return 1;

  const s1 = new Set(norm1.split(" "));
  const s2 = new Set(norm2.split(" "));
  const intersection = new Set([...s1].filter(x => s2.has(x)));
  const union = new Set([...s1, ...s2]);
  
  if (union.size === 0) return 0;
  return intersection.size / union.size;
};

// Overlap Coefficient Algorithm (Intersection over Min Set Size)
// Better for detecting if one text is largely contained in another (e.g., partial addresses)
const calculateOverlapCoefficient = (str1: string, str2: string): number => {
  const norm1 = normalizeText(str1);
  const norm2 = normalizeText(str2);
  
  if (!norm1 || !norm2) return 0;
  if (norm1 === norm2) return 1;

  const s1 = new Set(norm1.split(" "));
  const s2 = new Set(norm2.split(" "));
  const intersection = new Set([...s1].filter(x => s2.has(x)));
  
  const minSize = Math.min(s1.size, s2.size);
  if (minSize === 0) return 0;
  
  return intersection.size / minSize;
};

export const uploadReportImage = async (file: File): Promise<string> => {
  const storageRef = ref(storage, `reports/${Date.now()}_${file.name}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
};

export const createReport = async (data: Omit<ReportData, 'id' | 'ticketId' | 'timestamp' | 'userId' | 'userName' | 'status' | 'upvotes' | 'assignedDepartment'>) => {
  const user = auth.currentUser;
  if (!user) throw new Error("Must be logged in to report");

  // Duplicate Detection Logic
  let isPotentialDuplicate = false;
  let similarityScore = 0;
  let relatedReportId = "";

  // Expanded time window: 24 hours
  const windowTime = Date.now() - (24 * 60 * 60 * 1000);
  
  const recentQuery = query(
    collection(db, "reports"),
    orderBy("timestamp", "desc"),
    limit(50) 
  );

  try {
    const snapshot = await getDocs(recentQuery);
    
    // Convert current data for comparison
    const currentTitle = strictNormalize(data.title);
    const currentLocation = strictNormalize(data.location);
    const currentContent = `${data.title} ${data.description}`;

    for (const docSnap of snapshot.docs) {
      const prevReport = docSnap.data() as ReportData;
      
      // CRITICAL: Skip comparing against reports that are already duplicates to prevent chaining
      if (prevReport.status === 'Duplicate') continue;

      // Filter out reports older than 24h manually if firestore query didn't restrict it perfectly
      let prevTime = 0;
      if ((prevReport.timestamp as any) instanceof Timestamp) {
        prevTime = (prevReport.timestamp as any).toMillis();
      } else if (typeof prevReport.timestamp === 'number') {
        prevTime = prevReport.timestamp;
      }
      
      if (prevTime > windowTime) {
        const prevTitle = strictNormalize(prevReport.title || "");
        const prevLocation = strictNormalize(prevReport.location || "");

        // 1. Strict Short-Circuit: If Title AND Location are almost identical
        if (currentTitle === prevTitle && currentLocation.includes(prevLocation.substring(0, 10))) {
             isPotentialDuplicate = true;
             similarityScore = 99; 
             relatedReportId = docSnap.id;
             break;
        }

        // 2. Fuzzy Logic
        // Use Overlap Coefficient for Location (better for "St" vs "Street" vs "Main St near Church")
        const locScore = calculateOverlapCoefficient(String(data.location || ""), String(prevReport.location || ""));
        
        // Use Jaccard for content (requires more substantial match)
        const prevContentStr = `${prevReport.title || ""} ${prevReport.description || ""}`;
        const contentScore = calculateJaccardSimilarity(currentContent, prevContentStr);

        // Logic A: High Location Similarity (Catch "hey" vs "tite" at same place)
        if (locScore >= 0.85) {
             isPotentialDuplicate = true;
             similarityScore = Math.max(Math.round(locScore * 100), 50);
             relatedReportId = docSnap.id;
             break;
        }

        // Logic B: Moderate Location + Moderate Content (Standard duplicate)
        // Weighted Score: Location (70%) + Content (30%)
        const combinedScore = (locScore * 0.7) + (contentScore * 0.3);

        if (combinedScore >= 0.5) {
          isPotentialDuplicate = true;
          similarityScore = Math.round(combinedScore * 100);
          relatedReportId = docSnap.id;
          break; 
        }
      }
    }
  } catch (err) {
    console.warn("Duplicate check encountered an issue:", err);
  }

  // Explicitly construct payload to avoid circular structures
  const ticketId = Math.random().toString(36).substring(2, 10).toUpperCase();
  const payload = {
    title: String(data.title || ""),
    category: String(data.category || ""),
    description: String(data.description || ""),
    location: String(data.location || ""),
    urgency: String(data.urgency || "Medium"),
    imageUrl: String(data.imageUrl || ""),
    userId: user.uid,
    userName: user.displayName || "Anonymous Citizen",
    status: 'Submitted',
    upvotes: 0,
    timestamp: serverTimestamp(),
    assignedDepartment: 'Unassigned',
    isPotentialDuplicate: !!isPotentialDuplicate,
    similarityScore: Number(similarityScore),
    relatedReportId: relatedReportId ? String(relatedReportId) : null,
    ticketId: ticketId
  };

  const docRef = await addDoc(collection(db, "reports"), payload);

  await createNotification(
    user.uid,
    "Report Submitted",
    `Your report "${data.title}" has been successfully recorded.`,
    "info"
  );

  await addDoc(collection(db, "notifications"), {
    userId: 'OFFICIAL_BROADCAST',
    title: "New Incident Reported",
    desc: `[${data.category}] "${data.title}" was reported at ${data.location}.${isPotentialDuplicate ? ' (Potential Duplicate)' : ''}`,
    iconType: isPotentialDuplicate ? "alert" : "info",
    read: false,
    timestamp: serverTimestamp()
  });

  return docRef.id;
};

export const updateReportStatus = async (reportId: string, status: ReportData['status']) => {
  const reportRef = doc(db, "reports", reportId);
  const updateData: any = { status };
  if (status === 'Resolved') {
    updateData.resolvedAt = Date.now();
  }
  return updateDoc(reportRef, updateData);
};

export const updateChatStatus = async (reportId: string, chatStatus: 'Open' | 'Resolved' | 'Closed') => {
  const reportRef = doc(db, "reports", reportId);
  const updateData: any = { chatStatus };
  if (chatStatus === 'Resolved') {
    updateData.chatResolvedAt = Date.now();
  }
  return updateDoc(reportRef, updateData);
};

export const assignDepartment = async (reportId: string, department: string) => {
  const reportRef = doc(db, "reports", reportId);
  return updateDoc(reportRef, { 
    assignedDepartment: department,
    status: 'In Progress'
  });
};

export const confirmDuplicateReport = async (reportId: string, parentReportId: string, childUserId: string) => {
  const reportRef = doc(db, "reports", reportId);
  await updateDoc(reportRef, { 
    status: 'Duplicate',
    isPotentialDuplicate: false,
    relatedReportId: parentReportId 
  });

  await createNotification(
    childUserId,
    "Report Merged",
    `Your report has been linked to an existing ticket (#${parentReportId.slice(-6)}). You will receive updates from the main ticket.`,
    "info"
  );
};

export const markReportAsUnique = async (reportId: string) => {
  const reportRef = doc(db, "reports", reportId);
  await updateDoc(reportRef, { 
    isPotentialDuplicate: false,
    relatedReportId: null
  });
};

export const deleteReport = async (reportId: string) => {
  const reportRef = doc(db, "reports", reportId);
  await deleteDoc(reportRef);
};

export const subscribeToReports = (callback: (reports: ReportData[]) => void) => {
  const q = query(collection(db, "reports"), orderBy("timestamp", "desc"));
  return onSnapshot(q, (snapshot: QuerySnapshot<DocumentData>) => {
    const reports = snapshot.docs.map(doc => ({
      id: doc.id,
      ...sanitizeData(doc.data())
    } as ReportData));
    callback(reports);
  });
};

export const subscribeToUserReports = (userId: string, callback: (reports: ReportData[]) => void) => {
  const q = query(
    collection(db, "reports"), 
    where("userId", "==", userId)
  );
  
  return onSnapshot(q, (snapshot: QuerySnapshot<DocumentData>) => {
    const reports = snapshot.docs.map(doc => ({
      id: doc.id,
      ...sanitizeData(doc.data())
    } as ReportData));
    
    const sortedReports = reports.sort((a, b) => {
      const timeA = typeof a.timestamp === 'number' ? a.timestamp : 0;
      const timeB = typeof b.timestamp === 'number' ? b.timestamp : 0;
      return timeB - timeA;
    });
    
    callback(sortedReports);
  });
};

// --- CHAT FUNCTIONS ---

export const subscribeToReportMessages = (reportId: string, callback: (messages: MessageData[]) => void) => {
  if (!reportId) return () => {};
  
  const q = query(
    collection(db, "reports", reportId, "messages"),
    orderBy("timestamp", "asc")
  );

  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map(doc => ({
      id: doc.id,
      ...sanitizeData(doc.data())
    } as MessageData));
    callback(messages);
  });
};

export const sendReportMessage = async (
  reportId: string, 
  text: string, 
  sender: 'user' | 'official' | 'system',
  senderName: string
) => {
  if (!text.trim()) return;

  const messagesRef = collection(db, "reports", reportId, "messages");
  
  // Send the user message
  await addDoc(messagesRef, {
    text,
    sender,
    senderName,
    timestamp: serverTimestamp()
  });

  if (sender === 'user') {
    const reportRef = doc(db, "reports", reportId);
    await updateDoc(reportRef, { lastCitizenReplyAt: Date.now() });
  }

  // Check if this is the first message (simple check: if only 1 message exists now)
  // In a robust system, we'd query count or check a flag on the report.
  // For frontend demo, we'll optimistically check the client state or just trigger if text matches a pattern.
  // Better approach: We trigger the auto-reply from the UI logic if the array was empty before this send.
};

export const deleteReportChat = async (reportId: string) => {
  const reportRef = doc(db, "reports", reportId);
  return updateDoc(reportRef, { chatDeleted: true });
};

export const sendSystemAutoResponse = async (reportId: string) => {
  const messagesRef = collection(db, "reports", reportId, "messages");
  await addDoc(messagesRef, {
    text: "Thank you for your report. An admin has been notified and will respond shortly.",
    sender: 'system',
    senderName: 'eGOB Helpdesk',
    timestamp: serverTimestamp(),
    isAutoReply: true
  });
};

// --- USER VERIFICATION FUNCTIONS ---

export const subscribeToPendingUsers = (callback: (users: UserData[]) => void) => {
  const q = query(
    collection(db, "users"),
    where("verificationStatus", "==", "pending")
  );
  
  return onSnapshot(q, (snapshot: QuerySnapshot<DocumentData>) => {
    const users = snapshot.docs.map(doc => ({
      uid: doc.id,
      ...sanitizeData(doc.data())
    } as UserData));
    callback(users);
  });
};

export const verifyUser = async (userId: string) => {
  const userRef = doc(db, "users", userId);
  await updateDoc(userRef, { verificationStatus: 'verified' });
  
  await createNotification(
    userId,
    "Account Verified",
    "Your identity has been verified. You can now submit official reports.",
    "success"
  );
};

export const rejectUser = async (userId: string, reasonTitle: string, reasonMessage: string, guidance: string) => {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, { 
      verificationStatus: 'rejected',
      rejectionReason: {
        title: reasonTitle,
        message: reasonMessage,
        guidance: guidance
      }
    });
    
    await createNotification(
      userId,
      `Verification Rejected: ${reasonTitle}`,
      `Reason: ${reasonMessage}. Action: ${guidance}`,
      "alert"
    );
};

export const resubmitVerification = async (
  userId: string, 
  idType: string, 
  frontFile: File, 
  backFile: File, 
  selfieFile: File
) => {
  // Upload new images
  const uploadFile = async (file: File, path: string) => {
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
  };

  const frontUrl = await uploadFile(frontFile, `users/${userId}/id_front_${Date.now()}`);
  const backUrl = await uploadFile(backFile, `users/${userId}/id_back_${Date.now()}`);
  const selfieUrl = await uploadFile(selfieFile, `users/${userId}/selfie_${Date.now()}`);

  const userRef = doc(db, "users", userId);
  await updateDoc(userRef, {
    verificationStatus: 'pending',
    verificationData: {
      idType,
      frontUrl,
      backUrl,
      selfieUrl,
      submittedAt: new Date().toISOString()
    }
  });

  await createNotification(
    userId,
    "Verification Resubmitted",
    "Your documents have been updated and are now pending review.",
    "info"
  );
};

export const createNotification = async (userId: string, title: string, desc: string, iconType: string) => {
  return addDoc(collection(db, "notifications"), {
    userId,
    title,
    desc,
    iconType,
    read: false,
    timestamp: serverTimestamp()
  });
};

export const markNotificationAsRead = async (notificationId: string) => {
  try {
    const notifRef = doc(db, "notifications", notificationId);
    await updateDoc(notifRef, { read: true });
  } catch (error) {
    console.error("Error marking notification as read:", error);
  }
};

export const subscribeToNotifications = (userId: string, callback: (notifs: any[]) => void) => {
  const q = query(
    collection(db, "notifications"),
    where("userId", "==", userId)
  );
  
  return onSnapshot(q, (snapshot: QuerySnapshot<DocumentData>) => {
    const notifs = snapshot.docs.map(doc => ({
      id: doc.id,
      ...sanitizeData(doc.data())
    }));
    
    const sortedNotifs = notifs.sort((a: any, b: any) => {
      const timeA = typeof a.timestamp === 'number' ? a.timestamp : 0;
      const timeB = typeof b.timestamp === 'number' ? b.timestamp : 0;
      return timeB - timeA;
    });
    
    callback(sortedNotifs);
  });
};

export const subscribeToOfficialNotifications = (callback: (notifs: any[]) => void) => {
  const q = query(
    collection(db, "notifications"),
    where("userId", "==", "OFFICIAL_BROADCAST")
  );
  
  return onSnapshot(q, (snapshot: QuerySnapshot<DocumentData>) => {
    const notifs = snapshot.docs.map(doc => ({
      id: doc.id,
      ...sanitizeData(doc.data())
    }));
    
    const sortedNotifs = notifs.sort((a: any, b: any) => {
      const timeA = typeof a.timestamp === 'number' ? a.timestamp : 0;
      const timeB = typeof b.timestamp === 'number' ? b.timestamp : 0;
      return timeB - timeA;
    });
    
    callback(sortedNotifs);
  });
};
