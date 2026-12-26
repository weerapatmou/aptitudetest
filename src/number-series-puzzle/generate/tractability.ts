import type { SeriesPattern } from '../types';
import { LEVEL_SPEC, RECOGNITION_CAP } from './difficulty';

// "Mental-tractability" gate. Questions are solved in the head — no paper, no
// calculator — so every term must be a whole number within the level's cap,
// and closed-form terms (k², k³) must be small enough to recognise on sight.

const MUL_ONLY_KINDS = new Set(['mul-const', 'div-const']);

export function maxTermFor(pattern: SeriesPattern): number {
  const spec = LEVEL_SPEC[pattern.difficulty];
  const recog = RECOGNITION_CAP[pattern.kind];
  const base = MUL_ONLY_KINDS.has(pattern.kind) && spec.maxTermMul ? spec.maxTermMul : spec.maxTerm;
  return recog !== undefined ? Math.min(base, recog) : base;
}

/** True when every term is a clean integer within the level's magnitude cap. */
export function isMentallyTractable(pattern: SeriesPattern): boolean {
  const cap = maxTermFor(pattern);
  return pattern.terms.every((t) => Number.isInteger(t) && Math.abs(t) <= cap);
}
