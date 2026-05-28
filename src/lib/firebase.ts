import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer, collection, getDocs, setDoc, updateDoc, deleteDoc, addDoc, onSnapshot, query, where, orderBy, limit } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase services
let app: any;
let db: any;
let auth: any;
let isRealFirebase = false;

try {
  // Check if we are using the real cloud configuration or the fallback mock
  if (firebaseConfig.apiKey && !firebaseConfig.apiKey.includes('placeholder')) {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId || 'default');
    auth = getAuth(app);
    isRealFirebase = true;
    console.log("🔥 Firebase Services initialized successfully.");
  } else {
    console.warn("⚠️ Fallback sandbox profile loaded due to placeholder credentials.");
  }
} catch (err) {
  console.error("Failed to initialize Firebase core:", err);
}

export { app, db, auth, isRealFirebase };

// -------------------------------------------------------------
// SECURE ERROR HANDLING - CONFORMS TO THE SECURITY RULE SPEC
// -------------------------------------------------------------
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const currentAuth = auth;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentAuth?.currentUser?.uid || null,
      email: currentAuth?.currentUser?.email || null,
      emailVerified: currentAuth?.currentUser?.emailVerified || null,
      isAnonymous: currentAuth?.currentUser?.isAnonymous || null,
      tenantId: currentAuth?.currentUser?.tenantId || null,
      providerInfo: currentAuth?.currentUser?.providerData?.map((provider: any) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Secure Log Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// -------------------------------------------------------------
// CONNECTION TESTING - CONFORMS TO SKILL BOOTSTRAP MANDATE
// -------------------------------------------------------------
export async function testConnection() {
  if (!isRealFirebase || !db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("🔌 Connection test with Google Firestore backend successful.");
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration or network link.");
    }
  }
}

// Perform initial connection verification asynchronously
if (isRealFirebase) {
  testConnection().catch(err => console.error("Initial connection test failed:", err));
}
