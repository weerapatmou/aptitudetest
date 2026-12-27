import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import { PolygonAssemblyPuzzle as Subject } from '..';
import { generateSession } from '../generate';
import { EXAM_K, examLimitSec } from '../exam';

const TEST_ID = 'polygon-assembly';
const SETTINGS_KEY = 'assembly:settings';
const SEED_KEY = 'assembly:lastSeed';
const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
const SEED = 8642;
const EXAM = { count: 3, difficulty: 'easy', mode: 'exam' } as const;
const PRACTICE = { count: 2, difficulty: 'easy', mode: 'practice' } as const;

const answerKey = (count: number) => generateSession({ count, difficulty: 'easy' }, SEED).map((p) => p.correctIndex);
const section = (c: HTMLElement, q: number) => c.querySelector(`#q-${q}`) as HTMLElement;
const option = (c: HTMLElement, q: number, i: number) =>
  within(section(c, q)).getByRole('button', { name: `Option ${LETTERS[i]}` });
const pick = (c: HTMLElement, q: number, i: number) => fireEvent.click(option(c, q, i));
const pressed = (c: HTMLElement, q: number) =>
  LETTERS.map((_, i) => i).filter((i) => option(c, q, i).getAttribute('aria-pressed') === 'true');
const examText = (c: HTMLElement) => (within(c).getByText('ผลจำลองสอบ').parentElement!.textContent ?? '').replace(/\s+/g, '');

/** Store settings + seed, then Replay that seed (known key) and wait for the sheet. */
async function start(settings: object) {
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  window.localStorage.setItem(SEED_KEY, JSON.stringify(SEED));
  const view = render(<Subject />);
  fireEvent.click(within(view.container).getByText('Replay'));
  await screen.findAllByLabelText('Target shape', {}, { timeout: 15_000 });
  return view;
}

beforeEach(() => window.localStorage.clear());
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Polygon Assembly — setup and settings', () => {
  it('opens on the setup card (practice by default)', () => {
    const { container } = render(<Subject />);
    expect(within(container).getByText('เริ่ม (Start) →')).toBeInTheDocument();
    expect(container.querySelectorAll('section[id^="q-"]')).toHaveLength(0);
    expect(within(container).getByRole('button', { name: /practice|ฝึก/i, pressed: true })).toBeInTheDocument();
  });

  it('broken or round-1/2 stored settings never crash', () => {
    window.localStorage.setItem(SETTINGS_KEY, '{not json');
    window.localStorage.setItem('assembly:mode', JSON.stringify('mirror'));
    window.localStorage.setItem('assembly:difficulty', JSON.stringify('nonsense'));
    const a = render(<Subject />);
    expect(within(a.container).getByText('เริ่ม (Start) →')).toBeInTheDocument();
    a.unmount();
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify({ count: 'x', difficulty: 7, mode: null }));
    window.localStorage.setItem('assembly:testMode', JSON.stringify('exam'));
    window.localStorage.setItem('assembly:examCount', JSON.stringify(3));
    const b = render(<Subject />);
    // Legacy exam choice is carried over: the setup card shows the practice-estimate time.
    expect(b.container.textContent).toMatch(/ไม่ใช่เวลาทางการ/);
  });
});

describe('Polygon Assembly — exam mode', () => {
  it('no feedback until submit; change, clear and blank; right − wrong/(k−1); one report', async () => {
    const { container } = await start(EXAM);
    const key = answerKey(3);
    expect(container.querySelectorAll('section[id^="q-"]')).toHaveLength(3);
    expect(within(container).getByRole('timer')).toBeInTheDocument();
    expect(container.textContent).toMatch(/ไม่ใช่เวลาทางการ/);

    pick(container, 0, (key[0]! + 1) % EXAM_K);
    pick(container, 0, key[0]!); // change of mind → right
    pick(container, 1, (key[1]! + 2) % EXAM_K); // wrong
    pick(container, 2, key[2]!);
    pick(container, 2, key[2]!); // tap again → blank
    expect(pressed(container, 0)).toEqual([key[0]]);
    expect(pressed(container, 2)).toEqual([]);
    expect(container.textContent).not.toMatch(/เฉลย|ถูกต้อง|ยังไม่ถูก/);
    expect(container.querySelector('[data-fault]')).toBeNull();
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 0 });

    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(confirm).toHaveBeenCalledTimes(1);

    const t = examText(container);
    expect(t).toContain('1ถูก1ผิด1เว้นว่าง');
    expect(t).toContain('0.75คะแนนหลังหัก'); // 1 − 1/4
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 3 });

    // The review: answer key per item, near-miss pieces marked.
    fireEvent.click(within(container).getByText('← ดูเฉลย'));
    for (let q = 0; q < 3; q++) expect(section(container, q).textContent).toMatch(new RegExp(`เฉลย ${LETTERS[key[q]!]}`));
    expect(section(container, 2).textContent).toMatch(/ไม่ได้ตอบ/);
    expect(container.querySelector('[data-fault]')).not.toBeNull();
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 3 });
  }, 30_000);

  it('auto-submits at 0 without asking', async () => {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(EXAM));
    window.localStorage.setItem(SEED_KEY, JSON.stringify(SEED));
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] });
    const { container } = render(<Subject />);
    fireEvent.click(within(container).getByText('Replay'));
    act(() => {
      vi.advanceTimersByTime(100); // the sheet is built on the next tick
    });
    const key = answerKey(3);
    pick(container, 0, key[0]!);
    const confirm = vi.spyOn(window, 'confirm');
    act(() => {
      vi.advanceTimersByTime((examLimitSec(EXAM) + 1) * 1000);
    });
    expect(confirm).not.toHaveBeenCalled();
    expect(examText(container)).toContain('1ถูก0ผิด2เว้นว่าง');
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 3 });
  }, 30_000);
});

describe('Polygon Assembly — practice mode', () => {
  it('checks each item at once, reports it once, and shows the assembly review', async () => {
    const { container } = await start(PRACTICE);
    const key = answerKey(2);
    expect(within(container).queryByRole('timer')).toBeNull();
    pick(container, 0, key[0]!);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 1 });
    const s0 = section(container, 0);
    expect(s0.textContent).toMatch(/ถูกต้อง/);
    expect(within(s0).getByRole('img', { name: /Assembly of option/ })).toBeInTheDocument();
    expect(within(s0).getByText('เล่นอีกครั้ง')).toBeInTheDocument();
    // Locked after the check: another tap changes nothing.
    pick(container, 0, (key[0]! + 1) % EXAM_K);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 1 });

    pick(container, 1, (key[1]! + 1) % EXAM_K);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });
    const s1 = section(container, 1);
    expect(s1.textContent).toMatch(/ยังไม่ถูก/);
    // Every option has its own one-line reason in the review.
    expect(within(s1).getAllByRole('listitem')).toHaveLength(EXAM_K);
  }, 30_000);
});
