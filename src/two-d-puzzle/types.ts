import type { PracticeMode } from '@/shared/exam';
import type { Pt, Quarter } from './generate/lattice';

export type { Pt, Quarter };
export type Polygon = Pt[];

export type Difficulty = 'easy' | 'normal' | 'hard';
export type DifficultyOrMixed = Difficulty | 'mixed';

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};

/**
 * How an option relates to the gap:
 *  - correct: the gap's own shape (or, on Hard, the two pieces that tile it);
 *  - mirror: its mirror image;
 *  - move: one cell moved (a notch/step shifted, an edge one unit too long and
 *    another too short);
 *  - scale: the right shape at the wrong size (Easy only);
 *  - mirror-move / mirror-scale: both.
 */
export type PieceKind = 'correct' | 'mirror' | 'move' | 'scale' | 'mirror-move' | 'mirror-scale';

export type OptionPiece = {
  kind: PieceKind;
  /** The piece in its own lattice frame (normalized); null for a scaled piece. */
  shape: Quarter[] | null;
  /** Outline as drawn in the option card (rotated, positioned; card units, origin = card centre). */
  shown: Polygon;
  /** Clockwise display turn, degrees in [0, 360). */
  angle: number;
  /** Linear size factor (1 except for the wrong-size near-miss). */
  scale: number;
  /**
   * Where the review lays this piece over the gap (plate coordinates): the
   * true place for a correct piece, else the best-overlapping placement.
   */
  overlay: Polygon;
  /** Lattice version of `overlay` (null for a scaled piece). */
  overlayShape: Quarter[] | null;
  /** Moved-cell distance for a 'move' near-miss (Manhattan, cells). */
  moveDist?: number;
};

export type Option = {
  pieces: OptionPiece[];
  isCorrect: boolean;
  explanation: string;
};

export type Puzzle = {
  id: string;
  /** Seed that replays exactly this item. */
  seed: number;
  difficulty: Difficulty;
  /** The plate with the gap cut out (plate coordinates, lattice). */
  plate: Quarter[];
  /** The gap (plate coordinates, lattice). */
  gap: Quarter[];
  /** Outlines for drawing (plate coordinates). */
  platePoly: Polygon;
  gapPoly: Polygon;
  /** Outer rectangle of the plate (the dashed line closes the gap's mouth). */
  frame: { x: number; y: number; w: number; h: number };
  /** Unit vector pointing out of the gap's mouth. */
  mouthOut: Pt;
  /** On Hard: the gap split into the two correct pieces (plate coordinates). */
  parts: Quarter[][];
  /** Exactly 4 options (A–D). */
  options: Option[];
  correctIndex: number;
  /** Side of the shared square drawing box, in units (one scale per item). */
  extent: number;
  /** Rotation key of the gap (mirror images differ). */
  gapKey: string;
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
