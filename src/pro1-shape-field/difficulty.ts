import type { AnswerLayout, Level, ShapeKind, TypedLayout } from './types';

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

/** Level hints of the 5-choice layout (kept for callers of round 5). */
export const LEVEL_HINT: Record<Level, string> = {
  easy: 'ภาพละ 50 รูป · 5 แบบ · ตั้งตรง ไม่ซ้อนกัน · เลขเดียวกันอยู่ในอีก 1 รูป',
  normal: 'ภาพละ 105 รูป · 7 แบบ · เอียง ±35° ซ้อนกันได้ · กับดักเลขซ้ำ สลับหลัก และเลขคล้าย ใกล้เคียง Pro 1',
  hard: 'ภาพละ 135 รูป · หมุนได้ทุกมุม ซ้อนกันมากขึ้น · กับดักถี่กว่าของจริง',
};

// ═════════════════════════════════════════════════════════════════════════════
// Answer layouts (round 6). The same 50 items and 6:00, three ways to answer:
//
// | Layout   | Thai label    | Picture                         | Questions on screen            | Answer        |
// |----------|---------------|---------------------------------|--------------------------------|---------------|
// | `strip`  | แถบ 10 ข้อ    | 5 strips, aspect ≈ 4.7 : 1      | the strip's 10 cards below it  | type a letter |
// | `sheet`  | แผ่นเต็ม      | one tall picture for all 50     | 50 cards in 4 columns          | type a letter |
// | `choice` | เลือก 1 ใน 5  | 5 pictures × 10 (LEVELS above)  | the current card               | 5 buttons     |
//
// Density by Guided Search (Wolfe): the taker knows the kind, so the
// functional set is about shapes ÷ kinds; each label read costs ~0.3 s, ×1.5–2
// when tilted or overlapped; finding the kind's members, reading the card and
// typing add ~2 s. Pro 1 pace is 7.2 s per item (40 in 6:00 reviewed; 50 here).
//
// | Layout · level | Shapes | Kinds    | Tilt  | Overlap | Size (× nominal) | Set ≈ shapes/kinds | Est. s/item          |
// |----------------|--------|----------|-------|---------|------------------|--------------------|----------------------|
// | strip · Easy   | 20     | 4 △○□⬡  | none  | none    | 0.95–1.05        | 5                  | 2 + 2.5×0.3 ≈ 2.8    |
// | strip · Normal | 32     | 7        | ±35°  | ≤ 25 %  | 0.90–1.10        | 4.6                | 2 + 2.3×0.3×1.75 ≈ 3.2 (+ tilt/overlap search) |
// | strip · Hard   | 42     | 7        | any   | ≤ 35 %  | 0.85–1.25        | 6                  | 2 + 3×0.3×2 ≈ 3.8    |
// | sheet · Easy   | 60     | 4 △○□⬡  | none  | none    | 0.95–1.05        | 15                 | 2 + 7.5×0.3 ≈ 4.3    |
// | sheet · Normal | 110    | 4 △○□⬡  | none  | none    | 0.75–1.35        | 27.5               | 2 + 13.8×0.3 ≈ 6.1 ≈ Pro 1 |
// | sheet · Hard   | 130    | 7        | ±35°  | ≤ 15 %  | 0.85–1.25        | 18.6               | 2 + 9.3×0.3×1.75 ≈ 6.9 |
//
// Traps (exact per picture, checked by verify.ts), as in round 5: the same
// number in other kinds (every target's number is written in `group` kinds in
// all, so typing the letter of "any shape with that number" is right 1/group
// of the time), reversed digits and look-alike digits in the same kind. In
// the typed layouts two targets may share a number in different kinds
// (□43 and ○43 both asked): each is then the other's same-number trap.
// ═════════════════════════════════════════════════════════════════════════════

export { ANSWER_LAYOUTS, type AnswerLayout, type TypedLayout } from './types';
export const LAYOUT_TH: Record<AnswerLayout, string> = { strip: 'แถบ 10 ข้อ', sheet: 'แผ่นเต็ม', choice: 'เลือก 1 ใน 5' };
export const LAYOUT_NOTE: Record<AnswerLayout, string> = {
  strip: 'แถบภาพยาว 1 แถบ + โจทย์ 10 ข้อด้านล่าง พิมพ์ตัวอักษร ครบ 10 ข้อเปลี่ยนแถบ (5 แถบ)',
  sheet: 'ภาพใหญ่ภาพเดียว + โจทย์ 50 ข้อ 4 คอลัมน์ พิมพ์ตัวอักษรทีละข้อ',
  choice: 'ภาพ 5 ภาพ ภาพละ 10 ข้อ เลือกตัวอักษรจาก 5 ปุ่ม (แบบรอบก่อน)',
};

/** The geometry a layout needs (layout.ts and the geometry checks of verify.ts read only this). */
export type GeoSpec = {
  shapes: number;
  kinds: ShapeKind[];
  tilt: 'none' | number | 'any';
  maxOverlap: number;
  sizeMin: number;
  sizeMax: number;
  /** Nominal size over the fitted minimum; sizeMin × nominal ≥ 1 so the label always fits. */
  nominal: number;
  /** Diamonds never tilt past this (deg); squares keep SQUARE_TILT_CAP. */
  diamondCap: number;
  width: number;
  height: number;
};

export type TypedSpec = GeoSpec & {
  /** Items per picture and pictures per session (items × pictures = 50). */
  items: number;
  pictures: number;
  /**
   * Kinds that carry each target's number, the target included (inclusive
   * range): otherKind traps per target = group − 1.
   */
  group: [number, number];
  /** Weights of 1, 2 and 3 targets sharing one number (in different kinds). */
  perGroup: [number, number, number];
  /** Exact counts per picture of targets with a reversed-digit / look-alike-digit trap. */
  reversal: number;
  lookalike: number;
  /** Share of filler numbers that also appear in another kind. */
  fillerRepeat: number;
  /** Spread: targets fall into a cols × rows grid, at most maxPerCell per cell. */
  cols: number;
  rows: number;
  maxPerCell: number;
  /** Fewest distinct letters on a picture (typing "a letter seen" stays a long shot). */
  minLetters: number;
  /** Fewest filler shapes (labels that are neither a target nor a trap). */
  minFillers: number;
};

const FOUR: ShapeKind[] = ['triangle', 'circle', 'square', 'hexagon'];

/** Strips: aspect ≈ 4.7 : 1 (the user's 1026 × 217 px), 10 items each, 5 strips. */
export const STRIP: Record<Level, TypedSpec> = {
  easy: {
    shapes: 20, kinds: FOUR, tilt: 'none', maxOverlap: 0, sizeMin: 0.95, sizeMax: 1.05, nominal: NOMINAL, diamondCap: 0,
    width: 680, height: 145, items: 10, pictures: 5,
    group: [2, 2], perGroup: [0.6, 0.4, 0], reversal: 0, lookalike: 0, fillerRepeat: 0.2,
    cols: 5, rows: 1, maxPerCell: 3, minLetters: 11, minFillers: 3,
  },
  normal: {
    shapes: 32, kinds: ALL7, tilt: 35, maxOverlap: 0.25, sizeMin: 0.9, sizeMax: 1.1, nominal: NOMINAL, diamondCap: 20,
    width: 800, height: 170, items: 10, pictures: 5,
    group: [3, 3], perGroup: [0.4, 0.6, 0], reversal: 3, lookalike: 2, fillerRepeat: 0.35,
    cols: 5, rows: 1, maxPerCell: 3, minLetters: 14, minFillers: 5,
  },
  hard: {
    shapes: 42, kinds: ALL7, tilt: 'any', maxOverlap: 0.35, sizeMin: 0.85, sizeMax: 1.25, nominal: NOMINAL, diamondCap: 180,
    width: 920, height: 196, items: 10, pictures: 5,
    group: [3, 4], perGroup: [0.4, 0.6, 0], reversal: 5, lookalike: 4, fillerRepeat: 0.4,
    cols: 5, rows: 1, maxPerCell: 3, minLetters: 16, minFillers: 6,
  },
};

/** One tall sheet for all 50 items. Normal is the user's screenshot: 110 upright shapes of △○□⬡ in mixed sizes, none overlapping. */
export const SHEET: Record<Level, TypedSpec> = {
  easy: {
    shapes: 60, kinds: FOUR, tilt: 'none', maxOverlap: 0, sizeMin: 0.95, sizeMax: 1.05, nominal: NOMINAL, diamondCap: 0,
    width: 560, height: 480, items: 50, pictures: 1,
    group: [1, 2], perGroup: [0.1, 0.9, 0], reversal: 0, lookalike: 0, fillerRepeat: 0.2,
    cols: 4, rows: 5, maxPerCell: 4, minLetters: 20, minFillers: 5,
  },
  normal: {
    shapes: 110, kinds: FOUR, tilt: 'none', maxOverlap: 0, sizeMin: 0.75, sizeMax: 1.35, nominal: 1.36, diamondCap: 0,
    width: 640, height: 780, items: 50, pictures: 1,
    group: [3, 3], perGroup: [0.2, 0.5, 0.3], reversal: 8, lookalike: 6, fillerRepeat: 0.35,
    cols: 4, rows: 5, maxPerCell: 4, minLetters: 22, minFillers: 15,
  },
  hard: {
    shapes: 130, kinds: ALL7, tilt: 35, maxOverlap: 0.15, sizeMin: 0.85, sizeMax: 1.25, nominal: NOMINAL, diamondCap: 20,
    width: 660, height: 800, items: 50, pictures: 1,
    group: [3, 4], perGroup: [0.2, 0.5, 0.3], reversal: 12, lookalike: 9, fillerRepeat: 0.4,
    cols: 4, rows: 5, maxPerCell: 4, minLetters: 22, minFillers: 15,
  },
};

export const typedSpec = (layout: TypedLayout, level: Level): TypedSpec => (layout === 'strip' ? STRIP : SHEET)[level];

/** The geometry of a layout at a level. */
export function geoSpec(layout: AnswerLayout, level: Level): GeoSpec {
  if (layout !== 'choice') return typedSpec(layout, level);
  const s = LEVELS[level];
  return { ...s, nominal: NOMINAL, diamondCap: DIAMOND_TILT_CAP[level] };
}

export const LAYOUT_LEVEL_HINT: Record<TypedLayout, Record<Level, string>> = {
  strip: {
    easy: 'แถบละ 20 รูป · 4 แบบ (△○□⬡) · ตั้งตรง ไม่ซ้อน · เลขเดียวกันอยู่ในอีก 1 รูป',
    normal: 'แถบละ 32 รูป · 7 แบบ · เอียง ±35° ซ้อนกันได้ · เลขเดียวกันอยู่ใน 3 รูป + สลับหลัก/เลขคล้าย',
    hard: 'แถบละ 42 รูป · หมุนได้ทุกมุม ซ้อนกันมากขึ้น · กับดักถี่กว่าของจริง',
  },
  sheet: {
    easy: 'แผ่นเดียว 60 รูป · 4 แบบ (△○□⬡) · ตั้งตรง ไม่ซ้อน',
    normal: 'แผ่นเดียว 110 รูป · 4 แบบ (△○□⬡) หลายขนาด · ตั้งตรง ไม่ซ้อน · เลขเดียวกันอยู่ใน 3 รูป — แบบภาพตัวอย่าง',
    hard: 'แผ่นเดียว 130 รูป · 7 แบบ · เอียง ±35° ซ้อนกันเล็กน้อย',
  },
};

// ── typed-layout display gates (rendered px) ─────────────────────────────────
/** The strip spans the part's full width: min(100vw − 48, WIDE_MAX). Label ≥ 12 px at a 1280 px window. */
export const MIN_STRIP_LABEL_PX_1280 = 12;
/** Phone: the strip is drawn at this px per unit (pans sideways); labels ≥ 9 px (they are ~12). */
export const PHONE_STRIP_SCALE = 0.86;
export const MIN_LABEL_PX_PHONE = 9;
/** Sheet: the cards panel (4 columns) beside the picture on desktop. */
export const SHEET_PANEL_W = 420;
export const MIN_SHEET_LABEL_PX_1280 = 13;
/** Phone: the sheet pans in both directions at this px per unit. */
export const PHONE_SHEET_SCALE = 0.93;
/** Card outline size, px (desktop / phone). */
export const CARD_ICON = 44;
export const CARD_ICON_PHONE = 40;
