// Plane geometry on sampled polygons. A region is a simple polygon whose arcs
// are sampled finely (≤ 6° per step), so every test here is a polygon test.
// All polygons are kept counter-clockwise in maths orientation (positive
// shoelace area); on screen (y down) that reads clockwise, which is harmless.

export type Pt = { x: number; y: number };
export type Poly = Pt[];

export const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
export const add = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y });
export const mul = (a: Pt, k: number): Pt => ({ x: a.x * k, y: a.y * k });
export const dot = (a: Pt, b: Pt) => a.x * b.x + a.y * b.y;
export const cross = (a: Pt, b: Pt) => a.x * b.y - a.y * b.x;
export const len = (a: Pt) => Math.hypot(a.x, a.y);
export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
export const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

export function signedArea(p: Poly): number {
  let s = 0;
  for (let i = 0, n = p.length; i < n; i++) {
    const a = p[i]!, b = p[(i + 1) % n]!;
    s += a.x * b.y - b.x * a.y;
  }
  return s / 2;
}
export const area = (p: Poly) => Math.abs(signedArea(p));

/** Counter-clockwise copy (positive signed area). */
export function ccw(p: Poly): Poly {
  return signedArea(p) < 0 ? p.slice().reverse() : p.slice();
}

export function centroid(p: Poly): Pt {
  let cx = 0, cy = 0, s = 0;
  for (let i = 0, n = p.length; i < n; i++) {
    const a = p[i]!, b = p[(i + 1) % n]!;
    const c = a.x * b.y - b.x * a.y;
    s += c;
    cx += (a.x + b.x) * c;
    cy += (a.y + b.y) * c;
  }
  if (Math.abs(s) < 1e-12) return { x: p[0]!.x, y: p[0]!.y };
  return { x: cx / (3 * s), y: cy / (3 * s) };
}

export function perimeter(p: Poly): number {
  let s = 0;
  for (let i = 0, n = p.length; i < n; i++) s += dist(p[i]!, p[(i + 1) % n]!);
  return s;
}

export function bounds(p: Poly) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const q of p) {
    if (q.x < minX) minX = q.x;
    if (q.y < minY) minY = q.y;
    if (q.x > maxX) maxX = q.x;
    if (q.y > maxY) maxY = q.y;
  }
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}

export function diameter(p: Poly): number {
  let d = 0;
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) d = Math.max(d, dist(p[i]!, p[j]!));
  return d;
}

export function pointInPoly(pt: Pt, p: Poly): boolean {
  let inside = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[i]!, b = p[j]!;
    if (a.y > pt.y !== b.y > pt.y && pt.x < ((b.x - a.x) * (pt.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

export function pointSegDist(p: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x, dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  let t = l2 < 1e-12 ? 0 : ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/** Distance from a point to a closed polygon's boundary. */
export function pointPolyDist(pt: Pt, p: Poly): number {
  let d = Infinity;
  for (let i = 0, n = p.length; i < n; i++) d = Math.min(d, pointSegDist(pt, p[i]!, p[(i + 1) % n]!));
  return d;
}

/** Proper or touching intersection of segments ab and cd. */
export function segsIntersect(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
  const d1 = cross(sub(b, a), sub(c, a));
  const d2 = cross(sub(b, a), sub(d, a));
  const d3 = cross(sub(d, c), sub(a, c));
  const d4 = cross(sub(d, c), sub(b, c));
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
  const eps = 1e-9;
  const on = (p: Pt, q: Pt, r: Pt) =>
    Math.min(p.x, q.x) - eps <= r.x && r.x <= Math.max(p.x, q.x) + eps && Math.min(p.y, q.y) - eps <= r.y && r.y <= Math.max(p.y, q.y) + eps;
  if (Math.abs(d1) < eps && on(a, b, c)) return true;
  if (Math.abs(d2) < eps && on(a, b, d)) return true;
  if (Math.abs(d3) < eps && on(c, d, a)) return true;
  if (Math.abs(d4) < eps && on(c, d, b)) return true;
  return false;
}

/** Minimum distance between two segments. */
export function segSegDist(a: Pt, b: Pt, c: Pt, d: Pt): number {
  if (segsIntersect(a, b, c, d)) return 0;
  return Math.min(pointSegDist(a, c, d), pointSegDist(b, c, d), pointSegDist(c, a, b), pointSegDist(d, a, b));
}

/** True if the polygon's boundary crosses itself (non-adjacent edges meet). */
export function selfIntersects(p: Poly): boolean {
  const n = p.length;
  for (let i = 0; i < n; i++) {
    const a = p[i]!, b = p[(i + 1) % n]!;
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      if (segsIntersect(a, b, p[j]!, p[(j + 1) % n]!)) return true;
    }
  }
  return false;
}

/**
 * Smallest gap between two polygons (0 if they touch, overlap or nest),
 * capped at `upTo`: segment pairs whose boxes are already farther apart than
 * the best gap so far are skipped.
 */
export function polyGap(p: Poly, q: Poly, upTo = Infinity): number {
  if (pointInPoly(p[0]!, q) || pointInPoly(q[0]!, p)) return 0;
  let d = upTo;
  const qn = q.length;
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!, b = p[(i + 1) % p.length]!;
    const ax0 = Math.min(a.x, b.x), ax1 = Math.max(a.x, b.x), ay0 = Math.min(a.y, b.y), ay1 = Math.max(a.y, b.y);
    for (let j = 0; j < qn; j++) {
      const c = q[j]!, e = q[(j + 1) % qn]!;
      const gx = Math.max(Math.min(c.x, e.x) - ax1, ax0 - Math.max(c.x, e.x));
      const gy = Math.max(Math.min(c.y, e.y) - ay1, ay0 - Math.max(c.y, e.y));
      if (gx >= d || gy >= d) continue;
      d = Math.min(d, segSegDist(a, b, c, e));
      if (d === 0) return 0;
    }
  }
  return d;
}

/** Drop consecutive duplicates and collinear midpoints of straight runs. */
export function clean(p: Poly, eps = 1e-6): Poly {
  const out: Poly = [];
  for (const q of p) {
    const last = out[out.length - 1];
    if (!last || dist(last, q) > eps) out.push(q);
  }
  while (out.length > 1 && dist(out[0]!, out[out.length - 1]!) <= eps) out.pop();
  // remove exactly collinear interior points (keeps sampled arcs, which turn)
  let changed = true;
  while (changed && out.length > 3) {
    changed = false;
    for (let i = 0; i < out.length; i++) {
      const a = out[(i - 1 + out.length) % out.length]!, b = out[i]!, c = out[(i + 1) % out.length]!;
      const u = sub(b, a), v = sub(c, b);
      if (Math.abs(cross(u, v)) < 1e-7 * len(u) * len(v) && dot(u, v) > 0) {
        out.splice(i, 1);
        changed = true;
        break;
      }
    }
  }
  return out;
}

/** Exterior turn at vertex i (radians, signed; positive = left turn for CCW). */
export function turnAt(p: Poly, i: number): number {
  const n = p.length;
  const a = p[(i - 1 + n) % n]!, b = p[i]!, c = p[(i + 1) % n]!;
  const u = sub(b, a), v = sub(c, b);
  return Math.atan2(cross(u, v), dot(u, v));
}

/** Vertices whose turn exceeds `minDeg` (true corners, not arc samples). */
export function corners(p: Poly, minDeg = 14): number[] {
  const out: number[] = [];
  for (let i = 0; i < p.length; i++) if (Math.abs(turnAt(p, i)) > (minDeg * Math.PI) / 180) out.push(i);
  return out;
}

/** Interior angle (degrees) at each true corner. */
export function cornerAngles(p: Poly, minDeg = 14): number[] {
  return corners(p, minDeg).map((i) => 180 - (turnAt(p, i) * 180) / Math.PI);
}

/** Resample a closed polygon at a fixed arc-length step (keeps true corners). */
export function resample(p: Poly, step: number): Poly {
  const out: Poly = [];
  const n = p.length;
  for (let i = 0; i < n; i++) {
    const a = p[i]!, b = p[(i + 1) % n]!;
    const l = dist(a, b);
    const k = Math.max(1, Math.ceil(l / step));
    for (let j = 0; j < k; j++) out.push(lerp(a, b, j / k));
  }
  return out;
}

/** n points at equal arc-length spacing, starting at vertex 0. */
export function uniform(p: Poly, n: number): Poly {
  const per = perimeter(p);
  const step = per / n;
  const out: Poly = [];
  let i = 0;
  let a = p[0]!, b = p[1 % p.length]!;
  let segLen = dist(a, b);
  let into = 0; // distance already walked along segment i
  for (let k = 0; k < n; k++) {
    const target = k * step;
    // walk to the segment containing `target`
    while (into + segLen < target - 1e-9 && i < p.length) {
      into += segLen;
      i++;
      a = p[i % p.length]!;
      b = p[(i + 1) % p.length]!;
      segLen = dist(a, b);
    }
    out.push(segLen < 1e-12 ? a : lerp(a, b, Math.min(1, (target - into) / segLen)));
  }
  return out;
}

export function rotatePt(p: Pt, rad: number): Pt {
  const c = Math.cos(rad), s = Math.sin(rad);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
}

/**
 * Pose a canonical shape (centred on its centroid): mirror x first if `flip`,
 * then rotate by `deg`, then move to `at`. Same order as the SVG transform
 * `translate(at) rotate(deg) scale(flip ? -1 : 1, 1)`. Mirroring reverses
 * the winding, so the result is re-oriented CCW.
 */
export function pose(p: Poly, at: Pt, deg: number, flip: boolean): Poly {
  const rad = (deg * Math.PI) / 180;
  const out = p.map((q) => add(rotatePt({ x: flip ? -q.x : q.x, y: q.y }, rad), at));
  return flip ? out.reverse() : out;
}

export function translate(p: Poly, d: Pt): Poly {
  return p.map((q) => add(q, d));
}

/** SVG path for a closed polygon. */
export function pathD(p: Poly, digits = 2): string {
  if (p.length === 0) return '';
  return p.map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(digits)} ${q.y.toFixed(digits)}`).join('') + 'Z';
}

/** SVG path for an open polyline. */
export function lineD(p: Poly, digits = 2): string {
  return p.map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(digits)} ${q.y.toFixed(digits)}`).join('');
}

/** Hausdorff distance between two open polylines (vertex-to-polyline, both ways). */
export function polylineHausdorff(a: Poly, b: Poly): number {
  const dir = (p: Poly, q: Poly) => {
    let m = 0;
    for (const pt of p) {
      let d = Infinity;
      for (let i = 0; i + 1 < q.length; i++) d = Math.min(d, pointSegDist(pt, q[i]!, q[i + 1]!));
      if (q.length === 1) d = dist(pt, q[0]!);
      m = Math.max(m, d);
    }
    return m;
  };
  return Math.max(dir(a, b), dir(b, a));
}

/** Douglas–Peucker on an open chain (endpoints kept). */
function dpChain(pts: Poly, tol: number): Poly {
  if (pts.length <= 2) return pts.slice();
  const a = pts[0]!, b = pts[pts.length - 1]!;
  let far = -1, fd = -1;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = pointSegDist(pts[i]!, a, b);
    if (d > fd) {
      fd = d;
      far = i;
    }
  }
  if (fd <= tol) return [a, b];
  const left = dpChain(pts.slice(0, far + 1), tol);
  const right = dpChain(pts.slice(far), tol);
  return left.slice(0, -1).concat(right);
}

/** Simplified closed polygon whose boundary stays within `tol` of the original. */
export function simplify(p: Poly, tol: number): Poly {
  if (p.length <= 4) return p.slice();
  let far = 0, fd = -1;
  for (let i = 1; i < p.length; i++) {
    const d = dist(p[0]!, p[i]!);
    if (d > fd) {
      fd = d;
      far = i;
    }
  }
  const c1 = dpChain(p.slice(0, far + 1), tol);
  const c2 = dpChain(p.slice(far).concat([p[0]!]), tol);
  return c1.slice(0, -1).concat(c2.slice(0, -1));
}

/** Resample an open polyline at a fixed step (both ends kept). */
export function resampleOpen(p: Poly, step: number): Poly {
  const out: Poly = [];
  for (let i = 0; i + 1 < p.length; i++) {
    const a = p[i]!, b = p[i + 1]!;
    const k = Math.max(1, Math.ceil(dist(a, b) / step));
    for (let j = 0; j < k; j++) out.push(lerp(a, b, j / k));
  }
  out.push(p[p.length - 1]!);
  return out;
}
