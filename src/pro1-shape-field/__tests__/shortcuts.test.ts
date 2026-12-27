// No way to the answer except finding the asked kind with the asked number.
import { describe, expect, it } from 'vitest';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';
import { CHOICES, SESSION_ITEMS } from '../difficulty';
import { generateSession } from '../generate';
import { LEVELS_ORDER, type Item, type Picture, type Session } from '../types';

const N = seedCount(3);
type Group = { level: (typeof LEVELS_ORDER)[number]; list: Session[] };
let cached: Group[] | null = null;
/** Built once, inside the first test that needs it, yielding between sessions. */
async function groups(): Promise<Group[]> {
  if (cached) return cached;
  const out: Group[] = [];
  for (const level of LEVELS_ORDER) {
    const list: Session[] = [];
    for (let i = 0; i < N; i++) {
      await sweepYield(i, 1);
      list.push(generateSession(5000 + i * 104729, level));
    }
    out.push({ level, list });
  }
  cached = out;
  return out;
}
const all = (ss: Session[]) => ss.flatMap((s) => s.items.map((it) => ({ it, pic: s.pictures[it.picture]! })));

/** Expected accuracy of a strategy that picks uniformly among the choices it keeps. */
function strategy(rows: { it: Item; pic: Picture }[], keep: (it: Item, pic: Picture, letter: string) => boolean): number {
  let acc = 0;
  for (const { it, pic } of rows) {
    const kept = it.choices.map((_, k) => k).filter((k) => keep(it, pic, it.choices[k]!.letter));
    const pool = kept.length ? kept : it.choices.map((_, k) => k);
    acc += pool.includes(it.answer) ? 1 / pool.length : 0;
  }
  return acc / rows.length;
}

describe('shortcuts', () => {
  it('answer position: exactly 10 per slot in every session (uniform)', async () => {
    for (const { list } of await groups())
      for (const s of list) {
        const pos = Array(CHOICES).fill(0);
        for (const it of s.items) pos[it.answer]++;
        expect(pos).toEqual(Array(CHOICES).fill(SESSION_ITEMS / CHOICES));
      }
  });

  it('reading only the number (ignoring the kind) is far from enough when the same number is in other kinds', async () => {
    for (const { level, list } of await groups()) {
      const rows = all(list);
      // Keep the letters written next to the asked number in any kind.
      const acc = strategy(rows, (it, pic, l) => pic.shapes.some((s) => s.number === it.number && s.letter === l));
      // Easy: 1 same-number decoy → exactly 1/2; Normal and Hard offer 1–3 such letters.
      const cap = level === 'easy' ? 0.5 + 1e-9 : 0.4;
      expect(acc, level).toBeLessThanOrEqual(cap);
    }
  });

  it('reading only the kind (ignoring the number) does not help: every choice letter can sit in that kind', async () => {
    for (const { level, list } of await groups()) {
      const rows = all(list);
      const acc = strategy(rows, (it, pic, l) => pic.shapes.some((s) => s.kind === it.kind && s.letter === l));
      expect(acc, level).toBeLessThan(0.22 + scaledTolerance(0.05, 150, rows.length));
    }
  });

  it('letters on the picture: the answer is not "the only letter that appears"', async () => {
    for (const { level, list } of await groups()) {
      const rows = all(list);
      const acc = strategy(rows, (_it, pic, l) => pic.shapes.some((s) => s.letter === l));
      expect(acc, level).toBeLessThan(0.21 + scaledTolerance(0.03, 150, rows.length));
    }
  });

  it('no odd-one-out: the answer is not the most (or least) frequent letter on the picture, nor alphabetically special', async () => {
    for (const { level, list } of await groups()) {
      const rows = all(list);
      let most = 0;
      let least = 0;
      let first = 0;
      let last = 0;
      for (const { it, pic } of rows) {
        const freq = it.choices.map((c) => pic.shapes.filter((s) => s.letter === c.letter).length);
        const a = freq[it.answer]!;
        if (freq.every((f, k) => k === it.answer || f < a)) most++;
        if (freq.every((f, k) => k === it.answer || f > a)) least++;
        const sorted = it.choices.map((c) => c.letter).sort();
        if (sorted[0] === it.choices[it.answer]!.letter) first++;
        if (sorted[CHOICES - 1] === it.choices[it.answer]!.letter) last++;
      }
      const tol = scaledTolerance(0.08, 150, rows.length);
      for (const [name, v] of [
        ['most', most],
        ['least', least],
        ['first', first],
        ['last', last],
      ] as const)
        expect(v / rows.length, `${level} ${name}`).toBeLessThan(0.2 + tol);
    }
  });

  it('every item offers at least one trap letter', async () => {
    for (const { level, list } of await groups()) {
      const rows = all(list);
      const withTrap = rows.filter(({ it }) => it.choices.some((c) => c.role !== 'target' && c.role !== 'random')).length;
      expect(withTrap / rows.length, level).toBe(1);
    }
  });
});
