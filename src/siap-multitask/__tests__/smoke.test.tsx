import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SiapMultitaskTest } from '..';

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('siapMultitask:settings', JSON.stringify({ durationSec: 60, muted: true }));
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 16));
  vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id));
});
afterEach(() => vi.unstubAllGlobals());

describe('SIAP Multitask screen', () => {
  it('runs all five tasks, stops, scores and reports to the home page', async () => {
    render(<SiapMultitaskTest />);
    fireEvent.click(screen.getByRole('button', { name: 'เริ่ม' }));
    for (const t of ['พล็อตพิกัด', 'ตัวเลขบนลูกศร', 'คิดเลข', 'เกจ', 'คำถามเสียง']) expect(screen.getByText(t)).toBeInTheDocument();
    await act(async () => {
      await new Promise((r) => setTimeout(r, 120));
    });
    fireEvent.pointerDown(screen.getByRole('button', { name: 'C-4' })); // lamp still red → a commission error
    const math = screen.getByLabelText(/^คำตอบ /);
    fireEvent.change(math, { target: { value: '7' } });
    fireEvent.submit(math.closest('form')!);
    expect(screen.getByText('ทำแล้ว 1')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(screen.getByText('สรุปผล · Multitask')).toBeInTheDocument();
    const stored = JSON.parse(localStorage.getItem('siapMultitask:score') ?? '{}');
    expect(stored.total).toBeGreaterThanOrEqual(1);
  });
});
