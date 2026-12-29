import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { App } from '../App';

// A test opened from an Interview page names that page on its Back button and
// returns there, instead of dropping the reader on the Aptitude list.

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => vi.restoreAllMocks());

describe('back from a test module', () => {
  it('returns to the captain drill when opened from it', () => {
    window.history.replaceState(null, '', '/#/captain-drill');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /ฝึกเดินจุดพร้อมคำถาม/ }));
    expect(window.location.hash).toBe('#/dot-walking');
    const back = screen.getAllByRole('button', { name: 'Back to Drill กัปตัน' })[0]!;
    expect(back).toHaveTextContent('← Drill กัปตัน');
    fireEvent.click(back);
    expect(window.location.hash).toBe('#/captain-drill');
  });

  it('defaults to the Aptitude list', () => {
    window.history.replaceState(null, '', '/#/rotation');
    render(<App />);
    expect(screen.getAllByRole('button', { name: 'Back to Aptitude Test' }).length).toBeGreaterThan(0);
  });
});
