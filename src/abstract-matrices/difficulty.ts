import type { Difficulty, RuleKind } from './types';

/**
 * Per-level spec. Difficulty grows along the skill — inducing row rules over
 * more attributes at once, and harder rule kinds — not by making shapes
 * smaller (Carpenter, Just & Shell 1990: the number of rule tokens is the
 * main driver of matrix difficulty).
 *
 * | Level  | Layouts            | Rules that change along the rows                 | Options bisected on |
 * |--------|--------------------|--------------------------------------------------|---------------------|
 * | Easy   | centre, grid       | 1 rule kind (row-constant / progression /        | ruled + 1 constant  |
 * |        |                    | distribution of three) on 1–2 attributes         | attribute           |
 * | Normal | centre, grid       | 2 attributes, 2 different rule kinds             | the 2 ruled ones    |
 * | Hard   | 2×2 / 3×3 grid     | 3: number add/sub or position XOR/union          | 3 ruled             |
 * |        |                    | + 2 of type/size/fill                            |                     |
 * | Expert | outline over grid  | 3–4 across two overlaid components, incl.        | 3 ruled             |
 * |        |                    | arithmetic or XOR/union                          |                     |
 */
export type LevelSpec = {
  layouts: Array<'center' | 'grid' | 'outIn'>;
  /** How many attributes change along the rows. */
  ruledCount: [number, number];
  /** Rule kinds for the "visual" attributes (type/size/fill/rotation/outer). */
  visualKinds: RuleKind[];
  /** Rule kinds for number / position when they are ruled. */
  numPosKinds: RuleKind[];
  /** Number/position must be ruled (with a numPosKinds rule). */
  numPosRuled: boolean;
  /** All ruled attributes share one rule kind (Easy). */
  singleKind: boolean;
  /** Ruled attributes use pairwise-different kinds where possible. */
  distinctKinds: boolean;
  /** Practice-estimate seconds per item in exam mode (not an official SIAP figure). */
  examSecPerItem: number;
};

export const LEVELS: Record<Difficulty, LevelSpec> = {
  easy: {
    layouts: ['center', 'grid'],
    ruledCount: [1, 2],
    visualKinds: ['constant', 'progression', 'distribute3'],
    numPosKinds: ['progression', 'distribute3'],
    numPosRuled: false,
    singleKind: true,
    distinctKinds: false,
    examSecPerItem: 45,
  },
  normal: {
    layouts: ['center', 'grid'],
    ruledCount: [2, 2],
    visualKinds: ['constant', 'progression', 'distribute3'],
    numPosKinds: ['progression', 'distribute3'],
    numPosRuled: false,
    singleKind: false,
    distinctKinds: true,
    examSecPerItem: 60,
  },
  hard: {
    layouts: ['grid'],
    ruledCount: [3, 3],
    visualKinds: ['constant', 'progression', 'distribute3'],
    numPosKinds: ['add', 'sub', 'union', 'xor'],
    numPosRuled: true,
    singleKind: false,
    distinctKinds: false,
    examSecPerItem: 75,
  },
  expert: {
    layouts: ['outIn'],
    ruledCount: [3, 4],
    visualKinds: ['constant', 'progression', 'distribute3'],
    numPosKinds: ['add', 'sub', 'union', 'xor'],
    numPosRuled: true,
    singleKind: false,
    distinctKinds: false,
    examSecPerItem: 90,
  },
};

export const DIFFICULTY_HINT: Record<Difficulty, string> = {
  easy: 'กฎเดียว ใช้กับ 1–2 คุณสมบัติ (เช่น ขนาดใหญ่ขึ้นทีละขั้น)',
  normal: '2 กฎพร้อมกัน บนคุณสมบัติต่างกัน',
  hard: '3 กฎ รวมการบวก/ลบจำนวน หรือ XOR/รวมตำแหน่ง',
  expert: 'ภาพซ้อน 2 ชั้น (กรอบนอก + ตารางใน) 3–4 กฎ',
};

/** Rule kinds that only make sense on number (arithmetic) or position (logic). */
export const ARITH_KINDS: RuleKind[] = ['add', 'sub'];
export const LOGIC_KINDS: RuleKind[] = ['union', 'xor'];
