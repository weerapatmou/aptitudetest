// Float geometry for drawing and for "how different does it LOOK" gates.
// Correctness (which candidate is a rotation) never comes from here — that is
// lattice.ts. This file measures visibility: lay one outline over the other
// as well as a turn and a shift allow, and see how far the corners still are
// apart (cornerGap), and how much area does not overlap (areaMismatch).

import type { IPoly } from './lattice';

export type Pt = { x: number; y: number };

const DEG = Math.PI / 180;

/** Area centroid of a simple polygon. */
export function areaCentroid(p: ReadonlyArray<Pt>): Pt {
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < p.length; i++) {
    const u = p[i]!;
    const v = p[(i + 1) % p.length]!;
    const c = u.x * v.y - v.x * u.y;
    a += c;
    cx += (u.x + v.x) * c;
    cy += (u.y + v.y) * c;
  }
  return { x: cx / (3 * a), y: cy / (3 * a) };
}

/**
 * Screen rotation by `deg` about the origin. The SVG y axis points down, so a
 * positive angle turns CLOCKWISE on screen.
 */
export function rot(p: Pt, deg: number): Pt {
  const c = Math.cos(deg * DEG);
  const s = Math.sin(deg * DEG);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
}

/** Polygon moved so `pivot` is at the origin, then turned by `deg`. */
export function place(p: ReadonlyArray<Pt>, pivot: Pt, deg: number): Pt[] {
  return p.map((v) => rot({ x: v.x - pivot.x, y: v.y - pivot.y }, deg));
}

export function maxRadius(p: ReadonlyArray<Pt>, pivot: Pt): number {
  let r = 0;
  for (const v of p) r = Math.max(r, Math.hypot(v.x - pivot.x, v.y - pivot.y));
  return r;
}

function segDist(p: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  let t = l2 > 0 ? ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

/** The outline's diameter proxy used by every relative gate: 2 × max radius from the area centroid. */
export function sizeOf(p: IPoly | Pt[]): number {
  return 2 * maxRadius(p, areaCentroid(p));
}

export function interiorAnglesDeg(p: ReadonlyArray<Pt>): number[] {
  // Positive orientation assumed (area2 > 0 in lattice terms): interior angle
  // at v_i = 180° − signed turn.
  const n = p.length;
  const out: number[] = [];
  let sgn = 0;
  for (let i = 0; i < n; i++) {
    const u = p[i]!;
    const v = p[(i + 1) % n]!;
    sgn += u.x * v.y - v.x * u.y;
  }
  const s = sgn >= 0 ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n]!;
    const b = p[i]!;
    const c = p[(i + 1) % n]!;
    const e = { x: b.x - a.x, y: b.y - a.y };
    const f = { x: c.x - b.x, y: c.y - b.y };
    const turn = Math.atan2(e.x * f.y - e.y * f.x, e.x * f.x + e.y * f.y) / DEG;
    out.push(180 - s * turn);
  }
  return out;
}

/** Shortest distance from a vertex to an edge it is not on (narrow necks / near-touches). */
export function minVertexEdgeGap(p: ReadonlyArray<Pt>): number {
  const n = p.length;
  let m = Infinity;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (j === i || (j + 1) % n === i) continue;
      m = Math.min(m, segDist(p[i]!, p[j]!, p[(j + 1) % n]!));
    }
  }
  return m;
}

export function minEdge(p: ReadonlyArray<Pt>): number {
  let m = Infinity;
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!;
    const b = p[(i + 1) % p.length]!;
    m = Math.min(m, Math.hypot(b.x - a.x, b.y - a.y));
  }
  return m;
}

function inside(p: Pt, poly: ReadonlyArray<Pt>): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
}

/**
 * Smallest fraction of `a`'s area not covered by `b` over every turn of `b`
 * (area centroids laid together; raster estimate). For equal-area outlines
 * this is half the symmetric difference. ≈ 0 for a turned copy.
 */
export function areaMismatch(a: IPoly | Pt[], b: IPoly | Pt[], grid = 36): number {
  const A = place(a, areaCentroid(a), 0);
  const B = place(b, areaCentroid(b), 0);
  const r = Math.max(maxRadius(A, { x: 0, y: 0 }), maxRadius(B, { x: 0, y: 0 }));
  const cell = (2 * r) / grid;
  const ptsA: Pt[] = [];
  for (let j = 0; j < grid; j++)
    for (let i = 0; i < grid; i++) {
      const p = { x: -r + (i + 0.5) * cell, y: -r + (j + 0.5) * cell };
      if (inside(p, A)) ptsA.push(p);
    }
  const outAt = (deg: number, cap: number) => {
    // Turn the samples the other way instead of turning B.
    let out = 0;
    for (const p of ptsA) {
      if (!inside(rot(p, -deg), B) && ++out >= cap) return out;
    }
    return out;
  };
  let best = Infinity;
  let bestDeg = 0;
  for (let deg = 0; deg < 360; deg += 4) {
    const o = outAt(deg, best);
    if (o < best) {
      best = o;
      bestDeg = deg;
    }
  }
  for (let deg = bestDeg - 4; deg <= bestDeg + 4; deg += 1) best = Math.min(best, outAt(deg, best));
  return best / Math.max(1, ptsA.length);
}

export type CornerFit = { dist: number; shift: number; deg: number };

/**
 * Corner gap: every outline compared here has the same number of corners.
 * For each way of pairing the corners (every cyclic shift; reversed when the
 * two outlines run in opposite directions, i.e. one is a mirror image), lay
 * `a` over `b` with the least-squares turn + shift (2D Procrustes, closed
 * form, no reflection) and take the largest leftover corner distance. The
 * result is the smallest of those: "after the best overlay, some corner is
 * still this far off". Exact and deterministic: no search, no sampling.
 * `skipIdentity` leaves out the pairing i ↔ i (to measure how close an
 * outline comes to matching itself under a non-trivial turn).
 */
export function cornerGap(a: ReadonlyArray<Pt>, b: ReadonlyArray<Pt>, opts: { skipIdentity?: boolean } = {}): CornerFit {
  const n = a.length;
  if (b.length !== n) throw new Error('cornerGap needs equal corner counts');
  const mean = (p: ReadonlyArray<Pt>) => ({
    x: p.reduce((s, v) => s + v.x, 0) / n,
    y: p.reduce((s, v) => s + v.y, 0) / n,
  });
  const ma = mean(a);
  const mb = mean(b);
  const A = a.map((v) => ({ x: v.x - ma.x, y: v.y - ma.y }));
  const B = b.map((v) => ({ x: v.x - mb.x, y: v.y - mb.y }));
  const signed = (p: ReadonlyArray<Pt>) => p.reduce((s, v, i) => s + v.x * p[(i + 1) % n]!.y - p[(i + 1) % n]!.x * v.y, 0);
  const same = Math.sign(signed(a)) === Math.sign(signed(b));
  let best: CornerFit = { dist: Infinity, shift: 0, deg: 0 };
  for (let k = 0; k < n; k++) {
    if (opts.skipIdentity && same && k === 0) continue;
    const j = (i: number) => (same ? (i + k) % n : (k - i + n) % n);
    let sx = 0;
    let sc = 0;
    for (let i = 0; i < n; i++) {
      const p = A[i]!;
      const q = B[j(i)]!;
      sx += p.x * q.y - p.y * q.x;
      sc += p.x * q.x + p.y * q.y;
    }
    const th = Math.atan2(sx, sc);
    const c = Math.cos(th);
    const s = Math.sin(th);
    let worst = 0;
    for (let i = 0; i < n; i++) {
      const p = A[i]!;
      const q = B[j(i)]!;
      worst = Math.max(worst, Math.hypot(p.x * c - p.y * s - q.x, p.x * s + p.y * c - q.y));
    }
    if (worst < best.dist) best = { dist: worst, shift: k, deg: (th * 180) / Math.PI };
  }
  return best;
}
