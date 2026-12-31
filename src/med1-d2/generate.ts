// D2-style attention test: rows of the letters d and p, each with 1–4 small
// marks above and/or below. The target is a "d" with exactly two marks (2 above,
// 2 below, or 1 + 1). Rows are generated from a seed; no published sheet is used.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';

export type D2Char = { letter: 'd' | 'p'; top: number; bottom: number };
export type D2Sheet = { seed: number; rows: D2Char[][]; rowSec: number };

export const ROW_LENGTH = 47;
/** Targets per row (about 45 %, the usual share for this format). */
export const TARGETS_MIN = 19;
export const TARGETS_MAX = 23;

export const isTarget = (c: D2Char) => c.letter === 'd' && c.top + c.bottom === 2;

const TARGET_FORMS: [number, number][] = [
  [2, 0],
  [1, 1],
  [0, 2],
];

/** Every (top, bottom) split with the given total, each side 0–2. */
function splits(total: number): [number, number][] {
  const out: [number, number][] = [];
  for (let t = 0; t <= 2; t++) {
    const b = total - t;
    if (b >= 0 && b <= 2) out.push([t, b]);
  }
  return out;
}

function distractor(rng: Rng): D2Char {
  const r = rng.next();
  // p with 2 marks is the strongest lure, then d with 1 or 3 marks.
  let letter: 'd' | 'p';
  let total: number;
  if (r < 0.34) {
    letter = 'p';
    total = 2;
  } else if (r < 0.56) {
    letter = 'd';
    total = 1;
  } else if (r < 0.78) {
    letter = 'd';
    total = 3;
  } else if (r < 0.86) {
    letter = 'd';
    total = 4;
  } else {
    letter = 'p';
    total = rng.pick([1, 3, 4]);
  }
  const [top, bottom] = rng.pick(splits(total));
  return { letter, top, bottom };
}

export function generateRow(rng: Rng): D2Char[] {
  const nTargets = rng.int(TARGETS_MIN, TARGETS_MAX + 1);
  const slots = rng.shuffle(Array.from({ length: ROW_LENGTH }, (_, i) => i));
  const targetAt = new Set(slots.slice(0, nTargets));
  return Array.from({ length: ROW_LENGTH }, (_, i) => {
    if (targetAt.has(i)) {
      const [top, bottom] = rng.pick(TARGET_FORMS);
      return { letter: 'd' as const, top, bottom };
    }
    return distractor(rng);
  });
}

export function generateSheet(seed: number, rowCount: number, rowSec: number): D2Sheet {
  const rng = makeRng(seed);
  return { seed, rows: Array.from({ length: rowCount }, () => generateRow(rng)), rowSec };
}

export type RowScore = {
  /** Characters processed: up to and including the last one marked. */
  tn: number;
  hits: number;
  /** Targets skipped inside the processed part. */
  e1: number;
  /** Non-targets marked. */
  e2: number;
  targets: number;
};

export function scoreRow(row: D2Char[], marked: ReadonlySet<number>): RowScore {
  let last = -1;
  for (const i of marked) if (i > last) last = i;
  const tn = last + 1;
  let hits = 0;
  let e1 = 0;
  let e2 = 0;
  let targets = 0;
  row.forEach((c, i) => {
    const t = isTarget(c);
    if (t) targets++;
    const m = marked.has(i);
    if (t && m) hits++;
    else if (!t && m) e2++;
    else if (t && !m && i < tn) e1++;
  });
  return { tn, hits, e1, e2, targets };
}

export type SheetScore = {
  rows: RowScore[];
  tn: number;
  hits: number;
  e1: number;
  e2: number;
  targets: number;
  /** Concentration performance: targets hit minus false marks. */
  cp: number;
  /** TN minus all errors. */
  tnE: number;
  /** Error percentage of the processed characters. */
  errPct: number;
  /** Fluctuation: widest gap in TN between rows. */
  fr: number;
};

export function scoreSheet(sheet: D2Sheet, marks: ReadonlySet<number>[]): SheetScore {
  const rows = sheet.rows.map((r, i) => scoreRow(r, marks[i] ?? new Set()));
  const sum = (k: keyof RowScore) => rows.reduce((a, r) => a + r[k], 0);
  const tn = sum('tn');
  const hits = sum('hits');
  const e1 = sum('e1');
  const e2 = sum('e2');
  const tns = rows.map((r) => r.tn);
  return {
    rows,
    tn,
    hits,
    e1,
    e2,
    targets: sum('targets'),
    cp: hits - e2,
    tnE: tn - e1 - e2,
    errPct: tn > 0 ? ((e1 + e2) * 100) / tn : 0,
    fr: tns.length ? Math.max(...tns) - Math.min(...tns) : 0,
  };
}
