// Outline figures (the uncut shapes). Units: the larger side of the bounding
// box is about 100, centred on the origin, y pointing down as on screen.
// Arcs are sampled at 3° so they read as smooth curves at any card size.

import { ccw, clean, type Poly, type Pt } from './vec';

export type OutlineKind =
  | 'circle'
  | 'square'
  | 'rect'
  | 'triangle'
  | 'pentagon'
  | 'hexagon'
  | 'star'
  | 'cross'
  | 'quarter'
  | 'stick';

export const OUTLINE_THAI: Record<OutlineKind, string> = {
  circle: 'วงกลม',
  square: 'สี่เหลี่ยมจัตุรัส',
  rect: 'สี่เหลี่ยมผืนผ้า',
  triangle: 'สามเหลี่ยม',
  pentagon: 'ห้าเหลี่ยม',
  hexagon: 'หกเหลี่ยม',
  star: 'ดาว 5 แฉก',
  cross: 'กากบาท (บวก)',
  quarter: 'เสี้ยววงกลม',
  stick: 'รูปคน',
};

/** Convex outlines (Easy uses only these). */
export const CONVEX: readonly OutlineKind[] = ['circle', 'square', 'rect', 'triangle', 'pentagon', 'hexagon', 'quarter'];
export const ALL_OUTLINES: readonly OutlineKind[] = [...CONVEX, 'star', 'cross', 'stick'];

const DEG = Math.PI / 180;

/** Points on a circle from a0 to a1 (degrees, screen angles, y down), inclusive. */
export function arcPts(c: Pt, r: number, a0: number, a1: number, stepDeg = 3): Pt[] {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / stepDeg));
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (a0 + ((a1 - a0) * i) / n) * DEG;
    out.push({ x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) });
  }
  return out;
}

function regular(n: number, r: number, startDeg: number): Pt[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (startDeg + (360 * i) / n) * DEG;
    return { x: r * Math.cos(a), y: r * Math.sin(a) };
  });
}

function centre(p: Pt[]): Pt[] {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const q of p) {
    minX = Math.min(minX, q.x);
    minY = Math.min(minY, q.y);
    maxX = Math.max(maxX, q.x);
    maxY = Math.max(maxY, q.y);
  }
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  return p.map((q) => ({ x: q.x - cx, y: q.y - cy }));
}

function build(kind: OutlineKind): Pt[] {
  switch (kind) {
    case 'circle': {
      const pts = arcPts({ x: 0, y: 0 }, 50, 0, 360);
      pts.pop();
      return pts;
    }
    case 'square':
      return [
        { x: -44, y: -44 },
        { x: 44, y: -44 },
        { x: 44, y: 44 },
        { x: -44, y: 44 },
      ];
    case 'rect':
      return [
        { x: -50, y: -33 },
        { x: 50, y: -33 },
        { x: 50, y: 33 },
        { x: -50, y: 33 },
      ];
    case 'triangle':
      // isosceles, apex up, not equilateral (base 100, height 90)
      return [
        { x: 0, y: -45 },
        { x: 50, y: 45 },
        { x: -50, y: 45 },
      ];
    case 'pentagon':
      return regular(5, 52, -90);
    case 'hexagon':
      return regular(6, 50, 0);
    case 'star': {
      const out: Pt[] = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 52 : 23;
        const a = (-90 + 36 * i) * DEG;
        out.push({ x: r * Math.cos(a), y: r * Math.sin(a) });
      }
      return out;
    }
    case 'cross': {
      const a = 18, b = 50;
      return [
        { x: -a, y: -b },
        { x: a, y: -b },
        { x: a, y: -a },
        { x: b, y: -a },
        { x: b, y: a },
        { x: a, y: a },
        { x: a, y: b },
        { x: -a, y: b },
        { x: -a, y: a },
        { x: -b, y: a },
        { x: -b, y: -a },
        { x: -a, y: -a },
      ];
    }
    case 'quarter': {
      // quarter disc: corner at bottom-left, arc from the right end up to the top
      const r = 96;
      const c = { x: 0, y: 0 };
      return [c, ...arcPts(c, r, 0, -90)];
    }
    case 'stick': {
      // circle head on a body with arms and two legs
      const hx = Math.sqrt(14 * 14 - 12 * 12);
      const head = arcPts({ x: 0, y: -36 }, 14, 180 - Math.atan2(12, hx) / DEG, 360 + Math.atan2(12, hx) / DEG);
      return [
        { x: hx, y: -24 },
        { x: 13, y: -24 },
        { x: 13, y: -19 },
        { x: 40, y: -19 },
        { x: 40, y: -8 },
        { x: 13, y: -8 },
        { x: 13, y: 50 },
        { x: 2.5, y: 50 },
        { x: 2.5, y: 18 },
        { x: -2.5, y: 18 },
        { x: -2.5, y: 50 },
        { x: -13, y: 50 },
        { x: -13, y: -8 },
        { x: -40, y: -8 },
        { x: -40, y: -19 },
        { x: -13, y: -19 },
        { x: -13, y: -24 },
        ...head.slice(0, -1),
      ];
    }
  }
}

const cache = new Map<OutlineKind, Poly>();

/** The outline polygon (CCW, centred). */
export function outline(kind: OutlineKind): Poly {
  let p = cache.get(kind);
  if (!p) {
    p = ccw(clean(centre(build(kind))));
    cache.set(kind, p);
  }
  return p;
}
