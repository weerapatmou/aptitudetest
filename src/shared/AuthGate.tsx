import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { GateCard } from '@/shared/GateCard';
import { PrivacyPage } from '@/shared/PrivacyPage';
import { AccountContext, FreshDataToast, PRIVACY_HASH, type Account, type AccountApi } from '@/shared/sync/account';
import { SyncEngine, type SyncStatus } from '@/shared/sync/engine';
import { deleteAccountUser, firestoreRemote, signInWithGoogle, signOut as fbSignOut, watchAccount } from '@/shared/sync/firebase';
import { installSync, rawStorage, uninstallSync } from '@/shared/sync/install';

/** How long the first pull may hold the site back before it opens with this browser's copy. */
const FIRST_PULL_WAIT_MS = 3000;
/** Coming back to the tab pulls again, at most this often. */
const PULL_GAP_MS = 15_000;

type Phase = 'auth' | 'signed-out' | 'loading' | 'ready';

/**
 * Google sign-in for the whole site, and the sync engine for the signed-in
 * account. The site renders only after the cloud copy has been pulled, so
 * every page reads progress from all devices from the start.
 * Loaded lazily from main.tsx when Firebase is configured.
 */
export default function AuthGate({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>('auth');
  const [account, setAccount] = useState<Account | null>(null);
  const [status, setStatus] = useState<SyncStatus>('idle');
  const [fresh, setFresh] = useState(false);
  const engineRef = useRef<SyncEngine | null>(null);
  const privacy = usePrivacyRoute();

  useEffect(
    () =>
      watchAccount((a) => {
        engineRef.current?.dispose();
        engineRef.current = null;
        uninstallSync();
        setAccount(a);
        if (!a) {
          setPhase('signed-out');
          return;
        }
        setPhase('loading');
        const engine = new SyncEngine(window.localStorage, firestoreRemote(a.uid), rawStorage);
        engine.claim(a.uid);
        installSync(engine);
        engineRef.current = engine;
        engine.onStatus(setStatus);
        let opened = false;
        const first = engine.pull();
        first
          .then((changed) => {
            // Arrived after the site opened with the local copy: offer a reload.
            if (opened && changed.length) arrived(changed, setFresh);
          })
          .catch(() => undefined);
        const wait = new Promise((r) => setTimeout(r, FIRST_PULL_WAIT_MS));
        void Promise.race([first.catch(() => undefined), wait]).then(() => {
          if (engineRef.current !== engine) return;
          opened = true;
          setPhase('ready');
        });
      }),
    [],
  );

  // Push when the tab is hidden or closed; pull when it comes back.
  useEffect(() => {
    if (phase !== 'ready') return;
    let lastPull = Date.now();
    const onVisibility = () => {
      const engine = engineRef.current;
      if (!engine) return;
      if (document.visibilityState === 'hidden') {
        void engine.push();
        return;
      }
      if (Date.now() - lastPull < PULL_GAP_MS) return;
      lastPull = Date.now();
      engine
        .pull()
        .then((changed) => arrived(changed, setFresh))
        .catch(() => undefined);
    };
    const flush = () => void engineRef.current?.push();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', flush);
    window.addEventListener('online', flush);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('online', flush);
    };
  }, [phase]);

  const signOut = useCallback(async () => {
    const engine = engineRef.current;
    uninstallSync();
    if (engine) await engine.signOut();
    await fbSignOut();
    // Start clean: pages keep progress in memory too.
    window.location.reload();
  }, []);

  const deleteAccount = useCallback(async () => {
    const engine = engineRef.current;
    uninstallSync();
    if (engine) await engine.wipe();
    await deleteAccountUser();
    window.location.reload();
  }, []);

  const api = useMemo<AccountApi | null>(
    () => (account ? { account, status, signOut, deleteAccount } : null),
    [account, status, signOut, deleteAccount],
  );

  if (privacy) return <PrivacyPage />;
  if (phase === 'signed-out') return <SignIn />;
  if (phase !== 'ready' || !api) return <GateCard pose="think" title="กำลังโหลดความคืบหน้า…" />;

  return (
    <AccountContext.Provider value={api}>
      {children}
      {fresh && <FreshDataToast onReload={() => window.location.reload()} onDismiss={() => setFresh(false)} />}
    </AccountContext.Provider>
  );
}

/**
 * Another device's values were just written into localStorage. Pages that
 * keep progress in memory and listen for `storage` events (Basic Knowledge)
 * pick them up now; for the rest, offer a reload.
 */
function arrived(keys: string[], setFresh: (b: boolean) => void) {
  if (!keys.length) return;
  for (const key of keys) window.dispatchEvent(new StorageEvent('storage', { key, storageArea: window.localStorage }));
  setFresh(true);
}

/** The privacy policy opens without signing in: Google's consent screen links to it. */
function usePrivacyRoute() {
  const [on, setOn] = useState(() => window.location.hash === PRIVACY_HASH);
  useEffect(() => {
    const sync = () => setOn(window.location.hash === PRIVACY_HASH);
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  return on;
}

function SignIn() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const go = async () => {
    setBusy(true);
    setError('');
    try {
      await signInWithGoogle();
    } catch (e) {
      const code = (e as { code?: string }).code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') setError('');
      else if (code === 'auth/popup-blocked') setError('เบราว์เซอร์บล็อกหน้าต่าง login อนุญาต pop-up ของเว็บนี้แล้วลองอีกครั้ง');
      else if (code === 'auth/network-request-failed') setError('เชื่อมต่ออินเทอร์เน็ตไม่ได้ ลองอีกครั้ง');
      else setError('เข้าสู่ระบบไม่สำเร็จ ลองอีกครั้ง');
      setBusy(false);
    }
  };

  return (
    <GateCard pose="hello" title="เข้าสู่ระบบเพื่อเริ่มฝึก">
      <p className="mt-2 text-sm text-text-dim">ความคืบหน้าจะตามไปทุกเครื่องที่ใช้บัญชีเดียวกัน ทั้งคอม มือถือ และ iPad</p>
      <button
        onClick={() => void go()}
        disabled={busy}
        className="mx-auto mt-6 flex h-11 items-center gap-3 rounded-xl border border-border-strong bg-bg-card px-5 font-medium text-text transition-colors hover:bg-bg-card-hover disabled:opacity-60"
      >
        <GoogleG />
        {busy ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบด้วย Google'}
      </button>
      <p role="status" className="mt-3 min-h-5 text-sm text-wrong">
        {error}
      </p>
      <p className="mt-2 text-xs text-text-dim">
        เราเก็บแค่ชื่อ อีเมล และความคืบหน้าการฝึก ·{' '}
        <a href={PRIVACY_HASH} className="whitespace-nowrap underline underline-offset-2 hover:text-text">
          นโยบายความเป็นส่วนตัว
        </a>
      </p>
    </GateCard>
  );
}

/** Google's "G" mark, as its sign-in branding guidelines ask for. */
function GoogleG() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
