import type { Difficulty } from './types';
import type { TargetKind } from './generate/target';
import { CONCAVE_KINDS, CONVEX_KINDS, HOUSE_TRAP_KINDS, LT_KINDS } from './generate/target';

/**
 * Per-level ladder. Difficulty rises along the skill being tested — mentally
 * turning/flipping pieces and judging whether their sizes, edges and angles
 * fit the silhouette:
 *   - more pieces, and more complex (concave) silhouettes;
 *   - pieces scattered at any angle instead of nearly upright;
 *   - more flipped pieces to un-flip (Mirror OK mode);
 *   - smaller (but still clearly visible) defects in the wrong sets.
 */
export type AssemblySpec = {
  pieces: number;
  targetKinds: readonly TargetKind[];
  /** Scatter rotation range in degrees around the assembled orientation. */
  scatterRotation: number;
  /** Number of pieces shown flipped in EVERY option (Mirror OK mode only). */
  flips: readonly [number, number];
  /** Wrong-size piece: relative scale change (±). */
  scale: number;
  /** Wrong edge: relative length change of one edge. */
  edge: number;
  /** Wrong angle: degrees one corner is opened/closed by. */
  angle: number;
  /** Scatter area side as a multiple of the target's larger side. */
  stageFactor: number;
  /** Target silhouette is scaled by this before slicing (keeps pieces chunky). */
  targetScale: number;
};

export const ASSEMBLY_SPEC: Record<Difficulty, AssemblySpec> = {
  easy: {
    pieces: 3,
    targetKinds: CONVEX_KINDS,
    scatterRotation: 45,
    flips: [0, 0],
    scale: 0.25,
    edge: 0.30,
    angle: 25,
    stageFactor: 1.7,
    targetScale: 1,
  },
  medium: {
    pieces: 4,
    targetKinds: [...CONVEX_KINDS, ...HOUSE_TRAP_KINDS],
    scatterRotation: 180,
    flips: [1, 1],
    scale: 0.20,
    edge: 0.25,
    angle: 20,
    stageFactor: 1.7,
    targetScale: 1.05,
  },
  hard: {
    pieces: 5,
    targetKinds: [...CONVEX_KINDS, ...HOUSE_TRAP_KINDS, ...LT_KINDS],
    scatterRotation: 180,
    flips: [1, 2],
    scale: 0.15,
    edge: 0.20,
    angle: 15,
    stageFactor: 2.1,
    targetScale: 1.2,
  },
  expert: {
    pieces: 6,
    targetKinds: [...CONVEX_KINDS, ...HOUSE_TRAP_KINDS, ...LT_KINDS, ...CONCAVE_KINDS],
    scatterRotation: 180,
    flips: [2, 2],
    scale: 0.12,
    edge: 0.15,
    angle: 12,
    stageFactor: 2.1,
    targetScale: 1.35,
  },
};

/** Option cards are at least this many px wide on a phone (the `--svg-slot` minimum). */
export const MIN_SLOT_PX = 208;
/** A wrong feature must be at least this many rendered px. */
export const MIN_FEATURE_PX = 6;
/** Mirror-trap pieces must differ from their mirror image by this fraction of their diameter. */
export const CHIRAL_TRAP = 0.10;
/** Pieces flipped in Mirror OK mode must be at least this chiral (else the flip is invisible). */
export const CHIRAL_FLIP = 0.08;
/** Every altered piece differs from the original by at least this fraction of its diameter. */
export const MIN_SHAPE_DIFF = 0.06;
