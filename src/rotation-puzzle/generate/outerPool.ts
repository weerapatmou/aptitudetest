import type { OuterShape } from '../types';
import { generateOuter, type OuterKind } from './outerShapes';
import { isSimplePolygon, samplePolygon } from './geometry';
import type { Rng } from './rng';

/**
 * Outer outlines used by the Rotation Test. Only "roomy" outlines are allowed:
 * the internal elements must fit fully inside with clearance, so thin letter
 * shapes (E, F, R, U, N, V, Y, bracket), stars, thin arrows and ribbons are
 * left out — they cannot host 2–4 elements without crowding (the bug behind
 * the clumped "E" item). Measured with `placeInternals` over 30 seeds each:
 *  - ROOMY: hosts 4 elements in ≥ 75 % of instances,
 *  - MEDIUM: hosts 3 elements in ≥ 80 % of instances.
 * Generation still checks every instance and rejects any that fails.
 */
export const ROOMY_OUTER_KINDS: OuterKind[] = [
  'irregularPolygon', 'notchedRectangle', 'lShape', 'asymmetricEllipse',
  'irregularHexagon', 'kite', 'teardrop', 'crossShape', 'dropletFat',
  'blobAsym', 'trapezoidSkew', 'shieldShape', 'homeShape', 'diamondAsym',
  'rectangleWave', 'rectangleStep', 'irregularOctagon', 'concavePolygon',
  'archShape', 'keystone', 'hexBolt',
];

export const MEDIUM_OUTER_KINDS: OuterKind[] = [
  'arrowhead', 'pennant', 'arrowFat', 'combBar', 'sawblade', 'ratchet',
  'arrowWide', 'fanShape', 'zigzagShape',
];

/** Outlines are scaled so their farthest point sits at this radius. */
export const OUTER_TARGET_RADIUS = 86;

export function outerKindsFor(elementCount: number): OuterKind[] {
  return elementCount >= 4 ? ROOMY_OUTER_KINDS : [...ROOMY_OUTER_KINDS, ...MEDIUM_OUTER_KINDS];
}

/** Uniformly scale an outline about the origin. */
export function scaleOuter(shape: OuterShape, k: number): OuterShape {
  if (shape.kind === 'asymmetricEllipse') return { ...shape, rx: shape.rx * k, ry: shape.ry * k };
  return { ...shape, vertices: shape.vertices.map((p) => ({ x: p.x * k, y: p.y * k })) };
}

/** A random simple outline from the pool, normalised to OUTER_TARGET_RADIUS. */
export function pickRotationOuter(elementCount: number, rng: Rng): OuterShape | null {
  const kind = rng.pick(outerKindsFor(elementCount));
  const shape = generateOuter(kind, rng);
  if (shape.kind !== 'asymmetricEllipse' && !isSimplePolygon(shape.vertices)) return null;
  let r = 0;
  for (const p of samplePolygon(shape, 160)) r = Math.max(r, Math.hypot(p.x, p.y));
  if (r <= 0) return null;
  return scaleOuter(shape, OUTER_TARGET_RADIUS / r);
}
