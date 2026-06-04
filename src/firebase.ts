/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  collection, 
  getDocs, 
  setDoc, 
  getDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy,
  getDocFromServer
} from 'firebase/firestore';
import { BlogPost, AdPlacement } from './types';
import firebaseConfigRaw from '../firebase-applet-config.json';

// Support environment variable fallbacks/overrides (ideal for Vercel production setup)
const firebaseConfig = {
  apiKey: (import.meta as any).env.VITE_FIREBASE_API_KEY || firebaseConfigRaw.apiKey,
  authDomain: (import.meta as any).env.VITE_FIREBASE_AUTH_DOMAIN || firebaseConfigRaw.authDomain,
  projectId: (import.meta as any).env.VITE_FIREBASE_PROJECT_ID || firebaseConfigRaw.projectId,
  storageBucket: (import.meta as any).env.VITE_FIREBASE_STORAGE_BUCKET || firebaseConfigRaw.storageBucket,
  messagingSenderId: (import.meta as any).env.VITE_FIREBASE_MESSAGING_SENDER_ID || firebaseConfigRaw.messagingSenderId,
  appId: (import.meta as any).env.VITE_FIREBASE_APP_ID || firebaseConfigRaw.appId,
  firestoreDatabaseId: (import.meta as any).env.VITE_FIREBASE_FIRESTORE_DATABASE_ID || firebaseConfigRaw.firestoreDatabaseId || "(default)"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth();

// Test the connection as requested by Firebase Integration Skill constraints
async function testConnection() {
  try {
    const testRef = doc(db, 'test', 'connection');
    await getDocFromServer(testRef);
    console.log("Firebase Connection verified successfully.");
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. The client is offline.");
    }
  }
}
testConnection();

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
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error Details: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Parse diverse timestamp formats (milliseconds, Firestore Timestamps, ISO strings, Dates) safely
function parseTimestamp(val: any): number {
  if (!val) return Date.now();
  if (typeof val === 'number') {
    // If it is a seconds timestamp instead of milliseconds, scale it
    if (val < 9999999999) return val * 1000;
    return val;
  }
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return isNaN(parsed) ? Date.now() : parsed;
  }
  if (typeof val === 'object') {
    if (typeof val.seconds === 'number') {
      return val.seconds * 1000;
    }
    if (typeof val.getTime === 'function') {
      return val.getTime();
    }
  }
  return Date.now();
}

// Map database fields correctly
function mapDocToBlogPost(docData: any, docId?: string): BlogPost {
  return {
    id: docData.id || docId || '',
    title: docData.title || '',
    slug: docData.slug || '',
    category: docData.category || 'General',
    summary: docData.summary || '',
    content: docData.content || '',
    youtubeUrl: docData.youtubeUrl || null,
    bannerImage: docData.bannerImage || null,
    createdAt: parseTimestamp(docData.createdAt),
    updatedAt: parseTimestamp(docData.updatedAt),
    views: docData.views || 0,
    likes: docData.likes || 0,
    isYoutubeTemplate: docData.isYoutubeTemplate ?? true,
    prompts: docData.prompts || [],
    downloadableAssets: docData.downloadableAssets || [],
    websiteLinks: docData.websiteLinks || [],
    adPositions: docData.adPositions || { header: true, midContent: true, sidebar: true, footer: true }
  };
}

// Utility to recursively sanitize any object for Firestore by converting or removing 'undefined' values
export function sanitizeForFirestore(val: any): any {
  if (val === undefined) {
    return null;
  }
  if (val === null) {
    return null;
  }
  if (Array.isArray(val)) {
    return val.map(sanitizeForFirestore);
  }
  if (typeof val === 'object') {
    const cleaned: any = {};
    for (const key of Object.keys(val)) {
      const value = val[key];
      if (value !== undefined) {
        cleaned[key] = sanitizeForFirestore(value);
      }
    }
    return cleaned;
  }
  return val;
}

// --- CLOUD FIREBASE IMPLEMENTATIONS ---

export async function fetchAllPostsFromCloud(): Promise<BlogPost[]> {
  const collectionPath = 'posts';
  try {
    const q = query(collection(db, collectionPath), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const results: BlogPost[] = [];
    snapshot.forEach(docSnap => {
      results.push(mapDocToBlogPost(docSnap.data(), docSnap.id));
    });
    return results;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, collectionPath);
  }
}

export async function savePostToCloud(post: BlogPost): Promise<void> {
  const collectionPath = 'posts';
  try {
    const docRef = doc(db, collectionPath, post.id);
    const sanitizedData = sanitizeForFirestore({
      ...post,
      updated_at_server: new Date().toISOString()
    });
    await setDoc(docRef, sanitizedData);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${collectionPath}/${post.id}`);
  }
}

export async function updatePostInCloud(id: string, postData: Partial<BlogPost>): Promise<void> {
  const collectionPath = 'posts';
  try {
    const docRef = doc(db, collectionPath, id);
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      const sanitizedData = sanitizeForFirestore({
        ...existingSnap.data(),
        ...postData,
        updatedAt: Date.now(),
        updated_at_server: new Date().toISOString()
      });
      await setDoc(docRef, sanitizedData, { merge: true });
    } else {
      // If doc is missing on cloud, write complete local state
      const localData = localStorage.getItem("mallu_prompter_posts") || localStorage.getItem("akhil_codez_posts");
      if (localData) {
        const posts: BlogPost[] = JSON.parse(localData);
        const match = posts.find(p => p.id === id);
        if (match) {
          const sanitizedMatch = sanitizeForFirestore({
            ...match,
            ...postData,
            id,
            updated_at_server: new Date().toISOString()
          });
          await setDoc(docRef, sanitizedMatch);
          return;
        }
      }
      // Fail-safe simple set
      const sanitizedData = sanitizeForFirestore({
        ...postData,
        id,
        updatedAt: Date.now(),
        updated_at_server: new Date().toISOString()
      });
      await setDoc(docRef, sanitizedData, { merge: true });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${collectionPath}/${id}`);
  }
}

export async function trackDeletedPostInCloud(id: string): Promise<void> {
  const collectionPath = 'deleted_posts';
  try {
    const docRef = doc(db, collectionPath, id);
    await setDoc(docRef, { deletedAt: Date.now() });
  } catch (err) {
    console.error("Failed to track deleted post in cloud: ", err);
  }
}

export async function fetchDeletedPostIdsFromCloud(): Promise<string[]> {
  const collectionPath = 'deleted_posts';
  try {
    const snapshot = await getDocs(collection(db, collectionPath));
    const ids: string[] = [];
    snapshot.forEach(docSnap => {
      // Filter out our special purge timestamp document so it is not treated as a deleted post ID
      if (docSnap.id !== 'global_purge_timestamp') {
        ids.push(docSnap.id);
      }
    });
    return ids;
  } catch (err) {
    console.error("Failed to fetch deleted posts from cloud: ", err);
    return [];
  }
}

export async function fetchPurgeTimestampFromCloud(): Promise<number> {
  const collectionPath = 'deleted_posts';
  try {
    const docRef = doc(db, collectionPath, 'global_purge_timestamp');
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data().timestamp || 0;
    }
  } catch (err) {
    console.warn("Failed to fetch global purge timestamp from cloud: ", err);
  }
  return 0;
}

export async function savePurgeTimestampToCloud(timestamp: number): Promise<void> {
  const collectionPath = 'deleted_posts';
  try {
    const docRef = doc(db, collectionPath, 'global_purge_timestamp');
    await setDoc(docRef, { timestamp });
  } catch (err) {
    console.error("Failed to save global purge timestamp to cloud: ", err);
  }
}

export async function deletePostFromCloud(id: string): Promise<void> {
  const collectionPath = 'posts';
  try {
    const docRef = doc(db, collectionPath, id);
    await deleteDoc(docRef);
    // Track deleted post ID in firebase so other clients can filter it out of localStorage
    await trackDeletedPostInCloud(id);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${collectionPath}/${id}`);
  }
}

export async function deleteAllPostsFromCloud(): Promise<void> {
  const collectionPath = 'posts';
  try {
    const snapshot = await getDocs(collection(db, collectionPath));
    const deletePromises: Promise<void>[] = [];
    snapshot.forEach(docSnap => {
      deletePromises.push(deleteDoc(doc(db, collectionPath, docSnap.id)));
      deletePromises.push(trackDeletedPostInCloud(docSnap.id));
    });
    await Promise.all(deletePromises);
  } catch (err) {
    console.error("Failed to delete all posts from cloud Firestore: ", err);
  }
}

export async function fetchAdPlacementsFromCloud(): Promise<AdPlacement[]> {
  const collectionPath = 'ad_placements';
  try {
    const snapshot = await getDocs(collection(db, collectionPath));
    const pl: AdPlacement[] = [];
    snapshot.forEach(docSnap => {
      pl.push(docSnap.data() as AdPlacement);
    });
    return pl;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, collectionPath);
  }
}

export async function saveAdPlacementsToCloud(placements: AdPlacement[]): Promise<void> {
  const collectionPath = 'ad_placements';
  try {
    for (const p of placements) {
      const docRef = doc(db, collectionPath, p.id);
      await setDoc(docRef, p);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, collectionPath);
  }
}
