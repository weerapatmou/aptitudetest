// Target silhouettes and the cut that turns them into the correct piece set.

import type { Rng } from '../../rotation-puzzle/generate/rng';
import { distinctPair } from './nearMiss';
import type { LevelSpec } from '../difficulty';
import { MAX_STAGE_SIDE, PIECE_GATE, TARGET_GATE } from '../difficulty';
import {
  cellKey,
  cornerAngles,
  isConnected,
  isUp,
  neighbors,
  outline,
  rotate,
  symmetryCount,
  toScreen,
  type Cell,
} from './lattice';

/** Lowest x (= i), y (= j) and z (= i + j) over a cell's three vertices. */
function mins(c: Cell): [number, number, number] {
  if (isUp(c)) {
    const i = (c[0] - 1) / 3, j = (c[1] - 1) / 3;
    return [i, j, i + j];
  }
  const i = (c[0] - 2) / 3, j = (c[1] - 2) / 3;
  return [i, j, i + j + 1];
}

/** All cells of the parallelogram 0 ≤ i < w, 0 ≤ j < h. */
function parallelogram(w: number, h: number, i0 = 0, j0 = 0): Cell[] {
  const out: Cell[] = [];
  for (let i = i0; i < i0 + w; i++)
    for (let j = j0; j < j0 + h; j++) out.push([3 * i + 1, 3 * j + 1], [3 * i + 2, 3 * j + 2]);
  return out;
}

/** Screen-space diameter and bounding box of a cell set's outline. */
export function screenExtent(cells: readonly Cell[]): { w: number; h: number; diam: number } {
  const loop = outline(cells);
  const pts = (loop ?? []).map(toScreen);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, diam = 0;
  for (const p of pts) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
    for (const q of pts) diam = Math.max(diam, Math.hypot(p.x - q.x, p.y - q.y));
  }
  return { w: maxX - minX, h: maxY - minY, diam };
}

/** Readability gate for one piece (see PIECE_GATE). */
export function pieceOk(cells: readonly Cell[], spec: Pick<LevelSpec, 'pieceCells' | 'maxPieceVerts'>): boolean {
  if (cells.length < spec.pieceCells[0] || cells.length > spec.pieceCells[1]) return false;
  const loop = outline(cells);
  if (!loop) return false;
  if (loop.length > spec.maxPieceVerts) return false;
  const { diam } = screenExtent(cells);
  const area = cells.length * (Math.sqrt(3) / 4);
  if (area / (diam * diam) < PIECE_GATE.minCompact) return false;
  return true;
}

// ---- Target -----------------------------------------------------------------

/** A small convex chunk (2–4 cells) used to notch or extend the target. */
function chunk(rng: Rng): Cell[] {
  const kind = rng.int(0, 4);
  switch (kind) {
    case 0:
      return parallelogram(1, 1); // rhombus, 2 cells
    case 1:
      return [[1, 1], [2, 2], [4, 1]]; // trapezoid, 3 cells
    case 2:
      return [[1, 1], [2, 2], [4, 1], [1, 4]]; // big triangle, 4 cells
    default:
      return parallelogram(2, 1); // 2×1 parallelogram, 4 cells
  }
}

function sharedEdges(a: Set<number>, cells: readonly Cell[]): number {
  let n = 0;
  for (const c of cells) for (const m of neighbors(c)) if (a.has(cellKey(m))) n++;
  return n;
}

function addFeature(base: Cell[], rng: Rng, want?: 'notch' | 'bump'): Cell[] | null {
  const set = new Set(base.map(cellKey));
  const notch = want ? want === 'notch' : rng.bool(0.5);
  // Notches start on a rim cell, bumps on an empty cell next to the rim.
  const rimCells = base.filter((c) => neighbors(c).some((m) => !set.has(cellKey(m))));
  const outside = new Map<number, Cell>();
  for (const c of base) for (const m of neighbors(c)) if (!set.has(cellKey(m))) outside.set(cellKey(m), m);
  const anchors = notch ? rimCells : [...outside.values()];
  const src = chunk(rng);
  for (let t = 0; t < 40; t++) {
    const shape = rotate(src, rng.int(0, 6));
    const anchor = rng.pick(anchors);
    const same = shape.filter((c) => isUp(c) === isUp(anchor));
    const pivot = rng.pick(same);
    const du = anchor[0] - pivot[0], dv = anchor[1] - pivot[1];
    const placed = shape.map((c) => [c[0] + du, c[1] + dv] as Cell);
    const keys = placed.map(cellKey);
    if (notch) {
      if (!keys.every((k) => set.has(k))) continue;
      const rest = base.filter((c) => !keys.includes(cellKey(c)));
      if (sharedEdges(new Set(rest.map(cellKey)), placed) < 2) continue;
      if (!outline(rest)) continue;
      return rest;
    }
    if (keys.some((k) => set.has(k))) continue;
    if (sharedEdges(set, placed) < 2) continue;
    const grown = base.concat(placed);
    if (!outline(grown)) continue;
    return grown;
  }
  return null;
}

/**
 * An irregular target: a convex lattice hexagon (corners cut off a
 * parallelogram) with `features` notches/bumps. Asymmetric — no turn or
 * mirror maps it onto itself, so a whole mirrored assembly can never also fit.
 */
export function makeTarget(spec: LevelSpec, rng: Rng): Cell[] | null {
  const [lo, hi] = spec.targetCells;
  // Base: a w×h parallelogram (2wh triangles) with its two 60° corners cut
  // off by different amounts (c² triangles each) — a convex lattice hexagon.
  // Each notch/bump then moves the size by 2–4 triangles, steered towards a
  // size drawn from the level's range.
  const bases: Array<[number, number, number, number, number]> = [];
  for (let w = 3; w <= 8; w++)
    for (let h = 2; h <= 6; h++)
      for (let c0 = 0; c0 < Math.min(w, h); c0++)
        for (let c1 = 0; c1 < Math.min(w, h); c1++) {
          const n = 2 * w * h - c0 * c0 - c1 * c1;
          if (n >= lo - 6 && n <= hi + 6 && w / h <= 2.6 && h / w <= 1.6) bases.push([w, h, c0, c1, n]);
        }
  for (let attempt = 0; attempt < 60; attempt++) {
    const goal = rng.int(lo, hi + 1);
    const nFeat = rng.int(spec.targetFeatures[0], spec.targetFeatures[1] + 1);
    const near = bases.filter((b) => Math.abs(b[4] - goal) <= 2 + 2 * nFeat);
    if (near.length === 0) continue;
    const [w, h, c0, c1] = rng.pick(near);
    let cells = parallelogram(w, h).filter((c) => {
      const [, , z] = mins(c);
      return z >= c0 && z + 1 <= w + h - c1;
    });
    let ok = true;
    for (let f = 0; f < nFeat && ok; f++) {
      const next = addFeature(cells, rng, cells.length > goal ? 'notch' : cells.length < goal ? 'bump' : undefined);
      if (next) cells = next;
      else ok = false;
    }
    if (!ok) continue;
    if (cells.length < lo || cells.length > hi) continue;
    const loop = outline(cells);
    if (!loop || loop.length > spec.maxTargetVerts) continue;
    if (cornerAngles(loop).filter((a) => a > 180).length < spec.targetReflex) continue;
    if (symmetryCount(cells) !== 0) continue;
    const { w: sw, h: sh } = screenExtent(cells);
    if (Math.max(sw, sh) / Math.min(sw, sh) > TARGET_GATE.maxAspect) continue;
    // The target must sit inside the stage with room to spare (one scale per item).
    if (Math.max(sw, sh) * TARGET_GATE.stageMargin > MAX_STAGE_SIDE) continue;
    // A narrow neck (a cell touching the rest by one edge on both sides) makes slivers.
    if (cornerAngles(loop).filter((a) => a === 300).length > 0) continue;
    return cells;
  }
  return null;
}

// ---- Cutting ----------------------------------------------------------------

/**
 * Every straight or bent (wedge) lattice cut of `cells` that leaves at least
 * `minC` triangles on both sides, as the set of cells on one side. Pieces
 * are small, so listing them all is cheap and makes the cut search thorough.
 */
function allCuts(cells: readonly Cell[], minC: number): Cell[][] {
  const n = cells.length;
  if (n < 2 * minC) return [];
  const halfPlanes: Array<(c: Cell) => boolean> = [];
  for (let f = 0; f < 3; f++) {
    const vals = [...new Set(cells.map((c) => mins(c)[f]!))].sort((x, y) => x - y);
    for (const at of vals.slice(1)) {
      halfPlanes.push((c) => mins(c)[f]! < at, (c) => mins(c)[f]! >= at);
    }
  }
  const out = new Map<string, Cell[]>();
  const add = (a: Cell[]) => {
    if (a.length < minC || n - a.length < minC) return;
    const k = a.map(cellKey).sort((x, y) => x - y).join(',');
    if (!out.has(k)) out.set(k, a);
  };
  for (const h of halfPlanes) add(cells.filter(h));
  for (let i = 0; i < halfPlanes.length; i++)
    for (let j = i + 1; j < halfPlanes.length; j++) {
      const h1 = halfPlanes[i]!, h2 = halfPlanes[j]!;
      add(cells.filter((c) => h1(c) && h2(c)));
    }
  return [...out.values()];
}

/**
 * Cut the target into exactly `spec.pieces` pieces with straight or bent
 * lattice cuts (depth-first, with a cut budget). Every piece passes
 * `pieceOk`, and no two pieces are congruent (even as mirror images), so each
 * piece is identifiable.
 */
export function cutTarget(target: readonly Cell[], spec: LevelSpec, rng: Rng): Cell[][] | null {
  const [minC, maxC] = spec.pieceCells;
  let budget = 220;
  const isFinal = (p: Cell[]) => p.length <= maxC;
  // Easy to tell apart from every other final piece (see distinctPair).
  const finalOk = (p: Cell[], finals: Cell[][]) => finals.every((q) => distinctPair(p, q));

  const go = (pieces: Cell[][]): Cell[][] | null => {
    const left = spec.pieces - pieces.length; // cuts still to make
    const open = pieces.filter((p) => !isFinal(p));
    if (left === 0) return open.length === 0 ? pieces : null;
    // Each oversized piece needs ≥ ceil(size / max) − 1 more cuts.
    const need = open.reduce((s, p) => s + Math.ceil(p.length / maxC) - 1, 0);
    if (need > left) return null;
    // Cut the biggest oversized piece; with none left, the biggest piece that still splits.
    const p = (open.length ? open : pieces.filter((q) => q.length >= 2 * minC)).sort((a, b) => b.length - a.length)[0];
    if (!p) return null;
    const rest = pieces.filter((q) => q !== p);
    const finals = rest.filter(isFinal);
    for (const a of rng.shuffle(allCuts(p, minC)).slice(0, 12)) {
      if (budget-- <= 0) break;
      const inA = new Set(a.map(cellKey));
      const b = p.filter((c) => !inA.has(cellKey(c)));
      if (a.length < minC || b.length < minC) continue;
      if (!isConnected(a) || !isConnected(b)) continue;
      // A half small enough to be final must already be a good, new piece.
      if (isFinal(a) && !pieceOk(a, spec)) continue;
      if (isFinal(b) && !pieceOk(b, spec)) continue;
      if (isFinal(a) && !finalOk(a, finals)) continue;
      if (isFinal(b) && !finalOk(b, isFinal(a) ? [...finals, a] : finals)) continue;
      // Too many cells left for the pieces still to come?
      const out = go([...rest, a, b]);
      if (out) return out;
    }
    return null;
  };

  // A target already small enough would be one piece: always cut at least once.
  const res = go([target.slice()]);
  if (!res) {
    return null;
  }
  return res;
}
