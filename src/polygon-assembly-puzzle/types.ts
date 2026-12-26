import type { Pt, Polygon } from '../rotation-puzzle/types';

export type { Pt, Polygon };

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';
export type Mode = 'mirror' | 'strict';

export type Defect =
  | 'correct'
  | 'mirror-trap'
  | 'scale'
  | 'edge-length'
  | 'angle'
  | 'substitution';

export type ScatteredPiece = {
  polygon: Polygon;
  scatterCenter: Pt;
  scatterRotation: number;
  scatterFlipped: boolean;
  /** Always 1: every piece is drawn at the target's px-per-unit (size is part of the test). */
  scatterScale: number;
  assembledCenter: Pt;
  assembledRotation: number;
  assembledFlipped: boolean;
  defective: boolean;
  /** Which alteration made this piece wrong (only on defective pieces). */
  alteration?: Exclude<Defect, 'correct'>;
  /** The changed edge in local coords, ringed in the review (edge/angle defects). */
  highlightEdge?: [Pt, Pt];
};

export type AssemblyOption = {
  pieces: ScatteredPiece[];
  /** Primary fault ('correct' for the answer). */
  defect: Defect;
  /** Every fault in this set (wrong sets carry one or two). */
  defects: Exclude<Defect, 'correct'>[];
  explanation: string;
};

/** Square region (in target units) every card of an item is drawn in: one shared px/unit. */
export type Stage = { cx: number; cy: number; side: number };

export type AssemblyPuzzle = {
  target: { polygon: Polygon };
  options: AssemblyOption[];
  correctIndex: number;
  difficulty: Difficulty;
  mode: Mode;
  pieceCount: number;
  targetKind: string;
  stage: Stage;
};

export const DEFECT_LABELS: Record<Defect, string> = {
  'correct': '✓ Correct — every piece fits: no gaps, no overlaps.',
  'scale': '✗ One piece is the wrong size for its slot.',
  'angle': '✗ One piece has a corner at the wrong angle.',
  'edge-length': '✗ One piece has an edge that is too long or too short.',
  'substitution': '✗ One piece comes from a different cut — its shape does not fit.',
  'mirror-trap': '✗ One piece only fits if flipped — Strict 2D allows turning only.',
};

export const DEFECT_SHORT: Record<Exclude<Defect, 'correct'>, string> = {
  'scale': 'wrong-size piece',
  'angle': 'wrong corner angle',
  'edge-length': 'wrong edge length',
  'substitution': 'piece from a different cut',
  'mirror-trap': 'piece needs flipping',
};

export function explain(defects: Exclude<Defect, 'correct'>[]): string {
  if (defects.length === 0) return DEFECT_LABELS.correct;
  if (defects.length === 1) return DEFECT_LABELS[defects[0]!];
  return `✗ Two faults: ${defects.map((d) => DEFECT_SHORT[d]).join(' + ')}.`;
}
