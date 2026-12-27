import type { Difficulty } from './types';
import type { NearMissKind } from './model';

/**
 * Per-level spec for Matching Parts (two-piece pool format).
 *
 * The item: a reference shape, cut once along a bent line into two pieces, and
 * a pool of loose, turned pieces — the two real ones plus near-misses of them.
 * The task is to pick the two pieces that rebuild the reference. Difficulty
 * rises along the skill (holding a cut line in mind and fitting two turned
 * pieces together):
 *
 * | level  | pool (k pairs) | cut segments | reference corners | piece turn | near-miss shift | near-miss kinds                      |
 * |--------|----------------|--------------|-------------------|------------|-----------------|--------------------------------------|
 * | easy   | 5 (10)         | 2            | 4–5               | 0–45°      | 2–3.2 u         | cut length, outline, size            |
 * | medium | 5 (10)         | 2–3          | 4–6               | 0–100°     | 1.4–2.3 u       | cut length, cut angle, outline, size |
 * | hard   | 6 (15)         | 3            | 5–6               | 0–180°     | 1–2 u           | cut length, cut angle, outline, mirror |
 * | expert | 6 (15)         | 3–4          | 5–7               | 0–180°     | 1–1.5 u         | cut angle, cut length, mirror, outline |
 *
 * (u = lattice unit; the reference is 8–14 u across.) The shift is how far
 * one vertex of a real piece moves; a cut-angle (shear) move is stretched
 * ×1.4 and an outline move ×1.3 so all kinds look about equally far off.
 * Every piece in the pool — real or not — is turned by an angle from the same
 * band, so "the piece that looks least turned" is never a cue. Pool size and
 * k: an answer is an unordered pair, so k = C(n, 2).
 */
export type LevelSpec = {
  poolSize: 5 | 6;
  /** Allowed numbers of cut segments (bends + 1). */
  segments: readonly number[];
  /** Allowed corner counts of the reference. */
  corners: readonly [number, number];
  /** Display turn band |θ| in degrees; the sign is random. */
  rotation: readonly [number, number];
  /** How far a near-miss vertex moves, in units. */
  shift: readonly [number, number];
  /** Scale error |s − 1| for a size near-miss. */
  scaleErr: number;
  /** Near-miss kinds used at this level (weighted by repetition). */
  kinds: readonly NearMissKind[];
  /** Minimum visible difference between any two pool pieces (rotation-invariant), in units. */
  minVisible: number;
  /** Practice-estimate seconds per item in exam mode (not an official figure). */
  examSecPerItem: number;
};

export const LEVELS: Record<Difficulty, LevelSpec> = {
  easy: {
    poolSize: 5,
    segments: [2],
    corners: [4, 5],
    rotation: [0, 45],
    shift: [2, 3.2],
    scaleErr: 0.24,
    kinds: ['cut-length', 'cut-length', 'outline', 'outline', 'scale'],
    minVisible: 0.9,
    examSecPerItem: 30,
  },
  medium: {
    poolSize: 5,
    segments: [2, 3],
    corners: [4, 6],
    rotation: [0, 100],
    shift: [1.4, 2.3],
    scaleErr: 0.18,
    kinds: ['cut-length', 'cut-angle', 'cut-angle', 'outline', 'scale'],
    minVisible: 0.9,
    examSecPerItem: 40,
  },
  hard: {
    poolSize: 6,
    segments: [3],
    corners: [5, 6],
    rotation: [0, 180],
    shift: [1, 2],
    scaleErr: 0.15,
    kinds: ['cut-length', 'cut-angle', 'cut-angle', 'outline', 'mirror'],
    minVisible: 0.9,
    examSecPerItem: 50,
  },
  expert: {
    poolSize: 6,
    segments: [3, 4],
    corners: [5, 7],
    rotation: [0, 180],
    shift: [1, 1.5],
    scaleErr: 0.12,
    kinds: ['cut-angle', 'cut-angle', 'cut-length', 'mirror', 'mirror', 'outline'],
    minVisible: 0.9,
    examSecPerItem: 60,
  },
};

/** Exam k: every unordered pair of pool pieces is one possible answer. */
export function examK(d: Difficulty): number {
  const n = LEVELS[d].poolSize;
  return (n * (n - 1)) / 2;
}

/** Readability gates (units unless stated). */
export const GATE = {
  /** Shortest edge of the reference. */
  refMinEdge: 2.8,
  /** Reference interior angles. */
  refMinAngle: 45,
  refMaxAngle: 155,
  /** Reference bounding box. */
  refMinSide: 8,
  refMaxSide: 14,
  refMaxAspect: 1.6,
  /** Reference must be this far (boundary distance) from its mirror image and from any turn of itself. */
  refAsymmetry: 1.2,
  /** Cut end points stay this far from the reference's corners. */
  endFromCorner: 2,
  /** Cut bends stay this far inside the reference. */
  bendInset: 1.4,
  /** Shortest cut segment. */
  minSegment: 2.2,
  /** Turn at each bend, degrees (a bend sharper than this is a sliver, flatter is invisible). */
  bendTurn: [35, 145] as const,
  /** A cut must leave the chord by at least this much (not "nearly straight"). */
  minBulge: 1.5,
  /** Area share of each real piece. */
  pieceShare: [0.3, 0.7] as const,
  /** Smallest interior angle of any piece (real or near-miss), degrees. */
  pieceMinAngle: 26,
  /** Shortest edge of any piece (real or near-miss). */
  pieceMinEdge: 1.4,
  /** Isoperimetric quotient 4πA/P² of the real pieces (rejects long thin pieces). */
  pieceMinRoundness: 0.28,
  /** Real pieces must differ from each other (even allowing a flip) by this much. */
  pieceTwinGap: 1.5,
  /** A piece used for a mirror near-miss must be this far from its own mirror image. */
  mirrorChirality: 1.2,
  /** Side of the shared square cell, units (bounds the px per unit on a phone). */
  maxCellSpan: 15,
  /** A wrong pair within this share of the reference's area must exist (area is never a cue). */
  areaDecoyShare: 0.04,
} as const;

/**
 * Narrowest rendered pool cell we design for (px): three cells per row on a
 * 390 px phone. Every near-miss must move something ≥ MIN_FAULT_PX there.
 */
export const DESIGN_CELL_PX = 100;
export const MIN_FAULT_PX = 6;

export const DIFFICULTY_HINT: Record<Difficulty, string> = {
  easy: '5 ชิ้น · รอยตัดหัก 1 ครั้ง · ชิ้นเอียงไม่เกิน 45° · ตัวหลอกต่างชัด',
  medium: '5 ชิ้น · รอยตัด 2–3 ช่วง · ชิ้นหมุนถึง 100° · มีตัวหลอกที่มุมรอยตัดเปลี่ยน',
  hard: '6 ชิ้น · รอยตัด 3 ช่วง · หมุนได้ทุกมุม · มีชิ้นกลับด้าน (ภาพกระจก)',
  expert: '6 ชิ้น · รอยตัด 3–4 ช่วง · หมุนได้ทุกมุม · ตัวหลอกต่างจากชิ้นจริงเพียงเล็กน้อย',
};
