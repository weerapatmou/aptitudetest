import type { AttrKey, Layout } from '../types';

/** Shape names. Centre/out-in outer shapes use 4–5 kinds; small grid shapes only 3 (legible at ~25 px). */
export type ShapeName = 'triangle' | 'square' | 'pentagon' | 'hexagon' | 'circle';

export const CENTER_TYPES: ShapeName[] = ['triangle', 'square', 'pentagon', 'hexagon', 'circle'];
export const GRID_TYPES: ShapeName[] = ['triangle', 'square', 'circle'];
export const OUTER_TYPES: ShapeName[] = ['square', 'pentagon', 'hexagon', 'circle'];

/** Size levels as a fraction of the available radius. Steps ≥ 15 % of the largest. */
export const CENTER_SIZES = [0.4, 0.55, 0.7, 0.85, 1.0];
export const GRID_SIZES = [0.5, 0.74, 0.98];

/** Fill levels, light → dark (ink-tinted greys; luminance steps ≥ 0.15). */
export const FILLS = ['#ffffff', '#cdd5e1', '#8f9bb0', '#4c5870', '#111a2e'];
/** Relative luminance of each fill (for the visible-difference test). */
export const FILL_LUMA = [1, 0.66, 0.32, 0.1, 0.012];

export type Domain =
  | { kind: 'ordinal'; min: number; max: number; /** wrap-around (rotation) */ mod?: number }
  | { kind: 'set'; cells: number; ring: number[] };

/** Clockwise ring order of the cells a position progression shifts along (3×3: centre stays). */
export const RING: Record<number, number[]> = {
  4: [0, 1, 3, 2],
  9: [0, 1, 2, 5, 8, 7, 6, 3],
};

export function gridN(layout: Layout): number {
  return layout.kind === 'grid' ? layout.n : layout.kind === 'outIn' ? 2 : 1;
}

/** Number of shapes a dice layout can hold. */
export function maxNumber(layout: Layout): number {
  const n = gridN(layout);
  return n * n;
}

export function domainOf(layout: Layout, key: AttrKey): Domain {
  if (layout.kind === 'center') {
    switch (key) {
      case 'type':
        return { kind: 'ordinal', min: 0, max: CENTER_TYPES.length - 1 };
      case 'size':
        return { kind: 'ordinal', min: 0, max: CENTER_SIZES.length - 1 };
      case 'fill':
        return { kind: 'ordinal', min: 0, max: FILLS.length - 1 };
      case 'rotation':
        return { kind: 'ordinal', min: 0, max: 7, mod: 8 };
      default:
        throw new Error(`attribute ${key} not in centre layout`);
    }
  }
  const cells = gridN(layout) ** 2;
  switch (key) {
    case 'type':
      return { kind: 'ordinal', min: 0, max: GRID_TYPES.length - 1 };
    case 'size':
      if (layout.kind === 'outIn') throw new Error('inner size is fixed');
      return { kind: 'ordinal', min: 0, max: GRID_SIZES.length - 1 };
    case 'fill':
      return { kind: 'ordinal', min: 0, max: FILLS.length - 1 };
    case 'number':
      return { kind: 'ordinal', min: 1, max: cells };
    case 'position':
      return { kind: 'set', cells, ring: RING[cells]! };
    case 'outer':
      if (layout.kind !== 'outIn') throw new Error('outer only in out-in layout');
      return { kind: 'ordinal', min: 0, max: OUTER_TYPES.length - 1 };
    default:
      throw new Error(`attribute ${key} not in grid layout`);
  }
}

/** All values of a domain (masks: every non-empty subset). */
export function domainValues(d: Domain): number[] {
  if (d.kind === 'ordinal') {
    const out: number[] = [];
    for (let v = d.min; v <= d.max; v++) out.push(v);
    return out;
  }
  const out: number[] = [];
  for (let m = 1; m < 1 << d.cells; m++) out.push(m);
  return out;
}

export function popcount(m: number): number {
  let c = 0;
  while (m) {
    c += m & 1;
    m >>>= 1;
  }
  return c;
}

/** Shift every set cell `k` steps clockwise along the ring (cells off the ring stay). */
export function ringShift(mask: number, k: number, ring: number[]): number {
  const L = ring.length;
  let out = 0;
  for (let i = 0; i < 32; i++) {
    if (!(mask & (1 << i))) continue;
    const at = ring.indexOf(i);
    out |= at < 0 ? 1 << i : 1 << ring[(((at + k) % L) + L) % L]!;
  }
  return out;
}

/**
 * Fixed, dice-like arrangement for `count` shapes on an n×n grid, as cell
 * centres in the unit square. Used when `number` (not position) varies.
 */
export function numberLayout(count: number, n: number): Array<[number, number]> {
  if (n === 3) {
    const cells: Record<number, number[]> = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8],
      7: [0, 2, 3, 4, 5, 6, 8],
      8: [0, 1, 2, 3, 5, 6, 7, 8],
      9: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    };
    return (cells[count] ?? []).map((c) => [((c % 3) + 0.5) / 3, (Math.floor(c / 3) + 0.5) / 3]);
  }
  const q = 0.25;
  const t = 0.75;
  const pts: Record<number, Array<[number, number]>> = {
    1: [[0.5, 0.5]],
    2: [
      [q, q],
      [t, t],
    ],
    3: [
      [q, q],
      [t, q],
      [0.5, t],
    ],
    4: [
      [q, q],
      [t, q],
      [q, t],
      [t, t],
    ],
  };
  return pts[count] ?? [];
}

/** Cell centres (unit square) of a position mask on an n×n grid. */
export function maskLayout(mask: number, n: number): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (let c = 0; c < n * n; c++) if (mask & (1 << c)) out.push([((c % n) + 0.5) / n, (Math.floor(c / n) + 0.5) / n]);
  return out;
}
