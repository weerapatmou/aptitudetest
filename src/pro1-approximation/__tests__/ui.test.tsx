import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import { PRO1_APPROX, type PartResult } from '@/pro1';
import { ApproximationPart, Pro1ApproximationTest } from '..';
import { generateApproxSet } from '../generate';

const FAKE = { toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] as ('setInterval' | 'clearInterval' | 'setTimeout' | 'clearTimeout' | 'Date' | 'performance')[] };

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = () => {};
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const key = (k: string) => fireEvent.keyDown(window, { key: k });

describe('Pro 1 Approximation — standalone', () => {
  it('exam: 10 items, 5-minute countdown, no feedback, auto-submit on time-out, one report', () => {
    vi.useFakeTimers(FAKE);
    render(<Pro1ApproximationTest onHome={() => {}} />);
    fireEvent.click(screen.getByText('เริ่มสอบ'));
    expect(screen.getByLabelText('เวลาที่เหลือ').textContent).toBe('5:00');
    expect(screen.getAllByRole('button', { name: /^ข้อ \d+$/ })).toHaveLength(PRO1_APPROX.items);
    key('A');
    key('2');
    expect(screen.queryByText('ทางลัดการปัด (rounding path)')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(PRO1_APPROX.seconds * 1000 + 500);
    });
    expect(screen.getByText('Approximation — ผลลัพธ์')).toBeTruthy();
    expect(screen.getAllByText('ทางลัดการปัด (rounding path)')).toHaveLength(PRO1_APPROX.items);
    const s = readTestScore('pro1-approximation');
    expect(s.total).toBe(PRO1_APPROX.items);
  });

  it('practice: answering reveals the rounding path and option notes; each item reports once', () => {
    render(<Pro1ApproximationTest />);
    fireEvent.click(screen.getByRole('radio', { name: 'ง่าย' }));
    fireEvent.click(screen.getByText('เริ่มฝึก'));
    expect(screen.queryByLabelText('เวลาที่เหลือ')).toBeNull();
    key('C');
    expect(screen.getByText('ทางลัดการปัด (rounding path)')).toBeTruthy();
    expect(screen.getByText('ข้อต่อไป →')).toBeTruthy();
    key('D'); // ignored: already revealed
    expect(readTestScore('pro1-approximation').total).toBe(1);
    key('Enter');
    expect(screen.queryByText('ทางลัดการปัด (rounding path)')).toBeNull();
  });

  it('loads old or garbage saved settings without crashing', () => {
    for (const raw of ['{garbage', '"expert"', '{"level":42}', 'null', '{"level":"hard"}']) {
      window.localStorage.setItem('pro1Approx:settings', raw);
      const { unmount } = render(<Pro1ApproximationTest />);
      expect(screen.getByText('เริ่มสอบ')).toBeTruthy();
      unmount();
    }
  });
});

describe('ApproximationPart (simulation)', () => {
  it('calls onFinish exactly once on submit, then shows the review; timers stop', () => {
    vi.useFakeTimers(FAKE);
    const onFinish = vi.fn<(r: PartResult) => void>();
    render(<ApproximationPart seed={77} mode="simulation" onFinish={onFinish} />);
    const items = generateApproxSet('normal', 77, PRO1_APPROX.items);
    key(String(items[0]!.correctIndex + 1));
    fireEvent.click(screen.getByText('ส่งคำตอบ'));
    expect(onFinish).toHaveBeenCalledTimes(1);
    const r = onFinish.mock.calls[0]![0];
    expect(r.partId).toBe('memory-passage');
    expect(r.extra?.kind).toBe('approx');
    expect(r.total).toBe(PRO1_APPROX.items);
    expect(r.right).toBe(1);
    expect(r.k).toBe(5);
    expect(screen.getAllByText('ทางลัดการปัด (rounding path)')).toHaveLength(PRO1_APPROX.items);
    act(() => {
      vi.advanceTimersByTime(PRO1_APPROX.seconds * 2000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('calls onFinish exactly once on time-out', () => {
    vi.useFakeTimers(FAKE);
    const onFinish = vi.fn();
    render(<ApproximationPart seed={5} mode="simulation" onFinish={onFinish} />);
    act(() => {
      vi.advanceTimersByTime(PRO1_APPROX.seconds * 1000 + 500);
    });
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]![0].blank).toBe(PRO1_APPROX.items);
    expect(screen.getByText('Approximation — เฉลยทีละข้อ')).toBeTruthy();
  });
});
