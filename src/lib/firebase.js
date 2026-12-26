import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBjxIOdE7RtGNmK4zxm-PaXxkAxRx-2CQM",
  authDomain: "sea-breeze-resort-9923c.firebaseapp.com",
  projectId: "sea-breeze-resort-9923c",
  storageBucket: "sea-breeze-resort-9923c.firebasestorage.app",
  messagingSenderId: "949737114000",
  appId: "1:949737114000:web:b917adcfc2d99832f20b15",
  measurementId: "G-ZPVE63Q3LR"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);