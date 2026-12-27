import type { Level, LevelOrMixed } from './model';

/**
 * Option plan for one item (besides the answer, which is always the reference
 * turned):
 *  - 'mirror'          the reference's mirror image;
 *  - 'variant'         the reference with one change (see `change`);
 *  - 'mirror-variant'  the mirror image of a variant.
 */
export type DistractorSlot = 'mirror' | 'variant' | 'mirror-variant';

/**
 * Per-level spec. Difficulty rises along the skill being tested — turning a
 * figure in the mind far enough to tell it from its mirror image:
 *  - a larger figure with more landmarks to carry through the turn;
 *  - a larger turn (Easy 30–90°, Normal 60–150°, Hard 90–180°, Expert any);
 *  - more mirror-image distractors (1 → 2 → 2 → 3);
 *  - Easy/Normal variants are bold (a landmark or corner moved ≥ 3 cells),
 *    Hard/Expert variants are near-identical (moved 1–2 cells), so only a
 *    careful turn tells them apart.
 * Every option (not only the answer) looks turned by its own angle from the
 * band, and the answer's rank among the four angles is random, so "the card
 * that looks least (or most) turned" is never a cue.
 */
export type LevelSpec = {
  /** Allowed cell counts. */
  cells: readonly number[];
  /** Longest side of the bounding box, cells. */
  maxSide: number;
  /** Landmarks on the figure (distinct kinds). */
  marks: number;
  /** |apparent turn| band for every option, degrees. */
  angle: readonly [number, number];
  /** Smallest gap between two options' signed turns, degrees. */
  minSeparation: number;
  /** The three distractors. */
  slots: readonly [DistractorSlot, DistractorSlot, DistractorSlot];
  /** Variant changes: 'bold' moves ≥ 3 cells, 'subtle' 1–2 cells. */
  change: 'bold' | 'subtle';
  /** The cells alone differ from their own mirror image by at least this many cells. */
  mirrorMargin: number;
  /** Practice-estimate seconds per item in exam mode (not an official figure). */
  examSecPerItem: number;
};

export const LEVELS: Record<Level, LevelSpec> = {
  easy: {
    cells: [6, 7],
    maxSide: 4,
    marks: 1,
    angle: [30, 90],
    minSeparation: 12,
    slots: ['mirror', 'variant', 'variant'],
    change: 'bold',
    mirrorMargin: 4,
    examSecPerItem: 20,
  },
  normal: {
    cells: [7, 8],
    maxSide: 4,
    marks: 2,
    angle: [60, 150],
    minSeparation: 15,
    slots: ['mirror', 'variant', 'mirror-variant'],
    change: 'bold',
    mirrorMargin: 4,
    examSecPerItem: 25,
  },
  hard: {
    cells: [8, 9],
    maxSide: 5,
    marks: 2,
    angle: [90, 180],
    minSeparation: 15,
    slots: ['mirror', 'variant', 'mirror-variant'],
    change: 'subtle',
    mirrorMargin: 4,
    examSecPerItem: 30,
  },
  expert: {
    cells: [9, 10],
    maxSide: 5,
    marks: 3,
    angle: [15, 180],
    minSeparation: 20,
    slots: ['mirror', 'mirror-variant', 'mirror-variant'],
    change: 'subtle',
    mirrorMargin: 4,
    examSecPerItem: 35,
  },
};

/** Drawing gates. */
export const GATE = {
  /**
   * Every drawn option is turned at least this far from the reference's
   * square-on orientation (mod 90°), so no option sits "square" like the
   * reference and stands out for it.
   */
  minTiltDeg: 8,
  /**
   * Every distractor must read as turned by ONE angle: its best outline fit
   * (mean outline distance, cell units) beats any fit ≥ 30° away by at least
   * max(abs, rel × best). Otherwise a mirror of a nearly symmetric outline
   * can look barely turned and stand out for it.
   */
  fitClarityAbs: 0.06,
  fitClarityRel: 0.3,
  /** Margin round the figure in the drawing box, cell units. */
  pad: 0.3,
  /** Smallest card the figure is drawn in (390 px phone, two columns), px. */
  minCardPx: 150,
  /** One cell must stay at least this many px on that card (≥ 6 px rule, with room). */
  minCellPx: 18,
} as const;

export const LEVEL_HINT: Record<LevelOrMixed, string> = {
  easy: '6–7 ช่อง · จุดสังเกต 1 · หมุน 30–90° · ภาพกระจก 1 ตัว + รูปที่ต่างชัด 2 ตัว',
  normal: '7–8 ช่อง · จุดสังเกต 2 · หมุน 60–150° · ภาพกระจก 2 ตัว',
  hard: '8–9 ช่อง · จุดสังเกต 2 · หมุน 90–180° · ภาพกระจก 2 ตัว + รูปที่ต่างแค่ช่องเดียว',
  expert: '9–10 ช่อง · จุดสังเกต 3 · หมุนได้ทุกมุม · ภาพกระจก 3 ตัว ต่างกันเล็กน้อย',
  mixed: 'สุ่มระดับ Easy / Normal / Hard / Expert ทีละข้อ',
};
