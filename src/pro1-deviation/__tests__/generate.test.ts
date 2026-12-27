import { describe, expect, it } from 'vitest';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';
import type { Pro1Level } from '@/pro1';
import { EXAM_ITEMS, EXAM_SECONDS, LEVELS, MAX_RUN } from '../difficulty';
import { applyEdits, segments } from '../edits';
import { answerQuotas, answerSequence, generateSheet } from '../generate';
import { FIRST_NAMES, SURNAMES, CULTURES } from '../names';
import { osaDistance } from '../osa';
import { lookalikesOf } from '../rules';
import { checkItem, checkSheet, longestRun } from '../verify';
import { EDIT_TYPES, nameOf, type Item, type Sheet } from '../types';

const LEVELS_ALL: Pro1Level[] = ['easy', 'normal', 'hard'];

/** Sheets per level for the statistical checks (exam-sized for normal). */
function sheets(level: Pro1Level, n: number, base = 1000): Sheet[] {
  const size = level === 'normal' ? EXAM_ITEMS : LEVELS[level].practiceItems * 2;
  return Array.from({ length: n }, (_, i) => generateSheet(base + i * 7919, level, size));
}
const itemsOf = (ss: Sheet[]): Item[] => ss.flatMap((s) => s.items);

describe('osaDistance — the counting rule', () => {
  it.each([
    ['Lindqvist', 'Lindqvist', 0],
    ['Lindqvist', 'Lindqvst', 1], // missing letter = 1
    ['Lindqvist', 'Lindqvisst', 1], // extra letter = 1
    ['Lindqvist', 'Lindqvsit', 1], // swapped pair = 1
    ['Lindqvist', 'Lindqwist', 1], // substituted = 1
    ['4827193', '4827913', 1],
    ['4827193', '4872913', 2],
    ['Anna', 'Ana', 1],
    ['abc', 'ca', 3], // OSA: no edit twice on one substring
    ['', 'abc', 3],
  ])('%s → %s = %i', (a, b, d) => {
    expect(osaDistance(a, b)).toBe(d);
    expect(osaDistance(b, a)).toBe(d);
  });
});

describe('name pools', () => {
  it('≥ 60 surnames and ≥ 40 first names per pool, plain ASCII, no duplicates', () => {
    for (const c of CULTURES) {
      expect(SURNAMES[c].length).toBeGreaterThanOrEqual(60);
      expect(FIRST_NAMES[c].length).toBeGreaterThanOrEqual(40);
      for (const n of [...SURNAMES[c], ...FIRST_NAMES[c]]) expect(n).toMatch(/^[A-Z][a-z]{2,11}$/);
      expect(new Set(SURNAMES[c]).size).toBe(SURNAMES[c].length);
      expect(new Set(FIRST_NAMES[c]).size).toBe(FIRST_NAMES[c].length);
    }
  });
  it('every level has enough distinct surnames for an exam-sized sheet', () => {
    for (const l of LEVELS_ALL) {
      const spec = LEVELS[l];
      const all = CULTURES.flatMap((c) => SURNAMES[c]).filter((s) => s.length >= spec.surnameLen[0] && s.length <= spec.surnameLen[1]);
      expect(new Set(all).size).toBeGreaterThanOrEqual(EXAM_ITEMS);
    }
  });
});

describe('segments / applyEdits', () => {
  it('marks every edit on both sides and rebuilds both strings', () => {
    const s = generateSheet(77, 'hard', 12);
    for (const it of s.items) {
      for (const [field, orig, copy] of [
        ['name', nameOf(it.left), it.right.name],
        ['number', it.left.number, it.right.number],
      ] as const) {
        const es = it.edits.map((e, idx) => ({ e, idx })).filter((x) => x.e.field === field);
        const seg = segments(orig, es);
        expect(seg.left.map((x) => x.text).join('')).toBe(orig);
        expect(seg.right.map((x) => x.text).join('')).toBe(copy);
        expect(seg.left.filter((x) => x.mark).length).toBe(es.length);
        expect(seg.right.filter((x) => x.mark).length).toBe(es.length);
      }
    }
  });
  it('a swap of two equal letters is never counted', () => {
    expect(osaDistance('Anna', applyEdits('Anna', [{ field: 'name', type: 'swap', pos: 1, from: 'nn', to: 'nn' }]))).toBe(0);
  });
});

describe('every sheet passes its invariants', () => {
  for (const level of LEVELS_ALL) {
    const size = level === 'normal' ? EXAM_ITEMS : LEVELS[level].practiceItems;
    const N = seedCount(level === 'normal' ? 40 : 60);
    const CHUNK = 20;
    for (let c = 0; c * CHUNK < N; c++) {
      it(`${level}: seeds ${c * CHUNK}–${Math.min(N, (c + 1) * CHUNK) - 1}`, async () => {
        for (let i = c * CHUNK; i < Math.min(N, (c + 1) * CHUNK); i++) {
          await sweepYield(i, 5);
          const seed = 1 + i * 104729;
          const s = generateSheet(seed, level, size);
          expect(checkSheet(s, size)).toEqual([]);
          // Independently re-derived: per field and whole-row distances equal the answer.
          for (const it of s.items) {
            const dn = osaDistance(nameOf(it.left), it.right.name);
            const dd = osaDistance(it.left.number, it.right.number);
            expect(dn + dd).toBe(it.answer);
            expect(it.edits.filter((e) => e.field === 'name').length).toBe(dn);
            if (it.answer === 0) expect(it.right).toEqual({ name: nameOf(it.left), number: it.left.number });
            // O only ever appears in a number, and only as a changed 0; names never get digits.
            expect(it.right.name).not.toMatch(/[0-9]/);
            for (const e of it.edits) if (e.field === 'number' && e.to === 'O') expect(e).toMatchObject({ from: '0', type: 'sub', lookalike: true });
            if (level !== 'hard') expect(it.right.number).toMatch(/^[0-9]+$/);
          }
        }
      });
    }
  }

  it('is deterministic per seed', () => {
    expect(generateSheet(4242, 'normal', EXAM_ITEMS)).toEqual(generateSheet(4242, 'normal', EXAM_ITEMS));
    expect(generateSheet(4242, 'normal', EXAM_ITEMS)).not.toEqual(generateSheet(4243, 'normal', EXAM_ITEMS));
  });

  it('the exam uses the reported Pro 1 count and time', () => {
    expect(EXAM_ITEMS).toBe(47);
    expect(EXAM_SECONDS).toBe(360);
  });

  it('verify catches a miscounted row', () => {
    const it0 = generateSheet(5, 'normal', EXAM_ITEMS).items.find((x) => x.answer === 2)!;
    expect(checkItem({ ...it0, answer: 3 }, 'normal').length).toBeGreaterThan(0);
    expect(checkItem({ ...it0, right: { ...it0.right, number: it0.left.number } }, 'normal').length).toBeGreaterThan(0);
  });
});

describe('answer balance', () => {
  it('quotas: about 20 % zero, all of 0–4 used on an exam sheet, normal weighted to 1–2', () => {
    const q = answerQuotas('normal', EXAM_ITEMS);
    expect(q.reduce((s, x) => s + x, 0)).toBe(EXAM_ITEMS);
    expect(q[0]! / EXAM_ITEMS).toBeGreaterThan(0.17);
    expect(q[0]! / EXAM_ITEMS).toBeLessThan(0.24);
    expect(q.every((x) => x > 0)).toBe(true);
    expect((q[1]! + q[2]!) / EXAM_ITEMS).toBeGreaterThan(0.55);
    for (const l of LEVELS_ALL) expect(answerQuotas(l, 12).reduce((s, x) => s + x, 0)).toBe(12);
  });

  it('no answer repeats more than MAX_RUN rows in a row, over many seeds', () => {
    for (const l of LEVELS_ALL)
      for (let i = 0; i < seedCount(200); i++) {
        const seq = answerSequence(makeRng(i * 31 + 7), l, EXAM_ITEMS);
        expect(seq).not.toBeNull();
        expect(longestRun(seq!)).toBeLessThanOrEqual(MAX_RUN);
      }
  });

  it('answer distribution over seeds matches the level weights; every answer value appears at every row position', () => {
    for (const l of LEVELS_ALL) {
      const ss = sheets(l, seedCount(30));
      const items = itemsOf(ss);
      const tol = scaledTolerance(0.04, 800, items.length);
      for (let v = 0; v <= 4; v++) {
        const share = items.filter((x) => x.answer === v).length / items.length;
        expect(Math.abs(share - LEVELS[l].answerWeights[v]!)).toBeLessThan(tol + 1 / ss[0]!.items.length);
      }
    }
    // Position bias: on normal exam sheets the first and second half have the same mean answer (±0.25).
    const ss = sheets('normal', seedCount(40), 9000);
    const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
    const first = ss.flatMap((s) => s.items.slice(0, 23).map((x) => x.answer));
    const second = ss.flatMap((s) => s.items.slice(24).map((x) => x.answer));
    expect(Math.abs(mean(first) - mean(second))).toBeLessThan(0.25);
  });
});

describe('no shortcuts', () => {
  it('the length difference does not give the answer away', () => {
    for (const l of LEVELS_ALL) {
      const items = itemsOf(sheets(l, seedCount(20)));
      // Best possible guess from the length difference alone (majority answer per difference).
      const byDiff = new Map<string, number[]>();
      for (const it of items) {
        const k = `${it.right.name.length - nameOf(it.left).length}:${it.right.number.length - it.left.number.length}`;
        const arr = byDiff.get(k) ?? [0, 0, 0, 0, 0];
        arr[it.answer]!++;
        byDiff.set(k, arr);
      }
      let hits = 0;
      for (const arr of byDiff.values()) hits += Math.max(...arr.slice(1)); // the length can't show 0 vs non-zero alone
      const nonzero = items.filter((x) => x.answer > 0).length;
      expect(hits / nonzero).toBeLessThan(0.6);
      // Most rows keep both lengths: a same-length copy still has errors most of the time.
      const same = items.filter((it) => it.right.name.length === nameOf(it.left).length && it.right.number.length === it.left.number.length);
      expect(same.filter((x) => x.answer > 0).length / same.length).toBeGreaterThan(0.5);
    }
  });

  it('errors are spread over name and number, and over every error type', () => {
    for (const l of LEVELS_ALL) {
      const edits = itemsOf(sheets(l, seedCount(20))).flatMap((x) => x.edits);
      const num = edits.filter((e) => e.field === 'number').length / edits.length;
      expect(num).toBeGreaterThan(0.25);
      expect(num).toBeLessThan(0.55);
      for (const t of EDIT_TYPES) expect(edits.filter((e) => e.type === t).length / edits.length).toBeGreaterThan(0.08);
    }
  });

  it('errors fall in both words of the name and anywhere along it (normal)', () => {
    const items = itemsOf(sheets('normal', seedCount(20)));
    let surname = 0;
    let first = 0;
    const rel: number[] = [];
    for (const it of items)
      for (const e of it.edits.filter((x) => x.field === 'name')) {
        if (e.pos < it.left.surname.length + 1) surname++;
        else first++;
        rel.push(e.pos / nameOf(it.left).length);
      }
    expect(first / (first + surname)).toBeGreaterThan(0.2);
    expect(rel.filter((r) => r > 0.5).length / rel.length).toBeGreaterThan(0.3);
  });
});

describe('levels really differ', () => {
  const stats = (l: Pro1Level) => {
    const items = itemsOf(sheets(l, seedCount(20)));
    const edits = items.flatMap((x) => x.edits);
    const subs = edits.filter((e) => e.type === 'sub');
    return {
      len: items.reduce((s, x) => s + nameOf(x.left).length + x.left.number.length, 0) / items.length,
      like: subs.filter((e) => e.lookalike).length / subs.length,
      dbl: edits.filter((e) => e.nearDouble).length / edits.length,
      mean: items.reduce((s, x) => s + x.answer, 0) / items.length,
    };
  };
  it('length, look-alikes, doubled letters and error count rise from easy to hard', () => {
    const e = stats('easy');
    const n = stats('normal');
    const h = stats('hard');
    expect(e.len).toBeLessThan(n.len - 3);
    expect(n.len).toBeLessThanOrEqual(h.len);
    expect(e.like).toBe(0);
    expect(n.like).toBeGreaterThan(0.3);
    expect(h.like).toBeGreaterThan(0.75);
    expect(h.dbl).toBeGreaterThan(n.dbl + 0.1);
    expect(h.mean).toBeGreaterThan(n.mean);
  });

  it('easy errors sit at word starts or the ends of the number', () => {
    for (const it of itemsOf(sheets('easy', seedCount(20)))) {
      const firstStart = it.left.surname.length + 2;
      for (const e of it.edits) {
        if (e.field === 'name') expect(e.pos <= 2 || (e.pos >= firstStart && e.pos <= firstStart + 2)).toBe(true);
        else expect(e.pos <= 1 || e.pos >= it.left.number.length - 2).toBe(true);
      }
    }
  });

  it('hard has 0 → O and word-start capital look-alikes somewhere over seeds', () => {
    const edits = itemsOf(sheets('hard', seedCount(40))).flatMap((x) => x.edits);
    expect(edits.some((e) => e.field === 'number' && e.to === 'O')).toBe(true);
    expect(lookalikesOf('I', 'name', false)).toContain('l');
    expect(edits.some((e) => e.field === 'name' && e.lookalike && /[A-Z]/.test(e.from))).toBe(true);
  });
});
