import { pro1Part, type Pro1Level } from '@/pro1';
import type { EditType, Scale } from './types';

/**
 * Per-level spec. Difficulty grows along the skill being tested — a fast,
 * exact comparison of two typed lines — not by shrinking the print.
 *
 * | Level            | FIRST / LAST length | Error kinds (sub·del·ins·swap) | Where the errors sit                   | Look-alike subs | Gap between errors        | Errors per row |
 * |------------------|---------------------|--------------------------------|----------------------------------------|-----------------|---------------------------|----------------|
 * | Easy             | 3–6 / 4–8           | 45 · 20 · 15 · 20              | word / group starts and ends           | never           | ≥ 2 untouched characters  | 0–5            |
 * | Normal (≈ Pro 1) | 4–9 / 5–13          | 40 · 20 · 15 · 25              | anywhere                               | half            | ≥ 2                       | 0–5            |
 * | Hard             | 6–10 / 9–16         | 45 · 20 · 15 · 20              | inside words, at doubled letters/digits | ~90 %           | ≥ 1, two subs may touch   | 0–6            |
 *
 * Every level: the answer letters are close to uniform over a sheet (each
 * letter of the scale gets ⌊n/L⌋ or ⌈n/L⌉ rows), so the top letter (E on
 * the computer scale, F on paper) is used as often as A. The top letter's
 * rows are split over its counts by `topWeights` (e.g. E = 4 or 5 errors).
 *
 * Exam and simulation always use Normal at the real count and time
 * (47 rows, 6 min) from `src/pro1/spec.ts`; the simulation always uses the
 * computer scale.
 */
export type Placement = 'salient' | 'mixed' | 'interior';

export type LevelSpec = {
  /** Rows in one practice round. */
  practiceItems: number;
  firstLen: [number, number];
  lastLen: [number, number];
  typeWeights: Record<EditType, number>;
  /** Chance a substitution uses a look-alike character. */
  lookalikeP: number;
  placement: Placement;
  /** Chance an edit is aimed at a doubled letter / digit when one exists. */
  doubleP: number;
  /** Chance the 6-digit group has a doubled digit (so "near a double" errors are possible). */
  numberDoubleP: number;
  /** Least untouched characters between two errors of one field. */
  minGap: number;
  /** Two substitutions may sit side by side (still proven to count 2). */
  adjacentSubs: boolean;
  /** Most errors in one field. */
  maxPerField: { name: number; number: number };
  /** Chance an error goes to the number rather than the name. */
  numberShare: number;
  /** Most errors in one row. */
  maxErrors: number;
  /** How the top letter's rows split over error counts, per scale. */
  topWeights: Record<Scale, Record<number, number>>;
};

export const LEVELS: Record<Pro1Level, LevelSpec> = {
  easy: {
    practiceItems: 12,
    firstLen: [3, 6],
    lastLen: [4, 8],
    typeWeights: { sub: 0.45, del: 0.2, ins: 0.15, swap: 0.2 },
    lookalikeP: 0,
    placement: 'salient',
    doubleP: 0,
    numberDoubleP: 0.1,
    minGap: 2,
    adjacentSubs: false,
    maxPerField: { name: 3, number: 3 },
    numberShare: 0.4,
    maxErrors: 5,
    topWeights: { cbt: { 4: 0.7, 5: 0.3 }, paper: { 5: 1 } },
  },
  normal: {
    practiceItems: 12,
    firstLen: [4, 9],
    lastLen: [5, 13],
    typeWeights: { sub: 0.4, del: 0.2, ins: 0.15, swap: 0.25 },
    lookalikeP: 0.5,
    placement: 'mixed',
    doubleP: 0.25,
    numberDoubleP: 0.3,
    minGap: 2,
    adjacentSubs: false,
    maxPerField: { name: 4, number: 3 },
    numberShare: 0.4,
    maxErrors: 5,
    topWeights: { cbt: { 4: 0.6, 5: 0.4 }, paper: { 5: 1 } },
  },
  hard: {
    practiceItems: 12,
    firstLen: [6, 10],
    lastLen: [9, 16],
    typeWeights: { sub: 0.45, del: 0.2, ins: 0.15, swap: 0.2 },
    lookalikeP: 0.9,
    placement: 'interior',
    doubleP: 0.6,
    numberDoubleP: 0.6,
    minGap: 1,
    adjacentSubs: true,
    maxPerField: { name: 4, number: 3 },
    numberShare: 0.4,
    maxErrors: 6,
    topWeights: { cbt: { 4: 0.4, 5: 0.35, 6: 0.25 }, paper: { 5: 0.6, 6: 0.4 } },
  },
};

const SPEC = pro1Part('deviation');

/** The real part: 47 rows in 6 minutes (from the review). */
export const EXAM_ITEMS = SPEC.items;
export const EXAM_SECONDS = SPEC.seconds;

/** No answer letter repeats more than this many rows in a row. */
export const MAX_RUN = 2;

export const LEVEL_HINT: Record<Pro1Level, string> = {
  easy: 'ชื่อสั้น · จุดผิดอยู่หัวหรือท้ายคำ/กลุ่มเลข · ไม่มีตัวหน้าตาคล้าย',
  normal: 'ความยาวเท่าข้อสอบจริง · จุดผิดกระจายทั่วทั้งบรรทัด · ตัวหน้าตาคล้ายครึ่งหนึ่ง',
  hard: 'นามสกุลยาวมาก · จุดผิดซ่อนกลางคำ ติดกันได้ และที่ตัวซ้ำ (TT, SS, 44) · ตัวหน้าตาคล้ายแทบทั้งหมด · ผิดได้ถึง 6 จุด',
};
