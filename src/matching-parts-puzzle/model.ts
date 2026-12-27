// Types for the two-piece pool format (round 3). `types.ts` is frozen (other
// modules import it), so the new item model lives here.

import type { PracticeMode } from '@/shared/exam';
import type { Difficulty, Polygon, Pt } from './types';

export type { Difficulty, Polygon, Pt };

export const LEVEL_IDS: readonly Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  expert: 'Expert',
};

/**
 * One near-miss change applied to a real piece:
 *  - cut-length: a cut segment made longer or shorter (one bend slid along it);
 *  - cut-angle:  one bend of the cut moved so its angle changes but the area stays the same;
 *  - outline:    one outer edge made longer or shorter (the cut still locks, the outline is wrong);
 *  - mirror:     the piece flipped over (its mirror image);
 *  - scale:      the whole piece too big or too small (size is the error).
 */
export type NearMissKind = 'cut-length' | 'cut-angle' | 'outline' | 'mirror' | 'scale';

export type NearMissOp = {
  kind: NearMissKind;
  /** Signed: +1 longer / bigger, −1 shorter / smaller (0 where it has no sign). */
  sign: -1 | 0 | 1;
  /** Vertex indices (into the resulting polygon) whose adjacent edges changed. Empty for mirror / scale. */
  vertices: number[];
  /** How far the vertex moved, or |scale − 1| × piece size, in units. */
  units: number;
};

export type PoolPiece = {
  /** Polygon in the reference frame: for a real piece, exactly where it sits in the reference. */
  poly: Polygon;
  /** 'A' / 'B': the two real pieces. Otherwise a near-miss of `source`. */
  role: 'A' | 'B' | 'near-miss';
  /** The real piece this one was built from (itself for A / B). */
  source: 'A' | 'B';
  /** Changes from the real piece, in the order they were applied (empty for A / B). */
  ops: NearMissOp[];
  /** Display rotation in degrees (same convention as `Piece` / `posePolygon`). */
  rotation: number;
  /** Where the piece's vertex centroid is drawn so its rotated bounding box is centred on (0, 0). */
  center: Pt;
  /**
   * Review highlight, as start indices of edges (edge i runs poly[i] → poly[i+1]):
   * for a near-miss the edges that no longer match; for a real piece its cut.
   */
  highlight: number[];
  /** One-line reason shown in the review. */
  reason: string;
};

export type MatchItem = {
  id: string;
  seed: number;
  difficulty: Difficulty;
  /** Convex lattice polygon, counter-clockwise in screen coordinates (positive shoelace area). */
  reference: Polygon;
  /** The cut: lattice points from one boundary point to the other (2–4 segments). */
  cut: Pt[];
  /** The loose pieces, in display order (numbered 1…n). */
  pool: PoolPiece[];
  /** Pool indices of the two real pieces, ascending. */
  answer: [number, number];
  /** Side of the square drawing box shared by every pool cell, in units (one scale per item). */
  cellSpan: number;
  /** How each near-miss family was built (fairness bookkeeping). */
  families: { source: 'A' | 'B'; size: number; structure: 'pair' | 'chain' | 'star' }[];
};

export type Settings = {
  count: number;
  difficulty: Difficulty;
  testMode: PracticeMode;
};

/** A pair answer: indices chosen (0, 1 or 2 of them, in the order picked). */
export type PairPick = number[];

export type SheetResult = {
  item: MatchItem;
  /** Complete answer (two pieces, ascending) or null when blank / only one piece picked. */
  selected: [number, number] | null;
  correct: boolean;
};
