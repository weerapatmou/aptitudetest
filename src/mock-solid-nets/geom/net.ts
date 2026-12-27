// Unfolding a decorated solid into a flat net, and folding it back.
//
// The general engine in src/net-folding/geom assumes convex solids (its fold
// always bends "down", its overlap test is for convex polygons, its normals
// come from the first three vertices). This file follows the same method —
// lay faces flat along a spanning tree of the face graph — but works for
// non-convex solids too: Newell normals, a signed fold angle per hinge (a
// reflex edge folds up, not down) and an overlap test for any simple polygon.

import type { Rng } from '@/rotation-puzzle/generate/rng';
import { axisAngle, cross, frameRotation, I3, mulMM, mulMV, add, dot, norm, sub, transpose, type M3, type V3 } from '@/net-folding/geom/vec';
import { mapGeo } from './designs';
import {
  boundaryDist,
  collinearOverlap,
  inPoly,
  newell,
  polyCentroid,
  polysOverlap,
  segDist,
  type P2,
} from './poly';
import { near } from './shapes';
import type { DFace, DSolid, Net, NetFace } from '../types';

export type Placed = { R: M3; t: V3 };
export const applyP = (p: Placed, v: V3): V3 => add(mulMV(p.R, v), p.t);
const snap = (v: V3): V3 => v.map((x) => Math.round(x * 1e9) / 1e9 + 0) as V3;

/** The two vertices faces a and b share (an edge), or null. */
export function sharedEdge(a: V3[], b: V3[]): [V3, V3] | null {
  const s = a.filter((v) => b.some((w) => near(v, w)));
  return s.length === 2 ? [s[0]!, s[1]!] : null;
}

/** Face adjacency (shared edge) of a solid, by face index. */
export function adjacency(faces: { verts: V3[] }[]): number[][] {
  return faces.map((f, i) => faces.map((g, j) => (i !== j && sharedEdge(f.verts, g.verts) ? j : -1)).filter((j) => j >= 0));
}

/** Random spanning tree of the face graph (random-order Prim from a random root): parentOf[face], −1 at the root. */
export function randomTree(faces: { verts: V3[] }[], rng: Rng): number[] {
  const adj = adjacency(faces);
  const n = faces.length;
  const parentOf = new Array<number>(n).fill(-2);
  const root = rng.int(0, n);
  parentOf[root] = -1;
  const frontier: [number, number][] = adj[root]!.map((j) => [root, j]);
  while (frontier.length) {
    const [p, c] = frontier.splice(rng.int(0, frontier.length), 1)[0]!;
    if (parentOf[c] !== -2) continue;
    parentOf[c] = p;
    for (const j of adj[c]!) if (parentOf[j] === -2) frontier.push([c, j]);
  }
  return parentOf;
}

/**
 * Lay the faces of `solid` flat along the tree `parentOf`. Each face keeps
 * its own shape and has its outside up (+z); designs travel with their face.
 * Returns null when the tree is not spanning. (Overlaps are checked apart.)
 */
export function develop(solid: DSolid, parentOf: number[]): Net | null {
  const n = solid.faces.length;
  const root = parentOf.indexOf(-1);
  if (root < 0) return null;
  const place: (Placed | undefined)[] = new Array(n);
  {
    const f = solid.faces[root]!;
    const R = frameRotation(sub(f.verts[1]!, f.verts[0]!), newell(f.verts), [1, 0, 0], [0, 0, 1]);
    const c = mulMV(R, polyCentroid(f.verts));
    place[root] = { R, t: [-c[0], -c[1], -c[2]] };
  }
  const order = [root];
  for (let qi = 0; qi < order.length; qi++) {
    const pi = order[qi]!;
    for (let ci = 0; ci < n; ci++) {
      if (parentOf[ci] !== pi) continue;
      const P = solid.faces[pi]!;
      const C = solid.faces[ci]!;
      const e = sharedEdge(C.verts, P.verts);
      if (!e) return null;
      const [a, b] = e;
      const an = applyP(place[pi]!, a);
      const bn = applyP(place[pi]!, b);
      const R = frameRotation(sub(b, a), newell(C.verts), sub(bn, an), [0, 0, 1]);
      place[ci] = { R, t: sub(an, mulMV(R, a)) };
      order.push(ci);
    }
  }
  if (order.length !== n) return null;
  const idx = new Map(order.map((fi, k) => [fi, k]));
  const faces: NetFace[] = order.map((fi) => {
    const f = solid.faces[fi]!;
    const pl = place[fi]!;
    const map = (v: V3) => snap(applyP(pl, v));
    const p = parentOf[fi]!;
    let hinge: [V3, V3] | null = null;
    let angle = 0;
    if (p >= 0) {
      const P = solid.faces[p]!;
      const [a, b] = sharedEdge(f.verts, P.verts)!;
      hinge = [map(a), map(b)];
      angle = signedFold(P.verts, f.verts, a, b);
    }
    return {
      faceId: f.id,
      poly: f.verts.map(map),
      parent: p >= 0 ? idx.get(p)! : -1,
      hinge,
      angle,
      kind: f.kind,
      geo: mapGeo(f.geo, map),
    };
  });
  return { faces };
}

/**
 * Bend at the edge ab between parent face P and child face C: the angle
 * between their outward normals, positive when C lies behind P's outside
 * (a convex edge, folding away from the viewer), negative at a reflex edge.
 */
export function signedFold(P: V3[], C: V3[], a: V3, b: V3): number {
  const nP = newell(P);
  const nC = newell(C);
  const mag = Math.acos(Math.max(-1, Math.min(1, dot(nP, nC))));
  // C is CCW from outside, so its inside lies to the left of its own edge
  // direction: inward = nC × edge. (A centroid would fail for an L-shaped face.)
  const i = C.findIndex((v) => near(v, a) || near(v, b));
  const j = near(C[(i + 1) % C.length]!, a) || near(C[(i + 1) % C.length]!, b) ? (i + 1) % C.length : (i + C.length - 1) % C.length;
  const [from, to] = j === (i + 1) % C.length ? [C[i]!, C[j]!] : [C[j]!, C[i]!];
  const inward = cross(nC, sub(to, from));
  return dot(inward, nP) < 0 ? mag : -mag;
}

/** A point just inside a flat (z = 0) net face, next to the middle of edge ab. */
export function insideNear(poly: V3[], a: V3, b: V3): V3 {
  const m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0];
  const d = norm([-(b[1] - a[1]), b[0] - a[0], 0]);
  const p: V3 = [m[0] + d[0] * 1e-3, m[1] + d[1] * 1e-3, 0];
  return inPoly([p[0], p[1]], poly.map((v) => [v[0], v[1]] as P2)) ? p : [m[0] - d[0] * 1e-3, m[1] - d[1] * 1e-3, 0];
}

// ── folding ─────────────────────────────────────────────────────────────────

/**
 * Fold a net by fraction f (0 flat, 1 closed). Each face turns about its
 * hinge by f × its signed angle, carrying its subtree. Returns the rigid
 * placement (net → 3D) of every net face.
 */
export function foldPlacements(net: Net, f: number): Placed[] {
  const out: Placed[] = [];
  net.faces.forEach((nf, i) => {
    if (nf.parent < 0) {
      out[i] = { R: I3, t: [0, 0, 0] };
      return;
    }
    const parent = out[nf.parent]!;
    const [a, b] = nf.hinge!;
    const axis = norm(sub(b, a));
    const c = insideNear(nf.poly, a, b);
    // Which sense of rotation moves the child away from the viewer (−z)?
    const probe = add(mulMV(axisAngle(axis, 0.1), sub(c, a)), a)[2];
    const down = probe < c[2] ? 1 : -1;
    const local = axisAngle(axis, down * f * nf.angle);
    out[i] = { R: mulMM(parent.R, local), t: applyP(parent, sub(a, mulMV(local, a))) };
  });
  return out;
}

/** Net faces folded by fraction f, as decorated 3D faces. */
export function foldFaces(net: Net, f: number): DFace[] {
  const P = foldPlacements(net, f);
  return net.faces.map((nf, i) => ({
    id: nf.faceId,
    verts: nf.poly.map((v) => applyP(P[i]!, v)),
    kind: nf.kind,
    geo: mapGeo(nf.geo, (v) => applyP(P[i]!, v)),
  }));
}

/**
 * The rigid motion taking the closed fold (root face fixed in the net plane)
 * onto the reference solid. Built from the root face alone, so checking the
 * other faces against the solid is an independent test of the folding.
 */
export function foldToReference(net: Net, solid: DSolid): Placed {
  const folded = foldFaces(net, 1);
  const r = net.faces.findIndex((x) => x.parent < 0);
  const fr = folded[r]!;
  const ref = solid.faces.find((x) => x.id === fr.id)!;
  // Same vertex order in both (develop keeps the order).
  const R = frameRotation(sub(fr.verts[1]!, fr.verts[0]!), newell(fr.verts), sub(ref.verts[1]!, ref.verts[0]!), newell(ref.verts));
  return { R, t: sub(ref.verts[0]!, mulMV(R, fr.verts[0]!)) };
}

/** Inverse of a rigid placement. */
export function invertP(p: Placed): Placed {
  const RT = transpose(p.R);
  return { R: RT, t: mulMV(RT, p.t).map((x) => -x) as V3 };
}

export const composeP = (outer: Placed, inner: Placed): Placed => ({
  R: mulMM(outer.R, inner.R),
  t: applyP(outer, inner.t),
});

// ── checking a net ──────────────────────────────────────────────────────────

const flat = (vs: V3[]): P2[] => vs.map((v) => [v[0], v[1]]);

export type NetCheck = { ok: boolean; why?: string };

/**
 * A net is drawable when no two faces overlap, faces that are not hinged
 * together never share a stretch of edge (it would read as a fold line), and
 * faces that do not touch keep a clear gap.
 */
export function checkNet(net: Net, minGap = 0.08): NetCheck {
  const polys = net.faces.map((f) => flat(f.poly));
  for (let i = 0; i < polys.length; i++)
    for (let j = i + 1; j < polys.length; j++) {
      const A = polys[i]!;
      const B = polys[j]!;
      if (polysOverlap(A, B)) return { ok: false, why: `faces ${i},${j} overlap` };
      const hinged = net.faces[i]!.parent === j || net.faces[j]!.parent === i;
      if (hinged) continue;
      for (let a = 0; a < A.length; a++)
        for (let b = 0; b < B.length; b++)
          if (collinearOverlap(A[a]!, A[(a + 1) % A.length]!, B[b]!, B[(b + 1) % B.length]!) > 1e-4)
            return { ok: false, why: `faces ${i},${j} touch along an edge` };
      const touch = A.some((p) => B.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6));
      if (touch) continue;
      const gap = Math.min(...A.map((p) => boundaryDist(p, B)), ...B.map((p) => boundaryDist(p, A)));
      if (gap < minGap) return { ok: false, why: `faces ${i},${j} nearly touch` };
    }
  return { ok: true };
}

/** Bounding box of the net in the plane. */
export function netBounds(net: Net) {
  const xs = net.faces.flatMap((f) => f.poly.map((v) => v[0]));
  const ys = net.faces.flatMap((f) => f.poly.map((v) => v[1]));
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
}

/** Turn the net in its plane by angle a and move its box corner to the origin. */
export function placeNet(net: Net, a: number): Net {
  const R = axisAngle([0, 0, 1], a);
  const turned = net.faces.map((f) => ({ ...f, poly: f.poly.map((v) => mulMV(R, v)) }));
  const tmp = { faces: turned };
  const b = netBounds(tmp);
  const map = (v: V3): V3 => snap([...sub(mulMV(R, v), [b.minX, b.minY, 0])] as V3);
  return {
    faces: net.faces.map((f) => ({
      ...f,
      poly: f.poly.map(map),
      hinge: f.hinge ? [map(f.hinge[0]), map(f.hinge[1])] : null,
      geo: mapGeo(f.geo, map),
    })),
  };
}

/**
 * The in-plane turn (aligning some boundary edge with the x-axis) that lets
 * the net fill a box of aspect w:h at the largest scale.
 */
export function bestPlacement(net: Net, w: number, h: number): { net: Net; scale: number } {
  const angles = new Set<number>([0]);
  for (const f of net.faces)
    for (let i = 0; i < f.poly.length; i++) {
      const a = f.poly[i]!;
      const b = f.poly[(i + 1) % f.poly.length]!;
      const ang = -Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (const k of [0, Math.PI / 2]) angles.add(Math.round(((ang + k) % Math.PI) * 1e6) / 1e6);
    }
  let best: { net: Net; scale: number } | null = null;
  for (const a of angles) {
    const placed = placeNet(net, a);
    const b = netBounds(placed);
    const s = Math.min(w / (b.maxX - b.minX), h / (b.maxY - b.minY));
    if (!best || s > best.scale + 1e-9) best = { net: placed, scale: s };
  }
  return best!;
}

/** The narrowest face of the net (its smallest width across any edge). */
export function netMinWidth(net: Net): number {
  let m = Infinity;
  for (const f of net.faces) {
    const ps = flat(f.poly);
    for (let i = 0; i < ps.length; i++) {
      const a = ps[i]!;
      const b = ps[(i + 1) % ps.length]!;
      const far = Math.max(...ps.map((p) => segDist(p, a, b)));
      m = Math.min(m, far);
    }
  }
  return m;
}
