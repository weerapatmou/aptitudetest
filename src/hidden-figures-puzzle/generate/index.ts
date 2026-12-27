import { makeRng, type Rng } from '../../rotation-puzzle/generate/rng';
import { LEVELS } from '../difficulty';
import type { Difficulty, HiddenItem, HiddenSession } from '../types';
import { buildFigure } from './figure';
import { pickLegend } from './legend';

export { LABELS } from '../types';

const MAX_ITEM_ATTEMPTS = 160;
const MAX_SESSION_ATTEMPTS = 8;

/** Derived seed for a retry: a seed always replays the same item. */
export function mixSeed(seed: number, ...salt: number[]): number {
  let s = seed >>> 0;
  salt.forEach((x, i) => {
    s = (s ^ Math.imul(x + 1, i === 0 ? 0x85ebca6b : i === 1 ? 0x9e3779b1 : 0xc2b2ae35)) >>> 0;
    s = Math.imul(s ^ (s >>> 16), 0x7feb352d) >>> 0;
  });
  return s;
}

/**
 * Answer letters: each letter used ⌊n/5⌋ or ⌈n/5⌉ times, in random order,
 * never the same letter three times running.
 */
export function balancedAnswers(rng: Rng, count: number): number[] {
  const bag: number[] = [];
  const extra = rng.shuffle([0, 1, 2, 3, 4]);
  for (let i = 0; i < count; i++) bag.push(i < count - (count % 5) ? i % 5 : extra[i % 5]!);
  const out = rng.shuffle(bag);
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 2; i < out.length; i++) {
      if (out[i] === out[i - 1] && out[i] === out[i - 2]) {
        const j = (i + 1 + rng.int(0, out.length - 1)) % out.length;
        [out[i], out[j]] = [out[j]!, out[i]!];
      }
    }
  }
  return out;
}

export function generateSession(seed: number, count: number, difficulty: Difficulty = 'normal'): HiddenSession {
  const spec = LEVELS[difficulty];
  for (let sa = 0; sa < MAX_SESSION_ATTEMPTS; sa++) {
    const rng = makeRng(sa === 0 ? seed : mixSeed(seed, 0xffff, sa));
    const legend = pickLegend(rng, spec);
    const answers = balancedAnswers(rng, count);
    const items: HiddenItem[] = [];
    for (let q = 0; q < count; q++) {
      let item: HiddenItem | null = null;
      for (let a = 0; a < MAX_ITEM_ATTEMPTS && !item; a++) {
        const s = mixSeed(seed, q, a, sa);
        item = buildFigure(legend, answers[q]!, difficulty, spec, s, makeRng(s));
      }
      if (!item) break; // this legend can't hide that shape cleanly: new legend
      items.push(item);
    }
    if (items.length === count) return { legend, items, seed, difficulty };
  }
  throw new Error(`hidden-figures: could not build a session for seed ${seed}`);
}

/** Anti-repeat signature: the legend only (the answers are not part of it). */
export function legendSignature(seed: number, difficulty: Difficulty): string {
  const legend = pickLegend(makeRng(seed), LEVELS[difficulty]);
  return `${difficulty}:${legend.map((s) => s.id).sort().join(',')}`;
}

export function signatureOf(session: HiddenSession): string {
  return `${session.difficulty}:${session.legend.map((s) => s.id).sort().join(',')}`;
}
