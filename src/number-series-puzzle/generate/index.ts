import type { Difficulty, SeriesPattern, SeriesQuestion, SeriesSettings } from '../types';
import { defaultRng, makeRng } from './rng';
import type { Rng } from './rng';
import { generateDistinctSession } from '@/shared/coverage';
import { buildOptions } from './distractors';
import { EASY_GENERATORS } from './patterns/easy';
import { MEDIUM_GENERATORS } from './patterns/medium';
import { HARD_GENERATORS } from './patterns/hard';
import { EXPERT_GENERATORS } from './patterns/expert';
import type { PatternGenerator } from './patterns/helpers';
import { isMentallyTractable } from './tractability';
import { rivalAnswers } from './ambiguity';
import { LENGTH_OVERRIDE, LEVEL_SPEC } from './difficulty';

export const GENERATORS_BY_DIFFICULTY: Record<Difficulty, PatternGenerator[]> = {
  easy: EASY_GENERATORS,
  medium: MEDIUM_GENERATORS,
  hard: HARD_GENERATORS,
  expert: EXPERT_GENERATORS,
};

const ALL_DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

// Retries draw from a derived seeded rng so a seed always replays the same item.
const MAX_ATTEMPTS = 400;

function drawPattern(difficulty: Difficulty, gen: PatternGenerator, rng: Rng): SeriesPattern {
  const [minLen, maxLen] = LEVEL_SPEC[difficulty].length;
  const length = rng.int(minLen, maxLen + 1);
  const pattern = gen(rng, length);
  const override = LENGTH_OVERRIDE[pattern.kind];
  return override !== undefined && override !== pattern.terms.length ? gen(rng, override) : pattern;
}

function pickBlank(pattern: SeriesPattern, rng: Rng): number {
  const len = pattern.terms.length;
  const p = LEVEL_SPEC[pattern.difficulty].middleBlankP;
  if (pattern.blank === 'last' || len < 5 || !rng.bool(p)) return len - 1;
  return rng.int(2, len - 1); // 2..len-2: at least two terms before, one after
}

/** One attempt; null when the draw fails a validity check. */
function tryBuild(difficulty: Difficulty, gen: PatternGenerator, rng: Rng): SeriesQuestion | null {
  const pattern = drawPattern(difficulty, gen, rng);
  if (!isMentallyTractable(pattern)) return null;
  // Every run stays positive and keeps moving (no stalled 3, 3, 3, … runs).
  if (pattern.terms.some((t) => t <= 0)) return null;
  if (pattern.terms.some((t, i) => i > 0 && t === pattern.terms[i - 1])) return null;
  const missingIndex = pickBlank(pattern, rng);
  // One correct answer: no simple rule family may fit the visible terms and
  // predict something else.
  if (rivalAnswers(pattern.terms, missingIndex).length > 0) return null;
  const options = buildOptions(pattern, missingIndex, rng);
  if (!options) return null;
  return {
    id: `${difficulty}-${pattern.kind}-${Math.floor(rng.next() * 1e9).toString(36)}`,
    difficulty,
    visibleTerms: pattern.terms.map((t, i) => (i === missingIndex ? null : t)),
    missingIndex,
    options,
    correctValue: pattern.terms[missingIndex]!,
    pattern,
  };
}

/**
 * Generate a single number-series question for the given difficulty.
 * `difficulty: 'mixed'` rolls a uniform random difficulty per question.
 */
export function generateSeriesQuestion(
  difficulty: Difficulty | 'mixed',
  rng: Rng = defaultRng,
): SeriesQuestion {
  const effective: Difficulty = difficulty === 'mixed' ? rng.pick(ALL_DIFFICULTIES) : difficulty;
  // The rule family is fixed by the outer rng, so retries vary only the numbers
  // and the level's mix of families matches its generator list.
  const gen = rng.pick(GENERATORS_BY_DIFFICULTY[effective]);
  const base = Math.floor(rng.next() * 0x100000000) >>> 0;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const q = tryBuild(effective, gen, makeRng((base ^ Math.imul(attempt + 1, 0x9e3779b1)) >>> 0));
    if (q) return q;
  }
  throw new Error(`number-series: no valid ${effective} item after ${MAX_ATTEMPTS} attempts`);
}

/**
 * The structural essence a solver memorizes: the pattern rule plus whether the
 * blank is the last term ("L") or an interior gap ("M"). Used to keep a session
 * free of repeated rule/blank types and to steer fresh sessions away from
 * recent ones.
 */
export function signatureOf(q: SeriesQuestion): string {
  const lastIndex = q.visibleTerms.length - 1;
  return `${q.pattern.kind}:${q.missingIndex === lastIndex ? 'L' : 'M'}`;
}

/** Pre-generate a full session up-front, deterministic per seed. */
export function generateSession(settings: SeriesSettings, seed?: number): SeriesQuestion[] {
  const rng = seed !== undefined ? makeRng(seed) : defaultRng;
  return generateDistinctSession(
    settings.count,
    () => generateSeriesQuestion(settings.difficulty, rng),
    signatureOf,
  );
}

export { buildOptions } from './distractors';
export { makeRng, defaultRng } from './rng';
export type { Rng } from './rng';
