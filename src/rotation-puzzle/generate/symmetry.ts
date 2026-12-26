import type { Figure, InternalElement, OuterShape, Pt, Polygon } from '../types';
import {
  centroid,
  outerEdgePoly,
  reflectPolygon,
  rotatePoint,
  rotatePolygon,
  samplePolygon,
} from './geometry';

/**
 * Directional Hausdorff: max over a in A of min over b in B of dist(a, b).
 * Symmetric form returns max of the two directional values.
 */
export function hausdorff(a: Pt[], b: Pt[]): number {
  if (a.length === 0 || b.length === 0) return Infinity;
  return Math.max(directedHausdorff(a, b), directedHausdorff(b, a));
}

function directedHausdorff(a: Pt[], b: Pt[]): number {
  let worst = 0;
  for (const pa of a) {
    let best = Infinity;
    for (const pb of b) {
      const dx = pa.x - pb.x, dy = pa.y - pb.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < best) best = d2;
    }
    if (best > worst) worst = best;
  }
  return Math.sqrt(worst);
}

export type MirrorDistances = {
  x: number;
  y: number;
  diag: number;
  antidiag: number;
};

/** Returns Hausdorff distance from poly to each of its reflections (around centroid). */
export function mirrorSymmetryDistances(poly: Polygon): MirrorDistances {
  const c = centroid(poly);
  const centered = poly.map((p) => ({ x: p.x - c.x, y: p.y - c.y }));
  return {
    x: hausdorff(centered, reflectPolygon(centered, 'x')),
    y: hausdorff(centered, reflectPolygon(centered, 'y')),
    diag: hausdorff(centered, reflectPolygon(centered, 'diag')),
    antidiag: hausdorff(centered, reflectPolygon(centered, 'antidiag')),
  };
}

export function minMirrorDistance(shape: OuterShape): number {
  const poly = outerEdgePoly(shape, 180);
  const d = mirrorSymmetryDistances(poly);
  return Math.min(d.x, d.y, d.diag, d.antidiag);
}

/** Returns angles (from candidate set) where rotating poly yields a near-identical shape. */
export function rotationalSymmetryAngles(
  poly: Polygon,
  candidates: number[] = [60, 72, 90, 120, 144, 180],
  threshold = 6,
): number[] {
  const c = centroid(poly);
  const centered = poly.map((p) => ({ x: p.x - c.x, y: p.y - c.y }));
  const out: number[] = [];
  for (const ang of candidates) {
    const rotated = rotatePolygon(centered, ang);
    if (hausdorff(centered, rotated) < threshold) out.push(ang);
  }
  return out;
}

export function outerRotationalSymmetries(shape: OuterShape): number[] {
  const poly = outerEdgePoly(shape, 180);
  return rotationalSymmetryAngles(poly);
}

/** Collect a point cloud representing the whole figure (outer boundary + each internal element approximated by its center + a few perimeter points). */
function figurePointCloud(figure: Figure, n = 160): Pt[] {
  const pts: Pt[] = samplePolygon(figure.outer, n);
  for (const el of figure.internals) {
    pts.push(el.center);
    // 8 points around each element (so symmetry tests catch rotation/mirror of element constellation)
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const r = el.size * 0.5;
      const offset = rotatePoint({ x: r * Math.cos(ang), y: r * Math.sin(ang) }, el.rotation);
      pts.push({ x: el.center.x + offset.x, y: el.center.y + offset.y });
    }
  }
  return pts;
}

export function figureMirrorDistance(figure: Figure): number {
  const cloud = figurePointCloud(figure);
  const c = centroid(cloud);
  const centered = cloud.map((p) => ({ x: p.x - c.x, y: p.y - c.y }));
  const dx = hausdorff(centered, reflectPolygon(centered, 'x'));
  const dy = hausdorff(centered, reflectPolygon(centered, 'y'));
  const dd = hausdorff(centered, reflectPolygon(centered, 'diag'));
  const dad = hausdorff(centered, reflectPolygon(centered, 'antidiag'));
  return Math.min(dx, dy, dd, dad);
}

/**
 * Render a figure to a point cloud after applying a transform.
 * Used to compare two candidates for distinctness / accidental-equality.
 */
export function renderFigureCloud(
  figure: Figure,
  transform: { rotate: number; flipX: boolean },
  outerN = 120,
): Pt[] {
  const outerCloud = samplePolygon(figure.outer, outerN);
  const internalCloud: Pt[] = [];
  for (const el of figure.internals) {
    const samples = sampleInternal(el);
    for (const s of samples) internalCloud.push(s);
  }
  const all = [...outerCloud, ...internalCloud];
  // Apply flipX (reflect across y-axis) then rotate CCW.
  const flipped = transform.flipX ? all.map((p) => ({ x: -p.x, y: p.y })) : all;
  return rotatePolygon(flipped, transform.rotate);
}

function sampleInternal(el: InternalElement): Pt[] {
  // 16 boundary samples around the element, rotated by el.rotation, translated by el.center.
  const out: Pt[] = [];
  const n = 16;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const r = el.size * 0.5;
    let p: Pt = { x: r * Math.cos(t), y: r * Math.sin(t) };
    // Add chirality cue for kinds that are visually chiral, so the cloud differs under mirror.
    if (el.kind === 'arrow' || el.kind === 'lShape' || el.kind === 'crescent' || el.kind === 'parallelogram' || el.kind === 'rightTriangle') {
      // Bias one quadrant outward to encode asymmetry. Specific shapes don't have to match the renderer exactly — we only need the cloud to be chiral.
      p = { x: p.x * (Math.cos(t) > 0 ? 1.15 : 0.85), y: p.y };
    }
    const rotated = rotatePoint(p, el.rotation);
    out.push({ x: rotated.x + el.center.x, y: rotated.y + el.center.y });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Rotation-invariant comparison (fast).
//
// The helpers below answer "how different do these two point clouds look,
// whatever angle one of them is turned to?" — the question a rotation test
// asks. They are used to guarantee that a mirror image (or any other wrong
// option) cannot be confused with a pure rotation of the original.
// ---------------------------------------------------------------------------

/**
 * Directed Hausdorff with the Taha–Hanbury early break, aborting as soon as
 * the running maximum reaches `cap` (the caller only needs to know it is
 * ≥ cap). `b` should be in a scrambled order for the early break to pay off.
 */
function directedCapped(a: Pt[], b: Pt[], cap2: number): number {
  let cmax = 0;
  for (let i = 0; i < a.length; i++) {
    const pa = a[i]!;
    let cmin = Infinity;
    for (let j = 0; j < b.length; j++) {
      const pb = b[j]!;
      const dx = pa.x - pb.x;
      const dy = pa.y - pb.y;
      const d = dx * dx + dy * dy;
      if (d < cmax) { cmin = d; break; }
      if (d < cmin) cmin = d;
    }
    if (cmin > cmax) {
      cmax = cmin;
      if (cmax >= cap2) return cmax;
    }
  }
  return cmax;
}

/** Symmetric Hausdorff distance; returns some value ≥ `cap` once it is known to exceed it. */
export function hausdorffCapped(a: Pt[], b: Pt[], cap = Infinity): number {
  if (a.length === 0 || b.length === 0) return Infinity;
  const cap2 = cap === Infinity ? Infinity : cap * cap;
  const d1 = directedCapped(a, b, cap2);
  if (d1 >= cap2) return Math.sqrt(d1);
  const d2 = directedCapped(b, a, cap2);
  return Math.sqrt(Math.max(d1, d2));
}

/** Deterministic scramble (stride permutation) so the early break hits quickly. */
function scramble(pts: Pt[]): Pt[] {
  const n = pts.length;
  if (n < 3) return pts.slice();
  let stride = Math.max(1, Math.floor(n * 0.618));
  while (gcd(stride, n) !== 1) stride++;
  const out: Pt[] = new Array(n);
  for (let i = 0; i < n; i++) out[i] = pts[(i * stride) % n]!;
  return out;
}

function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}

export type RotationMatch = {
  /** Smallest Hausdorff distance found over all tried angles. */
  distance: number;
  /** Rotation (degrees, CCW-positive in `rotatePoint` terms) applied to `b` at the best fit. */
  angle: number;
};

/**
 * min over α of Hausdorff(a, rotate(b, α)), both clouds taken as already
 * centred on their pivot. Sweeps α in `step`° increments and then refines the
 * best angle at 0.5°. With step 2° and figure radius R the sweep can miss the
 * true minimum by at most R·(π/360) per degree of residual — callers keep a
 * margin above that in their thresholds.
 */
export function rotationInvariantDistance(a: Pt[], b: Pt[], step = 2): RotationMatch {
  const A = scramble(a);
  const B = scramble(b);
  let best = Infinity;
  let bestAng = 0;
  const tryAngle = (deg: number) => {
    const d = hausdorffCapped(A, rotatePolygon(B, deg), best);
    if (d < best) { best = d; bestAng = deg; }
  };
  for (let deg = 0; deg < 360; deg += step) tryAngle(deg);
  const c = bestAng;
  for (let deg = c - step; deg <= c + step + 1e-9; deg += 0.5) tryAngle(deg);
  return { distance: best, angle: ((bestAng % 360) + 360) % 360 };
}

/**
 * Rotation-invariant chirality of a centred cloud: how far its mirror image is
 * from the closest rotation of itself. ~0 for any shape with a mirror line
 * (at any orientation); large for clearly handed shapes.
 */
export function rotationInvariantMirrorDistance(centred: Pt[], step = 2): number {
  const mirrored = centred.map((p) => ({ x: -p.x, y: p.y }));
  return rotationInvariantDistance(centred, mirrored, step).distance;
}

/** Centre a cloud on a pivot (default: its own centroid). */
export function centreCloud(pts: Pt[], pivot?: Pt): Pt[] {
  const c = pivot ?? centroid(pts);
  return pts.map((p) => ({ x: p.x - c.x, y: p.y - c.y }));
}

/** Rotation-invariant chirality of an outer shape's outline (centred on its centroid). */
export function outerChirality(shape: OuterShape, n = 160): number {
  return rotationInvariantMirrorDistance(centreCloud(outerEdgePoly(shape, n)));
}

/**
 * Part-matched version of `rotationInvariantDistance`: both figures are lists
 * of corresponding parts (e.g. [outline, element 1, element 2, …]) sharing one
 * pivot at the origin. For each angle α the distance is the worst per-part
 * Hausdorff distance between part k of `a` and part k of `b` turned by α — so
 * an element that ends up somewhere else counts as moved even if it lands
 * near other ink. Returns the minimum over α.
 */
export function rotationInvariantPartsDistance(a: Pt[][], b: Pt[][], step = 2): RotationMatch {
  if (a.length !== b.length) return { distance: Infinity, angle: 0 };
  const A = a.map(scramble);
  const B = b.map(scramble);
  let best = Infinity;
  let bestAng = 0;
  const tryAngle = (deg: number) => {
    let worst = 0;
    for (let k = 0; k < A.length; k++) {
      const d = hausdorffCapped(A[k]!, rotatePolygon(B[k]!, deg), best);
      if (d > worst) worst = d;
      if (worst >= best) return;
    }
    if (worst < best) { best = worst; bestAng = deg; }
  };
  for (let deg = 0; deg < 360; deg += step) tryAngle(deg);
  const c = bestAng;
  for (let deg = c - step; deg <= c + step + 1e-9; deg += 0.5) tryAngle(deg);
  return { distance: best, angle: ((bestAng % 360) + 360) % 360 };
}

/** Part-matched rotation-invariant chirality: parts vs their own mirror image (x → −x). */
export function rotationInvariantPartsMirrorDistance(parts: Pt[][], step = 2): number {
  const mirrored = parts.map((p) => p.map((q) => ({ x: -q.x, y: q.y })));
  return rotationInvariantPartsDistance(parts, mirrored, step).distance;
}

/** Directed capped Hausdorff from a to (b rotated by the matrix [c −s; s c]). */
function directedCappedRotB(a: Pt[], b: Pt[], c: number, s: number, cap2: number): number {
  let cmax = 0;
  for (let i = 0; i < a.length; i++) {
    const pa = a[i]!;
    let cmin = Infinity;
    for (let j = 0; j < b.length; j++) {
      const pb = b[j]!;
      const dx = pa.x - (pb.x * c - pb.y * s);
      const dy = pa.y - (pb.x * s + pb.y * c);
      const d = dx * dx + dy * dy;
      if (d < cmax) { cmin = d; break; }
      if (d < cmin) cmin = d;
    }
    if (cmin > cmax) {
      cmax = cmin;
      if (cmax >= cap2) return cmax;
    }
  }
  return cmax;
}

/** Directed capped Hausdorff from (b rotated) to a. */
function directedCappedRotA(b: Pt[], a: Pt[], c: number, s: number, cap2: number): number {
  let cmax = 0;
  for (let i = 0; i < b.length; i++) {
    const pb = b[i]!;
    const x = pb.x * c - pb.y * s;
    const y = pb.x * s + pb.y * c;
    let cmin = Infinity;
    for (let j = 0; j < a.length; j++) {
      const pa = a[j]!;
      const dx = x - pa.x;
      const dy = y - pa.y;
      const d = dx * dx + dy * dy;
      if (d < cmax) { cmin = d; break; }
      if (d < cmin) cmin = d;
    }
    if (cmin > cmax) {
      cmax = cmin;
      if (cmax >= cap2) return cmax;
    }
  }
  return cmax;
}

/** Sampled angles in an interleaved order (every 6th first), so a near-match is found early. */
function interleavedAngles(step: number): number[] {
  const n = Math.round(360 / step);
  const stride = 3;
  const out: number[] = [];
  for (let phase = 0; phase < stride; phase++) {
    for (let i = phase; i < n; i += stride) out.push(i * step);
  }
  return out;
}

/** Sampling margin for a `step`° sweep of a cloud reaching radius R. */
export function sweepMargin(R: number, step = 2): number {
  return (R * (step / 2) * Math.PI) / 180;
}

function partFarAt(a: Pt[], b: Pt[], c: number, s: number, need2: number): boolean {
  return directedCappedRotB(a, b, c, s, need2) >= need2 || directedCappedRotA(b, a, c, s, need2) >= need2;
}

/**
 * Angles (on the `step`° grid) at which part `a` and part `b` turned by the
 * angle are closer than `need`. Used to find where an outline alone is a
 * near-match for its mirror, so only those angles need checking further.
 */
export function partNearAngles(a: Pt[], b: Pt[], need: number, step = 2): number[] {
  const A = scramble(a);
  const B = scramble(b);
  const need2 = need * need;
  const out: number[] = [];
  for (let deg = 0; deg < 360; deg += step) {
    const r = (deg * Math.PI) / 180;
    if (!partFarAt(A, B, Math.cos(r), Math.sin(r), need2)) out.push(deg);
  }
  return out;
}

/** True iff at every listed angle at least one part pair is ≥ `need` apart. */
export function partsFarAtAngles(a: Pt[][], b: Pt[][], need: number, angles: number[]): boolean {
  const order = [...a.keys()].sort((i, j) => a[i]!.length - a[j]!.length);
  const A = a.map(scramble);
  const B = b.map(scramble);
  const need2 = need * need;
  for (const deg of angles) {
    const r = (deg * Math.PI) / 180;
    const c = Math.cos(r);
    const s = Math.sin(r);
    let far = false;
    for (const k of order) {
      if (partFarAt(A[k]!, B[k]!, c, s, need2)) { far = true; break; }
    }
    if (!far) return false;
  }
  return true;
}

/**
 * Decision version of `rotationInvariantPartsDistance`: true iff at every
 * sampled angle the part-matched distance is at least `threshold` plus the
 * sampling margin R·(step/2)·π/180 (R = largest radius in `b`), which bounds
 * how far the true minimum can sit below the sampled one. Exits early in both
 * directions, so it is much cheaper than computing the minimum.
 */
export function partsDistanceAtLeast(a: Pt[][], b: Pt[][], threshold: number, step = 2): boolean {
  if (a.length !== b.length) return true;
  let R = 0;
  for (const part of b) for (const p of part) R = Math.max(R, Math.hypot(p.x, p.y));
  return partsFarAtAngles(a, b, threshold + sweepMargin(R, step), interleavedAngles(step));
}
