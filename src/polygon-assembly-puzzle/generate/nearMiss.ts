// Near-miss pieces: almost the right piece, but provably not.

import type { Fault } from '../types';
import type { LevelSpec } from '../difficulty';
import type { Rng } from '../../rotation-puzzle/generate/rng';
import { pieceOk } from './board';
import {
  cellKey,
  cornerAngles,
  isChiral,
  isConnected,
  isUp,
  mirror,
  neighbors,
  outline,
  rotKey,
  rotate,
  shapeKey,
  type Cell,
} from './lattice';

/** A way to make a wrong set: replace the pieces at `slots` by `alt`. */
export type Variant = {
  fault: Fault;
  slots: number[];
  alt: Cell[][];
};

export type Fit = { turn: number; cells: Cell[]; overlap: number };

/**
 * The turn + lattice shift of `shape` that covers the most of `slot`
 * (ties: least turn, then first found). Used for the review picture.
 */
export function bestFit(shape: readonly Cell[], slot: readonly Cell[]): Fit {
  const slotSet = new Set(slot.map(cellKey));
  let best: Fit = { turn: 0, cells: shape.slice(), overlap: -1 };
  for (let k = 0; k < 6; k++) {
    const r = rotate(shape, k);
    const tried = new Set<string>();
    for (const a of r) {
      for (const b of slot) {
        if (isUp(a) !== isUp(b)) continue;
        const du = b[0] - a[0], dv = b[1] - a[1];
        const t = `${du},${dv}`;
        if (tried.has(t)) continue;
        tried.add(t);
        let n = 0;
        for (const c of r) if (slotSet.has(cellKey([c[0] + du, c[1] + dv]))) n++;
        if (n > best.overlap) best = { turn: k, cells: r.map((c) => [c[0] + du, c[1] + dv] as Cell), overlap: n };
      }
    }
  }
  return best;
}

/**
 * How many unit triangles tell two pieces apart at their best alignment
 * (turns only): the larger piece's triangles left uncovered by the smaller.
 */
export function shapeGap(a: readonly Cell[], b: readonly Cell[]): number {
  const [big, small] = a.length >= b.length ? [a, b] : [b, a];
  return big.length - bestFit(small, big).overlap;
}

/**
 * Two pieces of one set are easy to tell apart: not congruent (not even as
 * mirror images), and if they have the same area they differ in at least
 * `min` triangles at their best alignment, turned or flipped.
 */
export function distinctPair(a: readonly Cell[], b: readonly Cell[], min = 2): boolean {
  if (shapeKey(a) === shapeKey(b)) return false;
  if (a.length !== b.length) return true;
  return shapeGap(a, b) >= min && shapeGap(a, mirror(b)) >= min;
}

export function setDistinct(set: ReadonlyArray<readonly Cell[]>, min = 2): boolean {
  for (let i = 0; i < set.length; i++)
    for (let j = i + 1; j < set.length; j++) if (!distinctPair(set[i]!, set[j]!, min)) return false;
  return true;
}

const angleSig = (cells: readonly Cell[]) => cornerAngles(outline(cells)!).slice().sort((a, b) => a - b).join(',');

/** Cells of `cells` whose removal leaves one simple region. */
function removable(cells: readonly Cell[]): Cell[] {
  return cells.filter((c) => {
    const rest = cells.filter((d) => d !== c);
    return rest.length > 0 && isConnected(rest) && outline(rest) !== null;
  });
}

/** Empty cells edge-adjacent to `cells`. */
function frontier(cells: readonly Cell[]): Cell[] {
  const set = new Set(cells.map(cellKey));
  const out = new Map<number, Cell>();
  for (const c of cells) for (const n of neighbors(c)) if (!set.has(cellKey(n))) out.set(cellKey(n), n);
  return [...out.values()];
}

/**
 * One-piece reshapes: move one unit triangle of piece `i` somewhere else on
 * its rim. Same area; the new piece is congruent neither to the old one nor
 * to its mirror image nor to any other piece of the set.
 */
export function reshapes(
  pieces: readonly Cell[][],
  i: number,
  spec: LevelSpec,
  rng?: Rng,
  limit = Infinity,
): Variant[] {
  const p = pieces[i]!;
  if (p.length < spec.altMinCells) return [];
  const own = rotKey(p), ownMirror = rotKey(mirror(p));
  const others = new Set(pieces.filter((_, k) => k !== i).map(shapeKey));
  const sig = angleSig(p);
  const nVerts = outline(p)!.length;
  const out: Variant[] = [];
  const seen = new Set<string>();
  const mix = <T,>(a: T[]) => (rng ? rng.shuffle(a) : a);
  for (const c of mix(removable(p))) {
    const rest = p.filter((d) => d !== c);
    for (const d of mix(frontier(rest))) {
      if (out.length >= limit) return out;
      if (cellKey(d) === cellKey(c)) continue;
      const q = rest.concat([d]);
      if (!pieceOk(q, spec)) continue;
      const rk = rotKey(q);
      if (rk === own || rk === ownMirror || seen.has(rk)) continue;
      if (others.has(shapeKey(q))) continue;
      const sameAngles = angleSig(q) === sig;
      const fault: Fault = sameAngles ? 'edge' : 'angle';
      if (sameAngles && outline(q)!.length !== nVerts) continue;
      seen.add(rk);
      out.push({ fault, slots: [i], alt: [q] });
    }
  }
  return out;
}

/** The mirror image of piece `i`, if it is lopsided enough to tell apart. */
export function mirrorVariant(pieces: readonly Cell[][], i: number, spec: LevelSpec): Variant | null {
  const p = pieces[i]!;
  if (p.length < spec.altMinCells || !isChiral(p)) return null;
  const m = mirror(p);
  const fit = bestFit(m, p);
  if (p.length - fit.overlap < spec.mirrorMinMismatch) return null;
  return { fault: 'mirror', slots: [i], alt: [m] };
}

/**
 * Two-piece re-cuts: piece i gives up one triangle, piece j grows one
 * somewhere else. Total area is unchanged; both new pieces pass the gates.
 */
export function transfers(
  pieces: readonly Cell[][],
  i: number,
  j: number,
  spec: LevelSpec,
  rng?: Rng,
  limit = Infinity,
): Variant[] {
  if (!spec.allowTransfer) return [];
  const pi = pieces[i]!, pj = pieces[j]!;
  if (pi.length - 1 < spec.pieceCells[0] || pj.length + 1 > spec.pieceCells[1]) return [];
  const others = new Set(pieces.filter((_, k) => k !== i && k !== j).map(shapeKey));
  const out: Variant[] = [];
  const seen = new Set<string>();
  const mix = <T,>(a: T[]) => (rng ? rng.shuffle(a) : a);
  for (const c of mix(removable(pi))) {
    const a = pi.filter((d) => d !== c);
    if (!pieceOk(a, spec)) continue;
    const ka = shapeKey(a);
    if (others.has(ka)) continue;
    for (const d of mix(frontier(pj))) {
      if (out.length >= limit) return out;
      if (cellKey(d) === cellKey(c)) continue; // that is just the same board re-cut
      const b = pj.concat([d]);
      if (!pieceOk(b, spec)) continue;
      const kb = shapeKey(b);
      if (others.has(kb) || kb === ka) continue;
      const tag = `${rotKey(a)}|${rotKey(b)}`;
      if (seen.has(tag)) continue;
      seen.add(tag);
      out.push({ fault: 'transfer', slots: [i, j], alt: [a, b] });
    }
  }
  return out;
}
