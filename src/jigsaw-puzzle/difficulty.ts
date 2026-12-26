import type { Difficulty } from './types';
import type { TargetKind } from '../polygon-assembly-puzzle/generate/target';
import {
  CONCAVE_KINDS,
  CONVEX_KINDS,
  HOUSE_TRAP_KINDS,
  LT_KINDS,
} from '../polygon-assembly-puzzle/generate/target';

/**
 * Jigsaw ladder. The skill is matching loose, turned pieces to the regions of
 * a cut-up outline. Harder levels add pieces and make the wrong cut patterns
 * closer to the right one (a single shifted cut instead of a whole new cut).
 *
 * Two checks on every wrong option:
 *  - `minShift`: in the option card, its cut lines sit at least this far
 *    (Hausdorff, target units) from the correct cut lines — the visible change;
 *  - `minShapeDiff`: rotation-invariant piece-set distance (pieces may be turned,
 *    not flipped): the best one-to-one matching of its regions to the question
 *    pieces leaves some region at least this far off. This is the answer key's
 *    "only one option fits" guarantee, and it stays ≥ 6 px on screen.
 */
export type JigsawSpec = {
  pieces: number;
  targetKinds: readonly TargetKind[];
  /** 'fresh': wrong options are completely different cuts. 'move': one/two cuts shifted. */
  distractor: 'fresh' | 'move';
  /** Cut shift as a fraction of the target's larger side (move mode). */
  move: readonly [number, number];
  /** Minimum in-place displacement of the wrong cut lines (target units). */
  minShift: number;
  /** Minimum rotation-invariant piece-set distance of a wrong option (target units). */
  minShapeDiff: number;
  /** Target scale before slicing (keeps pieces chunky as the count rises). */
  targetScale: number;
};

export const JIGSAW_SPEC: Record<Difficulty, JigsawSpec> = {
  easy: {
    pieces: 3,
    targetKinds: CONVEX_KINDS,
    distractor: 'fresh',
    move: [0, 0],
    minShift: 12,
    minShapeDiff: 8,
    targetScale: 1,
  },
  normal: {
    pieces: 4,
    targetKinds: [...CONVEX_KINDS, ...HOUSE_TRAP_KINDS, ...LT_KINDS],
    distractor: 'move',
    move: [0.20, 0.30],
    minShift: 12,
    minShapeDiff: 6,
    targetScale: 1.05,
  },
  hard: {
    pieces: 5,
    targetKinds: [...CONVEX_KINDS, ...HOUSE_TRAP_KINDS, ...LT_KINDS, ...CONCAVE_KINDS],
    distractor: 'move',
    move: [0.12, 0.18],
    minShift: 8,
    minShapeDiff: 4,
    targetScale: 1.2,
  },
};

/** Padding (fraction of the target's larger side) around the outline in option cards. */
export const OPTION_PAD = 0.05;
