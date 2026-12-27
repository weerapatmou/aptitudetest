import type { Pro1Level } from '@/pro1';
import type { FaultKind } from './types';
import type { NetFamily } from './generate/net';

/**
 * Per-level spec. Difficulty grows along the skill Box Folding measures —
 * folding a net in the mind and keeping track of where each face lands and
 * which way its pattern points:
 *
 * | Level              | Nets                      | Faces on the net (blank / directional / plain) | Answer drawing                        | Distractors (one fault each)                        |
 * |--------------------|---------------------------|------------------------------------------------|---------------------------------------|-----------------------------------------------------|
 * | Easy               | the 6 "1-4-1" nets        | 1–2 blank · 2–3 directional · rest plain       | ≥ 1 directional face; ≥ 1 of its      | opposite faces shown together, a pattern turned     |
 * |                    |                           |                                                | face pairs is joined on the net       | 180°, two faces swapped                             |
 * | Normal (≈ Pro 1)   | all 11 nets               | 0–1 blank · 3–4 directional                    | ≥ 2 directional faces                 | a pattern turned 90/180/270°, two adjacent faces    |
 * |                    |                           |                                                |                                       | swapped, the mirror cube (1–2 turned per item) —    |
 * |                    |                           |                                                |                                       | never opposite faces                                |
 * | Hard               | all 11 (1-4-1 less often) | 0 blank · 5 directional · 1 plain              | 3 directional faces; ≤ 1 face pair    | subtle only: one corner pattern in the neighbouring |
 * |                    |                           |                                                | joined on the net (more folding)      | corner, a diagonal / stripes flipped (±90°)          |
 *
 * The "answer drawing" readability gate applies to every option alike.
 * Every option is drawn at a different cube corner, so no option is a copy
 * of another with one face changed (which would let a majority vote find
 * the answer). Timing: the real part is 24 items in 6 minutes (15 s/item,
 * from one candidate's review).
 */
export type LevelSpec = {
  families: NetFamily[];
  /** Relative weight of 1-4-1 nets among the allowed families. */
  weight141: number;
  /** Allowed (blank, directional) counts on the net; the rest are plain (solid / cross). */
  mixes: [number, number][];
  /** Directional faces every drawing (answer and distractors alike) must show. */
  minDirVisible: number;
  /** Net-adjacent face pairs allowed among the answer's three visible faces. */
  netAdjacent: [number, number];
  /** Distractor recipes, one picked per item (3 faults each). */
  recipes: FaultKind[][];
  /** Quarter turns a "turn" fault may use. */
  turnQuarters: (1 | 2 | 3)[];
  /**
   * Option-vs-option balance gate (see generate/item.ts): 'compat' — every
   * option could be the same cube as equally many others. Not at Easy, where
   * the opposite-faces distractor is meant to be spotted.
   */
  balance: 'compat'[];
  /** Target pace, s per item (Normal = the real Pro 1 pace). */
  targetSec: number;
};

export const LEVELS: Record<Pro1Level, LevelSpec> = {
  easy: {
    families: ['1-4-1'],
    weight141: 1,
    mixes: [
      [1, 3],
      [2, 2],
      [2, 3],
    ],
    minDirVisible: 1,
    netAdjacent: [1, 3],
    recipes: [['opposite', 'turn', 'swap']],
    turnQuarters: [2],
    balance: [],
    targetSec: 25,
  },
  normal: {
    families: ['1-4-1', '2-3-1', '2-2-2', '3-3'],
    weight141: 1,
    mixes: [
      [0, 4],
      [1, 3],
      [1, 4],
    ],
    minDirVisible: 2,
    netAdjacent: [0, 3],
    recipes: [
      ['turn', 'swap', 'mirror'],
      ['turn', 'turn', 'mirror'],
      ['turn', 'turn', 'swap'],
    ],
    turnQuarters: [1, 2, 3],
    balance: ['compat'],
    targetSec: 15,
  },
  hard: {
    families: ['1-4-1', '2-3-1', '2-2-2', '3-3'],
    weight141: 0.4,
    mixes: [[0, 5]],
    minDirVisible: 3,
    netAdjacent: [0, 1],
    recipes: [['turn', 'turn', 'turn']],
    turnQuarters: [1, 3],
    balance: ['compat'],
    targetSec: 12,
  },
};

export const LEVEL_HINT: Record<Pro1Level, string> = {
  easy: 'รูปคลี่แบบ 1-4-1 · ตัวลวงดูง่าย เช่น เห็นหน้าตรงข้ามพร้อมกัน หรือลายกลับหัว 180°',
  normal: 'ครบ 11 แบบคลี่ · ตัวลวง: ลายหมุนผิด 90/180°, สองหน้าสลับที่, ภาพสะท้อนกระจก (ระดับข้อสอบจริง)',
  hard: 'ทุกหน้าที่เห็นมีทิศ · ตัวลวงต่างกันแค่มุมเดียว เช่น จุดย้ายไปมุมข้าง ๆ หรือเส้นทแยงกลับทิศ',
};
