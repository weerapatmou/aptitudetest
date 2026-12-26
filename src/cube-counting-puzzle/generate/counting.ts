import type { Arrangement } from '../types';
import { visibleCellKeys } from './visibility';

/** Total cubes including hidden support cubes — the correct answer. */
export function totalCubes(a: Arrangement): number {
  return a.total;
}

/**
 * Cubes that show at least one screen triangle in the drawing (exact
 * tile-ownership visibility, so a cube whose open face is covered by a nearer
 * column counts as hidden).
 */
export function visibleCubes(a: Arrangement): number {
  return visibleCellKeys(a).size;
}

/** Cubes the solver cannot see at all — the support cubes a solver tends to forget. */
export function hiddenCubes(a: Arrangement): number {
  return a.total - visibleCubes(a);
}
