import { describe, expect, it } from 'vitest';
import { fireEvent, render, within } from '@testing-library/react';
import { OptionCard } from '../OptionCard';
import { TargetCard } from '../TargetCard';
import { AssemblyReplay } from '../AssemblyReplay';
import { generatePuzzle } from '../generate';
import { lerpPose, poseAttr, stageViewBox } from '../draw';
import { placePoly } from '../generate/layout';

const puzzle = generatePuzzle('medium', 31337);
const wrong = puzzle.options.findIndex((o) => !o.isCorrect);

describe('cards draw what the generator checked', () => {
  it('target and options share one viewBox (one scale per item)', () => {
    const t = render(<TargetCard puzzle={puzzle} />);
    const vb = t.container.querySelector('svg[data-pa-card="target"]')!.getAttribute('viewBox');
    expect(vb).toBe(stageViewBox(puzzle.stageHalf));
    puzzle.options.forEach((o, i) => {
      const c = render(
        <OptionCard option={o} letter={'ABCDE'[i]!} stageHalf={puzzle.stageHalf} selected={false} revealed={false} disabled={false} onSelect={() => {}} />,
      );
      expect(c.container.querySelector('svg')!.getAttribute('viewBox')).toBe(vb);
      c.unmount();
    });
  });

  it('each piece is drawn at its scatter pose; the SVG transform matches the overlap-checked polygon', () => {
    const o = puzzle.options[0]!;
    const c = render(
      <OptionCard option={o} letter="A" stageHalf={puzzle.stageHalf} selected={false} revealed={false} disabled={false} onSelect={() => {}} />,
    );
    const paths = c.container.querySelectorAll('path[data-piece]');
    expect(paths).toHaveLength(o.pieces.length);
    o.pieces.forEach((p, i) => {
      expect(paths[i]!.getAttribute('transform')).toBe(poseAttr(p.scatter));
      // translate·rotate on the local outline = placePoly (what layout.ts checked).
      const placed = placePoly(p.local, p.scatter);
      const r = (p.scatter.rot * Math.PI) / 180;
      const q = p.local[0]!;
      expect(placed[0]!.x).toBeCloseTo(p.scatter.x + q.x * Math.cos(r) - q.y * Math.sin(r), 9);
      expect(placed[0]!.y).toBeCloseTo(p.scatter.y + q.x * Math.sin(r) + q.y * Math.cos(r), 9);
    });
  });

  it('near-miss pieces are marked only once revealed', () => {
    const o = puzzle.options[wrong]!;
    const props = { option: o, letter: 'B', stageHalf: puzzle.stageHalf, selected: true, disabled: false, onSelect: () => {} };
    const hidden = render(<OptionCard {...props} revealed={false} />);
    expect(hidden.container.querySelector('[data-fault]')).toBeNull();
    expect(hidden.container.textContent).not.toMatch(/[✓✗]/);
    hidden.unmount();
    const shown = render(<OptionCard {...props} revealed />);
    const marked = shown.container.querySelectorAll('[data-fault]');
    expect(marked.length).toBe(o.pieces.filter((p) => p.fault !== null).length);
    expect(marked.length).toBeGreaterThan(0);
    expect(shown.container.textContent).toMatch(/✗/);
  });
});

describe('assembly review', () => {
  it('reduced motion: pieces sit at their fit at once; the answer leaves no gap or overflow', () => {
    const c = render(<AssemblyReplay puzzle={puzzle} initial={puzzle.correctIndex} reduced />);
    const svg = within(c.container).getByRole('img', { name: /Assembly of option/ });
    const paths = svg.querySelectorAll('path[data-piece]');
    const opt = puzzle.options[puzzle.correctIndex]!;
    opt.pieces.forEach((p, i) => expect(paths[i]!.getAttribute('transform')).toBe(poseAttr(p.fit)));
    expect(svg.querySelectorAll('[data-gap]')).toHaveLength(0);
    expect(svg.querySelectorAll('[data-overflow]')).toHaveLength(0);
    expect(svg.querySelector('[data-fault]')).toBeNull();
    expect(c.container.textContent).toContain(opt.explanation);
  });

  it('a wrong set shows its gap / overflow, the piece that cannot fit, and its one-line reason', () => {
    const c = render(<AssemblyReplay puzzle={puzzle} initial={puzzle.correctIndex} reduced />);
    fireEvent.click(within(c.container).getByRole('button', { name: 'ABCDE'[wrong]! }));
    const svg = within(c.container).getByRole('img', { name: `Assembly of option ${'ABCDE'[wrong]}` });
    const opt = puzzle.options[wrong]!;
    expect(svg.querySelectorAll('[data-gap]').length + svg.querySelectorAll('[data-overflow]').length).toBeGreaterThan(0);
    expect(svg.querySelectorAll('[data-fault]').length).toBeGreaterThan(0);
    expect(c.container.textContent).toContain(opt.explanation);
  });

  it('lerpPose turns the short way round and ends exactly at the fit', () => {
    const a = { x: 0, y: 0, rot: 170 };
    const b = { x: 2, y: -1, rot: -170 };
    expect(lerpPose(a, b, 0.5).rot).toBeCloseTo(180);
    const end = lerpPose(a, b, 1);
    expect(end.x).toBe(2);
    expect(((end.rot % 360) + 360) % 360).toBeCloseTo(190);
  });
});
