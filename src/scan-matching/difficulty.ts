// Difficulty table. The skill is visual search plus exact shape comparison:
// find each shape's twin among 25 across two grids, and do not fall for a
// near twin. Levels differ in how close the 10 lures are to the real thing
// and in how many true pairs share a family (so "same kind" is not enough).
//
// Areas are rendered px² on a PHONE tile (40 px glyph box); a desktop tile
// (56 px) shows each about 2× larger.

import type { Level, LureOp } from './types';

export type LevelSpec = {
  /** Ways a lure differs from its twin (one per lure). */
  lureOps: LureOp[];
  /** 'stretch': one size parameter changes by this fraction… */
  stretch: [number, number];
  /** …and by at least this much in shape units (a thin part stretched 10% would not show). */
  stretchMinAbs: number;
  /** 'cut': the leg of the cut-off corner, shape units. */
  cutLeg: [number, number];
  /** 'notch-add' (and notches on true pairs): width / depth, shape units. */
  notchW: [number, number];
  notchD: [number, number];
  /** Lure vs its twin: differing area range, phone px². */
  lureMin: number;
  lureMax: number;
  /** Lure vs twin: differing area at least ~1.1 px thick (coreDiffPx), phone px². */
  lureCore: number;
  /** Any two shapes that are not (lure, twin): at least this far apart, phone px²… */
  otherMin: number;
  /** …with at least this much of it thick (coreDiffPx). */
  otherCore: number;
  /** A lure's next-nearest shape in the other group is ≥ this × its twin distance. */
  nnMargin: number;
  /** True pairs that share their family with another true pair. */
  siblings: number;
  /** Chance a true-pair shape carries its own notch / cut corner (so neither is a lure tell). */
  baseNotch: number;
  baseCut: number;
  /** Practice boards in a row. */
  practiceBoards: number;
  /** One-line Thai description for the setup screen. */
  hint: string;
};

export const LEVELS: Record<Level, LevelSpec> = {
  easy: {
    lureOps: ['stretch', 'cut'],
    stretch: [0.25, 0.4],
    stretchMinAbs: 0.12,
    cutLeg: [0.42, 0.55],
    notchW: [0.22, 0.3],
    notchD: [0.16, 0.22],
    lureMin: 35,
    lureMax: 400,
    lureCore: 15,
    otherMin: 90,
    otherCore: 30,
    nnMargin: 1.3,
    siblings: 0,
    baseNotch: 0.15,
    baseCut: 0.35,
    practiceBoards: 1,
    hint: 'ตัวหลอกต่างชัด (สัดส่วนต่างมาก หรือมีมุมถูกตัดเพิ่ม) · รูปทุกคู่คนละแบบกัน',
  },
  normal: {
    lureOps: ['mirror', 'turn'],
    stretch: [0, 0],
    stretchMinAbs: 0,
    cutLeg: [0, 0],
    notchW: [0.22, 0.3],
    notchD: [0.16, 0.22],
    lureMin: 40,
    lureMax: 1000,
    lureCore: 15,
    otherMin: 70,
    otherCore: 25,
    nnMargin: 1.15,
    siblings: 4,
    baseNotch: 0.15,
    baseCut: 0.1,
    practiceBoards: 1,
    hint: 'ตัวหลอกเป็นภาพกลับซ้าย–ขวา หรือหมุน 90° ของรูปจริง · มีคู่จริงที่เป็นรูปแบบเดียวกันแต่สัดส่วนต่าง',
  },
  hard: {
    lureOps: ['stretch', 'notch-add', 'notch-remove'],
    stretch: [0.05, 0.1],
    stretchMinAbs: 0.06,
    cutLeg: [0, 0],
    notchW: [0.22, 0.28],
    notchD: [0.16, 0.2],
    lureMin: 10,
    lureMax: 80,
    lureCore: 4,
    otherMin: 60,
    otherCore: 20,
    nnMargin: 1.5,
    siblings: 6,
    baseNotch: 0.4,
    baseCut: 0.1,
    practiceBoards: 2,
    hint: 'ตัวหลอกต่างนิดเดียว (สัดส่วนต่าง 5–10% หรือรอยบากเล็ก) · ฝึก 2 กระดานติดกัน',
  },
};

/** Pairs per board (= scored items). */
export const ITEMS = 20;
/** Exam time choices, seconds; per run only. */
export const TIME_CHOICES = [135, 180, 270] as const;
export const DEFAULT_SECONDS = 180;
