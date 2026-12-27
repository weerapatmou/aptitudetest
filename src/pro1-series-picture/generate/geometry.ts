// Frame geometry, in a 100 × 100 viewBox. One list of primitives per frame
// feeds both the SVG renderer and the pixel rasterizer (raster.ts), so the
// readability and visible-difference gates measure what is drawn.

import type { FigName, Frame, OrientedFig, Scene } from '../types';
import { POLY_N, isPolygon } from './attrs';

export type Fill = 'paper' | 'hatch' | 'ink';
export type Pt = [number, number];
export type Role = 'fig' | 'token' | 'mark' | 'pip';

export type Prim =
  | { t: 'poly'; pts: Pt[]; fill: Fill; sw: number; role: Role }
  | { t: 'circle'; cx: number; cy: number; r: number; fill: Fill; sw: number; role: Role };

export type Guide =
  | { t: 'circle'; cx: number; cy: number; r: number }
  | { t: 'dot'; cx: number; cy: number; r: number }
  | { t: 'line'; x1: number; y1: number; x2: number; y2: number };

export const SHADES: Fill[] = ['paper', 'hatch', 'ink'];
export const HATCH = { spacing: 5, width: 1.5 } as const;
export const STROKE = { fig: 2.2, pip: 1.8, token: 0 } as const;

/** Size levels as a fraction of the template's largest radius. */
export const SIZE_F = [0.5, 0.74, 1] as const;

export const LAYOUT = {
  centre: { rOriented: 40, rPolygon: 35 },
  /** The token is a small solid square (half-side `token`) with one side facing the centre. */
  orbit: { track: 40, token: 5.5, rOriented: 22, rPolygon: 17 },
  grid: { cell: 100 / 3, r: 13 },
  pips: { pitch: 30, r: 10.5 },
  mark: { r: 4.5, gap: 4.5 },
} as const;

// ── figure outlines (unit radius, pointing up = −y) ───────────────────────────

const RAW: Record<OrientedFig, Pt[]> = {
  arrow: [
    [0, -1],
    [0.66, -0.12],
    [0.25, -0.12],
    [0.25, 0.95],
    [-0.25, 0.95],
    [-0.25, -0.12],
    [-0.66, -0.12],
  ],
  flag: [
    [-0.5, 0.9],
    [-0.5, -0.95],
    [0.72, -0.5],
    [-0.2, -0.08],
    [-0.2, 0.9],
  ],
  ell: [
    [-0.55, -0.95],
    [-0.12, -0.95],
    [-0.12, 0.5],
    [0.62, 0.5],
    [0.62, 0.92],
    [-0.55, 0.92],
  ],
  tee: [
    [-0.85, -0.85],
    [0.85, -0.85],
    [0.85, -0.42],
    [0.22, -0.42],
    [0.22, 0.92],
    [-0.22, 0.92],
    [-0.22, -0.42],
    [-0.85, -0.42],
  ],
};

/** Scale each outline so its farthest vertex sits on the unit circle. */
const ORIENTED: Record<OrientedFig, Pt[]> = Object.fromEntries(
  (Object.keys(RAW) as OrientedFig[]).map((k) => {
    const pts = RAW[k];
    const m = Math.max(...pts.map(([x, y]) => Math.hypot(x, y)));
    return [k, pts.map(([x, y]) => [x / m, y / m] as Pt)];
  }),
) as Record<OrientedFig, Pt[]>;

export function orientedOutline(f: OrientedFig): Pt[] {
  return ORIENTED[f];
}

/** Rotate by `rot` × 45° clockwise (screen coordinates, y down). */
export function rotPt([x, y]: Pt, rot: number): Pt {
  const a = (rot * Math.PI) / 4;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [x * c - y * s, x * s + y * c];
}

/** Angle (radians, screen) of polygon vertex `k`; vertex 0 is top / top-left. */
export function polyVertexAngle(n: number, k: number): number {
  const base = n === 4 ? -135 : -90;
  return ((base + (k * 360) / n) * Math.PI) / 180;
}

function polygonPts(n: number, cx: number, cy: number, r: number): Pt[] {
  const out: Pt[] = [];
  for (let k = 0; k < n; k++) {
    const a = polyVertexAngle(n, k);
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/** Optical correction so plain figures of one radius look the same size. */
const PLAIN_F: Record<string, number> = { circle: 0.9, square: 0.92, triangle: 1.12 };

function figurePrims(fig: FigName, cx: number, cy: number, r: number, rot: number, fill: Fill, sw: number, role: Role): Prim {
  if (fig === 'circle') return { t: 'circle', cx, cy, r: r * PLAIN_F.circle!, fill, sw, role };
  if (isPolygon(fig)) {
    const rr = role === 'pip' ? r * (PLAIN_F[fig] ?? 1) : r;
    return { t: 'poly', pts: polygonPts(POLY_N[fig], cx, cy, rr), fill, sw, role };
  }
  const pts = ORIENTED[fig as OrientedFig].map((p) => {
    const [x, y] = rotPt(p, rot);
    return [cx + x * r, cy + y * r] as Pt;
  });
  return { t: 'poly', pts, fill, sw, role };
}

// ── track places ─────────────────────────────────────────────────────────────

/** Circular track: place k at k × 45° clockwise from the top. */
export function orbitPlace(k: number): Pt {
  const a = ((k * 45 - 90) * Math.PI) / 180;
  return [50 + LAYOUT.orbit.track * Math.cos(a), 50 + LAYOUT.orbit.track * Math.sin(a)];
}

/** Corners of the track token at place k (a square with one side facing the centre). */
export function tokenPts(k: number): Pt[] {
  const [cx, cy] = orbitPlace(k);
  const s = LAYOUT.orbit.token;
  return ([
    [-s, -s],
    [s, -s],
    [s, s],
    [-s, s],
  ] as Pt[]).map((p) => {
    const [x, y] = rotPt(p, k);
    return [cx + x, cy + y] as Pt;
  });
}

/** 3×3 grid ring, clockwise from the top-left cell. */
export const GRID_RING: Array<[number, number]> = [
  [0, 0],
  [1, 0],
  [2, 0],
  [2, 1],
  [2, 2],
  [1, 2],
  [0, 2],
  [0, 1],
];

export function gridPlace(k: number): Pt {
  const [c, r] = GRID_RING[k]!;
  const s = LAYOUT.grid.cell;
  return [(c + 0.5) * s, (r + 0.5) * s];
}

/** Dice-like cells (3×3, row-major) for each copy count. */
export const DICE: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
  7: [0, 2, 3, 4, 5, 6, 8],
  8: [0, 1, 2, 3, 5, 6, 7, 8],
  9: [0, 1, 2, 3, 4, 5, 6, 7, 8],
};

export function pipCentre(cell: number): Pt {
  const p = LAYOUT.pips.pitch;
  return [50 + ((cell % 3) - 1) * p, 50 + (Math.floor(cell / 3) - 1) * p];
}

// ── frame → primitives ───────────────────────────────────────────────────────

/** Where the main figure sits and how big it is. */
export type FigPlace = { cx: number; cy: number; r: number };

export function figPlace(scene: Scene, f: Frame): FigPlace {
  const polygon = scene.family === 'polygon';
  switch (scene.template) {
    case 'centre': {
      const R = polygon ? LAYOUT.centre.rPolygon : LAYOUT.centre.rOriented;
      return { cx: 50, cy: 50, r: R * SIZE_F[f.size ?? 2]! };
    }
    case 'orbit':
      return { cx: 50, cy: 50, r: polygon ? LAYOUT.orbit.rPolygon : LAYOUT.orbit.rOriented };
    case 'grid': {
      const [cx, cy] = gridPlace(f.pos ?? 0);
      return { cx, cy, r: LAYOUT.grid.r };
    }
    case 'pips':
      return { cx: 50, cy: 50, r: LAYOUT.pips.r };
  }
}

/** Centre of the orbiting mark (outside the corner). */
export function markCentre(scene: Scene, f: Frame): Pt {
  const fig = scene.kinds[f.kind ?? 0]!;
  const n = isPolygon(fig) ? POLY_N[fig] : 4;
  const { cx, cy, r } = figPlace(scene, f);
  const a = polyVertexAngle(n, f.mark ?? 0);
  const d = r + LAYOUT.mark.gap + LAYOUT.mark.r;
  return [cx + d * Math.cos(a), cy + d * Math.sin(a)];
}

export function framePrims(scene: Scene, f: Frame): Prim[] {
  const fig = scene.kinds[f.kind ?? 0]!;
  const fill = SHADES[f.shade ?? 0]!;
  const rot = f.rot ?? 0;
  const out: Prim[] = [];
  if (scene.template === 'pips') {
    const n = f.count ?? 1;
    for (const cell of DICE[n] ?? []) {
      const [cx, cy] = pipCentre(cell);
      out.push(figurePrims(fig, cx, cy, LAYOUT.pips.r, rot, fill, STROKE.pip, 'pip'));
    }
    return out;
  }
  const place = figPlace(scene, f);
  out.push(figurePrims(fig, place.cx, place.cy, place.r, rot, fill, STROKE.fig, 'fig'));
  if (f.mark !== undefined && isPolygon(fig)) {
    const [mx, my] = markCentre(scene, f);
    out.push({ t: 'circle', cx: mx, cy: my, r: LAYOUT.mark.r, fill: 'ink', sw: 0, role: 'mark' });
  }
  if (scene.template === 'orbit') out.push({ t: 'poly', pts: tokenPts(f.pos ?? 0), fill: 'ink', sw: 0, role: 'token' });
  return out;
}

/** Faint, constant guides: the track and its places, or the grid lines. */
export function frameGuides(scene: Scene): Guide[] {
  if (scene.template === 'orbit') {
    const g: Guide[] = [{ t: 'circle', cx: 50, cy: 50, r: LAYOUT.orbit.track }];
    for (let k = 0; k < 8; k++) {
      const [x, y] = orbitPlace(k);
      g.push({ t: 'dot', cx: x, cy: y, r: 1.8 });
    }
    return g;
  }
  if (scene.template === 'grid') {
    const s = LAYOUT.grid.cell;
    return [
      { t: 'line', x1: s, y1: 3, x2: s, y2: 97 },
      { t: 'line', x1: 2 * s, y1: 3, x2: 2 * s, y2: 97 },
      { t: 'line', x1: 3, y1: s, x2: 97, y2: s },
      { t: 'line', x1: 3, y1: 2 * s, x2: 97, y2: 2 * s },
    ];
  }
  return [];
}

/** Bounding circle of a primitive (centre, radius incl. half the stroke). */
export function primBounds(p: Prim): { cx: number; cy: number; r: number } {
  if (p.t === 'circle') return { cx: p.cx, cy: p.cy, r: p.r + p.sw / 2 };
  const cx = p.pts.reduce((s, q) => s + q[0], 0) / p.pts.length;
  const cy = p.pts.reduce((s, q) => s + q[1], 0) / p.pts.length;
  const r = Math.max(...p.pts.map(([x, y]) => Math.hypot(x - cx, y - cy)));
  return { cx, cy, r: r + p.sw / 2 };
}
