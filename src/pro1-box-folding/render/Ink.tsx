import type { Pattern } from '../generate/cube';
import type { Pt } from './camera';

export const INK = '#1d3461';
export const FACE_FILL = { top: '#eef5ff', front: '#ffffff', right: '#dbe8f8', net: '#ffffff', back: '#c9d5e6' } as const;
export const EDGE = '#1d3461';
export const HILITE = '#ea580c';
export const WRONG = '#dc2626';
export const RIGHT = '#16a34a';

/**
 * Pattern geometry on the unit square, local coordinates (s, t): the origin
 * is the anchor corner, s runs to the next corner, t to the previous one.
 * The square may be any parallelogram on screen (parallel projection keeps
 * the affine map exact).
 */
export function inkShapes(pattern: Pattern): { fill: [number, number][][]; lines: [number, number][][] } {
  switch (pattern) {
    case 'blank':
      return { fill: [], lines: [] };
    case 'solid':
      return {
        fill: [
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ],
        ],
        lines: [],
      };
    case 'tri':
      return {
        fill: [
          [
            [0, 0],
            [1, 0],
            [0, 1],
          ],
        ],
        lines: [],
      };
    case 'dot': {
      const pts: [number, number][] = [];
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        pts.push([0.27 + 0.135 * Math.cos(a), 0.27 + 0.135 * Math.sin(a)]);
      }
      return { fill: [pts], lines: [] };
    }
    case 'arc': {
      const pts: [number, number][] = [];
      for (let i = 0; i <= 16; i++) {
        const a = (i / 16) * (Math.PI / 2);
        pts.push([0.55 * Math.cos(a), 0.55 * Math.sin(a)]);
      }
      return { fill: [], lines: [pts] };
    }
    case 'diag':
      return {
        fill: [],
        lines: [
          [
            [0, 0],
            [1, 1],
          ],
        ],
      };
    case 'stripes':
      return {
        fill: [],
        lines: [0.25, 0.5, 0.75].map((t) => [
          [0, t],
          [1, t],
        ]),
      };
    case 'cross':
      return {
        fill: [],
        lines: [
          [
            [0.5, 0.2],
            [0.5, 0.8],
          ],
          [
            [0.2, 0.5],
            [0.8, 0.5],
          ],
        ],
      };
  }
}

const f2 = (n: number) => n.toFixed(2);

/** Map local (s, t) to the screen for a face drawn from `corners` with the given anchor. */
export function localToScreen(corners: Pt[], anchor: number): (s: number, t: number) => Pt {
  const o = corners[anchor & 3]!;
  const a = corners[(anchor + 1) & 3]!;
  const b = corners[(anchor + 3) & 3]!;
  return (s, t) => [o[0] + s * (a[0] - o[0]) + t * (b[0] - o[0]), o[1] + s * (a[1] - o[1]) + t * (b[1] - o[1])];
}

/** The pattern of one face, as SVG elements. `stroke` is the line width in px. */
export function Ink({
  corners,
  anchor,
  pattern,
  stroke,
  color = INK,
}: {
  corners: Pt[];
  anchor: number;
  pattern: Pattern;
  stroke: number;
  color?: string;
}) {
  const map = localToScreen(corners, anchor);
  const shapes = inkShapes(pattern);
  const pts = (ps: [number, number][]) => ps.map(([s, t]) => map(s, t).map(f2).join(',')).join(' ');
  return (
    <g data-pattern={pattern}>
      {shapes.fill.map((ps, i) => (
        <polygon key={`f${i}`} points={pts(ps)} fill={color} />
      ))}
      {shapes.lines.map((ps, i) => (
        <polyline
          key={`l${i}`}
          points={pts(ps)}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap={pattern === 'diag' ? 'butt' : 'round'}
          strokeLinejoin="round"
        />
      ))}
    </g>
  );
}
