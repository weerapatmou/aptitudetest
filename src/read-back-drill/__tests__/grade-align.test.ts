import { describe, expect, it } from 'vitest';
import { alignTokens, explainGrade, gradeText, gradeTokens, normalizeNumbers, normalizeWords, wordMatches } from '../grade';
import { RECALL_WORDS } from '../../dot-walking-test/questions/wordlists';

describe('edit-distance alignment', () => {
  it('one omission does not mark every later item wrong', () => {
    const g = gradeTokens(['4', '7', '2', '9', '5'], ['4', '2', '9', '5'], 'numbers');
    expect(g.marks).toEqual(['ok', 'missing', 'ok', 'ok', 'ok']);
    expect(g.givenMarks).toEqual(['ok', 'ok', 'ok', 'ok']);
    expect(g.correct).toBe(false);
  });

  it('one inserted item is an extra, not a cascade of wrongs', () => {
    const g = gradeTokens(['4', '7', '2', '9'], ['4', '7', '3', '2', '9'], 'numbers');
    expect(g.aligned.map((o) => o.mark)).toEqual(['ok', 'ok', 'extra', 'ok', 'ok']);
    expect(g.marks).toEqual(['ok', 'ok', 'ok', 'ok', 'extra']);
    expect(g.givenMarks).toEqual(['ok', 'ok', 'extra', 'ok', 'ok']);
  });

  it('substitution stays in place', () => {
    const g = gradeTokens(['4', '7', '2', '9'], ['4', '1', '2', '9'], 'numbers');
    expect(g.marks).toEqual(['ok', 'wrong', 'ok', 'ok']);
  });

  it('word omission in the middle (the old positional grader marked 3 wrong)', () => {
    const { grade, given } = gradeText(['Cloud', 'River', 'Table', 'Mango'], 'cloud table mango', 'words', 'en');
    expect(grade.marks).toEqual(['ok', 'missing', 'ok', 'ok']);
    expect(given).toEqual(['cloud', 'table', 'mango']);
  });

  it('alignment cost is minimal (= Levenshtein distance of the sequences)', () => {
    const rand = (() => {
      let s = 12345;
      return () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    })();
    const lev = (a: string[], b: string[]) => {
      let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
      for (let i = 1; i <= a.length; i++) {
        const cur = [i];
        for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = cur;
      }
      return prev[b.length]!;
    };
    for (let t = 0; t < 500; t++) {
      const a = Array.from({ length: 3 + Math.floor(rand() * 6) }, () => String(Math.floor(rand() * 10)));
      const b = Array.from({ length: Math.floor(rand() * 9) }, () => String(Math.floor(rand() * 10)));
      const ops = alignTokens(a, b, (x, y) => x === y);
      expect(ops.filter((o) => o.mark !== 'ok').length).toBe(lev(a, b));
      expect(ops.filter((o) => o.exp !== null).map((o) => o.exp)).toEqual(a);
      expect(ops.filter((o) => o.got !== null).map((o) => o.got)).toEqual(b);
    }
  });
});

describe('Unicode words', () => {
  it('keeps Thai words intact (the old [^a-z] split dropped them all)', () => {
    expect(normalizeWords('แมว, หมา  นก')).toEqual(['แมว', 'หมา', 'นก']);
    const { grade } = gradeText(['แมว', 'หมา', 'นก'], 'แมว หมา นก', 'words', 'th');
    expect(grade.correct).toBe(true);
  });

  it('splits Thai typed without spaces against the expected words', () => {
    const { grade } = gradeText(['แมว', 'หมา', 'นก'], 'แมวหมานก', 'words', 'th');
    expect(grade.correct).toBe(true);
  });

  it('NFC-normalises accented Latin and strips punctuation', () => {
    const decomposed = 'Cafe\u0301';
    expect(normalizeWords(`${decomposed}! Crème-brûlée`)).toEqual(['café', 'crème', 'brûlée']);
    expect(wordMatches('Café', decomposed)).toBe(true);
  });

  it('a wrong Thai word is wrong (no fuzzy match outside Latin letters)', () => {
    const { grade } = gradeText(['แมว', 'หมา'], 'แมว หมู', 'words', 'th');
    expect(grade.marks).toEqual(['ok', 'wrong']);
  });
});

describe('near-pair rejection', () => {
  it('does not accept another vocabulary word as a slip', () => {
    const vocab = ['Rocket', 'Locket', 'Willow', 'Pillow'];
    expect(wordMatches('Rocket', 'locket', vocab)).toBe(false);
    expect(wordMatches('Willow', 'pillow', vocab)).toBe(false);
    // A real slip close only to the expected word still counts.
    expect(wordMatches('Rocket', 'rockett', vocab)).toBe(true);
  });

  it('bundled recall list has no two words within the fuzzy tolerance', () => {
    for (const a of RECALL_WORDS)
      for (const b of RECALL_WORDS) if (a !== b) expect(wordMatches(a, b), `${a} ~ ${b}`).toBe(false);
  });

  it('grading uses the vocabulary', () => {
    const { grade } = gradeText(['Rocket', 'Mango'], 'locket mango', 'words', 'en', ['Rocket', 'Locket', 'Mango']);
    expect(grade.marks).toEqual(['wrong', 'ok']);
  });
});

describe('spoken-digit homophones', () => {
  it('maps common recogniser slips and ICAO forms', () => {
    expect(normalizeNumbers('sick fine night tree')).toEqual(['6', '9', '9', '3']);
    expect(normalizeNumbers('niner fower fife')).toEqual(['9', '4', '5']);
    expect(normalizeNumbers('won to free for')).toEqual(['1', '2', '3', '4']);
  });
});

describe('explainGrade', () => {
  it('spots answering in heard order when the instruction was backward', () => {
    const items = ['4', '7', '2'];
    const { grade, given } = gradeText(['2', '7', '4'], '4 7 2', 'numbers', 'en');
    expect(explainGrade(grade, items, given, 'backward', 'numbers')).toMatch(/ตามลำดับที่ได้ยิน/);
  });
  it('spots right items in the wrong order', () => {
    const items = ['4', '7', '2'];
    const { grade, given } = gradeText(['2', '4', '7'], '2 7 4', 'numbers', 'en');
    expect(explainGrade(grade, items, given, 'asc', 'numbers')).toMatch(/ลำดับผิด/);
  });
  it('counts missing / wrong / extra', () => {
    const { grade, given } = gradeText(['4', '7', '2', '9'], '4 2 8', 'numbers', 'en');
    expect(explainGrade(grade, ['4', '7', '2', '9'], given, 'forward', 'numbers')).toBe('ขาด 1 · ผิด 1');
  });
});
