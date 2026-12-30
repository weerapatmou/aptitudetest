// Turning what a module already has at the end of a timed round into a
// `RoundDetail` for `reportResult(..., { round })`.

import type { PartResult } from '@/pro1/types';
import type { ExamTally } from '@/shared/exam/scoring';
import type { RoundDetail } from './sessions';

/** From a Pro 1 / mock part result. `limitSec` is the round's time limit. */
export function roundFromPart(r: PartResult, limitSec?: number): RoundDetail {
  return {
    right: r.right,
    wrong: r.wrong,
    blank: r.blank,
    total: r.total,
    elapsedSec: r.elapsedSec,
    limitSec,
    k: r.k,
    extra: r.extra,
  };
}

/** From an exam tally (`tallyAnswers` / `summarizeExam`). */
export function roundFromTally(t: ExamTally, elapsedSec?: number, limitSec?: number, level?: string): RoundDetail {
  return {
    right: t.right,
    wrong: t.wrong,
    blank: t.blank,
    total: t.right + t.wrong + t.blank,
    elapsedSec,
    limitSec,
    k: Number.isFinite(t.k) && t.k > 1 ? t.k : undefined,
    level,
  };
}
