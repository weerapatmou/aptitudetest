import type { Polygon, Pt } from '../types';
import { rotatePolygon } from '../../rotation-puzzle/generate/geometry';

/**
 * Shape-comparison helpers shared by matching-parts and two-d (both owned by
 * the same module pair). All comparisons are rotation-invariant and measure
 * the boundary (point-to-segment), so polygons with different vertex counts
 * compare fairly.
 */

/** |area| of a polygon (shoelace). */
export function polyArea(poly: Polygon): number {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!;
    const q = poly[(i + 1) % poly.length]!;
    a += p.x * q.y - q.x * p.y;
  }
  return Math.abs(a / 2);
}

/** Area-weighted centroid (invariant to how many vertices an edge is split into). */
export function areaCentroid(poly: Polygon): Pt {
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!;
    const q = poly[(i + 1) % poly.length]!;
    const cross = p.x * q.y - q.x * p.y;
    a += cross;
    cx += (p.x + q.x) * cross;
    cy += (p.y + q.y) * cross;
  }
  if (Math.abs(a) < 1e-9) {
    let x = 0;
    let y = 0;
    for (const p of poly) {
      x += p.x;
      y += p.y;
    }
    return { x: x / poly.length, y: y / poly.length };
  }
  return { x: cx / (3 * a), y: cy / (3 * a) };
}

export function translate(poly: Polygon, dx: number, dy: number): Polygon {
  return poly.map((p) => ({ x: p.x + dx, y: p.y + dy }));
}

/** Move the polygon so its area centroid sits on the origin. */
export function recenterOnArea(poly: Polygon): Polygon {
  const c = areaCentroid(poly);
  return translate(poly, -c.x, -c.y);
}

/** Mirror across the vertical line through the polygon's area centroid (stays in place). */
export function mirrorInPlace(poly: Polygon): Polygon {
  const c = areaCentroid(poly);
  return poly.map((p) => ({ x: 2 * c.x - p.x, y: p.y })).reverse();
}

/** Scale about a fixed point. */
export function scaleAbout(poly: Polygon, s: number, o: Pt = { x: 0, y: 0 }): Polygon {
  return poly.map((p) => ({ x: o.x + (p.x - o.x) * s, y: o.y + (p.y - o.y) * s }));
}

export function perimeter(poly: Polygon): number {
  let t = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    t += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return t;
}

export function bboxDiag(poly: Polygon): number {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of poly) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return Math.hypot(maxX - minX, maxY - minY);
}

/** Evenly spaced points along the boundary (always includes every vertex). */
export function boundarySamples(poly: Polygon, step: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const n = Math.max(1, Math.ceil(len / step));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  }
  return out;
}

function segDist2(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 > 1e-12 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const ex = ax + t * dx - px;
  const ey = ay + t * dy - py;
  return ex * ex + ey * ey;
}

/** max over samples of the distance to the nearest edge of `poly`. */
function directed(samples: Pt[], poly: Polygon, cutoff2 = Infinity): number {
  let worst = 0;
  const n = poly.length;
  for (const s of samples) {
    let best = Infinity;
    for (let i = 0; i < n; i++) {
      const a = poly[i]!;
      const b = poly[(i + 1) % n]!;
      const d = segDist2(s.x, s.y, a.x, a.y, b.x, b.y);
      if (d < best) {
        best = d;
        if (best <= worst) break;
      }
    }
    if (best > worst) {
      worst = best;
      if (worst > cutoff2) return Math.sqrt(worst);
    }
  }
  return Math.sqrt(worst);
}

/** Symmetric boundary Hausdorff distance between two polygons in their current poses. */
export function boundaryHausdorff(a: Polygon, b: Polygon, step = 3): number {
  return Math.max(directed(boundarySamples(a, step), b), directed(boundarySamples(b, step), a));
}

/**
 * Rotation-invariant shape distance: both polygons are centred on their area
 * centroids, `b` is swept through a full turn (5° coarse, then refined to
 * 0.25° around the three best angles) and the smallest symmetric boundary
 * Hausdorff distance is returned. 0 = congruent by rotation.
 *
 * With `allowMirror`, the mirror image of `b` is tried too.
 */
export function shapeDistance(a: Polygon, b: Polygon, opts: { allowMirror?: boolean; step?: number } = {}): number {
  const step = opts.step ?? 4;
  const ca = recenterOnArea(a);
  const variants: Polygon[] = [recenterOnArea(b)];
  if (opts.allowMirror) variants.push(variants[0]!.map((p) => ({ x: -p.x, y: p.y })).reverse());
  const sa = boundarySamples(ca, step);
  let best = Infinity;
  for (const cb of variants) {
    const sb = boundarySamples(cb, step);
    const evalAt = (deg: number, cutoff: number): number => {
      const rb = rotatePolygon(cb, deg);
      const rsb = rotatePolygon(sb, deg);
      const d1 = directed(sa, rb, cutoff * cutoff);
      if (d1 > cutoff) return d1;
      return Math.max(d1, directed(rsb, ca, cutoff * cutoff));
    };
    const coarse: Array<[number, number]> = [];
    for (let deg = 0; deg < 360; deg += 5) coarse.push([deg, evalAt(deg, Infinity)]);
    coarse.sort((x, y) => x[1] - y[1]);
    for (const [deg0] of coarse.slice(0, 3)) {
      let bestDeg = deg0;
      let bestVal = evalAt(deg0, Infinity);
      for (let d = deg0 - 4; d <= deg0 + 4; d += 1) {
        const v = evalAt(d, bestVal);
        if (v < bestVal) {
          bestVal = v;
          bestDeg = d;
        }
      }
      for (let d = bestDeg - 0.75; d <= bestDeg + 0.75; d += 0.25) {
        const v = evalAt(d, bestVal);
        if (v < bestVal) bestVal = v;
      }
      if (bestVal < best) best = bestVal;
    }
  }
  return best;
}

/**
 * Reorder samples with a coprime stride so points from all around the
 * boundary come early — the cutoff in `directed` then fires sooner.
 */
function strided(pts: Pt[]): Pt[] {
  const n = pts.length;
  if (n < 8) return pts;
  let stride = Math.max(2, Math.round(n * 0.382));
  const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
  while (gcd(n, stride) !== 1) stride++;
  const out: Pt[] = new Array(n);
  for (let i = 0, j = 0; i < n; i++, j = (j + stride) % n) out[i] = pts[j]!;
  return out;
}

/**
 * Fast decision "is shapeDistance(a, b) ≥ thr?". Uses an area bound first
 * (if b's area exceeds a's grown by thr, they can't be within thr), then a
 * coarse 5° sweep with a Lipschitz margin, refining only where needed.
 */
export function shapeDistanceAtLeast(
  a: Polygon,
  b: Polygon,
  thr: number,
  opts: { allowMirror?: boolean } = {},
): boolean {
  const areaA = polyArea(a);
  const areaB = polyArea(b);
  const big = Math.max(areaA, areaB);
  const small = Math.min(areaA, areaB);
  const per = areaA >= areaB ? perimeter(b) : perimeter(a);
  if (big > small + per * thr + Math.PI * thr * thr) return true;

  const step = 5;
  const ca = recenterOnArea(a);
  let rmax = 0;
  for (const p of ca) rmax = Math.max(rmax, Math.hypot(p.x, p.y));
  const variants: Polygon[] = [recenterOnArea(b)];
  if (opts.allowMirror) variants.push(variants[0]!.map((p) => ({ x: -p.x, y: p.y })).reverse());
  for (const cb of variants) for (const p of cb) rmax = Math.max(rmax, Math.hypot(p.x, p.y));
  const sa = strided(boundarySamples(ca, step));
  for (const cb of variants) {
    const sb = strided(boundarySamples(cb, step));
    const evalAt = (deg: number, cutoff: number): number => {
      const rb = rotatePolygon(cb, deg);
      const d1 = directed(sa, rb, cutoff * cutoff);
      if (d1 > cutoff) return d1;
      return Math.max(d1, directed(rotatePolygon(sb, deg), ca, cutoff * cutoff));
    };
    // Rotating by ≤ h degrees moves any point by ≤ rmax·h·π/180, and the sampled
    // distance never exceeds the true one, so an angle whose value is ≥ thr +
    // that slack clears its whole ±h window. Otherwise split the window.
    const slack = (h: number) => (rmax * h * Math.PI) / 180;
    const clear = (deg: number, h: number): boolean => {
      const v = evalAt(deg, thr + slack(h));
      if (v < thr) return false;
      if (v >= thr + slack(h) || h < 0.1) return true;
      const sub = h / 3;
      return clear(deg - 2 * sub, sub) && clear(deg, sub) && clear(deg + 2 * sub, sub);
    };
    for (let deg = 0; deg < 360; deg += 5) {
      if (!clear(deg, 2.5)) return false;
    }
  }
  return true;
}

/**
 * How far a polygon is from its own mirror image, after the best rotation.
 * ~0 for shapes with any mirror axis; large for clearly chiral shapes.
 */
export function chiralityDistance(poly: Polygon): number {
  const m = poly.map((p) => ({ x: -p.x, y: p.y })).reverse();
  return shapeDistance(poly, m);
}

function segmentsCross(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
  const o = (p: Pt, q: Pt, r: Pt) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const d1 = o(c, d, a);
  const d2 = o(c, d, b);
  const d3 = o(a, b, c);
  const d4 = o(a, b, d);
  if (((d1 > 1e-9 && d2 < -1e-9) || (d1 < -1e-9 && d2 > 1e-9)) && ((d3 > 1e-9 && d4 < -1e-9) || (d3 < -1e-9 && d4 > 1e-9))) {
    return true;
  }
  return false;
}

/** True when no two non-adjacent edges intersect (and no zero-length edges). */
export function isSimplePolygon(poly: Polygon): boolean {
  const n = poly.length;
  if (n < 3) return false;
  for (let i = 0; i < n; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % n]!;
    if (Math.hypot(b.x - a.x, b.y - a.y) < 1e-6) return false;
  }
  for (let i = 0; i < n; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % n]!;
    for (let j = i + 1; j < n; j++) {
      if (j === i || (j + 1) % n === i || (i + 1) % n === j) continue;
      const c = poly[j]!;
      const d = poly[(j + 1) % n]!;
      if (segmentsCross(a, b, c, d)) return false;
    }
  }
  return true;
}

/** Bounding box of a polygon. */
export function bounds(poly: Polygon): { minX: number; minY: number; maxX: number; maxY: number } {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of poly) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY };
}
