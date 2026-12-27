import type { PracticeMode } from '@/shared/exam';
import type { IPt } from './generate/lattice';
import type { Pt } from './generate/fit';

export type { IPt, Pt };

/** Same four levels as the other 2D shape tests (old saved settings keep working). */
export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

/** Area-preserving edits that make a distorted copy. */
export type DistortionKind = 'corner' | 'edge';

/**
 * What a candidate is:
 *  - match: the reference, only turned;
 *  - mirror: the reference flipped over, then turned;
 *  - corner / edge: the reference with one corner / one edge moved (same area,
 *    same number of corners), then turned.
 */
export type CandidateKind = 'match' | DistortionKind | 'mirror';

export type Candidate = {
  kind: CandidateKind;
  isMatch: boolean;
  /**
   * Integer outline, vertex i corresponding to the reference's vertex i
   * (mirror: reflected x → −x; corner/edge: `changed` vertices moved).
   */
  base: IPt[];
  /** Turn on screen, degrees, positive = clockwise. */
  turn: number;
  /** The point of `base` drawn at the centre of the card. */
  pivot: Pt;
  /** Vertex indices moved from the reference (corner/edge only). */
  changed: number[];
  /** Which distorted outline this is (pairs share an id); -1 for match/mirror. */
  shapeId: number;
};

export type Puzzle = {
  id: string;
  /** Seed that replays exactly this item. */
  seed: number;
  difficulty: Difficulty;
  /** Integer outline, drawn untouched about its area centroid. */
  reference: IPt[];
  /** Area centroid of the reference (the pivot every match and distortion turns about). */
  centre: Pt;
  candidates: Candidate[];
  /** Half-size of the shared square drawing box: one scale for the whole row. */
  half: number;
  /** Exact canonical key of the reference outline (for a varied session). */
  shapeKey: string;
  /** Measured visibility (fraction of size): best-fit gap of the mirror image and of each distorted outline. */
  gaps: { mirror: number; distortions: number[] };
};

/** `mode` is optional: settings saved before exam mode existed load as practice. Unknown fields are ignored. */
export type Settings = { count: number; difficulty?: Difficulty; mode?: PracticeMode };

/** Per-candidate outcome once a row is checked. */
export type Outcome = 'hit' | 'miss' | 'false-alarm' | 'correct-rejection';
