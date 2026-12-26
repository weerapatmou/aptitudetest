// Session metrics for Dot Walking: tap performance with vs without an examiner
// question in progress (the dual-task cost), reaction time, lapses, and the
// self-graded examiner answers.

import type { QCategory } from './types';

/**
 * hit   – right dot inside the window after a knock
 * wrong – a knock was answered, but on the wrong dot / empty space
 * early – tapped before the knock (anticipation)
 * lapse – no tap at all inside the response window (omission)
 */
export type TapKind = 'hit' | 'wrong' | 'early' | 'lapse';

export type TapRecord = {
  kind: TapKind;
  /** An examiner question was being asked or answered at that moment. */
  loaded: boolean;
  /** ms from the knock to the tap (hit / wrong only). */
  rt?: number;
};

export type QuestionRecord = {
  category: QCategory;
  /** Self-grade: true ✓, false ✗, null not graded. */
  verdict: boolean | null;
};

export type TapBucket = {
  total: number;
  hits: number;
  /** hits / total, 0–100 (null when total = 0). */
  accuracy: number | null;
  /** Mean reaction time of hits (ms), null when there are none. */
  meanRt: number | null;
};

export type SessionReport = {
  all: TapBucket;
  free: TapBucket;
  loaded: TapBucket;
  wrong: number;
  early: number;
  lapses: number;
  questions: { asked: number; graded: number; correct: number; accuracy: number | null };
};

function bucket(taps: TapRecord[]): TapBucket {
  const hits = taps.filter((t) => t.kind === 'hit');
  const rts = hits.map((t) => t.rt).filter((r): r is number => typeof r === 'number' && Number.isFinite(r));
  return {
    total: taps.length,
    hits: hits.length,
    accuracy: taps.length ? Math.round((hits.length / taps.length) * 100) : null,
    meanRt: rts.length ? Math.round(rts.reduce((a, b) => a + b, 0) / rts.length) : null,
  };
}

export function summarize(taps: TapRecord[], questions: QuestionRecord[]): SessionReport {
  const graded = questions.filter((q) => q.verdict !== null);
  const correct = graded.filter((q) => q.verdict === true).length;
  return {
    all: bucket(taps),
    free: bucket(taps.filter((t) => !t.loaded)),
    loaded: bucket(taps.filter((t) => t.loaded)),
    wrong: taps.filter((t) => t.kind === 'wrong').length,
    early: taps.filter((t) => t.kind === 'early').length,
    lapses: taps.filter((t) => t.kind === 'lapse').length,
    questions: {
      asked: questions.length,
      graded: graded.length,
      correct,
      accuracy: graded.length ? Math.round((correct / graded.length) * 100) : null,
    },
  };
}
