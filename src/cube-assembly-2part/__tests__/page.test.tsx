import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CubeAssembly2PartTest } from '..';

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});

describe('Cube Assembly page', () => {
  it('starts a 2-part sheet with picture options and grades it', () => {
    render(<CubeAssembly2PartTest />);
    fireEvent.click(screen.getByRole('button', { name: 'เริ่มจับเวลา' }));
    expect(screen.getAllByRole('img', { name: 'ลูกบาศก์ที่ยังไม่ครบ' })).toHaveLength(10);
    expect(screen.getAllByRole('img', { name: /ตัวเลือก/ })).toHaveLength(40);
    fireEvent.click(screen.getAllByRole('button', { pressed: false })[0]!);
    fireEvent.click(screen.getAllByRole('button', { name: 'ส่งคำตอบ' })[0]!);
    expect(screen.getAllByText('คะแนน').length).toBeGreaterThan(0);
  });

  it('3-part mode shows two pieces per question', () => {
    localStorage.setItem('cubeAssembly2Part:settings', JSON.stringify({ mode: '3part', level: 'easy' }));
    render(<CubeAssembly2PartTest />);
    fireEvent.click(screen.getByRole('button', { name: 'เริ่มจับเวลา' }));
    expect(screen.getAllByRole('img', { name: /ชิ้นที่ [12]/ })).toHaveLength(20);
  });
});
