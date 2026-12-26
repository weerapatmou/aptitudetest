// Painter's-order tiles for the SVG figure and the 3D viewer.
//
// Each brick is drawn as its exposed unit faces ("tiles"), sorted far → near
// by the depth of the unit cell they belong to. For disjoint unit cells on a
// lattice that order is exact: if cell A hides part of cell B, every axis
// that separates them has A on the camera side, so v·(cA − cB) > 0. A test
// checks the result against the ray-cast ID buffer.
//
// Tiles of one brick share a fill and are drawn with a same-colour stroke, so
// no internal unit lines show; only brick boundary edges are outlined.

import type { Brick, Pt } from '../types';
import { NEIGHBOURS, brickCells, buildOccupancy, cellKey, type FaceDir } from './geometry';
import { depthOf, dot, project, type Basis, type V3 } from './projection';

export type Tile = {
  brickId: number;
  face: FaceDir;
  pts: Pt[];
  /** Brick-boundary edges of this tile (internal unit seams left out). */
  edges: Array<[Pt, Pt]>;
};

/** The two in-plane axes of a face, as unit vectors. */
function tangents(face: FaceDir): [V3, V3] {
  const X = { x: 1, y: 0, z: 0 };
  const Y = { x: 0, y: 1, z: 0 };
  const Z = { x: 0, y: 0, z: 1 };
  if (face === '+x' || face === '-x') return [Y, Z];
  if (face === '+y' || face === '-y') return [X, Z];
  return [X, Y];
}

const add = (a: V3, b: V3, k = 1): V3 => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k });

/** Is a face direction pointing towards the camera? */
export function facesCamera(face: FaceDir, basis: Basis): boolean {
  const n = NEIGHBOURS.find((m) => m.face === face)!.d;
  return dot(n, basis.v) > 1e-9;
}

export function buildTiles(bricks: ReadonlyArray<Brick>, basis: Basis): Tile[] {
  const occ = buildOccupancy(bricks);
  const cells: Array<{ c: V3; id: number; depth: number }> = [];
  for (const b of bricks) {
    for (const c of brickCells(b)) {
      cells.push({ c, id: b.id, depth: depthOf(basis, { x: c.x + 0.5, y: c.y + 0.5, z: c.z + 0.5 }) });
    }
  }
  cells.sort((a, b) => a.depth - b.depth);

  const tiles: Tile[] = [];
  for (const { c, id } of cells) {
    for (const n of NEIGHBOURS) {
      if (dot(n.d, basis.v) <= 1e-9) continue;
      if (occ.has(cellKey(c.x + n.d.x, c.y + n.d.y, c.z + n.d.z))) continue; // covered: never seen
      const [t1, t2] = tangents(n.face);
      // Face centre, then the 4 corners going round.
      const centre = add({ x: c.x + 0.5, y: c.y + 0.5, z: c.z + 0.5 }, n.d, 0.5);
      const corner = (a: number, b: number) => add(add(centre, t1, a * 0.5), t2, b * 0.5);
      const P = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
      const pts = P.map((p) => project(basis, p));
      const edges: Array<[Pt, Pt]> = [];
      // Edge i runs P[i] → P[i+1]; its outward in-plane direction:
      const outward: V3[] = [
        { x: -t2.x, y: -t2.y, z: -t2.z },
        t1,
        t2,
        { x: -t1.x, y: -t1.y, z: -t1.z },
      ];
      for (let i = 0; i < 4; i++) {
        const o = outward[i]!;
        const nb = occ.get(cellKey(c.x + o.x, c.y + o.y, c.z + o.z));
        if (nb === id) continue; // seam inside the same brick
        edges.push([pts[i]!, pts[(i + 1) % 4]!]);
      }
      tiles.push({ brickId: id, face: n.face, pts, edges });
    }
  }
  return tiles;
}

/** 3-tone shading: top lightest, the side turned most to the camera mid, the other dark. */
export function faceTone(face: FaceDir, basis: Basis): 0 | 1 | 2 {
  if (face === '+z') return 0;
  const n = NEIGHBOURS.find((m) => m.face === face)!.d;
  const other = face === '+x' || face === '-x' ? { x: 0, y: basis.v.y > 0 ? 1 : -1, z: 0 } : { x: basis.v.x > 0 ? 1 : -1, y: 0, z: 0 };
  return dot(n, basis.v) >= dot(other, basis.v) ? 1 : 2;
}

export function pathOf(pts: Pt[]): string {
  return pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(3)} ${p.y.toFixed(3)}`).join(' ') + ' Z';
}
