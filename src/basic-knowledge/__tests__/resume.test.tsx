import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { BasicKnowledge } from '..';
import { COURSES } from '../content';
import { PROGRESS_KEY, parseProgress, setLast } from '../store';

const noop = () => {};
const physics = COURSES.tang.subjects.find((s) => s.id === 'physics')!;
const first = COURSES.tang.subjects.find((s) => s.lessons.length > 0)!;

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('bk:lang', 'en');
});

describe('course home: one continue button and short lesson lists', () => {
  it('keeps the last lesson opened through a reload, and ignores a bad value', () => {
    const p = setLast(parseProgress(null), 'tang/physics/vectors');
    expect(parseProgress(JSON.parse(JSON.stringify(p))).last).toBe('tang/physics/vectors');
    expect(setLast(p, 'tang/physics/vectors')).toBe(p);
    expect(parseProgress({ done: [], last: 3 }).last).toBeUndefined();
  });

  it('offers lesson 1 to a new reader', () => {
    const onSub = vi.fn();
    render(<BasicKnowledge sub="tang" onSub={onSub} onNav={noop} />);
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Start lesson 1: `) }));
    expect(onSub).toHaveBeenCalledWith(`tang/${first.id}/${first.lessons[0]!.id}`);
  });

  it('resumes the last lesson opened', () => {
    const l = physics.lessons[9]!;
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify({ done: [], checks: {}, exams: {}, last: `tang/physics/${l.id}` }));
    const onSub = vi.fn();
    render(<BasicKnowledge sub="tang" onSub={onSub} onNav={noop} />);
    fireEvent.click(screen.getByRole('button', { name: `Continue: ${l.title.en} →` }));
    expect(onSub).toHaveBeenCalledWith(`tang/physics/${l.id}`);
  });

  it('a long subject shows its first lessons until asked for the rest', () => {
    render(<BasicKnowledge sub="tang" onSub={noop} onNav={noop} />);
    const hidden = physics.lessons[physics.lessons.length - 1]!.title.en;
    expect(screen.queryByText(hidden)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: `Show all ${physics.lessons.length} lessons` }));
    expect(screen.getByText(hidden)).toBeTruthy();
  });
});
