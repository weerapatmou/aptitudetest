import type { Rng } from '../../rotation-puzzle/generate/rng';
import type { LevelSpec } from '../difficulty';
import { Drawing, isDiag } from './lattice';
import { SHAPE_POOL, type ShapeDef } from './shapes';
import { findFits, moveEdge } from './verify';

// The five legend shapes of a session. Rules:
//  - one shape per look-alike family, all inside the level's side range;
//  - side counts shared (Normal/Hard), so counting lines can't pick the answer;
//  - similar size: same 4-unit box, area ratio ≤ 2.5;
//  - no shape "contains" another: B never fits the lines of A's edges, even
//    with every one of them extended right across the figure. Otherwise a
//    figure hiding A (edges carried on, as they are here) would often hide B.

const EXTEND = 14;
const containCache = new Map<string, boolean>();

/** Does `b` fit somewhere on the lines of `a`'s edges, each extended across the figure? */
export function contains(a: ShapeDef, b: ShapeDef): boolean {
  const key = `${a.id}|${b.id}`;
  const hit = containCache.get(key);
  if (hit !== undefined) return hit;
  const dr = new Drawing();
  for (const e of a.edges) {
    const m = moveEdge(e, [0, 0]);
    dr.add({ dir: m.dir, k: m.k, lo: -EXTEND, hi: EXTEND });
  }
  const res = findFits(b, dr).length > 0;
  containCache.set(key, res);
  return res;
}

const rectilinear = (s: ShapeDef) => s.edges.every((e) => !isDiag(e.dir));

export function legendOk(shapes: readonly ShapeDef[], spec: LevelSpec): boolean {
  if (new Set(shapes.map((s) => s.family)).size !== shapes.length) return false;
  const counts = new Map<number, number>();
  for (const s of shapes) counts.set(s.pts.length, (counts.get(s.pts.length) ?? 0) + 1);
  if (spec.sharedSides) {
    if (Math.max(...counts.values()) < 2) return false;
    if ([...counts.values()].filter((c) => c === 1).length > 1) return false;
  }
  if (shapes.filter((s) => !s.convex).length < spec.minConcave) return false;
  const areas = shapes.map((s) => s.area);
  if (Math.max(...areas) / Math.min(...areas) > 2.5) return false;
  // Axis-only shapes share so many lines that two of them already crowd a figure.
  if (shapes.filter(rectilinear).length > 2) return false;
  for (const a of shapes) for (const b of shapes) if (a !== b && contains(a, b)) return false;
  return true;
}

export function levelPool(spec: LevelSpec): ShapeDef[] {
  return SHAPE_POOL.filter((s) => s.pts.length >= spec.sides[0] && s.pts.length <= spec.sides[1]);
}

/** Five legend shapes for the level, in random order (the order is the A–E labelling). */
export function pickLegend(rng: Rng, spec: LevelSpec): ShapeDef[] {
  const pool = levelPool(spec);
  for (let t = 0; t < 600; t++) {
    const picked: ShapeDef[] = [];
    const families = new Set<string>();
    for (const s of rng.shuffle(pool)) {
      if (families.has(s.family)) continue;
      if (picked.some((p) => contains(p, s) || contains(s, p))) continue;
      picked.push(s);
      families.add(s.family);
      if (picked.length === 5) break;
    }
    if (picked.length === 5 && legendOk(picked, spec)) return picked;
  }
  throw new Error('hidden-figures: no valid legend for this level');
}
