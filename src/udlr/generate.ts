// UDLR: a 4 × 4 board, every square split into a left and a right half.
// Each spoken sequence is 4 direction words + 1 side word, sometimes + a digit:
//   - the UP/DOWN pair picks the row: 1st word = top or bottom half, 2nd = row in that half
//     (UP UP = row 1, UP DOWN = 2, DOWN UP = 3, DOWN DOWN = 4);
//   - the LEFT/RIGHT pair picks the column the same way; either pair may come first;
//   - word 5 says which half of the square to click.
// A set is 10 sequences played back to back; add up the digits and enter the sum.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';

export const SIZE = 4;
export const SETS = 5;
export const SEQUENCES_PER_SET = 10;
/** Default speech speed per set (the slider runs 0.4–1.5). */
export const DEFAULT_SPEEDS: readonly number[] = [0.5, 0.5, 0.7, 0.5, 0.7];
export const SPEED_MIN = 0.4;
export const SPEED_MAX = 1.5;
/** Chance that a sequence ends with a digit 1–9. */
export const DIGIT_CHANCE = 0.7;

export type Word = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
export type Side = 'L' | 'R';
export type Sequence = { words: Word[]; row: number; col: number; side: Side; digit?: number };

export function makeSequence(rng: Rng): Sequence {
  const row = rng.int(0, SIZE);
  const col = rng.int(0, SIZE);
  const v: Word[] = [row < 2 ? 'UP' : 'DOWN', row % 2 === 0 ? 'UP' : 'DOWN'];
  const h: Word[] = [col < 2 ? 'LEFT' : 'RIGHT', col % 2 === 0 ? 'LEFT' : 'RIGHT'];
  const sideWord: Word = rng.bool() ? 'LEFT' : 'RIGHT';
  const words = [...(rng.bool() ? [...v, ...h] : [...h, ...v]), sideWord];
  const seq: Sequence = { words, row, col, side: sideWord === 'LEFT' ? 'L' : 'R' };
  if (rng.next() < DIGIT_CHANCE) seq.digit = rng.int(1, 10);
  return seq;
}

export function generateSet(seed: number): Sequence[] {
  const rng = makeRng(seed);
  return Array.from({ length: SEQUENCES_PER_SET }, () => makeSequence(rng));
}

/** Decode the words back into a square (used by tests and the review). */
export function decode(words: readonly Word[]): { row: number; col: number; side: Side } {
  const four = words.slice(0, 4);
  const v = four.filter((w) => w === 'UP' || w === 'DOWN');
  const h = four.filter((w) => w === 'LEFT' || w === 'RIGHT');
  return {
    row: (v[0] === 'DOWN' ? 2 : 0) + (v[1] === 'DOWN' ? 1 : 0),
    col: (h[0] === 'RIGHT' ? 2 : 0) + (h[1] === 'RIGHT' ? 1 : 0),
    side: words[4] === 'RIGHT' ? 'R' : 'L',
  };
}

export const digitSum = (seqs: readonly Sequence[]) => seqs.reduce((s, q) => s + (q.digit ?? 0), 0);

export type Mark = { row: number; col: number; side: Side };
const keyOf = (m: Mark) => `${m.row},${m.col},${m.side}`;

/**
 * Clicks are matched by count per half-square, not by order: for every half,
 * min(clicks there, sequences that point there).
 */
export function correctMarks(seqs: readonly Sequence[], marks: readonly Mark[]): number {
  const want = new Map<string, number>();
  for (const s of seqs) want.set(keyOf(s), (want.get(keyOf(s)) ?? 0) + 1);
  const got = new Map<string, number>();
  for (const m of marks) got.set(keyOf(m), (got.get(keyOf(m)) ?? 0) + 1);
  let n = 0;
  for (const [k, w] of want) n += Math.min(w, got.get(k) ?? 0);
  return n;
}

/**
 * One set's score: max(0, round(2 × speed × (2·right − 1.5·wrong + (sum right ? 5 : −2)))),
 * where wrong = sequences − right. A blank sum counts as 0.
 */
export function setScore(right: number, possible: number, sumOk: boolean, speed: number): number {
  const raw = 2 * (2 * right - 1.5 * (possible - right) + (sumOk ? 5 : -2)) * speed;
  return Math.max(Math.round(raw), 0);
}

export const WORD_TH: Record<Word, string> = { UP: 'ขึ้น', DOWN: 'ลง', LEFT: 'ซ้าย', RIGHT: 'ขวา' };
const DIGIT_TH = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];

/** The words to speak for one sequence. */
export function spoken(seq: Sequence, lang: 'en' | 'th'): string {
  if (lang === 'th') return [...seq.words.map((w) => WORD_TH[w]), ...(seq.digit ? [DIGIT_TH[seq.digit]!] : [])].join(' ');
  return [...seq.words, ...(seq.digit ? [String(seq.digit)] : [])].join(' ');
}
