import type { Polygon, Pt } from '../types';

/**
 * Shape-comparison helpers shared by polygon-assembly and jigsaw.
 *
 * Everything here is about what a human can SEE: two pieces are "the same" if
 * one can be turned (and, when allowed, flipped) to sit on the other within a
 * small tolerance. Distances are Hausdorff distances between the boundaries, in
 * the same units as the polygons.
 */

export function signedArea(poly: Polygon): number {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!;
    const q = poly[(i + 1) % poly.length]!;
    a += p.x * q.y - q.x * p.y;
  }
  return a / 2;
}

export function area(poly: Polygon): number {
  return Math.abs(signedArea(poly));
}

/** Largest vertex-to-vertex distance. */
export function diameter(poly: Polygon): number {
  let best = 0;
  for (let i = 0; i < poly.length; i++) {
    for (let j = i + 1; j < poly.length; j++) {
      const d = Math.hypot(poly[i]!.x - poly[j]!.x, poly[i]!.y - poly[j]!.y);
      if (d > best) best = d;
    }
  }
  return best;
}

/** Area centroid (independent of how many vertices sit on each edge). */
export function areaCentroid(poly: Polygon): Pt {
  let cx = 0, cy = 0, a = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!, q = poly[(i + 1) % poly.length]!;
    const f = p.x * q.y - q.x * p.y;
    a += f;
    cx += (p.x + q.x) * f;
    cy += (p.y + q.y) * f;
  }
  if (Math.abs(a) < 1e-9) {
    let x = 0, y = 0;
    for (const p of poly) { x += p.x; y += p.y; }
    return { x: x / poly.length, y: y / poly.length };
  }
  return { x: cx / (3 * a), y: cy / (3 * a) };
}

export function centered(poly: Polygon): Polygon {
  const c = areaCentroid(poly);
  return poly.map((p) => ({ x: p.x - c.x, y: p.y - c.y }));
}

export function mirrorX(poly: Polygon): Polygon {
  // Reverse the order so the winding stays the same after reflection.
  return poly.map((p) => ({ x: -p.x, y: p.y })).reverse();
}

export function rotateDeg(poly: Polygon, deg: number): Polygon {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a), s = Math.sin(a);
  return poly.map((p) => ({ x: p.x * c - p.y * s, y: p.x * s + p.y * c }));
}

/** Drop duplicate points and vertices whose turn is under `angleDeg` (collinear). */
export function simplifyPolygon(poly: Polygon, eps = 0.35, angleDeg = 1.5): Polygon {
  let pts = poly.slice();
  let changed = true;
  const cosLimit = Math.cos((angleDeg * Math.PI) / 180);
  while (changed && pts.length > 3) {
    changed = false;
    for (let i = 0; i < pts.length && pts.length > 3; i++) {
      const prev = pts[(i - 1 + pts.length) % pts.length]!;
      const cur = pts[i]!;
      const next = pts[(i + 1) % pts.length]!;
      const ax = cur.x - prev.x, ay = cur.y - prev.y;
      const bx = next.x - cur.x, by = next.y - cur.y;
      const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
      if (la < eps) {
        pts.splice(i, 1);
        changed = true;
        i--;
        continue;
      }
      if (lb < eps) continue; // handled when we reach `next`
      const cos = (ax * bx + ay * by) / (la * lb);
      if (cos > cosLimit) {
        pts.splice(i, 1);
        changed = true;
        i--;
      }
    }
  }
  return pts;
}

/** Interior angles in degrees (works for either winding). */
export function interiorAngles(poly: Polygon): number[] {
  const sign = Math.sign(signedArea(poly)) || 1;
  const out: number[] = [];
  for (let i = 0; i < poly.length; i++) {
    const prev = poly[(i - 1 + poly.length) % poly.length]!;
    const cur = poly[i]!;
    const next = poly[(i + 1) % poly.length]!;
    const ax = prev.x - cur.x, ay = prev.y - cur.y;
    const bx = next.x - cur.x, by = next.y - cur.y;
    const cross = ax * by - ay * bx;
    const dot = ax * bx + ay * by;
    let ang = Math.atan2(Math.abs(cross), dot) * (180 / Math.PI);
    // Reflex when the turn goes the "wrong" way for this winding.
    if (cross * sign > 0) ang = 360 - ang;
    out.push(ang);
  }
  return out;
}

export function minInteriorAngle(poly: Polygon): number {
  return Math.min(...interiorAngles(poly));
}

function orient(a: Pt, b: Pt, c: Pt): number {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

/** Proper or touching intersection of segments ab and cd. */
export function segmentsIntersect(a: Pt, b: Pt, c: Pt, d: Pt, eps = 1e-9): boolean {
  const o1 = orient(a, b, c), o2 = orient(a, b, d);
  const o3 = orient(c, d, a), o4 = orient(c, d, b);
  if (((o1 > eps && o2 < -eps) || (o1 < -eps && o2 > eps)) &&
      ((o3 > eps && o4 < -eps) || (o3 < -eps && o4 > eps))) return true;
  const onSeg = (p: Pt, q: Pt, r: Pt) =>
    Math.min(p.x, q.x) - eps <= r.x && r.x <= Math.max(p.x, q.x) + eps &&
    Math.min(p.y, q.y) - eps <= r.y && r.y <= Math.max(p.y, q.y) + eps;
  if (Math.abs(o1) <= eps && onSeg(a, b, c)) return true;
  if (Math.abs(o2) <= eps && onSeg(a, b, d)) return true;
  if (Math.abs(o3) <= eps && onSeg(c, d, a)) return true;
  if (Math.abs(o4) <= eps && onSeg(c, d, b)) return true;
  return false;
}

/** True when no two non-adjacent edges touch. */
export function isSimplePolygon(poly: Polygon): boolean {
  const n = poly.length;
  if (n < 3) return false;
  for (let i = 0; i < n; i++) {
    const a = poly[i]!, b = poly[(i + 1) % n]!;
    for (let j = i + 1; j < n; j++) {
      if (j === i || (j + 1) % n === i || (i + 1) % n === j) continue;
      const c = poly[j]!, d = poly[(j + 1) % n]!;
      if (segmentsIntersect(a, b, c, d)) return false;
    }
  }
  return Math.abs(signedArea(poly)) > 1e-6;
}

export function pointSegDist(p: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  let t = len2 < 1e-12 ? 0 : ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const x = a.x + t * dx - p.x, y = a.y + t * dy - p.y;
  return Math.sqrt(x * x + y * y);
}

export function segSegDist(a: Pt, b: Pt, c: Pt, d: Pt): number {
  if (segmentsIntersect(a, b, c, d)) return 0;
  return Math.min(pointSegDist(a, c, d), pointSegDist(b, c, d), pointSegDist(c, a, b), pointSegDist(d, a, b));
}

export function pointInPoly(p: Pt, poly: Polygon): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const pi = poly[i]!, pj = poly[j]!;
    if (pi.y > p.y !== pj.y > p.y &&
        p.x < ((pj.x - pi.x) * (p.y - pi.y)) / (pj.y - pi.y) + pi.x) inside = !inside;
  }
  return inside;
}

/** True when the two polygons overlap or come closer than `gap`. */
export function polygonsClash(a: Polygon, b: Polygon, gap = 0): boolean {
  if (pointInPoly(a[0]!, b) || pointInPoly(b[0]!, a)) return true;
  for (let i = 0; i < a.length; i++) {
    const p = a[i]!, q = a[(i + 1) % a.length]!;
    for (let j = 0; j < b.length; j++) {
      const r = b[j]!, s = b[(j + 1) % b.length]!;
      if (gap <= 0 ? segmentsIntersect(p, q, r, s) : segSegDist(p, q, r, s) < gap) return true;
    }
  }
  return false;
}

/** Evenly spaced boundary samples (always includes every vertex). */
export function sampleBoundary(poly: Polygon, n = 48): Pt[] {
  let per = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    per += Math.hypot(b.x - a.x, b.y - a.y);
  }
  const step = per / n;
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    out.push(a);
    const k = Math.floor(len / step);
    for (let s = 1; s <= k; s++) {
      const t = s / (k + 1);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  }
  return out;
}

/** Directed Hausdorff of sample points → polygon boundary; aborts early once > `abort`. */
function directed(samples: Pt[], poly: Polygon, dx: number, dy: number, abort: number): number {
  let worst = 0;
  for (const s0 of samples) {
    const s = { x: s0.x + dx, y: s0.y + dy };
    let best = Infinity;
    for (let i = 0; i < poly.length; i++) {
      const d = pointSegDist(s, poly[i]!, poly[(i + 1) % poly.length]!);
      if (d < best) best = d;
      if (best <= worst) break;
    }
    if (best > worst) {
      worst = best;
      if (worst > abort) return worst;
    }
  }
  return worst;
}

/** Symmetric boundary Hausdorff distance between two polygons as placed. */
export function hausdorff(a: Polygon, b: Polygon, abort = Infinity): number {
  const sa = sampleBoundary(a);
  const sb = sampleBoundary(b);
  const d1 = directed(sa, b, 0, 0, abort);
  if (d1 > abort) return d1;
  return Math.max(d1, directed(sb, a, 0, 0, abort));
}

type Prepared = { poly: Polygon; samples: Pt[] };
function prep(poly: Polygon): Prepared {
  const c = centered(poly);
  return { poly: c, samples: sampleBoundary(c) };
}

function hausAt(a: Prepared, b: Prepared, deg: number, dx: number, dy: number, abort: number): number {
  const rb = rotateDeg(b.poly, deg);
  const rbs = rotateDeg(b.samples, deg);
  const d1 = directed(a.samples, rb, -dx, -dy, abort);
  if (d1 > abort) return d1;
  return Math.max(d1, directed(rbs, a.poly, dx, dy, abort));
}

/**
 * Smallest Hausdorff distance between `a` and `b` over all rotations of `b`
 * (and its mirror image when `allowMirror`), after centroid alignment plus a
 * small translation search. 0 ⇔ congruent.
 */
export function shapeDistance(
  a: Polygon,
  b: Polygon,
  opts: { allowMirror?: boolean; cap?: number } = {},
): number {
  const A = prep(a);
  const candidates: Prepared[] = [prep(b)];
  if (opts.allowMirror) candidates.push(prep(mirrorX(b)));
  // With a cap the search stops refining anything worse than it: results ≥ cap mean "at least cap".
  let best = opts.cap ?? Infinity;
  let bestCand = candidates[0]!;
  let bestDeg = 0;
  for (const B of candidates) {
    for (let deg = 0; deg < 360; deg += 3) {
      const d = hausAt(A, B, deg, 0, 0, best);
      if (d < best) { best = d; bestCand = B; bestDeg = deg; }
    }
  }
  // Refine rotation around the coarse optimum.
  let refDeg = bestDeg;
  for (let deg = bestDeg - 3; deg <= bestDeg + 3; deg += 0.5) {
    const d = hausAt(A, bestCand, deg, 0, 0, best);
    if (d < best) { best = d; refDeg = deg; }
  }
  // Small translation search (centroids of slightly different shapes need not coincide).
  let bdx = 0, bdy = 0;
  for (const step of [1.5, 0.5]) {
    const cx = bdx, cy = bdy;
    for (let ix = -2; ix <= 2; ix++) {
      for (let iy = -2; iy <= 2; iy++) {
        if (ix === 0 && iy === 0) continue;
        const dx = cx + ix * step, dy = cy + iy * step;
        const d = hausAt(A, bestCand, refDeg, dx, dy, best);
        if (d < best) { best = d; bdx = dx; bdy = dy; }
      }
    }
  }
  return best;
}

/** How far a shape is from its own mirror image (0 for mirror-symmetric shapes). */
export function mirrorDistance(poly: Polygon): number {
  return shapeDistance(poly, mirrorX(poly));
}

/**
 * Smallest "max piece distance" over every one-to-one matching of two piece
 * sets: 0 means the sets are interchangeable (same answer). Only for small N.
 */
export function multisetDistance(
  a: Polygon[],
  b: Polygon[],
  opts: { allowMirror?: boolean } = {},
): number {
  if (a.length !== b.length) return Infinity;
  const n = a.length;
  const m: number[][] = a.map((pa) => b.map((pb) => {
    const ra = area(pa), rb = area(pb);
    // Shortcut: pieces whose areas differ by more than 2.5× are plainly different;
    // report their size (≥ any threshold we use) instead of running the full search.
    if (Math.max(ra, rb) > 2.5 * Math.min(ra, rb)) return Math.max(diameter(pa), diameter(pb));
    return shapeDistance(pa, pb, opts);
  }));
  let best = Infinity;
  const used = new Array<boolean>(n).fill(false);
  const rec = (i: number, cur: number) => {
    if (cur >= best) return;
    if (i === n) { best = cur; return; }
    for (let j = 0; j < n; j++) {
      if (used[j]) continue;
      used[j] = true;
      rec(i + 1, Math.max(cur, m[i]![j]!));
      used[j] = false;
    }
  };
  rec(0, 0);
  return best;
}

export function perimeter(poly: Polygon): number {
  let per = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    per += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return per;
}

/**
 * True when the two piece sets can be matched one-to-one with every pair closer
 * than `tol` (i.e. the sets are interchangeable to the eye). Uses an area bound
 * to skip pairs that can't be that close, and caps each search at `tol`.
 */
export function multisetWithin(
  a: Polygon[],
  b: Polygon[],
  tol: number,
  opts: { allowMirror?: boolean } = {},
): boolean {
  if (a.length !== b.length) return false;
  const n = a.length;
  const close: boolean[][] = a.map((pa) => {
    const aa = area(pa), pp = perimeter(pa);
    return b.map((pb) => {
      const ab = area(pb), pq = perimeter(pb);
      // Hausdorff h ⇒ |ΔA| ≤ max(per)·h + π·h². Skip pairs that fail the bound.
      if (Math.abs(aa - ab) > Math.max(pp, pq) * tol + Math.PI * tol * tol) return false;
      return shapeDistance(pa, pb, { allowMirror: opts.allowMirror, cap: tol }) < tol;
    });
  });
  const used = new Array<boolean>(n).fill(false);
  const rec = (i: number): boolean => {
    if (i === n) return true;
    for (let j = 0; j < n; j++) {
      if (used[j] || !close[i]![j]) continue;
      used[j] = true;
      if (rec(i + 1)) return true;
      used[j] = false;
    }
    return false;
  };
  return rec(0);
}
