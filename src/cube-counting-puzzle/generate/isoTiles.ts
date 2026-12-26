/**
 * Exact visibility for unit cubes drawn in a true isometric projection.
 *
 * Both cube modules project a lattice point (X, Y, Z) to screen with
 *   u = X − Y,  v = X + Y − 2Z      (screen x ∝ u, screen y ∝ v)
 * so the view ray is the (1,1,1) direction and every camera-facing unit face
 * (+z top, +x right, +y left) covers exactly two triangles of the fixed
 * isometric triangle grid. A screen triangle therefore shows exactly one face:
 * the one nearest the camera (largest X+Y+Z). Rasterising every unit face into
 * that grid gives pixel-exact ownership without any painter's sort, which is
 * what the generators use to decide what the solver can actually see.
 */

export type P3 = { x: number; y: number; z: number };
export type FaceDir = 'top' | 'right' | 'left';

/** A triangle of the isometric grid, keyed by the sum of its 3 projected corners. */
export type TriKey = string;

export type TileOwner<T> = {
  owner: T;
  cell: P3;
  face: FaceDir;
  /** Sum of X+Y+Z over the triangle's 3 corners; larger is nearer the camera. */
  depth: number;
};

type Corner = readonly [number, number, number];
/** Both triangles of each face share the cube's front corner (1,1,1) — the hexagon centre. */
const FACE_TRIS: Record<FaceDir, readonly [readonly [Corner, Corner, Corner], readonly [Corner, Corner, Corner]]> = {
  top: [
    [[0, 0, 1], [1, 1, 1], [0, 1, 1]],
    [[0, 0, 1], [1, 0, 1], [1, 1, 1]],
  ],
  right: [
    [[1, 0, 0], [1, 1, 0], [1, 1, 1]],
    [[1, 0, 0], [1, 1, 1], [1, 0, 1]],
  ],
  left: [
    [[0, 1, 0], [1, 1, 0], [1, 1, 1]],
    [[0, 1, 0], [1, 1, 1], [0, 1, 1]],
  ],
};

export const FACE_DIRS: readonly FaceDir[] = ['top', 'right', 'left'];

/** Outward neighbour of a camera-facing face. */
export function faceNeighbour(c: P3, face: FaceDir): P3 {
  if (face === 'top') return { x: c.x, y: c.y, z: c.z + 1 };
  if (face === 'right') return { x: c.x + 1, y: c.y, z: c.z };
  return { x: c.x, y: c.y + 1, z: c.z };
}

export type FaceTri = { key: TriKey; depth: number; corners: [P3, P3, P3] };

/** The two grid triangles a unit face covers, with keys and depths. */
export function faceTriangles(c: P3, face: FaceDir): [FaceTri, FaceTri] {
  const out = FACE_TRIS[face].map((tri) => {
    let su = 0;
    let sv = 0;
    let depth = 0;
    const corners = tri.map(([dx, dy, dz]) => {
      const X = c.x + dx;
      const Y = c.y + dy;
      const Z = c.z + dz;
      su += X - Y;
      sv += X + Y - 2 * Z;
      depth += X + Y + Z;
      return { x: X, y: Y, z: Z };
    }) as [P3, P3, P3];
    return { key: `${su},${sv}`, depth, corners };
  });
  return [out[0]!, out[1]!];
}

/** Projected (u, v) of a lattice point — multiply by the module's px scale to draw. */
export function isoUV(p: P3): { u: number; v: number } {
  return { u: p.x - p.y, v: p.x + p.y - 2 * p.z };
}

export type FaceInput<T> = { cell: P3; face: FaceDir; owner: T };

/** Nearest-face-wins ownership of every grid triangle covered by the given faces. */
export function rasterize<T>(faces: Iterable<FaceInput<T>>): Map<TriKey, TileOwner<T>> {
  const map = new Map<TriKey, TileOwner<T>>();
  for (const f of faces) {
    for (const t of faceTriangles(f.cell, f.face)) {
      const prev = map.get(t.key);
      if (!prev || t.depth > prev.depth) {
        map.set(t.key, { owner: f.owner, cell: f.cell, face: f.face, depth: t.depth });
      }
    }
  }
  return map;
}

export function p3Key(c: P3): string {
  return `${c.x},${c.y},${c.z}`;
}

/**
 * Exposed camera-facing faces of a set of unit cells (faces whose outward
 * neighbour is occupied can never be seen, so they are skipped up front).
 */
export function* exposedFaces<T>(
  cells: Iterable<{ cell: P3; owner: T }>,
  occupied: (c: P3) => boolean,
): Generator<FaceInput<T>> {
  for (const { cell, owner } of cells) {
    for (const face of FACE_DIRS) {
      if (occupied(faceNeighbour(cell, face))) continue;
      yield { cell, face, owner };
    }
  }
}
