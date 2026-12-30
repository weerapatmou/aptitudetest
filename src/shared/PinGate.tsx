import { useEffect, useRef, useState, type ReactNode } from 'react';
import { GateCard } from '@/shared/GateCard';

/**
 * Entry PIN for the whole site, used only while Firebase isn't configured
 * (no VITE_FIREBASE_* env vars). Once it is, Google sign-in (AuthGate)
 * replaces it. Change the PIN here.
 *
 * This is a front-end gate only: the PIN ships inside the JS bundle, so it
 * keeps casual visitors out but is not real access control.
 */
export const SITE_PIN = '5306';

const STORAGE_KEY = 'site:unlock';

/** Small non-crypto fingerprint, so changing SITE_PIN locks every device again. */
function token(pin: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < pin.length; i++) {
    h ^= pin.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `v1:${(h >>> 0).toString(36)}`;
}

function isUnlocked(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === token(SITE_PIN);
  } catch {
    return false;
  }
}

export function PinGate({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState(isUnlocked);
  if (unlocked) return <>{children}</>;
  return (
    <PinScreen
      onUnlock={() => {
        try {
          window.localStorage.setItem(STORAGE_KEY, token(SITE_PIN));
        } catch {
          /* private mode: unlock for this visit only */
        }
        setUnlocked(true);
      }}
    />
  );
}

const LEN = SITE_PIN.length;

function PinScreen({ onUnlock }: { onUnlock: () => void }) {
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => inputRef.current?.focus(), []);

  const change = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, LEN);
    setValue(digits);
    if (digits.length < LEN) {
      if (digits.length > 0) setWrong(false);
      return;
    }
    if (digits === SITE_PIN) onUnlock();
    else {
      setWrong(true);
      setValue('');
    }
  };

  return (
    <GateCard pose={wrong ? 'oops' : 'think'} title="ใส่ PIN เพื่อเข้าใช้งาน">
      <p className="mt-1 text-sm text-text-dim">รหัส {LEN} หลัก</p>
      <label className="relative mx-auto mt-6 block w-fit cursor-text" htmlFor="site-pin">
        <span className="sr-only">PIN</span>
        <input
          ref={inputRef}
          id="site-pin"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          pattern="[0-9]*"
          maxLength={LEN}
          value={value}
          onChange={(e) => change(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-invalid={wrong}
          aria-describedby="site-pin-status"
          className="absolute inset-0 h-full w-full cursor-text opacity-0"
        />
        <span className="flex gap-3" aria-hidden="true">
          {Array.from({ length: LEN }, (_, i) => {
            const filled = i < value.length;
            const active = focused && i === Math.min(value.length, LEN - 1);
            return (
              <span
                key={i}
                className={[
                  'flex h-14 w-12 items-center justify-center rounded-[10px] border bg-bg transition-colors',
                  wrong ? 'border-wrong' : active ? 'border-accent shadow-[var(--ring)]' : 'border-border-strong',
                ].join(' ')}
              >
                {filled && <span className="h-3 w-3 rounded-full bg-text" />}
              </span>
            );
          })}
        </span>
      </label>

      <p id="site-pin-status" role="status" className="mt-4 min-h-5 text-sm text-wrong">
        {wrong ? 'PIN ไม่ถูกต้อง ลองอีกครั้ง' : ''}
      </p>
    </GateCard>
  );
}
