import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Med1SymbolAdditionTest } from '@/med1-symbol-addition';
import { Med1D2Test } from '@/med1-d2';
import { Med1SymbolFindingTest } from '@/med1-symbol-finding';
import { UdlrTest } from '@/udlr';
import { AircraftRotationTest } from '@/aircraft-rotation';
import { DeviationScanningTest } from '@/deviation-scanning';
import { GridMemoryTest } from '@/grid-memory';
import { MathProblemTest } from '@/math-problem';
import { JoystickPro3Test } from '@/joystick-pro3';
import { MultitaskPro3Test } from '@/multitask-pro3';
import { PassageRecallTest } from '@/passage-recall';

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});
afterEach(() => vi.restoreAllMocks());

describe('new practice screens render', () => {
  it.each([
    ['Symbol Addition', Med1SymbolAdditionTest],
    ['Symbol Finding', Med1SymbolFindingTest],
    ['D2', Med1D2Test],
    ['UDLR', UdlrTest],
    ['Grid Memory', GridMemoryTest],
    ['Math Problem', MathProblemTest],
    ['Joystick', JoystickPro3Test],
    ['Multitasking', MultitaskPro3Test],
    ['Passage Recall', PassageRecallTest],
  ])('%s', (name, Test) => {
    render(<Test />);
    expect(screen.getAllByText(new RegExp(name)).length).toBeGreaterThan(0);
  });
});

describe('multiple-choice sheets', () => {
  it.each([
    ['aircraft-rotation', AircraftRotationTest],
    ['deviation-scanning', DeviationScanningTest],
  ])('%s: start, answer one, submit, see the result', (_id, Test) => {
    render(<Test />);
    fireEvent.click(screen.getByRole('button', { name: 'เริ่มจับเวลา' }));
    const options = screen.getAllByRole('button', { pressed: false });
    fireEvent.click(options[0]!);
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);
    fireEvent.click(screen.getAllByRole('button', { name: 'ส่งคำตอบ' })[0]!);
    expect(screen.getAllByText('คะแนน').length).toBeGreaterThan(0);
  });
});

describe('Math Problem', () => {
  it('takes an answer from the keypad and gives a verdict', () => {
    render(<MathProblemTest />);
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: 'ส่งคำตอบ' }));
    expect(screen.getByRole('button', { name: 'ข้อต่อไป →' })).toBeInTheDocument();
  });
});

describe('Grid Memory', () => {
  it('starts the study phase with the code table', () => {
    render(<GridMemoryTest />);
    fireEvent.click(screen.getByRole('button', { name: 'เริ่มจับเวลา' }));
    expect(screen.queryByRole('button', { name: 'เริ่มจับเวลา' })).toBeNull();
  });
});

describe('Passage Recall', () => {
  it('reads, skips ahead, does the sums, answers and grades', () => {
    render(<PassageRecallTest />);
    fireEvent.click(screen.getByRole('button', { name: 'เริ่มจับเวลา' }));
    fireEvent.click(screen.getByRole('button', { name: 'อ่านเสร็จแล้ว ไปต่อ' }));
    fireEvent.click(screen.getByRole('button', { name: 'ไปตอบคำถาม →' }));
    fireEvent.change(screen.getByLabelText('คำตอบข้อ 1'), { target: { value: 'x' } });
    fireEvent.click(screen.getByRole('button', { name: 'ส่งและดูเฉลย' }));
    expect(screen.getByRole('button', { name: /บันทึกคะแนน/ })).toBeInTheDocument();
  });
});
