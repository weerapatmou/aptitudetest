import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import { CubeAssemblyPart, MockCubeAssemblyTest, SEED_KEY, SETTINGS_KEY, SOURCE, sanitizeSettings } from '..';
import { generateSession } from '../generate';
import { sheetHtml } from '../exportPdf';

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
const TEST_ID = 'mock-cube-assembly';
type Fakeable = 'setInterval' | 'clearInterval' | 'setTimeout' | 'clearTimeout' | 'Date' | 'performance';
const FAKE = { toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] as Fakeable[] };

const choice = (c: HTMLElement, l: string) => within(c.querySelector('[id^="q-"]') as HTMLElement).getByLabelText(`Choice ${l}`);
const pressed = (c: HTMLElement) => LETTERS.filter((l) => choice(c, l).getAttribute('aria-pressed') === 'true');
const lastSeed = () => JSON.parse(window.localStorage.getItem(SEED_KEY)!) as number;

beforeEach(() => window.localStorage.clear());
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('3D Spatial (cube assembly) — setup', () => {
  it('loads with old or garbage settings; names both sources; 15:00 by default', () => {
    window.localStorage.setItem(SETTINGS_KEY, '{"level":"insane","count":99');
    const { container } = render(<MockCubeAssemblyTest />);
    expect(container.textContent).toMatch(/3D Spatial/);
    expect(container.textContent).toMatch(/14 ข้อ · 15 นาที/);
    expect(container.textContent).toContain(SOURCE);
    expect(SOURCE).toMatch(/รีวิว/);
    expect(SOURCE).toMatch(/Mock/);
    expect(within(container).getByText('PRO 1')).toBeTruthy();
    expect(sanitizeSettings({ level: 'hard', clock: 'booklet' })).toEqual({ level: 'hard', clock: 'booklet' });
    expect(sanitizeSettings({ level: 7, clock: 'x' })).toEqual({ level: 'normal', clock: 'pro1' });
    expect(sanitizeSettings('x')).toEqual({ level: 'normal', clock: 'pro1' });
    expect(sanitizeSettings(null)).toEqual({ level: 'normal', clock: 'pro1' });
  });

  it('the 12:00 clock is offered and remembered', () => {
    const { container, unmount } = render(<MockCubeAssemblyTest />);
    fireEvent.click(within(container).getByRole('radio', { name: /12:00/ }));
    expect(container.textContent).toMatch(/14 ข้อ · 12 นาที/);
    unmount();
    const again = render(<MockCubeAssemblyTest />);
    expect(again.container.textContent).toMatch(/14 ข้อ · 12 นาที/);
  });

  it('the PDF sheet has every item, 7 drawings each, and an answer key', () => {
    const items = generateSession(5, 14, 'pro1');
    const html = sheetHtml(items);
    expect(html.match(/class="question"/g)).toHaveLength(14);
    expect(html).toMatch(/ANSWER KEY/);
    expect(html.match(/<svg/g)!.length).toBe(14 * 7);
  });
});

describe('3D Spatial (cube assembly) — practice', () => {
  it('a pick is checked at once with a teaching review (count table, marks), locked, reported once', () => {
    const { container } = render(<MockCubeAssemblyTest />);
    fireEvent.click(within(container).getByRole('radio', { name: 'ง่าย' }));
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    const items = generateSession(lastSeed(), 14, 'easy');
    expect(container.querySelector('[data-review]')).toBeNull();
    // Easy shows how parts 1 and 2 were turned.
    expect(container.textContent).toMatch(/วางตามจริง/);
    const wrong = (items[0]!.correctIndex + 1) % 5;
    fireEvent.click(choice(container, LETTERS[wrong]!));
    const review = container.querySelector('[data-review]') as HTMLElement;
    expect(review).not.toBeNull();
    expect(review.textContent).toMatch(new RegExp(`เฉลย\\s*${LETTERS[items[0]!.correctIndex]}`));
    expect(review.textContent).toMatch(/ยังไม่ถูก/);
    expect(review.querySelector('[data-count-table]')!.textContent).toMatch(/ชิ้นที่ 3 ต้องมี/);
    expect(container.querySelectorAll('[data-mark]').length).toBeGreaterThan(0);
    fireEvent.click(choice(container, LETTERS[items[0]!.correctIndex]!));
    expect(pressed(container)).toEqual([LETTERS[wrong]]);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 1 });

    fireEvent.keyDown(window, { key: 'Enter' });
    expect(container.textContent).toMatch(/ข้อ\s*2\s*\/\s*14/);
    fireEvent.keyDown(window, { key: LETTERS[items[1]!.correctIndex]!.toLowerCase() });
    expect(container.querySelector('[data-review]')!.textContent).toMatch(/ถูกต้อง/);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });
  });

  it('the review has the assembly animation and a draggable 3D view', () => {
    const { container } = render(<MockCubeAssemblyTest />);
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    fireEvent.keyDown(window, { key: '5' });
    const review = container.querySelector('[data-review]') as HTMLElement;
    expect(within(review).getByLabelText('Assembly animation')).toBeTruthy();
    fireEvent.click(within(review).getByRole('tab', { name: 'ลากหมุนเอง' }));
    const drag = review.querySelector('[data-drag-view]') as HTMLElement;
    const before = drag.innerHTML;
    fireEvent.pointerDown(drag, { clientX: 10, clientY: 10, pointerId: 1 });
    fireEvent.pointerMove(drag, { clientX: 60, clientY: 30, pointerId: 1 });
    fireEvent.pointerUp(drag, { pointerId: 1 });
    expect(drag.innerHTML).not.toBe(before);
  });
});

describe('3D Spatial (cube assembly) — exam', () => {
  it('14 items on a 15-minute clock at the Pro 1 level; no feedback until submit; then summary and full review', () => {
    const { container } = render(<MockCubeAssemblyTest />);
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    const items = generateSession(lastSeed(), 14, 'pro1');
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toMatch(/15:00/);
    expect(within(container).getAllByRole('button', { name: /ไปข้อ/ })).toHaveLength(14);

    fireEvent.click(choice(container, LETTERS[(items[0]!.correctIndex + 1) % 5]!));
    fireEvent.click(choice(container, LETTERS[items[0]!.correctIndex]!)); // change of mind
    expect(pressed(container)).toEqual([LETTERS[items[0]!.correctIndex]]);
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: String(((items[1]!.correctIndex + 2) % 5) + 1) });
    expect(pressed(container)).toEqual([LETTERS[(items[1]!.correctIndex + 2) % 5]]);
    expect(container.querySelector('[data-review]')).toBeNull();
    expect(container.textContent).not.toMatch(/เฉลย/);

    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(container.textContent).toMatch(/ผลลัพธ์/);
    expect(container.querySelectorAll('[data-review]')).toHaveLength(14);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 14 });
  });

  it('the 12:00 exam runs the booklet set and auto-submits at time-out without asking', () => {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({ level: 'normal', clock: 'booklet' }));
    vi.useFakeTimers(FAKE);
    const { container } = render(<MockCubeAssemblyTest />);
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    const items = generateSession(lastSeed(), 14, 'booklet');
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toMatch(/12:00/);
    fireEvent.click(choice(container, LETTERS[items[0]!.correctIndex]!));
    const confirm = vi.spyOn(window, 'confirm');
    act(() => {
      vi.advanceTimersByTime(12 * 60 * 1000 + 500);
    });
    expect(confirm).not.toHaveBeenCalled();
    expect(container.querySelector('[data-finished]')).not.toBeNull();
    expect(container.querySelectorAll('[data-review]')).toHaveLength(14);
    expect(container.textContent).toMatch(/ข้อสอบจริงเฉลี่ย 51 วินาที/);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 14 });
  });
});

describe('3D Spatial (cube assembly) — Part (Pro 1 simulation)', () => {
  it('real count and time at the Pro 1 level; onFinish once on submit; review stays; clock stops', () => {
    vi.useFakeTimers(FAKE);
    const onFinish = vi.fn();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const { container } = render(<CubeAssemblyPart seed={77} mode="simulation" onFinish={onFinish} />);
    const items = generateSession(77, 14, 'pro1');
    expect(within(container).queryByLabelText('Back to home')).toHaveProperty('disabled', true);
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toMatch(/15:00/);
    fireEvent.click(choice(container, LETTERS[items[0]!.correctIndex]!));
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(onFinish).toHaveBeenCalledTimes(1);
    const r = onFinish.mock.calls[0]![0];
    expect(r).toMatchObject({ partId: 'cube-3d', total: 14, right: 1, wrong: 0, blank: 13, k: 5 });
    expect(r.elapsedSec).toBeGreaterThanOrEqual(29);
    expect(container.querySelectorAll('[data-review]')).toHaveLength(14);
    expect(container.textContent).not.toMatch(/ผลลัพธ์/);
    const clock = within(container).getByLabelText('เวลาที่เหลือ').textContent;
    act(() => {
      vi.advanceTimersByTime(20 * 60 * 1000);
    });
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toBe(clock);
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 0 });
  });

  it('time-out finishes once and shows the review; keys do nothing after', () => {
    vi.useFakeTimers(FAKE);
    const onFinish = vi.fn();
    const { container } = render(<CubeAssemblyPart seed={78} mode="simulation" onFinish={onFinish} />);
    act(() => {
      vi.advanceTimersByTime(15 * 60 * 1000 + 300);
    });
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]![0]).toMatchObject({ total: 14, blank: 14, elapsedSec: 900 });
    expect(container.querySelectorAll('[data-review]')).toHaveLength(14);
    fireEvent.keyDown(window, { key: 'a' });
    expect(onFinish).toHaveBeenCalledTimes(1);
  });
});
