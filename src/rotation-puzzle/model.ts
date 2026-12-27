// Rotation Test (2D mental rotation, rotation vs mirror) — data model.
//
// The old `types.ts` stays in place (other modules import its shared types);
// everything the rebuilt test uses lives here.

import type { Cell, Change, Shape } from './generate/poly';
import type { PracticeMode } from '@/shared/exam';

export type Level = 'easy' | 'normal' | 'hard' | 'expert';
export type LevelOrMixed = Level | 'mixed';

export const LEVEL_IDS: readonly Level[] = ['easy', 'normal', 'hard', 'expert'];

export const LEVEL_LABEL: Record<Level, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
  expert: 'Expert',
};

/**
 * How an option relates to the reference figure:
 *  - correct: the reference, turned;
 *  - mirror: the reference's mirror image, turned;
 *  - variant: the reference with one change (a corner cell or a landmark moved), turned;
 *  - mirror-variant: the mirror image of such a variant, turned.
 */
export type OptionKind = 'correct' | 'mirror' | 'variant' | 'mirror-variant';

/**
 * How a figure is drawn: its base lattice shape, centred on its own centroid,
 * optionally reflected (x → −x) and then turned `rotation` degrees
 * counter-clockwise.
 */
export type Display = {
  rotation: number;
  mirrored: boolean;
};

export type Option = {
  kind: OptionKind;
  /**
   * Base lattice shape (unreflected): the reference itself for correct and
   * mirror, the changed copy for variants. `display.mirrored` reflects it.
   */
  base: Shape;
  display: Display;
  isCorrect: boolean;
  /**
   * How far the option LOOKS turned from the reference: the turn at which
   * the reference best covers the drawn option (see `bestFit`), degrees, CCW
   * positive, in (−180, 180]. For the answer it is exactly its rotation; for
   * a mirror image it is wherever the outlines match best. Every option's
   * |turn| lies in the level's band.
   */
  turn: number;
  /**
   * Mirror-family options: the reflection axis in the option's drawn frame
   * (degrees, through the drawn centroid). Flipping the drawing across it
   * gives the base shape turned by `turn` — the reference itself for a plain
   * mirror.
   */
  axis: number | null;
  /** Variants: what was changed, in base-lattice coordinates. */
  change: Change | null;
  explanation: string;
};

export type Puzzle = {
  id: string;
  /** Seed that replays exactly this item. */
  seed: number;
  level: Level;
  reference: Shape;
  /** Exactly 4 options (A–D). */
  options: Option[];
  correctIndex: number;
  /** Half-size of the square drawing box in cell units — one scale for the whole item. */
  extent: number;
  /** Rotation key of the reference (mirror images differ). */
  shapeKey: string;
};

export type Settings = {
  count: number;
  difficulty: LevelOrMixed;
  /** Practice (per-item feedback) or exam (timed sheet, formula score). */
  testMode?: PracticeMode;
};

export type SheetResult = {
  puzzle: Puzzle;
  /** Option index chosen, or null when left blank. */
  selected: number | null;
  correct: boolean;
};

export type { Cell, Change, Shape };
