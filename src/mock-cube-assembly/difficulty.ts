import type { Pro1Level } from '@/pro1';
import type { PoseClass } from './poly';

/**
 * Distractor kinds. Each wrong option is built from the missing part (the
 * answer) or from a given part by one recorded change:
 *  - mirror:     the answer reflected (left ↔ right); same colour counts.
 *  - moved:      one cube of the answer moved to another spot on the same
 *                layer; same colour counts. `near` keeps it next to where it was.
 *  - moved2:     a `moved` option with a second cube moved (two cubes off).
 *  - mirrorMoved: the mirror image of a `moved` option, so a mirror pair is
 *                never a clue to the answer.
 *  - inverted:   the right shape with light and dark swapped.
 *  - recolour:   one cube given another layer's colour.
 *  - copy:       part 1 or part 2 again, turned.
 */
export type DistractorKind = 'mirror' | 'moved' | 'moved2' | 'mirrorMoved' | 'inverted' | 'recolour' | 'copy';

export const SAME_COUNT_KINDS: readonly DistractorKind[] = ['mirror', 'moved', 'moved2', 'mirrorMoved'];

export type SpecId = 'easy' | 'booklet' | 'pro1' | 'hard';

/**
 * Per-level spec. Difficulty rises along the two skills the item needs:
 *  1. counting colours (each layer holds 9 cubes, so part 3 needs
 *     9 − a − b of each colour) — decisive at Easy, a first filter in the
 *     booklet set, useless at Pro 1 and Hard, where every option has the
 *     right counts;
 *  2. turning a piece in the mind until its colours sit on their layers and
 *     checking that it fills the hole — pieces drawn upright (turned about the
 *     vertical only) at Easy and in the booklet, turned on two axes (tilted
 *     and turned, sometimes upside down) at Pro 1 and Hard, with mirror
 *     images and one-cube moves as traps.
 *
 * Practice levels map to specs: easy → easy, normal ("ระดับ Pro 1") → pro1,
 * hard → hard. The exam runs `pro1` on the 15:00 clock (the Pro 1 review)
 * or `booklet` on the 12:00 clock (the mock booklet's own pitch: upright
 * drawings, counting narrows the options to three).
 */
export type LevelSpec = {
  /** How many distractors share the answer's colour counts (the rest differ). */
  sameCount: number;
  /**
   * The same-count distractors: one of these kind lists, picked at random
   * (several structures, so the answer is never the one option every other
   * option was made from).
   */
  sameSets: readonly (readonly DistractorKind[])[];
  /** Kinds for the different-count distractors. */
  diffKinds: readonly DistractorKind[];
  /** At most this many recoloured options. */
  maxRecolour: number;
  /** The answer's mirror image must be among the options (needs a chiral answer). */
  mirrorRequired: boolean;
  /** Moved cubes stay next to where they were (near misses). */
  nearMoves: boolean;
  /** Pose classes for part 1 ('fixed' = drawn as it sits in the cube). */
  p1Pose: 'fixed' | PoseClass;
  p2Pose: PoseClass;
  optionPose: PoseClass;
  /** Captions saying how parts 1 and 2 are turned (as in the booklet's worked example). */
  captions: boolean;
};

export const SPECS: Record<SpecId, LevelSpec> = {
  easy: {
    sameCount: 0,
    sameSets: [],
    diffKinds: ['recolour', 'inverted', 'copy'],
    maxRecolour: 2,
    mirrorRequired: false,
    nearMoves: false,
    p1Pose: 'fixed',
    p2Pose: 'upright',
    optionPose: 'upright',
    captions: true,
  },
  booklet: {
    sameCount: 2,
    sameSets: [
      ['mirror', 'moved'],
      ['moved', 'mirrorMoved'],
      ['moved', 'moved2'],
    ],
    // No recoloured option here: it sits one cube from the answer, which would
    // make the answer the "most typical" option (measured by the tests).
    diffKinds: ['inverted', 'copy'],
    maxRecolour: 0,
    mirrorRequired: false,
    nearMoves: false,
    p1Pose: 'upright',
    p2Pose: 'upright',
    optionPose: 'upright',
    captions: false,
  },
  pro1: {
    sameCount: 4,
    sameSets: [['mirror', 'moved', 'mirrorMoved', 'moved2']],
    diffKinds: [],
    maxRecolour: 0,
    mirrorRequired: true,
    nearMoves: false,
    p1Pose: 'upright',
    p2Pose: 'tilt2',
    optionPose: 'tilt2',
    captions: false,
  },
  hard: {
    sameCount: 4,
    sameSets: [['mirror', 'moved', 'mirrorMoved', 'moved2']],
    diffKinds: [],
    maxRecolour: 0,
    mirrorRequired: true,
    nearMoves: true,
    p1Pose: 'tilt2',
    p2Pose: 'tilt2',
    optionPose: 'tilt2',
    captions: false,
  },
};

export const LEVEL_SPEC: Record<Pro1Level, SpecId> = { easy: 'easy', normal: 'pro1', hard: 'hard' };

export const LEVEL_HINT: Record<Pro1Level, string> = {
  easy: 'ชิ้นตั้งตรง มีคำบอกว่าชิ้นที่ 2 หมุนเท่าไร · นับสีอย่างเดียวก็หาคำตอบได้',
  normal: 'ทุกตัวเลือกจำนวนสีถูก (นับสีตัดไม่ได้) · ชิ้นที่ 2 และตัวเลือกเอียง+หมุน 2 แกน · ตัวหลอก: ภาพสะท้อน, ย้าย 1–2 ก้อน',
  hard: 'ทุกชิ้นเอียง+หมุน 2 แกน รวมชิ้นที่ 1 · ก้อนที่ย้ายขยับแค่ช่องข้าง ๆ (ต่างกันนิดเดียว) · ภาพสะท้อน',
};

/** Exam clocks: the Pro 1 review's 15:00 (default) or the mock booklet's 12:00. */
export type ExamClock = 'pro1' | 'booklet';
export const EXAM_CLOCKS: Record<ExamClock, { seconds: number; spec: SpecId; label: string; note: string }> = {
  pro1: { seconds: 15 * 60, spec: 'pro1', label: '15:00 · รีวิว Pro 1', note: 'ความยากระดับ Pro 1 (เอียง+หมุน 2 แกน)' },
  booklet: { seconds: 12 * 60, spec: 'booklet', label: '12:00 · ข้อสอบเก่า', note: 'ความยากตามข้อสอบเก่า (ชิ้นตั้งตรง นับสีตัดได้บางข้อ)' },
};

/** Score key and Pro 1 part. */
export const TEST_ID = 'mock-cube-assembly' as const;
export const PART_ID = 'cube-3d' as const;
/** Options per item. */
export const K = 5;

/** Visibility gate: every cube shows at least this fraction of one face, in every drawing. */
export const MIN_FACE_VISIBLE = 0.25;
/** Raster resolution for the gate, px per cube edge. */
export const GATE_PX = 10;
