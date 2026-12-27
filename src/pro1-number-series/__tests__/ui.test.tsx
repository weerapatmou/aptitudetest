import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import { Pro1NumberSeriesTest, NumberSeriesPart, loadSettings } from '..';
import { generateSession } from '../generate';
import { LETTERS } from '../types';

const SEED_KEY = 'pro1NumberSeries:lastSeed';
const SETTINGS_KEY = 'pro1NumberSeries:settings';
const SEED = 777;
const FAKE: Parameters<typeof vi.useFakeTimers>[0] = { toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] };

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** Start the standalone page on a known seed via the seed bar's Replay. */
function startStandalone(mode: 'practice' | 'exam', level?: 'easy' | 'normal' | 'hard') {
  window.localStorage.setItem(SEED_KEY, JSON.stringify(SEED));
  const view = render(<Pro1NumberSeriesTest onHome={() => {}} />);
  fireEvent.click(screen.getByText('Replay'));
  if (level) fireEvent.click(screen.getByRole('radio', { name: { easy: 'ง่าย', normal: 'ระดับ Pro 1', hard: 'ยากกว่าจริง' }[level] }));
  fireEvent.click(screen.getByText(mode === 'practice' ? 'เริ่มฝึก' : 'เริ่มสอบ'));
  return view;
}
const key = (k: string) => fireEvent.keyDown(window, { key: k });

describe('standalone practice', () => {
  it('answers by key, gives feedback with the worked steps and reasons, moves on, reports per item', () => {
    startStandalone('practice', 'easy');
    const items = generateSession('easy', SEED);
    expect(screen.getByTestId('practice-item')).toBeInTheDocument();
    expect(screen.queryByTestId('practice-feedback')).toBeNull();
    // wrong answer on item 1
    const wrong = (items[0]!.answer + 1) % 5;
    key(String(wrong + 1));
    const fb = screen.getByTestId('practice-feedback');
    expect(within(fb).getByText('ยังไม่ถูก')).toBeInTheDocument();
    expect(within(fb).getByText(items[0]!.rule)).toBeInTheDocument();
    expect(within(fb).getByTestId('worked-steps')).toBeInTheDocument();
    expect(within(fb).getByText(items[0]!.options[wrong]!.why, { exact: false })).toBeInTheDocument();
    expect(readTestScore('pro1-number-series')).toEqual({ correct: 0, total: 1 });
    // a second key press does not change the locked answer
    key(String(items[0]!.answer + 1));
    expect(readTestScore('pro1-number-series').total).toBe(1);
    key('Enter');
    // right answer on item 2 by letter
    key(LETTERS[items[1]!.answer]!.toLowerCase());
    expect(within(screen.getByTestId('practice-feedback')).getByText('ถูกต้อง')).toBeInTheDocument();
    expect(readTestScore('pro1-number-series')).toEqual({ correct: 1, total: 2 });
    // end early: summary and review list; unanswered count as blank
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
    const items = generateSession('normal', SEED);
    expect(items).toHaveLength(20);
    expect(screen.getByLabelText('เวลาที่เหลือ').textContent).toBe('6:00');
    expect(screen.getByText('0/20')).toBeInTheDocument();
    // answer 3 items: right, wrong, right; answering moves on
    key(String(items[0]!.answer + 1));
    key(String(((items[1]!.answer + 2) % 5) + 1));
    key(LETTERS[items[2]!.answer]!);
    expect(screen.getByText('3/20')).toBeInTheDocument();
    expect(screen.queryByText('ถูกต้อง')).toBeNull();
    expect(screen.queryByTestId('worked-steps')).toBeNull();
    // go back and change item 2 to the right answer
    key('ArrowLeft');
    key('ArrowLeft');
    key(String(items[1]!.answer + 1));
    act(() => {
      vi.advanceTimersByTime(361_000);
    });
    expect(screen.getByText('เฉลยทีละข้อ')).toBeInTheDocument();
    expect(document.querySelectorAll('[data-review-item]')).toHaveLength(20);
    expect(readTestScore('pro1-number-series')).toEqual({ correct: 3, total: 20 });
    // keys no longer act after the end
    key('1');
    expect(readTestScore('pro1-number-series')).toEqual({ correct: 3, total: 20 });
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
    expect(readTestScore('pro1-number-series')).toEqual({ correct: 0, total: 20 });
  });
});

describe('NumberSeriesPart (simulation)', () => {
  it('time-out: onFinish once with 20 items, then the review stays rendered and the clock stops', () => {
    vi.useFakeTimers(FAKE);
    const onFinish = vi.fn();
    render(<NumberSeriesPart seed={4242} mode="simulation" onFinish={onFinish} />);
    const items = generateSession('normal', 4242);
    expect(screen.queryByText('← Aptitude Practice')).toBeNull();
    key(String(items[0]!.answer + 1));
    act(() => {
      vi.advanceTimersByTime(360_500);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    const r = onFinish.mock.calls[0]![0];
    expect(r).toMatchObject({ partId: 'number-series', total: 20, right: 1, wrong: 0, blank: 19, k: 5 });
    expect(r.items).toHaveLength(20);
    expect(screen.getByText('Number Series — เฉลยทีละข้อ')).toBeInTheDocument();
    expect(screen.getByText(items[0]!.rule)).toBeInTheDocument();
    const clock = screen.getByLabelText('เวลาที่เหลือ').textContent;
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.getByLabelText('เวลาที่เหลือ').textContent).toBe(clock);
    expect(onFinish).toHaveBeenCalledTimes(1);
    // no score reported by the part itself (the simulation reports)
    expect(readTestScore('pro1-number-series').total).toBe(0);
  });

  it('submit: onFinish once, review rendered, keys inert', () => {
    const onFinish = vi.fn();
    render(<NumberSeriesPart seed={99} mode="simulation" onFinish={onFinish} />);
    fireEvent.click(screen.getByRole('button', { name: 'ส่งคำตอบ' }));
    fireEvent.click(screen.getByText('ส่งเลย'));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('[data-review-item]')).toHaveLength(20);
    key('1');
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
    const view = render(<Pro1NumberSeriesTest />);
    expect(screen.getByText('เริ่มฝึก')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'ระดับ Pro 1' })).toHaveAttribute('aria-checked', 'true');
    // a garbage stored seed is replaced, not fed to the generator
    fireEvent.click(screen.getByText('Replay'));
    fireEvent.click(screen.getByText('เริ่มฝึก'));
    expect(screen.getByTestId('practice-item')).toBeInTheDocument();
    view.unmount();
    // settings from an older shape: unknown fields ignored, known level kept
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({ level: 'hard', mode: 'sheet', difficulty: 'expert' }));
    render(<Pro1NumberSeriesTest />);
    expect(screen.getByRole('radio', { name: 'ยากกว่าจริง' })).toHaveAttribute('aria-checked', 'true');
  });
  it('the chosen practice level is remembered', () => {
    startStandalone('practice', 'hard');
    expect(JSON.parse(window.localStorage.getItem(SETTINGS_KEY)!)).toEqual({ level: 'hard' });
  });
});
