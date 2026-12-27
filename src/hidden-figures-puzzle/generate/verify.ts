import { Drawing, isDiag, stepLen, type Dir, type P } from './lattice';
import type { ShapeDef, ShapeEdge } from './shapes';

// The verifier. A legend shape "fits" a figure at translation t when every
// edge of the translated outline lies on drawn line — exact interval
// coverage on the lattice, no pixel tolerance. Same size and orientation
// only: translations, never a turn, flip or scale.

/** Translated edge: line offset and param span. */
export function moveEdge(e: ShapeEdge, t: P): { dir: Dir; k: number; lo: number; hi: number } {
  const [tx, ty] = t;
  switch (e.dir) {
    case 'H':
      return { dir: 'H', k: e.k + ty, lo: e.lo + tx, hi: e.hi + tx };
    case 'V':
      return { dir: 'V', k: e.k + tx, lo: e.lo + ty, hi: e.hi + ty };
    case 'D':
      return { dir: 'D', k: e.k + tx - ty, lo: e.lo + tx, hi: e.hi + tx };
    case 'A':
      return { dir: 'A', k: e.k + tx + ty, lo: e.lo + tx, hi: e.hi + tx };
  }
}

export function fitsAt(shape: ShapeDef, t: P, dr: Drawing): boolean {
  for (const e of shape.edges) {
    const m = moveEdge(e, t);
    if (!dr.covers(m.dir, m.k, m.lo, m.hi)) return false;
  }
  return true;
}

/**
 * Every translation at which `shape` fits. Complete: in a fit, vertex 0 lies
 * on two drawn, non-parallel segments (its two edges), so it is a vertex of
 * the arrangement; anchoring vertex 0 at each arrangement vertex tries them all.
 */
export function findFits(shape: ShapeDef, dr: Drawing, anchors: readonly P[] = dr.vertices()): P[] {
  const v0 = shape.pts[0]!;
  const out: P[] = [];
  for (const a of anchors) {
    const t: P = [a[0] - v0[0], a[1] - v0[1]];
    if (fitsAt(shape, t, dr)) out.push(t);
  }
  return out;
}

export type Placement = {
  t: P;
  /** Per edge: fully drawn. */
  covered: boolean[];
  coveredCount: number;
  /** Per edge: undrawn length (figure units). */
  missing: number[];
};

export function placementAt(shape: ShapeDef, t: P, dr: Drawing): Placement {
  const covered: boolean[] = [];
  const missing: number[] = [];
  for (const e of shape.edges) {
    const m = moveEdge(e, t);
    const gap = dr.uncovered(m.dir, m.k, m.lo, m.hi);
    covered.push(gap === 0);
    missing.push(gap * stepLen(m.dir));
  }
  return { t, covered, coveredCount: covered.filter(Boolean).length, missing };
}

/**
 * Every placement with at least `minCovered` edges fully drawn, found by
 * anchoring each vertex of the shape at each arrangement vertex. Complete for
 * minCovered = n − 1 (the "almost there" case): with one edge missing, some
 * vertex still has both its edges drawn, and that vertex is an arrangement
 * vertex.
 */
export function placementsWith(
  shape: ShapeDef,
  dr: Drawing,
  minCovered: number,
  anchors: readonly P[] = dr.vertices(),
): Placement[] {
  const seen = new Set<string>();
  const out: Placement[] = [];
  for (const v of shape.pts) {
    for (const a of anchors) {
      const t: P = [a[0] - v[0], a[1] - v[1]];
      const key = `${t[0]},${t[1]}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const pl = placementAt(shape, t, dr);
      if (pl.coveredCount >= minCovered) out.push(pl);
    }
  }
  return out;
}

/**
 * The closest the shape comes to fitting: most edges drawn, then least
 * undrawn length, inside the given box. Used by the review and by the
 * difficulty check ("almost there" = all edges but one).
 */
export function bestPlacement(
  shape: ShapeDef,
  dr: Drawing,
  box: { minX: number; minY: number; maxX: number; maxY: number },
  anchors: readonly P[] = dr.vertices(),
): Placement | null {
  let best: Placement | null = null;
  let bestMiss = Infinity;
  const seen = new Set<string>();
  for (const v of shape.pts) {
    for (const a of anchors) {
      const t: P = [a[0] - v[0], a[1] - v[1]];
      if (t[0] < box.minX || t[1] < box.minY || t[0] + shape.w > box.maxX || t[1] + shape.h > box.maxY) continue;
      const key = `${t[0]},${t[1]}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const pl = placementAt(shape, t, dr);
      const miss = pl.missing.reduce((s, x) => s + x, 0);
      if (!best || pl.coveredCount > best.coveredCount || (pl.coveredCount === best.coveredCount && miss < bestMiss - 1e-9)) {
        best = pl;
        bestMiss = miss;
      }
    }
  }
  return best;
}

export type Verdict = {
  /** Fits per legend shape (translations). */
  fits: P[][];
  ok: boolean;
};

/** Exactly one legend shape fits, and it fits in exactly one place. */
export function verifyUnique(legend: readonly ShapeDef[], answer: number, dr: Drawing, anchors = dr.vertices()): Verdict {
  const fits = legend.map((s) => findFits(s, dr, anchors));
  const ok = fits.every((f, i) => (i === answer ? f.length === 1 : f.length === 0));
  return { fits, ok };
}

/** Fast form of verifyUnique for the builder's inner loop (stops at the first failure). */
export function stillUnique(legend: readonly ShapeDef[], answer: number, dr: Drawing): boolean {
  const anchors = dr.vertices();
  for (let i = 0; i < legend.length; i++) {
    const s = legend[i]!;
    const v0 = s.pts[0]!;
    let n = 0;
    for (const a of anchors) {
      if (fitsAt(s, [a[0] - v0[0], a[1] - v0[1]], dr)) {
        n++;
        if (i !== answer || n > 1) return false;
      }
    }
    if (i === answer && n !== 1) return false;
  }
  return true;
}

/** Diagonal parity a placement of `shape` at t gives its diagonal lines (null: no diagonals). */
export function placedParity(shape: ShapeDef, t: P): 0 | 1 | null {
  if (shape.diagParity === null) return null;
  return (((shape.diagParity + t[0] + t[1]) % 2) + 2) % 2 as 0 | 1;
}

export const hasDiag = (shape: ShapeDef): boolean => shape.edges.some((e) => isDiag(e.dir));
