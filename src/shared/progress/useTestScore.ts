import { useCallback, useEffect, useState } from 'react';
import type { TestId } from '@/demo/home/catalog';
import { PROGRESS_EVENT, type Score } from './keys';
import { readTestScore, reportResult, resetTestScore, type ReportOptions } from './reportResult';

/**
 * A module's cumulative score readout, backed by the same storage the home
 * page reads. `report` and `reset` write through `reportResult` /
 * `resetTestScore`, so the module and the home page can't drift apart.
 */
export function useTestScore(
  testId: TestId,
): [score: Score, report: (correct: number, total: number, opts?: ReportOptions) => void, reset: () => void] {
  const [score, setScore] = useState<Score>(() => readTestScore(testId));

  useEffect(() => {
    const sync = () => setScore(readTestScore(testId));
    sync();
    window.addEventListener(PROGRESS_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [testId]);

  const report = useCallback(
    (correct: number, total: number, opts?: ReportOptions) => reportResult(testId, correct, total, opts),
    [testId],
  );
  const reset = useCallback(() => resetTestScore(testId), [testId]);

  return [score, report, reset];
}
