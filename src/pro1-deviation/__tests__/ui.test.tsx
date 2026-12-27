import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import type { PartResult } from '@/pro1';
import { DeviationPart, Pro1DeviationTest, SETTINGS_KEY, TEST_ID, examSheet, practiceSheet, sanitizeSettings, seedSource } from '..';
import { EXAM_ITEMS, EXAM_SECONDS, LEVELS } from '../difficulty';
import { sheetHtml } from '../exportPdf';

const SEED = 4711;
const fakeClock = () =>
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] });
const realNext = seedSource.next;

const rows = (c: HTMLElement) => c.querySelectorAll('[data-row]');
const activeRow = (c: HTMLElement) => Number(c.querySelector('[data-active]')?.getAttribute('data-row'));
const key = (k: string) => fireEvent.keyDown(window, { key: k });
const chip = (c: HTMLElement, i: number, v: number) => within(c).getByRole('button', { name: `ข้อ ${i + 1} ตอบ ${v}` });

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
  seedSource.next = () => SEED;
});
afterEach(() => {
  seedSource.next = realNext;
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('settings', () => {
  it('old or garbage settings load safely', () => {
    for (const raw of [null, 'x', 42, [], {}, { level: 'insane' }, { difficulty: 'hard', mode: 'exam' }])
      expect(sanitizeSettings(raw)).toEqual({ level: 'normal' });
    expect(sanitizeSettings({ level: 'hard', extra: 1 })).toEqual({ level: 'hard' });
    window.localStorage.setItem(SETTINGS_KEY, '{"level":12,"junk":[1,2]}');
    render(<Pro1DeviationTest />);
    expect(screen.getByRole('radio', { name: 'ระดับ Pro 1' }).getAttribute('aria-checked')).toBe('true');
    window.localStorage.setItem(SETTINGS_KEY, 'not json');
    expect(() => render(<Pro1DeviationTest />)).not.toThrow();
  });
});

describe('practice', () => {
  it('feedback per row, one report per row, review at the end', () => {
    const { container } = render(<Pro1DeviationTest />);
    fireEvent.click(screen.getByRole('radio', { name: 'ง่าย' }));
    fireEvent.click(screen.getByText('เริ่มฝึก'));
    const sheet = practiceSheet(SEED, 'easy');
    expect(rows(container)).toHaveLength(LEVELS.easy.practiceItems);
    expect(JSON.parse(window.localStorage.getItem(SETTINGS_KEY)!)).toEqual({ level: 'easy' });
    expect(container.querySelector('[data-review]')).toBeNull();

    key(String(sheet.items[0]!.answer));
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 1 });
    const row0 = container.querySelector('[data-row="0"]') as HTMLElement;
    expect(row0.querySelector('[data-review]')).not.toBeNull();
    expect(row0.textContent).toContain(`เฉลย ${sheet.items[0]!.answer}`);
    expect(activeRow(container)).toBe(1);
    // Answers are final in practice.
    fireEvent.click(chip(container, 0, (sheet.items[0]!.answer + 1) % 5));
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 1 });

    const wrong = (sheet.items[1]!.answer + 1) % 5;
    fireEvent.click(chip(container, 1, wrong));
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });
    const row1 = container.querySelector('[data-row="1"]') as HTMLElement;
    expect(row1.textContent).toMatch(/นับ(ขาด|เกิน)/);
    // The marked differences are on both sides, one mark per error.
    expect(row1.querySelectorAll('[data-mark]')).toHaveLength(2 * sheet.items[1]!.answer);

    fireEvent.click(screen.getByText('จบชุดฝึก'));
    expect(container.querySelector('[data-finished]')).not.toBeNull();
    expect(container.querySelectorAll('[aria-label="Review"]')).toHaveLength(LEVELS.easy.practiceItems);
    expect(container.querySelector('[data-stats]')).not.toBeNull();
  });
});

describe('exam', () => {
  it('47 rows, 6:00, keyboard answers and moves, no feedback, auto-submit at 0 with one report', () => {
    fakeClock();
    const confirm = vi.spyOn(window, 'confirm');
    const { container } = render(<Pro1DeviationTest />);
    fireEvent.click(screen.getByText('เริ่มสอบ'));
    const sheet = examSheet(SEED);
    expect(rows(container)).toHaveLength(EXAM_ITEMS);
    expect(screen.getByLabelText('เวลาที่เหลือ').textContent).toBe('6:00');

    key(String(sheet.items[0]!.answer)); // row 1 right
    expect(activeRow(container)).toBe(1);
    key(String((sheet.items[1]!.answer + 1) % 5)); // row 2 wrong
    key('ArrowUp');
    expect(activeRow(container)).toBe(1);
    key('Backspace'); // row 2 cleared
    key('ArrowDown');
    key('ArrowDown');
    expect(activeRow(container)).toBe(3);
    fireEvent.click(chip(container, 3, sheet.items[3]!.answer)); // row 4 right, by tap
    fireEvent.click(chip(container, 5, (sheet.items[5]!.answer + 2) % 5)); // row 6 wrong
    expect(chip(container, 1, (sheet.items[1]!.answer + 1) % 5).getAttribute('aria-pressed')).toBe('false');
    expect(container.querySelector('[data-review]')).toBeNull();
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 0 });

    act(() => {
      vi.advanceTimersByTime((EXAM_SECONDS + 1) * 1000);
    });
    expect(confirm).not.toHaveBeenCalled();
    expect(container.querySelector('[data-finished]')).not.toBeNull();
    expect(readTestScore(TEST_ID)).toEqual({ correct: 2, total: EXAM_ITEMS });
    expect(container.querySelectorAll('[aria-label="Review"]')).toHaveLength(EXAM_ITEMS);
    // Keys after the end change nothing and the clock has stopped.
    key('3');
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(readTestScore(TEST_ID)).toEqual({ correct: 2, total: EXAM_ITEMS });
  });

  it('manual submit with blanks asks first; cancelling keeps the sheet', () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    const { container } = render(<Pro1DeviationTest />);
    fireEvent.click(screen.getByText('เริ่มสอบ'));
    key('0');
    fireEvent.click(within(container.querySelector('header')!).getByText('ส่งคำตอบ'));
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-sheet]')).not.toBeNull();
    fireEvent.click(within(container.querySelector('header')!).getByText('ส่งคำตอบ'));
    expect(container.querySelector('[data-finished]')).not.toBeNull();
    expect(readTestScore(TEST_ID).total).toBe(EXAM_ITEMS);
  });
});

describe('Part (simulation)', () => {
  it('time-out: onFinish once, review stays rendered, timers stop, keys ignored', () => {
    fakeClock();
    const onFinish = vi.fn<(r: PartResult) => void>();
    const { container } = render(<DeviationPart seed={99} mode="simulation" onFinish={onFinish} />);
    const sheet = examSheet(99);
    expect(rows(container)).toHaveLength(EXAM_ITEMS);
    expect(container.querySelector('[aria-label="Back to home"]')?.hasAttribute('disabled')).toBe(true);
    key(String(sheet.items[0]!.answer));
    key(String((sheet.items[1]!.answer + 1) % 5));
    act(() => {
      vi.advanceTimersByTime((EXAM_SECONDS + 1) * 1000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    const r = onFinish.mock.calls[0]![0];
    expect(r).toMatchObject({ partId: 'deviation', total: EXAM_ITEMS, right: 1, wrong: 1, blank: EXAM_ITEMS - 2, k: 5, elapsedSec: EXAM_SECONDS });
    expect(container.querySelectorAll('[aria-label="Review"]')).toHaveLength(EXAM_ITEMS);
    expect(container.textContent).toContain('เฉลยทีละข้อ');
    // No score card in the simulation, and no submit button any more.
    expect(container.textContent).not.toContain('ความแม่นในข้อที่ทำ');
    expect(within(container).queryByText('ส่งคำตอบ')).toBeNull();
    key('2');
    act(() => {
      vi.advanceTimersByTime(120_000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 0 });
  });

  it('submit: onFinish once and the review is rendered', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const onFinish = vi.fn();
    const { container } = render(<DeviationPart seed={7} mode="simulation" onFinish={onFinish} />);
    fireEvent.click(within(container.querySelector('header')!).getByText('ส่งคำตอบ'));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]![0].blank).toBe(EXAM_ITEMS);
    expect(container.querySelectorAll('[aria-label="Review"]')).toHaveLength(EXAM_ITEMS);
  });

  it('practice mode Part finishes once at its level', () => {
    const onFinish = vi.fn();
    const { container } = render(<DeviationPart seed={7} mode="practice" level="hard" onFinish={onFinish} />);
    expect(rows(container)).toHaveLength(LEVELS.hard.practiceItems);
    key('1');
    fireEvent.click(screen.getByText('จบชุดฝึก'));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]![0].total).toBe(LEVELS.hard.practiceItems);
  });
});

describe('PDF', () => {
  it('prints every row and an answer key', () => {
    const sheet = examSheet(SEED);
    const html = sheetHtml(sheet);
    expect(html.match(/data-pdf-row=/g)).toHaveLength(EXAM_ITEMS);
    expect(html).toContain('ANSWER KEY');
    expect(html).toContain(sheet.items[0]!.right.name.replace(/&/g, '&amp;'));
  });
});
