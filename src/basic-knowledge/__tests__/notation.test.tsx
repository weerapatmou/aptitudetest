import { beforeAll, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { BasicKnowledge } from '..';
import { COURSES } from '../content';
import { FIGURES } from '../figures';
import { Inline, Rich } from '../Rich';
import type { Choice, ExamQuestion } from '../types';

// Every formula is typeset: no reader should ever see the plain-text
// notation (v_av, x^2) that the content is written in.
const RAW = /[A-Za-z0-9)\u0391-\u03C9]_[A-Za-z0-9{\u0391-\u03C9\u0E00-\u0E7F]|[A-Za-z0-9)]\^[({A-Za-z0-9−+-]/g;

const noop = () => {};
const found: string[] = [];
function scan(where: string, text: string | null) {
  for (const m of (text ?? '').matchAll(RAW)) found.push(`${where}: …${(text ?? '').slice(Math.max(0, m.index - 30), m.index + 30)}…`);
}
const report = () => {
  const list = found.splice(0);
  return list.length ? `${list.length} raw:\n${list.slice(0, 60).join('\n')}` : '';
};
const choiceText = (c: Choice, lang: 'th' | 'en') => (typeof c === 'string' ? c : c[lang]);

function scanQuestions(where: string, qs: ExamQuestion[]) {
  for (const lang of ['th', 'en'] as const)
    for (const q of qs) {
      const { container } = render(
        <div>
          <Rich text={q.q[lang]} />
          {q.choices.map((c, i) => (
            <Inline key={i} text={choiceText(c, lang)} />
          ))}
          <Rich text={q.explain[lang]} />
          {q.note && <Inline text={q.note[lang]} />}
        </div>,
      );
      scan(`${where} ${q.id} (${lang})`, container.textContent);
      cleanup();
    }
}

beforeAll(async () => {
  for (const c of Object.values(COURSES)) for (const s of c.subjects) await s.loadAll();
});

describe('no plain-text notation reaches the screen', () => {
  it('lessons (both languages)', { timeout: 120000 }, () => {
    for (const lang of ['th', 'en']) {
      window.localStorage.setItem('bk:lang', lang);
      for (const c of Object.values(COURSES))
        for (const s of c.subjects)
          for (const l of s.lessons) {
            const { container } = render(<BasicKnowledge sub={`${c.id}/${s.id}/${l.id}`} onSub={noop} onNav={noop} />);
            scan(`${c.id}/${s.id}/${l.id} (${lang})`, container.querySelector('main')?.textContent ?? '');
            cleanup();
          }
    }
    expect(report()).toBe('');
  });

  it('chapter quizzes and exams', { timeout: 120000 }, async () => {
    for (const c of Object.values(COURSES)) {
      for (const s of c.subjects) for (const l of await s.loadAll()) scanQuestions(`${c.id}/${s.id}/${l.id} quiz`, l.quiz ?? []);
      for (const e of c.exams) for (const sec of e.sections) scanQuestions(`${c.id}/exam/${e.id}`, sec.questions);
    }
    expect(report()).toBe('');
  });

  it('figures (default state, both languages)', () => {
    for (const [id, Fig] of Object.entries(FIGURES))
      for (const lang of ['th', 'en'] as const) {
        const { container } = render(<Fig lang={lang} />);
        scan(`figure ${id} (${lang})`, container.textContent);
        cleanup();
      }
    expect(report()).toBe('');
  });
});
