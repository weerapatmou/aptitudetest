// Brute-force checks: placements of a coloured piece in the 3×3×3 cube, the
// "does this option complete the cube?" test, and the best alignment used to
// point at the offending cube in the review.
//
// A placement is any of the 24 rotations followed by any translation that
// keeps every cube inside the 3×3×3 box AND puts every cube on the layer of
// its own colour. Nothing assumes "upright" — tilted placements are tried too
// (the colours rule them out by themselves).

import { ALL_CELLS, ROTS, bboxMin, cellBit, inCube, layerTone, normalizePiece, rotatePiece, type Cell, type Piece } from './poly';

export type Placement = { rot: number; t: Cell; mask: number };

/** Rotated, normalised copies of a piece: flat int arrays (x, y, z, colour per cube) with the box size. */
export function rotatedForms(piece: Piece): { rot: number; xyzc: Int8Array; dims: Cell }[] {
  const out: { rot: number; xyzc: Int8Array; dims: Cell }[] = [];
  for (let r = 0; r < ROTS.length; r++) {
    const rp = normalizePiece(rotatePiece(piece, r));
    const xyzc = new Int8Array(rp.length * 4);
    const dims: Cell = [0, 0, 0];
    rp.forEach((b, i) => {
      xyzc[i * 4] = b.p[0];
      xyzc[i * 4 + 1] = b.p[1];
      xyzc[i * 4 + 2] = b.p[2];
      xyzc[i * 4 + 3] = b.c;
      for (let k = 0; k < 3; k++) dims[k] = Math.max(dims[k]!, b.p[k]! + 1);
    });
    out.push({ rot: r, xyzc, dims });
  }
  return out;
}

/** Every placement of `piece` in the cube (colours on their own layers unless `colourCheck` is off). */
export function placements(piece: Piece, colourCheck = true): Placement[] {
  const out: Placement[] = [];
  const seen = new Set<number>();
  for (const { rot, xyzc, dims } of rotatedForms(piece)) {
    const n = xyzc.length / 4;
    for (let tx = 0; tx + dims[0] <= 3; tx++)
      for (let ty = 0; ty + dims[1] <= 3; ty++)
        for (let tz = 0; tz + dims[2] <= 3; tz++) {
          let mask = 0;
          let ok = true;
          for (let i = 0; i < n; i++) {
            const y = xyzc[i * 4 + 1]! + ty;
            if (colourCheck && xyzc[i * 4 + 3] !== y) {
              ok = false;
              break;
            }
            mask |= 1 << (xyzc[i * 4]! + tx + 3 * (xyzc[i * 4 + 2]! + tz) + 9 * y);
          }
          if (!ok) continue;
          // Same cells + same colours = same placement (symmetric pieces).
          if (colourCheck) {
            if (seen.has(mask)) continue;
            seen.add(mask);
          }
          out.push({ rot, t: [tx, ty, tz], mask });
        }
  }
  return out;
}

const FULL = (1 << 27) - 1;

/**
 * Brute force: is there a placement of part 1, of part 2 and of `option`
 * that fills the cube exactly, every cube on the layer of its colour?
 * Returns the first witness, or null.
 */
export function completes(p1: Piece, p2: Piece, option: Piece): { a: Placement; b: Placement; c: Placement } | null {
  const A = placements(p1);
  const B = placements(p2);
  const C = placements(option);
  const byMask = new Map<number, Placement>();
  for (const c of C) byMask.set(c.mask, c);
  for (const a of A)
    for (const b of B) {
      if (a.mask & b.mask) continue;
      const rest = FULL & ~(a.mask | b.mask);
      const c = byMask.get(rest);
      if (c) return { a, b, c };
    }
  return null;
}

/** Cube-frame cell sets left empty by every way of placing parts 1 and 2 (as bit masks). */
export function complementMasks(p1: Piece, p2: Piece): number[] {
  const A = placements(p1);
  const B = placements(p2);
  const out = new Set<number>();
  for (const a of A) for (const b of B) if (!(a.mask & b.mask)) out.add(FULL & ~(a.mask | b.mask));
  return [...out];
}

/** Fast form of `completes` for many options against one pair of given parts. */
export function fitter(p1: Piece, p2: Piece): (option: Piece) => boolean {
  const holes = new Set(complementMasks(p1, p2));
  return (option) => placements(option).some((pl) => holes.has(pl.mask));
}

export const cellsOfMask = (mask: number): Cell[] => ALL_CELLS.filter((c) => mask & (1 << cellBit(c)));

/**
 * Best alignment of `option` onto the hole `target` (cube-frame cells, coloured
 * by layer), over all 24 rotations and translations: the fewest of the
 * option's cubes that land outside the hole or on the wrong layer for their
 * colour. Returns the indices (into `option`) of those offending cubes and the
 * hole cells left uncovered.
 */
export function bestAlignment(
  option: Piece,
  target: readonly Cell[],
): { rot: number; t: Cell; bad: number[]; uncovered: Cell[] } {
  const hole = new Set(target.map((c) => cellBit(c)));
  let best: { rot: number; t: Cell; bad: number[]; uncovered: Cell[] } | null = null;
  let bestScore = Infinity;
  for (let r = 0; r < ROTS.length; r++) {
    const rp = rotatePiece(option, r);
    const lo = bboxMin(rp);
    for (let tx = -2; tx <= 2; tx++)
      for (let ty = -2; ty <= 2; ty++)
        for (let tz = -2; tz <= 2; tz++) {
          const t: Cell = [tx - lo[0], ty - lo[1], tz - lo[2]];
          const bad: number[] = [];
          let covered = 0;
          rp.forEach((b, i) => {
            const p: Cell = [b.p[0] + t[0], b.p[1] + t[1], b.p[2] + t[2]];
            if (inCube(p) && hole.has(cellBit(p)) && b.c === layerTone(p)) covered++;
            else bad.push(i);
          });
          // Tie-break towards alignments that cover more of the hole.
          const score = bad.length * 100 - covered;
          if (score < bestScore) {
            bestScore = score;
            const covSet = new Set<number>();
            rp.forEach((b) => {
              const p: Cell = [b.p[0] + t[0], b.p[1] + t[1], b.p[2] + t[2]];
              if (inCube(p)) covSet.add(cellBit(p));
            });
            best = { rot: r, t, bad, uncovered: target.filter((c) => !covSet.has(cellBit(c))) as Cell[] };
          }
        }
  }
  return best!;
}

type Forms = ReturnType<typeof rotatedForms>;

/** A piece on a 7×7×7 grid with a margin of 2 on each side: value = colour + 1. */
function gridOf(a: Piece): Int8Array {
  const grid = new Int8Array(343);
  for (const x of normalizePiece(a)) grid[x.p[0] + 2 + 7 * (x.p[1] + 2) + 49 * (x.p[2] + 2)] = x.c + 1;
  return grid;
}

function distanceFromForms(grid: Int8Array, na: number, forms: Forms): number {
  let best = Infinity;
  for (const { xyzc } of forms) {
    const n = xyzc.length / 4;
    for (let tx = 0; tx <= 4; tx++)
      for (let ty = 0; ty <= 4; ty++)
        for (let tz = 0; tz <= 4; tz++) {
          let match = 0;
          for (let i = 0; i < n; i++) {
            const x = xyzc[i * 4]! + tx;
            const y = xyzc[i * 4 + 1]! + ty;
            const z = xyzc[i * 4 + 2]! + tz;
            if (x < 7 && y < 7 && z < 7 && grid[x + 7 * y + 49 * z] === xyzc[i * 4 + 3]! + 1) match++;
          }
          const d = na + n - 2 * match;
          if (d < best) best = d;
        }
  }
  return best;
}

/** Fewest differing cubes between two pieces over all rotations + translations (a recoloured cube counts as 2). */
export function pieceDistance(a: Piece, b: Piece): number {
  return distanceFromForms(gridOf(a), a.length, rotatedForms(b));
}

/** All pairwise piece distances (symmetric matrix). */
export function distanceMatrix(pieces: readonly Piece[]): number[][] {
  const grids = pieces.map(gridOf);
  const forms = pieces.map(rotatedForms);
  const n = pieces.length;
  const d = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) d[i]![j] = d[j]![i] = distanceFromForms(grids[i]!, pieces[i]!.length, forms[j]!);
  return d;
}
