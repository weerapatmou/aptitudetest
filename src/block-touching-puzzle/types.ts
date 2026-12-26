import type { Pt } from '../rotation-puzzle/types';

export type { Pt };

/** A cell coordinate / box dimension in the 3D integer grid. */
export type Vec3 = { x: number; y: number; z: number };

/**
 * One block in the arrangement. All blocks in a single puzzle are congruent
 * (same `size`, possibly reoriented along a different axis), placed on an
 * integer grid of unit cells with `origin` as the min-corner cell.
 */
export type Block = {
  id: number;
  /** Targets are lettered 'A', 'B', …; the other blocks get '1', '2', … (shown in review). */
  label: string;
  /** Is this one of the blocks the solver is asked about? */
  target: boolean;
  /** Label position: centre of the block's best fully visible unit face (screen units). */
  labelAt: Pt;
  origin: Vec3; // min-corner cell
  size: Vec3; // box dimensions in cells
  /** Answer key: how many of the block's 6 faces touch another block (0–6). */
  touchingFaces: number;
};

export type Difficulty = 'easy' | 'normal' | 'hard';
export type DifficultyOrMixed = Difficulty | 'mixed';

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};

export type Puzzle = {
  id: string;
  /** All blocks in the figure (rendered by exact per-tile visibility, order irrelevant). */
  blocks: Block[];
  difficulty: Difficulty;
  /** Shared SVG viewBox computed from all projected box corners. */
  viewBox: string;
};

export type Settings = {
  count: number;
  difficulty: DifficultyOrMixed;
};

export type SheetResult = {
  puzzle: Puzzle;
  /** target label → value the solver entered (null = left blank). */
  selected: Record<string, number | null>;
  /** True only if every target's entered value equals its `touchingFaces`. */
  correct: boolean;
  /** Per-target correctness, for the reveal panel. */
  perLabel: Record<string, boolean>;
  /** Targets answered correctly — each block scores on its own. */
  correctBlocks: number;
  /** Targets in this figure. */
  totalBlocks: number;
};
