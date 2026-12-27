import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import { HiddenFiguresPuzzle as Subject, sanitizeSettings } from '..';
import { generateSession } from '../generate';
import { examSecPerItem } from '../exam';
import { sheetHtml } from '../exportPdf';

const TEST_ID = 'hidden-figures';
const SETTINGS_KEY = 'hiddenFigures:settings';
const SEED_KEY = 'hiddenFigures:lastSeed';
const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
const K = 5;
const SEED = 2468;
const EXAM = { questionCount: 3, difficulty: 'easy', mode: 'exam' } as const;
const PRACTICE = { questionCount: 3, difficulty: 'easy', mode: 'practice' } as const;
const LIMIT_SEC = 3 * examSecPerItem('easy');
const REVIEW = /ครบทั้ง \d+ ด้าน/;

const answerKey = () => generateSession(SEED, 3, 'easy').items.map((q) => q.answerIndex);
const card = (c: HTMLElement, q: number) => c.querySelector(`#q-${q}`) as HTMLElement;
const button = (c: HTMLElement, q: number, o: number) => within(card(c, q)).getByRole('button', { name: `Choice ${LETTERS[o]}` });
const pick = (c: HTMLElement, q: number, o: number) => fireEvent.click(button(c, q, o));
const pressed = (c: HTMLElement, q: number) =>
  LETTERS.map((_, i) => i).filter((i) => button(c, q, i).getAttribute('aria-pressed') === 'true');

function setup(settings: object) {
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  window.localStorage.setItem(SEED_KEY, JSON.stringify(SEED));
  const view = render(<Subject />);
  // Replay the stored seed so the test knows the answer key.
  fireEvent.click(within(view.container).getByText('Replay'));
  return view;
}

const examText = (c: HTMLElement) => (within(c).getByText('ผลจำลองสอบ').parentElement!.textContent ?? '').replace(/\s+/g, '');

beforeEach(() => window.localStorage.clear());
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Hidden Figures — exam mode', () => {
  it('no feedback until submit; change, clear and blank; right − wrong/(k−1); one report', () => {
    const { container } = setup(EXAM);
    const key = answerKey();
    expect(within(container).getByRole('timer')).toBeInTheDocument();
    pick(container, 0, (key[0]! + 1) % K);
    pick(container, 0, key[0]!);
    pick(container, 1, (key[1]! + 2) % K);
    pick(container, 2, key[2]!);
    pick(container, 2, key[2]!); // tap again: cleared
    expect(pressed(container, 0)).toEqual([key[0]]);
    expect(pressed(container, 2)).toEqual([]);
    expect(container.textContent).not.toMatch(REVIEW);
    expect(container.querySelector('[data-review]')).toBeNull();
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 0 });

    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(confirm).toHaveBeenCalledTimes(1); // one blank → asked once
    const t = examText(container);
    expect(t).toContain('1ถูก1ผิด1เว้นว่าง');
    expect(t).toContain('0.75คะแนนหลังหัก');
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 3 });

    // The review follows: every card revealed, answer traced, reasons listed.
    fireEvent.click(within(container).getByText('← ดูเฉลย'));
    expect(container.textContent).toMatch(REVIEW);
    expect(container.querySelectorAll('[aria-label="Review"]')).toHaveLength(3);
  });

  it('auto-submits when the clock reaches 0, without asking', () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] });
    const { container } = setup(EXAM);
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
});

describe('Hidden Figures — practice mode', () => {
  it('reveals each item on its first pick, reports it once, and teaches the wrong pick', () => {
    const { container } = setup(PRACTICE);
    const key = answerKey();
    expect(within(container).queryByText('ส่งคำตอบ')).toBeNull();

    const wrong = (key[0]! + 1) % K;
    pick(container, 0, wrong);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 1 });
    const c0 = card(container, 0);
    expect(c0.textContent).toMatch(REVIEW);
    // The wrong pick's closest placement is drawn, its missing edge dashed.
    expect(c0.querySelectorAll('[data-missing]').length).toBeGreaterThan(0);
    // Locked: a second pick changes nothing.
    pick(container, 0, key[0]!);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 1 });
    // Other items stay hidden.
    expect(card(container, 1).textContent).not.toMatch(REVIEW);

    pick(container, 1, key[1]!);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });
    expect(card(container, 1).querySelector('[data-missing]')).toBeNull();

    // Tapping another option's reason shows its near placement instead.
    const reasons = within(card(container, 1)).getByRole('note');
    const other = (key[1]! + 1) % K;
    fireEvent.click(within(reasons).getAllByRole('button')[other]!);
    expect(card(container, 1).querySelectorAll('[data-missing]').length).toBeGreaterThan(0);
  });
});

describe('Hidden Figures — settings and print', () => {
  it('settings saved before exam mode (or junk) load safely as practice', () => {
    expect(sanitizeSettings({ questionCount: 7, difficulty: 'easy' })).toEqual({ questionCount: 7, difficulty: 'easy', mode: 'practice' });
    expect(sanitizeSettings({ questionCount: 'x', difficulty: 'insane', mode: 'exam', layout: 3 })).toEqual({
      questionCount: 8,
      difficulty: 'normal',
      mode: 'exam',
    });
    expect(sanitizeSettings(null)).toEqual({ questionCount: 8, difficulty: 'normal', mode: 'practice' });
    const { container } = setup({ questionCount: 3, difficulty: 'easy' });
    expect(within(container).queryByText('ส่งคำตอบ')).toBeNull();
    expect(container.querySelectorAll('section[id^="q-"]')).toHaveLength(3);
  });

  it('the print sheet has the legend, every figure and the answer key, and no review marks', () => {
    const sess = generateSession(SEED, 4, 'normal');
    const html = sheetHtml(sess);
    expect(html.match(/<polygon/g)).toHaveLength(5);
    expect(html.match(/Q\d &nbsp;/g)).toHaveLength(4);
    expect(html).toContain('ANSWER KEY');
    expect(html).not.toContain('accent-warm');
  });
});
