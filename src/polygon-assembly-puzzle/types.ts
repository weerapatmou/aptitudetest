import type { Pt, Polygon } from '../rotation-puzzle/types';
import type { PracticeMode } from '@/shared/exam';
import type { Cell, XY } from './generate/lattice';

export type { Pt, Polygon, Cell, XY };

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';
export type DifficultyOrMixed = Difficulty | 'mixed';

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  expert: 'Expert',
};

/**
 * How a wrong set was made from the right one:
 *  - angle:    one piece reshaped so one corner angle changes;
 *  - edge:     one piece reshaped so one edge is a unit longer/shorter (same corners);
 *  - mirror:   one piece replaced by its mirror image (pieces may not be flipped);
 *  - transfer: two pieces re-cut: one loses a triangle, another gains one elsewhere.
 */
export type Fault = 'angle' | 'edge' | 'mirror' | 'transfer';

/** Placement of a drawn piece: centre (stage units, y down) and turn (SVG degrees). */
export type Pose = { x: number; y: number; rot: number };

export type ShownPiece = {
  /** Cells in the piece's own frame (used by the exact checks). */
  cells: Cell[];
  /** Outline about the piece's centroid, screen coordinates. */
  local: XY[];
  /** Pose in the option card. */
  scatter: Pose;
  /** Review pose: its best fit into `slot` on the target. */
  fit: Pose;
  /** Index of the correct piece whose place it is tried in. */
  slot: number;
  /** Set on the near-miss pieces of a wrong set. */
  fault: Fault | null;
};

export type AssemblyOption = {
  pieces: ShownPiece[];
  isCorrect: boolean;
  /** Faults in this set (empty for the answer). */
  faults: Fault[];
  /** Review marks at the best fit (target frame, screen coordinates): uncovered and overhanging triangles. */
  gaps: XY[][];
  overflow: XY[][];
  /** One-line reason shown in the review. */
  explanation: string;
};

export type AssemblyPuzzle = {
  id: string;
  /** Seed that replays exactly this item. */
  seed: number;
  difficulty: Difficulty;
  target: {
    cells: Cell[];
    /** Outline, screen coordinates, centred on the stage origin. */
    outline: XY[];
  };
  /** The correct cut (target frame), one entry per slot. */
  slots: Cell[][];
  /** Options A–E. */
  options: AssemblyOption[];
  correctIndex: number;
  /** Half the side of the square every card draws (lattice units): one scale per item. */
  stageHalf: number;
  /** Turn-invariant key of the target (repeat detection). */
  targetKey: string;
};

export type Settings = {
  count: number;
  difficulty: DifficultyOrMixed;
  mode: PracticeMode;
};

export type SheetResult = {
  puzzle: AssemblyPuzzle;
  selected: number | null;
  correct: boolean;
};

/**
 * Legacy record still produced by the frozen `generate/slice.ts`
 * (`makeCorrectPieces`), which the Jigsaw module imports. Not used by the
 * form board itself.
 */
export type ScatteredPiece = {
  polygon: Polygon;
  scatterCenter: Pt;
  scatterRotation: number;
  scatterFlipped: boolean;
  scatterScale: number;
  assembledCenter: Pt;
  assembledRotation: number;
  assembledFlipped: boolean;
  defective: boolean;
  alteration?: string;
  highlightEdge?: [Pt, Pt];
};
