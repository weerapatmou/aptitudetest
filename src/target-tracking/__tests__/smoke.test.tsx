import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TargetTrackingTest } from '..';

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('targetTracking:settings', JSON.stringify({ durationSec: 60, muted: true }));
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 16));
  vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Target Tracking screen', () => {
  it('starts, steers with the keyboard, stops and shows the dual-task summary', async () => {
    render(<TargetTrackingTest />);
    fireEvent.click(screen.getByRole('button', { name: 'เริ่ม' }));
    expect(screen.getByLabelText('สนามบังคับเป้า')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 200));
    });
    expect(screen.getByText(/ควบคุม: คีย์บอร์ด/)).toBeInTheDocument();
    fireEvent.keyUp(window, { key: 'ArrowRight' });
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(screen.getByText('สรุปผล · Target Tracking')).toBeInTheDocument();
    expect(screen.getByText('คุณภาพการบังคับ: ไม่มีคำถาม vs ระหว่างคิดคำตอบ')).toBeInTheDocument();
  });
});
