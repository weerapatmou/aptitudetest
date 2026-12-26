import type { Rng } from '@/rotation-puzzle/generate/rng';
import {
  bboxDiagonal,
  dist,
  isSimplePolygon as isSimple,
  normalizeAngle,
  polygonArea,
  polygonBounds,
  rotatePoint,
} from '@/rotation-puzzle/generate/geometry';
import { DISTRACTOR_EXPLANATION } from '../types';
import type { Choice, DistractorKind, OuterShape, Pt } from '../types';
import { areaCentroid } from './overlap';

type WrongKind = Exclude<DistractorKind, 'correct'>;

export type Ctx = {
  /** The reference outline (always a polygon kind — ellipse is excluded). */
  reference: OuterShape & { vertices: Pt[] };
  rng: Rng;
  /** Display angle for this option (every option has its own). */
  theta: number;
  /** Corner edits move a corner by at least this fraction of the bbox diagonal. */
  vertexShift: number;
};

/** True if no two non-adjacent edges of the polygon cross. */
export function isSimplePolygon(verts: Pt[]): boolean {
  return isSimple(verts);
}

export function buildDistractor(kind: WrongKind, ctx: Ctx): Choice | null {
  if (kind === 'mirror') return choice('mirror', ctx.reference, ctx.theta, true);
  const edit = mutate(kind === 'mirror-moved' ? 'vertex-moved' : kind, ctx);
  if (!edit) return null;
  if (!isSimplePolygon(edit.verts)) return null;
  const shape: OuterShape = { kind: 'irregularPolygon', vertices: edit.verts };
  const c = choice(kind, shape, ctx.theta, kind === 'mirror-moved');
  if (edit.marker) c.marker = edit.marker;
  return c;
}

function choice(kind: WrongKind, shape: OuterShape, theta: number, flipX: boolean): Choice {
  return {
    shape,
    transform: { rotate: normalizeAngle(theta), flipX },
    isCorrect: false,
    kind,
    explanation: DISTRACTOR_EXPLANATION[kind],
  };
}

type Edit = { verts: Pt[]; marker?: Pt };

/**
 * Rescale an edited outline so its area equals the reference's and its area
 * centroid sits on the reference's: size and position are never the cue, only
 * the shape. Returns the mapping too, so a marker can follow the outline.
 */
function normalise(verts: Pt[], ref: Pt[]): { verts: Pt[]; map: (p: Pt) => Pt } {
  const k = Math.sqrt(polygonArea(ref) / Math.max(polygonArea(verts), 1e-9));
  const c = areaCentroid(verts);
  const cr = areaCentroid(ref);
  const map = (p: Pt) => ({ x: cr.x + (p.x - c.x) * k, y: cr.y + (p.y - c.y) * k });
  return { verts: verts.map(map), map };
}

function mutate(kind: WrongKind, ctx: Ctx): Edit | null {
  const ref = ctx.reference.vertices;
  const rng = ctx.rng;
  const c = areaCentroid(ref);
  const diag = bboxDiagonal(polygonBounds(ref));
  const shift = ctx.vertexShift * diag * rng.range(1.0, 1.25);

  switch (kind) {
    case 'vertex-moved': {
      const n = ref.length;
      const i = rng.int(0, n);
      const cur = ref[i]!;
      const prev = ref[(i - 1 + n) % n]!;
      const next = ref[(i + 1) % n]!;
      const out = unit({ x: cur.x - c.x, y: cur.y - c.y });
      const tan = unit({ x: next.x - prev.x, y: next.y - prev.y });
      const sign = rng.bool() ? 1 : -1;
      const j = rng.range(-0.3, 0.3);
      const dir = unit({ x: out.x * sign + tan.x * j, y: out.y * sign + tan.y * j });
      const moved: Pt = { x: cur.x + dir.x * shift, y: cur.y + dir.y * shift };
      const copy = ref.slice();
      copy[i] = moved;
      const nm = normalise(copy, ref);
      return { verts: nm.verts, marker: nm.map(moved) };
    }
    case 'vertex-added': {
      const n = ref.length;
      const i = rng.int(0, n);
      const a = ref[i]!;
      const b = ref[(i + 1) % n]!;
      if (dist(a, b) < shift) return null; // too short an edge to carry a clear new corner
      const t = rng.range(0.4, 0.6);
      const m: Pt = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      let nrm = unit({ x: b.y - a.y, y: -(b.x - a.x) });
      if ((m.x - c.x) * nrm.x + (m.y - c.y) * nrm.y < 0) nrm = { x: -nrm.x, y: -nrm.y };
      const sign = rng.bool() ? 1 : -1; // bump out or notch in
      const np: Pt = { x: m.x + nrm.x * shift * sign, y: m.y + nrm.y * shift * sign };
      const copy = ref.slice();
      copy.splice(i + 1, 0, np);
      const nm = normalise(copy, ref);
      return { verts: nm.verts, marker: nm.map(np) };
    }
    case 'vertex-removed': {
      const n = ref.length;
      if (n < 5) return null;
      // Remove the corner that sticks out most from its neighbours' chord; it
      // must stick out at least as far as a moved corner would move.
      let bestI = 0;
      let bestDev = -1;
      for (let i = 0; i < n; i++) {
        const dev = pointToSegment(ref[i]!, ref[(i - 1 + n) % n]!, ref[(i + 1) % n]!);
        if (dev > bestDev) { bestDev = dev; bestI = i; }
      }
      if (bestDev < ctx.vertexShift * diag) return null;
      const removed = ref[bestI]!;
      const copy = ref.slice();
      copy.splice(bestI, 1);
      const nm = normalise(copy, ref);
      return { verts: nm.verts, marker: nm.map(removed) };
    }
    case 'stretched': {
      const phi = rng.range(0, 180);
      // Area is restored afterwards, so this is a change of proportions only.
      const factor = rng.bool() ? rng.range(1.6, 1.9) : rng.range(0.52, 0.62);
      const verts = ref.map((v) => {
        let p: Pt = { x: v.x - c.x, y: v.y - c.y };
        p = rotatePoint(p, -phi);
        p = { x: p.x * factor, y: p.y };
        p = rotatePoint(p, phi);
        return { x: p.x + c.x, y: p.y + c.y };
      });
      return { verts: normalise(verts, ref).verts };
    }
    case 'skewed': {
      const phi = rng.range(0, 180);
      const k = rng.range(0.45, 0.65) * (rng.bool() ? 1 : -1);
      const verts = ref.map((v) => {
        let p: Pt = { x: v.x - c.x, y: v.y - c.y };
        p = rotatePoint(p, -phi);
        p = { x: p.x + k * p.y, y: p.y };
        p = rotatePoint(p, phi);
        return { x: p.x + c.x, y: p.y + c.y };
      });
      return { verts: normalise(verts, ref).verts };
    }
    default:
      return null;
  }
}

// ---- Geometry helpers ----

function unit(p: Pt): Pt {
  const m = Math.hypot(p.x, p.y) || 1;
  return { x: p.x / m, y: p.y / m };
}

function pointToSegment(p: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  if (len2 < 1e-9) return dist(p, a);
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return dist(p, { x: a.x + t * dx, y: a.y + t * dy });
}
