import type { PracticeMode } from '@/shared/exam';

export type Difficulty = 'easy' | 'normal' | 'hard';

export const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};

/** Look-alike decoy kinds: digit reversal (17/71) and single-digit swaps 6/9, 3/8, 1/7. */
export type DecoyType = 'reversal' | 'sixNine' | 'threeEight' | 'oneSeven';

export const DECOY_TYPES: DecoyType[] = ['reversal', 'sixNine', 'threeEight', 'oneSeven'];

export const DECOY_LABEL: Record<DecoyType, { th: string; en: string; example: string }> = {
  reversal: { th: 'สลับหลัก', en: 'Reversal', example: '17 / 71' },
  sixNine: { th: '6 กับ 9', en: '6 / 9', example: '16 / 19' },
  threeEight: { th: '3 กับ 8', en: '3 / 8', example: '13 / 18' },
  oneSeven: { th: '1 กับ 7', en: '1 / 7', example: '41 / 47' },
};

export type FrameKind = 'circle' | 'square' | 'diamond' | 'triangle' | 'pentagon' | 'hexagon';

export type Cell = {
  number: number;
  letter: string;
  /** Number text: right edge x and baseline y (it is drawn text-anchor="end"). */
  numEndX: number;
  numBaseY: number;
  /** Letter text: left edge x and baseline y (drawn text-anchor="start"). */
  letX: number;
  letBaseY: number;
  /** Estimated glyph-box centres and sizes (page units), for the unambiguity check and the review rings. */
  numBox: Box;
  letBox: Box;
  /** The cell's frame figure as an SVG path. */
  frame: string;
};

export type Box = { cx: number; cy: number; w: number; h: number };

export type Decoy = { number: number; type: DecoyType; cellIndex: number };

export type Target = { number: number; cellIndex: number; decoys: Decoy[] };

export type Page = {
  seed: number;
  difficulty: Difficulty;
  width: number;
  height: number;
  /** Number and letter font sizes (page units). */
  numSize: number;
  letSize: number;
  cells: Cell[];
  /** In the order the user is asked. */
  targets: Target[];
  /** Background strokes (SVG path d strings). */
  clutter: string[];
  timeSec: number;
};

export type Settings = {
  difficulty: Difficulty;
  mode: PracticeMode;
};
