import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { RoundConfirm } from '../RoundConfirm';
import { TestStatsSheet } from '../TestStatsPanel';
import { TestStatsContext } from '../statsContext';
import { readSessions } from '../sessions';
import { reportResult } from '..';
import { BackBrand } from '@/shared/layout';

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});
afterEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

describe('statistics after a round', () => {
  it('turns the count-this-round card into the test statistics, with links to the progress pages', () => {
    const open = vi.fn();
    render(<RoundConfirm onOpenProgress={open} />);
    act(() => reportResult('pro1-number-series', 15, 20, { round: { right: 15, wrong: 3, blank: 2, total: 20, k: 5 } }));
    expect(screen.getByText('รอบแรกของชุดนี้ที่จะเข้าสถิติ')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'บันทึก' }));

    expect(screen.getByText('บันทึกเข้าสถิติแล้ว')).toBeTruthy();
    // 15 right, 3 wrong at k = 5: (15 − 0.75) / 20 = 71.25
    const figs = screen.getAllByRole('definition').map((d) => d.textContent);
    expect(figs[0]).toBe('71');
    fireEvent.click(screen.getByRole('button', { name: 'ดูสถิติชุดนี้ทั้งหมด →' }));
    expect(open).toHaveBeenCalledWith('pro1-number-series');
    expect(screen.queryByText('บันทึกเข้าสถิติแล้ว')).toBeNull();
  });

  it('the next round prompt shows the level so far', () => {
    render(<RoundConfirm />);
    act(() => reportResult('pro1-number-series', 16, 20, { round: { right: 16, wrong: 4, total: 20 } }));
    fireEvent.click(screen.getByRole('button', { name: 'บันทึก' }));
    fireEvent.click(screen.getByRole('button', { name: 'ปิด' }));
    act(() => reportResult('pro1-number-series', 10, 20, { round: { right: 10, wrong: 10, total: 20 } }));
    expect(screen.getByText(/ระดับตอนนี้ 80 · ดีที่สุด 80 · 1 รอบที่นับ/)).toBeTruthy();
  });

  it('a submitted practice sheet is saved at once and shows its statistics, with an undo', () => {
    render(<RoundConfirm />);
    act(() => reportResult('cube-counting', 8, 10, { sheet: true }));
    expect(readSessions()).toHaveLength(1);
    expect(readSessions()[0]).toMatchObject({ test: 'cube-counting', mode: 'practice', r: 8, n: 10 });
    expect(screen.getByText(/บันทึกเป็นรอบฝึกแล้ว/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'ไม่นับรอบนี้' }));
    expect(readSessions()[0]!.x).toBe(1);
    expect(screen.getByText(/รอบนี้ไม่นับ/)).toBeTruthy();
  });

  it('closes when the user moves to another page', () => {
    const { rerender } = render(<RoundConfirm page="cube-counting/" />);
    act(() => reportResult('cube-counting', 8, 10, { sheet: true }));
    expect(screen.getByText(/บันทึกเป็นรอบฝึกแล้ว/)).toBeTruthy();
    rerender(<RoundConfirm page="home/" />);
    expect(screen.queryByText(/บันทึกเป็นรอบฝึกแล้ว/)).toBeNull();
  });
});

describe('the header statistics button', () => {
  it('appears on a test page and not during a timed exam', () => {
    const open = vi.fn();
    const { rerender } = render(
      <TestStatsContext.Provider value={{ test: 'rotation', open }}>
        <BackBrand title="Rotation" onHome={() => {}} />
      </TestStatsContext.Provider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'สถิติของชุดนี้' }));
    expect(open).toHaveBeenCalled();

    rerender(
      <TestStatsContext.Provider value={{ test: 'rotation', open }}>
        <BackBrand title="Rotation" />
      </TestStatsContext.Provider>,
    );
    expect(screen.queryByRole('button', { name: 'สถิติของชุดนี้' })).toBeNull();
  });

  it('is absent outside a test page', () => {
    render(<BackBrand title="x" onHome={() => {}} />);
    expect(screen.queryByRole('button', { name: 'สถิติของชุดนี้' })).toBeNull();
  });

  it('the dialog shows open practice and can save it as a round now', () => {
    for (let i = 0; i < 4; i++) reportResult('rotation', i < 3 ? 1 : 0, 1);
    const onClose = vi.fn();
    render(<TestStatsSheet test="rotation" title="Rotation" onClose={onClose} onOpenProgress={() => {}} />);
    expect(screen.getByText(/รอบฝึกที่กำลังทำ/).textContent).toContain('ถูก 3 จาก 4 ข้อ');
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'บันทึกรอบฝึกนี้เลย' }));
    });
    expect(readSessions()).toHaveLength(1);
    expect(screen.queryByText(/รอบฝึกที่กำลังทำ/)).toBeNull();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });
});
