import { pro1Part, type Pro1Level } from '@/pro1';
import type { EditType } from './types';

/**
 * Per-level spec. Difficulty grows along the skill being tested — a fast,
 * exact character-by-character comparison — not by shrinking the print.
 *
 * | Level            | Name / number length          | Error kinds (sub·del·ins·swap) | Where the errors sit                    | Look-alike subs | Answers 0·1·2·3·4 (%) |
 * |------------------|-------------------------------|--------------------------------|-----------------------------------------|-----------------|-----------------------|
 * | Easy             | surname ≤ 7, first ≤ 6, 5 dig. | 40 · 25 · 15 · 20              | word starts, first / last digits         | never           | 20 · 30 · 30 · 15 · 5 |
 * | Normal (≈ Pro 1) | surname ≤ 11, first ≤ 9, 6–7   | 35 · 25 · 15 · 25              | anywhere                                 | half            | 20 · 32 · 28 · 13 · 7 |
 * | Hard             | surname 6–12, first 4–10, 7    | 40 · 25 · 15 · 20              | inside words, at doubled letters/digits  | ~90 %, + 0 → O  | 20 · 20 · 25 · 20 · 15 |
 *
 * Exam and simulation always use Normal at the real count and time
 * (47 items, 6 min) from `src/pro1/spec.ts`.
 */
export type Placement = 'salient' | 'mixed' | 'interior';

export type LevelSpec = {
  /** Rows in one practice round. */
  practiceItems: number;
  /** Share of each answer 0–4 on a sheet (exact quotas, largest remainder). */
  answerWeights: [number, number, number, number, number];
  surnameLen: [number, number];
  firstLen: [number, number];
  numberLen: [number, number];
  typeWeights: Record<EditType, number>;
  /** Chance a substitution uses a look-alike character. */
  lookalikeP: number;
  placement: Placement;
  /** Chance an edit is aimed at a doubled letter / digit when one exists. */
  doubleP: number;
  /** Chance a number has a doubled digit (so "dropped double" errors are possible). */
  numberDoubleP: number;
  /** Chance a look-alike digit substitution of a 0 uses the letter O. */
  zeroToOP: number;
  /** Most errors in one field. */
  maxPerField: { name: number; number: number };
  /** Chance an error goes to the number rather than the name. */
  numberShare: number;
};

export const LEVELS: Record<Pro1Level, LevelSpec> = {
  easy: {
    practiceItems: 12,
    answerWeights: [0.2, 0.3, 0.3, 0.15, 0.05],
    surnameLen: [4, 7],
    firstLen: [3, 6],
    numberLen: [5, 5],
    typeWeights: { sub: 0.4, del: 0.25, ins: 0.15, swap: 0.2 },
    lookalikeP: 0,
    placement: 'salient',
    doubleP: 0,
    numberDoubleP: 0.1,
    zeroToOP: 0,
    maxPerField: { name: 2, number: 2 },
    numberShare: 0.4,
  },
  normal: {
    practiceItems: 12,
    answerWeights: [0.2, 0.32, 0.28, 0.13, 0.07],
    surnameLen: [4, 11],
    firstLen: [3, 9],
    numberLen: [6, 7],
    typeWeights: { sub: 0.35, del: 0.25, ins: 0.15, swap: 0.25 },
    lookalikeP: 0.5,
    placement: 'mixed',
    doubleP: 0.25,
    numberDoubleP: 0.3,
    zeroToOP: 0,
    maxPerField: { name: 3, number: 2 },
    numberShare: 0.4,
  },
  hard: {
    practiceItems: 12,
    answerWeights: [0.2, 0.2, 0.25, 0.2, 0.15],
    surnameLen: [6, 12],
    firstLen: [4, 10],
    numberLen: [7, 7],
    typeWeights: { sub: 0.4, del: 0.25, ins: 0.15, swap: 0.2 },
    lookalikeP: 0.9,
    placement: 'interior',
    doubleP: 0.6,
    numberDoubleP: 0.6,
    zeroToOP: 0.5,
    maxPerField: { name: 3, number: 2 },
    numberShare: 0.4,
  },
};

const SPEC = pro1Part('deviation');

/** The real part: 47 rows in 6 minutes (from the review). */
export const EXAM_ITEMS = SPEC.items;
export const EXAM_SECONDS = SPEC.seconds;

/** Answer choices 0–4 → k = 5 for the formula-score note. */
export const K = 5;
export const MAX_ERRORS = 4;

/** No answer value repeats more than this many rows in a row. */
export const MAX_RUN = 2;

export const LEVEL_HINT: Record<Pro1Level, string> = {
  easy: 'ชื่อสั้น เลข 5 หลัก · จุดผิดอยู่ต้นคำหรือหัวท้ายตัวเลข · ไม่มีตัวหน้าตาคล้าย',
  normal: 'ความยาวเท่าข้อสอบจริง · จุดผิดกระจายทั่วทั้งแถว · ตัวหน้าตาคล้ายครึ่งหนึ่ง',
  hard: 'เลข 7 หลัก · จุดผิดซ่อนกลางคำและที่ตัวซ้ำ (tt, ss, 44) · ตัวหน้าตาคล้ายแทบทั้งหมด รวม 0 กับ O',
};
