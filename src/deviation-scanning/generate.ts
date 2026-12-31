// Deviation Scanning: two lines of 31 random printable characters. Count the
// positions where they differ (substitutions only, same length) and answer
// 0 / 1 / 2 / 3 / 4+.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';

export const QUESTION_COUNT = 30;
export const LINE_LENGTH = 31;
export const OPTIONS = ['0', '1', '2', '3', '4+'] as const;

/** Printable ASCII without the space: letters, digits and symbols. */
export const CHARSET = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).join('');

/** How often each answer comes up (0, 1, 2, 3, 4+), close to what the reference sheets showed. */
const WEIGHTS = [0.17, 0.23, 0.23, 0.25, 0.12];

export type DevItem = { a: string; b: string; diffs: number; correct: number };

function pickWeighted(rng: Rng, w: readonly number[]): number {
  let r = rng.next() * w.reduce((s, x) => s + x, 0);
  for (let i = 0; i < w.length; i++) {
    r -= w[i]!;
    if (r < 0) return i;
  }
  return w.length - 1;
}

export function countDiffs(a: string, b: string): number {
  let n = 0;
  for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) n++;
  return n;
}

export function makeItem(rng: Rng, diffs: number): DevItem {
  const a = Array.from({ length: LINE_LENGTH }, () => rng.pick(CHARSET.split(''))).join('');
  const at = rng.shuffle(Array.from({ length: LINE_LENGTH }, (_, i) => i)).slice(0, diffs);
  const chars = a.split('');
  for (const i of at) {
    let c = chars[i]!;
    while (c === chars[i]) c = rng.pick(CHARSET.split(''));
    chars[i] = c;
  }
  const b = chars.join('');
  return { a, b, diffs, correct: Math.min(diffs, 4) };
}

export function generateSheet(seed: number, count = QUESTION_COUNT): DevItem[] {
  const rng = makeRng(seed);
  return Array.from({ length: count }, () => {
    const bucket = pickWeighted(rng, WEIGHTS);
    return makeItem(rng, bucket < 4 ? bucket : rng.int(4, 7));
  });
}
