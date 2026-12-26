import { describe, it, expect, beforeEach } from 'vitest';
import { render, fireEvent, within } from '@testing-library/react';
import { RotatedBlockPuzzle } from '..';
import { generateSession } from '../generate';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

function setup(settings: object, seed = 4321) {
  window.localStorage.setItem('rotatedBlock:settings', JSON.stringify(settings));
  window.localStorage.setItem('rotatedBlock:lastSeed', JSON.stringify(seed));
  const view = render(<RotatedBlockPuzzle />);
  // Replay the stored seed so the test knows the answer key.
  fireEvent.click(within(view.container).getByText('Replay'));
  return view;
}

const section = (c: HTMLElement, q: number) => c.querySelector(`#q-${q}`) as HTMLElement;
const option = (c: HTMLElement, q: number, l: string) => within(section(c, q)).getByLabelText(`Choice ${l}`);
const pressed = (c: HTMLElement, q: number) =>
  LETTERS.filter((l) => option(c, q, l).getAttribute('aria-pressed') === 'true');

describe('Rotated Blocks — practice mode', () => {
  beforeEach(() => window.localStorage.clear());

  it('a pick is checked at once, only for its own item, and cannot be changed', () => {
    const { container } = setup({ count: 3, difficulty: 'easy', mode: 'practice' });
    const key = generateSession({ count: 3, difficulty: 'easy' }, 4321).map((p) => p.correctIndex);
    expect(container.querySelectorAll('section[id^="q-"]')).toHaveLength(3);
    expect(section(container, 0).textContent).not.toMatch(/เฉลย/);

    const wrong = LETTERS[(key[0]! + 1) % 4]!;
    fireEvent.click(option(container, 0, wrong));
    expect(pressed(container, 0)).toEqual([wrong]);
    expect(section(container, 0).textContent).toMatch(new RegExp(`เฉลย\\s*${LETTERS[key[0]!]}`));
    expect(section(container, 0).textContent).toMatch(/ยังไม่ถูก/);
    expect(section(container, 1).textContent).not.toMatch(/เฉลย/);

    // Locked after checking.
    fireEvent.click(option(container, 0, LETTERS[key[0]!]!));
    expect(pressed(container, 0)).toEqual([wrong]);

    fireEvent.click(option(container, 1, LETTERS[key[1]!]!));
    expect(section(container, 1).textContent).toMatch(/ถูกต้อง/);

    // One report per checked item.
    expect(JSON.parse(window.localStorage.getItem('rotatedBlock:score')!)).toEqual({ correct: 1, total: 2 });
  });
});

describe('Rotated Blocks — exam mode', () => {
  beforeEach(() => window.localStorage.clear());

  it('no feedback until submit; answers can change or be left blank; formula score on submit', () => {
    const { container } = setup({ count: 3, difficulty: 'normal', mode: 'exam' });
    const key = generateSession({ count: 3, difficulty: 'normal' }, 4321).map((p) => p.correctIndex);

    fireEvent.click(option(container, 0, LETTERS[(key[0]! + 1) % 4]!));
    fireEvent.click(option(container, 0, LETTERS[key[0]!]!)); // change of mind → the right one
    expect(pressed(container, 0)).toEqual([LETTERS[key[0]!]]);
    const wrong = LETTERS[(key[1]! + 2) % 4]!;
    fireEvent.click(option(container, 1, wrong));
    // q2 left blank. Nothing revealed yet.
    expect(container.textContent).not.toMatch(/เฉลย/);
    expect(container.textContent).not.toMatch(/ถูกต้อง/);

    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    const text = container.textContent ?? '';
    expect(text).toMatch(/ผลจำลองสอบ/);
    // 1 right, 1 wrong, 1 blank → 1 − 1/3 = 0.67
    expect(text).toMatch(/0\.67/);
    expect(JSON.parse(window.localStorage.getItem('rotatedBlock:score')!)).toEqual({ correct: 1, total: 3 });

    // The review shows every item revealed.
    fireEvent.click(within(container).getByText('← ดูเฉลย'));
    for (let q = 0; q < 3; q++) expect(section(container, q).textContent).toMatch(new RegExp(`เฉลย\\s*${LETTERS[key[q]!]}`));
  });
});
