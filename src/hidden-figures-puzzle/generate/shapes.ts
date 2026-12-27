import { area2, bboxOf, dirOf, isDiag, offsetOf, paramOf, type Dir, type P } from './lattice';

// The simple shapes (legend pool). Every shape is a lattice polygon with
// edges in the four lattice directions (0°, 45°, 90°, 135°), drawn in a 4-unit
// box: one size class, so "the big one" or "the small one" is never a cue.
// Shapes are hidden at exactly this size and orientation (translation only).

export type ShapeEdge = {
  dir: Dir;
  /** Line offset and param span with the shape at its authored position. */
  k: number;
  lo: number;
  hi: number;
  /** Index of the edge's first vertex. */
  from: number;
};

export type ShapeDef = {
  id: string;
  /** Look-alike group: a legend holds at most one shape per family. */
  family: string;
  /** Vertices, integer, clockwise on screen (y down), bbox min at (0, 0). */
  pts: P[];
  edges: ShapeEdge[];
  w: number;
  h: number;
  area: number;
  convex: boolean;
  dirs: Dir[];
  /** Parity of every diagonal edge's offset (null when there are none). */
  diagParity: 0 | 1 | null;
};

type Raw = [id: string, family: string, pts: [number, number][]];

const RAW: Raw[] = [
  // Right-isosceles triangles (the only lattice triangles with 45° steps).
  ['tri-tl', 'tri', [[0, 0], [4, 0], [0, 4]]],
  ['tri-tr', 'tri', [[0, 0], [4, 0], [4, 4]]],
  ['tri-bl', 'tri', [[0, 0], [4, 4], [0, 4]]],
  ['tri-br', 'tri', [[4, 0], [4, 4], [0, 4]]],
  // Rectangles.
  ['rect-w', 'rect', [[0, 0], [4, 0], [4, 2], [0, 2]]],
  ['rect-t', 'rect', [[0, 0], [2, 0], [2, 4], [0, 4]]],
  ['rect-43', 'rect', [[0, 0], [4, 0], [4, 3], [0, 3]]],
  ['rect-34', 'rect', [[0, 0], [3, 0], [3, 4], [0, 4]]],
  // Parallelograms leaning on a lattice diagonal.
  ['para-hd', 'para', [[0, 0], [2, 0], [4, 2], [2, 2]]],
  ['para-ha', 'para', [[2, 0], [4, 0], [2, 2], [0, 2]]],
  ['para-vd', 'para', [[0, 0], [2, 2], [2, 4], [0, 2]]],
  ['para-va', 'para', [[2, 0], [2, 2], [0, 4], [0, 2]]],
  // Diamond and tilted rectangles.
  ['diamond', 'diamond', [[2, 0], [4, 2], [2, 4], [0, 2]]],
  ['tilt-d', 'tilt', [[1, 0], [4, 3], [3, 4], [0, 1]]],
  ['tilt-a', 'tilt', [[3, 0], [4, 1], [1, 4], [0, 3]]],
  // Right trapezoids, 4 × 2.
  ['trap-r', 'rtrap', [[0, 0], [2, 0], [4, 2], [0, 2]]],
  ['trap-l', 'rtrap', [[2, 0], [4, 0], [4, 2], [0, 2]]],
  ['trap-t', 'rtrap', [[0, 0], [2, 2], [2, 4], [0, 4]]],
  ['trap-b', 'rtrap', [[0, 0], [2, 0], [2, 4], [0, 2]]],
  // Right trapezoids, 4 × 3 (same family as the 4 × 2 ones: they look alike).
  ['wedge-1', 'rtrap', [[0, 0], [4, 0], [4, 3], [3, 3]]],
  ['wedge-2', 'rtrap', [[0, 0], [4, 0], [1, 3], [0, 3]]],
  ['wedge-3', 'rtrap', [[0, 0], [1, 0], [4, 3], [0, 3]]],
  ['wedge-4', 'rtrap', [[3, 0], [4, 0], [4, 3], [0, 3]]],
  // Houses (pentagons with a 90° point).
  ['house-up', 'house', [[2, 0], [4, 2], [4, 4], [0, 4], [0, 2]]],
  ['house-down', 'house', [[0, 0], [4, 0], [4, 2], [2, 4], [0, 2]]],
  ['house-right', 'house', [[0, 0], [2, 0], [4, 2], [2, 4], [0, 4]]],
  ['house-left', 'house', [[2, 0], [4, 0], [4, 4], [2, 4], [0, 2]]],
  // Rectangle 4 × 3 with one corner cut.
  ['cut-tr', 'cut', [[0, 0], [2, 0], [4, 2], [4, 3], [0, 3]]],
  ['cut-br', 'cut', [[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]]],
  ['cut-bl', 'cut', [[0, 0], [4, 0], [4, 3], [2, 3], [0, 1]]],
  ['cut-tl', 'cut', [[2, 0], [4, 0], [4, 3], [0, 3], [0, 2]]],
  // Square with a V-notch (concave pentagons).
  ['notch-r', 'vnotch', [[0, 0], [4, 0], [2, 2], [4, 4], [0, 4]]],
  ['notch-t', 'vnotch', [[0, 0], [2, 2], [4, 0], [4, 4], [0, 4]]],
  ['notch-l', 'vnotch', [[0, 0], [4, 0], [4, 4], [0, 4], [2, 2]]],
  ['notch-b', 'vnotch', [[0, 0], [4, 0], [4, 4], [2, 2], [0, 4]]],
  // Long hexagons.
  ['hex-w', 'hex', [[1, 0], [3, 0], [4, 1], [3, 2], [1, 2], [0, 1]]],
  ['hex-t', 'hex', [[1, 0], [2, 1], [2, 3], [1, 4], [0, 3], [0, 1]]],
  // Square with two opposite corners cut.
  ['hexp-a', 'hexp', [[2, 0], [4, 0], [4, 2], [2, 4], [0, 4], [0, 2]]],
  ['hexp-d', 'hexp', [[0, 0], [2, 0], [4, 2], [4, 4], [2, 4], [0, 2]]],
  // Rectangle 4 × 3 with two corners on one side cut.
  ['roof-up', 'roof', [[1, 0], [3, 0], [4, 1], [4, 3], [0, 3], [0, 1]]],
  ['roof-down', 'roof', [[0, 0], [4, 0], [4, 2], [3, 3], [1, 3], [0, 2]]],
  // Chevrons (concave hexagons). Same family as the V-notches: they look alike.
  ['chev-r', 'vnotch', [[0, 0], [2, 0], [4, 2], [2, 4], [0, 4], [2, 2]]],
  ['chev-l', 'vnotch', [[2, 0], [4, 0], [2, 2], [4, 4], [2, 4], [0, 2]]],
  ['chev-d', 'vnotch', [[0, 0], [2, 2], [4, 0], [4, 2], [2, 4], [0, 2]]],
  ['chev-u', 'vnotch', [[2, 0], [4, 2], [4, 4], [2, 2], [0, 4], [0, 2]]],
  // L shapes.
  ['l-1', 'l', [[0, 0], [2, 0], [2, 2], [4, 2], [4, 4], [0, 4]]],
  ['l-2', 'l', [[0, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4]]],
  ['l-3', 'l', [[0, 0], [4, 0], [4, 4], [2, 4], [2, 2], [0, 2]]],
  ['l-4', 'l', [[2, 0], [4, 0], [4, 4], [0, 4], [0, 2], [2, 2]]],
  // Arrows (heptagons).
  ['arrow-r', 'arrow', [[0, 1], [2, 1], [2, 0], [4, 2], [2, 4], [2, 3], [0, 3]]],
  ['arrow-l', 'arrow', [[2, 0], [2, 1], [4, 1], [4, 3], [2, 3], [2, 4], [0, 2]]],
  ['arrow-d', 'arrow', [[1, 0], [3, 0], [3, 2], [4, 2], [2, 4], [0, 2], [1, 2]]],
  ['arrow-u', 'arrow', [[2, 0], [4, 2], [3, 2], [3, 4], [1, 4], [1, 2], [0, 2]]],
  // L with one corner cut (heptagons).
  ['lcut-1', 'lcut', [[0, 0], [2, 0], [2, 2], [4, 2], [4, 4], [1, 4], [0, 3]]],
  ['lcut-2', 'lcut', [[1, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4], [0, 1]]],
  // T shapes.
  ['t-down', 't', [[0, 0], [4, 0], [4, 2], [3, 2], [3, 4], [1, 4], [1, 2], [0, 2]]],
  ['t-up', 't', [[1, 0], [3, 0], [3, 2], [4, 2], [4, 4], [0, 4], [0, 2], [1, 2]]],
  ['t-right', 't', [[0, 0], [2, 0], [2, 1], [4, 1], [4, 3], [2, 3], [2, 4], [0, 4]]],
  ['t-left', 't', [[2, 0], [4, 0], [4, 4], [2, 4], [2, 3], [0, 3], [0, 1], [2, 1]]],
  // U shapes.
  ['u-up', 'u', [[0, 0], [1, 0], [1, 2], [3, 2], [3, 0], [4, 0], [4, 4], [0, 4]]],
  ['u-down', 'u', [[0, 0], [4, 0], [4, 4], [3, 4], [3, 2], [1, 2], [1, 4], [0, 4]]],
  // Octagon.
  ['oct', 'oct', [[1, 0], [3, 0], [4, 1], [4, 3], [3, 4], [1, 4], [0, 3], [0, 1]]],
];

/** Build a shape from raw lattice vertices (any winding, any offset). */
export function makeShape(id: string, family: string, raw: [number, number][]): ShapeDef {
  let pts: P[] = raw.map(([x, y]) => [x, y] as P);
  // Clockwise on screen (positive shoelace with y down).
  if (area2(pts) < 0) pts = pts.slice().reverse();
  const b = bboxOf(pts);
  pts = pts.map(([x, y]) => [x - b.minX, y - b.minY] as P);
  const edges: ShapeEdge[] = pts.map((a, i) => {
    const c = pts[(i + 1) % pts.length]!;
    const dir = dirOf(a, c);
    if (!dir) throw new Error(`hidden-figures: shape ${id} edge ${i} is off-lattice`);
    const pa = paramOf(dir, a);
    const pc = paramOf(dir, c);
    return { dir, k: offsetOf(dir, a), lo: Math.min(pa, pc), hi: Math.max(pa, pc), from: i };
  });
  // Convex: every turn has the same sign.
  let convex = true;
  for (let i = 0; i < pts.length; i++) {
    const o = pts[i]!;
    const a = pts[(i + 1) % pts.length]!;
    const c = pts[(i + 2) % pts.length]!;
    if ((a[0] - o[0]) * (c[1] - o[1]) - (a[1] - o[1]) * (c[0] - o[0]) < 0) convex = false;
  }
  const diag = edges.filter((e) => isDiag(e.dir)).map((e) => ((e.k % 2) + 2) % 2);
  const parity = diag.length === 0 ? null : (diag[0] as 0 | 1);
  if (diag.some((p) => p !== parity)) throw new Error(`hidden-figures: shape ${id} mixes diagonal parities`);
  return {
    id,
    family,
    pts,
    edges,
    w: Math.max(...pts.map((p) => p[0])),
    h: Math.max(...pts.map((p) => p[1])),
    area: area2(pts) / 2,
    convex,
    dirs: [...new Set(edges.map((e) => e.dir))],
    diagParity: parity,
  };
}

export const SHAPE_POOL: ShapeDef[] = RAW.map(([id, family, pts]) => makeShape(id, family, pts));
export const SHAPE_BY_ID: ReadonlyMap<string, ShapeDef> = new Map(SHAPE_POOL.map((s) => [s.id, s]));

/** Legend cell size, figure units (every shape's bbox fits with a margin). */
export const LEGEND_UNITS = 5;
