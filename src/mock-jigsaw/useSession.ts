import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { Pro1Level } from '@/pro1';
import { planSession, sessionItem, type Plan } from './generate';
import type { JigsawItem } from './types';

/**
 * A session's items, built on demand. Building one item takes ~0.1–0.3 s, so
 * the page builds the item it needs at once and the rest one by one in the
 * background (each well inside the 18 s a candidate spends per item).
 */
export function useSession(level: Pro1Level, seed: number, count?: number) {
  const plan = useMemo(() => planSession(level, seed, count), [level, seed, count]);
  const cacheRef = useRef<{ plan: Plan[]; map: Map<number, JigsawItem> } | null>(null);
  if (!cacheRef.current || cacheRef.current.plan !== plan) cacheRef.current = { plan, map: new Map() };
  const get = useCallback(
    (i: number): JigsawItem => {
      const map = cacheRef.current!.map;
      let it = map.get(i);
      if (!it) {
        it = sessionItem(level, seed, plan, i);
        map.set(i, it);
      }
      return it;
    },
    [level, seed, plan],
  );
  useEffect(() => {
    let i = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      const map = cacheRef.current!.map;
      while (i < plan.length && map.has(i)) i++;
      if (i >= plan.length) return;
      get(i);
      timer = setTimeout(step, 30);
    };
    timer = setTimeout(step, 300);
    return () => clearTimeout(timer);
  }, [plan, get]);
  return { get, count: plan.length };
}
