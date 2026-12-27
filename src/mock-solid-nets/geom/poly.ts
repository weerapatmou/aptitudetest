// Polygon helpers in 3D (planar faces) and 2D. Faces may be non-convex
// (the caps of the L / V-notch / step prisms), so normals use Newell's
// method and containment uses an even-odd test, never "first three verts".

import { add, cross, dot, norm, scale, sub, type V3 } from '@/net-folding/geom/vec';

export type P2 = [number, number];

/** Unit normal of a planar polygon (Newell), CCW seen from the side it points to. */
export function newell(vs: V3[]): V3 {
  let x = 0;
  let y = 0;
  let z = 0;
  for (let i = 0; i < vs.length; i++) {
    const a = vs[i]!;
    const b = vs[(i + 1) % vs.length]!;
    x += (a[1] - b[1]) * (a[2] + b[2]);
    y += (a[2] - b[2]) * (a[0] + b[0]);
    z += (a[0] - b[0]) * (a[1] + b[1]);
  }
  return norm([x, y, z]);
}

/** Area-weighted centroid of a planar polygon (works for non-convex ones). */
export function polyCentroid(vs: V3[]): V3 {
  const n = newell(vs);
  const o = vs[0]!;
  let area = 0;
  let c: V3 = [0, 0, 0];
  for (let i = 1; i + 1 < vs.length; i++) {
    const a = sub(vs[i]!, o);
    const b = sub(vs[i + 1]!, o);
    const w = dot(cross(a, b), n) / 2;
    area += w;
    c = add(c, scale(add(o, scale(add(vs[i]!, vs[i + 1]!), 1)), w / 3));
  }
  // c accumulated (o + vi + vi+1) * w / 3 with o counted once per triangle.
  return Math.abs(area) < 1e-12 ? vertexMean(vs) : scale(c, 1 / area);
}

export function vertexMean(vs: V3[]): V3 {
  return scale(vs.reduce((s, p) => add(s, p), [0, 0, 0] as V3), 1 / vs.length);
}

/** Area of a planar polygon. */
export function polyArea(vs: V3[]): number {
  const n = newell(vs);
  let s: V3 = [0, 0, 0];
  for (let i = 0; i < vs.length; i++) s = add(s, cross(vs[i]!, vs[(i + 1) % vs.length]!));
  return Math.abs(dot(s, n)) / 2;
}

/** An orthonormal in-plane frame (u, v) for a face with normal n: u along the first edge. */
export function planeFrame(vs: V3[]): { o: V3; u: V3; v: V3; n: V3 } {
  const n = newell(vs);
  const e = sub(vs[1]!, vs[0]!);
  const u = norm(sub(e, scale(n, dot(e, n))));
  return { o: vs[0]!, u, v: cross(n, u), n };
}

export const to2 = (f: { o: V3; u: V3; v: V3 }, p: V3): P2 => {
  const d = sub(p, f.o);
  return [dot(d, f.u), dot(d, f.v)];
};
export const from2 = (f: { o: V3; u: V3; v: V3 }, p: P2): V3 => add(f.o, add(scale(f.u, p[0]), scale(f.v, p[1])));

// ── 2D ──────────────────────────────────────────────────────────────────────

export const area2 = (ps: P2[]): number => {
  let s = 0;
  for (let i = 0; i < ps.length; i++) {
    const a = ps[i]!;
    const b = ps[(i + 1) % ps.length]!;
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
};

/** Even-odd point-in-polygon. Points on the boundary may go either way. */
export function inPoly(p: P2, ps: P2[]): boolean {
  let inside = false;
  for (let i = 0, j = ps.length - 1; i < ps.length; j = i++) {
    const a = ps[i]!;
    const b = ps[j]!;
    if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}

/** Distance from p to segment ab. */
export function segDist(p: P2, a: P2, b: P2): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  const t = l2 < 1e-18 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

/** Distance from p to a polygon's boundary. */
export function boundaryDist(p: P2, ps: P2[]): number {
  let d = Infinity;
  for (let i = 0; i < ps.length; i++) d = Math.min(d, segDist(p, ps[i]!, ps[(i + 1) % ps.length]!));
  return d;
}

/** Strictly inside, at least `margin` from the boundary. */
export const deepInside = (p: P2, ps: P2[], margin: number) => inPoly(p, ps) && boundaryDist(p, ps) > margin;

/** Proper crossing of two segments (interiors cross at one point; touching or collinear does not count). */
export function properCross(a: P2, b: P2, c: P2, d: P2, eps = 1e-9): boolean {
  const o = (p: P2, q: P2, r: P2) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const d1 = o(c, d, a);
  const d2 = o(c, d, b);
  const d3 = o(a, b, c);
  const d4 = o(a, b, d);
  return ((d1 > eps && d2 < -eps) || (d1 < -eps && d2 > eps)) && ((d3 > eps && d4 < -eps) || (d3 < -eps && d4 > eps));
}

/** Length over which two segments lie on one line and overlap (0 if they are not collinear). */
export function collinearOverlap(a: P2, b: P2, c: P2, d: P2, eps = 1e-6): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  if (l < eps) return 0;
  const off = (p: P2) => Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / l;
  if (off(c) > eps || off(d) > eps) return 0;
  const t = (p: P2) => ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l;
  const [s0, s1] = [t(c), t(d)].sort((x, y) => x - y) as [number, number];
  return Math.max(0, Math.min(l, s1) - Math.max(0, s0));
}

/** Interior probe points of a polygon: just inside each edge midpoint and each convex corner. */
export function probes(ps: P2[], d = 1e-3): P2[] {
  const ccw = area2(ps) > 0 ? 1 : -1;
  const out: P2[] = [];
  for (let i = 0; i < ps.length; i++) {
    const a = ps[i]!;
    const b = ps[(i + 1) % ps.length]!;
    const ex = b[0] - a[0];
    const ey = b[1] - a[1];
    const l = Math.hypot(ex, ey) || 1;
    // Left of the edge is inside for a CCW polygon.
    const nx = (-ey / l) * ccw;
    const ny = (ex / l) * ccw;
    for (const t of [0.25, 0.5, 0.75]) out.push([a[0] + ex * t + nx * d, a[1] + ey * t + ny * d]);
  }
  return out.filter((p) => inPoly(p, ps));
}

/** Do two simple polygons' interiors overlap? */
export function polysOverlap(A: P2[], B: P2[]): boolean {
  for (let i = 0; i < A.length; i++)
    for (let j = 0; j < B.length; j++)
      if (properCross(A[i]!, A[(i + 1) % A.length]!, B[j]!, B[(j + 1) % B.length]!)) return true;
  return probes(A).some((p) => inPoly(p, B)) || probes(B).some((p) => inPoly(p, A));
}

/** Sutherland–Hodgman: clip any simple polygon by a CONVEX clipper (both CCW). */
export function clipConvex(subject: P2[], clipper: P2[]): P2[] {
  let out = subject.slice();
  for (let i = 0; i < clipper.length && out.length; i++) {
    const a = clipper[i]!;
    const b = clipper[(i + 1) % clipper.length]!;
    const side = (p: P2) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    const inp = out;
    out = [];
    for (let k = 0; k < inp.length; k++) {
      const p = inp[k]!;
      const q = inp[(k + 1) % inp.length]!;
      const sp = side(p);
      const sq = side(q);
      if (sp >= 0) out.push(p);
      if ((sp >= 0) !== (sq >= 0)) {
        const t = sp / (sp - sq);
        out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
      }
    }
  }
  // Drop repeated points.
  return out.filter((p, i) => {
    const q = out[(i + 1) % out.length]!;
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-9;
  });
}

/** Minimum width of a polygon's convex hull (min over edge directions of the extent across them). */
export function minWidth2(ps: P2[]): number {
  let best = Infinity;
  for (let i = 0; i < ps.length; i++) {
    const a = ps[i]!;
    const b = ps[(i + 1) % ps.length]!;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1e-9) continue;
    const nx = -(b[1] - a[1]) / l;
    const ny = (b[0] - a[0]) / l;
    const ds = ps.map((p) => (p[0] - a[0]) * nx + (p[1] - a[1]) * ny);
    best = Math.min(best, Math.max(...ds) - Math.min(...ds));
  }
  return best;
}

/** Interior angle at vertex i of a CCW polygon is < 180° (convex corner). */
export function convexCorner(ps: P2[], i: number): boolean {
  const n = ps.length;
  const a = ps[(i + n - 1) % n]!;
  const b = ps[i]!;
  const c = ps[(i + 1) % n]!;
  const z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
  return z > 1e-9;
}

export const isConvex2 = (ps: P2[]) => ps.every((_, i) => convexCorner(ps, i));

/** Grid sample points strictly inside a 2D polygon (≥ margin from the edge). */
export function interiorSamples(ps: P2[], step: number, margin: number): P2[] {
  const xs = ps.map((p) => p[0]);
  const ys = ps.map((p) => p[1]);
  const out: P2[] = [];
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  const x1 = Math.max(...xs);
  const y1 = Math.max(...ys);
  for (let y = y0 + step / 2; y < y1; y += step)
    for (let x = x0 + step / 2; x < x1; x += step) {
      const p: P2 = [x, y];
      if (deepInside(p, ps, margin)) out.push(p);
    }
  return out;
}
