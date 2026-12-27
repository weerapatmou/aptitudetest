import type { Pro1Level } from '@/pro1';
import type { DesignKind, FaultKind, ShapeKind } from './types';

/**
 * Per-level spec. Difficulty grows along the skill the test measures —
 * folding a net of an unfamiliar solid in the mind and tracking where each
 * face lands and which way its design points:
 *
 * | Level            | Solids                                   | Designs on the net                         | Each drawing shows            | Distractors (one recorded fault each)                  |
 * |------------------|------------------------------------------|--------------------------------------------|-------------------------------|--------------------------------------------------------|
 * | Easy             | cube, box, square pyramid, tri. prism    | full shading only: 1–2 dark + 1–2 light    | ≥ 1 dark and ≥ 1 blank face   | shading on the wrong face · two faces swapped ·        |
 * |                  |                                          | grey faces, the rest blank                 |                               | two opposite faces shown together                      |
 * | Normal ≈ booklet | all 8 convex solids + the L              | 3–4 directional (half / band / line /      | ≥ 2 directional, ≤ 1 blank    | a design turned or mirrored on its face · on the wrong |
 * |                  |                                          | corner) + 1–2 dark + 0–1 light + 0–1 inner |                               | face · two swapped · the mirror solid · opposite faces |
 * |                  |                                          | blank                                      |                               | together (4 of these, mixed)                           |
 * | Hard             | L, V-notch, step, octahedron             | 4 directional + 1 dark + 0–1 light + 0–1   | ≥ 2 directional, ≤ 1 blank    | orientation only: 3 designs turned/mirrored on their   |
 * |                  |                                          | inner                                      |                               | face (the nearest wrong placement) + the mirror solid  |
 *
 * Every option (answer and distractors alike) passes the same drawing gate,
 * is drawn in its own pose, and never shows more faces of a design than the
 * net has (so counting designs never rules an option out). Timing: the
 * booklet's part is 25 items in 8 minutes (19 s per item).
 */
export type LevelSpec = {
  shapes: ShapeKind[];
  /** Directional design count on the net (distinct kinds). */
  directional: [number, number];
  /** Fully shaded faces on the net: dark, and light grey. */
  full: [number, number];
  light: [number, number];
  /** Faces with a small inner shape. */
  inner: [number, number];
  /** Directional kinds in use. */
  kinds: DesignKind[];
  /** Fault recipes (4 distractors each); one is picked per item. */
  recipes: FaultKind[][];
  /** Faults tried, in order, when a solid cannot show the recipe's fault. */
  fallback: FaultKind[];
  /** Every drawing shows at least this many directional designs. */
  minDirVisible: number;
  /** Every drawing shows at least this many shaded faces (Easy). */
  minFullVisible: number;
  /** Every drawing shows at most this many blank faces (or a third of the faces it shows, if more). */
  maxBlankVisible: number;
  /** Every drawing shows at least this many blank faces (Easy: shading alone must not decide). */
  minBlankVisible: number;
  /**
   * Option-vs-option balance (see compatGate): 'equal' where comparing
   * options would otherwise favour the answer (measured), 'tied' elsewhere.
   */
  compat: 'equal' | 'tied';
  /** Turn faults pick the nearest wrong placement (subtle) instead of a random one. */
  subtleTurns: boolean;
  /** Practice-estimate pace, seconds per item (Normal = the booklet's pace). */
  targetSec: number;
};

export const LEVELS: Record<Pro1Level, LevelSpec> = {
  easy: {
    shapes: ['cube', 'box', 'pyramid', 'prism'],
    directional: [0, 0],
    full: [1, 2],
    light: [1, 2],
    inner: [0, 0],
    kinds: [],
    recipes: [
      ['wrong', 'wrong', 'swap', 'opposite'],
      ['wrong', 'swap', 'opposite', 'opposite'],
      ['wrong', 'wrong', 'swap', 'swap'],
      ['wrong', 'wrong', 'opposite', 'swap'],
    ],
    fallback: ['opposite', 'wrong', 'swap'],
    minDirVisible: 0,
    minFullVisible: 1,
    maxBlankVisible: 3,
    minBlankVisible: 1,
    compat: 'tied',
    subtleTurns: false,
    targetSec: 30,
  },
  normal: {
    shapes: ['cube', 'box', 'pyramid', 'prism', 'house', 'frustum', 'octahedron', 'chamfer', 'lshape'],
    directional: [3, 4],
    full: [1, 2],
    light: [0, 1],
    inner: [0, 1],
    kinds: ['half', 'band', 'line', 'corner'],
    recipes: [
      ['turn', 'wrong', 'swap', 'mirror'],
      ['turn', 'turn', 'wrong', 'opposite'],
      ['turn', 'swap', 'mirror', 'opposite'],
      ['turn', 'wrong', 'mirror', 'opposite'],
      ['turn', 'turn', 'swap', 'mirror'],
    ],
    fallback: ['turn', 'wrong', 'swap', 'opposite', 'mirror'],
    minDirVisible: 2,
    minFullVisible: 0,
    maxBlankVisible: 1,
    minBlankVisible: 0,
    compat: 'equal',
    subtleTurns: false,
    targetSec: 19,
  },
  hard: {
    shapes: ['lshape', 'vnotch', 'step', 'octahedron'],
    directional: [4, 4],
    full: [1, 2],
    light: [1, 1],
    inner: [1, 1],
    kinds: ['half', 'band', 'line', 'corner'],
    recipes: [['turn', 'turn', 'turn', 'mirror']],
    fallback: ['turn', 'mirror'],
    minDirVisible: 2,
    minFullVisible: 0,
    maxBlankVisible: 1,
    minBlankVisible: 0,
    compat: 'tied',
    subtleTurns: true,
    targetSec: 16,
  },
};

export const LEVEL_HINT: Record<Pro1Level, string> = {
  easy: 'ลูกบาศก์ กล่อง พีระมิด ปริซึม · มีแค่หน้าทึบเข้ม/เทาอ่อน · ตัวลวง: สีผิดหน้า สองหน้าสลับ หรือเห็นหน้าตรงข้ามพร้อมกัน',
  normal: 'ทรงนูนครบ 8 แบบ + ทรงตัว L · ลายมีทิศ · ตัวลวงผสม: ลายหมุนผิด ลายผิดหน้า สลับหน้า ภาพสะท้อน (ระดับข้อสอบเก่า)',
  hard: 'ทรงตัว L ร่อง V ขั้นบันได ทรงแปดหน้า · ตัวลวงต่างกันแค่ทิศของลาย หรือเป็นภาพสะท้อนในกระจก',
};
