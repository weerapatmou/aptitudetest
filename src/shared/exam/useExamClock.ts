import { useEffect, useRef, useState } from 'react';

/**
 * Countdown for exam mode. `limitSec` null/0 = no limit (returns remaining
 * null). Calls `onExpire` once when time runs out while `running`.
 */
export function useExamClock(
  limitSec: number | null,
  running: boolean,
  onExpire: () => void,
): { remaining: number | null; elapsed: number } {
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef<number | null>(null);
  const firedRef = useRef(false);
  const expireRef = useRef(onExpire);
  expireRef.current = onExpire;

  useEffect(() => {
    if (!running) return;
    firedRef.current = false;
    startRef.current = performance.now() - elapsed * 1000;
    const id = window.setInterval(() => {
      const e = (performance.now() - (startRef.current ?? performance.now())) / 1000;
      setElapsed(e);
      if (limitSec && e >= limitSec && !firedRef.current) {
        firedRef.current = true;
        expireRef.current();
      }
    }, 250);
    return () => window.clearInterval(id);
    // elapsed intentionally read once on (re)start
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, limitSec]);

  return { remaining: limitSec ? Math.max(0, limitSec - elapsed) : null, elapsed };
}
