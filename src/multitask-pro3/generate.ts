// Multitasking (Pro 3): five tasks at once on one screen, answers on a separate sheet.
//   1. White diamond between two blue lines: when it goes past a line, say "UP"/"DOWN" and point.
//   2. Red arrow on a 0–100 scale: when it stops it shows a number; write it on the sheet's
//      scale section, top to bottom, column by column.
//   3. Three red circles: one turns green with a coordinate (A–L + 1–12); mark it on the grid.
//   4. Questions over the runway picture: answer aloud, "The answer is …".
//   5. Ten math problems on the sheet, done in between.
// Run length follows the coordinates: 40 of them, about one every 9.6 s (≈ 6½ minutes).
//
// Sheet score = max(0, math right + 2 × (scale right + grid right)
//                    − math wrong − scale wrong − scale skipped − grid wrong − grid skipped).
// Scale numbers and grid marks are matched in order: an entry counts when it appears later in
// the real sequence than the previous match; every real item jumped over is "skipped".

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';

export const ITEMS = 40;
export const SCALE_COLS = 4;
export const SCALE_ROWS = 10;
export const GRID = 12;
export const GRID_LETTERS = 'ABCDEFGHIJKL';
export const MATH_COUNT = 10;

export const ARROW_SHOW = 3.3;
export const COORD_SHOW = 3.0;
export const QUESTION_SHOW = 4.8;

export type Timed<T> = { t: number; value: T };
export type Question = { text: string; answer: string };
export type MathItem = { text: string; answer: number };

export type Plan = {
  numbers: Timed<number>[];
  coords: Timed<string>[];
  questions: Timed<Question>[];
  /** Times the diamond goes past a line. */
  excursions: Timed<'UP' | 'DOWN'>[];
  math: MathItem[];
  endsAt: number;
};

const CAPITALS: [string, string][] = [
  ['France', 'Paris'], ['Germany', 'Berlin'], ['Japan', 'Tokyo'], ['Italy', 'Rome'], ['Spain', 'Madrid'],
  ['Thailand', 'Bangkok'], ['Australia', 'Canberra'], ['Canada', 'Ottawa'], ['Egypt', 'Cairo'], ['Norway', 'Oslo'],
  ['Portugal', 'Lisbon'], ['Vietnam', 'Hanoi'], ['Kenya', 'Nairobi'], ['Peru', 'Lima'], ['Austria', 'Vienna'],
];
const CITIES = ['LONDON', 'DUBAI', 'SYDNEY', 'MUNICH', 'ZURICH', 'SEOUL', 'DELHI', 'ATHENS', 'PRAGUE', 'MANILA', 'DOHA', 'HAVANA', 'WARSAW', 'TAIPEI'];
const WORDS = ['ALTITUDE', 'RUNWAY', 'HEADING', 'CLEARANCE', 'TAXIWAY', 'CROSSWIND', 'CHECKLIST', 'AILERON', 'RUDDER', 'HANGAR', 'FUSELAGE', 'SQUAWK'];

export function makeQuestion(rng: Rng): Question {
  const kind = rng.int(0, 4);
  if (kind === 0) {
    const c = rng.pick(CITIES);
    return { text: `Spell "${c}" backward`, answer: c.split('').reverse().join('') };
  }
  if (kind === 1) {
    const [country, capital] = rng.pick(CAPITALS);
    return { text: `What is the capital of ${country}?`, answer: capital };
  }
  if (kind === 2) {
    const a = rng.int(20, 41);
    const b = rng.int(20, 41);
    const c = rng.int(11, 31);
    return { text: `(${a} + ${b}) × ${c}`, answer: String((a + b) * c) };
  }
  const w = rng.pick(WORDS);
  return { text: `How many letters in "${w}"?`, answer: String(w.length) };
}

export function makeMath(rng: Rng): MathItem {
  const a = rng.int(10, 100);
  const b = rng.int(10, 100);
  const op = rng.pick(['×', '×', '+', '−'] as const);
  if (op === '×') return { text: `${a} × ${b}`, answer: a * b };
  if (op === '+') return { text: `${a} + ${b}`, answer: a + b };
  const [hi, lo] = a >= b ? [a, b] : [b, a];
  return { text: `${hi} − ${lo}`, answer: hi - lo };
}

function times(rng: Rng, first: number, count: number, minGap: number, maxGap: number): number[] {
  const out = [first];
  while (out.length < count) out.push(out[out.length - 1]! + rng.range(minGap, maxGap));
  return out;
}

export function makePlan(seed: number): Plan {
  const rng = makeRng(seed);
  const numberVals = rng.shuffle(Array.from({ length: ITEMS }, (_, i) => i));
  const coordPool = rng.shuffle(Array.from({ length: GRID * GRID }, (_, i) => `${GRID_LETTERS[i % GRID]}${Math.floor(i / GRID) + 1}`));
  const coordTimes = times(rng, 9.4, ITEMS, 7, 12.2);
  const endsAt = coordTimes[ITEMS - 1]! + COORD_SHOW;
  const numberTimes = times(rng, 5.4, ITEMS, 7.6, 12.2).filter((t) => t + ARROW_SHOW <= endsAt);
  const qTimes: number[] = [];
  for (let t = 14.5; t + QUESTION_SHOW <= endsAt; t += rng.range(9, 20)) qTimes.push(t);
  const exTimes: number[] = [];
  for (let t = rng.range(4, 9); t + 1.5 <= endsAt; t += rng.range(5, 11)) exTimes.push(t);
  return {
    numbers: numberTimes.map((t, i) => ({ t, value: numberVals[i]! })),
    coords: coordTimes.map((t, i) => ({ t, value: coordPool[i]! })),
    questions: qTimes.map((t) => ({ t, value: makeQuestion(rng) })),
    excursions: exTimes.map((t) => ({ t, value: rng.bool() ? 'UP' : 'DOWN' })),
    math: Array.from({ length: MATH_COUNT }, () => makeMath(rng)),
    endsAt,
  };
}

/** The item showing at time t, if any. */
export function showing<T>(list: readonly Timed<T>[], t: number, dur: number): Timed<T> | null {
  for (const x of list) if (t >= x.t && t < x.t + dur) return x;
  return null;
}

export type SeqScore = { right: number; wrong: number; skipped: number; rightIdx: number[]; skippedItems: number[] };

/** In-order matching of entries against the real sequence (blanks ignored). */
export function matchInOrder<T>(entries: readonly T[], real: readonly T[]): SeqScore {
  let ptr = 0;
  let right = 0;
  let wrong = 0;
  let skipped = 0;
  const rightIdx: number[] = [];
  let last = -1;
  for (const e of entries) {
    const at = real.indexOf(e);
    if (at < 0 || at < ptr) {
      wrong++;
      continue;
    }
    right++;
    rightIdx.push(at);
    skipped += at - ptr;
    ptr = at + 1;
    last = at;
  }
  const skippedItems: number[] = [];
  for (let i = 0; i < last; i++) if (!rightIdx.includes(i)) skippedItems.push(i);
  return { right, wrong, skipped, rightIdx, skippedItems };
}

export type SheetAnswers = { math: string[]; scale: string[][]; marks: string[] };

export type SheetScore = {
  mathRight: number;
  mathWrong: number;
  scale: SeqScore;
  grid: SeqScore;
  score: number;
};

/** Scale boxes are read top to bottom, column by column. */
export function scaleOrder(scale: string[][]): number[] {
  const out: number[] = [];
  for (let c = 0; c < SCALE_COLS; c++)
    for (let r = 0; r < SCALE_ROWS; r++) {
      const v = (scale[c]?.[r] ?? '').trim();
      if (v !== '') out.push(Number(v));
    }
  return out;
}

export function scoreSheet(plan: Plan, a: SheetAnswers): SheetScore {
  let mathRight = 0;
  let mathWrong = 0;
  plan.math.forEach((m, i) => {
    const v = (a.math[i] ?? '').trim();
    if (v === '') return;
    if (Number(v) === m.answer) mathRight++;
    else mathWrong++;
  });
  const scale = matchInOrder(scaleOrder(a.scale), plan.numbers.map((n) => n.value));
  const grid = matchInOrder(a.marks, plan.coords.map((c) => c.value));
  const score = Math.max(
    0,
    mathRight + 2 * (scale.right + grid.right) - mathWrong - scale.wrong - scale.skipped - grid.wrong - grid.skipped,
  );
  return { mathRight, mathWrong, scale, grid, score };
}

export const emptyAnswers = (): SheetAnswers => ({
  math: Array.from({ length: MATH_COUNT }, () => ''),
  scale: Array.from({ length: SCALE_COLS }, () => Array.from({ length: SCALE_ROWS }, () => '')),
  marks: [],
});
