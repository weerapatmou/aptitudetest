import type { Pro1Level } from '@/pro1';

/**
 * Wrong-option kinds. Each is the missing part (the answer) with exactly one
 * fault, or a given part again:
 *  - mirror: the answer reflected left ↔ right, paint reflected too (so every
 *            face still looks plausibly painted).
 *  - moved:  one cube moved to another free cell of the big cube, next to the
 *            rest of the piece; its paint is recomputed for the new cell, so
 *            the piece looks like a real part of some other cut.
 *  - paint:  the right shape, painted as if it sat in the cube another way
 *            (another orientation or place): some blue face would end up
 *            inside, or some grey face outside.
 *  - flip:   one face's paint flipped (blue ↔ grey) on an outward face.
 *  - copy:   part 1 or part 2 again, turned (Easy only).
 */
export type FaultKind = 'mirror' | 'moved' | 'paint' | 'flip' | 'copy';

export type Level = Pro1Level;

/**
 * Per-level spec. Difficulty rises along the skills the item needs:
 *  1. Mental rotation — Easy pieces stand near upright (tilt ≤ 25°, any spin
 *     about the vertical, seen from a little above), so "blue on top = top
 *     layer" reads directly; Normal and Hard use any 3D rotation.
 *  2. Shape vs. paint — Easy traps are coarse (another part, a moved cube,
 *     repainted shape) and the blue-face count may give some away; at Normal
 *     at least 2 of the 3 wrong options share the answer's cube and blue-face
 *     counts; at Hard all 3 do, and the mirror image and a near move are always
 *     there.
 *
 * "One-step" move: the brief's Hard level wants both equal blue counts and
 * a one-step move, but a move to a face-adjacent cell always changes the
 * number of blue faces by one (a cube's blue count is how many of its
 * coordinates are 0 or 2, and a face step turns one coordinate between
 * {0, 2} and 1). So a one-step move is a move to a cell within one step on
 * each axis of the old one (face- or edge-adjacent; Chebyshev distance 1,
 * at most 2 coordinates changed) — the edge-adjacent ones keep the count.
 */
export type LevelSpec = {
  /** Wrong-option kinds this level draws from. */
  kinds: readonly FaultKind[];
  /** Kinds that must be present (when the answer allows: a mirror needs a chiral answer). */
  required: readonly FaultKind[];
  /** At least this many wrong options share the answer's cube count AND blue-face count. */
  minSameCounts: number;
  /** Every moved cube stays within one step of where it was. */
  nearMovesOnly: boolean;
  /** At least one move is a near (one-step) move. */
  nearMoveRequired: boolean;
  /** Rotations: 'upright' = tilt ≤ maxTiltDeg + any spin about the vertical; 'any' = uniform random. */
  pose: 'upright' | 'any';
  maxTiltDeg: number;
  /** The answer may not be unique in cube count, blue-face count or bounding box. */
  noUniqueFeature: boolean;
};

export const SPECS: Record<Level, LevelSpec> = {
  easy: {
    kinds: ['copy', 'paint', 'moved'],
    required: [],
    minSameCounts: 0,
    nearMovesOnly: false,
    nearMoveRequired: false,
    pose: 'upright',
    maxTiltDeg: 25,
    noUniqueFeature: false,
  },
  normal: {
    kinds: ['mirror', 'moved', 'paint', 'flip'],
    required: [],
    minSameCounts: 2,
    nearMovesOnly: false,
    nearMoveRequired: false,
    pose: 'any',
    maxTiltDeg: 180,
    noUniqueFeature: true,
  },
  hard: {
    kinds: ['mirror', 'moved', 'paint'],
    required: ['mirror', 'moved'],
    minSameCounts: 3,
    nearMovesOnly: false,
    nearMoveRequired: true,
    pose: 'any',
    maxTiltDeg: 180,
    noUniqueFeature: true,
  },
};

export const LEVEL_LABELS: Record<Level, string> = { easy: 'ง่าย', normal: 'ปกติ', hard: 'ยาก' };

export const LEVEL_HINT: Record<Level, string> = {
  easy: 'ชิ้นตั้งเกือบตรง (เอียง ≤ 25°) · ตัวหลอก: ชิ้นที่ 1/2 ซ้ำ, ย้าย 1 ก้อน, ทาสีผิดท่า · นับหน้าน้ำเงินช่วยตัดได้บางข้อ',
  normal: 'หมุนได้ทุกทิศ · ตัวหลอก: ภาพสะท้อน, ย้าย 1 ก้อน, ทาสีผิดท่า, สีผิด 1 หน้า · อย่างน้อย 2 ตัวเลือกนับก้อนและหน้าน้ำเงินเท่าคำตอบ',
  hard: 'หมุนได้ทุกทิศ · ทุกตัวเลือกนับก้อนและหน้าน้ำเงินเท่าคำตอบ · มีภาพสะท้อนและก้อนที่ขยับแค่ช่องข้าง ๆ เสมอ',
};

/** Exam: 14 items in 15:00 at Normal; practice: 10 untimed. */
export const EXAM = { items: 14, seconds: 15 * 60, level: 'normal' as Level };
export const PRACTICE_ITEMS = 10;
/** Options per item. */
export const K = 4;

/** Score key. */
export const TEST_ID = 'cube-paint-assembly' as const;

/** Visibility gate: every cube shows at least this fraction of one face, in every drawing. */
export const MIN_FACE_VISIBLE = 0.25;
/** Raster resolution for the gate, px per cube edge. */
export const GATE_PX = 18;
/** Each piece axis must point at least this much towards or away from the viewer (no edge-on face families). */
export const MIN_AXIS_VIEW = 0.22;
/** Rotation attempts per drawing before the item is rebuilt. */
export const POSE_TRIES = 60;
