/** A unit cube cell on the 3D integer lattice. */
export type Cell = { x: number; y: number; z: number };

/** A 3D solid as a set of occupied unit cells (a polycube). */
export type Polycube = Cell[];

export type Difficulty = 'easy' | 'normal' | 'hard';
export type DifficultyOrMixed = Difficulty | 'mixed';

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};

/** How a distractor fails to be a pure rotation of the reference solid. */
export type DistractorKind =
  | 'correct'
  | 'mirror' // reflected (chiral) copy — only matches if flipped, not rotated
  | 'moved-block' // one cell relocated → same count, different shape
  | 'two-moves' // two cells relocated → same count, different shape
  | 'added-block' // one extra cell (easy only — countable)
  | 'removed-block'; // one cell fewer (easy only — countable)

export const DISTRACTOR_EXPLANATION: Record<Exclude<DistractorKind, 'correct'>, string> = {
  mirror: 'a mirror image — it would only match if flipped, not just rotated.',
  'moved-block': 'one block (highlighted) sits in a different place — a different shape, not a rotation.',
  'two-moves': 'two blocks (highlighted) have moved — same number of blocks, but a different shape.',
  'added-block': 'it has an extra block (highlighted) — a different shape, not a rotation.',
  'removed-block': 'it is missing a block — a different shape, not a rotation.',
};

/** How far the correct choice is turned from the reference (the easiest way). */
export type RotationClass = 'identity' | 'face90' | 'face180' | 'vertex120' | 'edge180';

export const ROTATION_EXPLANATION: Record<RotationClass, string> = {
  identity: 'the same block in the same pose.',
  face90: 'the same block, turned a quarter turn (90°) about one axis.',
  face180: 'the same block, turned a half turn (180°) about one axis.',
  vertex120: 'the same block, turned twice — 90° about one axis, then 90° about another.',
  edge180: 'the same block after a compound turn — 90° about one axis and 180° about another.',
};

export type Choice = {
  /** The solid as drawn (already in its display orientation). */
  solid: Polycube;
  isCorrect: boolean;
  kind: DistractorKind;
  /** Short reason shown on reveal. */
  explanation: string;
  /**
   * Cells of `solid` (display coords) that are not where the original has them
   * under the best alignment — highlighted in the review. Empty for the correct
   * choice, mirrors and removed-block.
   */
  changed: Cell[];
};

export type Puzzle = {
  id: string;
  /** The reference solid shown at the top of the question (display orientation). */
  reference: Polycube;
  /** The easiest rotation that turns the reference into the correct choice. */
  rotation: RotationClass;
  /** Exactly 5 choices (A–E), shuffled. */
  choices: Choice[];
  correctIndex: number;
  difficulty: Difficulty;
  /** Shared SVG viewBox sized from the union of all projected bounds. */
  viewBox: string;
  /**
   * Rotation-canonical key of the base solid (24-rotation normalized; mirrors
   * NOT folded). Identifies the underlying chiral pattern for session anti-repeat.
   */
  baseKey: string;
};

export type Settings = {
  count: number;
  difficulty: DifficultyOrMixed;
};

export type SheetResult = {
  puzzle: Puzzle;
  /** Choice index the solver selected, or null if unanswered. */
  selected: number | null;
  correct: boolean;
};
