// Random partition of the 3×3×3 cube into three face-connected parts.

import type { Rng } from '@/rotation-puzzle/generate/rng';
import { ALL_CELLS, DIRS, add, cellKey, inCube, pieceFromCells, pieceOk, type Cell, type Piece } from './poly';

export const MIN_PART = 7;
export const MAX_PART = 11;

/** Size triples (each 7–11, summing to 27). */
export const SIZE_TRIPLES: readonly [number, number, number][] = (() => {
  const out: [number, number, number][] = [];
  for (let a = MIN_PART; a <= MAX_PART; a++)
    for (let b = MIN_PART; b <= MAX_PART; b++) {
      const c = 27 - a - b;
      if (c >= MIN_PART && c <= MAX_PART) out.push([a, b, c]);
    }
  return out;
})();

/**
 * Grow three regions from random seeds, one cube at a time (the smallest
 * region that is still short of its target grows next), each by a random
 * free cell next to it. Returns null when a region gets walled in.
 */
function grow(rng: Rng, sizes: readonly number[]): Cell[][] | null {
  const owner = new Map<string, number>();
  const seeds = rng.shuffle(ALL_CELLS.slice()).slice(0, 3);
  const parts: Cell[][] = seeds.map((s, i) => {
    owner.set(cellKey(s), i);
    return [s];
  });
  for (let step = 3; step < 27; step++) {
    const short = [0, 1, 2].filter((i) => parts[i]!.length < sizes[i]!);
    if (!short.length) return null;
    // Grow the region furthest from its target (ties random) so none is starved.
    const lag = (i: number) => sizes[i]! - parts[i]!.length;
    const maxLag = Math.max(...short.map(lag));
    const i = rng.pick(short.filter((j) => lag(j) === maxLag));
    const frontier = new Map<string, Cell>();
    for (const c of parts[i]!)
      for (const d of DIRS) {
        const n = add(c, d);
        if (inCube(n) && !owner.has(cellKey(n))) frontier.set(cellKey(n), n);
      }
    if (!frontier.size) return null;
    const cell = rng.pick([...frontier.values()]);
    owner.set(cellKey(cell), i);
    parts[i]!.push(cell);
  }
  return parts;
}

/** Three cube-frame pieces (coloured by layer) meeting every piece rule, or null. */
export function randomPartition(rng: Rng): Piece[] | null {
  const sizes = rng.pick(SIZE_TRIPLES);
  const parts = grow(rng, sizes);
  if (!parts) return null;
  const pieces = parts.map(pieceFromCells);
  return pieces.every(pieceOk) ? pieces : null;
}
