import type { Level, ShapeKind } from './types';

/**
 * Per-level spec of the picture format (5 pictures × 10 items = 50 items).
 *
 * The search is guided: the candidate knows the kind, so the functional set
 * is about shapes / kinds, and each label read costs ~0.25–0.3 s (×1.5–2 with
 * tilt and overlap). Difficulty grows along that skill — more shapes per kind,
 * more same-number decoys, tilt and overlap — never by shrinking the print:
 * the label font is the same at every level.
 *
 * | Level          | Shapes | Kinds                      | Same-number decoys (other kinds) | Reversal (of 10) | Look-alike (of 10) | Tilt  | Overlap        | Size (× nominal) |
 * |----------------|--------|----------------------------|----------------------------------|------------------|--------------------|-------|----------------|------------------|
 * | Easy           | 50     | 5 (no hexagon / trapezoid) | 1                                | 0                | 0                  | none  | none           | 0.95–1.05        |
 * | Normal ≈ Pro 1 | 105    | 7                          | 2–3                              | 3                | 2                  | ±35°  | ≤ 25 % of area | 0.90–1.10        |
 * | Hard           | 135    | 7                          | 3–4                              | 5                | 4                  | any   | ≤ 35 % of area | 0.85–1.25        |
 *
 * Nominal size = NOMINAL × the smallest outline that holds the label with its
 * margin at that rotation. Squares never tilt past ±25° and diamonds (rhombi,
 * 64°/116°) past ±20° on Normal, so a square never stands on its corner.
 */
export type LevelSpec = {
  shapes: number;
  kinds: ShapeKind[];
  /** Same-number decoys of other kinds per target, inclusive range. */
  otherKind: [number, number];
  /** Exact number of the picture's 10 targets that carry a reversed-digit trap. */
  reversal: number;
  /** Exact number of the picture's 10 targets that carry a look-alike-digit trap. */
  lookalike: number;
  /** 'none' = upright; number = ±deg; 'any' = full turn. */
  tilt: 'none' | number | 'any';
  /** Max share of a shape's area covered by other shapes (0 = no overlap at all). */
  maxOverlap: number;
  sizeMin: number;
  sizeMax: number;
  /** Picture size, picture units. */
  width: number;
  height: number;
  /** Share of filler numbers that also appear in another kind (so repeats are no cue). */
  fillerRepeat: number;
};

export const ITEMS_PER_PICTURE = 10;
export const PICTURES = 5;
export const SESSION_ITEMS = ITEMS_PER_PICTURE * PICTURES;
export const CHOICES = 5;
/** At most this many trap letters among the 5 choices. */
export const MAX_TRAP_CHOICES = 3;

const ALL7: ShapeKind[] = ['square', 'circle', 'triangle', 'pentagon', 'hexagon', 'diamond', 'trapezoid'];

export const LEVELS: Record<Level, LevelSpec> = {
  easy: {
    shapes: 50,
    kinds: ['square', 'circle', 'triangle', 'pentagon', 'diamond'],
    otherKind: [1, 1],
    reversal: 0,
    lookalike: 0,
    tilt: 'none',
    maxOverlap: 0,
    sizeMin: 0.95,
    sizeMax: 1.05,
    width: 576,
    height: 384,
    fillerRepeat: 0.2,
  },
  normal: {
    shapes: 105,
    kinds: ALL7,
    otherKind: [2, 3],
    reversal: 3,
    lookalike: 2,
    tilt: 35,
    maxOverlap: 0.25,
    sizeMin: 0.9,
    sizeMax: 1.1,
    width: 756,
    height: 504,
    fillerRepeat: 0.35,
  },
  hard: {
    shapes: 135,
    kinds: ALL7,
    otherKind: [3, 4],
    reversal: 5,
    lookalike: 4,
    tilt: 'any',
    maxOverlap: 0.35,
    sizeMin: 0.85,
    sizeMax: 1.25,
    width: 876,
    height: 584,
    fillerRepeat: 0.4,
  },
};

/** Nominal size over the fitted minimum. */
export const NOMINAL = 1.2;
/** Squares and diamonds keep these tilt caps (deg) whatever the level allows. */
export const SQUARE_TILT_CAP = 25;
export const DIAMOND_TILT_CAP: Record<Level, number> = { easy: 0, normal: 20, hard: 180 };

// ── print metrics (picture units; identical at every level) ──────────────────
/** Label font size. Labels are bold Arial/Helvetica: digits 0.556 em, widest letter (W) 0.944 em, caps 0.716 em. */
export const FS = 14;
export const DIGIT_EM = 0.556;
export const MAX_LETTER_EM = 0.944;
export const CAP_EM = 0.716;
/** Label box: two digits plus the widest letter, cap height plus a hair. */
export const LABEL_W = (2 * DIGIT_EM + MAX_LETTER_EM) * FS;
export const LABEL_H = (CAP_EM + 0.04) * FS;
/** Clearance between a label box and its own outline. */
export const OWN_MARGIN = 2.5;
/** Clearance between a label box and any other outline. */
export const OTHER_CLEAR = 4;
/** Clearance between two label boxes. */
export const LABEL_GAP = 6;
/** Clear gap between outlines that do not overlap (no near-touching). */
export const SHAPE_GAP = 3;
/** When two outlines overlap, the overlap is at least this share of the smaller one (no slivers). */
export const MIN_OVERLAP = 0.03;
/** A vertex never sits this close to another outline (corners stay readable). */
export const VERTEX_CLEAR = 2.5;
/** Share of a shape's outline that lies outside every other shape. */
export const MIN_CLEAR_OUTLINE = 0.6;
/** Picture margin. */
export const MARGIN = 4;

// ── display and readability gates (rendered px) ──────────────────────────────
/**
 * Every level is drawn at one px-per-unit scale (set by the largest picture),
 * so the print is the same size at every level: an Easy picture is simply
 * smaller on screen.
 */
export const REF_W = 876;
export const REF_H = 584;
/** Desktop: the part uses the full window width (up to WIDE_MAX) with the 16rem panel beside the picture. */
export const WIDE_MAX = 1500;
export const PANEL_W = 256;
export const PANEL_GAP = 20;
/** Vertical room taken by the header, paddings and the caption above the picture. */
export const CHROME_H = 150;
/** Desktop gates: label font px at a 1280×720 window, and at 1400×900. */
export const MIN_LABEL_PX_DESKTOP_SMALL = 13;
export const MIN_LABEL_PX_DESKTOP = 16;
/** Phone (390 px): the picture is shown at this px per unit and pans sideways ("ขยาย", the default)… */
export const PHONE_ZOOM_SCALE = 1;
export const MIN_LABEL_PX_PHONE_ZOOM = 13;
/** …or whole in the 366 px content width ("ทั้งภาพ"), an overview only. */
export const PHONE_CONTENT_W = 366;

export const LEVEL_HINT: Record<Level, string> = {
  easy: 'ภาพละ 50 รูป · 5 แบบ · ตั้งตรง ไม่ซ้อนกัน · เลขเดียวกันอยู่ในอีก 1 รูป',
  normal: 'ภาพละ 105 รูป · 7 แบบ · เอียง ±35° ซ้อนกันได้ · กับดักเลขซ้ำ สลับหลัก และเลขคล้าย ใกล้เคียง Pro 1',
  hard: 'ภาพละ 135 รูป · หมุนได้ทุกมุม ซ้อนกันมากขึ้น · กับดักถี่กว่าของจริง',
};
