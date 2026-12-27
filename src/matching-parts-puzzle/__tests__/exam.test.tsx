import { describe, it, expect, beforeEach } from 'vitest';
import { render, fireEvent, within } from '@testing-library/react';
import { MatchingPartsPuzzle, sanitizeSettings } from '..';
import { generateSession } from '../generate';

const SEED = 2468;

function setup(settings: object) {
  window.localStorage.setItem('matching:settings', JSON.stringify(settings));
  window.localStorage.setItem('matching:lastSeed', JSON.stringify(SEED));
  const view = render(<MatchingPartsPuzzle />);
  fireEvent.click(within(view.container).getByText('Replay')); // replay the stored seed: known key
  return view;
}

const section = (c: HTMLElement, q: number) => c.querySelector(`#q-${q}`) as HTMLElement;
const piece = (c: HTMLElement, q: number, i: number) =>
  section(c, q).querySelector(`button[aria-label="Piece ${i + 1}"]`) as HTMLElement;

function examCell(c: HTMLElement, label: string): string {
  const card = within(c).getByText('ผลจำลองสอบ').parentElement!;
  const el = Array.from(card.querySelectorAll('div')).find((d) => d.textContent === label);
  return el!.previousElementSibling!.textContent!;
}

describe('Matching Parts — exam mode (pick two pieces)', () => {
  beforeEach(() => window.localStorage.clear());

  it('no feedback until submit; change, clear, partial = blank; formula score with k = 10', () => {
    const { container } = setup({ count: 3, difficulty: 'easy', testMode: 'exam' });
    const items = generateSession({ count: 3, difficulty: 'easy' }, SEED);
    expect(container.querySelectorAll('section[id^="q-"]')).toHaveLength(3);
    expect(within(container).getByRole('timer')).toBeTruthy();
    const wrongOf = (q: number) => [0, 1, 2, 3, 4].filter((i) => !items[q]!.answer.includes(i));

    // Q1: one real piece + a wrong one, then change of mind → right.
    const [a0, b0] = items[0]!.answer;
    const w0 = wrongOf(0)[0]!;
    fireEvent.click(piece(container, 0, a0));
    fireEvent.click(piece(container, 0, w0));
    fireEvent.click(piece(container, 0, w0)); // un-pick
    fireEvent.click(piece(container, 0, b0));
    expect(within(section(container, 0)).getByTestId('pick-tag').textContent).toContain(`${Math.min(a0, b0) + 1} + ${Math.max(a0, b0) + 1}`);

    // Q2: a wrong pair.
    const [w1, w2] = wrongOf(1);
    fireEvent.click(piece(container, 1, w1!));
    fireEvent.click(piece(container, 1, w2!));

    // Q3: a full pick, cleared, then only one piece → counts as blank.
    fireEvent.click(piece(container, 2, items[2]!.answer[0]));
    fireEvent.click(piece(container, 2, items[2]!.answer[1]));
    fireEvent.click(within(section(container, 2)).getByText('ล้าง'));
    fireEvent.click(piece(container, 2, items[2]!.answer[0]));
    expect(section(container, 2).textContent).toMatch(/ยังไม่ครบ/);

    // Nothing revealed or reported yet.
    expect(container.textContent).not.toMatch(/เฉลย ชิ้น/);
    expect(container.textContent).not.toMatch(/✓/);
    expect(window.localStorage.getItem('matching:score')).toBeNull();

    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(examCell(container, 'ถูก')).toBe('1');
    expect(examCell(container, 'ผิด')).toBe('1');
    expect(examCell(container, 'เว้นว่าง')).toBe('1');
    expect(examCell(container, 'คะแนนหลังหัก')).toBe('0.89'); // 1 − 1/9
    expect(JSON.parse(window.localStorage.getItem('matching:score')!)).toEqual({ correct: 1, total: 3 });

    // Review after submit: every item shows its key.
    fireEvent.click(within(container).getByText('← ดูเฉลย'));
    for (let q = 0; q < 3; q++) {
      const [x, y] = items[q]!.answer;
      expect(section(container, q).textContent).toContain(`เฉลย ชิ้น ${x + 1} + ${y + 1}`);
    }
    expect(section(container, 2).textContent).toMatch(/ไม่ได้ตอบ/);
  });

  it('a third tap replaces the earlier pick', () => {
    const { container } = setup({ count: 1, difficulty: 'hard', testMode: 'exam' });
    fireEvent.click(piece(container, 0, 0));
    fireEvent.click(piece(container, 0, 1));
    fireEvent.click(piece(container, 0, 2));
    expect(within(section(container, 0)).getByTestId('pick-tag').textContent).toContain('2 + 3');
  });
});

describe('Matching Parts — practice mode', () => {
  beforeEach(() => window.localStorage.clear());

  it('checks after the second piece, shows the review and reports once', () => {
    const { container } = setup({ count: 2, difficulty: 'medium', testMode: 'practice' });
    const items = generateSession({ count: 2, difficulty: 'medium' }, SEED);
    const [a, b] = items[0]!.answer;
    fireEvent.click(piece(container, 0, a));
    expect(section(container, 0).textContent).not.toMatch(/เฉลย/);
    fireEvent.click(piece(container, 0, b));
    expect(section(container, 0).textContent).toMatch(/ถูกต้อง/);
    expect(section(container, 0).textContent).toMatch(/ชิ้นจริง/);
    expect(section(container, 0).textContent).toMatch(/เหมือนชิ้น \d แต่/);
    expect(JSON.parse(window.localStorage.getItem('matching:score')!)).toEqual({ correct: 1, total: 1 });
    // Locked after checking.
    fireEvent.click(piece(container, 0, (a + 1) % 5));
    expect(JSON.parse(window.localStorage.getItem('matching:score')!)).toEqual({ correct: 1, total: 1 });
  });
});

describe('Matching Parts — old saved settings', () => {
  beforeEach(() => window.localStorage.clear());

  it('ignores the old layout field and bad values without crashing', () => {
    expect(sanitizeSettings({ count: 7, difficulty: 'expert', mode: 'sequential', testMode: 'exam' })).toEqual({
      count: 7,
      difficulty: 'expert',
      testMode: 'exam',
    });
    expect(sanitizeSettings({ count: 'x', difficulty: 'normal' })).toEqual({ count: 10, difficulty: 'medium', testMode: 'practice' });
    expect(sanitizeSettings(null)).toEqual({ count: 10, difficulty: 'medium', testMode: 'practice' });
    window.localStorage.setItem('matching:settings', JSON.stringify({ count: 999, difficulty: 42, mode: 'sheet' }));
    const { container } = render(<MatchingPartsPuzzle />);
    expect(within(container).getByText('Medium').getAttribute('aria-pressed')).toBe('true');
    window.localStorage.setItem('matching:settings', '"garbage"');
    expect(() => render(<MatchingPartsPuzzle />)).not.toThrow();
  });
});
