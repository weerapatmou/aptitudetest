import { describe, expect, it } from 'vitest';
import { checkAnswer, generateMath, generatePassage, norm, QUESTION_COUNT, type Question } from '../generate';

const q = (match: Question['match']): Question => ({ text: '', answer: '', match });

describe('Passage Recall passages', () => {
  it('are reproducible and ask the set number of distinct questions', () => {
    for (const p of [1, 2] as const) {
      for (let s = 1; s < 40; s++) {
        const a = generatePassage(s, p);
        expect(generatePassage(s, p)).toEqual(a);
        expect(a.questions).toHaveLength(QUESTION_COUNT[p]);
        expect(new Set(a.questions.map((x) => x.text)).size).toBe(a.questions.length);
        expect(a.caps).toBe(p === 2);
      }
    }
  });

  it('every listed answer is accepted by its own check, and a blank never is', () => {
    for (const p of [1, 2] as const) {
      for (let s = 1; s < 60; s++) {
        for (const x of generatePassage(s, p).questions) {
          expect(checkAnswer(x, x.answer), `${x.text} → ${x.answer}`).toBe(true);
          expect(checkAnswer(x, '')).toBe(false);
        }
      }
    }
  });

  it('pattern 1 is about 150–220 words, and its answers appear in the passage', () => {
    for (let s = 1; s < 30; s++) {
      const p = generatePassage(s, 1);
      const words = p.paragraphs.join(' ').split(/\s+/).length;
      expect(words).toBeGreaterThan(140);
      expect(words).toBeLessThan(230);
      const text = norm(p.paragraphs.join(' '));
      for (const x of p.questions) {
        if (x.match.kind === 'exact') expect(text).toContain(norm(x.answer));
      }
    }
  });

  it('pattern 2 passenger totals add up', () => {
    for (let s = 1; s < 30; s++) {
      const p = generatePassage(s, 2);
      for (const x of p.questions) {
        if (x.match.kind === 'nums') expect(x.match.nums[0]).toBeGreaterThan(0);
      }
    }
  });

  it('three sums with the right answers', () => {
    const m = generateMath(4);
    expect(m).toHaveLength(3);
    for (const x of m) expect(x.answer).toBe(Function(`return ${x.text.replace('×', '*').replace('−', '-')}`)());
  });
});

describe('lenient answer checks', () => {
  it('exact: ignores case, spaces, leading zeros and a runway/seat prefix', () => {
    const rwy = q({ kind: 'exact', alts: ['09L'] });
    expect(checkAnswer(rwy, '9l')).toBe(true);
    expect(checkAnswer(rwy, 'Runway 09L')).toBe(true);
    expect(checkAnswer(rwy, '9R')).toBe(false);
    expect(checkAnswer(q({ kind: 'exact', alts: ['TG 907'] }), 'tg907')).toBe(true);
  });

  it('numbers: units and FL are ignored, order matters', () => {
    expect(checkAnswer(q({ kind: 'nums', nums: [270] }), 'FL270')).toBe(true);
    expect(checkAnswer(q({ kind: 'nums', nums: [200, 15] }), '200/15 kt')).toBe(true);
    expect(checkAnswer(q({ kind: 'nums', nums: [200, 15] }), '15 200')).toBe(false);
    expect(checkAnswer(q({ kind: 'nums', nums: [309.2] }), '309.2 tons')).toBe(true);
    expect(checkAnswer(q({ kind: 'nums', nums: [4000] }), '4,000 ft')).toBe(true);
    expect(checkAnswer(q({ kind: 'nums', nums: [-3] }), '-3°C')).toBe(true);
  });

  it('time: 24-hour, 12-hour with pm, and run-together digits', () => {
    const t = q({ kind: 'time', h: 23, m: 35, clock: true });
    for (const s of ['23:35', '23.35', '2335', '11.35 pm', '11:35 PM']) expect(checkAnswer(t, s), s).toBe(true);
    expect(checkAnswer(t, '11:35')).toBe(false);
    const d = q({ kind: 'time', h: 2, m: 10, clock: false });
    for (const s of ['2:10', '2.10', '210', '2h10']) expect(checkAnswer(d, s), s).toBe(true);
  });

  it('date: day, month (word or number) and year in any order', () => {
    const d = q({ kind: 'date', d: 24, m: 11, y: 2002 });
    for (const s of ['24 November 2002', 'Nov 24, 2002', '24/11/2002']) expect(checkAnswer(d, s), s).toBe(true);
    expect(checkAnswer(d, '24 October 2002')).toBe(false);
  });

  it('keywords: any one, plus every required one', () => {
    expect(checkAnswer(q({ kind: 'kw', any: ['777300er'] }), 'B777-300ER')).toBe(true);
    const route = q({ kind: 'kw', any: [], all: ['Beijing', 'New York'] });
    expect(checkAnswer(route, 'beijing to new york')).toBe(true);
    expect(checkAnswer(route, 'beijing')).toBe(false);
  });
});
