import { describe, expect, it } from 'vitest';
import { generateSheet, ITEM_COUNT, LEVELS, OPTION_COUNT, type AsmLevel, type AsmMode } from '../generate';
import { seedCount } from '@/shared/testing/seeds';

const N = seedCount(5);

// ---- Independent brute force (no code shared with the generator) --------------

type C = [number, number, number];
const key = (c: readonly number[]) => c.join(',');

/** The 24 rotations, found by closing the two quarter turns about x and y. */
const ROT24: ((c: C) => C)[] = (() => {
  const qx = (c: C): C => [c[0], -c[2], c[1]];
  const qy = (c: C): C => [c[2], c[1], -c[0]];
  const probe: C[] = [[1, 2, 3]];
  const seen = new Map<string, (c: C) => C>([[key(probe[0]!), (c: C) => c]]);
  const queue = [(c: C) => c];
  while (queue.length) {
    const f = queue.shift()!;
    for (const g of [qx, qy]) {
      const h = (c: C) => g(f(c));
      const k = key(h([1, 2, 3]));
      if (!seen.has(k)) {
        seen.set(k, h);
        queue.push(h);
      }
    }
  }
  return [...seen.values()];
})();

/** Every set of cube cells (as sorted keys) the piece can occupy inside the 3×3×3 box. */
function fitsInBox(cells: C[]): string[][] {
  const out: string[][] = [];
  for (const r of ROT24) {
    const rc = cells.map(r);
    const lo = [0, 1, 2].map((k) => Math.min(...rc.map((c) => c[k]!)));
    const hi = [0, 1, 2].map((k) => Math.max(...rc.map((c) => c[k]!)));
    for (let tx = -lo[0]!; tx + hi[0]! <= 2; tx++)
      for (let ty = -lo[1]!; ty + hi[1]! <= 2; ty++)
        for (let tz = -lo[2]!; tz + hi[2]! <= 2; tz++) out.push(rc.map((c) => key([c[0] + tx, c[1] + ty, c[2] + tz])).sort());
  }
  return out;
}

/** Can the pieces fill the 27 cells exactly, each turned and moved any way? */
function fillsCube(pieces: C[][]): boolean {
  if (pieces.reduce((s, p) => s + p.length, 0) !== 27) return false;
  const opts = pieces.map((p) => fitsInBox(p).map((s) => new Set(s)));
  const go = (i: number, used: Set<string>): boolean => {
    if (i === opts.length) return used.size === 27;
    for (const s of opts[i]!) {
      if ([...s].some((k) => used.has(k))) continue;
      if (go(i + 1, new Set([...used, ...s]))) return true;
    }
    return false;
  };
  return go(0, new Set());
}

/** Same shape under some rotation (no mirror). */
function congruent(a: C[], b: C[]): boolean {
  if (a.length !== b.length) return false;
  const norm = (cs: C[]) => {
    const lo = [0, 1, 2].map((k) => Math.min(...cs.map((c) => c[k]!)));
    return cs.map((c) => key([c[0] - lo[0]!, c[1] - lo[1]!, c[2] - lo[2]!])).sort().join(' ');
  };
  const nb = norm(b);
  return ROT24.some((r) => norm(a.map(r)) === nb);
}

const cells = (p: { p: readonly number[] }[]): C[] => p.map((b) => [b.p[0]!, b.p[1]!, b.p[2]!]);

// ---- Tests ------------------------------------------------------------------------

describe('Cube Assembly (2-Part / 3-Part)', () => {
  it('finds all 24 rotations', () => {
    expect(ROT24).toHaveLength(24);
  });

  it('is reproducible from its seed', () => {
    expect(generateSheet(5, '2part', 'medium')).toEqual(generateSheet(5, '2part', 'medium'));
    expect(generateSheet(5, '3part', 'easy')).not.toEqual(generateSheet(6, '3part', 'easy'));
  });

  for (const mode of ['2part', '3part'] as AsmMode[])
    for (const level of ['easy', 'medium', 'hard'] as AsmLevel[])
      it(`${mode} ${level}: 10 items, the given pieces + the answer fill the cube, exactly one option does`, () => {
        for (let s = 1; s <= N; s++) {
          const sheet = generateSheet(s * 977, mode, level);
          expect(sheet).toHaveLength(ITEM_COUNT);
          const slots = new Map<number, number>();
          for (const it of sheet) {
            slots.set(it.correct, (slots.get(it.correct) ?? 0) + 1);
            expect(it.given).toHaveLength(mode === '2part' ? 1 : 2);
            expect(it.options).toHaveLength(OPTION_COUNT);
            const given = it.given.map((g) => cells(g.piece));
            // The given pieces sit in the cube frame without overlapping.
            const used = given.flat().map(key);
            expect(new Set(used).size).toBe(used.length);
            const answer = cells(it.options[it.correct]!.piece);
            const [lo, hi] = LEVELS[level].answer;
            expect(answer.length >= lo && answer.length <= hi).toBe(true);
            const ok = it.options.map((o) => fillsCube([...given, cells(o.piece)]));
            expect(ok.filter(Boolean)).toHaveLength(1);
            expect(ok[it.correct]).toBe(true);
            // Same cube count, pairwise different shapes.
            const opts = it.options.map((o) => cells(o.piece));
            for (const o of opts) expect(o.length).toBe(answer.length);
            for (let a = 0; a < opts.length; a++) for (let b = a + 1; b < opts.length; b++) expect(congruent(opts[a]!, opts[b]!)).toBe(false);
          }
          // Answer letters are balanced (10 items over 4 letters: 2 or 3 each).
          for (const n of slots.values()) expect(n === 2 || n === 3).toBe(true);
        }
      }, 120_000);
});
