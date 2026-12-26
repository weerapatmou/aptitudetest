import { describe, expect, it } from 'vitest';
import type { QCategory, Settings } from '../types';
import { clockPhrase, pickQuestion, timeQuestion } from '../questions/generate';

const N = 300;

function only(cat: QCategory, mathLang: 'th' | 'en' = 'en', numDigits = 4, numDir: 'forward' | 'backward' | 'random' = 'random'): Settings {
  const q = (enabled: boolean) => ({ enabled, answerSec: 6 });
  return {
    circlesPerSide: 15,
    intervalMode: 'fixed',
    intervalMs: 2000,
    intervalMinMs: 1500,
    intervalMaxMs: 2500,
    jitterMs: 1000,
    responseMs: 1500,
    swapSides: false,
    muted: false,
    questionsEnabled: true,
    mathLang,
    speechRate: 1,
    questionGapSec: 2,
    questions: {
      addsub: q(cat === 'addsub'),
      multiply: q(cat === 'multiply'),
      time: q(cat === 'time'),
      wordrecall: q(cat === 'wordrecall'),
      spellback: q(cat === 'spellback'),
      numreadback: q(cat === 'numreadback'),
    },
    recallWords: [],
    spellWords: [],
    numReadbackDigits: numDigits,
    numReadbackDirection: numDir,
  };
}

describe('pickQuestion — none enabled', () => {
  it('returns null when no category is enabled', () => {
    const s = only('addsub');
    s.questions.addsub.enabled = false;
    expect(pickQuestion(s)).toBeNull();
  });
});

describe('addsub', () => {
  it('is always a correct, non-negative sum/difference of two 2-digit numbers', () => {
    const s = only('addsub', 'en');
    for (let i = 0; i < N; i++) {
      const q = pickQuestion(s)!;
      const m = q.prompt[0]!.text.match(/^(\d+) (plus|minus) (\d+)$/)!;
      const a = +m[1]!;
      const b = +m[3]!;
      expect(a).toBeGreaterThanOrEqual(10);
      expect(b).toBeGreaterThanOrEqual(10);
      const result = m[2] === 'plus' ? a + b : a - b;
      expect(result).toBeGreaterThanOrEqual(0);
      expect(q.answerText).toBe(String(result));
    }
  });
});

describe('multiply', () => {
  it('defaults to 11–19 × 2–9 (doable in a few seconds while tapping)', () => {
    const s = only('multiply', 'en');
    for (let i = 0; i < N; i++) {
      const q = pickQuestion(s)!;
      const m = q.prompt[0]!.text.match(/^(\d+) times (\d+)$/)!;
      const a = +m[1]!;
      const b = +m[2]!;
      expect(a).toBeGreaterThanOrEqual(11);
      expect(a).toBeLessThanOrEqual(19);
      expect(b).toBeGreaterThanOrEqual(2);
      expect(b).toBeLessThanOrEqual(9);
      expect(q.answerText).toBe(String(a * b));
    }
  });

  it('hard option gives 2-digit × 2-digit without round tens', () => {
    const s = { ...only('multiply', 'en'), multiplyHard: true };
    for (let i = 0; i < N; i++) {
      const q = pickQuestion(s)!;
      const m = q.prompt[0]!.text.match(/^(\d+) times (\d+)$/)!;
      for (const v of [+m[1]!, +m[2]!]) {
        expect(v).toBeGreaterThanOrEqual(11);
        expect(v).toBeLessThanOrEqual(99);
        expect(v % 10).not.toBe(0);
      }
      expect(q.answerText).toBe(String(+m[1]! * +m[2]!));
    }
  });
});

describe('time', () => {
  it('wraps mod 24h correctly', () => {
    expect(timeQuestion(23, 30, 1, 45, true, 'en').answerText).toBe('01:15');
    expect(timeQuestion(0, 15, 2, 30, false, 'en').answerText).toBe('21:45');
    expect(timeQuestion(9, 0, 0, 5, true, 'th').answerText).toBe('09:05');
  });

  it('speaks clock time the way it is read on the radio', () => {
    expect(clockPhrase(13, 5, 'en')).toBe('thirteen zero five');
    expect(clockPhrase(8, 30, 'en')).toBe('zero eight thirty');
    expect(clockPhrase(14, 0, 'en')).toBe('fourteen hundred');
    expect(clockPhrase(21, 45, 'en')).toBe('twenty-one forty-five');
    expect(clockPhrase(13, 5, 'th')).toBe('13 นาฬิกา 5 นาที');
    expect(clockPhrase(14, 0, 'th')).toBe('14 นาฬิกา');
  });

  it('never says "hours … minutes" for a clock time or "0 นาที"', () => {
    for (const lang of ['en', 'th'] as const) {
      const s = only('time', lang);
      for (let i = 0; i < N; i++) {
        const q = pickQuestion(s)!;
        expect(q.answerText).toMatch(/^([01]\d|2[0-3]):[0-5][05]$/);
        const [h, m] = q.answerText.split(':').map(Number);
        expect(q.answer[0]!.text).toBe(clockPhrase(h!, m!, lang));
        expect(q.answer[0]!.text).not.toMatch(/\bhours\b|\b0 นาที/);
        expect(q.prompt[0]!.text).not.toMatch(/ 0 นาที/);
      }
    }
  });
});

describe('wordrecall', () => {
  it('gives 4–5 distinct words and the correct forward/backward order', () => {
    const s = only('wordrecall', 'en');
    for (let i = 0; i < N; i++) {
      const q = pickQuestion(s)!;
      const words = q.prompt[0]!.text.split(', ');
      expect(words.length === 4 || words.length === 5).toBe(true);
      expect(new Set(words).size).toBe(words.length);
      const answer = q.answer[0]!.text.split(', ');
      const backward = /backward/.test(q.prompt[1]!.text);
      expect(answer).toEqual(backward ? [...words].reverse() : words);
    }
  });
});

describe('spellback', () => {
  it('answer is the exact reversed spelling of the word', () => {
    const s = only('spellback', 'en');
    for (let i = 0; i < N; i++) {
      const q = pickQuestion(s)!;
      const word = q.prompt[0]!.text;
      const reversed = word.toUpperCase().split('').reverse();
      expect(q.answer[0]!.text).toBe(reversed.join(', '));
      expect(q.answerText).toBe(reversed.join(' '));
    }
  });
});

describe('numreadback', () => {
  it('gives the correct digit count and all digits are 0–9', () => {
    for (const digits of [3, 5, 8]) {
      const s = only('numreadback', 'en', digits, 'random');
      for (let i = 0; i < N; i++) {
        const q = pickQuestion(s)!;
        const nums = q.prompt[0]!.text.split(' ').map(Number);
        expect(nums.length).toBe(digits);
        for (const n of nums) {
          expect(n).toBeGreaterThanOrEqual(0);
          expect(n).toBeLessThanOrEqual(9);
        }
      }
    }
  });

  it('forward direction: answer equals the prompt digits in order', () => {
    const s = only('numreadback', 'en', 4, 'forward');
    for (let i = 0; i < N; i++) {
      const q = pickQuestion(s)!;
      expect(q.answer[0]!.text).toBe(q.prompt[0]!.text);
      expect(q.answerText).toBe(q.prompt[0]!.text);
    }
  });

  it('backward direction: answer is the exact reverse of the prompt digits', () => {
    const s = only('numreadback', 'en', 4, 'backward');
    for (let i = 0; i < N; i++) {
      const q = pickQuestion(s)!;
      const nums = q.prompt[0]!.text.split(' ');
      const expected = [...nums].reverse().join(' ');
      expect(q.answer[0]!.text).toBe(expected);
      expect(q.answerText).toBe(expected);
    }
  });
});
