import { describe, expect, it } from 'vitest';
import { RECALL_WORDS, SPELL_EXCLUDED, SPELL_WORDS } from '../questions/wordlists';
import { pickQuestion } from '../questions/generate';
import { levenshtein } from '../../read-back-drill/grade';
import type { Settings } from '../types';

describe('word lists', () => {
  it('recall words: no two within one edit (Rocket/Locket etc. removed)', () => {
    const w = RECALL_WORDS.map((x) => x.toLowerCase());
    for (let i = 0; i < w.length; i++)
      for (let j = i + 1; j < w.length; j++) expect(levenshtein(w[i]!, w[j]!), `${w[i]} ~ ${w[j]}`).toBeGreaterThan(1);
  });

  it('spell-backward words exclude homophones / irregular spellings', () => {
    for (const bad of [...SPELL_EXCLUDED, 'Bear', 'Pear', 'Rose', 'Sun', 'Rain', 'Road', 'Note', 'Wind', 'Iron'])
      expect(SPELL_WORDS).not.toContain(bad);
    expect(SPELL_WORDS.length).toBeGreaterThanOrEqual(60);
    for (const w of SPELL_WORDS) expect(w).toMatch(/^[A-Z][a-z]{2,5}$/);
  });
});

describe('number read-back question', () => {
  const base = (lang: 'th' | 'en'): Settings => ({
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
    mathLang: lang,
    speechRate: 1,
    questionGapSec: 2,
    questions: {
      addsub: { enabled: false, answerSec: 6 },
      multiply: { enabled: false, answerSec: 6 },
      time: { enabled: false, answerSec: 6 },
      wordrecall: { enabled: false, answerSec: 6 },
      spellback: { enabled: false, answerSec: 6 },
      numreadback: { enabled: true, answerSec: 6 },
    },
    recallWords: [],
    spellWords: [],
    numReadbackDigits: 6,
    numReadbackDirection: 'forward',
  });

  it('never repeats a digit back-to-back (shared generator)', () => {
    for (let i = 0; i < 500; i++) {
      const d = pickQuestion(base('en'))!.answerText.split(' ');
      expect(d).toHaveLength(6);
      d.forEach((x, k) => k && expect(x).not.toBe(d[k - 1]));
    }
  });

  it('speaks digits in Thai when the language is Thai', () => {
    const q = pickQuestion(base('th'))!;
    expect(q.prompt[0]!.lang).toBe('th');
    expect(q.prompt[0]!.text).not.toMatch(/\d/);
    expect(q.answerText).toMatch(/^(\d )+\d$/);
  });
});
