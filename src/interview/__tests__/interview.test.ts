import { describe, expect, it } from 'vitest';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { isMode, PAGE_IDS } from '@/demo/home/catalog';
import { SCORE_KEYS } from '@/shared/progress/keys';
import { COMPETENCIES, COMPETENCY_BY_ID } from '../data/competencies';
import { FRAMEWORKS } from '../data/frameworks';
import { FORM_FIELDS } from '../data/pro2Form';
import { QUESTIONS, QUESTION_BY_ID } from '../data/questions';
import { RESEARCH_SOURCES } from '../data/sources';
import { SCENES } from '../data/pictures';
import { buildFormSession, buildMockSession, buildQuestionSession, countFillers } from '../session';
import { addSession, emptyForm, exportBundle, importBundle, MAX_SESSIONS, parseAnswers, parseForm, parseRatings, toMarkdown } from '../store';
import {
  applyTurns,
  DRILL_KINDS,
  gradeCell,
  gradeDrill,
  makeDrillItem,
  makeDrillSession,
  replacementFor,
  type DrillItem,
} from '../drill/generate';

describe('question data', () => {
  it('has unique ids', () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
  });

  it('every question has text, a stage, competencies and a known framework', () => {
    for (const q of QUESTIONS) {
      expect(q.q.th || q.q.en, q.id).toBeTruthy();
      expect(['captain', 'pro2', 'pro3']).toContain(q.stage);
      expect(q.measures.length, q.id).toBeGreaterThan(0);
      for (const m of q.measures) expect(COMPETENCY_BY_ID[m], `${q.id} ${m}`).toBeDefined();
      expect(FRAMEWORKS[q.framework], `${q.id} ${q.framework}`).toBeDefined();
      for (const f of q.followUps) expect(f.th || f.en, q.id).toBeTruthy();
    }
  });

  it('covers all three stages with a sizeable bank', () => {
    expect(QUESTIONS.filter((q) => q.stage === 'captain').length).toBeGreaterThan(60);
    expect(QUESTIONS.filter((q) => q.stage === 'pro3').length).toBeGreaterThan(40);
    expect(QUESTIONS.some((q) => q.stage === 'pro2')).toBe(true);
  });

  it('competency sources point at research sources', () => {
    for (const c of COMPETENCIES) for (const s of c.sources) expect(RESEARCH_SOURCES, `${c.id} ${s}`).toHaveProperty(s);
  });

  it('the form session closers exist in the bank', () => {
    for (const id of ['p-intro', 'p-anything-else', 'p-questions']) expect(QUESTION_BY_ID[id], id).toBeDefined();
  });

  it('every picture scene has a model description', () => {
    expect(SCENES.length).toBeGreaterThanOrEqual(8);
    for (const s of SCENES) expect(s.model.length).toBeGreaterThan(40);
  });
});

describe('store', () => {
  it('round-trips answers, stars and form through export/import', () => {
    const form = emptyForm();
    form.name = 'Ken';
    form.rows[0] = { from: '2016', to: '2020', desc: 'Engineering degree' };
    form.fields.challenge = 'Failed a course and retook it';
    const answers = { 'c-why-pilot': { text: 'Because…', updated: 5 } };
    const back = importBundle(exportBundle(answers, ['c-why-pilot'], form));
    expect(back).not.toBeNull();
    expect(back!.answers).toEqual(answers);
    expect(back!.stars).toEqual(['c-why-pilot']);
    expect(back!.form.rows[0]).toEqual(form.rows[0]);
    expect(back!.form.fields.challenge).toBe(form.fields.challenge);
  });

  it('rejects files that are not interview exports', () => {
    expect(importBundle('not json')).toBeNull();
    expect(importBundle('{"app":"other"}')).toBeNull();
  });

  it('parses junk into safe defaults', () => {
    expect(parseAnswers(null)).toEqual({});
    expect(parseAnswers({ a: 'x', b: 3 })).toEqual({ a: { text: 'x', updated: 0 } });
    const f = parseForm({ rows: [{ from: 1 }], fields: { challenge: 'x', unknown: 'y' } });
    expect(f.rows).toHaveLength(emptyForm().rows.length);
    expect(f.fields).toEqual({ challenge: 'x' });
    expect(parseRatings([{ at: 1, label: 'x', items: [{ text: 'q', ratings: { insight: 4, stress: 9 } }] }])[0]!.items[0]!.ratings).toEqual({ insight: 4 });
  });

  it('keeps only the newest rated sessions', () => {
    let list = [] as ReturnType<typeof parseRatings>;
    for (let i = 0; i < MAX_SESSIONS + 5; i++) list = addSession(list, { at: i, label: '', items: [] });
    expect(list).toHaveLength(MAX_SESSIONS);
    expect(list[0]!.at).toBe(MAX_SESSIONS + 4);
  });

  it('exports answered questions as Markdown', () => {
    const md = toMarkdown(QUESTIONS, { [QUESTIONS[0]!.id]: { text: 'My answer', updated: 0 } });
    expect(md).toContain('My answer');
  });
});

describe('sessions', () => {
  it('asks one probe per filled field and timeline row, plus opener and closers', () => {
    const form = emptyForm();
    form.rows[0]!.desc = 'University';
    form.rows[1]!.desc = 'Work';
    const filled = FORM_FIELDS.slice(0, 3);
    for (const f of filled) form.fields[f.id] = 'Something true';
    const items = buildFormSession(form, makeRng(1), 0);
    expect(items).toHaveLength(1 + 2 + filled.length + 2);
    expect(items.filter((i) => i.quote)).toHaveLength(2 + filled.length);
    expect(items[0]!.qid).toBe('p-intro');
  });

  it('adds follow-ups when the chance is 1', () => {
    const form = emptyForm();
    form.fields[FORM_FIELDS[0]!.id] = 'x';
    const items = buildFormSession(form, makeRng(2), 1);
    expect(items.some((i) => i.followUp)).toBe(true);
  });

  it('builds a mock session of the requested stage and size', () => {
    for (let seed = 1; seed < 20; seed++) {
      const items = buildMockSession(QUESTIONS, { stage: 'pro3', count: 10, followChance: 0, pool: 'all' }, makeRng(seed));
      expect(items).toHaveLength(10);
      expect(items.every((i) => QUESTION_BY_ID[i.qid!]!.stage === 'pro3')).toBe(true);
      expect(new Set(items.map((i) => i.qid)).size).toBe(10);
      expect(items.every((i) => i.text[i.lang] || i.text.th || i.text.en)).toBe(true);
    }
  });

  it('starred pool only uses starred questions', () => {
    const stars = QUESTIONS.filter((q) => q.stage === 'captain').slice(0, 3).map((q) => q.id);
    const items = buildMockSession(QUESTIONS, { stage: 'captain', count: 10, followChance: 0, pool: 'starred' }, makeRng(3), stars);
    expect(items.map((i) => i.qid).sort()).toEqual([...stars].sort());
  });

  it('practises the given questions in order and skips unknown ids', () => {
    const ids = [QUESTIONS[3]!.id, 'nope', QUESTIONS[1]!.id];
    expect(buildQuestionSession(ids, makeRng(1), 0).map((i) => i.qid)).toEqual([QUESTIONS[3]!.id, QUESTIONS[1]!.id]);
  });

  it('counts filler words', () => {
    expect(countFillers('Um, I actually think, like, it was um fine')).toBe(4);
    expect(countFillers('Clear answer.')).toBe(0);
  });
});

describe('captain drill', () => {
  const items = (kind: (typeof DRILL_KINDS)[number], n = 60) => Array.from({ length: n }, (_, s) => makeDrillItem(makeRng(s + 1), kind));
  const accepts = (it: DrillItem, typed: string) => gradeDrill(it, typed);

  it('multiplies correctly', () => {
    for (const it of items('mul2')) {
      const [a, b] = it.key.slice(5).split('x').map(Number) as [number, number];
      expect(it.answer).toBe(String(a * b));
      expect(accepts(it, String(a * b))).toBe(true);
      expect(accepts(it, String(a * b + 1))).toBe(false);
    }
  });

  it('subtracts time across the hour (and accepts a 12-hour reading)', () => {
    for (const it of items('timeBack')) {
      const [start, dur] = it.key.slice(9).split('-').map(Number) as [number, number];
      const m = (((start - dur) % 1440) + 1440) % 1440;
      const h = Math.floor(m / 60);
      const mm = String(m % 60).padStart(2, '0');
      expect(it.answer).toBe(`${h}:${mm}`);
      expect(accepts(it, `${h}:${mm}`)).toBe(true);
      expect(accepts(it, `${h % 12 || 12}.${mm}`)).toBe(true);
    }
  });

  it('chains time operations', () => {
    for (const it of items('timeChain')) {
      const [, start, ops] = it.key.split(':') as [string, string, string];
      const t = ops.split(',').map(Number).reduce((a, b) => a + b, Number(start));
      const m = ((t % 1440) + 1440) % 1440;
      expect(it.answer).toBe(`${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`);
    }
  });

  it('spells words backward', () => {
    const it = items('spellBack', 200).find((i) => i.keepVisible === 'PASSENGER')!;
    expect(it).toBeDefined();
    expect(accepts(it, 'REGNESSAP')).toBe(true);
    expect(accepts(it, 'r e g n e s s a p')).toBe(true);
    expect(accepts(it, 'PASSENGER')).toBe(false);
  });

  it('reverses 7–9 digit strings', () => {
    for (const it of items('digitsBack')) {
      const ds = it.key.split(':')[1]!;
      expect(ds.length).toBeGreaterThanOrEqual(7);
      expect(ds.length).toBeLessThanOrEqual(9);
      expect(accepts(it, ds.split('').reverse().join(' '))).toBe(true);
    }
  });

  it('turns correctly', () => {
    expect(applyTurns(0, ['R', 'R'])).toBe(2);
    expect(applyTurns(0, ['R', 'R', 'L', 'L', 'L'])).toBe(3);
    expect(applyTurns(0, ['U'])).toBe(2);
    expect(applyTurns(3, ['R'])).toBe(0);
    for (const it of items('heading')) expect(it.accept.length).toBeGreaterThan(0);
  });

  it('accepts the word list in Thai or English', () => {
    for (const it of items('wordList', 20)) {
      const [th, en] = it.answer.split(' · ') as [string, string];
      expect(accepts(it, th)).toBe(true);
      expect(accepts(it, en)).toBe(true);
    }
  });

  it('serial subtraction gives four numbers', () => {
    for (const it of items('serialSub')) expect(it.answer.split(' ')).toHaveLength(4);
  });

  it('memory grid queries are inside the grid and grade per cell', () => {
    for (const it of items('memoryGrid')) {
      const g = it.grid!;
      expect(g.cells).toHaveLength(g.size * g.size);
      expect(new Set(g.queries).size).toBe(4);
      for (const q of g.queries) {
        expect(gradeCell(g, q, g.cells[q]!.toLowerCase())).toBe(true);
      }
    }
  });

  it('sessions have no repeated items and replacements differ', () => {
    for (let seed = 1; seed < 20; seed++) {
      const s = makeDrillSession(seed, 15, { kinds: DRILL_KINDS.filter((k) => k !== 'nameBack') });
      expect(s).toHaveLength(15);
      expect(new Set(s.map((i) => i.key)).size).toBe(15);
      const r = replacementFor(s[0]!, seed + 100);
      expect(r.kind).toBe(s[0]!.kind);
      expect(r.key).not.toBe(s[0]!.key);
    }
  });

  it('uses the given name for nameBack', () => {
    const it = makeDrillItem(makeRng(1), 'nameBack', { name: 'Somchai' });
    expect(accepts(it, 'IAHCMOS')).toBe(true);
  });
});

describe('routing', () => {
  it('accepts the interview pages and the drill', () => {
    for (const m of ['interview', 'interview-guide', 'interview-mock', 'interview-form', 'captain-drill']) expect(isMode(m)).toBe(true);
    expect(PAGE_IDS).toContain('interview');
    expect(SCORE_KEYS['captain-drill']).toBeTruthy();
  });
});
