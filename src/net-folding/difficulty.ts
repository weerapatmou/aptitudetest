import type { Difficulty, ErrorType, SolidKind } from './types';

/**
 * Per-level spec. Difficulty grows along the skill being tested — folding a
 * pattern in the mind and tracking where each face goes and which way its
 * symbol points:
 *
 * | Level  | Solids                 | Nets                 | Direction           | Distractors                                    |
 * |--------|------------------------|----------------------|---------------------|------------------------------------------------|
 * | Easy   | cube                   | the 6 "1-4-1" nets   | net → cube          | opposite faces shown together, swapped faces,  |
 * |        |                        |                      |                     | a symbol turned 180°                           |
 * | Normal | cube                   | all 11 cube nets     | net → cube          | symbol turned 90/180/270°, swapped faces,      |
 * |        |                        |                      |                     | mirrored arrangement — never opposite faces    |
 * | Hard   | cube 40% · 1×1×2 box   | all 11 / random      | net → cube 50%,     | symbol turned 90° only, mirrored arrangement,  |
 * |        | 30% · triangular prism | spanning-tree nets   | cube → net 50%      | swapped faces                                  |
 *
 * Exam times are practice estimates, not official SIAP figures.
 */
export type LevelSpec = {
  solids: [SolidKind, number][];
  reverseP: number;
  cubeNets: 'family141' | 'all';
  distractors: ErrorType[];
  /** Quarter turns a "rotate" distractor may use on a square face (triangles use 1–2 third turns). */
  rotateSteps: number[];
  /** Glyphs to draw from. */
  glyphPool: number[];
  /** Exam-mode seconds per item (practice estimate). */
  secPerItem: number;
};

export const LEVELS: Record<Difficulty, LevelSpec> = {
  easy: {
    solids: [['cube', 1]],
    reverseP: 0,
    cubeNets: 'family141',
    distractors: ['opposite', 'swap', 'rotate'],
    rotateSteps: [2],
    glyphPool: [0, 1, 2, 3, 5, 7],
    secPerItem: 45,
  },
  normal: {
    solids: [['cube', 1]],
    reverseP: 0,
    cubeNets: 'all',
    distractors: ['rotate', 'swap', 'mirror'],
    rotateSteps: [1, 2, 3],
    glyphPool: [0, 1, 2, 3, 4, 5, 6, 7],
    secPerItem: 50,
  },
  hard: {
    solids: [
      ['cube', 0.4],
      ['box', 0.3],
      ['prism', 0.3],
    ],
    reverseP: 0.5,
    cubeNets: 'all',
    distractors: ['rotate', 'mirror', 'swap'],
    rotateSteps: [1, 3],
    glyphPool: [0, 1, 2, 3, 4, 5, 6, 7],
    secPerItem: 70,
  },
};

export const DIFFICULTY_HINT: Record<Difficulty, string> = {
  easy: 'ลูกบาศก์ แบบคลี่ตระกูล 1-4-1 · ตัวลวงดูง่าย (เห็นหน้าตรงข้ามพร้อมกัน, สลับหน้า, สัญลักษณ์กลับหัว)',
  normal: 'ลูกบาศก์ ครบ 11 แบบคลี่ · ตัวลวง: สัญลักษณ์หมุนผิด 90°, สลับหน้า, ภาพสะท้อนกระจก',
  hard: 'ลูกบาศก์ / กล่อง 1×1×2 / ปริซึมสามเหลี่ยม · มีโจทย์ย้อนกลับ (กล่อง → แบบคลี่) · ตัวลวงหมุนผิดแค่ 90°',
};
