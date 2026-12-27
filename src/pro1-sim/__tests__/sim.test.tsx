import { describe, expect, it, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { makePartResult, PRO1_PARTS, type PartProps } from '@/pro1';

// Replace every part with a tiny fake that finishes on a click, so the test
// exercises the simulation's flow, storage and report, not the parts.
function fakePart(id: string) {
  return function Fake({ onFinish }: PartProps) {
    return (
      <button
        onClick={() =>
          onFinish(
            makePartResult(
              PRO1_PARTS.find((p) => p.testId === `pro1-${id}`)!.id,
              [
                { correct: true, ms: 1000 },
                { correct: id === 'deviation' ? false : true, ms: 1000 },
                { correct: null, ms: 0 },
              ],
              30,
              4,
              id === 'memory-passage' ? { approxRight: 7, approxTotal: 10 } : undefined,
            ),
          )
        }
      >
        finish {id}
      </button>
    );
  };
}
vi.mock('@/pro1-series-picture', () => ({ SeriesPicturePart: fakePart('series-picture') }));
vi.mock('@/pro1-box-folding', () => ({ BoxFoldingPart: fakePart('box-folding') }));
vi.mock('@/pro1-shape-scanning', () => ({ ShapeScanningPart: fakePart('shape-scanning') }));
vi.mock('@/pro1-memory-passage', () => ({ MemoryPassagePart: fakePart('memory-passage') }));
vi.mock('@/pro1-deviation', () => ({ DeviationPart: fakePart('deviation') }));
vi.mock('@/pro1-cube-3d', () => ({ Cube3dPart: fakePart('cube-3d') }));
vi.mock('@/pro1-number-series', () => ({ NumberSeriesPart: fakePart('number-series') }));

import { Pro1Simulation, partSeed, restoreRun, weakestPart, SIM_STORAGE_KEY } from '../index';

beforeEach(() => {
  window.sessionStorage.clear();
  window.localStorage.clear();
  window.scrollTo = () => {};
});

describe('Pro 1 simulation', () => {
  it('runs the 7 parts in the reported order through gates and reports per part', () => {
    render(<Pro1Simulation onHome={() => {}} />);
    fireEvent.click(screen.getByText('เริ่มจำลองสอบ'));
    for (const p of PRO1_PARTS) {
      expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(p.title);
      fireEvent.click(screen.getByText('เริ่มพาร์ทนี้'));
      fireEvent.click(screen.getByText(`finish ${p.testId.replace('pro1-', '')}`));
    }
    expect(screen.getByText('สรุปผลจำลองสอบ Pro 1')).toBeTruthy();
    // Deviation scored 1/3, every other part 2/3 → the weakest part.
    expect(screen.getByText(/พาร์ทที่ควรฝึกเพิ่มที่สุด/).textContent).toContain('Deviation');
    expect(screen.getByText(/ประมาณค่าระหว่างพาร์ทความจำ/).textContent).toContain('7 / 10');
    const score = JSON.parse(window.localStorage.getItem('pro1Sim:score') ?? '{}');
    expect(score).toEqual({ correct: 13, total: 21 });
    // Reviews of parts finished in this session can be opened.
    expect(screen.getAllByText('ดูเฉลย')).toHaveLength(7);
  });

  it('saves progress and resumes a part caught mid-run at its gate', () => {
    const { unmount } = render(<Pro1Simulation />);
    fireEvent.click(screen.getByText('เริ่มจำลองสอบ'));
    fireEvent.click(screen.getByText('เริ่มพาร์ทนี้'));
    fireEvent.click(screen.getByText('finish series-picture'));
    fireEvent.click(screen.getByText('เริ่มพาร์ทนี้'));
    unmount();
    const saved = restoreRun(window.sessionStorage.getItem(SIM_STORAGE_KEY));
    expect(saved?.idx).toBe(1);
    expect(saved?.phase).toBe('gate');
    expect(saved?.restarted).toBe(true);
    expect(saved?.results[0]?.right).toBe(2);
    expect(saved?.nonce).toBe(1);
    expect(partSeed(saved!, 1)).not.toBe(partSeed({ ...saved!, nonce: 0 }, 1));
    render(<Pro1Simulation />);
    expect(screen.getByText(/หน้าถูกรีเฟรชระหว่างพาร์ทนี้/)).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Box Folding');
  });

  it('ignores garbage in storage', () => {
    expect(restoreRun('not json')).toBeNull();
    expect(restoreRun(JSON.stringify({ seed: 1, idx: 99, results: [] }))).toBeNull();
    window.sessionStorage.setItem(SIM_STORAGE_KEY, '{"seed":"x"}');
    act(() => {
      render(<Pro1Simulation />);
    });
    expect(screen.getByText('เริ่มจำลองสอบ')).toBeTruthy();
  });

  it('weakestPart picks the lowest right/total', () => {
    const r = (right: number, total: number) => makePartResult('deviation', Array.from({ length: total }, (_, i) => ({ correct: i < right, ms: 0 })), 0);
    expect(weakestPart([r(5, 10), null, r(2, 10), r(9, 10)])).toBe(2);
    expect(weakestPart([null, null])).toBeNull();
  });
});
