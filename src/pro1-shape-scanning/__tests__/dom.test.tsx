import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import type { PartResult } from '@/pro1';
import { Pro1ShapeScanningTest, ShapeScanningPart, sanitizeSettings } from '..';
import { generateSession } from '../generate';
import type { Item } from '../types';

const TEST_ID = 'pro1-shape-scanning';
const RANDOM = 0.123456;
const SEED = (RANDOM * 1e9) | 0; // what randomSeed() returns under the mock
const FAKE: Parameters<typeof vi.useFakeTimers>[0] = { toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] };

const choice = (c: HTMLElement, letter: string) => within(c).getByLabelText(`ตัวเลือก ${letter}`);
const wrongIndex = (it: Item) => (it.answer + 1) % 5;
const key = (k: string) => fireEvent.keyDown(window, { key: k });

beforeEach(() => {
  window.localStorage.clear();
  vi.spyOn(Math, 'random').mockReturnValue(RANDOM);
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Shape Scanning — practice', () => {
  it('in order only; each answer is checked, explained and reported once; review at the end', () => {
    const { container } = render(<Pro1ShapeScanningTest />);
    fireEvent.click(within(container).getByRole('radio', { name: 'ง่าย' }));
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    const s = generateSession(SEED, 'easy');
    const [i0, i1] = s.items as [Item, Item];

    expect(container.textContent).toMatch(/ข้อ 1\/40/);
    expect(container.textContent).toMatch(/ห้ามข้ามข้อ/);
    expect(container.querySelectorAll('[role="group"] button')).toHaveLength(5);
    expect(within(container).queryByLabelText('เวลาที่เหลือ')).toBeNull(); // no countdown in practice

    fireEvent.click(choice(container, i0.choices[i0.answer]!.letter));
    expect(container.textContent).toMatch(/ถูกต้อง/);
    // Locked while the feedback shows.
    fireEvent.click(choice(container, i0.choices[wrongIndex(i0)]!.letter));
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 1 });

    key('Enter');
    expect(container.textContent).toMatch(/ข้อ 2\/40/);
    // Keyboard: the letter itself answers.
    key(i1.choices[wrongIndex(i1)]!.letter.toLowerCase());
    expect(container.textContent).toMatch(new RegExp(`ยังไม่ถูก — เฉลย ${i1.choices[i1.answer]!.letter}`));
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });

    key('Enter');
    fireEvent.click(within(container).getByText('จบการฝึก'));
    expect(within(container).getByTestId('review')).toBeTruthy();
    expect(container.textContent).toMatch(/ถูก\s*1/);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });
  });

  it('old or garbage settings load without crashing', () => {
    expect(sanitizeSettings(null)).toEqual({ level: 'normal' });
    expect(sanitizeSettings('x')).toEqual({ level: 'normal' });
    expect(sanitizeSettings({ level: 'expert', count: 9 })).toEqual({ level: 'normal' });
    expect(sanitizeSettings({ level: 'hard' })).toEqual({ level: 'hard' });
    window.localStorage.setItem('pro1ShapeScanning:settings', '{"level":42,"mode":"exam"}');
    window.localStorage.setItem('pro1ShapeScanning:lastSeed', '"garbage"');
    const { container } = render(<Pro1ShapeScanningTest />);
    expect(within(container).getByRole('radio', { name: 'ระดับ Pro 1' }).getAttribute('aria-checked')).toBe('true');
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    expect(container.textContent).toMatch(/ข้อ 1\/40/);
  });
});

describe('Shape Scanning — exam', () => {
  it('40 items, 6 min, no feedback; next target at once; auto-submits at 0:00 and reports once', () => {
    vi.useFakeTimers(FAKE);
    const { container } = render(<Pro1ShapeScanningTest />);
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    const s = generateSession(SEED, 'normal');
    expect(container.textContent).toMatch(/0\/40/);
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toBe('6:00');

    const items = s.items;
    fireEvent.click(choice(container, items[0]!.choices[items[0]!.answer]!.letter)); // right
    expect(container.textContent).not.toMatch(/ถูกต้อง|ยังไม่ถูก/);
    expect(container.textContent).toMatch(/ข้อ 2\/40/);
    key(String(wrongIndex(items[1]!) + 1)); // wrong, by position key
    key(String(items[2]!.answer + 1)); // right
    expect(container.textContent).toMatch(/ข้อ 4\/40/);
    expect(container.textContent).toMatch(/3\/40/);
    // No way back: no previous / item-jump controls while running.
    expect([...container.querySelectorAll('button')].some((b) => /ข้อก่อน|ย้อน/.test(b.textContent ?? ''))).toBe(false);
    expect(within(container).queryByLabelText('ข้อ 1')).toBeNull();

    act(() => {
      vi.advanceTimersByTime(361_000);
    });
    expect(within(container).getByTestId('review')).toBeTruthy();
    expect(container.textContent).toMatch(/ผลลัพธ์/);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 2, total: 40 });
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(readTestScore(TEST_ID)).toEqual({ correct: 2, total: 40 });
  });

  it('the page changes after item 10', () => {
    const { container } = render(<Pro1ShapeScanningTest />);
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    const s = generateSession(SEED, 'normal');
    expect(container.querySelector('svg[data-page]')!.getAttribute('data-page')).toBe('0');
    for (let i = 0; i < 10; i++) key(String(s.items[i]!.answer + 1));
    expect(container.querySelector('svg[data-page]')!.getAttribute('data-page')).toBe('1');
    expect(container.textContent).toMatch(/หน้า 2\/4/);
  });
});

describe('Shape Scanning — Part (simulation)', () => {
  it('calls onFinish once at time-out, stops, and shows the review', () => {
    vi.useFakeTimers(FAKE);
    const onFinish = vi.fn<(r: PartResult) => void>();
    const { container } = render(<ShapeScanningPart seed={777} mode="simulation" onFinish={onFinish} />);
    const s = generateSession(777, 'normal');
    expect(container.textContent).toMatch(/0\/40/);
    expect(within(container).queryByLabelText('Back to home')!.hasAttribute('disabled')).toBe(true);
    key(String(s.items[0]!.answer + 1));
    key(String(wrongIndex(s.items[1]!) + 1));
    act(() => {
      vi.advanceTimersByTime(361_000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    const r = onFinish.mock.calls[0]![0];
    expect(r.partId).toBe('shape-scanning');
    expect([r.total, r.right, r.wrong, r.blank, r.k]).toEqual([40, 1, 1, 38, 5]);
    expect(r.elapsedSec).toBe(360);
    expect(within(container).getByTestId('review')).toBeTruthy();
    expect(within(container).getByTestId('review-item')).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(readTestScore(TEST_ID).total).toBe(0); // the simulation host reports, not the part
  });

  it('calls onFinish once on submit and after the last answer', () => {
    const onFinish = vi.fn();
    const { container } = render(<ShapeScanningPart seed={99} mode="simulation" onFinish={onFinish} />);
    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(within(container).getByTestId('review')).toBeTruthy();
    cleanup();

    const onFinish2 = vi.fn<(r: PartResult) => void>();
    const s = generateSession(5, 'normal');
    const v = render(<ShapeScanningPart seed={5} mode="simulation" onFinish={onFinish2} />);
    for (const it of s.items) key(String(it.answer + 1));
    expect(onFinish2).toHaveBeenCalledTimes(1);
    expect(onFinish2.mock.calls[0]![0].right).toBe(40);
    expect(within(v.container).getByTestId('review')).toBeTruthy();
  });
});
