import type { Pro1Level } from '@/pro1';
import type { OrientedFig, PolygonFig, TemplateKind } from './types';

/**
 * Per-level spec. Difficulty rises along what the test measures — inductive
 * reasoning over a picture series: how many attributes change at once, how
 * large and how visible each step is, and whether the series splits into two
 * interleaved sub-series.
 *
 * Normal is pitched at the reported Pro 1 level ("easier than the practice
 * material"): two independent rules with plain steps.
 */
export type LevelSpec = {
  /** Attributes that change (non-interleaved items). */
  rules: 1 | 2 | 3;
  /** Share of interleaved items (odd and even frames follow their own rules). */
  interleaveShare: number;
  /** Template weights. */
  templates: Partial<Record<TemplateKind, number>>;
  /** Rotation steps (45° units, both directions are used). */
  rotSteps: readonly number[];
  /** Track steps (places). */
  posSteps: readonly number[];
  /** Corner steps of the orbiting mark. 2 only on the pentagon. */
  markSteps: readonly number[];
  polygons: readonly PolygonFig[];
  oriented: readonly OrientedFig[];
  /**
   * Bisect the options on one constant attribute as well (a level with one
   * rule needs a second axis so its six options can all differ).
   */
  constCoord: boolean;
};

export const LEVELS: Record<Pro1Level, LevelSpec> = {
  easy: {
    rules: 1,
    interleaveShare: 0,
    templates: { centre: 3, orbit: 2, grid: 2, pips: 2 },
    rotSteps: [2],
    posSteps: [1],
    markSteps: [1],
    polygons: ['triangle', 'square'],
    oriented: ['arrow', 'flag', 'ell', 'tee'],
    constCoord: true,
  },
  normal: {
    rules: 2,
    interleaveShare: 0,
    templates: { centre: 3, orbit: 3, grid: 2, pips: 2 },
    rotSteps: [1, 2],
    posSteps: [1, 2],
    markSteps: [1],
    polygons: ['triangle', 'square', 'pentagon'],
    oriented: ['arrow', 'flag', 'ell', 'tee'],
    constCoord: false,
  },
  hard: {
    rules: 3,
    interleaveShare: 0.4,
    templates: { centre: 3, orbit: 3, grid: 2, pips: 1 },
    rotSteps: [1, 2, 3],
    posSteps: [1, 2, 3],
    markSteps: [1, 2],
    polygons: ['square', 'pentagon', 'hexagon'],
    oriented: ['arrow', 'flag', 'ell', 'tee'],
    constCoord: false,
  },
};

/** One line per level for the setup screen and badges. */
export const LEVEL_HINT: Record<Pro1Level, string> = {
  easy: 'เปลี่ยน 1 อย่าง · หมุนทีละ 90° · เลื่อนทีละ 1 ช่อง',
  normal: 'เปลี่ยน 2 อย่างพร้อมกัน (ระดับเดียวกับที่ผู้สอบเล่า)',
  hard: 'เปลี่ยน 3 อย่าง หรือภาพคี่–ภาพคู่มีกฎแยกกัน 2 ชุด',
};

/** Rendered-size gates. Sequence frames are never narrower than this (390 px phone, 4 per row). */
export const GATE = {
  /** Smallest frame side in CSS px (phone). */
  minFramePx: 80,
  /** Typical desktop frame side in CSS px. */
  desktopFramePx: 118,
  /** Two options must differ in at least this many rendered pixels at `minFramePx`. */
  minOptionDiffPx: 40,
  /** …and in at least this fraction of the larger option's ink. */
  minOptionDiffRel: 0.06,
  /** Smallest drawn feature (diameter) in px at `minFramePx`. */
  minFeaturePx: 6,
  /** Smallest gap between separate elements in px at `minFramePx`. */
  minGapPx: 2,
} as const;
