// Firebase web config from VITE_FIREBASE_* env vars (Vercel project settings,
// or .env.local for dev). These values are public by design: they identify
// the project; Firestore rules and Google sign-in are what protect the data.
// Without them the site falls back to the PIN gate.

export type FirebaseConfig = { apiKey: string; authDomain: string; projectId: string; appId: string };

export function firebaseConfig(): FirebaseConfig | null {
  const cfg = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '',
  };
  return cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId ? cfg : null;
}

export const isCloudConfigured = () => firebaseConfig() !== null;

/** VITE_FIREBASE_EMULATOR=1: talk to `firebase emulators:start` on this machine instead. */
export const useEmulator = () => import.meta.env.VITE_FIREBASE_EMULATOR === '1';
