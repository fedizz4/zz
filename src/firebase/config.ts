import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDir6CPM7jOC-afmCSCUCLRorjEk2YfuQY",
  authDomain: "janaza-zarzis.firebaseapp.com",
  projectId: "janaza-zarzis",
  storageBucket: "janaza-zarzis.firebasestorage.app",
  messagingSenderId: "892834068552",
  appId: "1:892834068552:web:6fb5491591694e5847c07d",
  measurementId: "G-XCHLCEMHV5"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
