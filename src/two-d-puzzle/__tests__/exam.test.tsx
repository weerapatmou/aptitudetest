import { describe, it, expect, beforeEach } from 'vitest';
import { render, fireEvent, within } from '@testing-library/react';
import { TwoDPuzzle, readSettings } from '..';
import { generateSession } from '../generate';

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const SEED = 9753;

function setup(settings: object) {
  window.localStorage.setItem('twoDPuzzle:settings', JSON.stringify(settings));
  window.localStorage.setItem('twoDPuzzle:lastSeed', JSON.stringify(SEED));
  const view = render(<TwoDPuzzle />);
  fireEvent.click(within(view.container).getByText('Replay')); // replay the stored seed: known key
  return view;
}

const section = (c: HTMLElement, q: number) => c.querySelector(`#q-${q}`) as HTMLElement;
const option = (c: HTMLElement, q: number, l: string) => within(section(c, q)).getByLabelText(`Choice ${l}`);
const pressed = (c: HTMLElement, q: number) => LETTERS.filter((l) => option(c, q, l).getAttribute('aria-pressed') === 'true');

describe('2D Puzzle — saved settings', () => {
  it('old saves (shapeScope, odd values) load without crashing', () => {
    expect(readSettings({ count: 20, difficulty: 'mixed', shapeScope: 'varied' })).toEqual({ count: 20, difficulty: 'mixed', mode: 'practice' });
    expect(readSettings({ count: 'x', difficulty: 'impossible', mode: 'exam' })).toEqual({ count: 10, difficulty: 'normal', mode: 'exam' });
    expect(readSettings(null)).toEqual({ count: 10, difficulty: 'normal', mode: 'practice' });
    window.localStorage.setItem('twoDPuzzle:settings', JSON.stringify({ count: 3, difficulty: 'hard', shapeScope: 'square' }));
    const { container } = render(<TwoDPuzzle />);
    expect(container.textContent).toMatch(/2D Puzzle/);
  });
});

describe('2D Puzzle — practice mode', () => {
  beforeEach(() => window.localStorage.clear());

  it('a pick is checked at once, only for its own item, and cannot be changed', () => {
    const settings = { count: 3, difficulty: 'easy' } as const;
    const { container } = setup({ ...settings, mode: 'practice' });
    const key = generateSession(settings, SEED).map((p) => p.correctIndex);
    expect(container.querySelectorAll('section[id^="q-"]')).toHaveLength(3);
    expect(section(container, 0).textContent).not.toMatch(/เฉลย/);

    const wrong = LETTERS[(key[0]! + 1) % 4]!;
    fireEvent.click(option(container, 0, wrong));
    expect(pressed(container, 0)).toEqual([wrong]);
    expect(section(container, 0).textContent).toMatch(new RegExp(`เฉลย\\s*${LETTERS[key[0]!]}`));
    expect(section(container, 0).textContent).toMatch(/ยังไม่ถูก/);
    expect(section(container, 1).textContent).not.toMatch(/เฉลย/);

    fireEvent.click(option(container, 0, LETTERS[key[0]!]!));
    expect(pressed(container, 0)).toEqual([wrong]);

    fireEvent.click(option(container, 1, LETTERS[key[1]!]!));
    expect(section(container, 1).textContent).toMatch(/ถูกต้อง/);
    expect(JSON.parse(window.localStorage.getItem('twoDPuzzle:score')!)).toEqual({ correct: 1, total: 2 });
  });
});

describe('2D Puzzle — exam mode', () => {
  beforeEach(() => window.localStorage.clear());

  it('no feedback until submit; change, clear, blank; formula score with k = 4; one report at submit', () => {
    const settings = { count: 3, difficulty: 'hard' } as const;
    const { container } = setup({ ...settings, mode: 'exam' });
    const key = generateSession(settings, SEED).map((p) => p.correctIndex);
    expect(within(container).getByRole('timer')).toBeTruthy();

    fireEvent.click(option(container, 0, LETTERS[(key[0]! + 1) % 4]!));
    fireEvent.click(option(container, 0, LETTERS[key[0]!]!)); // change of mind → the right one
    expect(pressed(container, 0)).toEqual([LETTERS[key[0]!]]);
    fireEvent.click(option(container, 1, LETTERS[(key[1]! + 2) % 4]!));
    fireEvent.click(option(container, 2, LETTERS[key[2]!]!));
    fireEvent.click(within(section(container, 2)).getByText('ล้าง')); // → blank
    expect(container.textContent).not.toMatch(/เฉลย/);
    expect(window.localStorage.getItem('twoDPuzzle:score')).toBeNull();

    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    const text = container.textContent ?? '';
    expect(text).toMatch(/ผลจำลองสอบ/);
    expect(text).toMatch(/0\.67/); // 1 − 1/3
    expect(JSON.parse(window.localStorage.getItem('twoDPuzzle:score')!)).toEqual({ correct: 1, total: 3 });

    fireEvent.click(within(container).getByText('← ดูเฉลย'));
    for (let q = 0; q < 3; q++) expect(section(container, q).textContent).toMatch(new RegExp(`เฉลย\\s*${LETTERS[key[q]!]}`));
    expect(section(container, 2).textContent).toMatch(/ไม่ได้ตอบ/);
  });
});
