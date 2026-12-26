import type { Pt, ShapeDef } from '../types';

// Raw outlines are authored in a ~[-55, 55] box, clockwise on screen (y down).
// `SHAPE_POOL` rescales every shape by ONE constant factor and centres it on
// its bounding-box centre, so the legend and the complex figures share one
// unit system: classic Embedded Figures rules — the hidden shape is drawn at
// exactly the legend's size and orientation, never rotated or resized.
export const SHAPE_SCALE = 0.55;

type RawShape = { kind: string; family: string; points: [number, number][] };

function regPoly(n: number, r: number, startAngle = -Math.PI / 2): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const a = startAngle + (2 * Math.PI * i) / n;
    return [Math.round(r * Math.cos(a)), Math.round(r * Math.sin(a))] as [number, number];
  });
}

// `family` groups shapes that look alike (e.g. the three parallelograms); a
// legend never holds two shapes of one family, so legend shapes stay easy to
// tell apart and the task is about disembedding, not fine shape comparison.
const RAW: RawShape[] = [
  // ── Triangles ──
  { kind: 'equilateral-tri', family: 'tri-iso', points: [[0, -52], [45, 26], [-45, 26]] },
  { kind: 'isosceles-tri', family: 'tri-iso', points: [[0, -52], [28, 40], [-28, 40]] },
  { kind: 'thin-acute-tri', family: 'tri-iso', points: [[0, -52], [18, 52], [-18, 52]] },
  { kind: 'right-tri', family: 'tri-right', points: [[-45, -45], [45, -45], [-45, 45]] },
  { kind: 'right-isosceles-tri', family: 'tri-right', points: [[-45, -45], [45, -45], [45, 45]] },
  { kind: 'wide-obtuse-tri', family: 'tri-flat', points: [[-52, 30], [-10, -35], [52, 30]] },
  { kind: 'very-flat-tri', family: 'tri-flat', points: [[-55, 20], [0, -15], [55, 20]] },
  { kind: 'scalene-tri', family: 'tri-scalene', points: [[-40, -40], [50, -10], [-20, 50]] },

  // ── Quadrilaterals ──
  { kind: 'square', family: 'rect', points: [[-42, -42], [42, -42], [42, 42], [-42, 42]] },
  { kind: 'rectangle-wide', family: 'rect', points: [[-55, -30], [55, -30], [55, 30], [-55, 30]] },
  { kind: 'rectangle-tall', family: 'rect', points: [[-30, -55], [30, -55], [30, 55], [-30, 55]] },
  { kind: 'parallelogram-right', family: 'para', points: [[-30, -35], [55, -35], [30, 35], [-55, 35]] },
  { kind: 'parallelogram-left', family: 'para', points: [[-55, -35], [30, -35], [55, 35], [-30, 35]] },
  { kind: 'trapezoid-wide', family: 'trap', points: [[-25, -35], [25, -35], [50, 35], [-50, 35]] },
  { kind: 'trapezoid-narrow', family: 'trap', points: [[-45, -35], [45, -35], [20, 35], [-20, 35]] },
  { kind: 'rhombus', family: 'rhombus', points: [[0, -52], [42, 0], [0, 52], [-42, 0]] },
  { kind: 'tall-diamond', family: 'rhombus', points: [[0, -55], [24, 0], [0, 55], [-24, 0]] },
  { kind: 'kite', family: 'kite', points: [[0, -55], [35, 5], [0, 25], [-35, 5]] },
  { kind: 'chevron-quad', family: 'rhombus', points: [[55, 0], [0, 40], [-30, 0], [0, -40]] },
  { kind: 'irregular-quad', family: 'quad-irr', points: [[-40, -45], [50, -20], [35, 45], [-30, 30]] },

  // ── Pentagons ──
  { kind: 'regular-pent', family: 'pent', points: regPoly(5, 52) },
  { kind: 'irregular-pent', family: 'pent', points: [[-10, -52], [45, -20], [40, 45], [-30, 50], [-52, 10]] },
  { kind: 'house', family: 'house', points: [[-45, -10], [0, -52], [45, -10], [45, 42], [-45, 42]] },
  { kind: 'shield-pent', family: 'house', points: [[-45, -45], [45, -45], [45, 15], [0, 52], [-45, 15]] },
  { kind: 'flag-shape', family: 'house', points: [[-45, -45], [45, -45], [45, 15], [0, 45], [-45, 45]] },
  { kind: 'tag-pent', family: 'tag', points: [[-50, -35], [20, -35], [52, 0], [20, 35], [-50, 35]] },

  // ── Hexagons ──
  { kind: 'regular-hex', family: 'hex', points: regPoly(6, 50, 0) },
  { kind: 'elongated-hex', family: 'hex', points: [[-20, -50], [20, -50], [50, 0], [20, 50], [-20, 50], [-50, 0]] },
  { kind: 'irregular-hex', family: 'hex-irr', points: [[-30, -50], [35, -45], [55, 5], [20, 50], [-40, 40], [-55, -5]] },

  // ── Concave ──
  { kind: 'l-shape', family: 'L', points: [[-45, -45], [10, -45], [10, 0], [45, 0], [45, 45], [-45, 45]] },
  { kind: 'stepped-shape', family: 'L', points: [[-50, -50], [0, -50], [0, 0], [50, 0], [50, 50], [-50, 50]] },
  { kind: 'notched-rect', family: 'notched', points: [[-50, -45], [50, -45], [50, 10], [10, -20], [10, 45], [-50, 45]] },
  { kind: 'chevron-hex', family: 'chevron6', points: [[-50, -35], [20, -35], [52, 0], [20, 35], [-50, 35], [-25, 0]] },
  { kind: 'arrow-right', family: 'arrow', points: [[-50, -25], [10, -25], [10, -45], [52, 0], [10, 45], [10, 25], [-50, 25]] },
  { kind: 'arrow-up', family: 'arrow', points: [[-25, 50], [-25, -10], [-45, -10], [0, -52], [45, -10], [25, -10], [25, 50]] },
  { kind: 'arrow-down', family: 'arrow', points: [[-25, -50], [25, -50], [25, 10], [45, 10], [0, 52], [-45, 10], [-25, 10]] },
  { kind: 'arrow-left', family: 'arrow', points: [[50, -25], [50, 25], [-10, 25], [-10, 45], [-52, 0], [-10, -45], [-10, -25]] },
  { kind: 't-shape', family: 't', points: [[-50, -45], [50, -45], [50, -10], [20, -10], [20, 45], [-20, 45], [-20, -10], [-50, -10]] },
  { kind: 'u-shape', family: 'u', points: [[-45, -45], [-15, -45], [-15, 15], [15, 15], [15, -45], [45, -45], [45, 45], [-45, 45]] },
];

function cross(o: Pt, a: Pt, b: Pt): number {
  return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
}

/** Scale by SHAPE_SCALE, centre on the bbox centre, drop collinear vertices. */
function normalise(points: [number, number][]): Pt[] {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const scaled = points.map(([x, y]) => [(x - cx) * SHAPE_SCALE, (y - cy) * SHAPE_SCALE] as Pt);
  return scaled.filter((p, i) => {
    const prev = scaled[(i - 1 + scaled.length) % scaled.length]!;
    const next = scaled[(i + 1) % scaled.length]!;
    return Math.abs(cross(prev, p, next)) > 1e-6;
  });
}

export function isConvex(points: Pt[]): boolean {
  let sign = 0;
  for (let i = 0; i < points.length; i++) {
    const c = cross(points[i]!, points[(i + 1) % points.length]!, points[(i + 2) % points.length]!);
    if (Math.abs(c) < 1e-9) continue;
    const s = Math.sign(c);
    if (sign === 0) sign = s;
    else if (s !== sign) return false;
  }
  return true;
}

export const SHAPE_POOL: ShapeDef[] = RAW.map((r) => {
  const points = normalise(r.points);
  return { kind: r.kind, family: r.family, points, convex: isConvex(points) };
});
