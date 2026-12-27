import { useEffect, useRef } from 'react';

/** Option index for 1–5 / A–E, else null. */
export function optionKey(e: KeyboardEvent): number | null {
  if (e.ctrlKey || e.metaKey || e.altKey) return null;
  const k = e.key.toLowerCase();
  if (k >= '1' && k <= '5') return Number(k) - 1;
  const i = 'abcde'.indexOf(k);
  return k.length === 1 && i >= 0 ? i : null;
}

/** Window keydown while `enabled`, ignoring typing in form fields. */
export function useHotkeys(enabled: boolean, onKey: (e: KeyboardEvent) => void) {
  const ref = useRef(onKey);
  ref.current = onKey;
  useEffect(() => {
    if (!enabled) return;
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      ref.current(e);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [enabled]);
}
