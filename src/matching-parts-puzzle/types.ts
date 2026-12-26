import type { Pt, Polygon } from '../rotation-puzzle/types';

export type { Pt, Polygon };

export type ReferenceShapeKind =
  | 'hexagon'
  | 'square'
  | 'circle'
  | 'oval'
  | 'kite'
  | 'triangle'
  | 'pentagon'
  | 'parallelogram'
  | 'octagon'
  | 'trapezoid';

export const REFERENCE_KINDS: readonly ReferenceShapeKind[] = [
  'hexagon',
  'square',
  'circle',
  'oval',
  'kite',
  'triangle',
  'pentagon',
  'parallelogram',
  'octagon',
  'trapezoid',
] as const;

export type ReferenceShape = {
  kind: ReferenceShapeKind;
  polygon: Polygon;
};

export type CutStrategy = 'straight-chord' | 'polyline';

export type BoundaryPoint = {
  pt: Pt;
  edgeIdx: number;
  edgeT: number;
};

export type Cut = {
  strategy: CutStrategy;
  bp1: BoundaryPoint;
  bp2: BoundaryPoint;
  cutPath: Pt[];
};

export type Piece = {
  /**
   * Polygon in the reference shape's local (centered-on-origin) coords: where
   * the piece sits when snapped into the reference. For a faulty piece this is
   * its best-attempt position, so the review shows the gap / overlap / size
   * error in place.
   */
  polygon: Polygon;
  /** Display rotation (degrees, CCW positive). */
  displayRotation: number;
  /** Where the piece's centroid is translated to inside the option viewBox. */
  displayCenter: Pt;
  /**
   * Which source piece this is: 'A' / 'B' are the two correct pieces, 'A2' /
   * 'B2' their faulty stand-ins. Each id appears in exactly two options.
   */
  role?: PieceRole;
};

export type PieceRole = 'A' | 'B' | 'A2' | 'B2';

export type MatchDistractorKind =
  | 'correct'
  | 'proportion-mismatch'
  | 'incompatible-cut'
  | 'scale-error'
  | 'overlaps-gaps'
  | 'mirror'
  | 'double';

/** What is wrong with one faulty piece. */
export type PieceFault =
  | { kind: 'incompatible-cut'; edgeDiffPct: number }
  | { kind: 'overlaps-gaps'; bump: boolean; depth: number }
  | { kind: 'scale-error'; scale: number }
  | { kind: 'mirror'; distance: number }
  | { kind: 'proportion-mismatch'; distance: number };

export type Option = {
  pieces: [Piece, Piece];
  kind: MatchDistractorKind;
  /** One-line reason shown on review. */
  explanation: string;
  /** Indices (0/1) of the faulty pieces in `pieces`; empty for the correct option. */
  faultyPieces?: number[];
};

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type PracticeMode = 'sequential' | 'sheet';

export type MatchingSettings = {
  count: number;
  difficulty: Difficulty;
  /** Layout: one at a time, or the whole sheet. */
  mode: PracticeMode;
  /** Practice (feedback as before) or exam (timed, formula-scored). Absent in old saves = practice. */
  testMode?: 'practice' | 'exam';
};

export type MatchingPuzzle = {
  reference: ReferenceShape;
  options: Option[];
  correctIndex: number;
  difficulty: Difficulty;
  /** The cut strategy used to split the reference (e.g. 'straight-chord', 'polyline'). */
  cutStrategy: string;
  /** Number of points in the cut path: 2 = straight, 3 = 1-bend, 4 = 2-bend. */
  cutSegments: number;
  /** One viewBox shared by all four options (same px per unit everywhere). */
  viewBox: { vbX: number; vbY: number; vbW: number; vbH: number };
  /** How the two faulty pieces were built. */
  design: 'pair-scale' | 'pair-twin' | 'independent';
  /** Faults of the two stand-in pieces A2 and B2. */
  faults: { A2: PieceFault; B2: PieceFault };
};

export type SessionResult = {
  puzzle: MatchingPuzzle;
  pickedIndex: number;
  correct: boolean;
};
