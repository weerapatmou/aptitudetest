// D2, 2-minute sheet: 800 letters d (20 per row), each with 0–2 small marks above
// and 0–2 below, all 9 combinations equally likely. Targets are the d's with
// exactly two marks in total (2 above, 1 + 1, or 2 below). Same scoring as
// Symbol Finding: max(0, correct − wrong − missed).

import { makeRng } from '@/rotation-puzzle/generate/rng';

export const REF_COUNT = 800;
export type RefCell = { top: number; bottom: number };
export const isRefTarget = (c: RefCell) => c.top + c.bottom === 2;
export const REF_TARGETS: readonly RefCell[] = [
  { top: 2, bottom: 0 },
  { top: 1, bottom: 1 },
  { top: 0, bottom: 2 },
];

export function generateRefSheet(seed: number, count = REF_COUNT): RefCell[] {
  const rng = makeRng(seed);
  return Array.from({ length: count }, () => ({ top: rng.int(0, 3), bottom: rng.int(0, 3) }));
}
