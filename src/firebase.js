

import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCn0uMPjsepIMtquk7ncfSP_hJ4_xH7BYc",
  authDomain: "poligamer-566ad.firebaseapp.com",
  projectId: "poligamer-566ad",
  storageBucket: "poligamer-566ad.firebasestorage.app",
  messagingSenderId: "450012861052",
  appId: "1:450012861052:web:c7e71d2a7029f1bba3eff9"
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export const authFirebase = getAuth(app);
export const dbFirebase = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();