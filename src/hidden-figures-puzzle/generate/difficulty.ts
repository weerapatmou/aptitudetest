import type { Difficulty } from '../types';

/**
 * Per-level spec. Difficulty grows along the skill being tested — disembedding
 * a simple outline from a field of lines — not by changing the shape's size or
 * angle (that is fixed, as in the Gottschaldt / Embedded Figures test):
 *
 * | Level  | Shapes (vertices) | Frame          | Noise lines              | Camouflage                                   |
 * |--------|-------------------|----------------|--------------------------|----------------------------------------------|
 * | Easy   | 3–4               | rectangle      | 1–2                      | none; half the edges stop at the corners     |
 * | Normal | 4–6               | rect / diamond | 3–4 (1 parallel to edge) | one hidden edge on the frame; borrowed angles |
 * | Hard   | 5–8 incl. concave | diamond / rect | 5–7 (1 parallel, decoy)  | a decoy legend shape with 60–80 % of edges;  |
 * |        |                   |                |                          | every hidden edge runs on into other lines    |
 */
export type LevelSpec = {
  /** Vertex-count range of the legend shapes (every legend shape can be the answer). */
  vertices: [number, number];
  /** Frame kinds to choose from. */
  frames: Array<'rect' | 'diamond'>;
  /** Total noise lines (decoy edges included), inclusive range. */
  noise: [number, number];
  /** Noise lines drawn parallel to a hidden edge. */
  parallelNoise: number;
  /** Chance a random noise line borrows the direction of a non-answer legend edge. */
  borrowAngleP: number;
  /** Put one hidden edge on the frame when the shape allows it (rect frame). */
  frameCollinearP: number;
  /** Fraction of a decoy legend shape's edges drawn; null = no decoy. */
  decoyEdges: [number, number] | null;
  /** How each hidden edge is drawn: through to the frame, on to the next line, or corner to corner. */
  hiddenMode: { chord: number; extend: number; plain: number };
  /** Clearance between the hidden shape and the frame. */
  margin: [number, number];
  /** Legend: some side count must be shared by at least this many shapes (0 = no rule). */
  minSharedSides: number;
  /** Legend: at most this many shapes with a side count no other shape has. */
  maxSingletonSides: number;
  /** Legend: at least this many concave shapes. */
  minConcave: number;
};

export const LEVELS: Record<Difficulty, LevelSpec> = {
  easy: {
    vertices: [3, 4],
    frames: ['rect'],
    noise: [1, 2],
    parallelNoise: 0,
    borrowAngleP: 0,
    frameCollinearP: 0,
    decoyEdges: null,
    hiddenMode: { chord: 0.5, extend: 0, plain: 0.5 },
    margin: [10, 24],
    minSharedSides: 0,
    maxSingletonSides: 5,
    minConcave: 0,
  },
  normal: {
    vertices: [4, 6],
    frames: ['rect', 'diamond'],
    noise: [3, 4],
    parallelNoise: 1,
    borrowAngleP: 0.5,
    frameCollinearP: 0.75,
    decoyEdges: null,
    hiddenMode: { chord: 0.7, extend: 0.3, plain: 0 },
    margin: [12, 34],
    minSharedSides: 2,
    maxSingletonSides: 1,
    minConcave: 0,
  },
  hard: {
    vertices: [5, 8],
    frames: ['diamond', 'rect'],
    noise: [5, 7],
    parallelNoise: 1,
    borrowAngleP: 0.6,
    frameCollinearP: 0.5,
    decoyEdges: [0.6, 0.8],
    hiddenMode: { chord: 0.6, extend: 0.4, plain: 0 },
    margin: [14, 44],
    minSharedSides: 2,
    maxSingletonSides: 1,
    minConcave: 2,
  },
};

export const DIFFICULTY_HINT: Record<Difficulty, string> = {
  easy: 'Triangles and quadrilaterals in a plain frame, 1–2 extra lines.',
  normal: 'Up to six sides; an edge may hide on the frame, 3–4 extra lines.',
  hard: 'Concave shapes, 5–7 extra lines and a half-drawn decoy shape.',
};
