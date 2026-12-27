// The fixed drawing camera (a 3/4 view from above, front-right), visibility
// by ray casting, and the painter's order for non-convex solids.

import { add, cross, dot, mulMV, norm, scale, sub, type M3, type V3 } from '@/net-folding/geom/vec';
import { CUBE_ROTATIONS } from '@/net-folding/geom/vec';
import { inPoly, interiorSamples, newell, planeFrame, polyCentroid, polysOverlap, to2, from2, type P2 } from './poly';
import { shapeOf } from './shapes';
import type { ShapeKind } from '../types';

/** From the object toward the eye: right, in front, above. */
export const VIEW_DIR: V3 = norm([0.52, -0.78, 0.86]);
export const SCREEN_RIGHT: V3 = norm(cross([0, 0, 1], VIEW_DIR));
export const SCREEN_UP: V3 = cross(VIEW_DIR, SCREEN_RIGHT);

/** Orthographic projection to SVG coordinates (y down), in solid units. */
export const project = (p: V3): P2 => [dot(p, SCREEN_RIGHT), -dot(p, SCREEN_UP)];
/** Toward the viewer (bigger = nearer). */
export const depth = (p: V3) => dot(p, VIEW_DIR);
/** How squarely a face faces the camera (1 = head-on, ≤ 0 = turned away). */
export const facing = (verts: V3[]) => dot(newell(verts), VIEW_DIR);

/** A face must face the camera at least this much to be drawn as "seen". */
export const MIN_FACING = 0.28;
const FRONT_EPS = 0.02;

/** The 3D point on the plane of `verts` that projects to screen point s. */
function pointAt(verts: V3[], s: P2): { p: V3; t: number } | null {
  const n = newell(verts);
  const den = dot(VIEW_DIR, n);
  if (Math.abs(den) < 1e-9) return null;
  const base = add(scale(SCREEN_RIGHT, s[0]), scale(SCREEN_UP, -s[1]));
  const t = dot(sub(verts[0]!, base), n) / den;
  return { p: add(base, scale(VIEW_DIR, t)), t };
}

/** Is the ray from p toward the eye blocked by any face other than `self`? */
export function blocked(faces: V3[][], self: number, p: V3): boolean {
  for (let j = 0; j < faces.length; j++) {
    if (j === self) continue;
    const g = faces[j]!;
    const fr = planeFrame(g);
    const den = dot(VIEW_DIR, fr.n);
    if (Math.abs(den) < 1e-12) continue;
    const t = dot(sub(g[0]!, p), fr.n) / den;
    if (t <= 1e-6) continue;
    const q = add(p, scale(VIEW_DIR, t));
    if (inPoly(to2(fr, q), g.map((v) => to2(fr, v)))) return true;
  }
  return false;
}

/** Share of face i (sampled inside, away from its edges) that the camera sees. */
export function visibleShare(faces: V3[][], i: number): number {
  const f = faces[i]!;
  if (dot(newell(f), VIEW_DIR) <= FRONT_EPS) return 0;
  const fr = planeFrame(f);
  const ps = f.map((v) => to2(fr, v));
  const xs = ps.map((p) => p[0]);
  const ys = ps.map((p) => p[1]);
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const samples = interiorSamples(ps, span / 9, span * 0.02);
  if (!samples.length) return 0;
  let seen = 0;
  for (const s of samples) if (!blocked(faces, i, from2(fr, s))) seen++;
  return seen / samples.length;
}

export type PoseInfo = {
  pose: M3;
  /** Faces (index into the shape's faces) fully seen; every other face is fully hidden. */
  visible: number[];
};

/**
 * A pose is readable when every face turned toward the camera is either
 * fully seen and facing it clearly, or fully hidden — never half hidden
 * (a half-hidden design could not be read) and never edge-on.
 */
export function readablePose(faces: V3[][]): number[] | null {
  const vis: number[] = [];
  for (let i = 0; i < faces.length; i++) {
    const fc = dot(newell(faces[i]!), VIEW_DIR);
    if (fc <= FRONT_EPS) continue;
    const share = visibleShare(faces, i);
    if (share <= 0.002) continue;
    if (share < 0.998 || fc < MIN_FACING) return null;
    vis.push(i);
  }
  return vis;
}

const rotFaces = (faces: V3[][], m: M3) => faces.map((f) => f.map((v) => mulMV(m, v)));

const poseCache = new Map<ShapeKind, PoseInfo[]>();

/** Readable poses of a blank solid among the 24 axis-aligned turns (≥ 3 faces seen, ≥ 2 for the pyramid). */
export function readablePoses(kind: ShapeKind): PoseInfo[] {
  const hit = poseCache.get(kind);
  if (hit) return hit;
  const faces = shapeOf(kind).faces;
  const min = kind === 'pyramid' ? 2 : 3;
  const out: PoseInfo[] = [];
  for (const pose of CUBE_ROTATIONS) {
    const vis = readablePose(rotFaces(faces, pose));
    if (vis && vis.length >= min) out.push({ pose, visible: vis });
  }
  poseCache.set(kind, out);
  return out;
}

/**
 * Painter's order for the faces turned toward the camera: where two faces
 * overlap on screen, the one nearer at a shared point is drawn later.
 * Ties and unrelated faces fall back on centroid depth.
 */
export function painterOrder(faces: V3[][]): number[] {
  const front = faces.map((_, i) => i).filter((i) => dot(newell(faces[i]!), VIEW_DIR) > FRONT_EPS);
  const proj = faces.map((f) => f.map(project));
  const after = new Map<number, Set<number>>(front.map((i) => [i, new Set<number>()]));
  for (let a = 0; a < front.length; a++)
    for (let b = a + 1; b < front.length; b++) {
      const i = front[a]!;
      const j = front[b]!;
      if (!polysOverlap(proj[i]!, proj[j]!)) continue;
      const pts = interiorSamples(proj[i]!, 0.04, 0.01).filter((s) => inPoly(s, proj[j]!));
      const s = pts[Math.floor(pts.length / 2)];
      if (!s) continue;
      const ti = pointAt(faces[i]!, s)?.t ?? 0;
      const tj = pointAt(faces[j]!, s)?.t ?? 0;
      // The nearer one (larger t) is painted after the other.
      if (ti > tj) after.get(i)!.add(j);
      else after.get(j)!.add(i);
    }
  const cd = (i: number) => depth(polyCentroid(faces[i]!));
  const left = new Set(front);
  const order: number[] = [];
  while (left.size) {
    const ready = [...left].filter((i) => [...after.get(i)!].every((j) => !left.has(j)));
    const pool = ready.length ? ready : [...left];
    pool.sort((x, y) => cd(x) - cd(y));
    const next = pool[0]!;
    order.push(next);
    left.delete(next);
  }
  return order;
}

/** The face a ray from screen point s hits first (ray cast), or −1. */
export function rayCast(faces: V3[][], s: P2): number {
  let best = -1;
  let bestT = -Infinity;
  faces.forEach((f, i) => {
    if (dot(newell(f), VIEW_DIR) <= 1e-9) return;
    const hit = pointAt(f, s);
    if (!hit) return;
    const fr = planeFrame(f);
    if (!inPoly(to2(fr, hit.p), f.map((v) => to2(fr, v)))) return;
    if (hit.t > bestT) {
      bestT = hit.t;
      best = i;
    }
  });
  return best;
}

/** The face the painter's output shows at screen point s (last painted face covering s), or −1. */
export function paintedAt(faces: V3[][], order: number[], s: P2): number {
  let top = -1;
  for (const i of order) if (inPoly(s, faces[i]!.map(project))) top = i;
  return top;
}

/** Screen bounds of some faces. */
export function screenBounds(faces: V3[][]) {
  const ps = faces.flatMap((f) => f.map(project));
  const xs = ps.map((p) => p[0]);
  const ys = ps.map((p) => p[1]);
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
}

export { polyCentroid };
