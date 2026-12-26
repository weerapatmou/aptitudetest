import type { Pt, Polygon } from '../rotation-puzzle/types';

export type { Pt, Polygon };

export type Difficulty = 'easy' | 'normal' | 'hard';
export type DifficultyOrMixed = Difficulty | 'mixed';

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};

export type JigsawPiece = {
  polygon: Polygon;
  displayCenter: Pt;
  displayRotation: number;
  displayScale: number;
  assembledCenter: Pt;
  assembledRotation: number;
  assembledFlipped: boolean;
  /** In an option: this region matches none of the question pieces (highlighted in review). */
  defective: boolean;
};

export type DistractorKind = 'different-cut' | 'cut-moved' | 'two-cuts-moved';

export type AssembledOption = {
  pieces: JigsawPiece[];
  isCorrect: boolean;
  distractorKind: DistractorKind | 'correct';
  explanation: string;
};

export type JigsawPuzzle = {
  id: string;
  difficulty: Difficulty;
  questionPieces: JigsawPiece[];
  options: AssembledOption[];
  correctIndex: number;
  pieceCount: number;
  targetKind: string;
  targetPolygon: Polygon;
  /** Side of the square viewBox every option is drawn in (target units). */
  viewSide: number;
};

export type Settings = {
  count: number;
  difficulty: DifficultyOrMixed;
  /** Practice (as before) or exam (timed, formula-scored). Absent in old saves = practice. */
  mode?: 'practice' | 'exam';
};

export type SheetResult = {
  puzzle: JigsawPuzzle;
  /** Picked option, or -1. */
  selected: number;
  correct: boolean;
};

export const DISTRACTOR_EXPLANATIONS: Record<DistractorKind | 'correct', string> = {
  correct: '✓ These cut lines make exactly the pieces shown.',
  'different-cut': '✗ A different cut — its regions are not the pieces shown.',
  'cut-moved': '✗ One cut line is shifted — the two regions beside it are the wrong shape.',
  'two-cuts-moved': '✗ Two cut lines are shifted — four regions are the wrong shape.',
};
