
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAJF8lD9FHYD6raZG63XrcTWtB7wWR5-So",
  authDomain: "project-1-akram.firebaseapp.com",
  projectId: "project-1-akram",
  storageBucket: "project-1-akram.firebasestorage.app",
  messagingSenderId: "718761637304",
  appId: "1:718761637304:web:19aff751b0b8978bac0b4d",
  measurementId: "G-FGVFK3NZ9F"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
