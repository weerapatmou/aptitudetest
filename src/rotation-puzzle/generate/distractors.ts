import {
  ALL_INTERNAL_KINDS,
  type Candidate,
  type DistractorKind,
  type Figure,
  type InternalElementKind,
} from '../types';
import { bboxDiagonal, dist, normalizeAngle, polygonBounds, resamplePolygon, rotatePolygon } from './geometry';
import type { Rng } from './rng';
import { hausdorff } from './symmetry';
import { KIND_FAMILY, describeKind, elementOutline, primitiveOutline } from './primitives';
import { layoutValid, outerPoly } from './figureGeometry';
import { formatAngle } from './angles';
import { MIN_VISIBLE } from './difficulty';

// ---- helpers ----

export function cloneFigure(f: Figure): Figure {
  return {
    outer: f.outer,
    internals: f.internals.map((e) => ({ ...e, center: { ...e.center } })),
  };
}

export type DistractorContext = {
  figure: Figure;
  /** Display angle for THIS option (each option has its own). */
  theta: number;
  rng: Rng;
  /** Self-rotation range for 'inner-rotated' (degrees). */
  innerTurn?: [number, number];
  /** For 'mirror-swap': reuse the swap option's pair so the 2×2 design is exact. */
  swapPair?: [number, number];
};

export function buildDistractor(kind: DistractorKind, ctx: DistractorContext): Candidate | null {
  switch (kind) {
    case 'mirror':        return mirror(ctx);
    case 'mirror-swap':   return mirrorSwap(ctx);
    case 'swap':          return swap(ctx);
    case 'shift':         return shift(ctx);
    case 'inner-rotated': return innerRotated(ctx);
    case 'kind-changed':  return kindChanged(ctx);
    case 'correct':       return null;
  }
}

/** Rotation-invariant outline distance between two element shapes (same size, same centre). */
function shapeDistance(a: InternalElementKind, b: InternalElementKind, size: number): number {
  const A = resamplePolygon(primitiveOutline(a, size), 64);
  const B = resamplePolygon(primitiveOutline(b, size), 64);
  let best = Infinity;
  for (let deg = 0; deg < 360; deg += 3) best = Math.min(best, hausdorff(A, rotatePolygon(B, deg)));
  return best;
}

const shapeDistCache = new Map<string, number>();
/** Shape distance at unit size (it scales linearly with size). */
export function unitShapeDistance(a: InternalElementKind, b: InternalElementKind): number {
  const key = a < b ? `${a}|${b}` : `${b}|${a}`;
  let d = shapeDistCache.get(key);
  if (d === undefined) {
    d = shapeDistance(a, b, 1);
    shapeDistCache.set(key, d);
  }
  return d;
}

/** A replacement kind must differ by at least this fraction of the element size… */
export const MIN_KIND_CHANGE = 0.35;
/** …and a self-rotation must move the outline by at least this fraction… */
export const MIN_TURN_CHANGE = 0.3;
/** …and either change must be at least this many units (≈ 7 px on a phone card). */
export const MIN_LOCAL_CHANGE = MIN_VISIBLE + 3;

// ---- builders ----

function mirror(ctx: DistractorContext): Candidate {
  return {
    figure: cloneFigure(ctx.figure),
    transform: { rotate: normalizeAngle(ctx.theta), flipX: true },
    kind: 'mirror',
    explanation:
      'Mirror image. Flip it over (dashed axis) and it matches — but no amount of turning can.',
  };
}

/** Indices of two clearly different elements that may trade places, or null. */
export function pickSwapPair(figure: Figure, rng: Rng): [number, number] | null {
  const pairs: Array<[number, number]> = [];
  const els = figure.internals;
  for (let i = 0; i < els.length; i++) {
    for (let j = i + 1; j < els.length; j++) {
      if (els[i]!.kind === els[j]!.kind) continue;
      if (dist(els[i]!.center, els[j]!.center) < 30) continue;
      const swapped = swappedFigure(figure, [i, j]);
      if (!layoutValid(swapped)) continue;
      pairs.push([i, j]);
    }
  }
  return pairs.length ? rng.pick(pairs) : null;
}

function swappedFigure(figure: Figure, [i, j]: [number, number]): Figure {
  const fig = cloneFigure(figure);
  const a = fig.internals[i]!.center;
  const b = fig.internals[j]!.center;
  fig.internals[i]!.center = { ...b };
  fig.internals[j]!.center = { ...a };
  return fig;
}

function swap(ctx: DistractorContext): Candidate | null {
  const pair = ctx.swapPair ?? pickSwapPair(ctx.figure, ctx.rng);
  if (!pair) return null;
  const [i, j] = pair;
  const a = ctx.figure.internals[i]!;
  const b = ctx.figure.internals[j]!;
  return {
    figure: swappedFigure(ctx.figure, pair),
    transform: { rotate: normalizeAngle(ctx.theta), flipX: false },
    kind: 'swap',
    explanation: `The ${describeKind(a.kind)} and the ${describeKind(b.kind)} have traded places.`,
    changed: [i, j],
  };
}

function mirrorSwap(ctx: DistractorContext): Candidate | null {
  const pair = ctx.swapPair ?? pickSwapPair(ctx.figure, ctx.rng);
  if (!pair) return null;
  const [i, j] = pair;
  const a = ctx.figure.internals[i]!;
  const b = ctx.figure.internals[j]!;
  return {
    figure: swappedFigure(ctx.figure, pair),
    transform: { rotate: normalizeAngle(ctx.theta), flipX: true },
    kind: 'mirror-swap',
    explanation: `Mirror image, and the ${describeKind(a.kind)} and ${describeKind(b.kind)} have also traded places.`,
    changed: [i, j],
  };
}

function shift(ctx: DistractorContext): Candidate | null {
  const fig = cloneFigure(ctx.figure);
  if (!fig.internals.length) return null;
  const diag = bboxDiagonal(polygonBounds(outerPoly(fig.outer)));
  const indices = ctx.rng.shuffle([...Array(fig.internals.length).keys()]);
  for (const i of indices) {
    const el = fig.internals[i]!;
    const original = { ...el.center };
    for (let attempt = 0; attempt < 80; attempt++) {
      const ang = ctx.rng.range(0, Math.PI * 2);
      const r = ctx.rng.range(diag * 0.18, diag * 0.3);
      el.center = { x: original.x + r * Math.cos(ang), y: original.y + r * Math.sin(ang) };
      if (layoutValid(fig)) {
        return {
          figure: fig,
          transform: { rotate: normalizeAngle(ctx.theta), flipX: false },
          kind: 'shift',
          explanation: `The ${describeKind(el.kind)} has moved away from its true place.`,
          changed: [i],
        };
      }
    }
    el.center = original;
  }
  return null;
}

function innerRotated(ctx: DistractorContext): Candidate | null {
  const fig = cloneFigure(ctx.figure);
  const [lo, hi] = ctx.innerTurn ?? [60, 120];
  // Prefer handed elements (their turn is unmistakable), then any element whose
  // turn visibly changes its outline (a circle or a hexagon turned 60° would not).
  const order = ctx.rng.shuffle([...Array(fig.internals.length).keys()]).sort(
    (a, b) =>
      Number(KIND_FAMILY[fig.internals[b]!.kind] === 'handed') -
      Number(KIND_FAMILY[fig.internals[a]!.kind] === 'handed'),
  );
  for (const i of order) {
    const el = fig.internals[i]!;
    const before = elementOutline(el, 24);
    for (let attempt = 0; attempt < 6; attempt++) {
      const delta = ctx.rng.range(lo, hi) * (ctx.rng.bool() ? 1 : -1);
      const turned = { ...el, rotation: (((el.rotation + delta) % 360) + 360) % 360 };
      // Same element, same place: the change must still be visible as a shape change.
      const moved = hausdorff(before, elementOutline(turned, 24));
      if (moved < Math.max(MIN_TURN_CHANGE * el.size, MIN_LOCAL_CHANGE)) continue;
      fig.internals[i] = turned;
      const mag = Math.round(Math.abs(delta));
      return {
        figure: fig,
        transform: { rotate: normalizeAngle(ctx.theta), flipX: false },
        kind: 'inner-rotated',
        explanation: `The ${describeKind(el.kind)} is turned about ${mag}° on its own — the rest of the figure is not.`,
        changed: [i],
      };
    }
  }
  return null;
}

/** Cross-family replacements that differ clearly from `kind` and from every kind already used. */
export function kindAlternatives(
  kind: InternalElementKind,
  used: InternalElementKind[],
  size = 1,
): InternalElementKind[] {
  const minUnit = Math.max(MIN_KIND_CHANGE, size > 1 ? MIN_LOCAL_CHANGE / size : 0);
  return ALL_INTERNAL_KINDS.filter(
    (k) =>
      KIND_FAMILY[k] !== KIND_FAMILY[kind] &&
      !used.includes(k) &&
      unitShapeDistance(kind, k) >= minUnit,
  );
}

function kindChanged(ctx: DistractorContext): Candidate | null {
  const fig = cloneFigure(ctx.figure);
  const used = fig.internals.map((e) => e.kind);
  const indices = ctx.rng.shuffle([...Array(fig.internals.length).keys()]);
  for (const i of indices) {
    const el = fig.internals[i]!;
    const oldKind = el.kind;
    const alts = ctx.rng.shuffle(kindAlternatives(oldKind, used, el.size));
    for (const k of alts) {
      el.kind = k;
      if (!layoutValid(fig)) continue;
      return {
        figure: fig,
        transform: { rotate: normalizeAngle(ctx.theta), flipX: false },
        kind: 'kind-changed',
        explanation: `The ${describeKind(oldKind)} has been replaced by a ${describeKind(k)}.`,
        changed: [i],
      };
    }
    el.kind = oldKind;
  }
  return null;
}

export function isCandidate(c: Candidate | null): c is Candidate {
  return c !== null;
}

/** Explanation for the correct option. */
export function correctExplanation(theta: number): string {
  return `Same figure, turned ${formatAngle(theta)}.`;
}
