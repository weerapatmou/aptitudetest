import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, waitFor, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import { MOCK_SOURCE } from '@/mock';
import { MockSimilarityTest, SETTINGS_KEY, SimilarityPart, TEST_ID, examSheet, practiceSheet, sanitizeSettings, seedSource } from '..';
import { sheetHtml } from '../exportPdf';
import { LETTERS } from '../types';

type Fakeable = 'setInterval' | 'clearInterval' | 'setTimeout' | 'clearTimeout' | 'Date' | 'performance';
const FAKE = { toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] as Fakeable[] };

const cell = (c: HTMLElement, row: number, v: number) => within(c).getByLabelText(`ข้อ ${row + 1} ตอบ ${LETTERS[v]}`);
const pressed = (c: HTMLElement, row: number) =>
  [0, 1, 2, 3, 4].filter((v) => cell(c, row, v).getAttribute('aria-pressed') === 'true');
const rows = (c: HTMLElement) => c.querySelectorAll('[data-row]').length;
const useSeed = (seed: number) => vi.spyOn(seedSource, 'next').mockReturnValue(seed);

beforeEach(() => {
  window.localStorage.clear();
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Similarity — setup', () => {
  it('loads with garbage settings; marks the past-paper source; 60 items in 5 minutes', () => {
    window.localStorage.setItem(SETTINGS_KEY, '{"level":"insane"');
    const { container } = render(<MockSimilarityTest />);
    expect(container.textContent).toMatch(/Similarity/);
    expect(container.textContent).toContain('ข้อสอบเก่า');
    expect(container.textContent).toContain(MOCK_SOURCE);
    expect(container.textContent).toMatch(/60 ข้อ 5 นาที/);
    expect(sanitizeSettings({ level: 'hard' })).toEqual({ level: 'hard' });
    for (const bad of [null, 'x', 7, { level: 3 }, { level: 'insane' }, []]) expect(sanitizeSettings(bad)).toEqual({ level: 'normal' });
  });

  it('the PDF sheet has all 60 rows, 6 drawings each, the source and an answer key', () => {
    const sheet = examSheet(4242);
    const html = sheetHtml(sheet);
    expect(html.match(/data-pdf-row=/g)).toHaveLength(60);
    expect(html.match(/<svg/g)!.length).toBe(60 * 6);
    expect(html).toContain('ANSWER KEY');
    expect(html).toContain(MOCK_SOURCE);
    const key = sheet.items.map((it) => LETTERS[it.answer]).join('');
    const shown = [...html.matchAll(/ak-letter">([A-E])</g)].map((m) => m[1]).join('');
    expect(shown).toBe(key);
  });
});

describe('Similarity — practice', () => {
  it('each answer is checked at once with the differences circled, locked, and reported once', () => {
    useSeed(9101);
    const sheet = practiceSheet(9101, 'easy');
    const { container } = render(<MockSimilarityTest />);
    fireEvent.click(within(container).getByRole('radio', { name: 'ง่าย' }));
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    expect(rows(container)).toBe(20);
    expect(container.querySelector('[data-review]')).toBeNull();

    const a0 = sheet.items[0]!.answer;
    const wrong = (a0 + 1) % 5;
    fireEvent.click(cell(container, 0, wrong));
    const review = container.querySelector('[data-review]') as HTMLElement;
    expect(review).not.toBeNull();
    expect(review.textContent).toContain(`เฉลย ${LETTERS[a0]}`);
    expect(review.querySelectorAll('[data-ring]').length).toBe(4);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 1 });

    // Row 2 is active now; answer it by key.
    fireEvent.keyDown(window, { key: LETTERS[sheet.items[1]!.answer]!.toLowerCase() });
    expect(pressed(container, 1)).toEqual([sheet.items[1]!.answer]);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });
    // An answered row is locked, by click and by key.
    fireEvent.click(cell(container, 0, a0));
    fireEvent.keyDown(window, { key: LETTERS[a0]! });
    expect(pressed(container, 0)).toEqual([wrong]);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });
    // The miss keeps its explanation; the latest answer shows one too.
    expect(container.querySelectorAll('[data-review]')).toHaveLength(2);

    fireEvent.click(within(container).getByText('จบชุดฝึก'));
    expect(container.querySelector('[data-finished]')).not.toBeNull();
    expect(container.querySelector('[data-review-list]')).not.toBeNull();
    expect(container.querySelector('[data-missed-kinds]')).not.toBeNull();
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });
  });

  it('an uncached sheet is built in slices behind a loading screen; the level is remembered', async () => {
    useSeed(9177);
    const { container } = render(<MockSimilarityTest />);
    fireEvent.click(within(container).getByRole('radio', { name: 'ยากกว่าข้อสอบเก่า' }));
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    expect(container.querySelector('[data-building]')).not.toBeNull();
    await waitFor(() => expect(rows(container)).toBe(20), { timeout: 30_000 });
    expect(JSON.parse(window.localStorage.getItem(SETTINGS_KEY)!)).toEqual({ level: 'hard' });
  }, 40_000);
});

describe('Similarity — exam', () => {
  it('60 rows on 3 pages, 5:00; keys answer and move; no feedback; submit asks about blanks; reported once', () => {
    useSeed(5150);
    const sheet = examSheet(5150);
    const { container } = render(<MockSimilarityTest />);
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toMatch(/5:00/);
    expect(within(container).getAllByRole('tab')).toHaveLength(3);
    expect(rows(container)).toBe(20);

    const a = sheet.items.map((it) => it.answer);
    fireEvent.click(cell(container, 0, (a[0]! + 1) % 5));
    fireEvent.click(cell(container, 0, a[0]!)); // change of mind
    expect(pressed(container, 0)).toEqual([a[0]]);
    fireEvent.keyDown(window, { key: String(a[1]! + 1) }); // row 2 active after answering row 1
    expect(pressed(container, 1)).toEqual([a[1]]);
    fireEvent.keyDown(window, { key: LETTERS[(a[2]! + 1) % 5]! });
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    fireEvent.keyDown(window, { key: 'Backspace' });
    expect(pressed(container, 2)).toEqual([]);
    expect(container.querySelector('[data-review]')).toBeNull();
    expect(container.querySelector('[data-ring]')).toBeNull();
    expect(container.textContent).not.toMatch(/เฉลย/);

    fireEvent.keyDown(window, { key: 'PageDown' });
    expect(within(container).getByLabelText('ข้อ 21 ตอบ A')).toBeTruthy();
    expect(within(container).queryByLabelText('ข้อ 1 ตอบ A')).toBeNull();
    fireEvent.keyDown(window, { key: 'PageDown' });
    expect(within(container).getByLabelText('ข้อ 60 ตอบ E')).toBeTruthy();

    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValue(true);
    const submit = within(container).getAllByText('ส่งคำตอบ')[0]!;
    fireEvent.click(submit);
    expect(container.querySelector('[data-finished]')).toBeNull();
    fireEvent.click(submit);
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(confirm.mock.calls[1]![0]).toMatch(/58 ข้อ/);
    expect(container.querySelector('[data-finished]')).not.toBeNull();
    expect(container.querySelectorAll('[data-review]')).toHaveLength(58);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 2, total: 60 });
  });

  it('time-out submits without asking, once', () => {
    useSeed(5151);
    const sheet = examSheet(5151);
    vi.useFakeTimers(FAKE);
    const { container } = render(<MockSimilarityTest />);
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    fireEvent.click(cell(container, 0, sheet.items[0]!.answer));
    const confirm = vi.spyOn(window, 'confirm');
    act(() => {
      vi.advanceTimersByTime(5 * 60 * 1000 + 500);
    });
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(confirm).not.toHaveBeenCalled();
    expect(container.querySelector('[data-finished]')).not.toBeNull();
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 60 });
  });
});

describe('Similarity — Part', () => {
  it('simulation: 60 rows, 5:00, onFinish once on submit, review stays, clock stops, nothing reported', () => {
    const sheet = examSheet(31337);
    vi.useFakeTimers(FAKE);
    const onFinish = vi.fn();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const { container } = render(<SimilarityPart seed={31337} mode="simulation" onFinish={onFinish} />);
    expect(within(container).getAllByLabelText('Back to home')[0]).toHaveProperty('disabled', true);
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toMatch(/5:00/);
    fireEvent.click(cell(container, 0, sheet.items[0]!.answer));
    fireEvent.click(cell(container, 1, (sheet.items[1]!.answer + 2) % 5));
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    fireEvent.click(within(container).getAllByText('ส่งคำตอบ')[0]!);
    expect(onFinish).toHaveBeenCalledTimes(1);
    const r = onFinish.mock.calls[0]![0];
    expect(r).toMatchObject({ partId: 'similarity', total: 60, right: 1, wrong: 1, blank: 58, k: 5 });
    expect(r.elapsedSec).toBeGreaterThanOrEqual(29);
    expect(container.querySelector('[data-review-list]')).not.toBeNull();
    expect(container.querySelectorAll('[data-review]')).toHaveLength(59);
    const clock = within(container).getByLabelText('เวลาที่เหลือ').textContent;
    act(() => {
      vi.advanceTimersByTime(10 * 60 * 1000);
    });
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toBe(clock);
    fireEvent.keyDown(window, { key: 'a' });
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 0 });
  });

  it('simulation time-out: onFinish once with every row blank and the full time', () => {
    examSheet(31338);
    vi.useFakeTimers(FAKE);
    const onFinish = vi.fn();
    const { container } = render(<SimilarityPart seed={31338} mode="simulation" onFinish={onFinish} />);
    act(() => {
      vi.advanceTimersByTime(5 * 60 * 1000 + 300);
    });
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]![0]).toMatchObject({ total: 60, blank: 60, elapsedSec: 300 });
    expect(container.querySelectorAll('[data-review]')).toHaveLength(60);
  });

  it('practice Part: the chosen level, per-row feedback, onFinish once, nothing reported', () => {
    const sheet = practiceSheet(777, 'hard');
    const onFinish = vi.fn();
    const { container } = render(<SimilarityPart seed={777} mode="practice" level="hard" onFinish={onFinish} />);
    expect(rows(container)).toBe(20);
    fireEvent.click(cell(container, 0, sheet.items[0]!.answer));
    expect(container.querySelector('[data-review]')).not.toBeNull();
    fireEvent.click(within(container).getByText('จบชุดฝึก'));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]![0]).toMatchObject({ partId: 'similarity', total: 20, right: 1, blank: 19 });
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 0 });
  });
});
