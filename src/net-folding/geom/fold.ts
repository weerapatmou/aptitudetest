import type { Rng } from '@/rotation-puzzle/generate/rng';
import type { Net, NetFace, Solid, SolidKind } from '../types';
import { faceCenter, faceNormal } from './solids';
import {
  add,
  axisAngle,
  centroid,
  cross,
  dot,
  frameRotation,
  I3,
  mulMM,
  mulMV,
  norm,
  snap,
  sub,
  transpose,
  type M3,
  type V3,
} from './vec';

// ── The 11 cube nets (hexominoes) ────────────────────────────────────────────

/** Rows of '#'. Families: 1-4-1 (6), 2-3-1 (3), 2-2-2 (1), 3-3 (1). */
export const CUBE_NETS: { name: string; family: '1-4-1' | '2-3-1' | '2-2-2' | '3-3'; rows: string[] }[] = [
  { name: '141-a', family: '1-4-1', rows: ['#...', '####', '#...'] },
  { name: '141-b', family: '1-4-1', rows: ['#...', '####', '.#..'] },
  { name: '141-c', family: '1-4-1', rows: ['#...', '####', '..#.'] },
  { name: '141-d', family: '1-4-1', rows: ['#...', '####', '...#'] },
  { name: '141-e', family: '1-4-1', rows: ['.#..', '####', '.#..'] },
  { name: '141-f', family: '1-4-1', rows: ['.#..', '####', '..#.'] },
  { name: '231-a', family: '2-3-1', rows: ['##..', '.###', '.#..'] },
  { name: '231-b', family: '2-3-1', rows: ['##..', '.###', '..#.'] },
  { name: '231-c', family: '2-3-1', rows: ['##..', '.###', '...#'] },
  { name: '222', family: '2-2-2', rows: ['##..', '.##.', '..##'] },
  { name: '33', family: '3-3', rows: ['###..', '..###'] },
];

export type Cell = [number, number]; // [col, row]

export function cellsOf(rows: string[]): Cell[] {
  const out: Cell[] = [];
  rows.forEach((r, y) => [...r].forEach((ch, x) => ch === '#' && out.push([x, y])));
  return out;
}

/** One of the 8 symmetries of the square grid, normalised to start at (0,0). */
export function transformCells(cells: Cell[], k: number): Cell[] {
  const t = cells.map(([x, y]): Cell => {
    let [a, b] = [x, y];
    for (let i = 0; i < (k & 3); i++) [a, b] = [-b, a];
    if (k & 4) a = -a;
    return [a, b];
  });
  const mx = Math.min(...t.map((c) => c[0]));
  const my = Math.min(...t.map((c) => c[1]));
  return t.map(([x, y]) => [x - mx, y - my]);
}

/** Canonical key of a free polyomino (same for all 8 symmetries). */
export function polyominoKey(cells: Cell[]): string {
  const keys: string[] = [];
  for (let k = 0; k < 8; k++) {
    const t = transformCells(cells, k).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    keys.push(t.map((c) => c.join(',')).join(';'));
  }
  return keys.sort()[0]!;
}

/** A blank cube net from grid cells: unit squares in the plane z = 0, a BFS tree from `root`. */
export function netFromCells(cells: Cell[], root: number, name: string): Net {
  // Net plane: SVG (x right, y down) ↦ 3D (x, −y, 0), so the net seen from +z looks like the SVG.
  const square = ([c, r]: Cell): V3[] => [
    [c, -r - 1, 0],
    [c + 1, -r - 1, 0],
    [c + 1, -r, 0],
    [c, -r, 0],
  ];
  const order: number[] = [root];
  const parent = new Map<number, number>([[root, -1]]);
  for (let qi = 0; qi < order.length; qi++) {
    const [cx, cy] = cells[order[qi]!]!;
    cells.forEach(([x, y], j) => {
      if (parent.has(j)) return;
      if (Math.abs(x - cx) + Math.abs(y - cy) === 1) {
        parent.set(j, order[qi]!);
        order.push(j);
      }
    });
  }
  if (order.length !== cells.length) throw new Error('net cells are not connected');
  const pos = new Map(order.map((cellIdx, i) => [cellIdx, i]));
  const faces: NetFace[] = order.map((ci) => {
    const p = parent.get(ci)!;
    const poly = square(cells[ci]!);
    let hinge: [V3, V3] | null = null;
    if (p >= 0) {
      const pp = square(cells[p]!);
      const shared = poly.filter((v) => pp.some((w) => near0(v, w)));
      hinge = [shared[0]!, shared[1]!];
    }
    return {
      faceId: -1,
      poly,
      parent: p >= 0 ? pos.get(p)! : -1,
      hinge,
      foldAngle: Math.PI / 2,
      glyph: -1,
      up: [0, 1, 0],
    };
  });
  return { faces, kind: 'cube', shape: name };
}

const near0 = (a: V3, b: V3) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 1e-6;

// ── Folding ──────────────────────────────────────────────────────────────────

export type Placed = { R: M3; t: V3 };
const apply = (p: Placed, v: V3): V3 => add(mulMV(p.R, v), p.t);

/**
 * Fold a net by fraction `f` (0 = flat, 1 = closed). Every face turns about
 * its hinge by f × its fold angle, away from the viewer (−z), carrying its
 * subtree with it. Returns each face's rigid placement (net → 3D).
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
    // Fold "down": pick the sense that moves the child's centre to −z.
    const c = centroid(nf.poly);
    const probe = (s: number) => add(mulMV(axisAngle(axis, s * 0.1), sub(c, a)), a)[2];
    const sense = probe(1) < 0 ? 1 : -1;
    const local = axisAngle(axis, sense * f * nf.foldAngle);
    // x ↦ local(x − a) + a, then the parent's placement.
    const R = mulMM(parent.R, local);
    const t = apply(parent, sub(a, mulMV(local, a)));
    out[i] = { R, t };
  });
  return out;
}

/** Faces of a net folded by fraction f, in 3D (net order). */
export function foldFaces(net: Net, f: number): { verts: V3[]; up: V3; glyph: number; faceId: number }[] {
  const P = foldPlacements(net, f);
  return net.faces.map((nf, i) => ({
    verts: nf.poly.map((v) => apply(P[i]!, v)),
    up: mulMV(P[i]!.R, nf.up),
    glyph: nf.glyph,
    faceId: nf.faceId,
  }));
}

/**
 * Fold a net completely and return the solid it makes, centred on the
 * origin. Throws if the faces do not close up (every edge must be shared by
 * exactly two faces).
 */
export function foldNet(net: Net): Solid {
  const faces = foldFaces(net, 1);
  const all = faces.flatMap((f) => f.verts);
  const c = centroid(all);
  const solid: Solid = {
    kind: net.kind,
    faces: faces.map((f, i) => ({
      id: f.faceId >= 0 ? f.faceId : i,
      verts: f.verts.map((v) => snap(sub(v, c))),
      glyph: f.glyph,
      up: snap(f.up),
    })),
  };
  if (!isClosed(solid)) throw new Error('net does not fold into a closed solid');
  return solid;
}

/** Every edge shared by exactly two faces, and every face's normal points outward. */
export function isClosed(s: Solid): boolean {
  const key = (a: V3, b: V3) => {
    const k = (v: V3) => v.map((x) => String(Math.round(x * 1e4))).join(',');
    const [p, q] = [k(a), k(b)].sort();
    return `${p}|${q}`;
  };
  const count = new Map<string, number>();
  for (const f of s.faces) {
    for (let i = 0; i < f.verts.length; i++) {
      const e = key(f.verts[i]!, f.verts[(i + 1) % f.verts.length]!);
      count.set(e, (count.get(e) ?? 0) + 1);
    }
    if (dot(faceNormal(f), faceCenter(f)) <= 0) return false;
  }
  return [...count.values()].every((n) => n === 2);
}

// ── Unfolding a solid (any convex polyhedron) ───────────────────────────────

/**
 * Lay the faces of `solid` flat along a spanning tree (`parentOf[faceIndex]`,
 * −1 at the root). Each face keeps its own shape and its outside up (+z).
 * Returns null when two faces overlap in the plane.
 */
export function develop(solid: Solid, parentOf: number[], shape: string): Net | null {
  const n = solid.faces.length;
  const root = parentOf.indexOf(-1);
  const place: (Placed | undefined)[] = new Array(n);
  {
    const f = solid.faces[root]!;
    const R = frameRotation(sub(f.verts[1]!, f.verts[0]!), faceNormal(f), [1, 0, 0], [0, 0, 1]);
    place[root] = { R, t: mulMV(R, faceCenter(f)).map((x) => -x) as V3 };
  }
  const order = [root];
  for (let qi = 0; qi < order.length; qi++) {
    const pi = order[qi]!;
    for (let ci = 0; ci < n; ci++) {
      if (parentOf[ci] !== pi) continue;
      const P = solid.faces[pi]!;
      const C = solid.faces[ci]!;
      const shared = C.verts.filter((v) => P.verts.some((w) => near0(v, w)));
      if (shared.length !== 2) return null;
      const [a, b] = shared as [V3, V3];
      const an = apply(place[pi]!, a);
      const bn = apply(place[pi]!, b);
      const R = frameRotation(sub(b, a), faceNormal(C), sub(bn, an), [0, 0, 1]);
      place[ci] = { R, t: sub(an, mulMV(R, a)) };
      order.push(ci);
    }
  }
  if (order.length !== n) return null;
  const idx = new Map(order.map((fi, k) => [fi, k]));
  const faces: NetFace[] = order.map((fi) => {
    const f = solid.faces[fi]!;
    const pl = place[fi]!;
    const poly = f.verts.map((v) => snap(apply(pl, v)));
    const p = parentOf[fi]!;
    let hinge: [V3, V3] | null = null;
    let foldAngle = 0;
    if (p >= 0) {
      const P = solid.faces[p]!;
      const shared = f.verts.filter((v) => P.verts.some((w) => near0(v, w)));
      hinge = [snap(apply(pl, shared[0]!)), snap(apply(pl, shared[1]!))];
      foldAngle = Math.acos(Math.max(-1, Math.min(1, dot(faceNormal(f), faceNormal(P)))));
    }
    return {
      faceId: f.id,
      poly,
      parent: p >= 0 ? idx.get(p)! : -1,
      hinge,
      foldAngle,
      glyph: f.glyph,
      up: snap(mulMV(pl.R, f.up)),
    };
  });
  const net: Net = { faces, kind: solid.kind, shape };
  return overlaps(net) ? null : net;
}

/** Do any two net faces overlap (interiors intersect)? Separating-axis test on convex polygons. */
export function overlaps(net: Net): boolean {
  const polys = net.faces.map((f) => f.poly.map((v) => [v[0], v[1]] as [number, number]));
  for (let i = 0; i < polys.length; i++) {
    for (let j = i + 1; j < polys.length; j++) if (convexOverlap(polys[i]!, polys[j]!)) return true;
  }
  return false;
}

function convexOverlap(a: [number, number][], b: [number, number][]): boolean {
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i]!;
      const q = poly[(i + 1) % poly.length]!;
      const ax: [number, number] = [q[1] - p[1], p[0] - q[0]];
      const proj = (pts: [number, number][]) => pts.map((v) => v[0] * ax[0] + v[1] * ax[1]);
      const pa = proj(a);
      const pb = proj(b);
      if (Math.max(...pa) <= Math.min(...pb) + 1e-6 || Math.max(...pb) <= Math.min(...pa) + 1e-6) return false;
    }
  }
  return true;
}

/** Random spanning tree of the face-adjacency graph (random-order BFS from a random root). */
export function randomTree(solid: Solid, rng: Rng): number[] {
  const n = solid.faces.length;
  const adj = solid.faces.map((f) =>
    solid.faces
      .map((g, j) => ({ g, j }))
      .filter(({ g }) => g !== f && g.verts.filter((v) => f.verts.some((w) => near0(v, w))).length === 2)
      .map(({ j }) => j),
  );
  const parentOf = new Array<number>(n).fill(-2);
  const root = rng.int(0, n);
  parentOf[root] = -1;
  const frontier: [number, number][] = adj[root]!.map((j) => [root, j]);
  while (frontier.length) {
    const k = rng.int(0, frontier.length);
    const [p, c] = frontier.splice(k, 1)[0]!;
    if (parentOf[c] !== -2) continue;
    parentOf[c] = p;
    for (const j of adj[c]!) if (parentOf[j] === -2) frontier.push([c, j]);
  }
  return parentOf;
}

// ── Painting a blank net with a solid's glyphs ──────────────────────────────

/**
 * Rotations m with m(a) = b as solids (same vertex set and faces), ignoring
 * glyphs. Both solids must be centred on the origin.
 */
export function congruences(a: Solid, b: Solid): M3[] {
  const out: M3[] = [];
  const f0 = a.faces[0]!;
  const m = f0.verts.length;
  const edges = (vs: V3[]) => vs.map((v, i) => Math.hypot(...sub(vs[(i + 1) % vs.length]!, v)));
  const e0 = edges(f0.verts);
  for (const g of b.faces) {
    if (g.verts.length !== m) continue;
    const eg = edges(g.verts);
    for (let k = 0; k < m; k++) {
      if (!e0.every((x, i) => Math.abs(x - eg[(i + k) % m]!) < 1e-4)) continue;
      const v0 = g.verts[k]!;
      const v1 = g.verts[(k + 1) % m]!;
      const R = frameRotation(sub(f0.verts[1]!, f0.verts[0]!), faceNormal(f0), sub(v1, v0), faceNormal(g));
      if (!near0r(mulMV(R, f0.verts[0]!), v0)) continue;
      const ok = a.faces.every((fa) => {
        const c = mulMV(R, faceCenter(fa));
        const fb = b.faces.find((x) => near0r(faceCenter(x), c));
        return !!fb && fa.verts.every((v) => fb.verts.some((w) => near0r(mulMV(R, v), w)));
      });
      if (ok && !out.some((M) => sameM(M, R))) out.push(R);
    }
  }
  return out;
}

const near0r = (a: V3, b: V3) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 1e-4;
const sameM = (a: M3, b: M3) => a.every((row, i) => near0r(row, b[i]!));

/**
 * Write `target`'s glyphs onto a blank net shape that folds into the same
 * solid. One of the matching orientations is chosen at random, so the same
 * solid can be laid out many ways.
 */
export function paintNet(blank: Net, target: Solid, rng: Rng): Net {
  const P = foldPlacements(blank, 1);
  const folded = foldNet({ ...blank, faces: blank.faces.map((f, i) => ({ ...f, faceId: i })) });
  const Ms = congruences(folded, target);
  if (Ms.length === 0) throw new Error('net does not fold into the target solid');
  const M = rng.pick(Ms);
  const MT = transpose(M);
  const faces = blank.faces.map((nf, i) => {
    const fc = faceCenter(folded.faces[i]!);
    const tf = target.faces.find((x) => near0r(faceCenter(x), mulMV(M, fc)))!;
    // Up in the net: undo the solid match, then undo this face's fold.
    const up = snap(mulMV(transpose(P[i]!.R), mulMV(MT, tf.up)));
    return { ...nf, faceId: tf.id, glyph: tf.glyph, up };
  });
  return { ...blank, faces, kind: target.kind };
}

/** Cross-check helper: the outward normal of each folded net face. */
export function foldedNormals(net: Net): V3[] {
  return foldFaces(net, 1).map((f) => norm(cross(sub(f.verts[1]!, f.verts[0]!), sub(f.verts[2]!, f.verts[0]!))));
}

export type { SolidKind };
