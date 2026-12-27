import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, within } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import type { PartResult } from '@/pro1';
import { Pro1ShapeFieldTest, ShapeFieldPart, sanitizeSettings } from '..';
import { generateSession } from '../generate';
import { buildShapeFieldHtml } from '../exportPdf';
import type { Item } from '../types';

const TEST_ID = 'pro1-shape-field';
const RANDOM = 0.123456;
const SEED = (RANDOM * 1e9) | 0; // what randomSeed() returns under the mock
const FAKE: Parameters<typeof vi.useFakeTimers>[0] = { toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] };

const choice = (c: HTMLElement, letter: string) => within(c).getByLabelText(`ตัวเลือก ${letter}`);
const wrongIndex = (it: Item) => (it.answer + 1) % 5;
const key = (k: string) => fireEvent.keyDown(window, { key: k });
/** The session is built just after the first paint. */
const build = () =>
  act(() => {
    vi.advanceTimersByTime(20);
  });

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

describe('Shape Field — setup', () => {
  it('shows the format, the levels and the how-to; old or garbage settings load safely', () => {
    expect(sanitizeSettings(null)).toEqual({ level: 'normal', layout: 'strip' });
    expect(sanitizeSettings('x')).toEqual({ level: 'normal', layout: 'strip' });
    expect(sanitizeSettings({ level: 'expert', count: 9 })).toEqual({ level: 'normal', layout: 'strip' });
    expect(sanitizeSettings({ level: 'hard' })).toEqual({ level: 'hard', layout: 'strip' });
    expect(sanitizeSettings({ level: 'easy', layout: 'sheet' })).toEqual({ level: 'easy', layout: 'sheet' });
    expect(sanitizeSettings({ layout: 'grid' })).toEqual({ level: 'normal', layout: 'strip' });
    expect(sanitizeSettings({ layout: 7 })).toEqual({ level: 'normal', layout: 'strip' });
    window.localStorage.setItem('pro1ShapeField:settings', '{"level":42,"mode":"exam"}');
    window.localStorage.setItem('pro1ShapeField:lastSeed', '"garbage"');
    const { container } = render(<Pro1ShapeFieldTest />);
    expect(container.textContent).toMatch(/50 ข้อ · 6 นาที/);
    expect(container.textContent).toMatch(/ห้ามข้ามข้อ/);
    expect(within(container).getByRole('radio', { name: 'ระดับ Pro 1' }).getAttribute('aria-checked')).toBe('true');
    // The answer layout defaults to the strip; the choice is persisted.
    expect(within(container).getByRole('radio', { name: /แถบ 10 ข้อ/ }).getAttribute('aria-checked')).toBe('true');
    fireEvent.click(within(container).getByRole('radio', { name: /เลือก 1 ใน 5/ }));
    expect(JSON.parse(window.localStorage.getItem('pro1ShapeField:settings')!)).toMatchObject({ layout: 'choice' });
    expect(within(container).getByRole('radio', { name: /เลือก 1 ใน 5/ }).getAttribute('aria-checked')).toBe('true');
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    expect(container.textContent).toMatch(/กำลังสร้างภาพ/);
    build();
    expect(container.textContent).toMatch(/ข้อ 1\/50/);
  });
});

const choiceLayout = () => window.localStorage.setItem('pro1ShapeField:settings', JSON.stringify({ level: 'normal', layout: 'choice' }));

describe('Shape Field — choice layout, practice', () => {
  it('in order only; each answer is checked, explained, ringed and reported once; review at the end', () => {
    choiceLayout();
    const { container } = render(<Pro1ShapeFieldTest />);
    fireEvent.click(within(container).getByRole('radio', { name: 'ง่าย' }));
    fireEvent.click(within(container).getByText('เริ่มฝึก'));
    build();
    const s = generateSession(SEED, 'easy');
    const [i0, i1] = s.items as [Item, Item];

    expect(container.textContent).toMatch(/ข้อ 1\/50/);
    expect(container.textContent).toMatch(/ภาพ 1\/5/);
    expect(container.querySelectorAll('[role="group"] button')).toHaveLength(5);
    expect(within(container).queryByLabelText('เวลาที่เหลือ')).toBeNull(); // no countdown in practice
    // The prompt is the kind icon and the number.
    const prompt = within(container).getAllByTestId('prompt')[0]!;
    expect(prompt.getAttribute('data-kind')).toBe(i0.kind);
    expect(prompt.textContent).toBe(String(i0.number));
    // 50 outlines and 50 labels on the picture.
    expect(container.querySelectorAll('svg[data-picture] path[data-kind]')).toHaveLength(50);
    expect(container.querySelectorAll('svg[data-picture] text[data-label]')).toHaveLength(50);

    fireEvent.click(choice(container, i0.choices[i0.answer]!.letter));
    expect(container.textContent).toMatch(/ถูกต้อง/);
    expect(container.querySelector('[data-ring="#16a34a"]')).toBeTruthy();
    // Locked while the feedback shows.
    fireEvent.click(choice(container, i0.choices[wrongIndex(i0)]!.letter));
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 1 });

    key('Enter');
    expect(container.textContent).toMatch(/ข้อ 2\/50/);
    // Keyboard: the letter itself answers.
    key(i1.choices[wrongIndex(i1)]!.letter.toLowerCase());
    expect(container.textContent).toMatch(new RegExp(`ยังไม่ถูก — เฉลย ${i1.choices[i1.answer]!.letter}`));
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });

    key('Enter');
    fireEvent.click(within(container).getByText('จบการฝึก'));
    expect(within(container).getByTestId('review')).toBeTruthy();
    expect(within(container).getByTestId('tip').textContent).toMatch(/กวาดตาหาเฉพาะ/);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 1, total: 2 });
  });
});

describe('Shape Field — choice layout, exam', () => {
  it('50 items, 6:00, no feedback; next prompt at once; auto-submits at 0:00 and reports once', () => {
    choiceLayout();
    const { container } = render(<Pro1ShapeFieldTest />);
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    build();
    const s = generateSession(SEED, 'normal');
    expect(container.textContent).toMatch(/0\/50/);
    expect(within(container).getByLabelText('เวลาที่เหลือ').textContent).toBe('6:00');
    expect(container.querySelectorAll('svg[data-picture] text[data-label]')).toHaveLength(105);

    const items = s.items;
    fireEvent.click(choice(container, items[0]!.choices[items[0]!.answer]!.letter)); // right
    expect(container.textContent).not.toMatch(/ถูกต้อง|ยังไม่ถูก/);
    expect(container.querySelector('[data-ring]')).toBeNull();
    expect(container.textContent).toMatch(/ข้อ 2\/50/);
    key(String(wrongIndex(items[1]!) + 1)); // wrong, by position key
    key(String(items[2]!.answer + 1)); // right
    expect(container.textContent).toMatch(/ข้อ 4\/50/);
    expect(container.textContent).toMatch(/3\/50/);
    // No way back: no previous / item-jump controls while running.
    expect([...container.querySelectorAll('button')].some((b) => /ข้อก่อน|ย้อน/.test(b.textContent ?? ''))).toBe(false);
    expect(within(container).queryByLabelText('ข้อ 1')).toBeNull();

    act(() => {
      vi.advanceTimersByTime(361_000);
    });
    expect(within(container).getByTestId('review')).toBeTruthy();
    expect(container.textContent).toMatch(/ผลลัพธ์/);
    expect(readTestScore(TEST_ID)).toEqual({ correct: 2, total: 50 });
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(readTestScore(TEST_ID)).toEqual({ correct: 2, total: 50 });
  });

  it('the picture changes after every 10th item', () => {
    choiceLayout();
    const { container } = render(<Pro1ShapeFieldTest />);
    fireEvent.click(within(container).getByText('เริ่มสอบ'));
    build();
    const s = generateSession(SEED, 'normal');
    const pic = () => container.querySelector('svg[data-picture]')!.getAttribute('data-picture');
    expect(pic()).toBe('0');
    for (let i = 0; i < 9; i++) key(String(s.items[i]!.answer + 1));
    expect(pic()).toBe('0');
    key(String(s.items[9]!.answer + 1));
    expect(pic()).toBe('1');
    expect(within(container).getByTestId('picture-no').textContent).toMatch(/ภาพ 2\/5 · ข้อ 1\/10/);
  });
});

describe('Shape Field — Part (simulation), choice layout', () => {
  it('calls onFinish once at time-out, stops, and shows the review', () => {
    const onFinish = vi.fn<(r: PartResult) => void>();
    const { container } = render(<ShapeFieldPart seed={777} mode="simulation" onFinish={onFinish} layout="choice" />);
    build();
    const s = generateSession(777, 'normal');
    expect(container.textContent).toMatch(/0\/50/);
    expect(within(container).queryByLabelText('Back to home')!.hasAttribute('disabled')).toBe(true);
    key(String(s.items[0]!.answer + 1));
    key(String(wrongIndex(s.items[1]!) + 1));
    act(() => {
      vi.advanceTimersByTime(361_000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
    const r = onFinish.mock.calls[0]![0];
    expect(r.partId).toBe('shape-scanning');
    expect([r.total, r.right, r.wrong, r.blank, r.k]).toEqual([50, 1, 1, 48, 5]);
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
    const { container } = render(<ShapeFieldPart seed={99} mode="simulation" onFinish={onFinish} layout="choice" />);
    build();
    fireEvent.click(within(container).getByText('ส่งคำตอบ'));
    fireEvent.click(within(container).queryByText('ส่งคำตอบ') ?? document.body);
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(within(container).getByTestId('review')).toBeTruthy();
    cleanup();

    const onFinish2 = vi.fn<(r: PartResult) => void>();
    const s = generateSession(5, 'normal');
    const v = render(<ShapeFieldPart seed={5} mode="simulation" onFinish={onFinish2} layout="choice" />);
    build();
    for (const it of s.items) key(String(it.answer + 1));
    expect(onFinish2).toHaveBeenCalledTimes(1);
    expect(onFinish2.mock.calls[0]![0].right).toBe(50);
    expect(within(v.container).getByTestId('review')).toBeTruthy();
  });
});

describe('Shape Field — PDF', () => {
  it('prints 5 pictures with their 50 prompts and an answer key', () => {
    const s = generateSession(321, 'normal');
    const html = buildShapeFieldHtml(s);
    expect(html.match(/<svg[^>]*viewBox="0 0 756 504"/g)).toHaveLength(5);
    for (const it of s.items) expect(html).toContain(`<b style="width:24px;">${it.index + 1}.</b>`);
  });
});
