import { describe, expect, it } from 'vitest';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { seedCount } from '@/shared/testing/seeds';
import {
  ALL_VERBAL_KINDS,
  CAPITALS,
  CAPITALS_EXCLUDED,
  DAY_OFFSETS_BY_LOAD,
  DIGITS_BY_LOAD,
  KIND_LOADS,
  SPELL_BANNED,
  SPELL_WORDS_BY_LOAD,
  WEEKDAYS_EN,
  gradeTyped,
  makeKindItem,
  makeVerbalSequence,
  normalizeAnswer,
  timeItem,
  type VerbalItem,
  type VerbalKind,
  type VerbalLoad,
} from '..';

const N = seedCount(60);

function items(kind: VerbalKind, load: VerbalLoad, today = 3): VerbalItem[] {
  return Array.from({ length: N }, (_, s) => makeKindItem(makeRng(1000 + s), kind, load, today));
}

describe('word lists', () => {
  const all = [...SPELL_WORDS_BY_LOAD[1], ...SPELL_WORDS_BY_LOAD[2], ...SPELL_WORDS_BY_LOAD[3]];

  it('no banned (homophone / silent-letter / doubled-letter) word, no duplicates', () => {
    for (const bad of SPELL_BANNED) expect(all).not.toContain(bad);
    expect(new Set(all).size).toBe(all.length);
  });

  it('every word is plain letters, without doubled letters, ph or gh', () => {
    for (const w of all) {
      expect(w).toMatch(/^[A-Z][a-z]+$/);
      expect(w.toLowerCase(), w).not.toMatch(/(.)\1/);
      expect(w.toLowerCase(), w).not.toMatch(/ph|gh|kn|wr/);
      expect(w.toLowerCase().split('').reverse().join(''), `${w} is a palindrome`).not.toBe(w.toLowerCase());
    }
  });

  it('word length grows with load', () => {
    for (const w of SPELL_WORDS_BY_LOAD[1]) expect(w.length).toBe(4);
    for (const w of SPELL_WORDS_BY_LOAD[2]) expect(w.length === 5 || w.length === 6).toBe(true);
    for (const w of SPELL_WORDS_BY_LOAD[3]) expect(w.length).toBeGreaterThanOrEqual(7);
  });

  it('capitals: one per country, no disputed or multi-capital country', () => {
    const countries = CAPITALS.map((c) => c.countryEn);
    expect(new Set(countries).size).toBe(countries.length);
    expect(new Set(CAPITALS.map((c) => c.capitalEn)).size).toBe(CAPITALS.length);
    for (const ex of CAPITALS_EXCLUDED) expect(countries.some((c) => c.includes(ex))).toBe(false);
  });
});

describe('answers are right', () => {
  it('spell backward: the reversed word, graded case- and space-insensitively', () => {
    for (const load of [1, 2, 3] as const)
      for (const it of items('spellBack', load)) {
        const word = it.key.slice('spell:'.length);
        expect(SPELL_WORDS_BY_LOAD[load]).toContain(word);
        const rev = word.toUpperCase().split('').reverse().join('');
        expect(it.answer.en.replace(/ /g, '')).toBe(rev);
        expect(gradeTyped(it, rev.toLowerCase().split('').join(' '))).toBe(true);
        expect(gradeTyped(it, word)).toBe(false);
      }
  });

  it('teen × teen: both factors 11–19, product right', () => {
    for (const it of items('teenTimes', 2)) {
      const [a, b] = it.prompt.en.match(/\d+/g)!.map(Number) as [number, number];
      expect(a).toBeGreaterThanOrEqual(11);
      expect(a).toBeLessThanOrEqual(19);
      expect(b).toBeGreaterThanOrEqual(11);
      expect(b).toBeLessThanOrEqual(19);
      expect(it.answer.en).toBe(String(a * b));
      expect(gradeTyped(it, ` ${a * b} `)).toBe(true);
      expect(gradeTyped(it, String(a * b + 1))).toBe(false);
    }
  });

  it('2-digit × 1-digit: no round tens, factor 3–9', () => {
    for (const load of [1, 2] as const)
      for (const it of items('twoByOne', load)) {
        const [a, b] = it.prompt.en.match(/\d+/g)!.map(Number) as [number, number];
        expect(a).toBeGreaterThanOrEqual(12);
        expect(a).toBeLessThanOrEqual(99);
        expect(a % 10).not.toBe(0);
        expect(b).toBeGreaterThanOrEqual(3);
        expect(b).toBeLessThanOrEqual(9);
        expect(it.answer.en).toBe(String(a * b));
      }
  });

  it('digits backward: 4/5/6 digits, no digit twice in a row, exact reverse', () => {
    for (const load of [1, 2, 3] as const)
      for (const it of items('digitsBack', load)) {
        const ds = it.key.slice('digits:'.length).split('');
        expect(ds).toHaveLength(DIGITS_BY_LOAD[load]);
        ds.forEach((d, k) => k && expect(d).not.toBe(ds[k - 1]));
        expect(it.accept).toEqual([[...ds].reverse().join('')]);
        expect(it.prompt.en.endsWith(ds.join(' '))).toBe(true);
        expect(it.speech.th[0]!.text).not.toMatch(/\d/); // Thai voice says the digits as words
      }
  });

  it('day arithmetic: answer recomputed from a fixed weekday, offsets never a multiple of 7', () => {
    for (const today of [0, 3, 6])
      for (const load of [1, 2, 3] as const)
        for (const it of items('dayArith', load, today)) {
          const n = Number(it.prompt.en.match(/\d+/)![0]);
          expect(DAY_OFFSETS_BY_LOAD[load]).toContain(n);
          expect(n % 7).not.toBe(0);
          const past = /ago/.test(it.prompt.en);
          const want = WEEKDAYS_EN[(((today + (past ? -n : n)) % 7) + 7) % 7]!;
          expect(it.answer.en).toBe(want);
          expect(gradeTyped(it, want.toUpperCase())).toBe(true);
          expect(gradeTyped(it, want.slice(0, 3))).toBe(true);
          expect(gradeTyped(it, WEEKDAYS_EN[today]!)).toBe(false);
        }
  });

  it('day arithmetic is relative to "today": Wednesday + 2 = Friday, Sunday − 3 = Thursday', () => {
    const found = (today: number, en: string) => {
      for (let s = 0; s < 400; s++) {
        const it = makeKindItem(makeRng(s), 'dayArith', 1, today);
        if (it.prompt.en === en) return it;
      }
      throw new Error('not generated: ' + en);
    };
    expect(found(3, 'What day will it be in 2 days?').answer.en).toBe('Friday');
    expect(found(0, 'What day was it 3 days ago?').answer.en).toBe('Thursday');
    expect(gradeTyped(found(0, 'What day was it 3 days ago?'), 'วันพฤหัสบดี')).toBe(true);
  });

  it('capitals: typed English, Thai, accents and aliases are accepted', () => {
    const it = makeKindItem(makeRng(5), 'capital', 1, 0);
    const c = CAPITALS.find((x) => it.key === `capital:${x.countryEn}`)!;
    expect(gradeTyped(it, c.capitalEn.toUpperCase())).toBe(true);
    expect(gradeTyped(it, c.capitalTh)).toBe(true);
    const br = CAPITALS.find((x) => x.countryEn === 'Brazil')!;
    expect(normalizeAnswer('Brasília', 'text')).toBe(normalizeAnswer(br.aliases![0]!, 'text'));
    for (const x of items('capital', 1)) {
      const cap = CAPITALS.find((y) => x.key === `capital:${y.countryEn}`)!;
      expect(x.answer.en).toBe(cap.capitalEn);
      // No other country's capital is accepted.
      for (const other of CAPITALS) if (other !== cap) expect(gradeTyped(x, other.capitalEn)).toBe(false);
    }
  });

  it('time arithmetic wraps mod 24 h and is right', () => {
    expect(timeItem(23, 40, 35, false, 2).answer.en).toBe('00:15');
    expect(timeItem(0, 10, 25, true, 2).answer.en).toBe('23:45');
    expect(timeItem(14, 40, 85, false, 3).answer.en).toBe('16:05');
    expect(gradeTyped(timeItem(9, 0, 5 + 60, false, 3), '10.05')).toBe(true);
    expect(gradeTyped(timeItem(8, 50, 15, false, 2), '9:05')).toBe(true);
    for (const load of [2, 3] as const)
      for (const it of items('timeArith', load)) {
        const [h, m] = it.prompt.en.match(/(\d\d):(\d\d)/)!.slice(1).map(Number) as [number, number];
        const hm = it.prompt.en.match(/(\d+) hours?/);
        const mm = it.prompt.en.match(/(\d+) minutes?/);
        const delta = (hm ? +hm[1]! * 60 : 0) + (mm ? +mm[1]! : 0);
        const past = /ago/.test(it.prompt.en);
        const t = (((h * 60 + m + (past ? -delta : delta)) % 1440) + 1440) % 1440;
        expect(it.answer.en).toBe(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`);
        if (load === 2) {
          expect(delta).toBeLessThan(60);
          expect(past ? m - delta < 0 : m + delta >= 60).toBe(true); // always crosses the hour
        } else expect(delta).toBeGreaterThan(60);
      }
  });

  it('every kind fills both languages and its accepted answers grade as correct', () => {
    for (const kind of ALL_VERBAL_KINDS)
      for (const load of KIND_LOADS[kind])
        for (const it of items(kind, load).slice(0, 10)) {
          for (const lang of ['th', 'en'] as const) {
            expect(it.prompt[lang].length).toBeGreaterThan(3);
            expect(it.speech[lang].length).toBeGreaterThan(0);
            expect(it.answer[lang].length).toBeGreaterThan(0);
          }
          expect(it.accept.length).toBeGreaterThan(0);
          for (const a of it.accept) expect(gradeTyped(it, a)).toBe(true);
          expect(gradeTyped(it, '')).toBe(false);
        }
  });
});

describe('sessions', () => {
  it('same seed → identical sequence; different seed → different', () => {
    const opts = { today: 2, load: 2 as const };
    expect(makeVerbalSequence(42, 20, opts)).toEqual(makeVerbalSequence(42, 20, opts));
    expect(makeVerbalSequence(42, 20, opts).map((i) => i.key)).not.toEqual(
      makeVerbalSequence(43, 20, opts).map((i) => i.key),
    );
  });

  for (let chunk = 0; chunk < 4; chunk++)
    it(`no repeated question, no kind twice in a row, kinds balanced (chunk ${chunk})`, () => {
      const per = Math.max(1, Math.round(N / 4));
      for (let s = chunk * per; s < (chunk + 1) * per; s++) {
        const seq = makeVerbalSequence(s, 28, (i) => ({ today: s % 7, load: (1 + Math.floor(i / 10)) as VerbalLoad }));
        expect(new Set(seq.map((i) => i.key)).size).toBe(seq.length);
        seq.forEach((it, k) => k && expect(it.kind).not.toBe(seq[k - 1]!.kind));
        const counts = new Map<string, number>();
        for (const it of seq) counts.set(it.kind, (counts.get(it.kind) ?? 0) + 1);
        expect(counts.size).toBe(ALL_VERBAL_KINDS.length);
        for (const c of counts.values()) expect(c).toBeLessThanOrEqual(6);
      }
    });

  it('load ramp is honoured (clamped per kind)', () => {
    const seq = makeVerbalSequence(9, 30, (i) => ({ load: i < 15 ? 1 : 3 }));
    for (const it of seq.slice(0, 15)) expect(it.load).toBe(KIND_LOADS[it.kind][0]);
    for (const it of seq.slice(15)) expect(it.load).toBe(KIND_LOADS[it.kind].at(-1));
  });
});
