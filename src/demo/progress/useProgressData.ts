import { useCallback, useEffect, useMemo, useState } from 'react';
import { PROGRESS_EVENT, SCORE_KEYS, normalizeScore, type Score } from '@/shared/progress/keys';
import { SESSIONS_EVENT, SESSIONS_KEY, readSessions } from '@/shared/progress/sessions';
import { TARGET_KEY, analyze, normalizeTarget, type Analysis } from '@/shared/progress/analytics';
import type { Session } from '@/shared/progress/sessionLog';
import { TEST_DOMAIN } from '@/shared/progress/domains';
import type { TestId } from '../home/catalog';

/** Every test that belongs to an ability domain (all but the full simulation). */
export const DOMAIN_TESTS = (Object.keys(TEST_DOMAIN) as TestId[]).filter((t) => TEST_DOMAIN[t] !== null);

function readTarget(): number {
  try {
    const raw = window.localStorage.getItem(TARGET_KEY);
    return normalizeTarget(raw === null ? null : JSON.parse(raw));
  } catch {
    return normalizeTarget(null);
  }
}

/** Running `*:score` totals: the history from before the round log existed. */
export function readLegacy(test: TestId): Score {
  try {
    const raw = window.localStorage.getItem(SCORE_KEYS[test]);
    return normalizeScore(raw === null ? null : JSON.parse(raw));
  } catch {
    return { correct: 0, total: 0 };
  }
}

/**
 * The round log, the practice target and the analysis, kept fresh when a
 * round is saved here, in another tab, or arrives from another device.
 */
export function useProgressData(): {
  sessions: Session[];
  target: number;
  setTarget: (n: number) => void;
  analysis: Analysis;
  now: number;
} {
  const [sessions, setSessions] = useState<Session[]>(() => readSessions());
  const [target, setTargetState] = useState(() => readTarget());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const refresh = () => {
      setSessions(readSessions());
      setTargetState(readTarget());
      setNow(Date.now());
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === SESSIONS_KEY || e.key === TARGET_KEY) refresh();
    };
    window.addEventListener(SESSIONS_EVENT, refresh);
    window.addEventListener(PROGRESS_EVENT, refresh);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SESSIONS_EVENT, refresh);
      window.removeEventListener(PROGRESS_EVENT, refresh);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const setTarget = useCallback((n: number) => {
    const v = normalizeTarget(n);
    try {
      window.localStorage.setItem(TARGET_KEY, JSON.stringify(v));
    } catch {
      /* ignore */
    }
    setTargetState(v);
  }, []);

  const analysis = useMemo(() => analyze(sessions, DOMAIN_TESTS, now, target), [sessions, now, target]);
  return { sessions, target, setTarget, analysis, now };
}
