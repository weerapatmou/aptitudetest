import type { Command, Difficulty, Puzzle, Settings } from '../types';
import { COMMANDS } from '../types';
import { INVERSE, placementKey, resolvePlacement, simulate, VISIBLE_STARTS } from './cube';
import { errorLandings, generateChoices } from './distractors';
import { axisCount, DIFFICULTY_SPEC, hiddenPasses, isCleanSequence } from './difficulty';
import { GLYPHS, VIEWBOX } from './iso';
import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { generateDistinctSession } from '@/shared/coverage';

const MAX_ATTEMPTS = 2000;

function rollDifficulty(setting: Settings['difficulty'], rng: Rng): Difficulty {
  if (setting === 'mixed') return rng.pick(['easy', 'normal', 'hard'] as const);
  return setting;
}

/** Roll a sequence length inside the difficulty's band, inclusive of both ends. */
export function rollSeqLen(difficulty: Difficulty, rng: Rng): number {
  const [lo, hi] = DIFFICULTY_SPEC[difficulty].steps;
  return rng.int(lo, hi + 1);
}

/** A random sequence that never undoes the previous command or repeats one 3×. */
function cleanCommands(n: number, rng: Rng): Command[] {
  const out: Command[] = [];
  while (out.length < n) {
    const prev = out[out.length - 1];
    const options = COMMANDS.filter(
      (c) =>
        !(prev && c === INVERSE[prev]) &&
        !(out.length >= 2 && c === prev && c === out[out.length - 2]),
    );
    out.push(rng.pick(options));
  }
  return out;
}

/**
 * One Flip Box item. The sequence is redrawn (from the same seeded rng, so a
 * seed always replays the same item) until it meets the level spec: clean
 * (no undo pairs, no triples), the mark ends on a visible face that differs
 * from where it started, and the axis count and hidden passes are in band.
 */
export function generatePuzzle(difficulty: Difficulty, rng: Rng, id: string): Puzzle {
  const spec = DIFFICULTY_SPEC[difficulty];
  // Cosmetic glyph for this question (carried on every cube in the question).
  const glyph = rng.pick(GLYPHS);

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const len = rollSeqLen(difficulty, rng);
    const m0 = rng.pick(VISIBLE_STARTS);
    const initial = resolvePlacement(m0);
    const commands = cleanCommands(len, rng);
    if (!isCleanSequence(commands)) continue;

    const axes = axisCount(commands);
    if (axes < spec.minAxes || axes > spec.maxAxes) continue;

    const { steps } = simulate(m0, commands);
    const final = steps[steps.length - 1]!;
    if (final.face === null) continue;
    if (placementKey(final) === placementKey(initial)) continue;

    const hidden = hiddenPasses(steps);
    if (hidden < spec.minHidden || hidden > spec.maxHidden) continue;

    const { choices, correctIndex } = generateChoices(rng, final, errorLandings(m0, initial, commands, steps));
    return { id, glyph, initial, commands, steps, choices, correctIndex, difficulty, viewBox: VIEWBOX };
  }

  // Not reached for any tested seed (see the invariant tests).
  throw new Error('failed to build a flip-box item for ' + difficulty);
}

/**
 * The trajectory a solver actually tracks: the mark's starting placement followed
 * by its placement after every command, joined with '>'. Final-placement alone
 * spans only ~12 visible states, so two questions can land identically while
 * taking wholly different paths — keying on the whole trajectory keeps a session
 * (and the cross-session history) varied. The cosmetic glyph is excluded.
 */
export function signatureOf(puzzle: Puzzle): string {
  const placements = [puzzle.initial, ...puzzle.steps];
  return placements.map(placementKey).join('>');
}

export function generateSession(settings: Settings, seed?: number): Puzzle[] {
  const rng = makeRng(seed);
  let i = 0;
  return generateDistinctSession(
    settings.count,
    () => generatePuzzle(rollDifficulty(settings.difficulty, rng), rng, `fb-${i++}`),
    signatureOf,
  );
}
