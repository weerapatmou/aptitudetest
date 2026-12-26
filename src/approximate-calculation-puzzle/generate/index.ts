import type { ApproxProblem, ApproxQuestion, ApproxSettings, Difficulty } from '../types';
import { defaultRng, makeRng } from './rng';
import type { Rng } from './rng';
import { buildLadderOptions } from './options';
import { GENERATORS_BY_LEVEL, makeCtx } from './archetypes';
import { generateDistinctSession } from '@/shared/coverage';

// Retries use a derived seeded rng, so a seed always replays the same item.
const MAX_ATTEMPTS = 300;

export const DEFAULT_DIFFICULTY: Difficulty = 'medium';

/** Generate one approximation question at the given level. */
export function generateApproxQuestion(
  difficulty: Difficulty = DEFAULT_DIFFICULTY,
  rng: Rng = defaultRng,
): ApproxQuestion {
  // The archetype is fixed by the outer rng so the level's mix stays even;
  // retries only redraw the numbers.
  const gen = rng.pick(GENERATORS_BY_LEVEL[difficulty]);
  const base = Math.floor(rng.next() * 0x100000000) >>> 0;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const r = makeRng((base ^ Math.imul(attempt + 1, 0x9e3779b1)) >>> 0);
    const problem = gen(makeCtx(r, difficulty));
    if (!Number.isFinite(problem.exactValue) || problem.exactValue <= 0) continue;
    const built = buildLadderOptions(problem, r);
    if (!built) continue;
    return {
      id: `${problem.kind}-${Math.floor(r.next() * 1e9).toString(36)}`,
      difficulty,
      problem,
      ...built,
    };
  }
  throw new Error(`approx-calc: no valid ${difficulty} item for ${gen.name}`);
}

/**
 * The structural essence a solver memorizes: the archetype KIND plus the
 * order-of-magnitude bucket of the estimate. Used to keep a session free of
 * repeated problem shapes and to steer fresh sessions away from recent ones.
 */
export function signatureOf(problem: ApproxProblem): string {
  const mag =
    Number.isFinite(problem.estimateValue) && problem.estimateValue > 0
      ? Math.floor(Math.log10(problem.estimateValue))
      : 0;
  return `${problem.kind}:${mag}`;
}

/** Pre-generate a full session up-front for determinism. */
export function generateSession(settings: ApproxSettings, seed?: number): ApproxQuestion[] {
  const rng = seed !== undefined ? makeRng(seed) : defaultRng;
  const level = settings.difficulty ?? DEFAULT_DIFFICULTY;
  return generateDistinctSession(
    settings.count,
    () => generateApproxQuestion(level, rng),
    (q) => signatureOf(q.problem),
  );
}

export { buildLadderOptions } from './options';
export { makeRng, defaultRng } from './rng';
export type { Rng } from './rng';
