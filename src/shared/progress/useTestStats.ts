import { useEffect, useMemo, useState } from 'react';
import type { TestId } from '@/demo/home/catalog';
import { PROGRESS_EVENT } from './keys';
import { ROUND_EVENT, SESSIONS_EVENT, pendingPractice, readSessions } from './sessions';
import { TARGET_KEY, normalizeTarget, testStats, type TestStats } from './analytics';

function readTarget(): number {
  try {
    const raw = window.localStorage.getItem(TARGET_KEY);
    return normalizeTarget(raw === null ? null : JSON.parse(raw));
  } catch {
    return normalizeTarget(null);
  }
}

/**
 * One test's statistics from the round log, plus its practice round that is
 * still open (saved when the user leaves the test). Stays fresh as rounds are
 * saved, left out, or arrive from another tab.
 */
export function useTestStats(test: TestId): { stats: TestStats; target: number; pending: { r: number; n: number } | null } {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener(SESSIONS_EVENT, bump);
    window.addEventListener(PROGRESS_EVENT, bump);
    window.addEventListener(ROUND_EVENT, bump);
    window.addEventListener('storage', bump);
    return () => {
      window.removeEventListener(SESSIONS_EVENT, bump);
      window.removeEventListener(PROGRESS_EVENT, bump);
      window.removeEventListener(ROUND_EVENT, bump);
      window.removeEventListener('storage', bump);
    };
  }, []);

  return useMemo(() => {
    const target = readTarget();
    return { stats: testStats(test, readSessions(), Date.now(), target), target, pending: pendingPractice(test) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [test, tick]);
}
