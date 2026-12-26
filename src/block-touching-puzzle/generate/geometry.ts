// Woodpile geometry: 3×1×1 bricks on an integer grid, z up.
//
// Two bricks touch when they share a face patch of positive area. Because
// every brick is a union of unit cells, that is exactly "some cell of one is
// face-adjacent to some cell of the other". Edge- or corner-only contact never
// makes two cells face-adjacent, so it never counts.

import { BRICK_LEN, type Axis, type Brick, type Vec3 } from '../types';

export type Placement = { origin: Vec3; axis: Axis | 'z' };

export const cellKey = (x: number, y: number, z: number): string => `${x},${y},${z}`;

export function axisVec(axis: Axis | 'z'): Vec3 {
  return axis === 'x' ? { x: 1, y: 0, z: 0 } : axis === 'y' ? { x: 0, y: 1, z: 0 } : { x: 0, y: 0, z: 1 };
}

/** The 3 unit cells of a placement, in order along its long axis. */
export function placementCells(p: Placement): Vec3[] {
  const d = axisVec(p.axis);
  const out: Vec3[] = [];
  for (let i = 0; i < BRICK_LEN; i++) {
    out.push({ x: p.origin.x + d.x * i, y: p.origin.y + d.y * i, z: p.origin.z + d.z * i });
  }
  return out;
}

export const brickCells = (b: Pick<Brick, 'origin' | 'axis'>): Vec3[] => placementCells(b);

/** Axis-aligned box of a placement: [lo, hi) per axis. */
export function placementBox(p: Placement): { lo: Vec3; hi: Vec3 } {
  const d = axisVec(p.axis);
  return {
    lo: { ...p.origin },
    hi: {
      x: p.origin.x + 1 + d.x * (BRICK_LEN - 1),
      y: p.origin.y + 1 + d.y * (BRICK_LEN - 1),
      z: p.origin.z + 1 + d.z * (BRICK_LEN - 1),
    },
  };
}

/** cell key → brick id. */
export function buildOccupancy(bricks: ReadonlyArray<Pick<Brick, 'id' | 'origin' | 'axis'>>): Map<string, number> {
  const occ = new Map<string, number>();
  for (const b of bricks) for (const c of brickCells(b)) occ.set(cellKey(c.x, c.y, c.z), b.id);
  return occ;
}

export const NEIGHBOURS: ReadonlyArray<{ d: Vec3; face: FaceDir }> = [
  { d: { x: 1, y: 0, z: 0 }, face: '+x' },
  { d: { x: -1, y: 0, z: 0 }, face: '-x' },
  { d: { x: 0, y: 1, z: 0 }, face: '+y' },
  { d: { x: 0, y: -1, z: 0 }, face: '-y' },
  { d: { x: 0, y: 0, z: 1 }, face: '+z' },
  { d: { x: 0, y: 0, z: -1 }, face: '-z' },
];

export type FaceDir = '+x' | '-x' | '+y' | '-y' | '+z' | '-z';

export function faceNormal(f: FaceDir): Vec3 {
  return NEIGHBOURS.find((n) => n.face === f)!.d;
}

/** A contact: which face of the brick, and which brick is on the other side. */
export type Contact = { face: FaceDir; other: number };

/** Every (face, other-brick) contact of one brick, deduplicated. */
export function contactsOf(b: Brick, occ: Map<string, number>): Contact[] {
  const seen = new Set<string>();
  const out: Contact[] = [];
  for (const c of brickCells(b)) {
    for (const n of NEIGHBOURS) {
      const other = occ.get(cellKey(c.x + n.d.x, c.y + n.d.y, c.z + n.d.z));
      if (other === undefined || other === b.id) continue;
      const k = `${n.face}:${other}`;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ face: n.face, other });
    }
  }
  return out;
}

/** Ids of the bricks `b` touches face-to-face (sorted). */
export function touchingOf(b: Brick, occ: Map<string, number>): number[] {
  return [...new Set(contactsOf(b, occ).map((c) => c.other))].sort((p, q) => p - q);
}

/** Fill every brick's `touching` answer key. */
export function computeTouching(bricks: Brick[]): void {
  const occ = buildOccupancy(bricks);
  for (const b of bricks) b.touching = touchingOf(b, occ);
}

/** In a woodpile the layer's parity fixes the brick direction. */
export function layerAxis(z: number, baseAxis: Axis): Axis {
  return z % 2 === 0 ? baseAxis : baseAxis === 'x' ? 'y' : 'x';
}

/** How many of the placement's bottom cells rest on the floor or on a cell in `occ`. */
export function supportedCells(p: Placement, occ: Map<string, number>, ignoreId?: number): number {
  let n = 0;
  for (const c of placementCells(p)) {
    if (p.axis === 'z' && c.z !== p.origin.z) continue; // only the bottom cell of an upright brick
    if (c.z === 0) {
      n++;
      continue;
    }
    const under = occ.get(cellKey(c.x, c.y, c.z - 1));
    if (under !== undefined && under !== ignoreId) n++;
  }
  return n;
}

/** Cells a placement needs underneath to be fully supported. */
export function bottomCellCount(p: Placement): number {
  return p.axis === 'z' ? 1 : BRICK_LEN;
}

export function overlaps(p: Placement, occ: Map<string, number>, ignoreId?: number): boolean {
  for (const c of placementCells(p)) {
    const o = occ.get(cellKey(c.x, c.y, c.z));
    if (o !== undefined && o !== ignoreId) return true;
  }
  return false;
}

/** Every brick fully supported (all bottom cells on floor or another brick). */
export function allFullySupported(bricks: Brick[]): boolean {
  const occ = buildOccupancy(bricks);
  return bricks.every((b) => supportedCells(b, occ, b.id) === BRICK_LEN);
}

/** Contact graph is one connected pile. */
export function isConnected(bricks: Brick[]): boolean {
  if (bricks.length === 0) return true;
  const occ = buildOccupancy(bricks);
  const byId = new Map(bricks.map((b) => [b.id, b]));
  const seen = new Set<number>([bricks[0]!.id]);
  const stack = [bricks[0]!];
  while (stack.length) {
    const b = stack.pop()!;
    for (const o of touchingOf(b, occ)) {
      if (!seen.has(o)) {
        seen.add(o);
        stack.push(byId.get(o)!);
      }
    }
  }
  return seen.size === bricks.length;
}

export function layerCount(bricks: ReadonlyArray<Pick<Brick, 'origin'>>): number {
  return bricks.reduce((m, b) => Math.max(m, b.origin.z + 1), 0);
}

/** Footprint bounding box in cells: [x0, x1) × [y0, y1). */
export function footprint(bricks: ReadonlyArray<Pick<Brick, 'origin' | 'axis'>>): {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
} {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const b of bricks) {
    const { lo, hi } = placementBox(b);
    x0 = Math.min(x0, lo.x);
    y0 = Math.min(y0, lo.y);
    x1 = Math.max(x1, hi.x);
    y1 = Math.max(y1, hi.y);
  }
  return { x0, y0, x1, y1 };
}

/** Plain-language name of a contact face, from the solver's point of view. */
export function contactKind(face: FaceDir): 'below' | 'above' | 'side' {
  return face === '-z' ? 'below' : face === '+z' ? 'above' : 'side';
}
