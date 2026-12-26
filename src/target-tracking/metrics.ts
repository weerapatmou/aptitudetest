// Tracking quality with and without a question in progress (the dual-task cost).

import { DT, type StepEvent } from './physics';
import { NEAR_DIST } from './difficulty';

export type Bucket = { steps: number; near: number; sumGap: number; hits: number; collisions: number };
export type TrackAcc = { free: Bucket; loaded: Bucket };

const bucket = (): Bucket => ({ steps: 0, near: 0, sumGap: 0, hits: 0, collisions: 0 });
export const emptyAcc = (): TrackAcc => ({ free: bucket(), loaded: bucket() });

/** Add one physics step. Mutates `acc` (called 60 times a second). */
export function accumulate(acc: TrackAcc, gap: number, loaded: boolean, events: readonly StepEvent[]): void {
  const b = loaded ? acc.loaded : acc.free;
  b.steps += 1;
  b.sumGap += gap;
  if (gap <= NEAR_DIST) b.near += 1;
  for (const e of events) {
    if (e.kind === 'hit') b.hits += 1;
    else if (e.kind === 'collision') b.collisions += 1;
  }
}

export type BucketStats = {
  seconds: number;
  /** Share of time within NEAR_DIST of the target, 0–1 (null with no time in the bucket). */
  onTarget: number | null;
  meanGap: number | null;
  hitsPerMin: number | null;
  collisionsPerMin: number | null;
};

export function bucketStats(b: Bucket): BucketStats {
  const seconds = b.steps * DT;
  if (b.steps === 0) return { seconds: 0, onTarget: null, meanGap: null, hitsPerMin: null, collisionsPerMin: null };
  return {
    seconds,
    onTarget: b.near / b.steps,
    meanGap: b.sumGap / b.steps,
    hitsPerMin: (b.hits / seconds) * 60,
    collisionsPerMin: (b.collisions / seconds) * 60,
  };
}

export type DualTaskCost = {
  free: BucketStats;
  loaded: BucketStats;
  /** Drop in on-target time while a question is active, in percentage points (positive = worse). */
  onTargetDrop: number | null;
  /** Relative drop in hits per minute, 0–1 (positive = fewer hits with a question). */
  hitRateDrop: number | null;
};

/** Too little time in a bucket gives a noisy comparison; below this we don't report a cost. */
export const MIN_BUCKET_SEC = 10;

export function dualTaskCost(acc: TrackAcc): DualTaskCost {
  const free = bucketStats(acc.free);
  const loaded = bucketStats(acc.loaded);
  const enough = free.seconds >= MIN_BUCKET_SEC && loaded.seconds >= MIN_BUCKET_SEC;
  return {
    free,
    loaded,
    onTargetDrop: enough ? (free.onTarget! - loaded.onTarget!) * 100 : null,
    hitRateDrop: enough && free.hitsPerMin! > 0 ? (free.hitsPerMin! - loaded.hitsPerMin!) / free.hitsPerMin! : null,
  };
}

export type QuestionResult = { id: number; verdict: boolean | null };

export function questionAccuracy(results: QuestionResult[]): { asked: number; correct: number; graded: number; pct: number | null } {
  const graded = results.filter((r) => r.verdict !== null);
  const correct = graded.filter((r) => r.verdict).length;
  return { asked: results.length, correct, graded: graded.length, pct: results.length ? correct / results.length : null };
}
