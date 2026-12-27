import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, waitFor, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import { ScanMatchingTest, SETTINGS_KEY, TEST_ID, sanitizeSettings, seedSource } from '..';
import { boardHtml } from '../exportPdf';
import { boardFor, sessionSeeds } from '../generate';
import { SOURCE } from '../meta';
import { LETTERS, type Board } from '../types';

type Fakeable = 'setInterval' | 'clearInterval' | 'setTimeout' | 'clearTimeout' | 'Date' | 'performance';
const FAKE = { toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] as Fakeable[] };

const useSeed = (seed: number) => vi.spyOn(seedSource, 'next').mockReturnValue(seed);
const input = (c: HTMLElement) => within(c).getByLabelText('คู่ที่พบ เช่น 7S') as HTMLInputElement;
const type = (c: HTMLElement, s: string) => {
  const el = input(c);
  fireEvent.change(el, { target: { value: s } });
  fireEvent.submit(el.form!);
};
const feedback = (c: HTMLElement) => c.querySelector('[data-feedback]')!.textContent ?? '';
const chip = (c: HTMLElement, k: string) => c.querySelector(`[data-chip="${k}"]`);
/** A letter that is not this number's partner. */
const notPartner = (b: Board, num: number, avoid: string[] = []) =>
  LETTERS.find((l) => !b.pairs.some((p) => p.num === num && p.letter === l) && !avoid.includes(l))!;

beforeEach(() => {
  window.localStorage.clear();
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Scan matching — setup', () => {
  it('loads with garbage settings; extra-practice pill and source; 20 pairs; time choices 2:15 / 3:00 / 4:30; the 7S example', () => {
    window.localStorage.setItem(SETTINGS_KEY, '{"level":');
    const { container } = render(<ScanMatchingTest />);
    expect(container.textContent).toContain('Scan Similarity Matching');
    expect(container.textContent).toContain('ฝึกเพิ่ม');
    expect(container.textContent).toContain(SOURCE);
    expect(container.textContent).not.toMatch(/Pro 1 ·|ระดับ Pro 1/);
    expect(container.textContent).toMatch(/20 ข้อ · 3 นาที/);
    const times = within(container.querySelector('[data-time-choice]') as HTMLElement).getAllByRole('radio');
    expect(times.map((t) => t.textContent)).toEqual(['2:15', '3:00 (มาตรฐาน)', '4:30']);
    expect(times[1]!.getAttribute('aria-checked')).toBe('true');
    fireEvent.click(times[0]!);
    expect(container.textContent).toMatch(/20 ข้อ · 2:15 นาที/);
    expect(container.querySelector('[data-example]')!.textContent).toContain('7S');
    expect(sanitizeSettings({ level: 'hard' })).toEqual({ level: 'hard' });
    for (const bad of [null, 'x', 7, { level: 3 }, { level: 'insane' }, [], ['hard']]) expect(sanitizeSettings(bad)).toEqual({ level: 'normal' });
  });

  it('the PDF has both grids (50 tiles), the source, a 20-pair key and the 10 lures', () => {
    const b = boardFor(31337, 'normal');
    const html = boardHtml(b);
    expect(html.match(/data-pdf-tile=/g)).toHaveLength(50);
    expect(html.match(/<svg/g)).toHaveLength(50);
    expect(html.match(/data-pdf-key/g)).toHaveLength(20);
    expect(html.match(/data-pdf-lure/g)).toHaveLength(10);
    expect(html).toContain(SOURCE);
    const key = [...html.matchAll(/ak-qnum">(\d+)<\/span><span class="ak-letter">([A-Y])</g)].map((m) => `${m[1]}${m[2]}`);
    expect(key).toEqual(b.pairs.map((p) => `${p.num}${p.letter}`));
  });
});

describe('Scan matching — practice', () => {
  it('an uncached board is built behind a short loading line (clock not started)', async () => {
    useSeed(777001);
    const { container } = render(<ScanMatchingTest />);
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    expect(container.querySelector('[data-building]')).not.toBeNull();
    await waitFor(() => expect(container.querySelectorAll('[data-tile]')).toHaveLength(50), { timeout: 20_000 });
    expect(JSON.parse(window.localStorage.getItem(SETTINGS_KEY)!)).toEqual({ level: 'normal' });
  }, 30_000);

  it('✓/✗ at once; lenient typing; clicks; repeats ignored; wrong pairs removable; finishing all 20 shows the review; reported once', () => {
    useSeed(8080);
    const b = boardFor(8080, 'easy');
    const { container } = render(<ScanMatchingTest />);
    fireEvent.click(within(container).getByRole('radio', { name: 'ง่าย' }));
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    expect(container.querySelectorAll('[data-tile]')).toHaveLength(50);
    expect(container.querySelector('[data-stats]')!.textContent).toMatch(/ถูก/);

    const [p0, p1, p2, p3] = b.pairs;
    type(container, `${p0!.letter.toLowerCase()}${p0!.num}`); // "s7" style
    expect(feedback(container)).toMatch(/^✓/);
    expect(chip(container, `${p0!.num}${p0!.letter}`)!.textContent).toContain('✓');
    // The used number and letter are dimmed.
    expect(container.querySelector(`[data-group="1"] [data-tile="${p0!.num}"]`)!.getAttribute('data-look')).toBe('used');
    expect(container.querySelector(`[data-group="2"] [data-tile="${p0!.letter}"]`)!.getAttribute('data-look')).toBe('used');

    const bad = notPartner(b, p1!.num, [p0!.letter]);
    type(container, `${p1!.num} ${bad}`);
    expect(feedback(container)).toMatch(/^✗/);
    expect(chip(container, `${p1!.num}${bad}`)!.textContent).toContain('✗');
    type(container, `${p1!.num}${bad}`);
    expect(feedback(container)).toMatch(/ไปแล้ว/);
    type(container, '26A');
    expect(feedback(container)).toMatch(/ไม่มีรูปเลข 26/);
    type(container, 'hello');
    expect(feedback(container)).toMatch(/อ่าน/);

    // Click a group-2 tile, then its group-1 partner: replaces the wrong pair on that number.
    fireEvent.click(container.querySelector(`[data-group="2"] [data-tile="${p1!.letter}"]`)!);
    expect(container.querySelector(`[data-group="2"] [data-tile="${p1!.letter}"]`)!.getAttribute('data-look')).toBe('selected');
    fireEvent.click(container.querySelector(`[data-group="1"] [data-tile="${p1!.num}"]`)!);
    expect(feedback(container)).toMatch(/^✓/);
    expect(chip(container, `${p1!.num}${bad}`)).toBeNull();

    // A wrong pair can be removed; a right one cannot.
    const bad2 = notPartner(b, p2!.num, [p0!.letter, p1!.letter]);
    type(container, `${p2!.num}${bad2}`);
    fireEvent.click(within(container).getByLabelText(`ลบ ${p2!.num}${bad2}`));
    expect(chip(container, `${p2!.num}${bad2}`)).toBeNull();
    expect(within(container).queryByLabelText(`ลบ ${p0!.num}${p0!.letter}`)).toBeNull();
    expect(container.textContent).toMatch(/แม่น 50%/);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 0 });

    type(container, `${p2!.num}${p2!.letter}`);
    type(container, `${p3!.num}${p3!.letter}`);
    for (const p of b.pairs.slice(4)) type(container, `${p.num}${p.letter}`);
    // All 20 found: the board ends by itself.
    expect(container.querySelector('[data-finished]')).not.toBeNull();
    expect(container.querySelector('[data-score]')!.textContent).toMatch(/18/);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 18, total: 20 });
    const review = container.querySelector('[data-review-board]') as HTMLElement;
    expect(review.querySelectorAll('[data-tile]')).toHaveLength(50);
    expect(review.querySelectorAll('[data-lure]')).toHaveLength(10);
    expect(review.querySelectorAll('[data-lure] [data-ring]').length).toBeGreaterThanOrEqual(10);
    expect(review.querySelector('[data-wrong-list]')!.textContent).toContain(`${p1!.num}${bad}`);
    expect(review.querySelector('[data-wrong-list]')!.textContent).toContain(`${p2!.num}${bad2}`);
    expect(review.querySelector('[data-missed-list]')!.textContent).toContain('ครบทุกคู่');
    expect(JSON.parse(window.localStorage.getItem(SETTINGS_KEY)!)).toEqual({ level: 'easy' });
  });

  it('Hard serves 2 boards in a row, then one summary with both reviews', () => {
    useSeed(6161);
    const [s1, s2] = sessionSeeds(6161, 'hard');
    const b1 = boardFor(s1!, 'hard');
    const b2 = boardFor(s2!, 'hard');
    const { container } = render(<ScanMatchingTest />);
    fireEvent.click(within(container).getByRole('radio', { name: 'ยาก' }));
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    expect(container.textContent).toContain('กระดาน 1/2');
    type(container, `${b1.pairs[0]!.num}${b1.pairs[0]!.letter}`);
    fireEvent.click(within(container).getByText('จบกระดานนี้'));
    expect(container.textContent).toContain('กระดาน 2/2');
    expect(container.querySelector(`[data-group="1"] [data-tile="1"]`)).not.toBeNull();
    type(container, `${b2.pairs[0]!.num}${b2.pairs[0]!.letter}`);
    type(container, `${b2.pairs[1]!.num}${b2.pairs[1]!.letter}`);
    fireEvent.click(within(container).getByText('จบกระดานนี้'));
    expect(container.querySelector('[data-finished]')).not.toBeNull();
    expect(container.querySelectorAll('[data-review-board]')).toHaveLength(2);
    expect(container.textContent).toMatch(/3\s*\/\s*40/);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 3, total: 40 });
  });
});

describe('Scan matching — exam', () => {
  it('chosen time; no marks while running; a clash is refused; 20 entries ask to submit; score = right − wrong, reported once', () => {
    useSeed(5150);
    const b = boardFor(5150, 'normal');
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.useFakeTimers(FAKE);
    const { container } = render(<ScanMatchingTest />);
    fireEvent.click(within(container).getByRole('radio', { name: '4:30' }));
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toMatch(/4:30/);
    expect(container.querySelector('[data-stats]')!.textContent).not.toMatch(/ถูก|แม่น/);

    const [p0, p1] = b.pairs;
    const bad = notPartner(b, p0!.num);
    type(container, `${p0!.num}${bad}`);
    expect(feedback(container)).not.toMatch(/✓|✗|ผิด/);
    expect(chip(container, `${p0!.num}${bad}`)!.textContent).not.toMatch(/✓|✗/);
    type(container, `${p0!.num}${p0!.letter}`);
    expect(feedback(container)).toMatch(/กด ✕/);
    fireEvent.click(within(container).getByLabelText(`ลบ ${p0!.num}${bad}`));
    type(container, `${p0!.num}${p0!.letter}`);
    // 18 more right, then 1 wrong (two leftover lure tiles) = 20 entries.
    for (const p of b.pairs.slice(1, 19)) type(container, `${p.num}${p.letter}`);
    expect(confirm).not.toHaveBeenCalled();
    const usedL = new Set(b.pairs.slice(0, 19).map((p) => p.letter));
    const lureNum = b.g1.findIndex((t) => !b.pairs.some((p) => p.shape === t.shape)) + 1;
    const freeL = LETTERS.find((l) => !usedL.has(l) && l !== b.pairs[19]!.letter)!;
    type(container, `${lureNum}${freeL}`);
    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-finished]')).not.toBeNull();
    expect(container.querySelector('[data-score]')!.textContent).toMatch(/18\s*\/\s*20/);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 18, total: 20 });
    expect(p1).toBeDefined();
    act(() => {
      vi.advanceTimersByTime(300_000);
    });
    expect(readTestScore(TEST_ID)).toEqual({ correct: 18, total: 20 });
  });

  it('ends by itself at time-out (2:15) with blanks; a negative score reports 0', () => {
    useSeed(5151);
    const b = boardFor(5151, 'normal');
    vi.useFakeTimers(FAKE);
    const { container } = render(<ScanMatchingTest />);
    fireEvent.click(within(container).getByRole('radio', { name: '2:15' }));
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    type(container, `${b.pairs[0]!.num}${notPartner(b, b.pairs[0]!.num)}`);
    act(() => {
      vi.advanceTimersByTime(134_000);
    });
    expect(container.querySelector('[data-finished]')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(2_000);
    });
    expect(container.querySelector('[data-finished]')).not.toBeNull();
    expect(container.querySelector('[data-score]')!.textContent).toMatch(/-1\s*\/\s*20/);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 0, total: 20 });
    expect(container.querySelector('[data-missed-list]')!.textContent).toContain(`${b.pairs[0]!.num}${b.pairs[0]!.letter}`);
  });
});
