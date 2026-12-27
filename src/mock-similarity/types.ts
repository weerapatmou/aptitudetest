import type { Pro1Level } from '@/pro1';

/** The glyph canvas is GRID × GRID units; every coordinate snaps to half units. */
export const GRID = 12;

/**
 * Primitive kinds. Each is defined in a local frame centred on (0, 0) at
 * rot 0 and then turned by `rot` quarter turns clockwise about its centre:
 * - rect / rrect: w × h box (rrect has rounded corners);
 * - disc: diameter w;
 * - half: half-disc of diameter w, round side up at rot 0 (h = w / 2);
 * - trap: trapezoid, base w at the bottom, top 0.55 w, height h;
 * - tri: isosceles triangle, base w at the bottom, apex up;
 * - rtri: right triangle, right angle at the bottom-left (chiral);
 * - ring: annulus of outer diameter w and thickness t;
 * - arc: half annulus "∩", outer diameter w, thickness t (h = w / 2);
 * - group: n sub-shapes in a row, the first centred on (cx, cy), the row
 *   running right at rot 0 (down at 1, left at 2, up at 3).
 */
export type ShapeKind = 'rect' | 'rrect' | 'disc' | 'half' | 'trap' | 'tri' | 'rtri' | 'ring' | 'arc' | 'group';

export type SubKind = 'disc' | 'rect';

export type Role = 'body' | 'part' | 'hole';

export type El = {
  id: number;
  role: Role;
  kind: ShapeKind;
  cx: number;
  cy: number;
  w: number;
  h: number;
  /** Quarter turns clockwise, 0–3. */
  rot: number;
  /** Mirrored left–right in its own frame (before the turn). */
  flip?: boolean;
  /** Ink (black) or a white hole / notch. */
  ink: boolean;
  /** Thickness of ring / arc. */
  t?: number;
  /** Group: count, spacing, sub-shape and its size (rot-0 frame). */
  n?: number;
  gap?: number;
  sub?: SubKind;
  sw?: number;
  sh?: number;
};

export type Glyph = {
  /** Painter's order: later elements cover earlier ones. */
  els: El[];
  /** Whole glyph mirrored left–right about the vertical centre line. */
  mirror?: boolean;
};

/** The one detail a distractor changes. */
export type ChangeKind =
  | 'mirror'
  | 'remove'
  | 'add'
  | 'fill'
  | 'hollow'
  | 'shift'
  | 'swap'
  | 'resize'
  | 'rotate'
  | 'count';

export const CHANGE_KINDS: ChangeKind[] = ['mirror', 'remove', 'add', 'fill', 'hollow', 'shift', 'swap', 'resize', 'rotate', 'count'];

export const CHANGE_LABEL: Record<ChangeKind, string> = {
  mirror: 'กลับซ้าย–ขวา',
  remove: 'ส่วนหนึ่งหายไป',
  add: 'มีส่วนเกินมา',
  fill: 'รูถูกถมทึบ',
  hollow: 'ทึบกลายเป็นกลวง',
  shift: 'เลื่อนตำแหน่ง',
  swap: 'เปลี่ยนรูปทรง',
  resize: 'เปลี่ยนขนาด',
  rotate: 'หมุน 90°',
  count: 'จำนวนเปลี่ยน',
};

export type Change = {
  kind: ChangeKind;
  /** The element changed (−1 for a whole-glyph mirror or an added element). */
  target: number;
  /** One Thai sentence: what differs from the model. */
  text: string;
  /** Pixels that differ from the model on the verification raster. */
  diffPx: number;
  /** Differing pixels as a share of the model's ink. */
  diffShare: number;
  /** Bounding box of the differing pixels, in glyph units [x0, y0, x1, y1]. */
  box: [number, number, number, number];
};

export type Option = { glyph: Glyph; change: Change | null };

export type View = readonly [number, number, number];

export type Item = {
  model: Glyph;
  /** A–E; exactly one has `change: null` and is identical to the model. */
  options: Option[];
  answer: number;
  /** Model ink, raster px. */
  inkPx: number;
  /** All four changes are on one element (the options differ in one place only). */
  focal: boolean;
  /** Shared view [x, y, side] in glyph units: the six pictograms' union box plus a margin, so all six keep one scale. */
  view: View;
};

export type Sheet = { seed: number; level: Pro1Level; items: Item[] };

/** Option index, or null for a blank. */
export type Answer = number | null;

export const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
