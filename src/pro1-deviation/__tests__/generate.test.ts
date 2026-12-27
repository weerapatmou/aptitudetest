import { describe, expect, it } from 'vitest';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { seedCount, sweepYield } from '@/shared/testing/seeds';
import type { Pro1Level } from '@/pro1';
import { EXAM_ITEMS, EXAM_SECONDS, LEVELS, MAX_RUN } from '../difficulty';
import { applyEdits, segments } from '../edits';
import { answerSequence, generateSheet, letterSequence } from '../generate';
import { FIRST_NAMES, LAST_NAMES, CULTURES } from '../names';
import { osaDistance } from '../osa';
import { letterBounds, lookalikesOf } from '../rules';
import { checkItem, checkSheet, longestRun } from '../verify';
import { EDIT_TYPES, ROW_FORMAT, SCALES, SCALE_IDS, choiceOf, lineOf, nameOf, type Item, type Scale, type Sheet } from '../types';

const LEVELS_ALL: Pro1Level[] = ['easy', 'normal', 'hard'];

/** Sheets per level for the statistical checks (exam-sized for normal). */
function sheets(level: Pro1Level, n: number, base = 1000, scale: Scale = 'cbt'): Sheet[] {
  const size = level === 'normal' ? EXAM_ITEMS : LEVELS[level].practiceItems * 2;
  return Array.from({ length: n }, (_, i) => generateSheet(base + i * 7919, level, size, scale));
}
const itemsOf = (ss: Sheet[]): Item[] => ss.flatMap((s) => s.items);

describe('osaDistance — the counting rule', () => {
  it.each([
    ['SOMCHAI', 'SOMCHAI', 0],
    ['SOMCHAI', 'SOMCHI', 1], // missing letter = 1
    ['SOMCHAI', 'SOMMCHAI', 1], // extra letter = 1
    ['SOMCHAI', 'SOMHCAI', 1], // swapped pair = 1 (not 2)
    ['SOMCHAI', 'SOMGHAI', 1], // look-alike C → G = 1
    ['31:507284', '31:507824', 1],
    ['31:507284', '13:507824', 2],
    ['KITTISAK', 'KITISAK', 1],
    ['ABC', 'CA', 3], // OSA: no substring edited twice
    ['', 'ABC', 3],
  ])('%s → %s = %i', (a, b, d) => {
    expect(osaDistance(a, b)).toBe(d);
    expect(osaDistance(b, a)).toBe(d);
  });
});

describe('name pools', () => {
  it('Thai and English pools, upper-case ASCII, no duplicates, realistic lengths', () => {
    expect(CULTURES).toEqual(['th', 'en']);
    for (const c of CULTURES) {
      expect(LAST_NAMES[c].length).toBeGreaterThanOrEqual(70);
      expect(FIRST_NAMES[c].length).toBeGreaterThanOrEqual(40);
      for (const n of [...LAST_NAMES[c], ...FIRST_NAMES[c]]) expect(n).toMatch(/^[A-Z]{3,16}$/);
      expect(new Set(LAST_NAMES[c]).size).toBe(LAST_NAMES[c].length);
      expect(new Set(FIRST_NAMES[c]).size).toBe(FIRST_NAMES[c].length);
    }
    // Long romanised Thai surnames are part of the pool.
    expect(LAST_NAMES.th.filter((s) => s.length >= 13).length).toBeGreaterThanOrEqual(10);
  });
  it('every level has enough distinct surnames for an exam-sized sheet', () => {
    for (const l of LEVELS_ALL) {
      const spec = LEVELS[l];
      const all = CULTURES.flatMap((c) => LAST_NAMES[c]).filter((s) => s.length >= spec.lastLen[0] && s.length <= spec.lastLen[1]);
      expect(new Set(all).size).toBeGreaterThanOrEqual(EXAM_ITEMS + 10);
    }
  });
});

describe('row format', () => {
  it('LINE A is FIRST LAST NN:NNNNNN in upper case; LINE B keeps the shape', () => {
    for (const l of LEVELS_ALL)
      for (const it of generateSheet(31, l, l === 'normal' ? EXAM_ITEMS : 12).items) {
        expect(lineOf(it.left)).toMatch(ROW_FORMAT);
        expect(it.left.number).toMatch(/^[1-9][0-9]:[0-9]{6}$/);
        expect(`${it.right.name} ${it.right.number}`).toMatch(/^[A-Z]+ [A-Z]+ [0-9]{2}:[0-9]{6}$/);
      }
    expect(ROW_FORMAT.test('SOMCHAI SRISAWAT 31:507284')).toBe(true);
    for (const bad of ['Somchai Srisawat 31:507284', 'SOMCHAI SRISAWAT 3150:7284', 'SOMCHAI 31:507284', 'SOMCHAI SRISAWAT 01:507284'])
      expect(ROW_FORMAT.test(bad)).toBe(false);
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
    expect(osaDistance('ANNA', applyEdits('ANNA', [{ field: 'name', type: 'swap', pos: 1, from: 'NN', to: 'NN' }]))).toBe(0);
  });
});

describe('every sheet passes its invariants (exact error count per row)', () => {
  for (const scale of SCALE_IDS)
    for (const level of LEVELS_ALL) {
      const size = level === 'normal' ? EXAM_ITEMS : LEVELS[level].practiceItems;
      const N = seedCount(level === 'normal' ? 30 : 40);
      const CHUNK = 20;
      for (let c = 0; c * CHUNK < N; c++) {
        it(`${scale} ${level}: seeds ${c * CHUNK}–${Math.min(N, (c + 1) * CHUNK) - 1}`, async () => {
          for (let i = c * CHUNK; i < Math.min(N, (c + 1) * CHUNK); i++) {
            await sweepYield(i, 5);
            const seed = 1 + i * 104729;
            const s = generateSheet(seed, level, size, scale);
            expect(s.scale).toBe(scale);
            expect(checkSheet(s, size)).toEqual([]);
            // Independently re-derived: per field and whole-row distances equal the answer.
            for (const it of s.items) {
              const dn = osaDistance(nameOf(it.left), it.right.name);
              const dd = osaDistance(it.left.number, it.right.number);
              expect(dn + dd).toBe(it.answer);
              expect(it.edits.filter((e) => e.field === 'name').length).toBe(dn);
              expect(it.answer).toBeLessThanOrEqual(level === 'hard' ? 6 : 5);
              if (it.answer === 0) expect(it.right).toEqual({ name: nameOf(it.left), number: it.left.number });
              for (const e of it.edits) if (e.field === 'number') expect(['sub', 'swap']).toContain(e.type);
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

describe('answer scale', () => {
  it('maps counts to letters: CBT 4 and 5 → E; paper 5 and 6 → F', () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((c) => SCALES.cbt.letters[choiceOf(c, 'cbt')])).toEqual(['A', 'B', 'C', 'D', 'E', 'E', 'E']);
    expect([0, 1, 2, 3, 4, 5, 6].map((c) => SCALES.paper.letters[choiceOf(c, 'paper')])).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'F']);
    expect(SCALES.cbt.k).toBe(5);
    expect(SCALES.paper.k).toBe(6);
    expect(SCALES.cbt.hints).toEqual(['0', '1', '2', '3', '4+']);
    expect(SCALES.paper.hints).toEqual(['0', '1', '2', '3', '4', '5+']);
  });

  it('letters are near-uniform on every sheet; no letter more than MAX_RUN in a row', () => {
    for (const scale of SCALE_IDS)
      for (let i = 0; i < seedCount(200); i++) {
        const seq = letterSequence(makeRng(i * 31 + 7), scale, EXAM_ITEMS)!;
        expect(seq).not.toBeNull();
        expect(longestRun(seq)).toBeLessThanOrEqual(MAX_RUN);
        const [lo, hi] = letterBounds(scale, EXAM_ITEMS);
        for (let v = 0; v < SCALES[scale].letters.length; v++) {
          const c = seq.filter((x) => x === v).length;
          expect(c).toBeGreaterThanOrEqual(lo);
          expect(c).toBeLessThanOrEqual(hi);
        }
      }
  });

  it('the extra rows of 47 / L go to different letters over seeds (no fixed A/B bias)', () => {
    const extra = [0, 0, 0, 0, 0];
    for (let i = 0; i < seedCount(100); i++) {
      const seq = letterSequence(makeRng(i * 977 + 3), 'cbt', EXAM_ITEMS)!;
      for (let v = 0; v < 5; v++) if (seq.filter((x) => x === v).length === 10) extra[v]!++;
    }
    for (const e of extra) expect(e).toBeGreaterThan(0);
  });

  it('the top letter gets real use: E rows hold 4 and 5 errors (and 6 at Hard), F rows 5 (and 6 at Hard)', () => {
    const counts = (l: Pro1Level, s: Scale) => {
      const m = new Map<number, number>();
      for (let i = 0; i < seedCount(40); i++)
        for (const c of answerSequence(makeRng(i * 13 + 1), l, s, EXAM_ITEMS)!) m.set(c, (m.get(c) ?? 0) + 1);
      return m;
    };
    const nc = counts('normal', 'cbt');
    expect(nc.get(4)! > 0 && nc.get(5)! > 0 && !nc.has(6)).toBe(true);
    const hc = counts('hard', 'cbt');
    expect(hc.get(6)! > 0).toBe(true);
    const np = counts('normal', 'paper');
    expect(np.get(5)! > 0 && !np.has(6)).toBe(true);
    const hp = counts('hard', 'paper');
    expect(hp.get(5)! > 0 && hp.get(6)! > 0).toBe(true);
  });

  it('answer distribution over sessions is uniform within the scale; no position bias', () => {
    for (const scale of SCALE_IDS)
      for (const l of LEVELS_ALL) {
        const items = itemsOf(sheets(l, seedCount(12), 1000, scale));
        const L = SCALES[scale].letters.length;
        for (let v = 0; v < L; v++) {
          const share = items.filter((x) => choiceOf(x.answer, scale) === v).length / items.length;
          expect(Math.abs(share - 1 / L)).toBeLessThan(0.04);
        }
      }
    const ss = sheets('normal', seedCount(40), 9000);
    const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
    const first = ss.flatMap((s) => s.items.slice(0, 23).map((x) => choiceOf(x.answer, 'cbt')));
    const second = ss.flatMap((s) => s.items.slice(24).map((x) => choiceOf(x.answer, 'cbt')));
    expect(Math.abs(mean(first) - mean(second))).toBeLessThan(0.3);
  });
});

describe('no shortcuts', () => {
  it('the length difference does not give the answer away', () => {
    for (const l of LEVELS_ALL) {
      const items = itemsOf(sheets(l, seedCount(20)));
      // Best possible guess from the length difference alone (majority letter per difference).
      const byDiff = new Map<number, number[]>();
      for (const it of items) {
        const k = it.right.name.length - nameOf(it.left).length;
        const arr = byDiff.get(k) ?? [0, 0, 0, 0, 0];
        arr[choiceOf(it.answer, 'cbt')]!++;
        byDiff.set(k, arr);
      }
      let hits = 0;
      for (const arr of byDiff.values()) hits += Math.max(...arr.slice(1)); // the length can't show A vs the rest alone
      const nonzero = items.filter((x) => x.answer > 0).length;
      expect(hits / nonzero).toBeLessThan(0.5);
      // Most rows keep both lengths: a same-length copy still has errors most of the time.
      const same = items.filter((it) => it.right.name.length === nameOf(it.left).length);
      expect(same.filter((x) => x.answer > 0).length / same.length).toBeGreaterThan(0.5);
    }
  });

  it('errors are spread over name and number, and over every error type', () => {
    for (const l of LEVELS_ALL) {
      const edits = itemsOf(sheets(l, seedCount(20))).flatMap((x) => x.edits);
      const num = edits.filter((e) => e.field === 'number').length / edits.length;
      expect(num).toBeGreaterThan(0.25);
      expect(num).toBeLessThan(0.55);
      for (const t of EDIT_TYPES) expect(edits.filter((e) => e.type === t).length / edits.length).toBeGreaterThan(0.06);
    }
  });

  it('errors fall in both words of the name and anywhere along it (normal)', () => {
    const items = itemsOf(sheets('normal', seedCount(20)));
    let firstW = 0;
    let lastW = 0;
    const rel: number[] = [];
    for (const it of items)
      for (const e of it.edits.filter((x) => x.field === 'name')) {
        if (e.pos < it.left.first.length + 1) firstW++;
        else lastW++;
        rel.push(e.pos / nameOf(it.left).length);
      }
    expect(firstW / (firstW + lastW)).toBeGreaterThan(0.2);
    expect(lastW / (firstW + lastW)).toBeGreaterThan(0.3);
    expect(rel.filter((r) => r > 0.5).length / rel.length).toBeGreaterThan(0.3);
  });
});

describe('levels really differ', () => {
  const stats = (l: Pro1Level) => {
    const items = itemsOf(sheets(l, seedCount(20)));
    const edits = items.flatMap((x) => x.edits);
    const subs = edits.filter((e) => e.type === 'sub');
    return {
      len: items.reduce((s, x) => s + nameOf(x.left).length, 0) / items.length,
      like: subs.filter((e) => e.lookalike).length / subs.length,
      dbl: edits.filter((e) => e.nearDouble).length / edits.length,
      mean: items.reduce((s, x) => s + x.answer, 0) / items.length,
    };
  };
  it('length, look-alikes, doubled letters and error count rise from easy to hard', () => {
    const e = stats('easy');
    const n = stats('normal');
    const h = stats('hard');
    expect(e.len).toBeLessThan(n.len - 2);
    expect(n.len).toBeLessThan(h.len - 2);
    expect(e.like).toBe(0);
    expect(n.like).toBeGreaterThan(0.25);
    expect(h.like).toBeGreaterThan(0.6);
    expect(h.dbl).toBeGreaterThan(n.dbl + 0.1);
    expect(h.mean).toBeGreaterThan(n.mean);
  });

  it('easy errors sit at word or digit-group starts and ends', () => {
    for (const it of itemsOf(sheets('easy', seedCount(20)))) {
      const fs = it.left.first.length;
      const ls = fs + 1;
      const le = ls + it.left.last.length - 1;
      for (const e of it.edits) {
        if (e.field === 'name') {
          const p = e.type === 'ins' ? e.pos - 1 : e.pos;
          const nearEnd = (w0: number, w1: number) => p <= w0 + 1 || p >= w1 - 1;
          expect(p < fs ? nearEnd(0, fs - 1) : nearEnd(ls, le)).toBe(true);
        } else expect([0, 1, 3, 4, 7, 8]).toContain(e.pos);
      }
    }
  });

  it('look-alike pairs from the format are in the table', () => {
    for (const [a, b] of [['I', 'L'], ['E', 'F'], ['N', 'H'], ['O', 'Q'], ['C', 'G'], ['M', 'N'], ['U', 'V'], ['R', 'P']] as const) {
      expect(lookalikesOf(a, 'name')).toContain(b);
      expect(lookalikesOf(b, 'name')).toContain(a);
    }
  });

  it('hard has word-start look-alikes and touching substitutions somewhere over seeds', () => {
    const items = itemsOf(sheets('hard', seedCount(40)));
    const wordStart = items.some((it) =>
      it.edits.some((e) => e.field === 'name' && e.lookalike && (e.pos === 0 || e.pos === it.left.first.length + 1)),
    );
    expect(wordStart).toBe(true);
    const touching = items.some((it) =>
      it.edits.some((a) => it.edits.some((b) => a !== b && a.field === b.field && a.type === 'sub' && b.type === 'sub' && b.pos === a.pos + 1)),
    );
    expect(touching).toBe(true);
  });
});
