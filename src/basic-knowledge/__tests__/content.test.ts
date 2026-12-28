import { describe, expect, it } from 'vitest';
import { isMode } from '@/demo/home/catalog';
import { parseHash } from '@/demo/route';
import { COURSES } from '../content';
import { DUPLICATE_FIGURE_IDS, FIGURES } from '../figures';
import { resolveBk } from '../route';
import type { Bi, Block, Calc, Choice, ExamQuestion } from '../types';

const courses = Object.values(COURSES);

const lessons = courses.flatMap((c) =>
  c.subjects.flatMap((s) => s.lessons.map((l) => ({ where: `${c.id}/${s.id}/${l.id}`, lesson: l }))),
);
const questions = courses.flatMap((c) =>
  c.exams.flatMap((e) => e.sections.flatMap((sec) => sec.questions.map((q) => ({ where: `${c.id}/exam/${e.id}#${q.id}`, q })))),
);

const biOk = (b: Bi | undefined) => !!b && b.th.trim().length > 0 && b.en.trim().length > 0;
const choiceOk = (c: Choice) => (typeof c === 'string' ? c.trim().length > 0 : biOk(c));

/** Every Bi inside a block. */
function bisOf(b: Block): (Bi | undefined)[] {
  switch (b.kind) {
    case 'heading':
      return [b.text];
    case 'text':
      return [b.body];
    case 'list':
      return [...b.items, ...(b.title ? [b.title] : [])];
    case 'terms':
      return b.items.flatMap((t) => (t.note ? [t.note] : []));
    case 'formula':
      return [...(b.label ? [b.label] : []), ...(b.vars ?? []).map((v) => v.meaning)];
    case 'figure':
      return b.caption ? [b.caption] : [];
    case 'example':
      return [b.q, ...b.steps];
    case 'check':
      return [b.q, b.why];
    case 'tip':
      return [b.body];
    case 'table':
      return b.caption ? [b.caption] : [];
    case 'asof':
      return [b.body];
    case 'flashcards':
      return b.cards.flatMap((c) => [c.front, c.back]);
    case 'practice':
    case 'see':
      return [b.label];
  }
}

function calcOk(c: Calc) {
  return Math.abs(c.got() - c.want) <= (c.tol ?? 1e-6);
}

describe('basic knowledge content', () => {
  it('has no duplicate figure ids across figure files', () => {
    expect(DUPLICATE_FIGURE_IDS).toEqual([]);
  });

  it('subject and lesson ids are unique', () => {
    for (const c of courses) {
      expect(new Set(c.subjects.map((s) => s.id)).size).toBe(c.subjects.length);
      for (const s of c.subjects) expect(new Set(s.lessons.map((l) => l.id)).size, `${c.id}/${s.id}`).toBe(s.lessons.length);
      expect(new Set(c.exams.map((e) => e.id)).size).toBe(c.exams.length);
    }
  });

  it('every lesson is bilingual and well formed', () => {
    for (const { where, lesson } of lessons) {
      expect(biOk(lesson.title), `${where} title`).toBe(true);
      expect(biOk(lesson.summary), `${where} summary`).toBe(true);
      expect(lesson.blocks.length, `${where} blocks`).toBeGreaterThan(0);
      lesson.blocks.forEach((b, i) => {
        for (const x of bisOf(b)) expect(biOk(x), `${where} block ${i} (${b.kind}) needs th and en`).toBe(true);
        if (b.kind === 'figure') expect(FIGURES[b.id], `${where} figure "${b.id}" is not registered`).toBeDefined();
        if (b.kind === 'practice') expect(isMode(b.mode), `${where} practice mode ${b.mode}`).toBe(true);
        if (b.kind === 'see') expect(resolveBk(b.to).view, `${where} see → ${b.to}`).toBe(b.to.split('/').length === 3 ? 'lesson' : b.to.includes('/exam/') ? 'exam' : 'subject');
        if (b.kind === 'example' && b.choices) {
          expect(b.answer, `${where} block ${i} answer`).toBeGreaterThanOrEqual(0);
          expect(b.answer!, `${where} block ${i} answer`).toBeLessThan(b.choices.length);
          b.choices.forEach((c) => expect(choiceOk(c), `${where} block ${i} choice`).toBe(true));
        }
        if (b.kind === 'check') {
          expect(b.answer, `${where} block ${i} answer`).toBeGreaterThanOrEqual(0);
          expect(b.answer, `${where} block ${i} answer`).toBeLessThan(b.choices.length);
          b.choices.forEach((c) => expect(choiceOk(c), `${where} block ${i} choice`).toBe(true));
        }
        if (b.kind === 'table') for (const r of b.rows) expect(r.length, `${where} table row width`).toBe(b.head.length);
      });
    }
  });

  it('every exam question is bilingual, answerable and links to a real lesson', () => {
    const check = (where: string, q: ExamQuestion) => {
      expect(biOk(q.q), `${where} q`).toBe(true);
      expect(biOk(q.explain), `${where} explain`).toBe(true);
      expect(q.choices.length, `${where} choices`).toBeGreaterThanOrEqual(2);
      q.choices.forEach((c) => expect(choiceOk(c), `${where} choice`).toBe(true));
      expect(q.answer, `${where} answer`).toBeGreaterThanOrEqual(0);
      expect(q.answer, `${where} answer`).toBeLessThan(q.choices.length);
      if (q.note) expect(biOk(q.note), `${where} note`).toBe(true);
      if (q.lesson) expect(resolveBk(q.lesson).view, `${where} lesson ${q.lesson}`).toBe('lesson');
      if (q.figure) expect(FIGURES[q.figure.id], `${where} figure ${q.figure.id}`).toBeDefined();
    };
    for (const { where, q } of questions) check(where, q);
    for (const c of courses) for (const e of c.exams) expect(new Set(e.sections.flatMap((s) => s.questions.map((q) => q.id))).size).toBe(e.sections.reduce((a, s) => a + s.questions.length, 0));
  });

  it('computed answers match their formulas', () => {
    for (const { where, lesson } of lessons)
      lesson.blocks.forEach((b, i) => {
        if ((b.kind === 'example' || b.kind === 'check') && b.calc) expect(calcOk(b.calc), `${where} block ${i}: got ${b.calc.got()} want ${b.calc.want}`).toBe(true);
      });
    for (const { where, q } of questions) if (q.calc) expect(calcOk(q.calc), `${where}: got ${q.calc.got()} want ${q.calc.want}`).toBe(true);
  });
});

describe('routing', () => {
  it('parses nested Basic Knowledge hashes', () => {
    expect(parseHash('#/bk')).toEqual({ mode: 'bk', sub: '' });
    expect(parseHash('#/bk/tang/physics/incline')).toEqual({ mode: 'bk', sub: 'tang/physics/incline' });
    expect(parseHash('#/rotation')).toEqual({ mode: 'rotation', sub: '' });
    expect(parseHash('#/rotation/extra')).toBeNull();
    expect(parseHash('#/nope')).toBeNull();
    expect(parseHash('')).toBeNull();
  });

  it('resolves Basic Knowledge sub paths and falls back on unknown ones', () => {
    expect(resolveBk('').view).toBe('course');
    expect(resolveBk('tutor').course.id).toBe('tutor');
    expect(resolveBk('tang/physics').view).toBe('subject');
    expect(resolveBk('tang/physics/incline').view).toBe('lesson');
    expect(resolveBk('tang/physics/nope').view).toBe('subject');
    expect(resolveBk('tang/nope/x').view).toBe('course');
    expect(resolveBk('tang/exam/sptg2025').view).toBe('exam');
    expect(resolveBk('tang/exam/nope').view).toBe('course');
    expect(resolveBk('zzz').course.id).toBe('tang');
  });
});
