import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SeriesPictureMixTest } from '..';

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});
afterEach(() => vi.restoreAllMocks());

describe('Series Picture (mixed) screen', () => {
  it('starts, takes an answer, submits and shows the rule explanations', () => {
    render(<SeriesPictureMixTest />);
    fireEvent.click(screen.getByRole('button', { name: 'เริ่มจับเวลา' }));
    expect(screen.getAllByText(/อนุกรม 5 ภาพ|เมทริกซ์ 3×3/).length).toBe(20);
    fireEvent.click(screen.getAllByRole('button', { pressed: false })[0]!);
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);
    fireEvent.click(screen.getAllByRole('button', { name: 'ส่งคำตอบ' })[0]!);
    expect(screen.getAllByText('คะแนน').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('list').length).toBeGreaterThanOrEqual(20);
  });
});
