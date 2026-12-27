import type { Difficulty } from './types';

/**
 * Per-level spec. Difficulty grows along the skill being tested — pulling a
 * simple outline out of a figure that camouflages it (field independence,
 * Gottschaldt / ETS Hidden Figures CF-1) — never by changing the shape's size
 * or angle, which stay exactly as in the legend.
 *
 * | Level  | Box   | Sides | Target edges run on | Lines across target | Decoy regions | Wrong shapes "almost there" | Lines in all |
 * |--------|-------|-------|---------------------|---------------------|---------------|-----------------------------|--------------|
 * | Easy   | 10×10 | 3–5   | about 1 in 3        | 1                   | 0             | 0                           | 12–15        |
 * | Normal | 12×12 | 4–6   | about 2 in 3        | 1–2                 | 1             | 2 (one edge missing)        | 20–24        |
 * | Hard   | 12×12 | 5–8   | every edge          | 2–3                 | 1–2           | all 4 (one edge missing)    | 27–31        |
 *
 * Every figure contains lines in all four directions, so no legend shape can
 * be ruled out just because "that slant isn't in the picture".
 */
export type LevelSpec = {
  /** Figure box, lattice units. */
  size: number;
  /** Side-count range of the legend shapes (every legend shape can be the answer). */
  sides: readonly [number, number];
  /** Legend: at least this many concave shapes. */
  minConcave: number;
  /** Legend: side counts shared, so counting lines can't single out the answer. */
  sharedSides: boolean;
  /** Chance the frame has one or two cut (diagonal) corners. */
  chamferP: number;
  /** Chance one target edge lies on the frame. */
  onFrameP: number;
  /** Fraction of target edges carried on past their corners. */
  continueFrac: number;
  /** Lines drawn right across the target's interior. */
  crossings: readonly [number, number];
  /** Small closed regions that share part of a target edge. */
  regions: readonly [number, number];
  /** Wrong legend shapes drawn with exactly one edge missing. */
  nearMisses: number;
  /**
   * Distinct lines in the finished figure (frame included). Background lines
   * fill up to a total drawn from this band, whatever the target's side
   * count, so counting lines can't point at the answer.
   */
  lines: readonly [number, number];
  /** Practice-estimate seconds per item in exam mode (not an official figure). */
  examSecPerItem: number;
};

export const LEVELS: Record<Difficulty, LevelSpec> = {
  easy: {
    size: 10,
    sides: [3, 5],
    minConcave: 0,
    sharedSides: true,
    chamferP: 0,
    onFrameP: 0,
    continueFrac: 0.34,
    crossings: [1, 1],
    regions: [0, 0],
    nearMisses: 0,
    lines: [12, 15],
    examSecPerItem: 30,
  },
  normal: {
    size: 12,
    sides: [4, 6],
    minConcave: 1,
    sharedSides: true,
    chamferP: 0.4,
    onFrameP: 0.25,
    continueFrac: 0.67,
    crossings: [1, 2],
    regions: [1, 1],
    nearMisses: 2,
    lines: [20, 24],
    examSecPerItem: 45,
  },
  hard: {
    size: 12,
    sides: [5, 8],
    minConcave: 2,
    sharedSides: true,
    chamferP: 0.6,
    onFrameP: 0.3,
    continueFrac: 1,
    crossings: [2, 3],
    regions: [1, 2],
    nearMisses: 4,
    lines: [27, 31],
    examSecPerItem: 60,
  },
};

export const DIFFICULTY_HINT: Record<Difficulty, string> = {
  easy: 'รูป 3–5 ด้าน · เส้นรบกวนน้อย · ด้านของรูปซ่อนต่อยาวออกไปบางด้าน',
  normal: 'รูป 4–6 ด้าน · เส้นต่อยาวเกือบทุกด้าน · มีรูปอื่น 2 รูปที่ "เกือบครบ" (ขาด 1 ด้าน)',
  hard: 'รูป 5–8 ด้าน มีรูปเว้า · ทุกด้านต่อยาว · รูปอื่นทั้ง 4 รูป "เกือบครบ" ขาดแค่ด้านเดียว',
};
