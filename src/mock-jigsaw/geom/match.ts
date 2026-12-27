// Congruence of pieces under rotation AND reflection.
//
// Signatures first (area, diameter give a cheap lower bound), then the
// turning function (tangent angle against arc length) proposes alignments:
// for each start shift, the mean angle difference is the rotation. The best
// few are confirmed by the Hausdorff distance between the two boundaries,
// sampled every ~1.25 units (arcs included), centroids aligned. `dist` is the
// smallest Hausdorff distance found; `bruteDist` checks it by scanning every
// whole degree (tests only).

import {
  area,
  ccw,
  centroid,
  diameter,
  perimeter,
  resample,
  uniform,
  type Poly,
  type Pt,
} from './vec';

const N = 64;
const DENSE_STEP = 1.5;
const COARSE_STEP = 3;

export type Shape = {
  /** Boundary centred on its centroid (CCW). */
  pts: Poly;
  area: number;
  perim: number;
  diam: number;
  /** Unwrapped tangent angle at N equally spaced boundary points. */
  turn: Float64Array;
  /** Boundary samples for Hausdorff. */
  dense: Poly;
  /** Sparser samples for the first pass. */
  coarse: Poly;
  mirror?: Shape;
};

const prepCache = new WeakMap<Poly, Shape>();

/** Shape data for a polygon (cached per polygon object: figures share regions). */
export function prep(poly: Poly): Shape {
  let s = prepCache.get(poly);
  if (!s) {
    s = prepRaw(poly);
    prepCache.set(poly, s);
  }
  return s;
}

function prepRaw(poly: Poly): Shape {
  const c = centroid(poly);
  const pts = ccw(poly.map((q) => ({ x: q.x - c.x, y: q.y - c.y })));
  const u = uniform(pts, N);
  const turn = new Float64Array(N);
  let prev = 0;
  for (let k = 0; k < N; k++) {
    const a = u[k]!, b = u[(k + 1) % N]!;
    let th = Math.atan2(b.y - a.y, b.x - a.x);
    if (k > 0) {
      while (th - prev > Math.PI) th -= 2 * Math.PI;
      while (th - prev < -Math.PI) th += 2 * Math.PI;
    }
    turn[k] = th;
    prev = th;
  }
  return { pts, area: area(pts), perim: perimeter(pts), diam: diameter(resample(pts, 3)), turn, dense: resample(pts, DENSE_STEP), coarse: resample(pts, COARSE_STEP) };
}

function mirrorOf(s: Shape): Shape {
  if (!s.mirror) {
    s.mirror = prepRaw(s.pts.map((q) => ({ x: -q.x, y: q.y })));
    s.mirror.mirror = s;
  }
  return s.mirror;
}

/**
 * Directed-both-ways Hausdorff distance between point sets, with early exit
 * once it is known to exceed `stop` (Taha & Hanbury early break; the inner
 * scan starts near the previous match, since boundaries are ordered).
 */
export function hausdorff(a: Poly, b: Poly, stop = Infinity): number {
  let cmax = 0;
  const dir = (p: Poly, q: Poly) => {
    let j0 = 0;
    const m = q.length;
    for (let i = 0; i < p.length; i++) {
      const x = p[i]!;
      let cmin = Infinity;
      let jBest = j0;
      for (let k = 0; k < m; k++) {
        const j = (j0 + k) % m;
        const y = q[j]!;
        const dx = x.x - y.x, dy = x.y - y.y;
        const d = dx * dx + dy * dy;
        if (d < cmin) {
          cmin = d;
          jBest = j;
          if (d <= cmax * cmax) break;
        }
      }
      j0 = jBest;
      if (cmin > cmax * cmax) {
        cmax = Math.sqrt(cmin);
        if (cmax > stop) return false;
      }
    }
    return true;
  };
  if (!dir(a, b)) return cmax;
  dir(b, a);
  return cmax;
}

/** Lower bound on the Hausdorff distance under any rigid motion (or mirror). */
export function lowerBound(a: Shape, b: Shape): number {
  const dd = Math.abs(a.diam - b.diam) / 2;
  // |A Δ B| lies in the d-tubes around both boundaries: |ΔA| ≤ 2d(Pa+Pb) + 2πd²
  const dA = Math.abs(a.area - b.area);
  const P = 2 * (a.perim + b.perim);
  const da = (-P + Math.sqrt(P * P + 8 * Math.PI * dA)) / (4 * Math.PI);
  return Math.max(dd, da);
}

/** Lowest-cost start shifts of b against a, with the rotation each implies. */
function candidates(a: Shape, b: Shape, top: number): { cost: number; rot: number }[] {
  const all: { cost: number; rot: number; s: number }[] = [];
  const TWO_PI = 2 * Math.PI;
  for (let s = 0; s < N; s++) {
    let sum = 0, sum2 = 0;
    for (let k = 0; k < N; k++) {
      const j = k + s;
      // a closed CCW boundary turns by exactly 2π, so wrapping adds 2π
      const tb = j >= N ? b.turn[j - N]! + TWO_PI : b.turn[j]!;
      const d = a.turn[k]! - tb;
      sum += d;
      sum2 += d * d;
    }
    const mean = sum / N;
    all.push({ cost: sum2 / N - mean * mean, rot: mean, s });
  }
  all.sort((x, y) => x.cost - y.cost);
  const out: { cost: number; rot: number; s: number }[] = [];
  for (const c of all) {
    if (out.some((o) => Math.min(Math.abs(o.s - c.s), N - Math.abs(o.s - c.s)) <= 3)) continue;
    out.push(c);
    if (out.length >= top) break;
  }
  return out;
}

function rotated(p: Poly, rad: number): Poly {
  const c = Math.cos(rad), s = Math.sin(rad);
  return p.map((q) => ({ x: q.x * c - q.y * s, y: q.x * s + q.y * c }));
}

export type Fit = { d: number; flip: boolean; deg: number };

const fitCache = new WeakMap<Shape, WeakMap<Shape, Map<string, Fit>>>();

/**
 * Smallest boundary Hausdorff distance between a and b over rotations and
 * reflections (centroids aligned). `deg`/`flip` pose b onto a: mirror x
 * first if `flip`, then rotate by `deg`. Returns early with a lower bound
 * when that already exceeds `cap`.
 */
export function fit(a: Shape, b: Shape, cap = Infinity, flips: readonly boolean[] = [false, true]): Fit {
  let byB = fitCache.get(a);
  if (!byB) fitCache.set(a, (byB = new WeakMap()));
  let m = byB.get(b);
  if (!m) byB.set(b, (m = new Map()));
  const key = `${cap}|${flips.join()}`;
  const hit = m.get(key);
  if (hit) return hit;
  const r = fitRaw(a, b, cap, flips);
  m.set(key, r);
  return r;
}

function fitRaw(a: Shape, b: Shape, cap: number, flips: readonly boolean[]): Fit {
  const lb = lowerBound(a, b);
  if (lb > cap) return { d: lb, flip: false, deg: 0 };
  // Pass 1 on sparse samples. Sampling a boundary every s units moves the
  // discrete Hausdorff distance by at most s/2 per side, so (coarse − s) is a
  // lower bound on the true distance for that alignment.
  let best: Fit = { d: Infinity, flip: false, deg: 0 };
  for (const flip of flips) {
    const o = flip ? mirrorOf(b) : b;
    for (const c of candidates(a, o, 3)) {
      const d = hausdorff(a.coarse, rotated(o.coarse, c.rot), best.d);
      if (d < best.d) best = { d, flip, deg: (c.rot * 180) / Math.PI };
    }
  }
  if (best.d - COARSE_STEP > cap) return { ...best, d: best.d - COARSE_STEP };
  // Pass 2 on dense samples around the best alignment.
  const o = best.flip ? mirrorOf(b) : b;
  const at = (deg: number, stop: number) => hausdorff(a.dense, rotated(o.dense, (deg * Math.PI) / 180), stop);
  best = { ...best, d: at(best.deg, Infinity) };
  for (const step of [1.5, 0.5]) {
    for (const sgn of [-1, 1]) {
      const deg = best.deg + sgn * step;
      const d = at(deg, best.d);
      if (d < best.d) best = { d, flip: best.flip, deg };
    }
  }
  return best;
}

/** Largest distance of a boundary point from the centroid. */
function rmax(s: Shape): number {
  let r = 0;
  for (const q of s.dense) r = Math.max(r, Math.hypot(q.x, q.y));
  return r;
}

/**
 * Certify that b can never be brought within `t` of a: for every rotation
 * and both mirror states (centroids aligned), the boundary Hausdorff distance
 * is at least `t`. Branch and bound over the angle: turning b by δ moves its
 * points by at most rmax(b)·δ, and sampling both boundaries every ≤ s units
 * lets the discrete distance exceed the true one by at most s/2, so a cell of
 * width w whose centre value is h is certified when h − rmax·w/2 − s/2 ≥ t.
 * Cells that fail on the sparse samples are re-checked in 1° cells on the
 * dense samples. Returns false when any 1° cell cannot be certified.
 */
const certCache = new WeakMap<Shape, WeakMap<Shape, Map<number, boolean>>>();

export function certifyFar(a: Shape, b: Shape, t: number): boolean {
  let byB = certCache.get(a);
  if (!byB) certCache.set(a, (byB = new WeakMap()));
  let m = byB.get(b);
  if (!m) byB.set(b, (m = new Map()));
  let r = m.get(t);
  if (r === undefined) {
    r = certifyRaw(a, b, t);
    m.set(t, r);
  }
  return r;
}

function certifyRaw(a: Shape, b: Shape, t: number): boolean {
  if (lowerBound(a, b) >= t) return true;
  const L = (rmax(b) * Math.PI) / 180; // units per degree
  const G = 6;
  const need = t + (L * G) / 2 + COARSE_STEP / 2;
  const needF = t + L / 2 + DENSE_STEP / 2;
  for (const flip of [false, true]) {
    const o = flip ? mirrorOf(b) : b;
    for (let g = 0; g < 360; g += G) {
      const h = hausdorff(a.coarse, rotated(o.coarse, ((g + G / 2) * Math.PI) / 180), need);
      if (h >= need) continue;
      for (let d = g; d < g + G; d++) {
        const hf = hausdorff(a.dense, rotated(o.dense, ((d + 0.5) * Math.PI) / 180), needF);
        if (hf < needF) return false;
      }
    }
  }
  return true;
}

/** Exhaustive check: every whole degree, both mirror states (tests only). */
export function bruteDist(a: Shape, b: Shape): number {
  let best = Infinity;
  for (const flip of [false, true]) {
    const o = flip ? mirrorOf(b) : b;
    for (let deg = 0; deg < 360; deg++) {
      const d = hausdorff(a.dense, rotated(o.dense, (deg * Math.PI) / 180), best);
      if (d < best) best = d;
    }
  }
  return best;
}

/** Perfect matching of two equal-size lists under `ok(i, j)` (Kuhn). */
export function perfectMatch(n: number, m: number, ok: (i: number, j: number) => boolean): number[] | null {
  if (n !== m) return null;
  const adj: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: m }, (_, j) => j).filter((j) => ok(i, j)));
  const matchR = new Array<number>(m).fill(-1);
  const tryK = (i: number, seen: boolean[]): boolean => {
    for (const j of adj[i]!) {
      if (seen[j]) continue;
      seen[j] = true;
      if (matchR[j] === -1 || tryK(matchR[j]!, seen)) {
        matchR[j] = i;
        return true;
      }
    }
    return false;
  };
  for (let i = 0; i < n; i++) if (!tryK(i, new Array(m).fill(false))) return null;
  const left = new Array<number>(n).fill(-1);
  matchR.forEach((i, j) => (left[i] = j));
  return left;
}

/** True when the shape looks the same turned over (so a flip would not show). */
export function mirrorSymmetric(s: Shape, tol: number): boolean {
  return fit(s, s, tol, [true]).d <= tol;
}

export type { Pt };
