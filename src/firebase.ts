import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, disableNetwork } from 'firebase/firestore';
import firebaseConfigLocal from '../firebase-applet-config.json';

// Support loading from Vercel/Vite environment variables or falling back to the local json file
const metaEnv = (import.meta as any).env || {};

const config = {
  apiKey: metaEnv.VITE_FIREBASE_API_KEY || firebaseConfigLocal.apiKey,
  authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || firebaseConfigLocal.authDomain,
  projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || firebaseConfigLocal.projectId,
  storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || firebaseConfigLocal.storageBucket,
  messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || firebaseConfigLocal.messagingSenderId,
  appId: metaEnv.VITE_FIREBASE_APP_ID || firebaseConfigLocal.appId,
  firestoreDatabaseId: metaEnv.VITE_FIREBASE_FIRESTORE_DATABASE_ID || (firebaseConfigLocal as any).firestoreDatabaseId,
  measurementId: metaEnv.VITE_FIREBASE_MEASUREMENT_ID || firebaseConfigLocal.measurementId,
};

const app = getApps().length === 0 ? initializeApp(config) : getApp();

// Initialize Firestore specifying the databaseId from the config
export const db = getFirestore(app, config.firestoreDatabaseId || undefined);

// Check if using placeholder credentials to operate locally in offline-only mode.
// This prevents 10-second backend timeout warnings/errors in the browser console.
const isPlaceholderConfig = !config.projectId || 
  config.projectId.includes('remixed') || 
  config.projectId.includes('mock') ||
  config.apiKey.includes('remixed') ||
  config.apiKey.includes('mock');

if (isPlaceholderConfig) {
  console.log('Using placeholder Firebase configuration. Disabling network calls to operate Firestore in offline-only mode.');
  disableNetwork(db).catch(err => {
    console.warn('Failed to disable Firestore network:', err);
  });
}

export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();


