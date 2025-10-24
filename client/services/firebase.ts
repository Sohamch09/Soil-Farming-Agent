import type { Distributor, LogAction, LogActionType, Soil } from "@shared/api";
import { initializeApp } from "firebase/app";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword as _createUserWithEmailAndPassword, signOut as _signOut } from "firebase/auth";
import { getFirestore, collection, getDocs, addDoc, doc as firestoreDoc, updateDoc as firestoreUpdateDoc, deleteDoc as firestoreDeleteDoc } from "firebase/firestore";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";

let _app: any = null;
let _auth: any = null;
let _db: any = null;
let _storage: any = null;

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseIsConfigured = Object.values(config).every(Boolean);

function initIfNeeded() {
  if (!firebaseIsConfigured) return;
  if (_app) return;
  _app = initializeApp(config as any);
  _auth = getAuth(_app);
  _db = getFirestore(_app);
  _storage = getStorage(_app);
}

export function onAuth(cb: (user: any | null) => void) {
  initIfNeeded();
  if (!_auth) return () => {};
  return onAuthStateChanged(_auth, cb);
}

export async function signIn(email: string, password: string) {
  initIfNeeded();
  if (!_auth) throw new Error("Firebase not configured");
  return signInWithEmailAndPassword(_auth, email, password);
}

export async function signUp(email: string, password: string) {
  initIfNeeded();
  if (!_auth) throw new Error("Firebase not configured");
  return _createUserWithEmailAndPassword(_auth, email, password);
}

export async function signOut() {
  initIfNeeded();
  if (!_auth) return;
  return _signOut(_auth);
}

async function addLog(type: LogActionType, message: string, userId?: string | null) {
  initIfNeeded();
  if (!_db) return;
  const at = Date.now();
  const log: LogAction = { type, message, userId: userId ?? null, at };
  await addDoc(collection(_db, "logs"), log as any);
}

let _dbAvailable = true;

function timeoutPromise<T>(p: Promise<T>, ms = 5000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    p.then((v) => {
      clearTimeout(t);
      resolve(v);
    }, (e) => {
      clearTimeout(t);
      reject(e);
    });
  });
}

export async function fetchSoils(): Promise<Soil[]> {
  initIfNeeded();
  if (!_db || !_dbAvailable) return [];
  try {
    const snap = await timeoutPromise(getDocs(collection(_db, "soils")), 5000);
    return (snap as any).docs.map((d: any) => ({ id: d.id, ...(d.data() as any) }));
  } catch (err: any) {
    // If we hit a timeout or network issue, avoid retrying repeatedly this session
    // eslint-disable-next-line no-console
    console.error("fetchSoils error:", err);
    if (err && err.message && err.message.toLowerCase().includes("timeout")) {
      _dbAvailable = false;
    }
    return [];
  }
}

export async function fetchDistributors(): Promise<Distributor[]> {
  initIfNeeded();
  if (!_db || !_dbAvailable) return [];
  try {
    const snap = await timeoutPromise(getDocs(collection(_db, "distributors")), 5000);
    return (snap as any).docs.map((d: any) => ({ id: d.id, ...(d.data() as any) }));
  } catch (err: any) {
    // eslint-disable-next-line no-console
    console.error("fetchDistributors error:", err);
    if (err && err.message && err.message.toLowerCase().includes("timeout")) {
      _dbAvailable = false;
    }
    return [];
  }
}

export function isDbAvailable() { return _dbAvailable && !!_db; }

export async function createSoil(input: Omit<Soil, "id" | "createdAt" | "updatedAt">, file?: File, userId?: string | null) {
  initIfNeeded();
  if (!_db) throw new Error("Firebase not configured");
  const now = Date.now();
  let imageUrl: string | undefined;
  if (file && _storage) {
    const r = storageRef(_storage, `soil-images/${now}-${file.name}`);
    await uploadBytes(r, file as any);
    imageUrl = await getDownloadURL(r);
  }
  const docRef = await addDoc(collection(_db, "soils"), { ...input, imageUrl: imageUrl ?? null, createdAt: now, updatedAt: now });
  await addLog("SOIL_CREATED", `Soil \"${input.name}\" created`, userId);
  return docRef.id;
}

export async function updateSoil(id: string, patch: Partial<Soil>, userId?: string | null) {
  initIfNeeded();
  if (!_db) throw new Error("Firebase not configured");
  await firestoreUpdateDoc(firestoreDoc(_db, "soils", id), { ...patch, updatedAt: Date.now() } as any);
  await addLog("SOIL_UPDATED", `Soil updated (${id})`, userId);
}

export async function deleteSoil(id: string, userId?: string | null) {
  initIfNeeded();
  if (!_db) throw new Error("Firebase not configured");
  await firestoreDeleteDoc(firestoreDoc(_db, "soils", id));
  await addLog("SOIL_DELETED", `Soil deleted (${id})`, userId);
}

export async function createDistributor(input: Omit<Distributor, "id" | "createdAt" | "updatedAt">, userId?: string | null) {
  initIfNeeded();
  if (!_db) throw new Error("Firebase not configured");
  const now = Date.now();
  const docRef = await addDoc(collection(_db, "distributors"), { ...input, createdAt: now, updatedAt: now });
  await addLog("DISTRIBUTOR_CREATED", `Distributor \"${input.name}\" created`, userId);
  return docRef.id;
}

export async function updateDistributor(id: string, patch: Partial<Distributor>, userId?: string | null) {
  initIfNeeded();
  if (!_db) throw new Error("Firebase not configured");
  await firestoreUpdateDoc(firestoreDoc(_db, "distributors", id), { ...patch, updatedAt: Date.now() } as any);
  await addLog("DISTRIBUTOR_UPDATED", `Distributor updated (${id})`, userId);
}

export async function deleteDistributor(id: string, userId?: string | null) {
  initIfNeeded();
  if (!_db) throw new Error("Firebase not configured");
  await firestoreDeleteDoc(firestoreDoc(_db, "distributors", id));
  await addLog("DISTRIBUTOR_DELETED", `Distributor deleted (${id})`, userId);
}

export function getAuthInstance() { return _auth; }
