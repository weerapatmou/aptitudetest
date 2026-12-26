import type { PracticeMode } from '@/shared/exam';

export type Pt = [number, number];

export type Difficulty = 'easy' | 'normal' | 'hard';

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};

export type ShapeDef = {
  kind: string;
  /** Look-alike group; a legend never holds two shapes of one family. */
  family: string;
  /** Outline in figure units, centred on its bounding-box centre. */
  points: Pt[];
  convex: boolean;
};

export type Label = 'A' | 'B' | 'C' | 'D' | 'E';

export type SimpleShape = {
  label: Label;
  def: ShapeDef;
};

export type Segment = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

export type ComplexFigure = {
  /** Every drawn line, in figure units (viewBox = FIGURE_VIEWBOX). */
  segments: Segment[];
  /** The hidden legend shape as placed in this figure (same size and angle as the legend). */
  answerPoints: Pt[];
  frameKind: 'rect' | 'diamond';
  /** Hard only: a non-answer legend shape drawn with some of its edges missing. */
  decoy: { shapeIndex: number; points: Pt[]; drawnEdges: number } | null;
  /** Lines added on top of the frame and the hidden shape's edges. */
  noiseLines: number;
};

export type HiddenQuestion = {
  number: number;
  complexFigure: ComplexFigure;
  correctLabel: Label;
  correctIndex: number;
};

export type HiddenFiguresSession = {
  simpleShapes: SimpleShape[];
  questions: HiddenQuestion[];
  seed: number;
  difficulty: Difficulty;
};

export type Settings = {
  questionCount: number;
  difficulty: Difficulty;
  /** Optional: settings saved before exam mode existed load as practice. */
  mode?: PracticeMode;
};
