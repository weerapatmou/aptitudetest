// Reference outlines: random lattice polygons that pass every readability
// and asymmetry gate. All checks of symmetry are exact (lattice.ts); the
// "how close does it come to being symmetric" checks are measured (fit.ts).

import type { Rng } from '@/rotation-puzzle/generate/rng';
import { SHAPE_GATE } from '../difficulty';
import {
  area2,
  hasMirrorSymmetry,
  isSimple,
  oriented,
  reflectX,
  rotationalSymmetryOrder,
  signature,
  type IPoly,
} from './lattice';
import { areaCentroid, areaMismatch, cornerGap, interiorAnglesDeg, maxRadius, minEdge, minVertexEdgeGap, sizeOf } from './fit';

/** Coarse grid radius the corners are snapped to, and the fine-lattice factor. */
export const COARSE = 11;
/**
 * Corners sit on a coarse grid scaled by FINE, so an area-preserving slide
 * (a multiple of the shortest lattice step along a chord) can be small
 * relative to the outline.
 */
export const FINE = 6;

/**
 * Outline recipe: a convex body with `body` corners plus one or more
 * features cut into (notch) or pushed out of (tab) its edges, off-centre.
 * 'V' adds 3 corners, 'U' adds 4. An off-centre feature is what gives an
 * outline a clear handedness: its mirror image puts the feature on the other
 * side, which a blobby random polygon never does clearly.
 */
export type Recipe = { body: number; features: readonly ('V' | 'U')[] };

export function cornerCount(r: Recipe): number {
  return r.body + r.features.reduce((s, f) => s + (f === 'V' ? 3 : 4), 0);
}

type P = { x: number; y: number };

/** A random outline from a recipe, on the fine lattice, or null. */
export function randomOutline(rng: Rng, recipe: Recipe): IPoly | null {
  const m = recipe.body;
  const aspect = rng.range(1.15, 1.7);
  const gap = 360 / m;
  const start = rng.range(0, 360);
  const body: P[] = [];
  for (let i = 0; i < m; i++) {
    const a = ((start + i * gap + rng.range(-0.28, 0.28) * gap) * Math.PI) / 180;
    const r = rng.range(0.85, 1) * COARSE;
    body.push({ x: r * Math.cos(a), y: (r * Math.sin(a)) / aspect });
  }
  const len = (i: number) => Math.hypot(body[(i + 1) % m]!.x - body[i]!.x, body[(i + 1) % m]!.y - body[i]!.y);
  // Features go on distinct edges, picked among the longer ones.
  const edges = Array.from({ length: m }, (_, i) => i).sort((a, b) => len(b) - len(a));
  const chosen = rng.shuffle(edges.slice(0, Math.min(m, recipe.features.length + 1))).slice(0, recipe.features.length);
  const inserts = new Map<number, P[]>();
  recipe.features.forEach((f, k) => {
    const e = chosen[k]!;
    const A = body[e]!;
    const B = body[(e + 1) % m]!;
    const L = len(e);
    const ux = (B.x - A.x) / L;
    const uy = (B.y - A.y) / L;
    // Body corners run counter-clockwise (maths axes), so the interior is on the left.
    const inward = rng.bool(0.7) ? 1 : -1; // notch or tab
    const nx = -uy * inward;
    const ny = ux * inward;
    const w = rng.range(0.26, 0.36) * L;
    const t1 = rng.bool() ? rng.range(0.16, 0.26) * L : L - w - rng.range(0.16, 0.26) * L;
    const t2 = t1 + w;
    const depth = rng.range(0.32, 0.5) * COARSE * (inward === 1 ? 1 : 0.7);
    const skew = rng.range(-0.35, 0.35) * w;
    const p1 = { x: A.x + ux * t1, y: A.y + uy * t1 };
    const p2 = { x: A.x + ux * t2, y: A.y + uy * t2 };
    const off = (p: P, s: number) => ({ x: p.x + nx * depth + ux * s, y: p.y + ny * depth + uy * s });
    inserts.set(e, f === 'V' ? [p1, off({ x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 }, skew), p2] : [p1, off(p1, skew), off(p2, skew), p2]);
  });
  const tilt = rng.range(0, 2 * Math.PI);
  const c = Math.cos(tilt);
  const s = Math.sin(tilt);
  const pts: IPoly = [];
  for (let i = 0; i < m; i++) {
    for (const p of [body[i]!, ...(inserts.get(i) ?? [])]) {
      pts.push({ x: Math.round(p.x * c - p.y * s) * FINE, y: Math.round(p.x * s + p.y * c) * FINE });
    }
  }
  if (!isSimple(pts)) return null;
  return oriented(pts);
}

export type ShapeCheck = { ok: true } | { ok: false; why: string };

/** Readability: no slivers, no near-straight corners, no necks, not spidery. */
export function readable(p: IPoly): ShapeCheck {
  if (!isSimple(p)) return { ok: false, why: 'self-intersecting' };
  const size = sizeOf(p);
  if (minEdge(p) < SHAPE_GATE.minEdge * size) return { ok: false, why: 'short edge' };
  for (const a of interiorAnglesDeg(oriented(p))) {
    if (a < SHAPE_GATE.minAngle || a > 360 - SHAPE_GATE.minAngle) return { ok: false, why: 'sharp corner' };
    if (Math.abs(180 - a) < SHAPE_GATE.minTurn) return { ok: false, why: 'flat corner' };
  }
  if (minVertexEdgeGap(p) < SHAPE_GATE.minNeck * size) return { ok: false, why: 'neck' };
  const r = maxRadius(p, areaCentroid(p));
  if (Math.abs(area2(p)) / 2 < SHAPE_GATE.minFill * Math.PI * r * r) return { ok: false, why: 'spidery' };
  return { ok: true };
}

export type Reference = { poly: IPoly; size: number; mirrorGap: number };

/**
 * A reference outline for a level: readable, with no rotational or mirror
 * symmetry (exact), not nearly symmetric under any turn (corner gap), and its
 * mirror image inside the level's visibility band (corner gap and area).
 */
export function buildReference(
  rng: Rng,
  recipes: readonly Recipe[],
  mirrorGap: readonly [number, number],
  reject: (why: string) => void = () => {},
): Reference | null {
  const p = randomOutline(rng, rng.pick(recipes));
  if (!p) return reject('self-intersecting'), null;
  const r = readable(p);
  if (!r.ok) return reject(r.why), null;
  if (rotationalSymmetryOrder(p) !== 1) return reject('rotational symmetry'), null;
  if (hasMirrorSymmetry(p)) return reject('mirror symmetry'), null;
  const size = sizeOf(p);
  const self = cornerGap(p, p, { skipIdentity: true }).dist / size;
  if (self < SHAPE_GATE.minSelfTurnGap) return reject('near rotational symmetry'), null;
  const m = cornerGap(reflectX(p), p).dist / size;
  if (m < mirrorGap[0] || m > mirrorGap[1]) return reject('mirror gap'), null;
  if (areaMismatch(p, reflectX(p)) < SHAPE_GATE.minMirrorArea) return reject('mirror area'), null;
  return { poly: p, size, mirrorGap: m };
}

/** Exact canonical key: the lexicographically smallest cyclic shift of the signature. */
export function canonicalKey(p: IPoly): string {
  const s = signature(p);
  let best = '';
  for (let k = 0; k < s.length; k++) {
    const key = [...s.slice(k), ...s.slice(0, k)].join(';');
    if (best === '' || key < best) best = key;
  }
  return `${s.length}|${best}`;
}
