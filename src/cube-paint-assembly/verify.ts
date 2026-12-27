// Brute-force checks for the painted cube.
//
// A placement of a painted piece is any of the 24 lattice rotations followed
// by any translation that keeps every cube inside the 3×3×3 box AND agrees
// with the paint: every blue face lands on the big cube's surface and every
// grey face does not. With `known` masks (the faces a drawing shows clearly),
// only those faces are checked — what a candidate can actually see.
//
// An option completes the cube iff some placement of part 1, of part 2 and of
// the option fill the 27 cells exactly, each agreeing with its paint.

import { ALL_CELLS, cellBit } from '@/mock-cube-assembly/poly';
import { FULL_MASK, INV_ROT, ROTS, bboxMinP, inCube, normalizeP, rotMask, rotateP, surfaceMask, type Cell, type PPiece } from './paint';

export type Placement = { rot: number; t: Cell; mask: number };

const SURF: number[] = (() => {
  const s = new Array<number>(27).fill(0);
  for (const c of ALL_CELLS) s[cellBit(c)] = surfaceMask(c);
  return s;
})();

export type Form = { rot: number; xyz: Int8Array; mask: Uint8Array; known: Uint8Array; dims: Cell };

/** Rotated, normalised copies of a piece (with each cube's blue mask and known-face mask turned along). */
export function rotatedForms(piece: PPiece, known?: readonly number[]): Form[] {
  const out: Form[] = [];
  for (let r = 0; r < ROTS.length; r++) {
    const rp = rotateP(piece, r);
    const lo = bboxMinP(rp);
    const xyz = new Int8Array(rp.length * 3);
    const mask = new Uint8Array(rp.length);
    const kn = new Uint8Array(rp.length);
    const dims: Cell = [0, 0, 0];
    rp.forEach((b, i) => {
      for (let k = 0; k < 3; k++) {
        const v = b.p[k]! - lo[k]!;
        xyz[i * 3 + k] = v;
        dims[k] = Math.max(dims[k]!, v + 1);
      }
      mask[i] = b.m;
      kn[i] = rotMask(known ? known[i]! : FULL_MASK, r);
    });
    out.push({ rot: r, xyz, mask, known: kn, dims });
  }
  return out;
}

/** Every placement of `piece` in the cube that agrees with its paint (on the known faces only, if given). */
export function placements(piece: PPiece, known?: readonly number[]): Placement[] {
  const out: Placement[] = [];
  const seen = new Set<number>();
  for (const { rot, xyz, mask, known: kn, dims } of rotatedForms(piece, known)) {
    const n = mask.length;
    for (let tx = 0; tx + dims[0] <= 3; tx++)
      for (let ty = 0; ty + dims[1] <= 3; ty++)
        for (let tz = 0; tz + dims[2] <= 3; tz++) {
          let cells = 0;
          let ok = true;
          for (let i = 0; i < n; i++) {
            const bit = xyz[i * 3]! + tx + 3 * (xyz[i * 3 + 2]! + tz) + 9 * (xyz[i * 3 + 1]! + ty);
            if ((mask[i]! ^ SURF[bit]!) & kn[i]!) {
              ok = false;
              break;
            }
            cells |= 1 << bit;
          }
          if (!ok || seen.has(cells)) continue;
          seen.add(cells);
          out.push({ rot, t: [tx, ty, tz], mask: cells });
        }
  }
  return out;
}

const FULL = (1 << 27) - 1;

/** Cell sets (bit masks) left empty by every paint-consistent way of placing parts 1 and 2. */
export function gapMasks(p1: PPiece, p2: PPiece, k1?: readonly number[], k2?: readonly number[]): number[] {
  const A = placements(p1, k1);
  const B = placements(p2, k2);
  const out = new Set<number>();
  for (const a of A) for (const b of B) if (!(a.mask & b.mask)) out.add(FULL & ~(a.mask | b.mask));
  return [...out];
}

/** Witness that part 1 + part 2 + `option` fill the cube with all paint right, or null. */
export function completes(p1: PPiece, p2: PPiece, option: PPiece): { a: Placement; b: Placement; c: Placement } | null {
  const A = placements(p1);
  const B = placements(p2);
  const byMask = new Map<number, Placement>();
  for (const c of placements(option)) byMask.set(c.mask, c);
  for (const a of A)
    for (const b of B) {
      if (a.mask & b.mask) continue;
      const c = byMask.get(FULL & ~(a.mask | b.mask));
      if (c) return { a, b, c };
    }
  return null;
}

/** Fast `completes` for many options against one pair of parts (full paint, or known faces only). */
export function fitter(p1: PPiece, p2: PPiece, k1?: readonly number[], k2?: readonly number[]) {
  const holes = new Set(gapMasks(p1, p2, k1, k2));
  return (option: PPiece, known?: readonly number[]) => placements(option, known).some((pl) => holes.has(pl.mask));
}

export const cellsOfMask = (mask: number): Cell[] => ALL_CELLS.filter((c) => mask & (1 << cellBit(c)));

export type Alignment = {
  rot: number;
  t: Cell;
  /** Cubes (indices into the option) that land outside the gap. */
  badCubes: number[];
  /** Faces [cube, dir in the option's own frame] on cubes inside the gap whose paint is wrong there. */
  badFaces: [number, number][];
};

/**
 * Best alignment of `option` onto the gap (cube-frame cells) over all 24
 * rotations and translations: fewest cubes outside the gap first, then fewest
 * wrongly painted faces. Used to point at the fault in the review.
 */
export function bestAlignment(option: PPiece, gap: readonly Cell[]): Alignment {
  const hole = new Set(gap.map((c) => cellBit(c)));
  let best: Alignment | null = null;
  let bestScore = Infinity;
  for (let r = 0; r < ROTS.length; r++) {
    const rp = rotateP(option, r);
    const lo = bboxMinP(rp);
    const inv = INV_ROT[r]!;
    for (let tx = -2; tx <= 2; tx++)
      for (let ty = -2; ty <= 2; ty++)
        for (let tz = -2; tz <= 2; tz++) {
          const t: Cell = [tx - lo[0], ty - lo[1], tz - lo[2]];
          const badCubes: number[] = [];
          const badFaces: [number, number][] = [];
          rp.forEach((b, i) => {
            const p: Cell = [b.p[0] + t[0], b.p[1] + t[1], b.p[2] + t[2]];
            if (!inCube(p) || !hole.has(cellBit(p))) {
              badCubes.push(i);
              return;
            }
            const diff = b.m ^ surfaceMask(p);
            if (!diff) return;
            // Report the wrong faces in the option's own frame.
            const own = rotMask(diff, inv);
            for (let d = 0; d < 6; d++) if (own & (1 << d)) badFaces.push([i, d]);
          });
          const score = badCubes.length * 100 + badFaces.length;
          if (score < bestScore) {
            bestScore = score;
            best = { rot: r, t, badCubes, badFaces };
          }
        }
  }
  return best!;
}

// ---- Piece distance (the "most typical option" shortcut screen) -------------------

/** A piece on a 7×7×7 grid with a margin of 2: value = blue mask + 1. */
export function gridOf(a: PPiece): Int8Array {
  const grid = new Int8Array(343);
  for (const x of normalizeP(a)) grid[x.p[0] + 2 + 7 * (x.p[1] + 2) + 49 * (x.p[2] + 2)] = x.m + 1;
  return grid;
}

/**
 * Fewest differing cubes between `grid` (a piece at offset 2 in a 7×7×7
 * grid) and any rotated form of another piece, over translations that keep
 * the two bounding boxes' min corners within one cell of each other (an
 * alignment further off shares too few cubes to be the closest).
 */
export function distanceFromForms(grid: Int8Array, na: number, forms: Form[]): number {
  let best = Infinity;
  for (const { xyz, mask } of forms) {
    const n = mask.length;
    const off = new Int32Array(n);
    for (let i = 0; i < n; i++) off[i] = xyz[i * 3]! + 7 * xyz[i * 3 + 1]! + 49 * xyz[i * 3 + 2]!;
    for (let tx = 1; tx <= 3; tx++)
      for (let ty = 1; ty <= 3; ty++)
        for (let tz = 1; tz <= 3; tz++) {
          const base = tx + 7 * ty + 49 * tz;
          let match = 0;
          for (let i = 0; i < n; i++) if (grid[base + off[i]!] === mask[i]! + 1) match++;
          const d = na + n - 2 * match;
          if (d < best) best = d;
        }
  }
  return best;
}

/** Fewest differing cubes between two painted pieces over all rotations + translations (a repainted cube counts 2). */
export function pieceDistance(a: PPiece, b: PPiece): number {
  return distanceFromForms(gridOf(a), a.length, rotatedForms(b));
}

export function distanceMatrix(pieces: readonly PPiece[]): number[][] {
  const grids = pieces.map(gridOf);
  const forms = pieces.map((p) => rotatedForms(p));
  const n = pieces.length;
  const d = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) d[i]![j] = d[j]![i] = distanceFromForms(grids[i]!, pieces[i]!.length, forms[j]!);
  return d;
}
