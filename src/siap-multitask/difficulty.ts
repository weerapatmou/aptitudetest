// Practice pacing for the five tasks. SIAP describes each task as easy on its own;
// the load comes from running them together. These rates are our practice
// estimates, not SIAP figures.

import type { VerbalKind, VerbalLoad } from '@/shared/verbal';
import type { Pace } from './types';

export type Range = readonly [number, number];

export type PaceSpec = {
  label: string;
  /** Task 1: gap between lamp events (s) and how long the lamp stays green (s). */
  lampGap: Range;
  lampWindow: number;
  /** Task 2: how long one number stays in the arrow (s). */
  arrowEpoch: Range;
  /** Task 3: one item every N seconds counts as full marks for the self-paced list. */
  mathTargetSec: number;
  /** Task 4: gap between excursions (s), time allowed after the needle leaves the band (s). */
  excursionGap: Range;
  excursionWindow: number;
  /** Task 4: gap between "report position" prompts (s) and the time to answer (s). */
  reportGap: Range;
  reportWindow: number;
  /** Task 5: gap between spoken questions (s), time to answer (s) and question load. */
  verbalGap: Range;
  verbalWindow: number;
  verbalLoad: VerbalLoad;
};

export const PACE_SPEC: Record<Pace, PaceSpec> = {
  relaxed: {
    label: 'สบาย · Relaxed',
    lampGap: [18, 28],
    lampWindow: 8,
    arrowEpoch: [11, 16],
    mathTargetSec: 14,
    excursionGap: [22, 34],
    excursionWindow: 8,
    reportGap: [32, 46],
    reportWindow: 10,
    verbalGap: [24, 34],
    verbalWindow: 18,
    verbalLoad: 1,
  },
  standard: {
    label: 'มาตรฐาน · Standard',
    lampGap: [13, 22],
    lampWindow: 6,
    arrowEpoch: [8, 13],
    mathTargetSec: 11,
    excursionGap: [17, 28],
    excursionWindow: 6,
    reportGap: [26, 40],
    reportWindow: 8,
    verbalGap: [18, 28],
    verbalWindow: 15,
    verbalLoad: 2,
  },
  busy: {
    label: 'หนาแน่น · Busy',
    lampGap: [9, 15],
    lampWindow: 5,
    arrowEpoch: [6, 10],
    mathTargetSec: 9,
    excursionGap: [13, 21],
    excursionWindow: 5,
    reportGap: [20, 30],
    reportWindow: 7,
    verbalGap: [14, 22],
    verbalWindow: 12,
    verbalLoad: 2,
  },
};

/** SIAP's task-5 examples: a capital, a day of the week, 13 × 11. */
export const MU_VERBAL_KINDS: readonly VerbalKind[] = ['capital', 'dayArith', 'teenTimes', 'twoByOne', 'timeArith'];

/** 330 s is the SIAP-described run; the shorter ones are for practice. */
export const DURATIONS = [
  { sec: 60, label: '1 นาที', note: 'ฝึก' },
  { sec: 120, label: '2 นาที', note: 'ฝึก' },
  { sec: 180, label: '3 นาที', note: 'ฝึก' },
  { sec: 330, label: '5.5 นาที', note: 'ตาม SIAP' },
] as const;

// ── geometry shared by the schedule, the UI and the scorer ───────────────────

export const GRID_COLS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
export const GRID_ROWS = 6;
export const coordLabel = (col: number, row: number) => `${GRID_COLS[col]}-${row + 1}`;

/** The designated band on the 0–100 gauge. */
export const BAND: Range = [28, 72];
/** Report zones 1 (bottom) … 5 (top), 20 units each. */
export const ZONES = 5;
/** Near a zone line both neighbouring zones are accepted. */
export const ZONE_TOLERANCE = 2.5;
/** Where an excursion parks the needle. */
export const EXCURSION_TARGET = { up: 88, down: 12 } as const;
export const EXCURSION_RAMP_MS = 2000;
export const RETURN_RAMP_MS = 700;

/** Task 2: an entry for the previous number is still accepted this long after it changes. */
export const ARROW_GRACE_MS = 1200;
/** Task 2: numbers shown for less than this (the last one, cut by the end) are not scored. */
export const ARROW_MIN_EPOCH_MS = 3000;

/** Errors cost half an item in every task score (practice rule). */
export const ERROR_WEIGHT = 0.5;
