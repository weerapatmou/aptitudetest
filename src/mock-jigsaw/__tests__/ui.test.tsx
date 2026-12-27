import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import { MockJigsawTest, JigsawPart, loadSettings } from '..';
import { planSession, sessionItem } from '../generate';
import { LETTERS } from '../types';

const SEED_KEY = 'mockJigsaw:lastSeed';
const SETTINGS_KEY = 'mockJigsaw:settings';
const SEED = 777;
const FAKE: Parameters<typeof vi.useFakeTimers>[0] = { toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] };

/** Answers of the first `n` items of a session (built the same way the page builds them). */
function answers(level: 'easy' | 'normal' | 'hard', seed: number, n: number): number[] {
  const plan = planSession(level, seed);
  return Array.from({ length: n }, (_, i) => sessionItem(level, seed, plan, i).answer);
}

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function startStandalone(mode: 'practice' | 'exam', level?: 'easy' | 'normal' | 'hard') {
  window.localStorage.setItem(SEED_KEY, JSON.stringify(SEED));
  const view = render(<MockJigsawTest onHome={() => {}} />);
  fireEvent.click(screen.getByText('Replay'));
  if (level) fireEvent.click(screen.getByRole('radio', { name: { easy: 'ง่าย', normal: 'ระดับข้อสอบเก่า', hard: 'ยากกว่าข้อสอบเก่า' }[level] }));
  fireEvent.click(screen.getByText(mode === 'practice' ? 'เริ่มฝึก' : 'เริ่มสอบ'));
  return view;
}
const key = (k: string) => fireEvent.keyDown(window, { key: k });

describe('setup', () => {
  it('shows the mock pill and source, and the booklet count and time', () => {
    render(<MockJigsawTest />);
    expect(screen.getAllByText('ข้อสอบเก่า').length).toBeGreaterThan(0);
    expect(screen.getByText(/20 ข้อ · 6 นาที/)).toBeInTheDocument();
    expect(screen.getAllByText(/จากไฟล์ข้อสอบ Mock ที่เคยออก/).length).toBeGreaterThan(0);
  });
});

describe('standalone practice', () => {
  it('answers by key, shows the review with the assembly and a line per option, moves on, reports per item', () => {
    startStandalone('practice', 'easy');
    const ans = answers('easy', SEED, 2);
    expect(screen.getByTestId('practice-item')).toBeInTheDocument();
    expect(screen.getByTestId('piece-panel')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^ตัวเลือก [A-E]$/ })).toHaveLength(5);
    const wrong = (ans[0]! + 1) % 5;
    key(LETTERS[wrong]!.toLowerCase());
    const fb = screen.getByTestId('practice-feedback');
    expect(within(fb).getByText('ยังไม่ถูก')).toBeInTheDocument();
    expect(within(fb).getByTestId('assemble-replay')).toBeInTheDocument();
    expect(within(fb).getByText(/\(คุณเลือก\)/)).toBeInTheDocument();
    expect(readTestScore('mock-jigsaw')).toEqual({ correct: 0, total: 1 });
    // the answer is locked once given
    key(LETTERS[ans[0]!]!);
    expect(readTestScore('mock-jigsaw').total).toBe(1);
    key('Enter');
    key(String(ans[1]! + 1));
    expect(within(screen.getByTestId('practice-feedback')).getByText('ถูกต้อง')).toBeInTheDocument();
    expect(readTestScore('mock-jigsaw')).toEqual({ correct: 1, total: 2 });
    fireEvent.click(screen.getByRole('button', { name: 'จบ' }));
    expect(screen.getByText('เฉลยทีละข้อ')).toBeInTheDocument();
    expect(document.querySelectorAll('[data-review-item]')).toHaveLength(20);
    expect(screen.getAllByText('ไม่ได้ตอบ').length).toBeGreaterThanOrEqual(18);
  });
});

describe('standalone exam', () => {
  it('runs 20 items on a 6:00 clock with no feedback, auto-submits at time-out, then scores and reviews', () => {
    vi.useFakeTimers(FAKE);
    startStandalone('exam');
    const ans = answers('normal', SEED, 3);
    expect(screen.getByLabelText('เวลาที่เหลือ').textContent).toBe('6:00');
    expect(screen.getByText('0/20')).toBeInTheDocument();
    key(LETTERS[ans[0]!]!);
    key(LETTERS[(ans[1]! + 2) % 5]!);
    key(String(ans[2]! + 1));
    expect(screen.getByText('3/20')).toBeInTheDocument();
    expect(screen.queryByText('ถูกต้อง')).toBeNull();
    expect(screen.queryByTestId('assemble-replay')).toBeNull();
    // go back and fix item 2
    key('ArrowLeft');
    key('ArrowLeft');
    key(LETTERS[ans[1]!]!);
    act(() => {
      vi.advanceTimersByTime(361_000);
    });
    expect(screen.getByText('เฉลยทีละข้อ')).toBeInTheDocument();
    expect(document.querySelectorAll('[data-review-item]')).toHaveLength(20);
    expect(readTestScore('mock-jigsaw')).toEqual({ correct: 3, total: 20 });
    key('a');
    expect(readTestScore('mock-jigsaw')).toEqual({ correct: 3, total: 20 });
  });

  it('submit asks to confirm, then ends once', () => {
    startStandalone('exam');
    fireEvent.click(screen.getByRole('button', { name: 'ส่งคำตอบ' }));
    expect(screen.getByRole('alertdialog')).toHaveTextContent('ยังไม่ได้ตอบ 20 ข้อ');
    fireEvent.click(screen.getByText('ทำต่อ'));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'ส่งคำตอบ' }));
    fireEvent.click(screen.getByText('ส่งเลย'));
    expect(screen.getByText('เฉลยทีละข้อ')).toBeInTheDocument();
    expect(readTestScore('mock-jigsaw')).toEqual({ correct: 0, total: 20 });
  });
});

describe('JigsawPart (simulation)', () => {
  it('time-out: onFinish once with 20 items, then the review stays and the clock stops', () => {
    vi.useFakeTimers(FAKE);
    const onFinish = vi.fn();
    render(<JigsawPart seed={4242} mode="simulation" onFinish={onFinish} />);
    const ans = answers('normal', 4242, 1);
    expect(screen.queryByText('← Aptitude Practice')).toBeNull();
    key(LETTERS[ans[0]!]!);
    act(() => {
      vi.advanceTimersByTime(360_500);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    const r = onFinish.mock.calls[0]![0];
    expect(r).toMatchObject({ partId: 'jigsaw', total: 20, right: 1, wrong: 0, blank: 19, k: 5 });
    expect(r.items).toHaveLength(20);
    expect(screen.getByText('Jigsaw — เฉลยทีละข้อ')).toBeInTheDocument();
    const clock = screen.getByLabelText('เวลาที่เหลือ').textContent;
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.getByLabelText('เวลาที่เหลือ').textContent).toBe(clock);
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(readTestScore('mock-jigsaw').total).toBe(0);
  });

  it('submit: onFinish once, keys inert afterwards', () => {
    const onFinish = vi.fn();
    render(<JigsawPart seed={99} mode="simulation" onFinish={onFinish} />);
    fireEvent.click(screen.getByRole('button', { name: 'ส่งคำตอบ' }));
    fireEvent.click(screen.getByText('ส่งเลย'));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('[data-review-item]')).toHaveLength(20);
    key('a');
    key('Enter');
    expect(onFinish).toHaveBeenCalledTimes(1);
  });
});

describe('saved settings', () => {
  it('old or garbage settings load safely', () => {
    expect(loadSettings(null)).toEqual({ level: 'normal' });
    expect(loadSettings('x')).toEqual({ level: 'normal' });
    expect(loadSettings({ level: 'expert', count: 50 })).toEqual({ level: 'normal' });
    expect(loadSettings({ level: 'hard' })).toEqual({ level: 'hard' });
    window.localStorage.setItem(SETTINGS_KEY, '{not json');
    window.localStorage.setItem(SEED_KEY, '"abc"');
    const view = render(<MockJigsawTest />);
    expect(screen.getByRole('radio', { name: 'ระดับข้อสอบเก่า' })).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(screen.getByText('Replay'));
    fireEvent.click(screen.getByText('เริ่มฝึก'));
    expect(screen.getByTestId('practice-item')).toBeInTheDocument();
    view.unmount();
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({ level: 'hard', difficulty: 'mixed', count: 12, mode: 'exam' }));
    render(<MockJigsawTest />);
    expect(screen.getByRole('radio', { name: 'ยากกว่าข้อสอบเก่า' })).toHaveAttribute('aria-checked', 'true');
  });
});
