import type { Difficulty, DistractorKind } from '../types';

/**
 * Rotation Test — per-level item specification.
 *
 * Difficulty rises along the skill being tested (mental rotation): larger
 * angles, more elements whose layout must be carried through the rotation,
 * and harder-to-reject distractors (several mirrors, an element turned on its
 * own). Every option is shown at its own angle, so options cannot be compared
 * with each other "for free" — each must be mentally rotated.
 */
export type LevelSpec = {
  /** |θ| range (degrees) for the correct option. */
  theta: [number, number];
  /** |θ| range for the wrong options (wider, so four angles fit ≥ minSeparation apart). */
  distractorTheta: [number, number];
  /** Minimum circular distance between any two options' angles. */
  minSeparation: number;
  /** Number of internal elements. */
  elements: number;
  /** Element size range (viewBox units; the figure spans ~±75). */
  elementSize: [number, number];
  /**
   * The three wrong options. 'mirror-swap' is the mirror image of the swap
   * option, giving a balanced 2×2 design (rotation/mirror × layout/swapped),
   * so no two options are rotations of each other and no option is the
   * "consensus" of the others.
   */
  distractors: [DistractorRecipe, DistractorRecipe, DistractorRecipe];
  /** Whole-figure rotation-invariant chirality, as a fraction of the bbox diagonal. */
  chirality: number;
  /** Minimum number of handed (chiral) internal elements. */
  minHanded: number;
  /** Self-rotation range (degrees) for the "turned on its own" distractor. */
  innerTurn: [number, number];
};

export type DistractorRecipe = Extract<
  DistractorKind,
  'mirror' | 'mirror-swap' | 'swap' | 'shift' | 'kind-changed' | 'inner-rotated'
>;

export const LEVEL_SPEC: Record<Difficulty, LevelSpec> = {
  easy: {
    theta: [30, 75],
    distractorTheta: [30, 120],
    minSeparation: 25,
    elements: 2,
    elementSize: [24, 30],
    distractors: ['mirror', 'shift', 'kind-changed'],
    chirality: 0.20,
    minHanded: 0,
    innerTurn: [60, 120],
  },
  medium: {
    theta: [60, 120],
    distractorTheta: [45, 150],
    minSeparation: 25,
    elements: 3,
    elementSize: [22, 28],
    distractors: ['mirror', 'swap', 'inner-rotated'],
    chirality: 0.15,
    minHanded: 1,
    innerTurn: [60, 120],
  },
  hard: {
    theta: [100, 160],
    distractorTheta: [80, 180],
    minSeparation: 25,
    elements: 3,
    elementSize: [22, 28],
    distractors: ['mirror', 'mirror-swap', 'swap'],
    chirality: 0.12,
    minHanded: 1,
    innerTurn: [60, 120],
  },
  expert: {
    theta: [120, 180],
    distractorTheta: [100, 180],
    minSeparation: 25,
    elements: 4,
    elementSize: [22, 26],
    distractors: ['mirror', 'swap', 'inner-rotated'],
    chirality: 0.12,
    minHanded: 2,
    innerTurn: [90, 150],
  },
};

/** Minimum visible difference (viewBox units) between a wrong option and every rotation of the original. ≈ 6 px on a phone card. */
export const MIN_VISIBLE = 9;

/** Gap kept between an element and the outline / another element (units). */
export const EDGE_GAP = 4;
export const PAIR_GAP = 8;

/** One-line summary shown under the difficulty chips. */
export function levelBlurb(d: Difficulty): string {
  const s = LEVEL_SPEC[d];
  const names: Record<DistractorRecipe, string> = {
    mirror: 'mirror',
    'mirror-swap': 'mirror + swap',
    swap: 'swapped pair',
    shift: 'moved element',
    'kind-changed': 'changed shape',
    'inner-rotated': 'element turned',
  };
  return `${s.theta[0]}–${s.theta[1]}° · ${s.elements} elements · traps: ${s.distractors.map((r) => names[r]).join(', ')}`;
}
