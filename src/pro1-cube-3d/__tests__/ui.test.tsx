import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import { Cube3dPart, Pro1Cube3dTest, SEED_KEY, SETTINGS_KEY, sanitizeSettings } from '..';
import { generateSession } from '../generate';
import { sheetHtml } from '../exportPdf';

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const TEST_ID = 'pro1-cube-3d';
const FAKE = { toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] as ('setInterval' | 'clearInterval' | 'setTimeout' | 'clearTimeout' | 'Date' | 'performance')[] };

const choice = (c: HTMLElement, l: string) => within(c.querySelector('[id^="q-"]') as HTMLElement).getByLabelText(`Choice ${l}`);
const pressed = (c: HTMLElement) => LETTERS.filter((l) => choice(c, l).getAttribute('aria-pressed') === 'true');
const lastSeed = () => JSON.parse(window.localStorage.getItem(SEED_KEY)!) as number;

beforeEach(() => window.localStorage.clear());
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Pro 1 · 3D Cube — setup', () => {
  it('loads with old or garbage settings', () => {
    window.localStorage.setItem(SETTINGS_KEY, '{"level":"insane","count":99');
    const { container } = render(<Pro1Cube3dTest />);
    expect(container.textContent).toMatch(/3D Cube/);
    expect(container.textContent).toMatch(/14 ข้อ · 15 นาที/);
    expect(sanitizeSettings({ level: 'hard' })).toEqual({ level: 'hard' });
    expect(sanitizeSettings({ level: 7 })).toEqual({ level: 'normal' });
    expect(sanitizeSettings('x')).toEqual({ level: 'normal' });
    expect(sanitizeSettings(null)).toEqual({ level: 'normal' });
  });

  it('the PDF sheet has every item and an answer key', () => {
    const items = generateSession(5, 14, 'normal');
    const html = sheetHtml(items);
    expect(html.match(/class="question"/g)).toHaveLength(14);
    expect(html).toMatch(/ANSWER KEY/);
    expect(html.match(/<svg/g)!.length).toBe(14 * 6);
  });
});

describe('Pro 1 · 3D Cube — practice', () => {
  it('a pick is checked at once with a teaching review, locked, reported once', () => {
    const { container } = render(<Pro1Cube3dTest />);
    fireEvent.click(within(container).getByRole('radio', { name: 'ง่าย' }));
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    const items = generateSession(lastSeed(), 14, 'easy');
    expect(container.querySelector('[data-review]')).toBeNull();
    const wrong = (items[0]!.correctIndex + 1) % 4;
    fireEvent.click(choice(container, LETTERS[wrong]!));
    const review = container.querySelector('[data-review]') as HTMLElement;
    expect(review).not.toBeNull();
    expect(review.textContent).toMatch(new RegExp(`เฉลย\\s*${LETTERS[items[0]!.correctIndex]}`));
    expect(review.textContent).toMatch(/ยังไม่ถูก/);
    // Distractor faults are marked on the cards.
    expect(container.querySelectorAll('[data-mark]').length).toBeGreaterThan(0);
    fireEvent.click(choice(container, LETTERS[items[0]!.correctIndex]!));
    expect(pressed(container)).toEqual([LETTERS[wrong]]);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 1 });

    // Next item via keyboard: Enter, then pick with a letter key.
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(container.textContent).toMatch(/ข้อ\s*2\s*\/\s*14/);
    fireEvent.keyDown(window, { key: LETTERS[items[1]!.correctIndex]!.toLowerCase() });
    expect(container.querySelector('[data-review]')!.textContent).toMatch(/ถูกต้อง/);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });
  });
});

describe('Pro 1 · 3D Cube — exam', () => {
  it('14 items on a 15-minute clock, no feedback until submit, then summary and full review', () => {
    const { container } = render(<Pro1Cube3dTest />);
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    const items = generateSession(lastSeed(), 14, 'normal');
    expect(items).toHaveLength(14);
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toMatch(/15:00/);
    expect(within(container).getAllByRole('button', { name: /ไปข้อ/ })).toHaveLength(14);

    fireEvent.click(choice(container, LETTERS[(items[0]!.correctIndex + 1) % 4]!));
    fireEvent.click(choice(container, LETTERS[items[0]!.correctIndex]!)); // change of mind
    expect(pressed(container)).toEqual([LETTERS[items[0]!.correctIndex]]);
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: String(((items[1]!.correctIndex + 2) % 4) + 1) }); // wrong, by number key
    expect(pressed(container)).toEqual([LETTERS[(items[1]!.correctIndex + 2) % 4]]);
    expect(container.querySelector('[data-review]')).toBeNull();
    expect(container.textContent).not.toMatch(/เฉลย/);

    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(container.textContent).toMatch(/ผลลัพธ์/);
    expect(container.querySelectorAll('[data-review]')).toHaveLength(14);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 14 });
  });

  it('auto-submits at time-out without asking', () => {
    vi.useFakeTimers(FAKE);
    const { container } = render(<Pro1Cube3dTest />);
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    const confirm = vi.spyOn(window, 'confirm');
    act(() => {
      vi.advanceTimersByTime(15 * 60 * 1000 + 500);
    });
    expect(confirm).not.toHaveBeenCalled();
    expect(container.querySelector('[data-finished]')).not.toBeNull();
    expect(container.querySelectorAll('[data-review]')).toHaveLength(14);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 14 });
  });
});

describe('Pro 1 · 3D Cube — Part (simulation)', () => {
  it('real count and time at normal; onFinish once on submit; review stays rendered; clock stops', () => {
    vi.useFakeTimers(FAKE);
    const onFinish = vi.fn();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const { container } = render(<Cube3dPart seed={77} mode="simulation" onFinish={onFinish} />);
    const items = generateSession(77, 14, 'normal');
    expect(within(container).queryByLabelText('Back to home')).toHaveProperty('disabled', true);
    fireEvent.click(choice(container, LETTERS[items[0]!.correctIndex]!));
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(onFinish).toHaveBeenCalledTimes(1);
    const r = onFinish.mock.calls[0]![0];
    expect(r).toMatchObject({ partId: 'cube-3d', total: 14, right: 1, wrong: 0, blank: 13, k: 4 });
    expect(r.elapsedSec).toBeGreaterThanOrEqual(29);
    expect(container.querySelectorAll('[data-review]')).toHaveLength(14);
    expect(container.textContent).not.toMatch(/ผลลัพธ์/); // no score card: the host shows it
    const clock = within(container).getByLabelText('เวลาที่เหลือ').textContent;
    act(() => {
      vi.advanceTimersByTime(20 * 60 * 1000);
    });
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toBe(clock);
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 0 }); // the simulation reports, not the part
  });

  it('time-out finishes once and shows the review', () => {
    vi.useFakeTimers(FAKE);
    const onFinish = vi.fn();
    const { container } = render(<Cube3dPart seed={78} mode="simulation" onFinish={onFinish} />);
    act(() => {
      vi.advanceTimersByTime(15 * 60 * 1000 + 300);
    });
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]![0]).toMatchObject({ total: 14, blank: 14, elapsedSec: 900 });
    expect(container.querySelectorAll('[data-review]')).toHaveLength(14);
    // Keys do nothing after finishing.
    fireEvent.keyDown(window, { key: 'a' });
    expect(onFinish).toHaveBeenCalledTimes(1);
  });
});
