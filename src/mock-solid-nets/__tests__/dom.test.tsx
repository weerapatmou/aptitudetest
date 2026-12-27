import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import type { PartResult } from '@/pro1';
import { MockSolidNetsTest, SolidNetsPart, sanitizeSeed, sanitizeSettings } from '..';
import { generateSession } from '../generate/item';

const TEST_ID = 'mock-solid-nets';
const RANDOM = 0.123456;
const SEED = (RANDOM * 1e9) | 0; // what randomSeed() returns under the mock
const FAKE: Parameters<typeof vi.useFakeTimers>[0] = {
  toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'],
};

const option = (c: HTMLElement, l: string) => within(c).getByLabelText(`ตัวเลือก ${l}`);
const L = ['A', 'B', 'C', 'D', 'E'];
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

describe('Solid Nets — practice', () => {
  it('each answer is checked at once with a review, locked, and reported once', () => {
    vi.useFakeTimers(FAKE); // keep the background generator from racing the test
    const { container } = render(<MockSolidNetsTest />);
    fireEvent.click(within(container).getByRole('radio', { name: 'ง่าย' }));
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    const items = generateSession('easy', SEED, 10);
    expect(container.textContent).toMatch(/ข้อ 1\s*\/ 10/);
    expect(within(container).queryByLabelText('เวลาที่เหลือ')).toBeNull(); // no countdown in practice
    expect(container.querySelectorAll('[data-option]')).toHaveLength(5);
    expect(container.querySelectorAll('[data-net-face]')).toHaveLength(items[0]!.net.faces.length);
    expect(container.textContent).not.toMatch(/เฉลย [A-E]/);

    const wrong = (items[0]!.correctIndex + 1) % 5;
    fireEvent.click(option(container, L[wrong]!));
    expect(container.textContent).toMatch(new RegExp(`ยังไม่ถูก — ตอบ ${L[wrong]} · เฉลย ${L[items[0]!.correctIndex]}`));
    // The review: one line per option, the fold replay, highlights on the net.
    expect(container.querySelectorAll('li button')).toHaveLength(5);
    expect(within(container).getByLabelText('การพับรูปคลี่เป็นทรงตัน')).toBeTruthy();
    expect(container.querySelectorAll('[data-hl-net]').length).toBeGreaterThan(0);
    // Locked.
    fireEvent.click(option(container, L[items[0]!.correctIndex]!));
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 1 });

    key('Enter');
    expect(container.textContent).toMatch(/ข้อ 2\s*\/ 10/);
    key(String(items[1]!.correctIndex + 1));
    expect(container.textContent).toMatch(/ถูกต้อง/);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });

    fireEvent.click(within(container).getByText('จบการฝึก'));
    expect(within(container).getByLabelText('เฉลยรายข้อ')).toBeTruthy();
    expect(container.textContent).toMatch(/ผลลัพธ์/);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });
  });

  it('old or garbage settings load without crashing', () => {
    expect(sanitizeSettings(null)).toEqual({ level: 'normal', lastMode: 'practice' });
    expect(sanitizeSettings('x')).toEqual({ level: 'normal', lastMode: 'practice' });
    expect(sanitizeSettings({ level: 'expert', lastMode: 3 })).toEqual({ level: 'normal', lastMode: 'practice' });
    expect(sanitizeSettings({ level: 'hard', lastMode: 'exam' })).toEqual({ level: 'hard', lastMode: 'exam' });
    expect(sanitizeSeed('abc')).toBeNull();
    expect(sanitizeSeed(-4)).toBeNull();
    expect(sanitizeSeed(12.7)).toBe(12);
    vi.useFakeTimers(FAKE);
    window.localStorage.setItem('mockSolidNets:settings', '{"level":42,"mode":"exam","count":"many"}');
    window.localStorage.setItem('mockSolidNets:lastSeed', '"garbage"');
    const { container } = render(<MockSolidNetsTest />);
    expect(container.textContent).toMatch(/ข้อสอบเก่า/);
    fireEvent.click(within(container).getByText('Replay'));
    expect(container.querySelectorAll('[data-option]')).toHaveLength(5);
  });
});

describe('Solid Nets — exam', () => {
  it('25 items, 8:00, no feedback, picking moves on; auto-submits at 0:00 and reports once', () => {
    vi.useFakeTimers(FAKE);
    const { container } = render(<MockSolidNetsTest />);
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    const items = generateSession('normal', SEED, 25);
    expect(container.textContent).toMatch(/ข้อ 1\s*\/ 25/);
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toBe('8:00');
    expect(container.querySelectorAll('[data-option]')).toHaveLength(5);

    fireEvent.click(option(container, L[items[0]!.correctIndex]!)); // right
    expect(container.textContent).not.toMatch(/ถูกต้อง|ยังไม่ถูก|เฉลย [A-E]/);
    expect(container.textContent).toMatch(/ข้อ 2\s*\/ 25/);
    key(L[(items[1]!.correctIndex + 1) % 5]!.toLowerCase()); // wrong, by letter
    key(String(items[2]!.correctIndex + 1)); // right, by number
    expect(container.textContent).toMatch(/ข้อ 4\s*\/ 25/);
    // Go back and change item 2 to the right answer.
    key('ArrowLeft');
    key('ArrowLeft');
    expect(container.textContent).toMatch(/ข้อ 2\s*\/ 25/);
    key(String(items[1]!.correctIndex + 1));
    expect(container.textContent).toMatch(/3\/25/);

    act(() => {
      vi.advanceTimersByTime(481_000);
    });
    expect(within(container).getByLabelText('เฉลยรายข้อ')).toBeTruthy();
    expect(container.textContent).toMatch(/ผลลัพธ์/);
    expect(container.querySelectorAll('[data-review-item]')).toHaveLength(25);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 3, total: 25 });
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(readTestScore(TEST_ID)).toEqual({ correct: 3, total: 25 });
  });
});

describe('Solid Nets — Part (simulation)', () => {
  it('time-out: onFinish once, the clock stops, the item-by-item review stays mounted', () => {
    vi.useFakeTimers(FAKE);
    const onFinish = vi.fn<(r: PartResult) => void>();
    const { container } = render(<SolidNetsPart seed={777} mode="simulation" onFinish={onFinish} />);
    const items = generateSession('normal', 777, 25);
    expect(within(container).getByLabelText('Back to home').hasAttribute('disabled')).toBe(true);
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toBe('8:00');
    key(String(items[0]!.correctIndex + 1));
    key(String(((items[1]!.correctIndex + 2) % 5) + 1));
    act(() => {
      vi.advanceTimersByTime(481_000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    const r = onFinish.mock.calls[0]![0];
    expect(r.partId).toBe('solid-nets');
    expect([r.total, r.right, r.wrong, r.blank, r.k]).toEqual([25, 1, 1, 23, 5]);
    expect(r.elapsedSec).toBe(480);
    expect(within(container).getByLabelText('เฉลยรายข้อ')).toBeTruthy();
    expect(container.querySelectorAll('[data-review-item]')).toHaveLength(25);
    expect(container.textContent).not.toMatch(/ผลลัพธ์/); // no score card: the host reports
    // Stopped: no second call, keys do nothing.
    const clock = within(container).getByLabelText('เวลาที่เหลือ').textContent;
    key('a');
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toBe(clock);
  });

  it('submit: onFinish once with the answers so far, then the review that teaches', () => {
    vi.useFakeTimers(FAKE);
    const onFinish = vi.fn<(r: PartResult) => void>();
    const { container } = render(<SolidNetsPart seed={31} mode="simulation" onFinish={onFinish} />);
    const items = generateSession('normal', 31, 25);
    for (let i = 0; i < 5; i++) key(String(items[i]!.correctIndex + 1));
    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(onFinish).toHaveBeenCalledTimes(1);
    const r = onFinish.mock.calls[0]![0];
    expect([r.right, r.wrong, r.blank]).toEqual([5, 0, 20]);
    expect(within(container).queryByText('ส่งคำตอบ')).toBeNull();
    expect(container.querySelectorAll('[data-review-item]')).toHaveLength(25);
    // The review teaches: each item lists a line per option.
    const first = container.querySelector('[data-review-item="0"]')!;
    expect(first.querySelectorAll('li')).toHaveLength(5);
  });

  it('practice mode in a Part uses the given level with feedback', () => {
    vi.useFakeTimers(FAKE);
    const onFinish = vi.fn<(r: PartResult) => void>();
    const { container } = render(<SolidNetsPart seed={5} mode="practice" level="hard" onFinish={onFinish} />);
    const items = generateSession('hard', 5, 10);
    expect(container.textContent).toMatch(/ข้อ 1\s*\/ 10/);
    key(String(items[0]!.correctIndex + 1));
    expect(container.textContent).toMatch(/ถูกต้อง/);
    expect(onFinish).not.toHaveBeenCalled();
  });
});
