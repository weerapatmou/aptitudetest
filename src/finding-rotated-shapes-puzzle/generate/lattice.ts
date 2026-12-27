// Exact polygon maths on the integer lattice.
//
// Every outline in this test (reference, mirror image, distorted copy) has
// integer vertices; only the on-screen rotation is fractional, and a rotation
// never changes which congruence class a shape belongs to. So "is this a
// rotation of the reference?" is decided exactly here, with integer edge
// lengths and integer dot/cross products — no sampling, no tolerance.

export type IPt = { x: number; y: number };
export type IPoly = IPt[];

const sub = (a: IPt, b: IPt): IPt => ({ x: a.x - b.x, y: a.y - b.y });
const dot = (a: IPt, b: IPt) => a.x * b.x + a.y * b.y;
const cross = (a: IPt, b: IPt) => a.x * b.y - a.y * b.x;

/** Twice the signed area (shoelace). Integer for lattice polygons. */
export function area2(p: IPoly): number {
  let s = 0;
  for (let i = 0; i < p.length; i++) s += cross(p[i]!, p[(i + 1) % p.length]!);
  return s;
}

/** Same polygon with positive orientation (area2 > 0). */
export function oriented(p: IPoly): IPoly {
  return area2(p) < 0 ? p.slice().reverse() : p;
}

/** Reflection x → −x, vertex order kept (orientation flips). */
export function reflectX(p: IPoly): IPoly {
  return p.map((v) => ({ x: -v.x, y: v.y }));
}

/**
 * Per-vertex invariants of a positively oriented polygon: for edge e_i and
 * the next edge e_{i+1}, (|e_i|², e_i·e_{i+1}, e_i×e_{i+1}). The lengths and
 * the signed angles between consecutive edges fix the outline up to a
 * proper rigid motion (rotation + translation, no reflection).
 */
export function signature(p: IPoly): string[] {
  const q = oriented(p);
  const n = q.length;
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const e = sub(q[(i + 1) % n]!, q[i]!);
    const f = sub(q[(i + 2) % n]!, q[(i + 1) % n]!);
    out.push(`${dot(e, e)},${dot(e, f)},${cross(e, f)}`);
  }
  return out;
}

/** Cyclic shifts k (0 ≤ k < n) with a[(i + k) % n] === b[i] for all i. */
export function cyclicMatches(a: string[], b: string[]): number[] {
  if (a.length !== b.length) return [];
  const n = a.length;
  const out: number[] = [];
  for (let k = 0; k < n; k++) {
    let ok = true;
    for (let i = 0; i < n && ok; i++) ok = a[(i + k) % n] === b[i];
    if (ok) out.push(k);
  }
  return out;
}

/** True iff some rotation + translation (no flip) maps `a` exactly onto `b`. */
export function properlyCongruent(a: IPoly, b: IPoly): boolean {
  return cyclicMatches(signature(a), signature(b)).length > 0;
}

export type Congruence = 'rotation' | 'mirror' | 'different';

/** How `cand` relates to `ref`: a turned copy, a mirror image, or a different outline. */
export function classify(cand: IPoly, ref: IPoly): Congruence {
  if (properlyCongruent(cand, ref)) return 'rotation';
  if (properlyCongruent(cand, reflectX(ref))) return 'mirror';
  return 'different';
}

/** Number of proper rotations mapping the polygon onto itself (1 = none but the identity). */
export function rotationalSymmetryOrder(p: IPoly): number {
  const s = signature(p);
  return cyclicMatches(s, s).length;
}

/** True iff some reflection maps the polygon onto itself. */
export function hasMirrorSymmetry(p: IPoly): boolean {
  return properlyCongruent(p, reflectX(p));
}

/** Orientation of (a, b, c): sign of the cross product. */
function orient(a: IPt, b: IPt, c: IPt): number {
  return Math.sign(cross(sub(b, a), sub(c, a)));
}

function onSegment(a: IPt, b: IPt, p: IPt): boolean {
  return Math.min(a.x, b.x) <= p.x && p.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= p.y && p.y <= Math.max(a.y, b.y);
}

/** Closed segments ab and cd share a point (exact). */
export function segmentsTouch(a: IPt, b: IPt, c: IPt, d: IPt): boolean {
  const o1 = orient(a, b, c);
  const o2 = orient(a, b, d);
  const o3 = orient(c, d, a);
  const o4 = orient(c, d, b);
  if (o1 !== o2 && o3 !== o4) return true;
  if (o1 === 0 && onSegment(a, b, c)) return true;
  if (o2 === 0 && onSegment(a, b, d)) return true;
  if (o3 === 0 && onSegment(c, d, a)) return true;
  if (o4 === 0 && onSegment(c, d, b)) return true;
  return false;
}

/**
 * Simple polygon: no repeated vertex, no straight or folded-back corner, and
 * no two non-adjacent edges touching (exact).
 */
export function isSimple(p: IPoly): boolean {
  const n = p.length;
  if (n < 3) return false;
  for (let i = 0; i < n; i++) {
    const e = sub(p[(i + 1) % n]!, p[i]!);
    const f = sub(p[(i + 2) % n]!, p[(i + 1) % n]!);
    if (e.x === 0 && e.y === 0) return false;
    if (cross(e, f) === 0) return false; // straight or folded corner
  }
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (j === i + 1 || (i === 0 && j === n - 1)) continue;
      if (segmentsTouch(p[i]!, p[(i + 1) % n]!, p[j]!, p[(j + 1) % n]!)) return false;
    }
  }
  return true;
}

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

/** The shortest lattice vector along `v` (v / gcd). */
export function primitive(v: IPt): IPt {
  const g = gcd(v.x, v.y) || 1;
  return { x: v.x / g, y: v.y / g };
}

/**
 * Directions that move vertex i (corner) or edge i→i+1 (edge) without
 * changing the area, as the shortest lattice step:
 *  - corner: parallel to the chord v[i−1]→v[i+1] (the triangle on that chord
 *    keeps its base and height);
 *  - edge: parallel to (v[i+1]−v[i−1]) + (v[i+2]−v[i]); the area change of a
 *    rigid edge shift s is ½·s × that vector, which is then exactly 0.
 */
export function areaPreservingStep(p: IPoly, kind: 'corner' | 'edge', i: number): IPt {
  const n = p.length;
  const at = (k: number) => p[((k % n) + n) % n]!;
  if (kind === 'corner') return primitive(sub(at(i + 1), at(i - 1)));
  const w = { x: at(i + 1).x - at(i - 1).x + at(i + 2).x - at(i).x, y: at(i + 1).y - at(i - 1).y + at(i + 2).y - at(i).y };
  return primitive(w);
}

/** Copy of `p` with the corner (vertex i) or the edge (vertices i, i+1) moved by k·step. */
export function slide(p: IPoly, kind: 'corner' | 'edge', i: number, k: number): { poly: IPoly; changed: number[] } {
  const n = p.length;
  const step = areaPreservingStep(p, kind, i);
  const d = { x: step.x * k, y: step.y * k };
  const changed = kind === 'corner' ? [((i % n) + n) % n] : [((i % n) + n) % n, (((i + 1) % n) + n) % n];
  const poly = p.map((v, j) => (changed.includes(j) ? { x: v.x + d.x, y: v.y + d.y } : v));
  return { poly, changed };
}
