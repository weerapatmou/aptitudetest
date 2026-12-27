import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Pro1SeriesPictureTest, SeriesPicturePart, readSettings } from '..';
import { generateSession } from '../generate';
import { LETTERS } from '../types';
import { PRO1_PARTS } from '@/pro1';

const SPEC = PRO1_PARTS.find((p) => p.id === 'series-picture')!;
const FAKE: Array<'setInterval' | 'clearInterval' | 'setTimeout' | 'clearTimeout' | 'Date' | 'performance'> = [
  'setInterval',
  'clearInterval',
  'setTimeout',
  'clearTimeout',
  'Date',
  'performance',
];

const option = (l: string) => screen.getByRole('button', { name: `ตัวเลือก ${l}` });
const slot = (n: 6 | 7) => screen.getByRole('button', { name: new RegExp(`^ช่องภาพที่ ${n}`) });

beforeEach(() => {
  window.localStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Series Picture — practice', () => {
  it('fills slot 6 then 7, clears a slot on tap, checks both picks and teaches', () => {
    window.localStorage.setItem('pro1SeriesPicture:settings', JSON.stringify({ level: 'easy' }));
    window.localStorage.setItem('pro1SeriesPicture:lastSeed', JSON.stringify(4321));
    render(<Pro1SeriesPictureTest onHome={() => {}} />);
    fireEvent.click(screen.getByText('Replay'));
    const key = generateSession(4321, SPEC.items, 'easy');
    const [a6, a7] = key[0]!.answer;
    const wrong = [0, 1, 2, 3, 4, 5].find((i) => i !== a6 && i !== a7)!;

    expect(slot(6).getAttribute('aria-current')).toBe('true');
    fireEvent.click(option(LETTERS[wrong]));
    expect(slot(6).getAttribute('aria-label')).toContain(`ตัวเลือก ${LETTERS[wrong]}`);
    expect(slot(7).getAttribute('aria-current')).toBe('true');
    // Tapping a filled slot clears it and makes it active again.
    fireEvent.click(slot(6));
    expect(slot(6).getAttribute('aria-label')).toContain('(ว่าง)');
    expect(slot(6).getAttribute('aria-current')).toBe('true');

    // The hint lists the rules.
    fireEvent.click(screen.getByText('ดูกฎ'));
    expect(screen.getByTestId('hint').textContent!.length).toBeGreaterThan(5);

    // Keyboard: letters fill the active slot.
    fireEvent.keyDown(window, { key: LETTERS[a6]!.toLowerCase() });
    fireEvent.keyDown(window, { key: LETTERS[a7]! });
    expect(slot(6).getAttribute('aria-label')).toContain(`ตัวเลือก ${LETTERS[a6]}`);
    expect(slot(7).getAttribute('aria-label')).toContain(`ตัวเลือก ${LETTERS[a7]}`);
    expect(document.body.textContent).not.toMatch(/เฉลย 6/);

    fireEvent.click(screen.getByText('ตรวจคำตอบ'));
    expect(document.body.textContent).toMatch(/ถูกทั้งสองช่อง/);
    expect(document.body.textContent).toMatch(new RegExp(`เฉลย 6 = ${LETTERS[a6]}`));
    // Every option has its one-line reason.
    expect(screen.getAllByText(/ถ้าเป็นภาพที่|ภาพที่ 8|ภาพที่ 5|ทำตามกฎครบ/).length).toBeGreaterThanOrEqual(6);
    expect(JSON.parse(window.localStorage.getItem('pro1SeriesPicture:score')!)).toEqual({ correct: 1, total: 1 });

    fireEvent.click(screen.getByText('ข้อต่อไป →'));
    expect(document.body.textContent).toMatch(/ข้อ\s*2\s*\/\s*20/);
  });

  it('an option sits in one slot only, and a half-right item scores 0', () => {
    window.localStorage.setItem('pro1SeriesPicture:settings', JSON.stringify({ level: 'normal' }));
    window.localStorage.setItem('pro1SeriesPicture:lastSeed', JSON.stringify(99));
    render(<Pro1SeriesPictureTest />);
    fireEvent.click(screen.getByText('Replay'));
    const [a6, a7] = generateSession(99, SPEC.items, 'normal')[0]!.answer;
    fireEvent.click(option(LETTERS[a6]));
    fireEvent.click(option(LETTERS[a6])); // same option again goes to slot 7 and leaves slot 6
    expect(slot(6).getAttribute('aria-label')).toContain('(ว่าง)');
    expect(slot(7).getAttribute('aria-label')).toContain(`ตัวเลือก ${LETTERS[a6]}`);
    fireEvent.click(option(LETTERS[a6])); // into slot 6 again, out of 7
    const other = [0, 1, 2, 3, 4, 5].find((i) => i !== a6 && i !== a7)!;
    fireEvent.click(option(LETTERS[other]));
    fireEvent.click(screen.getByText('ตรวจคำตอบ'));
    expect(document.body.textContent).toMatch(/ถูกช่องเดียว/);
    expect(JSON.parse(window.localStorage.getItem('pro1SeriesPicture:score')!)).toEqual({ correct: 0, total: 1 });
  });
});

describe('Series Picture — exam', () => {
  it('runs the real 20 items / 12 min with no feedback, and auto-submits at time-out', () => {
    vi.useFakeTimers({ toFake: FAKE });
    render(<Pro1SeriesPictureTest />);
    fireEvent.click(screen.getByText('เริ่มสอบ'));
    expect(screen.getAllByRole('button', { name: /^ไปข้อ \d+$/ })).toHaveLength(20);
    expect(screen.getByLabelText('เวลาที่เหลือ').textContent).toBe('12:00');
    fireEvent.click(option('A'));
    fireEvent.click(option('B'));
    fireEvent.click(screen.getByText('ถัดไป →'));
    expect(document.body.textContent).toMatch(/ข้อ\s*2\s*\/\s*20/);
    expect(document.body.textContent).not.toMatch(/เฉลย/);
    act(() => {
      vi.advanceTimersByTime(SPEC.seconds * 1000 + 600);
    });
    expect(document.body.textContent).toMatch(/Series Picture — ผลลัพธ์/);
    expect(screen.getByTestId('review-list').querySelectorAll('[data-review]')).toHaveLength(20);
    const score = JSON.parse(window.localStorage.getItem('pro1SeriesPicture:score')!);
    expect(score.total).toBe(20);
  });
});

describe('Series Picture — Part (simulation)', () => {
  it('calls onFinish once on submit, then stays mounted with the full review; the clock stops', () => {
    vi.useFakeTimers({ toFake: FAKE });
    const onFinish = vi.fn();
    render(<SeriesPicturePart seed={77} mode="simulation" onFinish={onFinish} />);
    const items = generateSession(77, SPEC.items, 'normal');
    expect(screen.getByLabelText('Back to home')).toBeDisabled();
    fireEvent.click(option(LETTERS[items[0]!.answer[0]]));
    fireEvent.click(option(LETTERS[items[0]!.answer[1]]));
    fireEvent.click(screen.getAllByText('ส่งคำตอบ')[0]!);
    expect(onFinish).toHaveBeenCalledTimes(1);
    const r = onFinish.mock.calls[0]![0];
    expect(r).toMatchObject({ partId: 'series-picture', total: 20, right: 1, blank: 19, k: 30 });
    expect(r.items).toHaveLength(20);
    const review = screen.getByTestId('review-list');
    expect(review.querySelectorAll('[data-review]')).toHaveLength(20);
    expect(within(review).getAllByText(/เฉลย 6 =/).length).toBe(20);
    // No score card or navigation of its own in simulation.
    expect(document.body.textContent).not.toMatch(/ผลลัพธ์/);
    act(() => {
      vi.advanceTimersByTime(SPEC.seconds * 1000 + 5000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('auto-submits at 12:00 and calls onFinish exactly once', () => {
    vi.useFakeTimers({ toFake: FAKE });
    const onFinish = vi.fn();
    render(<SeriesPicturePart seed={5} mode="simulation" onFinish={onFinish} />);
    act(() => {
      vi.advanceTimersByTime(SPEC.seconds * 1000 - 2000);
    });
    expect(onFinish).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]![0].elapsedSec).toBe(SPEC.seconds);
    expect(screen.getByTestId('review-list')).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
  });
});

describe('Series Picture — old or garbage settings', () => {
  it('loads with unreadable settings and seed', () => {
    window.localStorage.setItem('pro1SeriesPicture:settings', '{not json');
    window.localStorage.setItem('pro1SeriesPicture:lastSeed', '"zz"');
    expect(readSettings()).toEqual({ level: 'normal' });
    render(<Pro1SeriesPictureTest />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Series Picture');
    fireEvent.click(screen.getByText('เริ่มฝึก'));
    expect(screen.getByTestId('item-board')).toBeTruthy();
  });

  it('ignores unknown fields and levels', () => {
    window.localStorage.setItem('pro1SeriesPicture:settings', JSON.stringify({ level: 'expert', count: 99, mode: 'exam' }));
    expect(readSettings()).toEqual({ level: 'normal' });
    window.localStorage.setItem('pro1SeriesPicture:settings', JSON.stringify(['hard']));
    expect(readSettings()).toEqual({ level: 'normal' });
    window.localStorage.setItem('pro1SeriesPicture:settings', JSON.stringify({ level: 'hard' }));
    expect(readSettings()).toEqual({ level: 'hard' });
  });
});
