import { describe, it, expect, beforeEach } from 'vitest';
import { render, fireEvent, within } from '@testing-library/react';
import { PolygonAssemblyPuzzle } from '..';
import { generateAssemblyPuzzle } from '../generate';

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const SEED = 8642;

function setup() {
  window.localStorage.setItem('assembly:difficulty', JSON.stringify('easy'));
  window.localStorage.setItem('assembly:mode', JSON.stringify('mirror'));
  window.localStorage.setItem('assembly:testMode', JSON.stringify('exam'));
  window.localStorage.setItem('assembly:examCount', JSON.stringify(3));
  window.localStorage.setItem('assembly:examSeed', JSON.stringify(SEED));
  const view = render(<PolygonAssemblyPuzzle />);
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

describe('Polygon Assembly — exam mode', () => {
  beforeEach(() => window.localStorage.clear());

  it('practice is the default when nothing is stored', () => {
    const { container } = render(<PolygonAssemblyPuzzle />);
    expect(container.querySelectorAll('section[id^="q-"]')).toHaveLength(0);
    expect(within(container).getByLabelText('Target shape')).toBeTruthy();
  });

  it('no feedback until submit; change, clear, blank; formula score; one report at submit', () => {
    const { container } = setup();
    const key = [0, 1, 2].map((i) => generateAssemblyPuzzle('easy', 'mirror', SEED + i).correctIndex);
    expect(container.querySelectorAll('section[id^="q-"]')).toHaveLength(3);
    expect(within(container).getByRole('timer')).toBeTruthy();
    const before = window.localStorage.getItem('assembly:score');

    fireEvent.click(option(container, 0, (key[0]! + 1) % 4));
    fireEvent.click(option(container, 0, key[0]!)); // change of mind → right
    fireEvent.click(option(container, 1, (key[1]! + 2) % 4)); // wrong
    fireEvent.click(option(container, 2, key[2]!));
    fireEvent.click(option(container, 2, key[2]!)); // tap again → blank
    expect(container.textContent).not.toMatch(/เฉลย [ABCD]/);
    expect(window.localStorage.getItem('assembly:score')).toBe(before);

    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(examCell(container, 'ถูก')).toBe('1');
    expect(examCell(container, 'ผิด')).toBe('1');
    expect(examCell(container, 'เว้นว่าง')).toBe('1');
    expect(examCell(container, 'คะแนนหลังหัก')).toBe('0.67'); // 1 − 1/3
    expect(JSON.parse(window.localStorage.getItem('assembly:score')!)).toEqual({ correct: 1, total: 3 });
    for (let q = 0; q < 3; q++) {
      expect(section(container, q).textContent).toMatch(new RegExp(`เฉลย ${LETTERS[key[q]!]}`));
    }
    expect(section(container, 2).textContent).toMatch(/เว้นว่าง/);
  });
});
