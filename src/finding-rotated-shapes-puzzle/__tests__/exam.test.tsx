import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import { FindingRotatedShapesPuzzle as Subject } from '..';
import { generateSession } from '../generate';
import { LEVELS } from '../difficulty';

const TEST_ID = 'finding-rotated-shapes';
const SETTINGS_KEY = 'findingRotatedShapes:settings';
const SEED_KEY = 'findingRotatedShapes:lastSeed';
const SEED = 2468;

const section = (c: HTMLElement, q: number) => c.querySelector(`#q-${q}`) as HTMLElement;
const card = (c: HTMLElement, q: number, i: number) => within(section(c, q)).getByRole('button', { name: `Candidate ${i + 1}` });
const tap = (c: HTMLElement, q: number, i: number) => fireEvent.click(card(c, q, i));
const pressed = (c: HTMLElement, q: number, i: number) => card(c, q, i).getAttribute('aria-pressed') === 'true';
const flat = (el: HTMLElement) => (el.textContent ?? '').replace(/\s+/g, '');

function setup(settings: object) {
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  window.localStorage.setItem(SEED_KEY, JSON.stringify(SEED));
  const view = render(<Subject />);
  // Replay the stored seed so the test knows the answer key.
  fireEvent.click(within(view.container).getByText('Replay'));
  return view;
}

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Finding Rotated Shapes — exam mode', () => {
  it('marks toggle, no feedback until submit, net = hits − false alarms, one report', () => {
    const { container } = setup({ count: 2, difficulty: 'easy', mode: 'exam' });
    const [p0, p1] = generateSession({ count: 2, difficulty: 'easy' }, SEED);
    expect(within(container).getByRole('timer')).toBeInTheDocument();

    // Row 1: every match, plus a non-match marked then unmarked → exactly right.
    p0!.candidates.forEach((c, i) => c.isMatch && tap(container, 0, i));
    const other0 = p0!.candidates.findIndex((c) => !c.isMatch);
    tap(container, 0, other0);
    expect(pressed(container, 0, other0)).toBe(true);
    tap(container, 0, other0);
    expect(pressed(container, 0, other0)).toBe(false);
    // Row 2: one non-match only → 1 false alarm, every match missed.
    tap(container, 1, p1!.candidates.findIndex((c) => !c.isMatch));
    expect(container.querySelector('[data-outcome]')).toBeNull();
    expect(container.textContent).not.toMatch(/ผลจำลองสอบ|ตกหล่น/);

    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(confirm).not.toHaveBeenCalled(); // every row touched

    const m0 = p0!.candidates.filter((c) => c.isMatch).length;
    const m1 = p1!.candidates.filter((c) => c.isMatch).length;
    const result = flat(within(container).getByText('ผลจำลองสอบ').parentElement!);
    expect(result).toContain(`${m0}กาถูก(เจอ)1กาผิด${m1}ตกหล่น${m0 - 1}/${m0 + m1}คะแนนสุทธิ`);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });

    // The review shows every row with outcomes; unmarked non-matches are correct rejections.
    fireEvent.click(within(container).getByText('← ดูเฉลย'));
    expect(section(container, 0).querySelectorAll('[data-outcome="false-alarm"]')).toHaveLength(0);
    expect(section(container, 0).querySelectorAll('[data-outcome="correct-rejection"]').length).toBe(p0!.candidates.length - m0);
    expect(section(container, 1).querySelectorAll('[data-outcome="miss"]')).toHaveLength(m1);
  });

  it('asks before submitting untouched rows; auto-submits at 0 without asking', () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] });
    const { container } = setup({ count: 3, difficulty: 'easy', mode: 'exam' });
    const [p0] = generateSession({ count: 3, difficulty: 'easy' }, SEED);
    tap(container, 0, p0!.candidates.findIndex((c) => c.isMatch));
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(container.textContent).not.toMatch(/ผลจำลองสอบ/);
    confirm.mockClear();
    act(() => {
      vi.advanceTimersByTime((3 * LEVELS.easy.examSecPerRow + 1) * 1000);
    });
    expect(confirm).not.toHaveBeenCalled();
    expect(flat(within(container).getByText('ผลจำลองสอบ').parentElement!)).toContain('1กาถูก(เจอ)0กาผิด');
    expect(readTestScore(TEST_ID).total).toBe(3);
  });
});

describe('Finding Rotated Shapes — practice mode', () => {
  it('a row is checked on demand, then locked, reviewed and reported once', () => {
    const { container } = setup({ count: 2, difficulty: 'easy', mode: 'practice' });
    const [p0] = generateSession({ count: 2, difficulty: 'easy' }, SEED);
    expect(within(container).queryByRole('timer')).toBeNull();
    p0!.candidates.forEach((c, i) => c.isMatch && tap(container, 0, i));
    fireEvent.click(within(section(container, 0)).getByText('ตรวจแถวนี้'));
    expect(section(container, 0).textContent).toMatch(/ถูกครบทั้งแถว/);
    expect(section(container, 0).textContent).toMatch(/ภาพกลับด้าน/); // every row has a mirror image
    expect(section(container, 1).querySelector('[data-outcome]')).toBeNull();
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 1 });
    // Locked: tapping now only picks the candidate to review.
    const other = p0!.candidates.findIndex((c) => !c.isMatch);
    tap(container, 0, other);
    expect(pressed(container, 0, other)).toBe(false);
    expect(card(container, 0, other).getAttribute('aria-current')).toBe('true');
  });

  it('settings from older versions or garbage load without crashing', () => {
    const { container } = setup({ count: 30, difficulty: 'expert' });
    expect(within(container).queryByRole('timer')).toBeNull();
    expect(container.querySelectorAll('section[id^="q-"]')).toHaveLength(30);
    expect(section(container, 0).querySelectorAll('button[aria-label^="Candidate"]')).toHaveLength(LEVELS.expert.candidates);
  });

  it('unknown fields and bad values fall back to defaults', () => {
    const { container } = setup({ count: 'abc', difficulty: 'mixed', mode: 7, layout: 'sheet' });
    expect(container.querySelectorAll('section[id^="q-"]')).toHaveLength(10);
    expect(section(container, 0).querySelectorAll('button[aria-label^="Candidate"]')).toHaveLength(LEVELS.medium.candidates);
  });
});
