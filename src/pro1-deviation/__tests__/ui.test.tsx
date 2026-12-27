import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import type { PartResult } from '@/pro1';
import { DeviationPart, Pro1DeviationTest, SETTINGS_KEY, TEST_ID, examSheet, practiceSheet, sanitizeSettings, seedSource } from '..';
import { EXAM_ITEMS, EXAM_SECONDS, LEVELS } from '../difficulty';
import { sheetHtml } from '../exportPdf';
import { keyToChoice } from '../Sheet';
import { SCALES, choiceOf, type Sheet } from '../types';

const SEED = 4711;
const fakeClock = () =>
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] });
const realNext = seedSource.next;

const rows = (c: HTMLElement) => c.querySelectorAll('[data-row]');
const activeRow = (c: HTMLElement) => Number(c.querySelector('[data-active]')?.getAttribute('data-row'));
const key = (k: string) => fireEvent.keyDown(window, { key: k });
const btn = (c: HTMLElement, i: number, L: string) => within(c).getByRole('button', { name: `ข้อ ${i + 1} ตอบ ${L}` });
const rightLetter = (s: Sheet, i: number) => SCALES[s.scale].letters[choiceOf(s.items[i]!.answer, s.scale)]!;
const wrongLetter = (s: Sheet, i: number) => {
  const L = SCALES[s.scale].letters;
  return L[(choiceOf(s.items[i]!.answer, s.scale) + 1) % L.length]!;
};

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
  it('old or garbage settings load safely; the scale is sanitised', () => {
    for (const raw of [null, 'x', 42, [], {}, { level: 'insane' }, { difficulty: 'hard', mode: 'exam' }, { scale: 'abc' }, { scale: 5 }])
      expect(sanitizeSettings(raw)).toEqual({ level: 'normal', scale: 'cbt' });
    expect(sanitizeSettings({ level: 'hard', extra: 1 })).toEqual({ level: 'hard', scale: 'cbt' });
    expect(sanitizeSettings({ level: 'easy', scale: 'paper' })).toEqual({ level: 'easy', scale: 'paper' });
    expect(sanitizeSettings({ level: 'easy', scale: 'PAPER' })).toEqual({ level: 'easy', scale: 'cbt' });
    window.localStorage.setItem(SETTINGS_KEY, '{"level":12,"scale":"x","junk":[1,2]}');
    render(<Pro1DeviationTest />);
    expect(screen.getByRole('radio', { name: 'ระดับ Pro 1' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('radio', { name: 'คอมพิวเตอร์ A–E' }).getAttribute('aria-checked')).toBe('true');
    window.localStorage.setItem(SETTINGS_KEY, 'not json');
    expect(() => render(<Pro1DeviationTest />)).not.toThrow();
  });

  it('the setup shows the no-skip rule and the eye-sweep tip; the paper scale persists and is used', () => {
    const { container } = render(<Pro1DeviationTest />);
    expect(container.textContent).toContain('ห้ามข้าม · ห้ามย้อน · ห้ามทด');
    expect(container.textContent).toContain('กวาดสายตาซ้าย–ขวา');
    fireEvent.click(screen.getByRole('radio', { name: 'สเกลกระดาษ A–F' }));
    expect(JSON.parse(window.localStorage.getItem(SETTINGS_KEY)!)).toMatchObject({ scale: 'paper' });
    fireEvent.click(screen.getByText('เริ่มฝึก'));
    expect(within(container.querySelector('[data-row="0"]') as HTMLElement).getAllByRole('button')).toHaveLength(6);
    expect(btn(container, 0, 'F').textContent).toBe('F5+');
    expect(JSON.parse(window.localStorage.getItem(SETTINGS_KEY)!)).toEqual({ level: 'normal', scale: 'paper' });
  });
});

describe('keys', () => {
  it('A–E / 1–5 on the computer scale, A–F / 1–6 on paper', () => {
    expect(['a', 'B', 'e', '1', '5'].map((k) => keyToChoice(k, 'cbt'))).toEqual([0, 1, 4, 0, 4]);
    expect(['f', '6', '0', 'z', 'Enter', 'ArrowUp'].map((k) => keyToChoice(k, 'cbt'))).toEqual([null, null, null, null, null, null]);
    expect(['f', 'F', '6'].map((k) => keyToChoice(k, 'paper'))).toEqual([5, 5, 5]);
    expect(keyToChoice('7', 'paper')).toBeNull();
  });
});

describe('practice', () => {
  it('in order only: feedback per row with marks, one report per row, answers final, review at the end', () => {
    const { container } = render(<Pro1DeviationTest />);
    fireEvent.click(screen.getByRole('radio', { name: 'ง่าย' }));
    fireEvent.click(screen.getByText('เริ่มฝึก'));
    const sheet = practiceSheet(SEED, 'easy');
    expect(rows(container)).toHaveLength(LEVELS.easy.practiceItems);
    expect(JSON.parse(window.localStorage.getItem(SETTINGS_KEY)!)).toEqual({ level: 'easy', scale: 'cbt' });
    expect(container.querySelector('[data-review]')).toBeNull();
    // Card format: captions and the 5-letter scale with hints.
    const row0 = container.querySelector('[data-row="0"]') as HTMLElement;
    expect(row0.textContent).toContain('LINE A');
    expect(row0.textContent).toContain('LINE B');
    expect(btn(container, 0, 'E').textContent).toBe('E4+');
    // Later rows can't be answered.
    expect(btn(container, 3, 'A').hasAttribute('disabled')).toBe(true);
    fireEvent.click(btn(container, 3, 'A'));
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 0 });

    key(rightLetter(sheet, 0).toLowerCase());
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 1 });
    expect(row0.querySelector('[data-review]')).not.toBeNull();
    expect(row0.textContent).toContain(`เฉลย ${rightLetter(sheet, 0)}`);
    expect(activeRow(container)).toBe(1);
    // Answers are final in practice; no arrows back.
    fireEvent.click(btn(container, 0, wrongLetter(sheet, 0)));
    key('ArrowUp');
    expect(activeRow(container)).toBe(1);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 1 });

    fireEvent.click(btn(container, 1, wrongLetter(sheet, 1)));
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
  it('47 rows, 6:00, keys answer in order with no going back, no feedback, auto-submit at 0 with one report', () => {
    fakeClock();
    const confirm = vi.spyOn(window, 'confirm');
    const { container } = render(<Pro1DeviationTest />);
    fireEvent.click(screen.getByText('เริ่มสอบ'));
    const sheet = examSheet(SEED);
    expect(rows(container)).toHaveLength(EXAM_ITEMS);
    expect(screen.getByLabelText('เวลาที่เหลือ').textContent).toBe('6:00');
    expect(container.textContent).toContain('ห้ามข้ามข้อ');

    key(rightLetter(sheet, 0)); // row 1 right, by letter
    expect(activeRow(container)).toBe(1);
    key(String(choiceOf(sheet.items[1]!.answer, 'cbt') + 1)); // row 2 right, by position number
    // No way back or forward without answering.
    for (const k of ['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'Delete']) key(k);
    expect(activeRow(container)).toBe(2);
    // Locked earlier row, disabled later row.
    expect(btn(container, 0, wrongLetter(sheet, 0)).hasAttribute('disabled')).toBe(true);
    expect(btn(container, 0, rightLetter(sheet, 0)).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(btn(container, 5, 'A'));
    expect(btn(container, 5, 'A').getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(btn(container, 2, wrongLetter(sheet, 2))); // row 3 wrong, by tap
    expect(activeRow(container)).toBe(3);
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
    key('c');
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(readTestScore(TEST_ID)).toEqual({ correct: 2, total: EXAM_ITEMS });
  });

  it('manual submit with blanks asks first; cancelling keeps the sheet', () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    const { container } = render(<Pro1DeviationTest />);
    fireEvent.click(screen.getByText('เริ่มสอบ'));
    key('a');
    fireEvent.click(within(container.querySelector('header')!).getByText('ส่งคำตอบ'));
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-sheet]')).not.toBeNull();
    fireEvent.click(within(container.querySelector('header')!).getByText('ส่งคำตอบ'));
    expect(container.querySelector('[data-finished]')).not.toBeNull();
    expect(readTestScore(TEST_ID).total).toBe(EXAM_ITEMS);
  });
});

describe('Part (simulation)', () => {
  it('time-out: onFinish once with k = 5, review stays rendered, timers stop, keys ignored', () => {
    fakeClock();
    // The page's paper choice must not reach the simulation.
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({ level: 'normal', scale: 'paper' }));
    const onFinish = vi.fn<(r: PartResult) => void>();
    const { container } = render(<DeviationPart seed={99} mode="simulation" onFinish={onFinish} />);
    const sheet = examSheet(99, 'cbt');
    expect(rows(container)).toHaveLength(EXAM_ITEMS);
    expect(within(container.querySelector('[data-row="0"]') as HTMLElement).getAllByRole('button')).toHaveLength(5);
    expect(container.querySelector('[aria-label="Back to home"]')?.hasAttribute('disabled')).toBe(true);
    key(rightLetter(sheet, 0));
    key(wrongLetter(sheet, 1));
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
    key('b');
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
    expect(onFinish.mock.calls[0]![0].k).toBe(5);
    expect(container.querySelectorAll('[aria-label="Review"]')).toHaveLength(EXAM_ITEMS);
  });

  it('practice mode Part finishes once at its level, on the computer scale', () => {
    const onFinish = vi.fn();
    const { container } = render(<DeviationPart seed={7} mode="practice" level="hard" onFinish={onFinish} />);
    expect(rows(container)).toHaveLength(LEVELS.hard.practiceItems);
    key('b');
    fireEvent.click(screen.getByText('จบชุดฝึก'));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]![0]).toMatchObject({ total: LEVELS.hard.practiceItems, k: 5, attempted: 1 });
  });
});

describe('PDF', () => {
  it('prints every row in LINE A / LINE B form with the scale, and a letter answer key', () => {
    const sheet = examSheet(SEED);
    const html = sheetHtml(sheet);
    expect(html.match(/data-pdf-row=/g)).toHaveLength(EXAM_ITEMS);
    expect(html).toContain('ANSWER KEY');
    expect(html).toContain('LINE A');
    expect(html).toContain(sheet.items[0]!.right.name);
    expect(html).toContain('4+');
    const paper = sheetHtml(examSheet(SEED, 'paper'));
    expect(paper).toContain('5+');
    expect(paper).toMatch(/ak-letter">F</);
  });
});
