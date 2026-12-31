// Aircraft Rotation: a start aircraft, five turn badges (45°–720°, R = clockwise,
// L = counter-clockwise) and a target aircraft. Apply the five turns in your head,
// then pick the shortest turn (0–180°) from there to the target heading.
// Four options + "None"; about one item in six has "None" as the answer.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';

export const QUESTION_COUNT = 30;
export const BADGE_COUNT = 5;
/** Share of items whose answer is not among the four options. */
export const NONE_SHARE = 1 / 6;

export type Turn = { deg: number; dir: 'R' | 'L' };
export type ArItem = {
  start: number;
  target: number;
  turns: Turn[];
  /** The shortest turn as written: "0", "45R" … "180R", "45L" … "135L". */
  answer: string;
  options: string[];
  /** Index into options + "None" (index 4 = None). */
  correct: number;
};

/** Every possible answer label. 180° is always written 180R. */
export const ANSWERS: readonly string[] = ['0', '45R', '90R', '135R', '180R', '45L', '90L', '135L'];

const mod360 = (n: number) => ((n % 360) + 360) % 360;

export function netTurn(turns: readonly Turn[]): number {
  return turns.reduce((s, t) => s + (t.dir === 'R' ? t.deg : -t.deg), 0);
}

/** Heading after applying the turns to `start` (0 = nose up, clockwise). */
export function headingAfter(start: number, turns: readonly Turn[]): number {
  return mod360(start + netTurn(turns));
}

/** Shortest turn label from heading `from` to heading `to`. */
export function shortestTurn(from: number, to: number): string {
  const d = mod360(to - from);
  if (d === 0) return '0';
  if (d === 180) return '180R';
  return d < 180 ? `${d}R` : `${360 - d}L`;
}

function makeItem(rng: Rng, none: boolean): ArItem {
  const start = rng.int(0, 8) * 45;
  const target = rng.int(0, 8) * 45;
  const turns: Turn[] = Array.from({ length: BADGE_COUNT }, () => ({ deg: rng.int(1, 17) * 45, dir: rng.bool() ? 'R' : 'L' }));
  const answer = shortestTurn(headingAfter(start, turns), target);
  const others = rng.shuffle(ANSWERS.filter((a) => a !== answer));
  const options = none ? others.slice(0, 4) : rng.shuffle([answer, ...others.slice(0, 3)]);
  const correct = none ? 4 : options.indexOf(answer);
  return { start, target, turns, answer, options, correct };
}

export function generateSheet(seed: number, count = QUESTION_COUNT): ArItem[] {
  const rng = makeRng(seed);
  const noneCount = Math.round(count * NONE_SHARE);
  const noneAt = new Set(rng.shuffle(Array.from({ length: count }, (_, i) => i)).slice(0, noneCount));
  return Array.from({ length: count }, (_, i) => makeItem(rng, noneAt.has(i)));
}

export const turnLabel = (t: Turn) => `${t.deg}${t.dir}`;
