import { describe, expect, it } from 'vitest';
import type { QCategory, QuestionConfig, Settings } from '../types';
import { ALL_CATEGORIES, DEFAULT_SIAP_QUESTIONS, SIAP_CATEGORIES, pickQuestion, siapQuestion } from './generate';
import { WEEKDAYS_EN } from '../../shared/verbal/data';

function settings(extra: Record<string, QuestionConfig>): Settings {
  const off = Object.fromEntries(ALL_CATEGORIES.map((c) => [c, { enabled: false, answerSec: 6 }])) as Record<
    QCategory,
    QuestionConfig
  >;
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
    mathLang: 'en',
    speechRate: 1,
    questionGapSec: 2,
    questions: { ...off, ...extra } as Settings['questions'],
    recallWords: [],
    spellWords: [],
    numReadbackDigits: 4,
    numReadbackDirection: 'random',
  };
}

describe('SIAP-style examiner questions (shared verbal bank)', () => {
  it('are off by default, so existing settings ask exactly what they did', () => {
    for (const c of SIAP_CATEGORIES) expect(DEFAULT_SIAP_QUESTIONS[c].enabled).toBe(false);
    expect(pickQuestion(settings({}))).toBeNull();
  });

  it('teen × teen: 11–19 × 11–19 with the right product', () => {
    const s = settings({ teentimes: { enabled: true, answerSec: 9 } });
    for (let i = 0; i < 200; i++) {
      const q = pickQuestion(s)!;
      expect(q.category as string).toBe('teentimes');
      expect(q.answerSec).toBe(9);
      const [a, b] = q.prompt[0]!.text.match(/\d+/g)!.map(Number) as [number, number];
      for (const v of [a, b]) {
        expect(v).toBeGreaterThanOrEqual(11);
        expect(v).toBeLessThanOrEqual(19);
      }
      expect(q.answerText).toBe(String(a * b));
    }
  });

  it('day arithmetic is relative to the given weekday', () => {
    for (let seed = 0; seed < 100; seed++) {
      const q = siapQuestion('dayarith', 'en', seed, 1 /* Monday */);
      const n = Number(q.prompt[0]!.text.match(/\d+/)![0]);
      const past = /ago/.test(q.prompt[0]!.text);
      expect(q.answerText).toBe(WEEKDAYS_EN[(((1 + (past ? -n : n)) % 7) + 7) % 7]);
    }
  });

  it('capitals speak in the chosen language and mix with the classic kinds', () => {
    const s = settings({ capital: { enabled: true, answerSec: 6 }, addsub: { enabled: true, answerSec: 6 } });
    s.mathLang = 'th';
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const q = pickQuestion(s)!;
      seen.add(q.category);
      if ((q.category as string) === 'capital') {
        expect(q.prompt[0]!.lang).toBe('th');
        expect(q.prompt[0]!.text).toMatch(/^เมืองหลวงของ/);
      }
    }
    expect(seen).toEqual(new Set(['capital', 'addsub']));
  });
});
