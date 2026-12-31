import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FoldingBoxNetTest } from '..';

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});
afterEach(() => vi.restoreAllMocks());

describe('Folding Box (cube → net) page', () => {
  it('starts 20 items with 4 nets each, grades, and offers the 3D fold in the review', () => {
    localStorage.setItem('foldingBoxNet:level', JSON.stringify('easy'));
    render(<FoldingBoxNetTest />);
    fireEvent.click(screen.getByRole('button', { name: 'เริ่มจับเวลา' }));
    expect(screen.getAllByRole('img', { name: 'ลูกบาศก์' })).toHaveLength(20);
    expect(screen.getAllByRole('img', { name: /^รูปคลี่ [abcd]$/ })).toHaveLength(80);
    fireEvent.click(screen.getAllByRole('button', { pressed: false })[0]!);
    fireEvent.click(screen.getAllByRole('button', { name: 'ส่งคำตอบ' })[0]!);
    expect(screen.getAllByText('คะแนน').length).toBeGreaterThan(0);
    expect(JSON.parse(localStorage.getItem('foldingBoxNet:score')!).total).toBe(20);
    const show = screen.getAllByRole('button', { name: /ดูแบบ 3 มิติ/ });
    expect(show).toHaveLength(20);
    fireEvent.click(show[0]!);
    expect(screen.getAllByRole('button', { name: /ดูแบบ 3 มิติ/ })).toHaveLength(19);
  });
});
