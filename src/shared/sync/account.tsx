import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { SyncStatus } from './engine';

// The signed-in account as the pages see it. No Firebase import here, so the
// header (and every test that renders it) stays light; AuthGate provides the
// value. With no provider (PIN mode, tests) the account menu doesn't render.

export type Account = { uid: string; name: string; email: string; photo: string | null };

export type AccountApi = {
  account: Account;
  status: SyncStatus;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
};

export const AccountContext = createContext<AccountApi | null>(null);
export const useAccount = () => useContext(AccountContext);

export const PRIVACY_HASH = '#/privacy';

const STATUS_TEXT: Record<SyncStatus, string> = {
  idle: 'บันทึกในบัญชีแล้ว',
  syncing: 'กำลังซิงก์…',
  offline: 'ออฟไลน์ · จะซิงก์เมื่อกลับมาออนไลน์',
};

function Avatar({ account, size = 32 }: { account: Account; size?: number }) {
  const [broken, setBroken] = useState(false);
  if (account.photo && !broken)
    return (
      <img
        src={account.photo}
        alt=""
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className="rounded-full"
        style={{ width: size, height: size }}
      />
    );
  return (
    <span
      className="inline-flex items-center justify-center rounded-full bg-accent font-medium text-white"
      style={{ width: size, height: size, fontSize: size * 0.45 }}
    >
      {(account.name || account.email || '?').trim().charAt(0).toUpperCase()}
    </span>
  );
}

/** Avatar button in the site header with sign-out, delete-account and the privacy policy. */
export function AccountMenu() {
  const api = useAccount();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  if (!api) return null;
  const { account, status } = api;

  const run = async (f: () => Promise<void>) => {
    setBusy(true);
    try {
      await f();
    } catch {
      setBusy(false);
      window.alert('ทำรายการไม่สำเร็จ ลองใหม่อีกครั้ง');
    }
  };

  const remove = () => {
    const ok = window.confirm(
      'ลบบัญชีและข้อมูลทั้งหมด?\n\nความคืบหน้า คะแนน และข้อความที่เขียนในส่วน Interview จะถูกลบจากทุกเครื่องและกู้คืนไม่ได้',
    );
    if (ok) void run(api.deleteAccount);
  };

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`บัญชี: ${account.name || account.email}`}
        className="relative block rounded-full focus-visible:shadow-[var(--ring)] outline-none"
      >
        <Avatar account={account} />
        {status !== 'idle' && (
          <span
            aria-hidden
            className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-bg ${status === 'offline' ? 'bg-accent-warm' : 'bg-accent'}`}
          />
        )}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-11 z-40 w-72 rounded-2xl border border-border bg-bg-card p-2 text-left shadow-[var(--clay)]"
        >
          <div className="flex items-center gap-3 px-2 py-2">
            <Avatar account={account} size={40} />
            <div className="min-w-0">
              <div className="truncate font-medium text-text">{account.name}</div>
              <div className="truncate text-xs text-text-dim">{account.email}</div>
            </div>
          </div>
          <p className="mx-2 mb-2 rounded-lg bg-bg px-2 py-1.5 text-xs text-text-dim" role="status">
            {STATUS_TEXT[status]}
          </p>
          <MenuItem onClick={() => void run(api.signOut)} disabled={busy}>
            ออกจากระบบ
          </MenuItem>
          <MenuItem
            onClick={() => {
              setOpen(false);
              window.location.hash = PRIVACY_HASH;
            }}
          >
            นโยบายความเป็นส่วนตัว
          </MenuItem>
          <div className="my-1 h-px bg-border" />
          <MenuItem onClick={remove} disabled={busy} danger>
            ลบบัญชีและข้อมูล
          </MenuItem>
        </div>
      )}
    </div>
  );
}

function MenuItem({ children, onClick, disabled, danger }: { children: string; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      role="menuitem"
      onClick={onClick}
      disabled={disabled}
      className={`block w-full rounded-lg px-2 py-2 text-left text-sm transition-colors hover:bg-bg-card-hover disabled:opacity-50 ${danger ? 'text-wrong' : 'text-text'}`}
    >
      {children}
    </button>
  );
}

/** Shown when another device's progress arrived while this page was open. */
export function FreshDataToast({ onReload, onDismiss }: { onReload: () => void; onDismiss: () => void }) {
  return (
    <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4" role="status">
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-bg-card py-2 pl-4 pr-2 text-sm text-text shadow-[var(--clay)]">
        <span>มีความคืบหน้าใหม่จากอุปกรณ์อื่น</span>
        <button onClick={onReload} className="rounded-[10px] bg-accent px-3 h-8 font-medium text-white">
          โหลดใหม่
        </button>
        <button onClick={onDismiss} aria-label="ปิด" className="rounded-[10px] px-2 h-8 text-text-dim hover:bg-bg-card-hover">
          ✕
        </button>
      </div>
    </div>
  );
}
