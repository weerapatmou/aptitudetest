// Symbol Finding (Medical Class 1): one long sheet of 1,100 symbols, 20 per row.
// Six kinds: square, circle and triangle, each solid black or open white.
// Strike every target (default: black square + white triangle) in 2 minutes.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';

export type Shape = 'square' | 'circle' | 'triangle';
export type Fill = 'black' | 'white';
export type Sym = { shape: Shape; fill: Fill };

export const SHAPES: readonly Shape[] = ['square', 'circle', 'triangle'];
export const FILLS: readonly Fill[] = ['black', 'white'];
export const ALL_SYMS: readonly Sym[] = SHAPES.flatMap((shape) => FILLS.map((fill) => ({ shape, fill })));
export const SYMBOL_COUNT = 1100;
export const DEFAULT_TARGETS: readonly Sym[] = [
  { shape: 'square', fill: 'black' },
  { shape: 'triangle', fill: 'white' },
];

export const sameSym = (a: Sym, b: Sym) => a.shape === b.shape && a.fill === b.fill;

const SHAPE_TH: Record<Shape, string> = { square: 'สี่เหลี่ยม', circle: 'วงกลม', triangle: 'สามเหลี่ยม' };
export const symName = (s: Sym) => `${SHAPE_TH[s.shape]}${s.fill === 'black' ? 'ดำ' : 'ขาว'}`;

/** Two different kinds picked at random (the "Randomize" button). */
export function randomTargets(rng: Rng): Sym[] {
  return rng.shuffle([...ALL_SYMS]).slice(0, 2);
}

export type FindSheet = { targets: Sym[]; cells: Sym[]; isTarget: boolean[] };

/** Every kind equally likely, so the 2 targets make about a third of the sheet. */
export function generateSheet(seed: number, targets: readonly Sym[] = DEFAULT_TARGETS, count = SYMBOL_COUNT): FindSheet {
  const rng = makeRng(seed);
  const cells = Array.from({ length: count }, () => rng.pick(ALL_SYMS));
  return { targets: [...targets], cells, isTarget: cells.map((c) => targets.some((t) => sameSym(t, c))) };
}
