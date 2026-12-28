import { beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { BasicKnowledge } from '..';
import { COURSES } from '../content';
import { FIGURES } from '../figures';

const noop = () => {};

beforeEach(() => window.localStorage.clear());

describe('basic knowledge pages render', () => {
  it('course homes render for both courses', () => {
    for (const id of ['tang', 'tutor']) {
      render(<BasicKnowledge sub={id} onSub={noop} onNav={noop} />);
      expect(screen.getAllByText(/Basic Knowledge/).length).toBeGreaterThan(0);
      cleanup();
    }
  });

  it('every lesson renders in Thai and in English', () => {
    for (const lang of ['th', 'en']) {
      window.localStorage.setItem('bk:lang', lang);
      for (const c of Object.values(COURSES))
        for (const s of c.subjects)
          for (const l of s.lessons) {
            render(<BasicKnowledge sub={`${c.id}/${s.id}/${l.id}`} onSub={noop} onNav={noop} />);
            expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(l.title[lang as 'th' | 'en']);
            cleanup();
          }
    }
  });

  it('every figure renders with default params in both languages', () => {
    for (const [id, Fig] of Object.entries(FIGURES))
      for (const lang of ['th', 'en'] as const) {
        const { container } = render(<Fig lang={lang} />);
        expect(container.querySelector('svg'), id).not.toBeNull();
        cleanup();
      }
  });

  it('an exam starts, takes an answer and shows a review', () => {
    for (const c of Object.values(COURSES))
      for (const e of c.exams) {
        if (e.sections.every((s) => s.questions.length === 0)) continue;
        render(<BasicKnowledge sub={`${c.id}/exam/${e.id}`} onSub={noop} onNav={noop} />);
        fireEvent.click(screen.getByRole('button', { name: /^(เริ่มทำ|Start)/ }));
        fireEvent.click(screen.getAllByRole('button', { pressed: false }).find((b) => /^A/.test(b.textContent ?? ''))!);
        window.confirm = () => true;
        fireEvent.click(screen.getAllByRole('button', { name: /ส่งคำตอบ|Submit/ }).at(-1)!);
        expect(screen.getAllByText(/\/ \d+/).length).toBeGreaterThan(0);
        cleanup();
      }
  });
});
