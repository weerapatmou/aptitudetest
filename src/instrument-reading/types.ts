import type { PracticeMode } from '@/shared/exam';

export type Difficulty = 'easy' | 'normal' | 'hard';

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};

export type InstrumentKind = 'ai' | 'hi' | 'alt' | 'vsi';

/** Nose attitude category shown in a picture and read from AI pitch + VSI. */
export type PitchCat = 'up' | 'level' | 'down';

/** What the instrument panel shows (true values, degrees / ft / ft·min⁻¹). */
export type PanelState = {
  /** Bank in degrees, + = right wing down (right bank). */
  bank: number;
  /** Pitch in degrees, + = nose up. */
  pitch: number;
  /** Magnetic heading 0–359, clockwise from north. */
  heading: number;
  /** Altitude in feet (shown from Normal up). */
  altitude: number;
  /** Vertical speed in ft/min, + = climb (shown from Normal up). */
  vsi: number;
};

/** One answer picture: the aircraft attitude it is drawn with. */
export type Picture = {
  /** Bank in degrees, + = right bank. */
  bank: number;
  /** Nose attitude category. */
  pitchCat: PitchCat;
  /** Pitch the picture is drawn with (degrees, exaggerated so it can be seen). */
  pitchDeg: number;
  /** Heading the aircraft points, degrees clockwise from north. */
  heading: number;
};

/** Which feature of a picture differs from the instruments. */
export type Dim = 'bank' | 'pitch' | 'heading';

/**
 * How the 4 options were built.
 * - `half`: 2^(3−1) design: every distractor differs in exactly 2 of the 3 features.
 * - `factorial`: 2×2 over two features (the third shared): two distractors differ in
 *   one feature, one in both.
 * - `headings`: all four share bank + pitch and point in four different directions.
 */
export type Design = 'half' | 'factorial' | 'headings';

export type Item = {
  number: number;
  seed: number;
  panel: PanelState;
  instruments: InstrumentKind[];
  options: Picture[];
  correctIndex: number;
  /** Camera elevation (degrees) shared by the four pictures. */
  camElev: number;
  design: Design;
  /** For each option, the features in which it differs from the instruments. */
  diffs: Dim[][];
};

export type Session = {
  seed: number;
  difficulty: Difficulty;
  items: Item[];
};

export type Settings = {
  difficulty: Difficulty;
  questionCount: number;
  mode: PracticeMode;
};
