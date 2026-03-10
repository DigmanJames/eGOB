
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

/**
 * eGOB Firebase Configuration
 * Provided by user to resolve environment variable missing issues.
 */
const firebaseConfig = {
  apiKey: "AIzaSyDwVHPodYzySwHlItNsb-IL-Gi9IA4E5ZI",
  authDomain: "egob-25d3a.firebaseapp.com",
  projectId: "egob-25d3a",
  storageBucket: "egob-25d3a.firebasestorage.app",
  messagingSenderId: "341247220616",
  appId: "1:341247220616:web:2cebcd6d2df362818bb83d",
  measurementId: "G-3W1N5F8YKY"
};

// Initialize Firebase only if we have at least an API Key
let app;
try {
  // Fix: Use named imports to initialize Firebase and prevent property access errors on the module object
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
    console.log("✅ eGOB Firebase initialized successfully.");
  } else {
    app = getApp();
  }
} catch (error) {
  console.error("❌ Firebase initialization failed:", error);
}

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
