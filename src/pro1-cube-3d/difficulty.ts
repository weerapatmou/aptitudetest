import type { Pro1Level } from '@/pro1';
import type { RotClass } from './geom';

export type DistractorKind = 'turn' | 'swap' | 'mirror' | 'opposite';

/**
 * Per-level spec. Difficulty rises along the skill being tested — rotating a
 * labelled cube in the mind and checking every face's position and heading:
 *  - how far every option is turned from reference view 1 (quarter-turn
 *    distance in the cube's rotation group) and on how many axes;
 *  - how many of the shown faces come from view 2 (the hidden side);
 *  - how subtle the traps are: an opposite pair shown together (spot it at a
 *    glance) → two faces swapped → the mirror cube and a single glyph turned
 *    by only 90°, which need the whole arrangement checked.
 * The answer and every distractor are built from orientations of the same
 * class, so "the option that looks least / most turned" is never a cue, and
 * the four options show four different corners of one inscribed tetrahedron,
 * so every glyph appears on exactly two options (except the Easy opposite-pair
 * trap) and "which faces are shown" never singles out the answer.
 *
 * `normal` is the Pro 1 level (the kit runs the simulation at `normal`): the
 * candidate reported "very hard, figures turned a lot", so it uses 2–3
 * quarter turns on two axes with view-2 faces mixed in.
 */
export type LevelSpec = {
  /** Rotation classes for the answer and for every distractor's base pose. */
  classes: readonly RotClass[];
  /** Distractor kinds (three, one per wrong option). */
  distractors: readonly DistractorKind[];
  /** Allowed glyph-turn amounts for 'turn' distractors (quarter turns). */
  turnQuarters: readonly (1 | 2 | 3)[];
  /** Every option shows at least one face that only view 2 shows. */
  needView2Face: boolean;
  /** Quarter-turn distance band from view 1 (from the classes; checked by tests). */
  distance: readonly [number, number];
};

export const LEVELS: Record<Pro1Level, LevelSpec> = {
  easy: {
    classes: ['quarter'],
    distractors: ['turn', 'swap', 'opposite'],
    turnQuarters: [1, 2, 3],
    needView2Face: false,
    distance: [1, 1],
  },
  normal: {
    classes: ['vertex120', 'edge180'],
    distractors: ['turn', 'swap', 'mirror'],
    turnQuarters: [1, 2, 3],
    needView2Face: false,
    distance: [2, 3],
  },
  hard: {
    classes: ['edge180'],
    distractors: ['turn', 'turn', 'mirror'],
    turnQuarters: [1, 3],
    needView2Face: true,
    distance: [3, 3],
  },
};

export const LEVEL_HINT: Record<Pro1Level, string> = {
  easy: 'หมุน 1 ครั้งรอบแกนเดียว · ตัวหลอก: สัญลักษณ์หันผิด, สองหน้าสลับที่, หน้าตรงข้ามโผล่พร้อมกัน',
  normal: 'หมุน 2–3 ครั้งบน 2 แกน มีหน้าจากมุมมอง 2 · ตัวหลอก: สัญลักษณ์หันผิด, สลับหน้า, ภาพกระจก',
  hard: 'หมุน 3 ครั้งบน 2 แกนทุกข้อ ทุกตัวเลือกมีหน้าจากมุมมอง 2 · ตัวหลอก: หันผิด 90° สองตัว + ภาพกระจก',
};

/** Score key and Pro 1 part. */
export const TEST_ID = 'pro1-cube-3d' as const;
export const PART_ID = 'cube-3d' as const;
/** Options per item. */
export const K = 4;
