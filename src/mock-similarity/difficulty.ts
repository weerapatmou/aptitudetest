import { mockPart } from '@/mock';
import type { Pro1Level } from '@/pro1';
import type { ChangeKind, ShapeKind } from './types';

/**
 * Per-level spec. Difficulty grows along the skill the part measures — a fast,
 * exact visual comparison of a model with five near-copies — by making the
 * one changed detail smaller and the pictogram busier, not by shrinking it.
 *
 * | Level            | Elements | Body               | Change size (share of the model's ink)          | Floor   | Focal items |
 * |------------------|----------|--------------------|-------------------------------------------------|---------|-------------|
 * | Easy             | 4–5      | any size, big parts | all 4 large: 7–50 % (focal: 5–50 %)            | 2.5 u²  | 30 %        |
 * | Normal (≈ mock)  | 4–7      | any size           | mixed: 2 small 3.5–9 % + 2 large 9–35 %         | 1.5 u²  | 35 %        |
 * |                  |          |                    | (focal: 2 small 3.5–9 % + 2 mid 6–20 %)         |         |             |
 * | Hard             | 5–7      | large (ink ≥ 40 u²) | all 4 small: 2.8–6 % (about 3–5 %)             | 1.25 u² | 40 %        |
 *
 * All ten change kinds are used on every level; the level sets their size.
 * A focal item puts all four changes on one element, so the options differ in
 * one place only and every version of it is different: comparing the
 * options with each other cannot find the key, only comparing with the
 * model can. On the other items the four changes are of four different kinds.
 * In every non-focal item a set number of distractors (0–4, evenly spread
 * over a sheet) gain ink and the rest lose it, so the key's rank by amount of
 * black is spread too.
 *
 * u² = one square unit of the 12 × 12 glyph grid (36 raster px). The floor is
 * an absolute minimum on top of the share, so a change is never a hairline:
 * at the 42 px phone glyph (3.5 px per unit before the per-item crop, which
 * only enlarges) 1.25 u² is ≥ 15 px² of changed ink, part of it at least
 * 0.5 u thick.
 *
 * Exam and the simulation part always use Normal at the booklet's count and
 * time: 60 items in 5:00 (5 s per item), 3 pages of 20.
 */
export type Band = readonly [number, number];

export type LevelSpec = {
  practiceItems: number;
  /** Ink parts attached to the body. */
  parts: readonly [number, number];
  /** White holes / notches. */
  holes: readonly [number, number];
  /** Chance one of the parts (or holes) is a counted row (dots, ticks, windows). */
  groupP: number;
  bodies: readonly ShapeKind[];
  /** Change-size bands, one per distractor (shuffled over B–E). */
  bands: readonly Band[];
  /** Absolute floor for any change, square units. */
  floorU2: number;
  /** Body from the large end of its size range (small details are then a small share of the ink). */
  bigBody: boolean;
  /** Model ink, square units. */
  inkU2: readonly [number, number];
  /** Focal items: the bands for their four changes (all on one element). */
  focalBands: readonly Band[];
  /** Parts and holes from the large end of the size range. */
  bigParts: boolean;
  /** Change kinds this level may use. */
  kinds: readonly ChangeKind[];
  /** Share of focal items: all four changes on one element (options differ in one place only). */
  focalP: number;
  /** The model is at least this far from its own mirror image (share of ink). */
  minAsym: number;
};

const SMALL: Band = [0.035, 0.09];
const LARGE: Band = [0.09, 0.35];
const BIG: Band = [0.07, 0.5];
const MID: Band = [0.06, 0.2];
const WIDE: Band = [0.05, 0.5];
const TINY: Band = [0.028, 0.06];

export const LEVELS: Record<Pro1Level, LevelSpec> = {
  easy: {
    practiceItems: 20,
    parts: [2, 3],
    holes: [1, 1],
    groupP: 0.45,
    bodies: ['rect', 'rrect', 'disc', 'half'],
    bands: [BIG, BIG, BIG, BIG],
    floorU2: 2.5,
    bigBody: false,
    inkU2: [28, 75],
    focalBands: [WIDE, WIDE, WIDE, WIDE],
    bigParts: true,
    kinds: ['mirror', 'remove', 'add', 'fill', 'hollow', 'shift', 'swap', 'rotate', 'resize', 'count'],
    focalP: 0.3,
    minAsym: 0.12,
  },
  normal: {
    practiceItems: 20,
    parts: [2, 4],
    holes: [1, 2],
    groupP: 0.55,
    bodies: ['rect', 'rrect', 'disc', 'half', 'trap'],
    bands: [SMALL, SMALL, LARGE, LARGE],
    floorU2: 1.5,
    bigBody: false,
    inkU2: [28, 80],
    focalBands: [SMALL, SMALL, MID, MID],
    bigParts: false,
    kinds: ['mirror', 'remove', 'add', 'fill', 'hollow', 'shift', 'swap', 'resize', 'rotate', 'count'],
    focalP: 0.35,
    minAsym: 0.1,
  },
  hard: {
    practiceItems: 20,
    parts: [3, 4],
    holes: [1, 2],
    groupP: 0.65,
    bodies: ['rect', 'rrect', 'disc', 'half', 'trap'],
    bands: [TINY, TINY, TINY, TINY],
    floorU2: 1.25,
    bigBody: true,
    inkU2: [40, 85],
    focalBands: [TINY, TINY, TINY, TINY],
    bigParts: false,
    kinds: ['mirror', 'remove', 'add', 'fill', 'hollow', 'shift', 'swap', 'resize', 'rotate', 'count'],
    focalP: 0.4,
    minAsym: 0.08,
  },
};

export const LEVEL_HINT: Record<Pro1Level, string> = {
  easy: 'จุดต่างใหญ่ เช่น ส่วนหายทั้งชิ้น กลับซ้าย–ขวา',
  normal: 'จุดต่างทั้งใหญ่และเล็กปนกัน เหมือนข้อสอบเก่า',
  hard: 'จุดต่างเล็กทุกข้อ (ราว 3–5% ของพื้นที่สีดำ) รูปซับซ้อนขึ้น',
};

const SPEC = mockPart('similarity');
/** Booklet: 60 items in 5 minutes. */
export const EXAM_ITEMS = SPEC.items;
export const EXAM_SECONDS = SPEC.seconds;
export const PAGE_SIZE = 20;
/** Options per item (A–E). */
export const K = SPEC.options;

/** Rendered glyph size, px: desktop and the 390 px phone layout. */
export const GLYPH_PX = { desktop: 52, phone: 42 } as const;
