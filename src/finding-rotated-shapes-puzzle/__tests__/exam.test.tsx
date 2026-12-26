import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import { FindingRotatedShapesPuzzle as Subject } from '..';
import { generateSession } from '../generate';
import { EXAM_SEC_PER_ITEM } from '../exam';

const NAME = 'Finding Rotated Shapes';
const TEST_ID = 'finding-rotated-shapes';
const SETTINGS_KEY = 'findingRotatedShapes:settings';
const SEED_KEY = 'findingRotatedShapes:lastSeed';
const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
const K = 5;
const FORMULA = '0.75'; // 1 − 1/4
const EXAM_SETTINGS = { count: 3, difficulty: 'easy', mode: 'exam' } as const;
const OLD_SETTINGS = { count: 3, difficulty: 'easy' } as const;
const LIMIT_SEC = 3 * EXAM_SEC_PER_ITEM.easy;
const NO_FEEDBACK = /Incorrect|Not answered|Compare with the question/;
const REVIEW = /Not answered[\s\S]*Incorrect|Incorrect[\s\S]*Not answered/;

const answerKey = () => generateSession({ count: 3, difficulty: 'easy' }, SEED).map((p) => p.correctIndex);
const section = (c: HTMLElement, q: number) => c.querySelector(`#q-${q}`) as HTMLElement;
const pick = (c: HTMLElement, q: number, o: number) =>
  fireEvent.click(within(section(c, q)).getByRole('button', { name: `Choice ${LETTERS[o]}` }));
const pressed = (c: HTMLElement, q: number) =>
  LETTERS.map((_, i) => i).filter(
    (i) => within(section(c, q)).getByRole('button', { name: `Choice ${LETTERS[i]}` }).getAttribute('aria-pressed') === 'true',
  );

const SEED = 2468;

function setup(settings: object) {
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  window.localStorage.setItem(SEED_KEY, JSON.stringify(SEED));
  const view = render(<Subject />);
  // Replay the stored seed so the test knows the answer key.
  fireEvent.click(within(view.container).getByText('Replay'));
  return view;
}

/** The ExamResult block: "<n>ถูก<n>ผิด<n>เว้นว่าง<score>…". */
const examText = (c: HTMLElement) => (within(c).getByText('ผลจำลองสอบ').parentElement!.textContent ?? '').replace(/\s+/g, '');

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe(`${NAME} — exam mode`, () => {
  it('no feedback until submit; change, clear and blank; right − wrong/(k−1) on submit; one report', () => {
    const { container } = setup(EXAM_SETTINGS);
    const key = answerKey();
    expect(within(container).getByRole('timer')).toBeInTheDocument();

    // q1: change of mind, wrong → right. q2: wrong. q3: picked, then cleared → blank.
    pick(container, 0, (key[0]! + 1) % K);
    pick(container, 0, key[0]!);
    pick(container, 1, (key[1]! + 2) % K);
    pick(container, 2, key[2]!);
    pick(container, 2, key[2]!);
    expect(pressed(container, 0)).toEqual([key[0]]);
    expect(pressed(container, 2)).toEqual([]);
    expect(container.textContent).not.toMatch(NO_FEEDBACK);
    expect(container.textContent).not.toMatch(/ผลจำลองสอบ/);

    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(confirm).toHaveBeenCalledTimes(1); // one blank → asked once

    const t = examText(container);
    expect(t).toContain('1ถูก1ผิด1เว้นว่าง');
    expect(t).toContain(`${FORMULA}คะแนนหลังหัก`);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 3 });
    // The review follows the result.
    expect(container.textContent).toMatch(REVIEW);
  });

  it('auto-submits when the clock reaches 0, without asking', () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] });
    const { container } = setup(EXAM_SETTINGS);
    const key = answerKey();
    pick(container, 0, key[0]!);
    const confirm = vi.spyOn(window, 'confirm');
    act(() => {
      vi.advanceTimersByTime((LIMIT_SEC + 1) * 1000);
    });
    expect(confirm).not.toHaveBeenCalled();
    expect(examText(container)).toContain('1ถูก0ผิด2เว้นว่าง');
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 3 });
  });

  it('settings saved before exam mode load as practice', () => {
    const { container } = setup(OLD_SETTINGS);
    expect(within(container).queryByRole('timer')).toBeNull();
    expect(within(container).queryByText('ส่งคำตอบ')).toBeNull();
  });
});
