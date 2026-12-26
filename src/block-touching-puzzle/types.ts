import type { PracticeMode } from '@/shared/exam';

/** A 2D screen point (SVG user units: one brick unit ≈ 1). */
export type Pt = { x: number; y: number };

/** An integer cell coordinate; z is up. */
export type Vec3 = { x: number; y: number; z: number };

/** The long axis of a brick. Bricks always lie flat, so it is x or y. */
export type Axis = 'x' | 'y';

/** Every brick is 3 × 1 × 1. */
export const BRICK_LEN = 3;

/**
 * One 3×1×1 brick of the woodpile. `origin` is its min-corner cell; it fills
 * `origin + i·axis` for i = 0, 1, 2.
 */
export type Brick = {
  id: number;
  origin: Vec3;
  axis: Axis;
  /** Targets are lettered 'A', 'B', …; the other bricks get '1', '2', … (shown in review). */
  label: string;
  /** Is this one of the bricks the solver is asked about? */
  target: boolean;
  /** Label centre on the brick's largest visible face (screen units). */
  labelAt: Pt;
  /** Radius of the largest circle around `labelAt` that stays on that face. */
  labelRoom: number;
  /** Answer key: ids of the bricks this one touches face-to-face. */
  touching: number[];
};

/**
 * Orthographic camera. `az` turns the view about the vertical axis (0 = looking
 * straight at the −y side), `el` is the angle above the horizon. Both radians.
 */
export type Camera = { az: number; el: number };

export type Difficulty = 'easy' | 'normal' | 'hard';
export type DifficultyOrMixed = Difficulty | 'mixed';

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};

export type Puzzle = {
  id: string;
  bricks: Brick[];
  difficulty: Difficulty;
  camera: Camera;
  /** Number of layers in the pile. */
  layers: number;
  /** Floor grid rectangle (cells, inclusive min / exclusive max). */
  floor: { x0: number; y0: number; x1: number; y1: number };
  /** SVG viewBox of the figure (pile + floor + margin). */
  viewBox: string;
};

export type Settings = {
  count: number;
  difficulty: DifficultyOrMixed;
  /** Older saved settings have no mode: treat as practice. */
  mode?: PracticeMode;
};

export type SheetResult = {
  puzzle: Puzzle;
  /** target label → value entered (null = left blank). */
  selected: Record<string, number | null>;
  /** Per-target correctness. */
  perLabel: Record<string, boolean>;
  /** Targets answered correctly; each brick scores on its own. */
  correctBlocks: number;
  /** Targets answered (not blank). */
  answeredBlocks: number;
  /** Targets in this figure. */
  totalBlocks: number;
};
