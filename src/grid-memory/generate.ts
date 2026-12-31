// Grid Memory: a 4 × 7 table of 3-character codes to study for 3 minutes,
// 5 interference math questions (18 s each, one at a time), then 4 minutes to
// fill the blank table. A cell scores only on an exact, case-sensitive match.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';

export const ROWS = 4;
export const COLS = 7;
export const STUDY_SEC = 180;
export const RECALL_SEC = 240;
export const MATH_COUNT = 5;

export type CodeMode = 'numbers' | 'letters' | 'mixed';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGITS = '0123456789';

function code(rng: Rng, mode: CodeMode): string {
  if (mode === 'numbers') return String(rng.int(100, 1000));
  if (mode === 'letters') return Array.from({ length: 3 }, () => rng.pick(LETTERS.split(''))).join('');
  // mixed: at least one letter and one digit
  for (;;) {
    const s = Array.from({ length: 3 }, () => rng.pick((LETTERS + DIGITS).split(''))).join('');
    if (/[A-Z]/.test(s) && /\d/.test(s)) return s;
  }
}

/** ROWS × COLS distinct codes, row by row. */
export function generateGrid(seed: number, mode: CodeMode): string[][] {
  const rng = makeRng(seed);
  const seen = new Set<string>();
  const grid: string[][] = [];
  for (let r = 0; r < ROWS; r++) {
    const row: string[] = [];
    for (let c = 0; c < COLS; c++) {
      let s = code(rng, mode);
      while (seen.has(s)) s = code(rng, mode);
      seen.add(s);
      row.push(s);
    }
    grid.push(row);
  }
  return grid;
}

export type MathQ = { text: string; answer: number };

/** Seconds per interference question (one at a time; typing Enter or running out moves on). */
export const MATH_SEC = 18;

/** Interference questions like 86 × 2 + 40 or 71 × 7 − 22: 2-digit × 1-digit, then ± a 2-digit number. */
export function generateMath(seed: number, count = MATH_COUNT): MathQ[] {
  const rng = makeRng(seed ^ 0x5a5a5a);
  return Array.from({ length: count }, () => {
    const a = rng.int(11, 100);
    const b = rng.int(2, 10);
    const c = rng.int(10, 100);
    const plus = rng.bool();
    return { text: `${a} × ${b} ${plus ? '+' : '−'} ${c}`, answer: a * b + (plus ? c : -c) };
  });
}

/** max(0, 3 × right cells + 2 × right math − 2 × wrong cells − 1 × wrong math); blanks cost nothing. */
export function gridScore(rightCells: number, rightMath: number, wrongCells: number, wrongMath: number): number {
  return Math.max(0, 3 * rightCells + 2 * rightMath - 2 * wrongCells - wrongMath);
}

export type GridScore = {
  correct: number;
  total: number;
  /** Codes written correctly but in the wrong cell (our own extra statistic). */
  misplaced: number;
  blank: number;
  cells: ('right' | 'misplaced' | 'wrong' | 'blank')[][];
};

export function scoreGrid(answer: string[][], typed: string[][]): GridScore {
  const all = new Set(answer.flat());
  let correct = 0;
  let misplaced = 0;
  let blank = 0;
  const cells = answer.map((row, r) =>
    row.map((code, c) => {
      const t = (typed[r]?.[c] ?? '').trim();
      if (!t) {
        blank++;
        return 'blank' as const;
      }
      if (t === code) {
        correct++;
        return 'right' as const;
      }
      if (all.has(t)) {
        misplaced++;
        return 'misplaced' as const;
      }
      return 'wrong' as const;
    }),
  );
  return { correct, total: ROWS * COLS, misplaced, blank, cells };
}
