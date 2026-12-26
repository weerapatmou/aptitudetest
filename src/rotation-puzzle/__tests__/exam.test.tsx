import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, render, fireEvent, within } from '@testing-library/react';
import { RotationPuzzle } from '..';
import { generateSession } from '../generate';
import { isPureRotationOf } from '../validation';

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const SEED = 4321;

function setup(settings: object) {
  window.localStorage.setItem('rotation:settings', JSON.stringify(settings));
  window.localStorage.setItem('rotation:lastSeed', JSON.stringify(SEED));
  const view = render(<RotationPuzzle />);
  fireEvent.click(within(view.container).getByText('Replay')); // replay the stored seed: known key
  return view;
}

function answerKey(difficulty: 'easy' | 'medium' | 'hard' | 'expert', count: number) {
  return generateSession({ count, difficulty, mode: 'sheet' }, SEED).map((q) => {
    const ok = q.candidates.map((c) => isPureRotationOf(q.original, c));
    return { right: ok.indexOf(true), wrong: ok.indexOf(false) };
  });
}

const section = (c: HTMLElement, q: number) => c.querySelector(`#q-${q}`) as HTMLElement;
const option = (c: HTMLElement, q: number, i: number) =>
  within(section(c, q)).getByLabelText(`Option ${LETTERS[i]}: figure`);

/** Value shown above a label in the ExamResult card. */
function examCell(c: HTMLElement, label: string): string {
  const card = within(c).getByText('ผลจำลองสอบ').parentElement!;
  const el = Array.from(card.querySelectorAll('div')).find((d) => d.textContent === label);
  return el!.previousElementSibling!.textContent!;
}

describe('Rotation — exam mode', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => vi.useRealTimers());

  it('old saved settings without testMode still load as practice', () => {
    const { container } = setup({ count: 3, difficulty: 'easy', mode: 'sheet' });
    expect(container.textContent).not.toMatch(/จำลองสอบ \(Exam\) ·/);
    expect(within(container).getByText('Submit')).toBeTruthy();
  });

  it('no feedback until submit; change, clear, blank; formula score; one report at submit', () => {
    const { container } = setup({ count: 3, difficulty: 'easy', mode: 'sequential', testMode: 'exam' });
    const key = answerKey('easy', 3);
    // Exam is always a sheet, whatever the practice layout setting.
    expect(container.querySelectorAll('section[id^="q-"]')).toHaveLength(3);
    expect(within(container).getByRole('timer')).toBeTruthy();

    fireEvent.click(option(container, 0, key[0]!.wrong));
    fireEvent.click(option(container, 0, key[0]!.right)); // change of mind → right
    fireEvent.click(option(container, 1, key[1]!.wrong)); // wrong
    fireEvent.click(option(container, 2, key[2]!.right));
    fireEvent.click(option(container, 2, key[2]!.right)); // tap again → blank
    expect(container.textContent).not.toMatch(/Correct answer/);
    expect(window.localStorage.getItem('rotation:score')).toBeNull();

    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(examCell(container, 'ถูก')).toBe('1');
    expect(examCell(container, 'ผิด')).toBe('1');
    expect(examCell(container, 'เว้นว่าง')).toBe('1');
    expect(examCell(container, 'คะแนนหลังหัก')).toBe('0.67'); // 1 − 1/3
    expect(JSON.parse(window.localStorage.getItem('rotation:score')!)).toEqual({ correct: 1, total: 3 });
    // The review follows: every item revealed.
    for (let q = 0; q < 3; q++) {
      expect(section(container, q).textContent).toMatch(new RegExp(`Correct answer: ${LETTERS[key[q]!.right]}`));
    }
    expect(section(container, 2).textContent).toMatch(/Not answered/);
  });

  it('auto-submits when the clock reaches 0', () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'performance', 'Date'] });
    const { container } = setup({ count: 3, difficulty: 'easy', mode: 'sheet', testMode: 'exam' });
    const key = answerKey('easy', 3);
    fireEvent.click(option(container, 0, key[0]!.right));
    act(() => {
      vi.advanceTimersByTime((3 * 20 + 1) * 1000);
    });
    expect(container.textContent).toMatch(/ผลจำลองสอบ/);
    expect(examCell(container, 'ถูก')).toBe('1');
    expect(examCell(container, 'เว้นว่าง')).toBe('2');
    expect(JSON.parse(window.localStorage.getItem('rotation:score')!)).toEqual({ correct: 1, total: 3 });
  });
});
