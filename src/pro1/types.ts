import type { MockPartId } from '@/mock/spec';
import type { Pro1PartId } from './spec';

/** A Pro 1 part, or a mock-file part (those modules reuse this kit). */
export type PartId = Pro1PartId | MockPartId;

/** Practice levels. `normal` is pitched at the reported Pro 1 difficulty. */
export type Pro1Level = 'easy' | 'normal' | 'hard';

export type Pro1Mode = 'practice' | 'exam' | 'simulation';

/** One scored item: true right, false wrong, null blank / not reached. */
export type ItemOutcome = { correct: boolean | null; ms: number };

export type PartResult = {
  partId: PartId;
  total: number;
  right: number;
  wrong: number;
  blank: number;
  attempted: number;
  elapsedSec: number;
  items: ItemOutcome[];
  /** Options per item, when a formula score makes sense (k-choice). */
  k?: number;
  /** Anything part-specific the summary or simulation report may show. */
  extra?: Record<string, number | string>;
};

/**
 * What every Pro 1 module exports as `Part`, for the full simulation.
 * In `simulation` mode the part runs at the real count and time with no
 * feedback, then calls `onFinish` once (on submit or time-out). It renders
 * no page header of its own beyond `PartShell`.
 */
export type PartProps = {
  seed: number;
  mode: Pro1Mode;
  /** Practice level; ignored in exam / simulation (they use `normal`). */
  level?: Pro1Level;
  onFinish: (r: PartResult) => void;
  /** Leave the run (simulation: abort). */
  onQuit?: () => void;
};

export function makePartResult(
  partId: PartId,
  items: ItemOutcome[],
  elapsedSec: number,
  k?: number,
  extra?: PartResult['extra'],
): PartResult {
  let right = 0;
  let wrong = 0;
  let blank = 0;
  for (const it of items) {
    if (it.correct === true) right++;
    else if (it.correct === false) wrong++;
    else blank++;
  }
  return {
    partId,
    total: items.length,
    right,
    wrong,
    blank,
    attempted: right + wrong,
    elapsedSec: Math.max(0, Math.round(elapsedSec)),
    items,
    k,
    extra,
  };
}
