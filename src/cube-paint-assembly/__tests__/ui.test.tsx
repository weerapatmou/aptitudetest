import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import { CubePaintAssemblyTest, PaintRun, SEED_KEY, SETTINGS_KEY, SOURCE, sanitizeSettings } from '..';
import { generateSession } from '../generate';
import { sheetHtml } from '../exportPdf';

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const TEST_ID = 'cube-paint-assembly';
type Fakeable = 'setInterval' | 'clearInterval' | 'setTimeout' | 'clearTimeout' | 'Date' | 'performance';
const FAKE = { toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] as Fakeable[] };

const choice = (c: HTMLElement, l: string) => within(c.querySelector('[id^="q-"]') as HTMLElement).getByLabelText(`Choice ${l}`);
const pressed = (c: HTMLElement) => LETTERS.filter((l) => choice(c, l).getAttribute('aria-pressed') === 'true');
const lastSeed = () => JSON.parse(window.localStorage.getItem(SEED_KEY)!) as number;
/** The run is built after the first paint: let the build timer fire. */
const build = () =>
  act(() => {
    vi.advanceTimersByTime(100);
  });

beforeEach(() => window.localStorage.clear());
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Cube Assembly · Painted — setup', () => {
  it('loads with old or garbage settings; extra-practice pill, source, levels ง่าย/ปกติ/ยาก, 14 items in 15:00', () => {
    window.localStorage.setItem(SETTINGS_KEY, '{"level":"insane","count":99');
    const { container } = render(<CubePaintAssemblyTest />);
    expect(container.textContent).toMatch(/Cube Assembly · Painted/);
    expect(container.textContent).toMatch(/14 ข้อ · 15 นาที/);
    expect(container.textContent).toContain(SOURCE);
    expect(within(container).getByText('ฝึกเพิ่ม')).toBeTruthy();
    expect(container.textContent).not.toMatch(/Pro 1 ·/);
    for (const l of ['ง่าย', 'ปกติ', 'ยาก']) expect(within(container).getByRole('radio', { name: l })).toBeTruthy();
    expect(within(container).getByRole('radio', { name: 'ปกติ' }).getAttribute('aria-checked')).toBe('true');
    expect(sanitizeSettings({ level: 'hard' })).toEqual({ level: 'hard' });
    expect(sanitizeSettings({ level: 7 })).toEqual({ level: 'normal' });
    expect(sanitizeSettings('x')).toEqual({ level: 'normal' });
    expect(sanitizeSettings(null)).toEqual({ level: 'normal' });
  });

  it('the PDF sheet has every item, 6 drawings each, and an answer key', () => {
    const items = generateSession(5, 4, 'normal');
    const html = sheetHtml(items);
    expect(html.match(/class="question"/g)).toHaveLength(4);
    expect(html).toMatch(/ANSWER KEY/);
    expect(html.match(/<svg/g)!.length).toBe(4 * 6);
  });
});

describe('Cube Assembly · Painted — practice', () => {
  it('10 items; a pick is checked at once with a teaching review, locked, reported once; Enter moves on; level remembered', () => {
    vi.useFakeTimers(FAKE);
    const { container, unmount } = render(<CubePaintAssemblyTest />);
    fireEvent.click(within(container).getByRole('radio', { name: 'ง่าย' }));
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    expect(container.querySelector('[data-preparing]')).not.toBeNull();
    build();
    const items = generateSession(lastSeed(), 10, 'easy');
    expect(container.textContent).toMatch(/ข้อ\s*1\s*\/\s*10/);
    expect(container.querySelector('[data-review]')).toBeNull();
    const wrong = (items[0]!.correctIndex + 1) % 4;
    fireEvent.click(choice(container, LETTERS[wrong]!));
    const review = container.querySelector('[data-review]') as HTMLElement;
    expect(review).not.toBeNull();
    expect(review.textContent).toMatch(new RegExp(`เฉลย\\s*${LETTERS[items[0]!.correctIndex]}`));
    expect(review.textContent).toMatch(/ยังไม่ถูก/);
    expect(review.querySelector('[data-count-table]')!.textContent).toMatch(/27 −/);
    expect(review.querySelectorAll('li')).toHaveLength(4);
    fireEvent.click(choice(container, LETTERS[items[0]!.correctIndex]!));
    expect(pressed(container)).toEqual([LETTERS[wrong]]);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 1 });

    fireEvent.keyDown(window, { key: 'Enter' });
    expect(container.textContent).toMatch(/ข้อ\s*2\s*\/\s*10/);
    fireEvent.keyDown(window, { key: String(items[1]!.correctIndex + 1) });
    expect(container.querySelector('[data-review]')!.textContent).toMatch(/ถูกต้อง/);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });
    unmount();
    const again = render(<CubePaintAssemblyTest />);
    expect(within(again.container).getByRole('radio', { name: 'ง่าย' }).getAttribute('aria-checked')).toBe('true');
  });

  it('the practice review has the assembly animation and a draggable 3D view with a pull-apart slider', () => {
    vi.useFakeTimers(FAKE);
    const { container } = render(<CubePaintAssemblyTest />);
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    build();
    fireEvent.keyDown(window, { key: '4' });
    const review = container.querySelector('[data-review]') as HTMLElement;
    expect(within(review).getByLabelText('Assembly animation')).toBeTruthy();
    fireEvent.click(within(review).getByRole('tab', { name: 'ลากหมุนเอง' }));
    expect(within(review).getByLabelText('Pull parts apart')).toBeTruthy();
    const drag = review.querySelector('[data-drag-view]') as HTMLElement;
    const before = drag.innerHTML;
    fireEvent.pointerDown(drag, { clientX: 10, clientY: 10, pointerId: 1 });
    fireEvent.pointerMove(drag, { clientX: 60, clientY: 30, pointerId: 1 });
    fireEvent.pointerUp(drag, { pointerId: 1 });
    expect(drag.innerHTML).not.toBe(before);
  });
});

describe('Cube Assembly · Painted — exam', () => {
  it('14 items on a 15-minute clock; keys A–D / 1–4; no feedback until submit; then summary (k = 4) and a review without animation', () => {
    vi.useFakeTimers(FAKE);
    const { container } = render(<CubePaintAssemblyTest />);
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    build();
    const items = generateSession(lastSeed(), 14, 'normal');
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toMatch(/15:00/);
    expect(within(container).getAllByRole('button', { name: /ไปข้อ/ })).toHaveLength(14);

    fireEvent.click(choice(container, LETTERS[(items[0]!.correctIndex + 1) % 4]!));
    fireEvent.click(choice(container, LETTERS[items[0]!.correctIndex]!)); // change of mind
    expect(pressed(container)).toEqual([LETTERS[items[0]!.correctIndex]]);
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: LETTERS[(items[1]!.correctIndex + 2) % 4]!.toLowerCase() });
    expect(pressed(container)).toEqual([LETTERS[(items[1]!.correctIndex + 2) % 4]]);
    fireEvent.keyDown(window, { key: 'e' }); // not an option key
    expect(pressed(container)).toEqual([LETTERS[(items[1]!.correctIndex + 2) % 4]]);
    expect(container.querySelector('[data-review]')).toBeNull();
    expect(container.textContent).not.toMatch(/เฉลย/);

    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(container.textContent).toMatch(/ผลลัพธ์/);
    expect(container.textContent).toMatch(/ผิดหัก 1\/3/);
    expect(container.querySelectorAll('[data-review]')).toHaveLength(14);
    expect(container.querySelector('[aria-label="Assembly animation"]')).toBeNull();
    expect(container.querySelectorAll('[data-drag-view]')).toHaveLength(14);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 14 });
  });

  it('auto-submits at 15:00 without asking; onFinish once; the clock stops', () => {
    vi.useFakeTimers(FAKE);
    const items = generateSession(78, 14, 'normal');
    const onFinish = vi.fn();
    const confirm = vi.spyOn(window, 'confirm');
    const { container } = render(<PaintRun items={items} limitSec={900} badge="สอบ" onFinish={onFinish} />);
    fireEvent.click(choice(container, LETTERS[items[0]!.correctIndex]!));
    act(() => {
      vi.advanceTimersByTime(15 * 60 * 1000 + 300);
    });
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(confirm).not.toHaveBeenCalled();
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]![0]).toMatchObject({ total: 14, right: 1, wrong: 0, blank: 13, elapsedSec: 900, k: 4 });
    expect(container.querySelector('[data-finished]')).not.toBeNull();
    expect(container.querySelectorAll('[data-review]')).toHaveLength(14);
    fireEvent.keyDown(window, { key: 'a' });
    expect(onFinish).toHaveBeenCalledTimes(1);
  });
});
