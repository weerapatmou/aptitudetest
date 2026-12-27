import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import type { PartResult } from '@/pro1';
import { Pro1ShapeFieldTest, ShapeFieldPart } from '..';
import { generateSession } from '../generate';
import { buildShapeFieldHtml } from '../exportPdf';
import type { AnswerLayout, Item } from '../types';

const TEST_ID = 'pro1-shape-field';
const RANDOM = 0.123456;
const SEED = (RANDOM * 1e9) | 0; // what randomSeed() returns under the mock
const FAKE: Parameters<typeof vi.useFakeTimers>[0] = { toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] };
const KEY = 'pro1ShapeField:settings';

const build = () =>
  act(() => {
    vi.advanceTimersByTime(20);
  });
const wrongLetter = (it: Item) => (it.letter === 'Z' ? 'Y' : 'Z');
const cards = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('[data-testid="card"]')];
const current = (c: HTMLElement) => c.querySelector<HTMLInputElement>('[data-testid="card"][data-state="current"] input');
/** Type into the current card's box (as the browser does: the value changes). */
const type = (c: HTMLElement, ch: string) => {
  const el = current(c);
  if (!el) throw new Error('no current card');
  fireEvent.change(el, { target: { value: ch } });
};
const key = (k: string) => fireEvent.keyDown(window, { key: k });
const setLayout = (layout: AnswerLayout, level = 'normal') => window.localStorage.setItem(KEY, JSON.stringify({ level, layout }));

beforeEach(() => {
  window.localStorage.clear();
  vi.useFakeTimers(FAKE);
  vi.spyOn(Math, 'random').mockReturnValue(RANDOM);
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('strip layout', () => {
  it('practice: one strip and exactly its 10 cards; typed letters commit in order, case-insensitive, with ✓/✗ and a reason; earlier cards lock', () => {
    const { container } = render(<Pro1ShapeFieldTest />);
    fireEvent.click(within(container).getByRole('radio', { name: 'ง่าย' }));
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    build();
    const s = generateSession(SEED, 'easy', 'strip');
    const [i0, i1, i2] = s.items as [Item, Item, Item];

    // The strip shows exactly its 10 targets as cards, in order; only the first is enabled.
    expect(container.querySelectorAll('svg[data-picture]')).toHaveLength(1);
    expect(container.querySelector('svg[data-picture]')!.getAttribute('data-picture')).toBe('0');
    expect(container.querySelectorAll('svg[data-picture] text[data-label]')).toHaveLength(20);
    const cs = cards(container);
    expect(cs).toHaveLength(10);
    expect(cs.map((c) => Number(c.dataset.item))).toEqual(s.items.slice(0, 10).map((it) => it.index));
    expect(cs.map((c) => c.querySelector('[data-testid="card-icon"]')!.getAttribute('data-number'))).toEqual(s.items.slice(0, 10).map((it) => String(it.number)));
    expect(cs.map((c) => c.dataset.state)).toEqual(['current', ...Array(9).fill('later')]);
    expect(cs.filter((c) => !c.querySelector('input')!.disabled)).toHaveLength(1);
    const inp = current(container)!;
    expect([inp.getAttribute('inputmode'), inp.getAttribute('autocapitalize'), inp.getAttribute('autocomplete')]).toEqual(['text', 'characters', 'off']);

    // Lower case is fine; ✓ at once, no "next" step.
    type(container, i0.letter.toLowerCase());
    expect(cards(container)[0]!.dataset.state).toBe('done');
    expect(cards(container)[0]!.querySelector('input')!.value).toBe(i0.letter);
    expect(cards(container)[0]!.querySelector('[data-verdict]')!.getAttribute('data-verdict')).toBe('right');
    expect(cards(container)[1]!.dataset.state).toBe('current');
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 1 });

    // A digit or Backspace does nothing.
    type(container, '7');
    fireEvent.keyDown(current(container)!, { key: 'Backspace' });
    expect(cards(container)[1]!.dataset.state).toBe('current');
    // A locked earlier card ignores input.
    fireEvent.change(cards(container)[0]!.querySelector('input')!, { target: { value: 'q' } });
    expect(cards(container)[0]!.querySelector('input')!.value).toBe(i0.letter);
    expect(cards(container)[0]!.querySelector('input')!.disabled).toBe(true);

    // Wrong: ✗ and a short reason that names the shape typed (or says it is not there).
    type(container, wrongLetter(i1));
    expect(cards(container)[1]!.querySelector('[data-verdict]')!.getAttribute('data-verdict')).toBe('wrong');
    expect(within(container).getByTestId('reason').textContent).toMatch(/^ข้อ 2 ✗ [A-Z] (อยู่ใน|ไม่มีในภาพนี้)/);
    expect(container.querySelector('[data-ring="#16a34a"]')).toBeTruthy();
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });
    // Keys typed with no box focused answer the current card too.
    key(i2.letter);
    expect(cards(container)[2]!.querySelector('input')!.value).toBe(i2.letter);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 2, total: 3 });

    // After card 10 the practice run pauses on the strip, then the next strip replaces it.
    for (const it of s.items.slice(3, 10)) type(container, it.letter);
    expect(within(container).getByTestId('strip-pause').textContent).toMatch(/แถบที่ 1 เสร็จ · ถูก 9\/10/);
    expect(current(container)).toBeNull();
    // One mistake ringed at a time: the reason list picks which.
    const reason = within(container).getByTestId('reason');
    expect(reason.getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelectorAll('[data-ring="#16a34a"]')).toHaveLength(1);
    key('Enter');
    expect(container.querySelector('svg[data-picture]')!.getAttribute('data-picture')).toBe('1');
    expect(cards(container).map((c) => Number(c.dataset.item))).toEqual(s.items.slice(10, 20).map((it) => it.index));
    expect(within(container).getByTestId('picture-no').textContent).toMatch(/แถบ 2\/5 · ข้อ 11–20/);

    fireEvent.click(within(container).getByText('จบการฝึก'));
    expect(within(container).getByTestId('review')).toBeTruthy();
    expect(readTestScore(TEST_ID)).toEqual({ correct: 9, total: 10 });
  });

  it('exam: 50 items in order through 5 strips, no marks; the strip changes right after card 10; reports once', () => {
    setLayout('strip');
    const { container } = render(<Pro1ShapeFieldTest />);
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    build();
    const s = generateSession(SEED, 'normal', 'strip');
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toBe('6:00');
    expect(container.querySelectorAll('svg[data-picture] text[data-label]')).toHaveLength(32);
    for (const [i, it] of s.items.entries()) {
      expect(container.querySelector('svg[data-picture]')!.getAttribute('data-picture')).toBe(String(Math.floor(i / 10)));
      expect(Number(container.querySelector('[data-testid="card"][data-state="current"]')!.getAttribute('data-item'))).toBe(i);
      type(container, i % 7 === 3 ? wrongLetter(it) : it.letter.toLowerCase());
      if (i < 49) {
        expect(container.querySelector('[data-verdict]')).toBeNull();
        expect(container.querySelector('[data-ring]')).toBeNull();
      }
    }
    // The last answer submits.
    expect(within(container).getByTestId('review')).toBeTruthy();
    const wrong = s.items.filter((_, i) => i % 7 === 3).length;
    expect(readTestScore(TEST_ID)).toEqual({ correct: 50 - wrong, total: 50 });
    expect(within(container).getByTestId('review-verdict').textContent).toMatch(/พิมพ์ [A-Z] — ผิด · เฉลย [A-Z]/);
  });

  it('exam time-out: unanswered cards are blank', () => {
    setLayout('strip');
    const { container } = render(<Pro1ShapeFieldTest />);
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    build();
    const s = generateSession(SEED, 'normal', 'strip');
    type(container, s.items[0]!.letter);
    type(container, s.items[1]!.letter);
    act(() => {
      vi.advanceTimersByTime(361_000);
    });
    expect(within(container).getByTestId('review')).toBeTruthy();
    expect(readTestScore(TEST_ID)).toEqual({ correct: 2, total: 50 });
  });
});

describe('sheet layout', () => {
  it('one picture and all 50 cards; answers go down the cards in order; practice marks each card', () => {
    setLayout('sheet', 'easy');
    const { container } = render(<Pro1ShapeFieldTest />);
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    build();
    const s = generateSession(SEED, 'easy', 'sheet');
    expect(container.querySelectorAll('svg[data-picture]')).toHaveLength(1);
    expect(container.querySelectorAll('svg[data-picture] text[data-label]')).toHaveLength(60);
    expect(cards(container)).toHaveLength(50);
    expect(cards(container).map((c) => Number(c.dataset.item))).toEqual(s.items.map((it) => it.index));
    for (const [i, it] of s.items.slice(0, 49).entries()) type(container, i === 4 ? wrongLetter(it) : it.letter);
    expect(cards(container).filter((c) => c.querySelector('[data-verdict="right"]'))).toHaveLength(48);
    expect(cards(container).filter((c) => c.querySelector('[data-verdict="wrong"]'))).toHaveLength(1);
    expect(cards(container)[49]!.dataset.state).toBe('current');
    // Practice on a sheet ends with the last card.
    type(container, s.items[49]!.letter);
    expect(within(container).getByTestId('review')).toBeTruthy();
    expect(readTestScore(TEST_ID)).toEqual({ correct: 49, total: 50 });
  });

  it('exam: 50 items, 6:00, no marks, earlier cards locked', () => {
    setLayout('sheet');
    const { container } = render(<Pro1ShapeFieldTest />);
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    build();
    const s = generateSession(SEED, 'normal', 'sheet');
    expect(container.querySelectorAll('svg[data-picture] text[data-label]')).toHaveLength(110);
    type(container, s.items[0]!.letter);
    type(container, wrongLetter(s.items[1]!));
    const cs = cards(container);
    expect(cs.slice(0, 3).map((c) => c.dataset.state)).toEqual(['done', 'done', 'current']);
    expect(cs.slice(0, 2).every((c) => c.querySelector('input')!.disabled)).toBe(true);
    expect(container.querySelector('[data-verdict]')).toBeNull();
    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 50 });
  });
});

describe('Part with a layout', () => {
  it('default (strip) calls onFinish once at time-out with k = 26, then shows the review', () => {
    const onFinish = vi.fn<(r: PartResult) => void>();
    const { container } = render(<ShapeFieldPart seed={777} mode="simulation" onFinish={onFinish} />);
    build();
    const s = generateSession(777, 'normal', 'strip');
    expect(cards(container)).toHaveLength(10);
    type(container, s.items[0]!.letter);
    type(container, wrongLetter(s.items[1]!));
    act(() => {
      vi.advanceTimersByTime(361_000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    const r = onFinish.mock.calls[0]![0];
    expect(r.partId).toBe('shape-scanning');
    expect([r.total, r.right, r.wrong, r.blank, r.k]).toEqual([50, 1, 1, 48, 26]);
    expect(within(container).getByTestId('review')).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(readTestScore(TEST_ID).total).toBe(0); // the simulation host reports, not the part
  });

  for (const layout of ['strip', 'sheet', 'choice'] as const)
    it(`${layout}: all 50 answered in order → onFinish once, all right`, () => {
      const onFinish = vi.fn<(r: PartResult) => void>();
      const { container } = render(<ShapeFieldPart seed={5} mode="simulation" onFinish={onFinish} layout={layout} />);
      build();
      const s = generateSession(5, 'normal', layout);
      for (const it of s.items) {
        if (layout === 'choice') key(String(it.answer + 1));
        else type(container, it.letter.toLowerCase());
      }
      expect(onFinish).toHaveBeenCalledTimes(1);
      const r = onFinish.mock.calls[0]![0];
      expect([r.right, r.k]).toEqual([50, layout === 'choice' ? 5 : 26]);
      fireEvent.click(within(container).queryByText('ส่งคำตอบ') ?? document.body);
      expect(onFinish).toHaveBeenCalledTimes(1);
    });
});

describe('PDF of the typed layouts', () => {
  it('strip: 5 strips, each followed by its 10 cards with empty boxes; the answer key last', () => {
    const s = generateSession(321, 'normal', 'strip');
    const html = buildShapeFieldHtml(s);
    expect(html.match(/<svg[^>]*viewBox="0 0 800 170"/g)).toHaveLength(5);
    expect(html.match(/viewBox="0 0 64 64"/g)).toHaveLength(50);
    expect(html.indexOf('ANSWER KEY')).toBeGreaterThan(html.lastIndexOf('viewBox="0 0 64 64"'));
    for (const it of s.items) expect(html).toContain(`>${it.index + 1}</b>`);
  });
  it('sheet: the picture, then 50 cards in 4 columns, then the key', () => {
    const s = generateSession(321, 'normal', 'sheet');
    const html = buildShapeFieldHtml(s);
    expect(html.match(/<svg[^>]*viewBox="0 0 640 780"/g)).toHaveLength(1);
    expect(html.match(/viewBox="0 0 64 64"/g)).toHaveLength(50);
    expect(html).toContain('grid-template-columns:repeat(4,1fr)');
    expect(html.indexOf('ANSWER KEY')).toBeGreaterThan(html.lastIndexOf('viewBox="0 0 64 64"'));
  });
});
