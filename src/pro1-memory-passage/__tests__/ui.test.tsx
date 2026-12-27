import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { readTestScore } from '@/shared/progress';
import { PRO1_MEMORY, pro1Part, type PartResult } from '@/pro1';
import { MemoryPassagePart, Pro1MemoryPassageTest, buildSitting } from '..';
import { FEEDBACK_AUTO_SEC } from '../Sitting';

type Faked = 'setInterval' | 'clearInterval' | 'setTimeout' | 'clearTimeout' | 'Date' | 'performance';
const FAKE = { toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date', 'performance'] as Faked[] };
const ANSWER_SEC = pro1Part('memory-passage').seconds;

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = () => {};
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const key = (k: string) => fireEvent.keyDown(window, { key: k });
const tick = (sec: number) =>
  act(() => {
    vi.advanceTimersByTime(sec * 1000);
  });
const clock = () => screen.getByLabelText(/เวลาที่เหลือ|เวลาที่ใช้/).textContent;

describe('Pro 1 Memory Passage — exam', () => {
  it('read 3:30 (no early exit) → talk → approximation → 20 questions on 6:00 → read-time question → result', () => {
    vi.useFakeTimers(FAKE);
    render(<Pro1MemoryPassageTest onHome={() => {}} />);
    fireEvent.click(screen.getByText('เริ่มสอบ'));
    // Read
    expect(screen.getByLabelText('Passage')).toBeTruthy();
    expect(clock()).toBe('3:30');
    expect(screen.queryByText('อ่านเสร็จแล้ว →')).toBeNull();
    tick(PRO1_MEMORY.readSec + 0.5);
    // Talk: captions on screen (no speech engine in jsdom → timed fallback)
    expect(screen.queryByLabelText('Passage')).toBeNull();
    expect(screen.getByTestId('caption').textContent).toMatch(/stop reading/);
    expect(screen.queryByText('ข้ามช่วงพูด →')).toBeNull();
    tick(20);
    expect(screen.getByTestId('caption').textContent).not.toMatch(/stop reading/);
    tick(PRO1_MEMORY.talkSec - 20 + 0.5);
    // Approximation sheet
    expect(screen.getAllByRole('button', { name: /^ข้อ \d+$/ })).toHaveLength(PRO1_MEMORY.approxItems);
    expect(clock()).toBe('5:00');
    key('C');
    fireEvent.click(screen.getByText('ส่งแบบประมาณค่า'));
    // Questions
    expect(screen.getAllByRole('button', { name: /^ข้อ \d+$/ })).toHaveLength(20);
    expect(clock()).toBe('6:00');
    key('A');
    expect(screen.queryByText(/^เฉลย/)).toBeNull();
    tick(ANSWER_SEC + 0.5);
    // Unscored read-time question
    expect(screen.getByText(/พอหรือไม่/)).toBeTruthy();
    fireEvent.click(screen.getByText('พอดี'));
    expect(screen.getByText('Memory Passage — ผลลัพธ์')).toBeTruthy();
    expect(screen.getByText('เฉลย: บทความและคำถาม')).toBeTruthy();
    expect(screen.getByText(/ประมาณค่าช่วงคั่น:/).textContent).toMatch(/\/ 10/);
    expect(screen.getByText(/เวลาอ่านพอไหม/).textContent).toContain('พอดี');
    expect(readTestScore('pro1-memory-passage').total).toBe(20);
  });
});

describe('Pro 1 Memory Passage — practice', () => {
  it('early exit from reading, skip talk and sheet, per-question feedback, per-item report', () => {
    render(<Pro1MemoryPassageTest />);
    fireEvent.click(screen.getByRole('radio', { name: 'ง่าย' }));
    fireEvent.click(screen.getByText('เริ่มฝึก'));
    fireEvent.click(screen.getByText('อ่านเสร็จแล้ว →'));
    fireEvent.click(screen.getByText('ข้ามช่วงพูด →'));
    fireEvent.click(screen.getByText('ข้ามไปตอบคำถาม →'));
    expect(screen.getAllByRole('button', { name: /^ข้อ \d+$/ })).toHaveLength(15);
    expect(screen.queryByLabelText('เวลาที่เหลือ')).toBeNull();
    key('B');
    expect(screen.getByText(/ประโยคในบทความจะแสดงในเฉลยตอนท้าย/)).toBeTruthy();
    expect(readTestScore('pro1-memory-passage').total).toBe(1);
    fireEvent.click(screen.getByText('จบคำถาม'));
    fireEvent.click(screen.getByText('ข้าม'));
    expect(screen.getByText('Memory Passage — ผลลัพธ์')).toBeTruthy();
    // Review marks each asked fact in the passage with its question number.
    expect(document.querySelectorAll('[data-fact] sup').length).toBe(15);
  });

  it('loads old or garbage saved settings without crashing', () => {
    for (const raw of ['{garbage', '"veryhard"', '{"level":[1]}', '0', '{"level":"easy"}']) {
      window.localStorage.setItem('pro1Memory:settings', raw);
      window.localStorage.setItem('pro1Memory:mute', raw);
      const { unmount } = render(<Pro1MemoryPassageTest />);
      expect(screen.getByText('เริ่มสอบ')).toBeTruthy();
      unmount();
    }
  });
});

describe('MemoryPassagePart (simulation)', () => {
  it('runs the whole sitting on its clocks, calls onFinish once, then shows the review', () => {
    vi.useFakeTimers(FAKE);
    const onFinish = vi.fn<(r: PartResult) => void>();
    render(<MemoryPassagePart seed={321} mode="simulation" onFinish={onFinish} />);
    const { set } = buildSitting('normal', 321);
    tick(PRO1_MEMORY.readSec + 0.5);
    tick(PRO1_MEMORY.talkSec + 0.5);
    tick(PRO1_MEMORY.approxSec + 0.5);
    key(String(set.questions[0]!.correctIndex + 1));
    tick(ANSWER_SEC + 0.5);
    expect(onFinish).not.toHaveBeenCalled();
    tick(FEEDBACK_AUTO_SEC + 0.5);
    expect(onFinish).toHaveBeenCalledTimes(1);
    const r = onFinish.mock.calls[0]![0];
    expect(r.partId).toBe('memory-passage');
    expect(r.total).toBe(20);
    expect(r.right).toBe(1);
    expect(r.k).toBe(4);
    expect(r.extra?.approxTotal).toBe(10);
    expect(r.extra?.approxRight).toBe(0);
    expect(r.extra?.readSec).toBe(PRO1_MEMORY.readSec);
    expect(r.extra?.readFeedback).toBe('skipped');
    expect(screen.getByText('Memory Passage — เฉลยบทความและคำถาม')).toBeTruthy();
    expect(document.querySelectorAll('[data-fact] sup').length).toBe(20);
    tick(600);
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('submit path: onFinish once after the read-time answer', () => {
    vi.useFakeTimers(FAKE);
    const onFinish = vi.fn();
    render(<MemoryPassagePart seed={9} mode="simulation" onFinish={onFinish} />);
    tick(PRO1_MEMORY.readSec + 0.5);
    tick(PRO1_MEMORY.talkSec + 0.5);
    fireEvent.click(screen.getByText('ส่งแบบประมาณค่า'));
    fireEvent.click(screen.getByText('ส่งคำตอบ'));
    fireEvent.click(screen.getByText('ไม่พอ'));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]![0].extra.readFeedback).toBe('short');
    expect(onFinish.mock.calls[0]![0].blank).toBe(20);
  });
});
