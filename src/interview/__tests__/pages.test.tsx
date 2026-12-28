import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { InterviewHub } from '../InterviewHub';
import { InterviewGuide } from '../InterviewGuide';
import { MockInterview } from '../MockInterview';
import { Pro2Form } from '../Pro2Form';
import { CaptainDrill } from '../CaptainDrill';
import { InterviewPrep } from '../InterviewPrep';
import { TechQA } from '../TechQA';
import { AvMed } from '../AvMed';
import { KEYS, leitnerMark, parseLeitner, setLaunch } from '../store';
import { FORM_FIELDS } from '../data/pro2Form';

const noop = () => {};

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});
afterEach(() => vi.restoreAllMocks());

describe('interview pages render', () => {
  it('hub lists questions and saves an answer', () => {
    render(<InterviewHub onHome={noop} onNav={noop} />);
    const first = screen.getAllByRole('button', { expanded: false })[0]!;
    fireEvent.click(first);
    const box = screen.getByLabelText(/คำตอบของฉัน/);
    fireEvent.change(box, { target: { value: 'My honest answer' } });
    expect(window.localStorage.getItem(KEYS.answers)).toContain('My honest answer');
  });

  it('guide renders every section', () => {
    render(<InterviewGuide onHome={noop} onNav={noop} />);
    for (const id of ['summary', 'competencies', 'group', 'captain', 'sources']) expect(document.getElementById(id)).not.toBeNull();
  });

  it('form autosaves and launches Pro 3', () => {
    const nav = vi.fn();
    render(<Pro2Form onHome={noop} onNav={nav} />);
    fireEvent.change(screen.getByLabelText(new RegExp(FORM_FIELDS[0]!.label.slice(0, 15).replace(/[?()]/g, '.'))), { target: { value: 'With my parents' } });
    expect(window.localStorage.getItem(KEYS.form)).toContain('With my parents');
    fireEvent.click(screen.getAllByRole('button', { name: /เริ่ม Pro 3 จากฟอร์มนี้/ })[0]!);
    expect(nav).toHaveBeenCalledWith('interview-mock');
    expect(window.sessionStorage.getItem(KEYS.launch)).toContain('form');
  });

  it('mock interview shows setup and a pending launch', () => {
    setLaunch({ kind: 'questions', ids: ['c-why-pilot'] });
    render(<MockInterview onHome={noop} onNav={noop} />);
    expect(screen.getByText(/พร้อมฝึก 1 ข้อ/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'เริ่มสัมภาษณ์' })).toBeInTheDocument();
  });

  it('captain drill renders its settings', () => {
    render(<CaptainDrill onHome={noop} onNav={noop} />);
    expect(screen.getAllByRole('button').length).toBeGreaterThan(3);
  });
});

describe('interview prep pages', () => {
  it('prep roadmap saves a ticked task', () => {
    render(<InterviewPrep onHome={noop} onNav={noop} />);
    const box = document.getElementById('task-w8-notice') as HTMLInputElement;
    expect(box).not.toBeNull();
    fireEvent.click(box);
    expect(box.checked).toBe(true);
    expect(window.localStorage.getItem(KEYS.prep)).toContain('w8-notice');
  });

  it('tech Q&A flips a card and saves "known"', () => {
    render(<TechQA onHome={noop} onNav={noop} />);
    fireEvent.click(screen.getByRole('button', { name: 'พลิกดูเฉลย' }));
    expect(screen.getByRole('button', { name: 'ดูคำถาม' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'รู้แล้ว' }));
    const stored = JSON.parse(window.localStorage.getItem(KEYS.techqa) ?? '{}') as Record<string, number>;
    expect(Object.values(stored)).toEqual([2]);
  });

  it('aviation medicine renders both figures', () => {
    render(<AvMed onHome={noop} onNav={noop} />);
    expect(document.querySelectorAll('svg').length).toBeGreaterThanOrEqual(2);
    expect(document.getElementById('caat')).not.toBeNull();
  });
});

describe('leitner boxes', () => {
  it('moves up on known, back to 1 on again, capped at the top box', () => {
    let l = leitnerMark({}, 'a', true);
    expect(l.a).toBe(2);
    for (let i = 0; i < 10; i++) l = leitnerMark(l, 'a', true);
    expect(l.a).toBe(5);
    expect(leitnerMark(l, 'a', false).a).toBe(1);
  });

  it('parses stored boxes defensively', () => {
    expect(parseLeitner({ a: 9, b: 0, c: 'x', d: 3 })).toEqual({ a: 5, b: 1, d: 3 });
    expect(parseLeitner(['a'])).toEqual({});
    expect(parseLeitner(null)).toEqual({});
  });
});
