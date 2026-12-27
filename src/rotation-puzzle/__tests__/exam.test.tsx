import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, render, fireEvent, within } from '@testing-library/react';
import { RotationPuzzle, readSettings } from '..';
import { generateSession } from '../generate';
import { buildRotationPdfHtml } from '../exportPdf';
import { examLimitSec } from '../exam';
import type { LevelOrMixed } from '../model';

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const SEED = 4321;

function setup(settings: object) {
  window.localStorage.setItem('rotation:settings', JSON.stringify(settings));
  window.localStorage.setItem('rotation:lastSeed', JSON.stringify(SEED));
  const view = render(<RotationPuzzle difficulty="medium" />);
  fireEvent.click(within(view.container).getByText('Replay')); // replay the stored seed: known key
  return view;
}

const key = (difficulty: LevelOrMixed, count: number) => generateSession({ count, difficulty }, SEED).map((p) => p.correctIndex);
const section = (c: HTMLElement, q: number) => c.querySelector(`#q-${q}`) as HTMLElement;
const option = (c: HTMLElement, q: number, i: number) => within(section(c, q)).getByLabelText(`Choice ${LETTERS[i]}`);
const pressed = (c: HTMLElement, q: number) =>
  LETTERS.filter((_, i) => option(c, q, i).getAttribute('aria-pressed') === 'true');

/** Value shown above a label in the ExamResult card. */
function examCell(c: HTMLElement, label: string): string {
  const card = within(c).getByText('ผลจำลองสอบ').parentElement!;
  const el = Array.from(card.querySelectorAll('div')).find((d) => d.textContent === label);
  return el!.previousElementSibling!.textContent!;
}

describe('settings from older builds', () => {
  it('migrates the old level name and ignores the old layout field', () => {
    expect(readSettings({ count: 5, difficulty: 'medium', mode: 'sequential' })).toEqual({
      count: 5,
      difficulty: 'normal',
      testMode: 'practice',
    });
    expect(readSettings({ count: 3, difficulty: 'expert', mode: 'sheet', testMode: 'exam' }).testMode).toBe('exam');
    expect(readSettings(null)).toEqual({ count: 10, difficulty: 'normal', testMode: 'practice' });
    expect(readSettings({ count: 'x', difficulty: 'nightmare', testMode: 7 })).toEqual({
      count: 10,
      difficulty: 'normal',
      testMode: 'practice',
    });
    expect(readSettings({ count: 999 }).count).toBe(60);
  });

  it('an old saved session loads without crashing, as practice', () => {
    window.localStorage.clear();
    const { container } = setup({ count: 3, difficulty: 'medium', mode: 'sheet' });
    expect(container.querySelectorAll('section[id^="q-"]')).toHaveLength(3);
    expect(container.textContent).toMatch(/ฝึก \(Practice\)/);
    expect(within(container).queryByRole('timer')).toBeNull();
  });
});

describe('Rotation — practice mode', () => {
  beforeEach(() => window.localStorage.clear());

  it('a pick is checked at once, only for its own item, and cannot be changed', () => {
    const { container } = setup({ count: 3, difficulty: 'easy', testMode: 'practice' });
    const k = key('easy', 3);
    expect(section(container, 0).textContent).not.toMatch(/เฉลย/);

    const wrong = (k[0]! + 1) % 4;
    fireEvent.click(option(container, 0, wrong));
    expect(pressed(container, 0)).toEqual([LETTERS[wrong]]);
    expect(section(container, 0).textContent).toMatch(new RegExp(`เฉลย\\s*${LETTERS[k[0]!]}`));
    expect(section(container, 0).textContent).toMatch(/ยังไม่ถูก/);
    expect(section(container, 1).textContent).not.toMatch(/เฉลย/);
    // The review: the turn replay, the mirror axis and a reason per option.
    expect(within(section(container, 0)).getByLabelText('Reference turning into the answer')).toBeTruthy();
    expect(section(container, 0).querySelector('[data-review="axis"]')).not.toBeNull();
    expect(section(container, 0).textContent).toMatch(/ภาพกระจกของต้นแบบ/);

    // Locked after checking.
    fireEvent.click(option(container, 0, k[0]!));
    expect(pressed(container, 0)).toEqual([LETTERS[wrong]]);

    fireEvent.click(option(container, 1, k[1]!));
    expect(section(container, 1).textContent).toMatch(/ถูกต้อง/);
    // One report per checked item.
    expect(JSON.parse(window.localStorage.getItem('rotation:score')!)).toEqual({ correct: 1, total: 2 });
  });

  it('no review overlay is drawn before an item is answered', () => {
    const { container } = setup({ count: 2, difficulty: 'hard', testMode: 'practice' });
    expect(container.querySelector('[data-review]')).toBeNull();
  });
});

describe('Rotation — exam mode', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => vi.useRealTimers());

  it('no feedback until submit; change, clear, blank; formula score; one report at submit', () => {
    const { container } = setup({ count: 3, difficulty: 'normal', testMode: 'exam' });
    const k = key('normal', 3);
    expect(within(container).getByRole('timer')).toBeTruthy();
    expect(container.textContent).toMatch(/ไม่ใช่เวลาจริงของการสอบ/);

    fireEvent.click(option(container, 0, (k[0]! + 1) % 4));
    fireEvent.click(option(container, 0, k[0]!)); // change of mind → right
    expect(pressed(container, 0)).toEqual([LETTERS[k[0]!]]);
    fireEvent.click(option(container, 1, (k[1]! + 2) % 4)); // wrong
    fireEvent.click(option(container, 2, k[2]!));
    fireEvent.click(within(section(container, 2)).getByText('ล้าง')); // cleared → blank
    expect(container.textContent).not.toMatch(/เฉลย\s*[A-D]/);
    expect(container.querySelector('[data-review]')).toBeNull();
    expect(window.localStorage.getItem('rotation:score')).toBeNull();

    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(examCell(container, 'ถูก')).toBe('1');
    expect(examCell(container, 'ผิด')).toBe('1');
    expect(examCell(container, 'เว้นว่าง')).toBe('1');
    expect(examCell(container, 'คะแนนหลังหัก')).toBe('0.67'); // 1 − 1/3
    expect(JSON.parse(window.localStorage.getItem('rotation:score')!)).toEqual({ correct: 1, total: 3 });

    fireEvent.click(within(container).getByText('← ดูเฉลย'));
    for (let q = 0; q < 3; q++) expect(section(container, q).textContent).toMatch(new RegExp(`เฉลย\\s*${LETTERS[k[q]!]}`));
    expect(section(container, 2).textContent).toMatch(/ไม่ได้ตอบ/);
  });

  it('auto-submits when the clock reaches 0', () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'performance', 'Date'] });
    const { container } = setup({ count: 3, difficulty: 'easy', testMode: 'exam' });
    const k = key('easy', 3);
    fireEvent.click(option(container, 0, k[0]!));
    act(() => {
      vi.advanceTimersByTime((examLimitSec({ count: 3, difficulty: 'easy' }) + 1) * 1000);
    });
    expect(container.textContent).toMatch(/ผลจำลองสอบ/);
    expect(examCell(container, 'ถูก')).toBe('1');
    expect(examCell(container, 'เว้นว่าง')).toBe('2');
    expect(JSON.parse(window.localStorage.getItem('rotation:score')!)).toEqual({ correct: 1, total: 3 });
  });
});

describe('PDF export', () => {
  it('prints every question with 4 options and the answer key, without review overlays', () => {
    const ps = generateSession({ count: 3, difficulty: 'mixed' }, 9);
    const html = buildRotationPdfHtml(ps);
    expect(html.match(/class="question"/g)).toHaveLength(3);
    expect(html.match(/<svg /g)).toHaveLength(15);
    expect(html).not.toMatch(/data-review/);
    for (const p of ps) expect(html).toContain(`>${LETTERS[p.correctIndex]}</span></div>`);
  });
});
