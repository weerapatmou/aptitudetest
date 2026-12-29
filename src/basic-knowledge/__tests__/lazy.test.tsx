import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BasicKnowledge } from '..';
import { COURSES } from '../content';
import { FIGURES } from '../figures';

const noop = () => {};
/** Loading a chapter group compiles a big file under the test runner: give it time. */
const slow = { timeout: 20000 };

// Nothing on-demand has loaded in this file yet: a physics lesson shows a
// loading line first, then the lesson with its chapter figures.
describe('on-demand lessons', () => {
  it('a physics chapter loads, then renders with its figures', { timeout: 30000 }, async () => {
    window.localStorage.setItem('bk:lang', 'en');
    const physics = COURSES.tang.subjects.find((s) => s.id === 'physics')!;
    const first = physics.lessons[0]!;
    expect(Object.keys(FIGURES).some((id) => id.startsWith('pm1-'))).toBe(false);
    render(<BasicKnowledge sub={`tang/physics/${first.id}`} onSub={noop} onNav={noop} />);
    expect(screen.getByRole('status').textContent).toMatch(/Loading/);
    expect((await screen.findByRole('heading', { level: 1 }, slow)).textContent).toBe(first.title.en);
    expect(Object.keys(FIGURES).some((id) => id.startsWith('pm1-'))).toBe(true);
  });

  it('a chapter quiz loads its lesson first', { timeout: 30000 }, async () => {
    window.localStorage.setItem('bk:lang', 'en');
    const math = COURSES.tang.subjects.find((s) => s.id === 'math')!;
    const l = math.lessons.find((x) => x.quizCount > 0)!;
    render(<BasicKnowledge sub={`tang/math/${l.id}/quiz`} onSub={noop} onNav={noop} />);
    expect(screen.getByRole('status').textContent).toMatch(/Loading/);
    expect(await screen.findByText(new RegExp(`Chapter quiz: ${l.title.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`), {}, slow)).toBeTruthy();
  });
});
