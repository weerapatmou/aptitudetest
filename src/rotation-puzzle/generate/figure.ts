// Reference figures and their one-change variants.

import type { Rng } from './rng';
import type { LevelSpec } from '../difficulty';
import {
  MARK_KINDS,
  bounds,
  cellKey,
  chebyshev,
  chiralityMargin,
  features,
  frontier,
  isAsymmetric,
  isRotationOf,
  isSimpleRegion,
  mirrorShape,
  sameCell,
  type Cell,
  type Change,
  type Mark,
  type Shape,
} from './poly';

/** Marks sit this far apart (Chebyshev), so each reads as its own landmark. */
export const MARK_GAP = 2;

/** Grow a random polyomino of `n` cells inside a `maxSide` box. */
function growCells(n: number, maxSide: number, rng: Rng): Cell[] | null {
  const cells: Cell[] = [[0, 0]];
  for (let guard = 0; cells.length < n && guard < 200; guard++) {
    const f = frontier(cells);
    const c = rng.pick(f);
    const b = bounds([...cells, c]);
    if (b.w > maxSide || b.h > maxSide) continue;
    cells.push(c);
  }
  return cells.length === n ? cells : null;
}

/** The cells alone pass every readability and chirality gate for the level. */
export function cellsReadable(cells: readonly Cell[], spec: LevelSpec): boolean {
  const b = bounds(cells);
  if (Math.max(b.w, b.h) > spec.maxSide || Math.min(b.w, b.h) < 3) return false;
  if (Math.max(b.w, b.h) > 2 * Math.min(b.w, b.h)) return false;
  if (!isSimpleRegion(cells)) return false;
  if (!isAsymmetric(cells)) return false;
  return chiralityMargin(cells) >= spec.mirrorMargin;
}

/** Marks of distinct kinds on cells at least MARK_GAP apart. */
function placeMarks(cells: readonly Cell[], count: number, rng: Rng): Mark[] | null {
  const kinds = MARK_KINDS.slice(0, count);
  for (let t = 0; t < 20; t++) {
    const order = rng.shuffle([...cells]);
    const picked: Cell[] = [];
    for (const c of order) {
      if (picked.every((p) => chebyshev(p, c) >= MARK_GAP)) picked.push(c);
      if (picked.length === count) break;
    }
    if (picked.length === count) return rng.shuffle([...kinds]).map((kind, i) => ({ kind, cell: picked[i]! }));
  }
  return null;
}

/** A random reference figure for the level, or null (caller retries). */
export function sampleFigure(spec: LevelSpec, rng: Rng): Shape | null {
  for (let t = 0; t < 60; t++) {
    const cells = growCells(rng.pick(spec.cells), spec.maxSide, rng);
    if (!cells || !cellsReadable(cells, spec)) continue;
    const marks = placeMarks(cells, spec.marks, rng);
    if (!marks) continue;
    return { cells, marks };
  }
  return null;
}

export type Variant = { shape: Shape; change: Change };

const isBold = (d: number) => d >= 3;
const isSubtle = (d: number) => d >= 1 && d <= 2;

/**
 * Every "one corner changed" variant: one unmarked cell moved to another free
 * spot. The result keeps the reference's area, outline vertex count,
 * perimeter and bounding box, so it can't be told apart by any of those — only
 * by turning it and comparing. The moved cell keeps its index in `cells`
 * (Procrustes correspondence).
 */
export function cellMoves(ref: Shape, spec: LevelSpec): Variant[] {
  const f0 = features(ref);
  const marked = new Set(ref.marks.map((m) => cellKey(m.cell)));
  const bareRef: Shape = { cells: ref.cells, marks: [] };
  const bareMirror = mirrorShape(bareRef);
  const out: Variant[] = [];
  ref.cells.forEach((from, i) => {
    if (marked.has(cellKey(from))) return;
    const rest = ref.cells.filter((_, j) => j !== i);
    if (!isSimpleRegion(rest)) return;
    for (const to of frontier(rest)) {
      if (sameCell(to, from)) continue;
      const d = chebyshev(from, to);
      if (spec.change === 'bold' ? !isBold(d) : !isSubtle(d)) continue;
      const cells = ref.cells.map((c, j) => (j === i ? to : c));
      if (!cellsReadable(cells, spec)) continue;
      // The region itself must change: not the old region turned (or mirrored) with the marks shifted.
      const bare: Shape = { cells, marks: [] };
      if (isRotationOf(bareRef, bare) || isRotationOf(bareMirror, bare)) continue;
      const shape: Shape = { cells, marks: ref.marks };
      const f = features(shape);
      if (f.vertices !== f0.vertices || f.perimeter !== f0.perimeter || f.box !== f0.box) continue;
      out.push({ shape, change: { type: 'cell', from, to } });
    }
  });
  return out;
}

/** Every "landmark moved" variant: one landmark moved to another cell of the same outline. */
export function markMoves(ref: Shape, spec: LevelSpec): Variant[] {
  const out: Variant[] = [];
  ref.marks.forEach((m, i) => {
    const others = ref.marks.filter((_, j) => j !== i);
    for (const to of ref.cells) {
      const d = chebyshev(m.cell, to);
      if (spec.change === 'bold' ? !isBold(d) : !isSubtle(d)) continue;
      if (others.some((o) => chebyshev(o.cell, to) < MARK_GAP)) continue;
      const marks = ref.marks.map((x, j) => (j === i ? { kind: x.kind, cell: to } : x));
      out.push({ shape: { cells: ref.cells, marks }, change: { type: 'mark', kind: m.kind, from: m.cell, to } });
    }
  });
  return out;
}
