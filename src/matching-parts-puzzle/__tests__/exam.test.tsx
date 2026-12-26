import { describe, it, expect, beforeEach } from 'vitest';
import { render, fireEvent, within } from '@testing-library/react';
import { MatchingPartsPuzzle } from '..';
import { generateSession } from '../generate';

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const SEED = 2468;

function setup(settings: object) {
  window.localStorage.setItem('matching:settings', JSON.stringify(settings));
  window.localStorage.setItem('matching:lastSeed', JSON.stringify(SEED));
  const view = render(<MatchingPartsPuzzle />);
  fireEvent.click(within(view.container).getByText('Replay')); // replay the stored seed: known key
  return view;
}

const section = (c: HTMLElement, q: number) => c.querySelector(`#q-${q}`) as HTMLElement;
const option = (c: HTMLElement, q: number, i: number) =>
  section(c, q).querySelector(`button[aria-label="Option ${LETTERS[i]}"]`) as HTMLElement;

function examCell(c: HTMLElement, label: string): string {
  const card = within(c).getByText('ผลจำลองสอบ').parentElement!;
  const el = Array.from(card.querySelectorAll('div')).find((d) => d.textContent === label);
  return el!.previousElementSibling!.textContent!;
}

describe('Matching Parts — exam mode', () => {
  beforeEach(() => window.localStorage.clear());

  it('no feedback until submit; change, clear, blank; formula score; one report at submit', () => {
    const { container } = setup({ count: 3, difficulty: 'easy', mode: 'sheet', testMode: 'exam' });
    const key = generateSession({ count: 3, difficulty: 'easy', mode: 'sheet' }, SEED).map((q) => q.correctIndex);
    expect(container.querySelectorAll('section[id^="q-"]')).toHaveLength(3);
    expect(within(container).getByRole('timer')).toBeTruthy();

    fireEvent.click(option(container, 0, (key[0]! + 1) % 4));
    fireEvent.click(option(container, 0, key[0]!)); // change of mind → right
    fireEvent.click(option(container, 1, (key[1]! + 2) % 4)); // wrong
    fireEvent.click(option(container, 2, key[2]!));
    fireEvent.click(within(section(container, 2)).getByText('ล้าง')); // cleared → blank
    expect(container.textContent).not.toMatch(/Correct answer/);
    expect(window.localStorage.getItem('matching:score')).toBeNull();

    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(examCell(container, 'ถูก')).toBe('1');
    expect(examCell(container, 'ผิด')).toBe('1');
    expect(examCell(container, 'เว้นว่าง')).toBe('1');
    expect(examCell(container, 'คะแนนหลังหัก')).toBe('0.67'); // 1 − 1/3
    expect(JSON.parse(window.localStorage.getItem('matching:score')!)).toEqual({ correct: 1, total: 3 });
    for (let q = 0; q < 3; q++) {
      expect(section(container, q).textContent).toMatch(new RegExp(`Correct answer: ${LETTERS[key[q]!]}`));
    }
    expect(section(container, 2).textContent).toMatch(/Not answered/);
  });
});
