import type { Pt, Segment } from '../types';
import {
  bbox,
  collinear,
  crossV,
  dist,
  dot,
  segA,
  segB,
  segIntersection,
  segLen,
  sinBetween,
  segDir,
  sub,
  translate,
} from './geometry';

// ── Tolerances (figure units; 1 unit ≈ 1 px on desktop) ─────────────────────

/** Answer check: the hidden outline must be drawn exactly. */
export const EXACT = { tol: 1, angDeg: 1, minCov: 0.995 } as const;
/**
 * "A human might think it fits": edges within 5 units / 4° of a drawn line,
 * each at least 40 % covered. A non-answer legend shape must never reach this
 * anywhere in the figure — so every wrong shape is missing a clear chunk of at
 * least one edge (≥ 60 % of it), and no near-miss within ~5 px passes.
 */
export const NEAR = { tol: 5, angDeg: 4, minCov: 0.4 } as const;
/** Review display: an edge counts as "present" when ≥ 90 % drawn within 2 units. */
export const SHOWN = { tol: 2, angDeg: 2, minCov: 0.9 } as const;

/** Arrangement hygiene: no slivers, no double lines, no glancing crossings. */
export const QUALITY = {
  /** Distinct line-meeting points at least this far apart. */
  minVertexGap: 4.5,
  /** Points closer than this are the same point (exact concurrency is fine). */
  samePoint: 0.75,
  /** Lines that cross meet at ≥ this angle. */
  minCrossDeg: 12,
  /** Non-collinear parallel lines at least this far apart. */
  minParallelGap: 7,
  /** Every cell of the drawing at least this big (units²)… */
  minCellArea: 12,
  /** …and at least this thick (2·area / perimeter, ≈ inradius). */
  minCellWidth: 1.2,
} as const;

type Tol = { tol: number; angDeg: number; minCov?: number };

// ── Edge coverage ────────────────────────────────────────────────────────────

/**
 * Fraction of edge a→b that lies on drawn segments (within `tol` units of the
 * edge line and within `angDeg` of its direction).
 */
export function edgeCoverage(a: Pt, b: Pt, segs: Segment[], t: Tol): number {
  const ex = b[0] - a[0];
  const ey = b[1] - a[1];
  const L = Math.hypot(ex, ey);
  if (L < 1e-9) return 1;
  const ux = ex / L;
  const uy = ey / L;
  const sinTol = Math.sin((t.angDeg * Math.PI) / 180);
  const intervals: [number, number][] = [];
  for (const s of segs) {
    const sx = s.x2 - s.x1;
    const sy = s.y2 - s.y1;
    const sl = Math.hypot(sx, sy);
    if (sl < 1e-9) continue;
    if (Math.abs(ux * sy - uy * sx) / sl > sinTol) continue;
    // Signed perpendicular distances of the segment ends from the edge line.
    const dA = ux * (s.y1 - a[1]) - uy * (s.x1 - a[0]);
    const dB = ux * (s.y2 - a[1]) - uy * (s.x2 - a[0]);
    let l0 = 0;
    let l1 = 1;
    if (Math.abs(dB - dA) < 1e-12) {
      if (Math.abs(dA) > t.tol) continue;
    } else {
      const ta = (-t.tol - dA) / (dB - dA);
      const tb = (t.tol - dA) / (dB - dA);
      l0 = Math.max(0, Math.min(ta, tb));
      l1 = Math.min(1, Math.max(ta, tb));
      if (l1 <= l0) continue;
    }
    const pA = ux * (s.x1 - a[0]) + uy * (s.y1 - a[1]);
    const pB = ux * (s.x2 - a[0]) + uy * (s.y2 - a[1]);
    const q0 = pA + (pB - pA) * l0;
    const q1 = pA + (pB - pA) * l1;
    const lo = Math.max(0, Math.min(q0, q1));
    const hi = Math.min(L, Math.max(q0, q1));
    if (hi > lo) intervals.push([lo, hi]);
  }
  if (intervals.length === 0) return 0;
  intervals.sort((p, q) => p[0] - q[0]);
  let covered = 0;
  let [cLo, cHi] = intervals[0]!;
  for (let i = 1; i < intervals.length; i++) {
    const [lo, hi] = intervals[i]!;
    if (lo <= cHi + 0.5) cHi = Math.max(cHi, hi);
    else {
      covered += cHi - cLo;
      cLo = lo;
      cHi = hi;
    }
  }
  covered += cHi - cLo;
  return Math.min(1, covered / L);
}

/** Coverage of every edge of a placed outline. */
export function outlineCoverage(pts: Pt[], segs: Segment[], t: Tol): number[] {
  return pts.map((p, i) => edgeCoverage(p, pts[(i + 1) % pts.length]!, segs, t));
}

export function outlineFits(pts: Pt[], segs: Segment[], t: Tol & { minCov: number }): boolean {
  for (let i = 0; i < pts.length; i++) {
    if (edgeCoverage(pts[i]!, pts[(i + 1) % pts.length]!, segs, t) < t.minCov) return false;
  }
  return true;
}

// ── Arrangement points ───────────────────────────────────────────────────────

/** Every segment endpoint and crossing, merged within QUALITY.samePoint. */
export function arrangementPoints(segs: Segment[]): Pt[] {
  const raw: Pt[] = [];
  for (const s of segs) raw.push(segA(s), segB(s));
  for (let i = 0; i < segs.length; i++) {
    for (let j = i + 1; j < segs.length; j++) {
      const p = segIntersection(segs[i]!, segs[j]!, 1e-6);
      if (p) raw.push(p);
    }
  }
  const out: Pt[] = [];
  for (const p of raw) {
    if (!out.some((q) => dist(p, q) < QUALITY.samePoint)) out.push(p);
  }
  return out;
}

// ── Placement search (fixed size and orientation: translation only) ──────────

/**
 * Translations that put `shape` on the drawing with every edge covered at
 * least `t.minCov`. A shape whose edges all lie on drawn lines must have its
 * vertex 0 where two of those (non-parallel) lines meet, so anchoring vertex 0
 * at each arrangement point is a complete search.
 */
export function findPlacements(
  shape: Pt[],
  segs: Segment[],
  t: Tol & { minCov: number },
  anchors: Pt[] = arrangementPoints(segs),
  allVertices = true,
): Pt[] {
  const fig = bbox(anchors);
  const sb = bbox(shape);
  const found: Pt[] = [];
  // With a tolerance, a near-fit's vertex 0 may sit a little off the crossing,
  // so (cheaply, thanks to early exit) every vertex is tried as the anchor.
  const verts = allVertices ? shape : [shape[0]!];
  for (const v of verts) {
    for (const c of anchors) {
      const tr: Pt = [c[0] - v[0], c[1] - v[1]];
      // Quick reject: the shape must sit within the drawing.
      if (
        sb.minX + tr[0] < fig.minX - t.tol ||
        sb.maxX + tr[0] > fig.maxX + t.tol ||
        sb.minY + tr[1] < fig.minY - t.tol ||
        sb.maxY + tr[1] > fig.maxY + t.tol
      ) continue;
      if (found.some((f) => dist(f, tr) < QUALITY.samePoint)) continue;
      if (outlineFits(translate(shape, tr), segs, t)) found.push(tr);
    }
  }
  return found;
}

export type PartialPlacement = {
  points: Pt[];
  /** Per edge: drawn (≥ 90 % within 2 units) or not. */
  present: boolean[];
  presentCount: number;
};

/**
 * The placement of `shape` (same size and angle) that has the most edges
 * drawn — used by the review to show how close a wrong pick comes. Every
 * vertex is tried at every arrangement point.
 */
export function bestPartialPlacement(shape: Pt[], segs: Segment[]): PartialPlacement {
  const anchors = arrangementPoints(segs);
  const fig = bbox(anchors);
  const sb = bbox(shape);
  let best: { tr: Pt; cov: number[]; score: number } | null = null;
  for (const v of shape) {
    for (const c of anchors) {
      const tr: Pt = [c[0] - v[0], c[1] - v[1]];
      if (
        sb.minX + tr[0] < fig.minX - 1 ||
        sb.maxX + tr[0] > fig.maxX + 1 ||
        sb.minY + tr[1] < fig.minY - 1 ||
        sb.maxY + tr[1] > fig.maxY + 1
      ) continue;
      const cov = outlineCoverage(translate(shape, tr), segs, SHOWN);
      const count = cov.filter((x) => x >= SHOWN.minCov).length;
      const score = count + cov.reduce((s, x) => s + x, 0) * 0.01;
      if (!best || score > best.score) best = { tr, cov, score };
    }
  }
  if (!best) {
    return { points: shape, present: shape.map(() => false), presentCount: 0 };
  }
  const present = best.cov.map((x) => x >= SHOWN.minCov);
  return {
    points: translate(shape, best.tr),
    present,
    presentCount: present.filter(Boolean).length,
  };
}

// ── Arrangement hygiene ──────────────────────────────────────────────────────

export type QualityIssue = 'vertex-gap' | 'cross-angle' | 'parallel-gap' | null;

const SIN_CROSS = Math.sin((QUALITY.minCrossDeg * Math.PI) / 180);
const SIN_PARALLEL = Math.sin((3 * Math.PI) / 180);

/** Problem between a new segment and one already drawn, if any. */
export function pairIssue(s: Segment, t: Segment): QualityIssue {
  if (collinear(s, t)) return null;
  const sn = sinBetween(segDir(s), segDir(t));
  if (sn < SIN_PARALLEL) {
    // Near-parallel: forbid a visible double line where their spans overlap.
    const d = segDir(s);
    const a = segA(s);
    const tA = dot(d, sub(segA(t), a));
    const tB = dot(d, sub(segB(t), a));
    const overlap = Math.min(segLen(s), Math.max(tA, tB)) - Math.max(0, Math.min(tA, tB));
    if (overlap <= 0) return null;
    const gap = Math.min(
      Math.abs(crossV(d, sub(segA(t), a))),
      Math.abs(crossV(d, sub(segB(t), a))),
    );
    return gap < QUALITY.minParallelGap ? 'parallel-gap' : null;
  }
  if (sn < SIN_CROSS) {
    if (segIntersection(s, t, 1e-6)) return 'cross-angle';
    // Shallow, non-crossing pair: a long thin wedge unless well apart.
    const gap = Math.min(
      pointSegDist(segA(t), s),
      pointSegDist(segB(t), s),
      pointSegDist(segA(s), t),
      pointSegDist(segB(s), t),
    );
    if (gap < QUALITY.minParallelGap + 2) return 'parallel-gap';
  }
  return null;
}

function pointSegDist(p: Pt, s: Segment): number {
  const a = segA(s);
  const v = sub(segB(s), a);
  const l2 = dot(v, v) || 1;
  const t = Math.max(0, Math.min(1, dot(sub(p, a), v) / l2));
  return dist(p, [a[0] + v[0] * t, a[1] + v[1] * t]);
}

/** Check a whole drawing for slivers (close vertices), glancing crossings and double lines. */
export function arrangementIssue(segs: Segment[]): QualityIssue {
  for (let i = 0; i < segs.length; i++) {
    for (let j = i + 1; j < segs.length; j++) {
      const issue = pairIssue(segs[i]!, segs[j]!);
      if (issue) return issue;
    }
  }
  return minVertexGap(arrangementPoints(segs)) < QUALITY.minVertexGap ? 'vertex-gap' : null;
}

// ── Faces of the drawing ─────────────────────────────────────────────────────

/**
 * Bounded faces (cells) of the planar drawing: every segment is split where
 * it meets another, and the resulting graph is walked face by face. Used to
 * prove there are no sliver cells.
 */
export function arrangementFaces(segs: Segment[]): Pt[][] {
  const verts: Pt[] = [];
  const vid = (p: Pt): number => {
    for (let i = 0; i < verts.length; i++) if (dist(verts[i]!, p) < QUALITY.samePoint) return i;
    verts.push(p);
    return verts.length - 1;
  };
  const edgeKeys = new Set<string>();
  const adj = new Map<number, number[]>();
  const link = (a: number, b: number) => {
    if (a === b) return;
    const k = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (edgeKeys.has(k)) return;
    edgeKeys.add(k);
    (adj.get(a) ?? adj.set(a, []).get(a)!).push(b);
    (adj.get(b) ?? adj.set(b, []).get(b)!).push(a);
  };
  for (const s of segs) {
    const a = segA(s);
    const v = sub(segB(s), a);
    const L2 = dot(v, v);
    if (L2 < 1e-12) continue;
    const ts = [0, 1];
    for (const t of segs) {
      if (t === s) continue;
      if (collinear(s, t)) {
        for (const p of [segA(t), segB(t)]) {
          const u = dot(sub(p, a), v) / L2;
          if (u > 0 && u < 1) ts.push(u);
        }
        continue;
      }
      const p = segIntersection(s, t, 1e-6);
      if (p) ts.push(dot(sub(p, a), v) / L2);
    }
    ts.sort((x, y) => x - y);
    const ids = ts.map((u) => vid([a[0] + v[0] * u, a[1] + v[1] * u]));
    for (let i = 1; i < ids.length; i++) link(ids[i - 1]!, ids[i]!);
  }
  // Outgoing half-edges sorted by angle at each vertex.
  const ang = (a: number, b: number) =>
    Math.atan2(verts[b]![1] - verts[a]![1], verts[b]![0] - verts[a]![0]);
  for (const [a, list] of adj) list.sort((x, y) => ang(a, x) - ang(a, y));
  const used = new Set<string>();
  const faces: Pt[][] = [];
  for (const [a0, list] of adj) {
    for (const b0 of list) {
      if (used.has(`${a0}>${b0}`)) continue;
      const cycle: number[] = [];
      let a = a0;
      let b = b0;
      for (let guard = 0; guard < 10000; guard++) {
        used.add(`${a}>${b}`);
        cycle.push(a);
        const out = adj.get(b)!;
        const back = out.indexOf(a);
        // Next edge: the neighbour just before the way back, in angle order.
        const c = out[(back - 1 + out.length) % out.length]!;
        a = b;
        b = c;
        if (a === a0 && b === b0) break;
      }
      const poly = cycle.map((i) => verts[i]!);
      let area = 0;
      for (let i = 0; i < poly.length; i++) area += crossV(poly[i]!, poly[(i + 1) % poly.length]!);
      // With y pointing down this walk keeps bounded faces at positive area.
      if (area > 1e-6) faces.push(poly);
    }
  }
  return faces;
}

/** Smallest cell of the drawing: its area and thickness (2·area / perimeter). */
export function smallestCell(segs: Segment[]): { area: number; width: number } {
  let area = Infinity;
  let width = Infinity;
  for (const f of arrangementFaces(segs)) {
    let a = 0;
    let p = 0;
    for (let i = 0; i < f.length; i++) {
      const q = f[(i + 1) % f.length]!;
      a += crossV(f[i]!, q);
      p += dist(f[i]!, q);
    }
    a = Math.abs(a) / 2;
    area = Math.min(area, a);
    width = Math.min(width, (2 * a) / p);
  }
  return { area, width };
}

export function hasSliver(segs: Segment[]): boolean {
  const c = smallestCell(segs);
  return c.area < QUALITY.minCellArea || c.width < QUALITY.minCellWidth;
}

/** Smallest distance between two distinct arrangement points. */
export function minVertexGap(points: Pt[]): number {
  let m = Infinity;
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const d = dist(points[i]!, points[j]!);
      if (d >= QUALITY.samePoint && d < m) m = d;
    }
  }
  return m;
}
