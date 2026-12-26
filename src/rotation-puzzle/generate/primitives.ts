import type { InternalElement, InternalElementKind, Pt } from '../types';
import { resamplePolygon, rotatePoint } from './geometry';

/**
 * Outline of every internal-element primitive, in the element's local SVG
 * frame (y down), for an element of the given `size` (≈ its diameter).
 *
 * This is the single source of truth: `ShapePrimitive` renders exactly these
 * points, and the generator uses them for clearance, overlap, chirality and
 * "is the change visible?" checks — so what is checked is what is drawn.
 */
export function primitiveOutline(kind: InternalElementKind, size: number): Pt[] {
  const r = size / 2;
  const P = (pts: Array<[number, number]>): Pt[] => pts.map(([x, y]) => ({ x: x * r, y: y * r }));
  switch (kind) {
    case 'circle':
      return arc(0, 0, r, r, 0, Math.PI * 2, 40, false);
    case 'square':
      return P([[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]);
    case 'triangle':
      return P([[0, -1], [0.866, 0.5], [-0.866, 0.5]]);
    case 'rightTriangle':
      // Scalene right triangle (long leg along the bottom): handed, so its
      // mirror image is a different shape.
      return P([[-1, 0.6], [1, 0.6], [-1, -0.6]]);
    case 'pentagon':
      return regular(5, r, -Math.PI / 2);
    case 'hexagon':
      return regular(6, r, 0);
    case 'star5': {
      const pts: Pt[] = [];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const rad = i % 2 === 0 ? r : r * 0.45;
        pts.push({ x: rad * Math.cos(a), y: rad * Math.sin(a) });
      }
      return pts;
    }
    case 'diamond':
      return P([[0, -1], [0.65, 0], [0, 1], [-0.65, 0]]);
    case 'arrow':
      // Harpoon: a single barb on one side only, so it is handed.
      return P([[-1, -0.05], [0.05, -0.05], [0.05, -0.65], [1, 0.4], [-1, 0.4]]);
    case 'crescent': {
      // Region between a half-circle and a half-ellipse (opening to +x).
      const outer = arc(0, 0, r, r, Math.PI / 2, (3 * Math.PI) / 2, 20, true);
      const inner = arc(0, 0, r * 0.5, r, (3 * Math.PI) / 2, Math.PI / 2, 16, true);
      return [...outer, ...inner.slice(1, -1)];
    }
    case 'lShape':
      // Tall stem with a short foot: an "L", whose mirror is a "⅃".
      return P([[-0.7, -1], [0, -1], [0, 0.3], [0.7, 0.3], [0.7, 1], [-0.7, 1]]);
    case 'trapezoid':
      return P([[-0.55, -0.6], [0.55, -0.6], [1, 0.6], [-1, 0.6]]);
    case 'parallelogram':
      return P([[-0.4, -0.6], [1.1, -0.6], [0.4, 0.6], [-1.1, 0.6]]);
    case 'plus': {
      const t = 0.35;
      return P([
        [-t, -1], [t, -1], [t, -t], [1, -t], [1, t], [t, t],
        [t, 1], [-t, 1], [-t, t], [-1, t], [-1, -t], [-t, -t],
      ]);
    }
    case 'teardrop': {
      const pts: Pt[] = [];
      const n = 36;
      for (let i = 0; i < n; i++) {
        const t = (i / n) * Math.PI * 2;
        pts.push({ x: 0.8 * r * Math.sin(t) * Math.sin(t / 2), y: -r * Math.cos(t) });
      }
      return pts;
    }
    case 'semicircle': {
      // Flat side on top, dome below; centred vertically.
      return arc(0, -0.5 * r, r, r, 0, Math.PI, 24, true);
    }
  }
}

function regular(n: number, r: number, start: number): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = start + (i / n) * Math.PI * 2;
    pts.push({ x: r * Math.cos(a), y: r * Math.sin(a) });
  }
  return pts;
}

/**
 * `n` steps along an elliptical arc from angle a0 to a1. With `inclusive` the
 * end point is included (n+1 points); otherwise n points (for full loops).
 */
function arc(
  cx: number, cy: number, rx: number, ry: number,
  a0: number, a1: number, n: number, inclusive: boolean,
): Pt[] {
  const pts: Pt[] = [];
  const count = inclusive ? n + 1 : n;
  for (let i = 0; i < count; i++) {
    const t = a0 + ((a1 - a0) * i) / n;
    pts.push({ x: cx + rx * Math.cos(t), y: cy + ry * Math.sin(t) });
  }
  return pts;
}

const circumCache = new Map<InternalElementKind, number>();

/** Max distance of the outline from the element centre, as a fraction of `size`. */
export function circumradiusFactor(kind: InternalElementKind): number {
  let f = circumCache.get(kind);
  if (f === undefined) {
    f = 0;
    for (const p of primitiveOutline(kind, 1)) f = Math.max(f, Math.hypot(p.x, p.y));
    circumCache.set(kind, f);
  }
  return f;
}

/**
 * Footprint radius used for clearance/spacing: the true circumradius of the
 * drawn outline, so an element stays clear at ANY self-rotation (needed by the
 * "turned on its own" distractor). For these primitives it is 0.50–0.63·size.
 */
export function footprintRadius(kind: InternalElementKind, size: number): number {
  return circumradiusFactor(kind) * size;
}

/** World-space outline of a placed element, exactly as the renderer draws it. */
export function elementOutline(el: InternalElement, n = 24): Pt[] {
  const local = resamplePolygon(primitiveOutline(el.kind, el.size), n);
  return local.map((p) => {
    // Renderer: translate(center) rotate(-rotation) — SVG rotate(a) uses the
    // same matrix as rotatePoint(p, a).
    const q = rotatePoint(p, -el.rotation);
    return { x: q.x + el.center.x, y: q.y + el.center.y };
  });
}

// ---- Families -------------------------------------------------------------
// Kind swaps only cross families, so the change is categorical (round ↔ star,
// angular ↔ handed, …) and visible at small sizes. Within a family (circle vs
// hexagon, square vs diamond) the difference is too fine at 15–20 px.

export type KindFamily = 'round' | 'angular' | 'star' | 'handed';

export const KIND_FAMILY: Record<InternalElementKind, KindFamily> = {
  circle: 'round',
  semicircle: 'round',
  crescent: 'round',
  teardrop: 'round',
  square: 'angular',
  triangle: 'angular',
  pentagon: 'angular',
  hexagon: 'angular',
  diamond: 'angular',
  trapezoid: 'angular',
  star5: 'star',
  plus: 'star',
  arrow: 'handed',
  lShape: 'handed',
  parallelogram: 'handed',
  rightTriangle: 'handed',
};

/** Kinds whose mirror image is a different shape (no mirror line). */
export const HANDED_KINDS: InternalElementKind[] = ['arrow', 'lShape', 'parallelogram', 'rightTriangle'];

export function describeKind(k: InternalElementKind): string {
  switch (k) {
    case 'rightTriangle': return 'right triangle';
    case 'lShape': return 'L-shape';
    case 'star5': return 'star';
    case 'arrow': return 'half-arrow';
    default: return k;
  }
}
