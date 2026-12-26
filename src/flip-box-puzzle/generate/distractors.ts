import type { Angle, Choice, Command, DistractorKind, Face, Placement } from '../types';
import { INVERSE, placementKey, simulate, type Mat3 } from './cube';
import type { Rng } from '@/rotation-puzzle/generate/rng';

const FACES: Face[] = ['top', 'right', 'left'];
const ANGLES: Angle[] = [0, 90, 180, 270];

type Candidate = { placement: Placement; kind: Exclude<DistractorKind, 'correct' | 'same-face-rotated' | 'other-face'> };

function finalOf(m0: Mat3, commands: readonly Command[]): Placement {
  const { steps } = simulate(m0, commands);
  return steps[steps.length - 1]!;
}

/**
 * Where a solver lands after one plausible slip, in rough order of how often it
 * happens: one turn too few (stopping a step early), one too many (repeating
 * the last command), one command turned the wrong way, one step skipped.
 * Only visible landings that differ from the answer are kept.
 */
export function errorLandings(
  m0: Mat3,
  initial: Placement,
  commands: readonly Command[],
  steps: readonly Placement[],
): Candidate[] {
  const n = commands.length;
  const out: Candidate[] = [];
  const short = n >= 2 ? steps[n - 2]! : initial;
  out.push({ placement: short, kind: 'off-by-one' });
  out.push({ placement: finalOf(m0, [...commands, commands[n - 1]!]), kind: 'off-by-one' });
  for (let i = 0; i < n; i++) {
    const reversed = commands.slice();
    reversed[i] = INVERSE[commands[i]!];
    out.push({ placement: finalOf(m0, reversed), kind: 'reversed-step' });
  }
  for (let i = 0; i < n - 1; i++) {
    const skipped = commands.filter((_, j) => j !== i);
    if (skipped.length) out.push({ placement: finalOf(m0, skipped), kind: 'off-by-one' });
  }
  const answer = placementKey(steps[n - 1]!);
  return out.filter((c) => c.placement.face !== null && placementKey(c.placement) !== answer);
}

/**
 * Six choices with a flat face histogram: every visible face appears exactly
 * twice, so "pick the face that shows up most" can never narrow the answer.
 *  - the answer's face: the answer + one wrong orientation;
 *  - the face of the primary slip (one turn short, else one too many): ×2;
 *  - the remaining face: ×2.
 * Wrong options come from the slip landings first (each is a real mistake), then
 * any unused angle on the face. Positions are shuffled, so each slot A–F holds
 * the answer equally often.
 */
export function generateChoices(
  rng: Rng,
  correct: Placement,
  slips: Candidate[],
): { choices: Choice[]; correctIndex: number } {
  if (!correct.face) throw new Error('the answer must be on a visible face');
  const used = new Set<string>([placementKey(correct)]);
  const picked: Choice[] = [{ placement: correct, isCorrect: true, kind: 'correct' }];

  for (const face of FACES) {
    const want = face === correct.face ? 1 : 2;
    let got = 0;
    // Slip landings on this face first (in priority order).
    for (const s of slips) {
      if (got >= want) break;
      if (s.placement.face !== face) continue;
      const k = placementKey(s.placement);
      if (used.has(k)) continue;
      used.add(k);
      picked.push({ placement: { face, angle: s.placement.angle }, isCorrect: false, kind: s.kind });
      got++;
    }
    // Then any other orientation on the face.
    for (const angle of rng.shuffle(ANGLES.slice())) {
      if (got >= want) break;
      const p: Placement = { face, angle };
      const k = placementKey(p);
      if (used.has(k)) continue;
      used.add(k);
      picked.push({
        placement: p,
        isCorrect: false,
        kind: face === correct.face ? 'same-face-rotated' : 'other-face',
      });
      got++;
    }
  }

  const choices = rng.shuffle(picked);
  return { choices, correctIndex: choices.findIndex((c) => c.isCorrect) };
}
