// Per-level spec. `normal` is pitched at what the candidate reported for the
// real Pro 1 Number Series part: easier than common practice books, no
// three-level differences, exactly two fraction items in 20.

import type { Pro1Level } from '@/pro1';
import type { RuleKind } from './types';

export type LevelSpec = {
  label: string;
  hint: string;
  /** Items of each rule family in a 20-item set (sums to 20). */
  mix: Record<RuleKind, number>;
  /** Positions per item, the blank included. */
  length: readonly [number, number];
  /** Items in a 20-item set whose blank is inside the series, not at the end. */
  inner: number;
  /** Largest |term| or option allowed. */
  maxAbs: number;
  /** Decreasing series and negative steps. */
  negative: boolean;
  /** Negative terms (Hard only). */
  negativeTerms: boolean;
  /** Geometric multipliers (`-k` means ÷k). */
  geo: readonly number[];
  /** Power sub-types. */
  power: readonly ('sq' | 'cube' | 'prime')[];
  /** Fraction sub-types. */
  fraction: readonly ('lanes' | 'halve' | 'fstep')[];
  /** Max per-step change for arithmetic-type rules. */
  step: number;
};

export const SET_SIZE = 20;

export const LEVELS: Record<Pro1Level, LevelSpec> = {
  easy: {
    label: 'Easy',
    hint: 'ตัวเลขเล็ก กฎชั้นเดียวเป็นส่วนใหญ่ ช่องว่างอยู่ท้ายเสมอ',
    mix: { arith: 6, geo: 4, second: 3, interleave: 2, altops: 1, power: 1, fib: 1, product: 0, fraction: 2 },
    length: [6, 6],
    inner: 0,
    maxAbs: 250,
    negative: false,
    negativeTerms: false,
    geo: [2, 2, 3, -2],
    power: ['sq'],
    fraction: ['lanes', 'halve'],
    step: 9,
  },
  normal: {
    label: 'Pro 1',
    hint: 'ระดับที่ผู้สอบเล่า: เศษส่วน 2 ข้อ ไม่มีผลต่าง 3 ชั้น ช่องว่างกลางชุด ~15%',
    mix: { arith: 4, geo: 3, second: 3, interleave: 2, altops: 2, power: 2, fib: 1, product: 1, fraction: 2 },
    length: [6, 7],
    inner: 3,
    maxAbs: 999,
    negative: true,
    negativeTerms: false,
    geo: [2, 3, 1.5, -2, -3],
    power: ['sq', 'sq', 'prime'],
    fraction: ['lanes', 'halve'],
    step: 15,
  },
  hard: {
    label: 'Hard',
    hint: 'ตัวเลขใหญ่ขึ้น ติดลบได้ ช่องว่างกลางชุดบ่อยขึ้น เศษส่วน 3 ข้อ (ยังไม่มีผลต่าง 3 ชั้น)',
    mix: { arith: 1, geo: 2, second: 3, interleave: 3, altops: 3, power: 2, fib: 2, product: 1, fraction: 3 },
    length: [6, 7],
    inner: 6,
    maxAbs: 9999,
    negative: true,
    negativeTerms: true,
    geo: [2, 3, 4, 1.5, -2, -3, -4],
    power: ['sq', 'cube', 'prime'],
    fraction: ['lanes', 'halve', 'fstep'],
    step: 40,
  },
};

/**
 * Readability gate, measured in em of the question font (see rowEm). On a
 * 390 px phone the row gets 340 px (page and card padding), so 21 em keeps
 * the digits at ≥ 16 px with no wrapping and no sideways scroll.
 */
export const MAX_ROW_EM = 21;
/** Width the question row gets at 390 px (page padding 2×12, card padding 2×12, borders). */
export const PHONE_ROW_PX = 340;
