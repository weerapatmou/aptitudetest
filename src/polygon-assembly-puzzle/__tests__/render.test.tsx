import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { OptionCard } from '../OptionCard';
import { generateAssemblyPuzzle } from '../generate';
import { assembledPolygon, scatteredPolygon } from '../generate/scatter';
import { polygonsClash } from '../generate/shapeMetrics';
import type { Difficulty, Mode, Polygon, ScatteredPiece } from '../types';

/**
 * Guard: the pieces the card DRAWS must be the pieces the generator CHECKED.
 * Reads the SVG transform each piece group is given, applies it to the local
 * polygon with SVG's own maths, and compares with scatteredPolygon() /
 * assembledPolygon(). A renderer that pivots about the bounding-box centre
 * (as framer-motion's x/rotate/scaleX do) fails this.
 */

type M = [number, number, number, number, number, number]; // a b c d e f
const mul = (m: M, n: M): M => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

/** Parse translate/rotate/scale lists the way an SVG user agent does. */
function parseTransform(s: string): M {
  let m: M = [1, 0, 0, 1, 0, 0];
  const re = /(translate|rotate|scale)\(([^)]*)\)/g;
  let hit: RegExpExecArray | null;
  while ((hit = re.exec(s))) {
    const v = hit[2]!.trim().split(/[\s,]+/).map(Number);
    if (hit[1] === 'translate') m = mul(m, [1, 0, 0, 1, v[0]!, v[1] ?? 0]);
    else if (hit[1] === 'scale') m = mul(m, [v[0]!, 0, 0, v[1] ?? v[0]!, 0, 0]);
    else {
      const r = (v[0]! * Math.PI) / 180;
      m = mul(m, [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]);
    }
  }
  return m;
}

const apply = (m: M, poly: Polygon): Polygon =>
  poly.map((p) => ({ x: m[0] * p.x + m[2] * p.y + m[4], y: m[1] * p.x + m[3] * p.y + m[5] }));

const maxErr = (a: Polygon, b: Polygon) =>
  Math.max(...a.map((p, i) => Math.hypot(p.x - b[i]!.x, p.y - b[i]!.y)));

function drawn(container: HTMLElement, pieces: ScatteredPiece[]): Polygon[] {
  const groups = Array.from(container.querySelectorAll('g[data-piece]'));
  expect(groups).toHaveLength(pieces.length);
  return groups.map((g, i) => apply(parseTransform(g.getAttribute('transform') ?? ''), pieces[i]!.polygon));
}

const CASES: Array<[Difficulty, Mode, number]> = [
  ['easy', 'mirror', 11],
  ['medium', 'strict', 22],
  ['hard', 'mirror', 33],
  ['expert', 'strict', 44],
];

describe('OptionCard draws exactly the generated layout', () => {
  for (const [d, m, seed] of CASES) {
    it(`${d}/${m}: scattered and assembled pieces match the generator, no overlaps`, () => {
      const pz = generateAssemblyPuzzle(d, m, seed);
      for (const [k, opt] of pz.options.entries()) {
        const props = {
          option: opt,
          letter: 'ABCD'[k]!,
          index: k,
          focused: false,
          selected: false,
          isCorrect: k === pz.correctIndex,
          target: pz.target.polygon,
          stage: pz.stage,
          reduced: true,
          onPick: () => {},
          onFocus: () => {},
        };
        const { container, rerender, unmount } = render(<OptionCard {...props} phase="answering" />);
        const scattered = drawn(container, opt.pieces);
        scattered.forEach((poly, i) => {
          expect(maxErr(poly, scatteredPolygon(opt.pieces[i]!))).toBeLessThan(0.05);
        });
        for (let i = 0; i < scattered.length; i++) {
          for (let j = i + 1; j < scattered.length; j++) {
            expect(polygonsClash(scattered[i]!, scattered[j]!)).toBe(false);
          }
        }

        rerender(<OptionCard {...props} phase="revealed" />);
        const assembled = drawn(container, opt.pieces);
        assembled.forEach((poly, i) => {
          const p = opt.pieces[i]!;
          const want = assembledPolygon(
            p.alteration === 'mirror-trap' ? { ...p, assembledFlipped: !p.assembledFlipped } : p,
          );
          expect(maxErr(poly, want)).toBeLessThan(0.05);
        });
        unmount();
      }
    });
  }
});
