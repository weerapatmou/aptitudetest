import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { RoundConfirm } from '@/shared/progress/RoundConfirm';
import { closePractice, readSessions, SESSIONS_KEY } from '@/shared/progress/sessions';
import { readTestScore, reportResult } from '@/shared/progress';
import type { Session } from '@/shared/progress/sessionLog';
import { TEST_DOMAIN } from '@/shared/progress/domains';
import { TEST_IDS } from '@/demo/home/catalog';
import { ProgressPage } from '../ProgressPage';
import { HomePage } from '@/demo/home/HomePage';

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});
afterEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

const noop = () => {};

describe('domains', () => {
  it('every test but the full simulation belongs to an ability domain', () => {
    for (const id of TEST_IDS) {
      if (id === 'pro1-sim') expect(TEST_DOMAIN[id]).toBeNull();
      else expect(TEST_DOMAIN[id], id).not.toBeNull();
    }
  });
});

describe('RoundConfirm', () => {
  it('asks after a timed round and saves on "บันทึก"', () => {
    render(<RoundConfirm />);
    act(() => reportResult('pro1-number-series', 15, 20, { round: { right: 15, wrong: 3, blank: 2, total: 20, k: 5 } }));
    expect(screen.getByText('บันทึกรอบนี้เข้าสถิติไหม?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'บันทึก' }));
    expect(screen.queryByText('บันทึกรอบนี้เข้าสถิติไหม?')).toBeNull();
    expect(readSessions()).toHaveLength(1);
    expect(readSessions()[0]!.x).toBeUndefined();
  });

  it('"ไม่นับรอบนี้" asks why and leaves the round out', () => {
    render(<RoundConfirm />);
    act(() => reportResult('pro1-number-series', 15, 20, { round: { right: 15, wrong: 3, blank: 2, total: 20 } }));
    fireEvent.click(screen.getByRole('button', { name: 'ไม่นับรอบนี้' }));
    fireEvent.click(screen.getByRole('button', { name: 'ถูกรบกวน' }));
    expect(readSessions()[0]).toMatchObject({ x: 1, why: 'disturbed' });
    expect(readTestScore('pro1-number-series')).toEqual({ correct: 0, total: 0 });
  });

  it('shows a toast for saved practice with an undo', () => {
    render(<RoundConfirm />);
    act(() => {
      for (let i = 0; i < 4; i++) reportResult('rotation', 1, 1);
      closePractice(Date.now(), { keep: 'home' });
    });
    expect(screen.getByRole('status').textContent).toContain('4 ข้อ');
    fireEvent.click(screen.getByRole('button', { name: 'ไม่นับ' }));
    expect(readSessions()[0]!.x).toBe(1);
    expect(screen.queryByRole('status')).toBeNull();
  });
});

describe('ProgressPage', () => {
  it('renders an empty state', () => {
    render(<ProgressPage sub="" onSub={noop} onSelect={noop} onNav={noop} />);
    expect(screen.getByRole('heading', { name: 'พัฒนาการ' })).toBeTruthy();
    expect(screen.getByText(/พอจบรอบจะมีถามว่าจะบันทึกเข้าสถิติไหม/)).toBeTruthy();
  });

  it('shows status per domain and opens a test detail with its rounds', () => {
    const now = Date.now();
    const rounds: Session[] = [40, 45, 50].map((p, i) => ({
      id: `r${i}`,
      t: now - (3 - i) * 3_600_000,
      test: 'pro1-deviation',
      mode: 'exam',
      n: 20,
      r: p / 5,
      w: 0,
      b: 20 - p / 5,
    }));
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(rounds));
    const { unmount } = render(<ProgressPage sub="" onSub={noop} onSelect={noop} onNav={noop} />);
    expect(screen.getByText('วันนี้ควรฝึก')).toBeTruthy();
    expect(screen.getAllByText('ต้องฝึกเพิ่ม').length).toBeGreaterThan(0);
    unmount();

    render(<ProgressPage sub="pro1-deviation" onSub={noop} onSelect={noop} onNav={noop} />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('ตรวจชื่อและตัวเลข');
    expect(screen.getAllByRole('row')).toHaveLength(4); // header + 3 rounds
    fireEvent.click(screen.getAllByRole('button', { name: 'ไม่นับรอบนี้' })[0]!);
    expect(readSessions().filter((s) => s.x)).toHaveLength(1);
  });
});

describe('Home entry points', () => {
  it('shows the progress page as a button and opens it', () => {
    const opened: string[] = [];
    render(<HomePage onSelect={noop} onOpenSiap={noop} onOpenPage={(m) => opened.push(m)} />);
    const button = screen.getByRole('button', { name: 'ดูพัฒนาการรายด้าน' });
    expect(screen.getByText('ด้านไหนควรฝึกเพิ่ม ด้านไหนรักษาระดับ')).toBeTruthy();
    fireEvent.click(button);
    expect(opened).toEqual(['progress']);
  });

  it('names the weakest abilities once rounds are logged', () => {
    const now = Date.now();
    const rounds: Session[] = [0, 1, 2].map((i) => ({
      id: `s${i}`, t: now - (3 - i) * 3600_000, test: 'pro1-number-series', mode: 'exam', n: 20, r: 6, w: 10, b: 4, k: 5,
    }));
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(rounds));
    render(<HomePage onSelect={noop} onOpenPage={noop} />);
    expect(screen.getByText(/^ควรเน้น: /)).toBeTruthy();
  });
});
