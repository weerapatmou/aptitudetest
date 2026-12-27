// Scoring for a scan-and-mark row.
//
// Every candidate is a yes/no decision. Marked = "this is the reference,
// turned"; unmarked = "it is not". So an unmarked mirror image or distorted
// copy is a CORRECT rejection, not a blank, and an unmarked match is a miss.
//
// Exam score = hits − false alarms. This is the k = 2 formula score
// (right − wrong/(k−1)) with the part that does not depend on the answers
// taken out: counting correct rejections and misses as well gives
//   (H + CR) − (M + FA) = 2·(H − FA) + (non-matches − matches),
// and the last term would hand out free points just for reaching a row
// (most candidates in a row are non-matches). With H − FA, a row left
// untouched scores 0, marking everything scores matches − non-matches < 0,
// and a false alarm cancels exactly one hit — the k = 2 rule. Marking pays
// only when you are more than 50 % sure.

import { formulaScore } from '@/shared/exam';
import type { Outcome, Puzzle } from './types';

export const EXAM_K = 2;

export function outcomeOf(isMatch: boolean, marked: boolean): Outcome {
  if (isMatch) return marked ? 'hit' : 'miss';
  return marked ? 'false-alarm' : 'correct-rejection';
}

export type Tally = {
  hits: number;
  misses: number;
  falseAlarms: number;
  correctRejections: number;
  /** Total matches (the best possible score). */
  matches: number;
  /** Rows with every candidate decided correctly. */
  exactRows: number;
  /** Rows with at least one mark. */
  touchedRows: number;
  rows: number;
};

export const EMPTY_TALLY: Tally = {
  hits: 0,
  misses: 0,
  falseAlarms: 0,
  correctRejections: 0,
  matches: 0,
  exactRows: 0,
  touchedRows: 0,
  rows: 0,
};

export function rowTally(puzzle: Puzzle, marks: ReadonlyArray<boolean>): Tally {
  const t = { ...EMPTY_TALLY, rows: 1 };
  puzzle.candidates.forEach((c, i) => {
    const o = outcomeOf(c.isMatch, !!marks[i]);
    if (o === 'hit') t.hits++;
    else if (o === 'miss') t.misses++;
    else if (o === 'false-alarm') t.falseAlarms++;
    else t.correctRejections++;
    if (c.isMatch) t.matches++;
  });
  if (t.misses === 0 && t.falseAlarms === 0) t.exactRows = 1;
  if (marks.some(Boolean)) t.touchedRows = 1;
  return t;
}

export function addTally(a: Tally, b: Tally): Tally {
  return {
    hits: a.hits + b.hits,
    misses: a.misses + b.misses,
    falseAlarms: a.falseAlarms + b.falseAlarms,
    correctRejections: a.correctRejections + b.correctRejections,
    matches: a.matches + b.matches,
    exactRows: a.exactRows + b.exactRows,
    touchedRows: a.touchedRows + b.touchedRows,
    rows: a.rows + b.rows,
  };
}

export function sheetTally(puzzles: ReadonlyArray<Puzzle>, marks: ReadonlyArray<ReadonlyArray<boolean>>, include?: (i: number) => boolean): Tally {
  return puzzles.reduce((t, p, i) => (include && !include(i) ? t : addTally(t, rowTally(p, marks[i] ?? []))), EMPTY_TALLY);
}

/** Net score: hits − false alarms (k = 2 formula score, see above). */
export function netScore(t: Pick<Tally, 'hits' | 'falseAlarms'>): number {
  return formulaScore({ right: t.hits, wrong: t.falseAlarms, blank: 0, k: EXAM_K });
}

/** Net score per minute of working time (the speed–accuracy line). */
export function netPerMinute(t: Pick<Tally, 'hits' | 'falseAlarms'>, elapsedSec: number): number {
  if (elapsedSec <= 0) return 0;
  return Math.round((netScore(t) / (elapsedSec / 60)) * 10) / 10;
}
