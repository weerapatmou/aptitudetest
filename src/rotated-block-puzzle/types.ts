import type { Arm, Cell } from './generate/figure';
import type { Quat, Vec3 } from './generate/vec';
import type { AxisKind } from './difficulty';
import type { PracticeMode } from '@/shared/exam';

export type Difficulty = 'easy' | 'normal' | 'hard';
export type DifficultyOrMixed = Difficulty | 'mixed';

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};

/**
 * How an option relates to the reference figure:
 *  - correct: the same figure, turned;
 *  - mirror: its mirror image;
 *  - bend / swap / move: one structural change (an arm turns another way, two
 *    arm lengths swapped, the end arm moved to the other end);
 *  - mirror-bend / mirror-swap / mirror-move: the mirror image with that change.
 */
export type OptionKind = 'correct' | 'mirror' | 'bend' | 'swap' | 'move' | 'mirror-bend' | 'mirror-swap' | 'mirror-move';

/** The rotation that takes the reference pose to an option's displayed pose. */
export type Turn = {
  /** Unit axis in view space (x right, y up, z towards the viewer). */
  axis: Vec3;
  /** Degrees, inside the level's band. */
  angleDeg: number;
  axisKind: AxisKind;
};

export type Figure = {
  arms: Arm[];
  /** Cubes in chain order. */
  cells: Cell[];
  /** Display pose (applied about the centroid of the cube centres). */
  pose: Quat;
};

export type Option = Figure & {
  kind: OptionKind;
  /**
   * 'F': built from the reference figure (cells share its frame); 'M': built
   * from its mirror image (cells are the reference's reflected in x = 0).
   */
  family: 'F' | 'M';
  isCorrect: boolean;
  turn: Turn;
  /**
   * For mirror-family options: view-space normal of the plane (through the
   * figure's centre, in the displayed pose) that reflects this option into
   * the reference turned by `turn`.
   */
  mirrorNormal: Vec3 | null;
  /** Cube indices that differ from the reference under the best alignment (review highlight). */
  changed: number[];
  explanation: string;
};

export type Puzzle = {
  id: string;
  /** Seed that replays exactly this item. */
  seed: number;
  difficulty: Difficulty;
  reference: Figure;
  /** Exactly 4 options (A–D). */
  options: Option[];
  correctIndex: number;
  /** Half-size of the shared square drawing box, in cube units (one scale per item). */
  extent: number;
  /** Rotation key of the reference shape (mirror images differ). */
  shapeKey: string;
  /** Rotation keys of the distractors, sorted. */
  distractorKeys: string[];
};

export type Settings = {
  count: number;
  difficulty: DifficultyOrMixed;
  mode?: PracticeMode;
};

export type SheetResult = {
  puzzle: Puzzle;
  /** Option index chosen, or null when left blank. */
  selected: number | null;
  correct: boolean;
};
