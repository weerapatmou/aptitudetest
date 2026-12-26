import { defaultRng, makeRng, type Rng } from '../../rotation-puzzle/generate/rng';
import { generateDistinctSession } from '@/shared/coverage';
import type { Choice, Difficulty, DifficultyOrMixed, Polycube, Puzzle, RotationClass, Settings } from '../types';
import { ROTATION_EXPLANATION } from '../types';
import { generateBase, fullyVisibleOrientations } from './shapes';
import {
  canonicalKey,
  easiestRotationBetween,
  isRotationCongruent,
  normalize,
  orientations,
  rotationsOfClass,
  transform,
} from './polycube';
import { buildDistractors, changedCells, explanationFor } from './distractors';
import { DIFFICULTY_SPEC, type DifficultySpec } from './difficulty';
import { hiddenCellCount, renderSignature, sharedViewBox } from './iso';

const ALL_DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];
const MAX_ATTEMPTS = 400;

/** Every image any rotation of `solid` can produce (hidden cubes included). */
export function imageSet(solid: Polycube): Set<string> {
  return new Set(orientations(solid).map(renderSignature));
}

type Pose = { solid: Polycube; signature: string };

/**
 * Turn `solid` by a rotation of one of the spec's classes into a pose that
 * shows every cube and whose image is not already used or forbidden. The class
 * is drawn first (so the spec's weighting holds), then any class of the spec.
 */
function turnedPose(
  solid: Polycube,
  spec: DifficultySpec,
  rng: Rng,
  used: Set<string>,
  forbidden: Set<string>,
  accept: (pose: Polycube) => boolean = () => true,
): Pose | null {
  const first = rng.pick(spec.rotations);
  const order: RotationClass[] = [first, ...rng.shuffle([...new Set(spec.rotations)].filter((c) => c !== first))];
  for (const cls of order) {
    for (const m of rng.shuffle(rotationsOfClass(cls))) {
      const pose = normalize(transform(solid, m));
      if (hiddenCellCount(pose) !== 0) continue;
      const signature = renderSignature(pose);
      if (used.has(signature) || forbidden.has(signature)) continue;
      if (!accept(pose)) continue;
      return { solid: pose, signature };
    }
  }
  return null;
}

/**
 * One Rotated-Blocks puzzle. Exactly one of the 5 choices is a pure rotation of
 * the reference; the other four are mutated shapes. Guarantees, checked here and
 * in tests:
 *  - every card shows all of its cubes, and all six images are distinct;
 *  - the correct card is turned from the reference by a rotation of the level's
 *    class (easiest way), and every distractor is turned by the same class;
 *  - no distractor's picture could be a view of the original (a single iso view
 *    loses depth, so two different solids can draw identically), and neither
 *    the reference nor the correct card could be a view of any distractor;
 *  - on normal/hard every card has the same cube count.
 */
export function generatePuzzle(difficulty: DifficultyOrMixed, rng: Rng, id: string): Puzzle {
  const effective: Difficulty = difficulty === 'mixed' ? rng.pick(ALL_DIFFICULTIES) : difficulty;
  const spec = DIFFICULTY_SPEC[effective];

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const base = generateBase(effective, rng);
    if (!base) continue;
    const baseKey = canonicalKey(base);
    const baseImages = imageSet(base);

    // Reference: a fully-visible view of the base.
    const reference = rng.pick(fullyVisibleOrientations(base));
    const refSig = renderSignature(reference);
    const used = new Set<string>([refSig]);

    // Correct: the reference turned by the level's rotation class — measured
    // as the *easiest* rotation relating the two poses, so a symmetric shape
    // can't make a "hard" item secretly a quarter turn.
    const allowed = new Set(spec.rotations);
    const correct = turnedPose(reference, spec, rng, used, new Set(), (pose) => {
      const cls = easiestRotationBetween(reference, pose);
      return cls !== null && allowed.has(cls);
    });
    if (!correct) continue;
    used.add(correct.signature);

    // Distractors: mutations of the reference pose, each turned like the
    // correct card, never drawable as a view of the original.
    const distractors = buildDistractors(reference, spec.distractors(rng), spec, rng);
    if (!distractors) continue;
    const distractorChoices: Choice[] = [];
    let ok = true;
    for (const d of distractors) {
      // Neither the reference nor the correct card may be a view of this shape.
      const images = imageSet(d.solid);
      if (images.has(refSig) || images.has(correct.signature)) {
        ok = false;
        break;
      }
      const pose = turnedPose(d.solid, spec, rng, used, baseImages);
      if (!pose) {
        ok = false;
        break;
      }
      used.add(pose.signature);
      distractorChoices.push({
        solid: pose.solid,
        isCorrect: false,
        kind: d.kind,
        explanation: explanationFor(d.kind),
        changed:
          d.kind === 'moved-block' || d.kind === 'two-moves' || d.kind === 'added-block'
            ? changedCells(pose.solid, base)
            : [],
      });
    }
    if (!ok) continue;

    const rotation = easiestRotationBetween(reference, correct.solid)!;
    const correctChoice: Choice = {
      solid: correct.solid,
      isCorrect: true,
      kind: 'correct',
      explanation: ROTATION_EXPLANATION[rotation],
      changed: [],
    };

    const choices = rng.shuffle<Choice>([correctChoice, ...distractorChoices]);
    const correctIndex = choices.findIndex((c) => c.isCorrect);
    const viewBox = sharedViewBox([reference, ...choices.map((c) => c.solid)]);

    return { id, reference, rotation, choices, correctIndex, difficulty: effective, viewBox, baseKey };
  }

  // Not reached for any tested seed (see the invariant tests); failing loudly
  // beats emitting an unfair item.
  throw new Error('failed to assemble a fair rotated-block puzzle');
}

/**
 * The structural essence a solver memorizes: the base polycube's cell count plus
 * its rotation-canonical key. Distinct chiral patterns (and their mirrors) get
 * distinct signatures, so the session anti-repeat keeps shapes from recurring.
 */
export function signatureOf(puzzle: Puzzle): string {
  return `${puzzle.reference.length}:${puzzle.baseKey}`;
}

/** A reproducible session of puzzles for the given settings. */
export function generateSession(settings: Settings, seed?: number): Puzzle[] {
  const rng = seed !== undefined ? makeRng(seed) : defaultRng;
  let i = 0;
  return generateDistinctSession(
    settings.count,
    () => generatePuzzle(settings.difficulty, rng, `rb-${i++}`),
    signatureOf,
  );
}

export { isRotationCongruent };
