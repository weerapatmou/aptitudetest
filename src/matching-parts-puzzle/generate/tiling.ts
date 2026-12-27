// Exact decision: can two pieces, each turned and moved (never flipped),
// together form a convex reference shape — and in how many ways?
//
// Why the search below is complete. Say P′ and Q′ (images of P and Q) tile R.
// Their common boundary is one cut path from s to t; it splits ∂R into two
// arcs, one per piece. R has ≥ 3 corners and only s and t are cut ends, so
// some corner w of R lies strictly inside one arc — say P′'s. Near w, P′ and
// R coincide, so P has a vertex v that sits on w with both of its edges along
// R's two edges at w. The rotation is then fixed by one edge direction and the
// translation by v → w. So trying every (piece, vertex v, corner w) whose
// angles match finds every tiling. For each such placement X′ of one piece we
// check X′ ⊆ R, that X′ meets ∂R in exactly one arc (else R ∖ X′ is not one
// simple polygon), build R ∖ X′ directly from that arc, and test it for
// rotation-only congruence with the other piece. All tests are exact up to a
// 1e-6 tolerance (the inputs are lattice polygons; only the turns are irrational).

import type { Polygon, Pt } from '../types';
import { EPS, area, congruent, cross, dist, dot, isConvex, len, orient, rot, segDist, simplify, sub } from './poly';

function prep(poly: Polygon): Polygon {
  return orient(simplify(poly));
}

/** Candidate placements of X with one vertex on a corner of R and both edges along R's. */
function cornerPlacements(X: Polygon, R: Polygon): Polygon[] {
  const out: Polygon[] = [];
  const n = X.length;
  const m = R.length;
  for (let v = 0; v < n; v++) {
    const e1 = sub(X[(v + 1) % n]!, X[v]!);
    const e0 = sub(X[v]!, X[(v - 1 + n) % n]!);
    for (let w = 0; w < m; w++) {
      const f1 = sub(R[(w + 1) % m]!, R[w]!);
      const f0 = sub(R[w]!, R[(w - 1 + m) % m]!);
      const theta = ((Math.atan2(f1.y, f1.x) - Math.atan2(e1.y, e1.x)) * 180) / Math.PI;
      const e0r = rot(e0, theta);
      if (Math.abs(cross(e0r, f0)) > 1e-6 * len(e0) * len(f0) || dot(e0r, f0) <= 0) continue;
      const pv = X[v]!;
      const pw = R[w]!;
      out.push(X.map((p) => {
        const q = rot(sub(p, pv), theta);
        return { x: q.x + pw.x, y: q.y + pw.y };
      }));
    }
  }
  return out;
}

/** Index of an R edge containing p, or −1. */
function edgesAt(p: Pt, R: Polygon): number[] {
  const out: number[] = [];
  for (let j = 0; j < R.length; j++) if (segDist(p, R[j]!, R[(j + 1) % R.length]!) <= EPS * 10) out.push(j);
  return out;
}

function perimPos(p: Pt, R: Polygon, cum: number[]): number {
  const j = edgesAt(p, R)[0]!;
  return cum[j]! + dist(R[j]!, p);
}

/**
 * If X′ (already placed) fits inside R touching ∂R along exactly one arc,
 * the polygon R ∖ X′; otherwise null.
 */
export function remainderOf(Xp: Polygon, R: Polygon): Polygon | null {
  const m = R.length;
  // 1. Inside (R is convex: every vertex on the inner side of every edge).
  for (const p of Xp) {
    for (let j = 0; j < m; j++) {
      const a = R[j]!;
      const b = R[(j + 1) % m]!;
      if (cross(sub(b, a), sub(p, a)) < -1e-6 * len(sub(b, a))) return null;
    }
  }
  const n = Xp.length;
  const at = Xp.map((p) => edgesAt(p, R));
  // 2. Which of X′'s edges run along ∂R (both ends on the same R edge).
  const on = Xp.map((_, i) => at[i]!.some((j) => at[(i + 1) % n]!.includes(j)));
  const onCount = on.filter(Boolean).length;
  if (onCount === 0 || onCount === n) return null;
  let starts = 0;
  let ia = -1;
  for (let i = 0; i < n; i++) {
    if (on[i] && !on[(i - 1 + n) % n]) {
      starts++;
      ia = i;
    }
  }
  if (starts !== 1) return null;
  let ib = ia;
  while (on[ib % n]) ib++;
  ib %= n; // vertex where the on-arc ends
  // 3. The cut part (ib → … → ia) may touch ∂R only at its two ends.
  for (let i = (ib + 1) % n; i !== ia; i = (i + 1) % n) if (at[i]!.length > 0) return null;
  for (const corner of R) {
    for (let i = ib; i !== ia; i = (i + 1) % n) {
      const a = Xp[i]!;
      const b = Xp[(i + 1) % n]!;
      if (segDist(corner, a, b) <= EPS * 10 && dist(corner, Xp[ia]!) > EPS * 10 && dist(corner, Xp[ib]!) > EPS * 10) return null;
    }
  }
  // 4. R ∖ X′ = ∂R from b round to a, then the cut back from a to b.
  const cum: number[] = [0];
  for (let j = 0; j < m; j++) cum.push(cum[j]! + dist(R[j]!, R[(j + 1) % m]!));
  const total = cum[m]!;
  const a = Xp[ia]!;
  const b = Xp[ib]!;
  const posA = perimPos(a, R, cum);
  const posB = perimPos(b, R, cum);
  const span = (((posA - posB) % total) + total) % total;
  const between = R.map((p, k) => ({ p, rel: (((cum[k]! - posB) % total) + total) % total }))
    .filter((c) => c.rel > EPS * 10 && c.rel < span - EPS * 10)
    .sort((x, y) => x.rel - y.rel)
    .map((c) => c.p);
  const rest: Polygon = [b, ...between, a];
  for (let i = (ia - 1 + n) % n; i !== ib; i = (i - 1 + n) % n) rest.push(Xp[i]!);
  return rest;
}

const keyOf = (poly: Polygon) =>
  simplify(poly)
    .map((p) => `${Math.round(p.x * 1e4)},${Math.round(p.y * 1e4)}`)
    .sort()
    .join(';');

/**
 * Every distinct placement of P (turned and moved, never flipped) for which
 * P and Q together tile R. R must be convex.
 */
export function tilings(P: Polygon, Q: Polygon, R: Polygon): Polygon[] {
  const r = prep(R);
  if (!isConvex(r)) throw new Error('tilings: reference must be convex');
  const p = prep(P);
  const q = prep(Q);
  const ar = area(r);
  if (Math.abs(area(p) + area(q) - ar) > 1e-6 * Math.max(1, ar)) return [];
  const found = new Map<string, Polygon>();
  for (const [X, Y, xIsP] of [[p, q, true], [q, p, false]] as const) {
    for (const Xp of cornerPlacements(X, r)) {
      const rest = remainderOf(Xp, r);
      if (!rest || !congruent(rest, Y)) continue;
      const pPlaced = xIsP ? Xp : rest;
      found.set(keyOf(pPlaced), pPlaced);
    }
  }
  return [...found.values()];
}

export function canTile(P: Polygon, Q: Polygon, R: Polygon): boolean {
  return tilings(P, Q, R).length > 0;
}
