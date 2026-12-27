// Per-level spec for Jigsaw. `normal` is pitched at the mock booklet's part:
// 4–5 loose pieces, some with circular-arc edges, some turned over, and five
// cut-up figures of the same outline. The skill is 2D assembly (mental
// rotation + reflection of parts and matching them to regions); the booklet
// gives 20 items in 6 minutes, 18 s each.
//
// Units: the uncut outline is about 100 units across. On a 390 px phone the
// option cards draw ~1.0 px per unit and on desktop ~1.4, so `minDiff` (the
// least distance, under any turn or flip, between a wrong option's worst
// region and every piece) is also roughly its size in phone px.

import type { Pro1Level } from '@/pro1';
import { ALL_OUTLINES, CONVEX, type OutlineKind } from './geom/outlines';

export type DistractorPlan = 'layouts' | 'moves';

export type LevelSpec = {
  label: string;
  hint: string;
  /** Piece count range (inclusive). */
  pieces: readonly [number, number];
  /** Arc cuts per item (inclusive range, capped at pieces − 1). */
  arcs: readonly [number, number];
  outlines: readonly OutlineKind[];
  /**
   * 'layouts': 3 different cut layouts + 1 with a cut missing or extra (Easy).
   * 'moves': 2×2 design on two cuts (moved, moved, both moved) + 1 different layout.
   */
  plan: DistractorPlan;
  /** Cut move along the boundary, as a fraction of the outline size (moves plan). */
  move: readonly [number, number];
  /** Share of pieces shown turned over (mirrored). */
  flipShare: number;
  /** Least turn (deg) of a shown piece away from its place in the figure. */
  minTurn: number;
  /** Least distance (units) from a wrong option's worst region to every piece. */
  minDiff: number;
  /** Least piece area as a share of the mean piece. */
  minAreaShare: number;
};

export const LEVELS: Record<Pro1Level, LevelSpec> = {
  easy: {
    label: 'Easy',
    hint: '3 ชิ้น ตัดตรง รูปนูน ตัวเลือกผิดแบ่งต่างกันชัด หรือจำนวนช่องไม่เท่า',
    pieces: [3, 3],
    arcs: [0, 0],
    outlines: CONVEX,
    plan: 'layouts',
    move: [0, 0],
    flipShare: 0.2,
    minTurn: 30,
    minDiff: 11,
    minAreaShare: 0.5,
  },
  normal: {
    label: 'Mock',
    hint: 'ระดับข้อสอบเก่า: 4–5 ชิ้น มีขอบโค้ง พลิกบางชิ้น ตัวเลือกผิดเลื่อนเส้นตัด 1–2 เส้น',
    pieces: [4, 5],
    arcs: [1, 2],
    outlines: ALL_OUTLINES.filter((k) => k !== 'stick'),
    plan: 'moves',
    move: [0.16, 0.26],
    flipShare: 0.4,
    minTurn: 30,
    minDiff: 9,
    minAreaShare: 0.45,
  },
  hard: {
    label: 'Hard',
    hint: '5–6 ชิ้น โค้งมากขึ้น พลิกครึ่งหนึ่ง รูปเว้า (ดาว กากบาท รูปคน) เส้นตัดเลื่อนน้อย',
    pieces: [5, 6],
    arcs: [2, 3],
    outlines: ALL_OUTLINES,
    plan: 'moves',
    move: [0.08, 0.15],
    flipShare: 0.5,
    minTurn: 30,
    minDiff: 6.5,
    minAreaShare: 0.4,
  },
};

/** Sagitta of an arc cut, as a share of its chord. */
export const ARC_BULGE: readonly [number, number] = [0.14, 0.32];

/** Chord rules shared by every level. */
export const CHORD = { minAngle: 28, cornerGap: 7, minLen: 18 } as const;
/** Least piece thickness (2·area/perimeter, units). */
export const MIN_THICK = 5.5;

/** Two regions are "the same piece" when the best turn/flip brings them within this (units). */
export const MATCH_TOL = 2.2;

/** The scatter panel for the loose pieces (units). Height grows if the pieces need it. */
export const PANEL_W = 200;
export const PANEL_H = [110, 120, 132, 145] as const;
/** Least gap between two loose pieces, and between a piece and the panel edge. */
export const PIECE_GAP = 6;

/** Option card viewBox side (units) around the ~100-unit outline. */
export const VIEW_SIDE = 108;

/** Rendered px per unit at 390 px (366 px row, 3 cards per row) — the phone readability gate uses it. */
export const PHONE_PX_PER_UNIT = 0.95;
/** Least rendered px for a wrong option's difference on a phone. */
export const MIN_DIFF_PX = 6;

export const SET_SIZE = 20;
