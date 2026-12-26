import type { PracticeMode } from '@/shared/exam';

import type { Pt } from '../rotation-puzzle/types';

export type { Pt };

/** A single unit cube cell on the integer lattice. x→right-back, y→left-back, z→up. */
export type Cell = { x: number; y: number; z: number };

export type Difficulty = 'easy' | 'normal' | 'hard';
export type DifficultyOrMixed = Difficulty | 'mixed';

/** The structural family an arrangement was built from (used for anti-repeat signatures). */
export type Archetype =
  | 'box'
  | 'staircase'
  | 'pyramid'
  | 'tower-on-box'
  | 'l-prism'
  | 'frame'
  | 'well'
  | 'plus'
  | 'u-shape'
  | 'two-towers'
  | 't-prism'
  | 'step-pyramid'
  | 'stepped-l'
  | 'tunnel'
  | 'zigzag-ridge'
  | 'double-well'
  | 'pinwheel'
  // easy
  | 'checkerboard'
  | 'chevron'
  | 'double-stair'
  | 'wall-pair'
  // normal
  | 'spine'
  | 'h-prism'
  | 'crown'
  | 'trench'
  | 'ridge-valley'
  | 'corner-step'
  | 'two-ridges'
  // hard
  | 'battlement'
  | 'tri-tower'
  | 'diamond-mound'
  | 'wave'
  | 'diagonal-split'
  // pdf-inspired shapes
  | 'x-cross'
  | 's-shape'
  | 'arrow'
  | 'diamond-prism'
  // a stack that steps down toward the viewer (random monotone terraces)
  | 'terrace';

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};

/**
 * A stack of cubes described by a heightmap. Every column is filled from the
 * ground (z=0) up to its height, so the arrangement is always "support-valid":
 * no floating cubes, and the only hidden cubes are those needed to support what
 * you can see.
 */
export type Arrangement = {
  /** The structural family this stack was built from. */
  archetype: Archetype;
  cols: number; // footprint width (x)
  rows: number; // footprint depth (y)
  /** height[x][y] ≥ 0 — number of cubes stacked in that column. */
  height: number[][];
  /** Materialized occupied cells (visible + hidden). */
  cells: Cell[];
  /** Total cube count = cells.length. This is the answer. */
  total: number;
};

/** How a wrong count is wrong. */
export type DistractorKind =
  | 'correct'
  | 'visible-only' // forgot the hidden support cubes (the classic trap)
  | 'missed-back-column' // skipped the tall column at the back corner
  | 'double-counted-corner' // counted the front corner column on both faces
  | 'top-layer-twice' // counted the top layer again
  | 'off-by-one'
  | 'near-miss'; // a nearby miscount

export type Choice = {
  value: number;
  isCorrect: boolean;
  kind: DistractorKind;
  /** Short reason shown on reveal. */
  rationale: string;
};

export type Puzzle = {
  id: string;
  arrangement: Arrangement;
  /** Always exactly 4 choices (a, b, c, d), shuffled. */
  choices: Choice[];
  correctIndex: number;
  difficulty: Difficulty;
  /** Shared viewBox computed from the isometric projection bounds. */
  viewBox: string;
};

export type Settings = {
  count: number;
  difficulty: DifficultyOrMixed;
  /** Optional: settings saved before exam mode existed load as practice. */
  mode?: PracticeMode;
};

export type SheetResult = {
  puzzle: Puzzle;
  /** Choice index the solver selected, or null if unanswered. */
  selected: number | null;
  correct: boolean;
};
