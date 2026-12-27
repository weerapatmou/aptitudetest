import type { PracticeMode } from '@/shared/exam';
import type { P, Seg } from './generate/lattice';
import type { ShapeDef } from './generate/shapes';

export type Difficulty = 'easy' | 'normal' | 'hard';

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};

export type Label = 'A' | 'B' | 'C' | 'D' | 'E';
export const LABELS: readonly Label[] = ['A', 'B', 'C', 'D', 'E'];

export type { ShapeDef };

/** Where a legend shape comes closest to fitting (translation of its outline). */
export type NearPlacement = {
  t: P;
  /** Per edge of the shape: fully drawn. */
  covered: boolean[];
  coveredCount: number;
  /** Per edge: undrawn length, figure units. */
  missing: number[];
};

export type HiddenItem = {
  /** Seed that replays exactly this figure (with the session's legend). */
  seed: number;
  difficulty: Difficulty;
  /** Figure box, lattice units ([0, size]²). */
  size: number;
  /** Outer frame polygon. */
  frame: P[];
  /** Every drawn line (frame included), merged per lattice line. */
  segments: Seg[];
  answerIndex: number;
  /** Translation of the answer shape (its only fit). */
  answerAt: P;
  /**
   * Per legend shape: its closest placement inside the frame. For the answer
   * this is the fit itself; for a wrong shape at most n − 1 edges are drawn.
   */
  near: NearPlacement[];
  stats: {
    /** Target edges whose line runs on past at least one corner. */
    continued: number;
    /** Lines drawn across the target's interior. */
    crossings: number;
    /** Closed decoy regions sharing part of a target edge. */
    regions: number;
    /** Wrong legend shapes with every edge but one drawn somewhere. */
    nearMisses: number;
    /** Distinct lattice lines drawn (frame included). */
    lines: number;
    /** Side of the largest square of unit cells no line touches (spread of the drawing). */
    emptiest: number;
  };
};

export type HiddenSession = {
  legend: ShapeDef[];
  items: HiddenItem[];
  seed: number;
  difficulty: Difficulty;
};

export type Settings = {
  questionCount: number;
  difficulty: Difficulty;
  /** Optional: settings saved before exam mode existed load as practice. */
  mode?: PracticeMode;
};
