import type { Pro1Level } from '@/pro1';

/**
 * Attributes a frame can carry. Each item uses the ones its template draws.
 * - `rot`: heading of an oriented figure, in 45° steps (0 = up, clockwise).
 * - `pos`: place on the track (8 places, clockwise).
 * - `shade`: 0 empty, 1 hatched, 2 solid.
 * - `size`: 0 small, 1 medium, 2 large.
 * - `mark`: which corner of a polygon carries the small dot (clockwise).
 * - `count`: how many copies (pips template).
 * - `kind`: which of the item's figures is drawn (interleaved items alternate).
 */
export type AttrKey = 'rot' | 'pos' | 'shade' | 'size' | 'mark' | 'count' | 'kind';

export const ATTR_ORDER: AttrKey[] = ['kind', 'rot', 'pos', 'mark', 'count', 'size', 'shade'];

/** Frame layouts. */
export type TemplateKind = 'centre' | 'orbit' | 'grid' | 'pips';

/** Oriented figures (no rotational symmetry) carry `rot`. */
export type OrientedFig = 'arrow' | 'flag' | 'ell' | 'tee';
/** Regular polygons carry `mark` (a dot at one corner). */
export type PolygonFig = 'triangle' | 'square' | 'pentagon' | 'hexagon';
/** Plain figures for the pips template. */
export type PlainFig = 'circle' | 'square' | 'triangle';
export type FigName = OrientedFig | PolygonFig | PlainFig;

export type Scene = {
  template: TemplateKind;
  /** Figures; `kind` indexes this list. One figure unless the item is interleaved. */
  kinds: FigName[];
  /** Which figure family the item draws. */
  family: 'oriented' | 'polygon' | 'plain';
};

/** Attribute values of one frame. Absent keys are not drawn by the template. */
export type Frame = Partial<Record<AttrKey, number>>;

/**
 * The rule that generated one attribute. `step` is in domain units (45° for
 * rot, one place for pos, one corner for mark, one level for shade/size, one
 * copy for count). `inter` = odd frames (1,3,5,7) and even frames (2,4,6)
 * follow their own steps.
 */
export type AttrRule =
  | { key: AttrKey; kind: 'const' }
  | { key: AttrKey; kind: 'step'; step: number }
  | { key: AttrKey; kind: 'inter'; odd: number; even: number };

export type OptionNote = {
  /** 6 or 7 for the answers, null for a distractor. */
  answerFor: 6 | 7 | null;
  /** One-line Thai reason. */
  text: string;
  /** Which slot this distractor is nearest to, and the attributes it breaks there. */
  near: 6 | 7 | null;
  broken: AttrKey[];
  /** 'next' = frame 8, 'stuck' = frame 5 repeated, 'mix' = rule broken, null = answer. */
  trap: 'next' | 'stuck' | 'mix' | null;
};

export type SeriesItem = {
  id: string;
  seed: number;
  level: Pro1Level;
  scene: Scene;
  /** Attributes this item draws (in ATTR_ORDER). */
  attrs: AttrKey[];
  /** One rule per attribute in `attrs`. */
  rules: AttrRule[];
  /** Attributes that change (the rules a taker must find). */
  ruled: AttrKey[];
  interleaved: boolean;
  /** Frames 1–7 (index 0–6). 0–4 are shown; 5 and 6 are the answers. */
  frames: Frame[];
  /** Six options (A–F). */
  options: Frame[];
  /** Option index of frame 6 and of frame 7. */
  answer: [number, number];
  /** Attributes the options were bisected on. */
  coords: AttrKey[];
  notes: OptionNote[];
};

/** Picks for one item: option index for slot 6 and slot 7 (null = empty). */
export type Picks = [number | null, number | null];

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

export type { Pro1Level };
