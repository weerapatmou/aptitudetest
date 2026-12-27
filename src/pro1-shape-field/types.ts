import type { Pro1Level } from '@/pro1';

export type Level = Pro1Level;
export const LEVELS_ORDER: Level[] = ['easy', 'normal', 'hard'];

/** How the 50 items are answered: typed under a strip, typed beside one sheet, or 1 of 5 buttons. */
export type AnswerLayout = 'strip' | 'sheet' | 'choice';
export const ANSWER_LAYOUTS: AnswerLayout[] = ['strip', 'sheet', 'choice'];
export type TypedLayout = Exclude<AnswerLayout, 'choice'>;

/** The 7 outline kinds on a picture. */
export type ShapeKind = 'square' | 'circle' | 'triangle' | 'pentagon' | 'hexagon' | 'diamond' | 'trapezoid';
export const ALL_KINDS: ShapeKind[] = ['square', 'circle', 'triangle', 'pentagon', 'hexagon', 'diamond', 'trapezoid'];

export const KIND_TH: Record<ShapeKind, string> = {
  square: 'สี่เหลี่ยมจัตุรัส',
  circle: 'วงกลม',
  triangle: 'สามเหลี่ยม',
  pentagon: 'ห้าเหลี่ยม',
  hexagon: 'หกเหลี่ยม',
  diamond: 'ขนมเปียกปูน',
  trapezoid: 'คางหมู',
};

/** How a kind is told apart from the others at a glance (review tips). */
export const KIND_CUE: Record<ShapeKind, string> = {
  square: 'มุมฉาก 4 มุม ด้านเท่ากัน',
  circle: 'ไม่มีมุมเลย',
  triangle: 'มุมแหลม 3 มุม',
  pentagon: '5 มุม',
  hexagon: '6 มุม ด้านขนานกัน 3 คู่',
  diamond: '4 มุม มุมแหลม 2 มุมอยู่ตรงข้ามกัน',
  trapezoid: '4 มุม ด้านบนสั้นกว่าด้านล่าง',
};

/**
 * The traps around a target (kind K, number N):
 * - `otherKind`: N inside a different kind (○43 when the target is ⬡43);
 * - `reversal`:  the digits swapped, same kind (⬡34);
 * - `lookalike`: one digit swapped for a look-alike (1/7, 3/8, 5/6, 6/9, 0/8), same kind (⬡48).
 */
export type DecoyClass = 'otherKind' | 'reversal' | 'lookalike';
export const DECOY_CLASSES: DecoyClass[] = ['otherKind', 'reversal', 'lookalike'];

/** Role of an answer choice. */
export type ChoiceRole = 'target' | DecoyClass | 'random';

export type Pt = { x: number; y: number };
/** Axis-aligned box by centre and size. */
export type Box = { cx: number; cy: number; w: number; h: number };

export type Shape = {
  kind: ShapeKind;
  number: number;
  letter: string;
  /** Shape centre (the point the outline is built around), picture units. */
  cx: number;
  cy: number;
  /** Scale of the unit outline (circle: radius). */
  s: number;
  /** Rotation in degrees. The label never rotates. */
  rot: number;
  /** Outline (a circle is drawn as a circle; this is a fine polygon of it, for geometry). */
  poly: Pt[];
  /** The label box (upright, widest-letter width), centred inside the outline. */
  label: Box;
};

export type Decoy = { shapeIndex: number; cls: DecoyClass };

export type Choice = { letter: string; role: ChoiceRole; shapeIndex: number | null };

export type Item = {
  /** 0-based index within the whole session. */
  index: number;
  /** The answer letter (the target's label letter). */
  letter: string;
  picture: number;
  kind: ShapeKind;
  number: number;
  shapeIndex: number;
  /** Every shape on the picture that is a trap for this item. */
  decoys: Decoy[];
  /** Choice layout: exactly 5 distinct letters, `choices[answer]` is the target's letter. Typed layouts: [] and −1. */
  choices: Choice[];
  answer: number;
};

export type Picture = {
  index: number;
  level: Level;
  layout: AnswerLayout;
  width: number;
  height: number;
  shapes: Shape[];
  /** Items asked on this picture, in order. */
  items: Item[];
};

export type Session = {
  seed: number;
  level: Level;
  layout: AnswerLayout;
  pictures: Picture[];
  items: Item[];
};
