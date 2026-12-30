// The only module that talks to Firebase. Loaded lazily by AuthGate, so the
// SDK isn't in the first download when the site runs without Firebase.

import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  connectAuthEmulator,
  deleteUser,
  getAuth,
  onAuthStateChanged,
  reauthenticateWithPopup,
  setPersistence,
  signInWithPopup,
  signOut as fbSignOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  serverTimestamp,
  setDoc,
  type Firestore,
} from 'firebase/firestore/lite';
import type { Account } from './account';
import { firebaseConfig, useEmulator } from './config';
import type { Remote } from './engine';
import { SECTIONS, decodeKey, encodeKey } from './keys';
import type { Entry } from './merge';

let app: FirebaseApp | null = null;
let auth: Auth;
let db: Firestore;

function init() {
  if (app) return;
  const cfg = firebaseConfig();
  if (!cfg) throw new Error('Firebase is not configured (VITE_FIREBASE_* env vars).');
  app = initializeApp(cfg);
  auth = getAuth(app);
  db = getFirestore(app);
  if (useEmulator()) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }
  void setPersistence(auth, browserLocalPersistence);
}

const toAccount = (u: User): Account => ({ uid: u.uid, name: u.displayName ?? u.email ?? '', email: u.email ?? '', photo: u.photoURL });

export function watchAccount(f: (a: Account | null) => void) {
  init();
  return onAuthStateChanged(auth, (u) => f(u ? toAccount(u) : null));
}

const provider = () => {
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ prompt: 'select_account' });
  return p;
};

/** Popup rather than redirect: redirect sign-in breaks in Safari / iOS when the auth domain differs from the site's. */
export async function signInWithGoogle() {
  init();
  await signInWithPopup(auth, provider());
}

export async function signOut() {
  init();
  await fbSignOut(auth);
}

/** Delete the Firebase user. Google may ask the person to sign in again first. */
export async function deleteAccountUser() {
  init();
  const u = auth.currentUser;
  if (!u) return;
  try {
    await deleteUser(u);
  } catch (e) {
    if ((e as { code?: string }).code !== 'auth/requires-recent-login') throw e;
    await reauthenticateWithPopup(u, provider());
    await deleteUser(u);
  }
}

/** The account's data: one document per section under users/{uid}/sections. */
export function firestoreRemote(uid: string): Remote {
  init();
  const sections = () => collection(db, 'users', uid, 'sections');
  return {
    async pull() {
      const out: Record<string, Entry> = {};
      const snap = await getDocs(sections());
      snap.forEach((d) => {
        const keys = d.data().keys as Record<string, unknown> | undefined;
        if (!keys || typeof keys !== 'object') return;
        for (const [field, raw] of Object.entries(keys)) {
          const e = raw as { v?: unknown; t?: unknown };
          if (!e || typeof e.t !== 'number') continue;
          out[decodeKey(field)] = { v: typeof e.v === 'string' ? e.v : null, t: e.t };
        }
      });
      return out;
    },
    async push(section, entries) {
      const keys: Record<string, Entry> = {};
      for (const [k, e] of Object.entries(entries)) keys[encodeKey(k)] = { v: e.v, t: e.t };
      // merge: true merges the `keys` map, so this section's other keys stay.
      await setDoc(doc(sections(), section), { keys, updatedAt: serverTimestamp() }, { merge: true });
    },
    async wipe() {
      await Promise.all(SECTIONS.map((s) => deleteDoc(doc(sections(), s))));
    },
  };
}
