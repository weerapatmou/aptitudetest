import { describe, it, expect, beforeEach } from 'vitest';
import { render, fireEvent, within } from '@testing-library/react';
import { TwoDPuzzle } from '..';
import { generateSession } from '../generate';

const LETTERS = ['a', 'b', 'c', 'd', 'e'] as const;
const SEED = 9753;

function setup(settings: object) {
  window.localStorage.setItem('twoDPuzzle:settings', JSON.stringify(settings));
  window.localStorage.setItem('twoDPuzzle:lastSeed', JSON.stringify(SEED));
  const view = render(<TwoDPuzzle />);
  fireEvent.click(within(view.container).getByText('Replay')); // replay the stored seed: known key
  return view;
}

const section = (c: HTMLElement, q: number) => c.querySelector(`#q-${q}`) as HTMLElement;
const piece = (c: HTMLElement, q: number, i: number) =>
  section(c, q).querySelector(`button[aria-label="Piece ${LETTERS[i]}"]`) as HTMLElement;

function examCell(c: HTMLElement, label: string): string {
  const card = within(c).getByText('ผลจำลองสอบ').parentElement!;
  const el = Array.from(card.querySelectorAll('div')).find((d) => d.textContent === label);
  return el!.previousElementSibling!.textContent!;
}

describe('2D Puzzle — exam mode', () => {
  beforeEach(() => window.localStorage.clear());

  it('no feedback until submit; change, clear, blank; formula score; one report at submit', () => {
    const settings = { count: 3, difficulty: 'normal', shapeScope: 'square' } as const;
    const { container } = setup({ ...settings, mode: 'exam' });
    const pz = generateSession(settings, SEED);
    const wrongOf = (q: number) => pz[q]!.choices.findIndex((c) => !c.isCorrect);
    expect(container.querySelectorAll('section[id^="q-"]')).toHaveLength(3);
    expect(within(container).getByRole('timer')).toBeTruthy();

    // Q1: a wrong piece first, then change to the exact correct set.
    fireEvent.click(piece(container, 0, wrongOf(0)));
    fireEvent.click(piece(container, 0, wrongOf(0)));
    for (const i of pz[0]!.correctIndices) fireEvent.click(piece(container, 0, i));
    // Q2: wrong.
    fireEvent.click(piece(container, 1, wrongOf(1)));
    // Q3: picked, then cleared → blank.
    fireEvent.click(piece(container, 2, pz[2]!.correctIndices[0]!));
    fireEvent.click(within(section(container, 2)).getByText('ล้าง'));
    expect(container.textContent).not.toMatch(/Answer:/);
    expect(window.localStorage.getItem('twoDPuzzle:score')).toBeNull();

    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(examCell(container, 'ถูก')).toBe('1');
    expect(examCell(container, 'ผิด')).toBe('1');
    expect(examCell(container, 'เว้นว่าง')).toBe('1');
    expect(examCell(container, 'คะแนนหลังหัก')).toBe('0.67'); // 1 − 1/3
    expect(JSON.parse(window.localStorage.getItem('twoDPuzzle:score')!)).toEqual({ correct: 1, total: 3 });
    for (let q = 0; q < 3; q++) expect(section(container, q).textContent).toMatch(/Answer:/);
    expect(section(container, 2).textContent).toMatch(/Not answered/);
  });
});
