// The stimulus: a rectangular plate with a notch cut into one edge. The notch
// (the gap) is grown cell by cell from a mouth on the plate's edge, so its
// outline has steps and notches; Normal/Hard add 45° half-cells. Gates: the
// gap is one clean region, chiral, with no rotational symmetry and enough
// reflex corners; the plate keeps at least one cell of material around it.

import type { Rng } from '../../rotation-puzzle/generate/rng';
import type { LevelSpec } from '../difficulty';
import {
  areaOf,
  atoms,
  atomsTouch,
  cell,
  cellBounds,
  cellMasks,
  congruent,
  fullCells,
  half,
  isChiral,
  isCleanPiece,
  minus,
  polygonOf,
  reflexCount,
  rotN,
  rotationalOrder,
  translate,
  union,
  type Pt,
  type Quarter,
  type Shape,
} from './lattice';

export type Plate = {
  plate: Quarter[];
  gap: Quarter[];
  frame: { x: number; y: number; w: number; h: number };
  mouthOut: Pt;
};

const SIDE_NEIGHBOUR: Record<number, [number, number]> = { 0: [0, -1], 1: [1, 0], 2: [0, 1], 3: [-1, 0] };

/** The gap is a fair stimulus: clean, chiral, asymmetric, notched enough. */
export function gapIsFair(gap: Shape, spec: LevelSpec): boolean {
  if (!isCleanPiece(gap)) return false;
  if (!isChiral(gap) || rotationalOrder(gap) !== 1) return false;
  return reflexCount(polygonOf(gap)) >= spec.minReflex;
}

function growCells(spec: LevelSpec, rng: Rng): Set<string> | null {
  const n = rng.int(spec.cells[0], spec.cells[1] + 1);
  const mouth = rng.int(1, Math.min(3, spec.maxGapSide) + 1);
  const cells = new Set<string>();
  for (let x = 0; x < mouth; x++) cells.add(`${x},0`);
  const parse = (k: string) => k.split(',').map(Number) as [number, number];
  while (cells.size < n) {
    const xs = [...cells].map((k) => parse(k)[0]);
    const ys = [...cells].map((k) => parse(k)[1]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const maxY = Math.max(...ys);
    const frontier: string[] = [];
    for (const k of cells) {
      const [x, y] = parse(k);
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const nx = x + dx;
        const ny = y + dy;
        const nk = `${nx},${ny}`;
        if (ny < 1 || cells.has(nk)) continue; // the mouth row stays one run
        if (Math.max(maxX, nx) - Math.min(minX, nx) + 1 > spec.maxGapSide) continue;
        if (Math.max(maxY, ny) + 1 > spec.maxGapSide) continue;
        frontier.push(nk);
      }
    }
    if (frontier.length === 0) return null;
    cells.add(rng.pick(frontier));
  }
  return cells;
}

/** Add one 45° half-cell: fill a corner next to the gap, or chamfer a convex gap corner. */
function addHalf(gap: Quarter[], spec: LevelSpec, rng: Rng): Quarter[] | null {
  const masks = cellMasks(gap);
  const isFull = (x: number, y: number) => masks.get(`${x},${y}`) === 0b1111;
  const b = cellBounds(gap);
  const cands: Quarter[][] = [];
  // (a) a half of an empty cell, its legs against whole gap cells.
  for (let x = b.minX - 1; x <= b.maxX + 1; x++)
    for (let y = 1; y <= b.maxY + 1; y++) {
      if (masks.has(`${x},${y}`)) continue;
      for (let q = 0; q < 4; q++) {
        const legs = [q, (q + 1) % 4].map((s) => SIDE_NEIGHBOUR[s]!);
        if (!legs.some(([dx, dy]) => isFull(x + dx, y + dy))) continue;
        cands.push(union(gap, half(x, y, q)));
      }
    }
  // (b) a convex corner of a whole gap cell cut away diagonally.
  for (const [x, y] of fullCells(gap)) {
    if (y < 1) continue;
    for (let q = 0; q < 4; q++) {
      // Keep half(q); the removed half's sides (q+2, q+3) must both face the plate.
      const removedSides = [(q + 2) % 4, (q + 3) % 4];
      if (removedSides.some((s) => masks.has(`${x + SIDE_NEIGHBOUR[s]![0]},${y + SIDE_NEIGHBOUR[s]![1]}`))) continue;
      cands.push(union(minus(gap, cell(x, y)), half(x, y, q)));
    }
  }
  const ok = cands.filter(
    (c) => isCleanPiece(c) && cellBounds(c).maxX - cellBounds(c).minX + 1 <= spec.maxGapSide && cellBounds(c).maxY + 1 <= spec.maxGapSide,
  );
  return ok.length ? rng.pick(ok) : null;
}

export function buildPlate(spec: LevelSpec, rng: Rng): Plate | null {
  const cells = growCells(spec, rng);
  if (!cells) return null;
  let gap: Quarter[] = [];
  for (const k of cells) {
    const [x, y] = k.split(',').map(Number) as [number, number];
    gap.push(...cell(x, y));
  }
  const halves = rng.int(spec.halves[0], spec.halves[1] + 1);
  for (let i = 0; i < halves; i++) {
    const g = addHalf(gap, spec, rng);
    if (!g) return null;
    gap = g;
  }
  if (!gapIsFair(gap, spec)) return null;

  // Plate: the gap's box plus 1–2 cells of material left, right and below.
  const b = cellBounds(gap);
  const x0 = b.minX - rng.int(1, 3);
  const x1 = b.maxX + rng.int(1, 3);
  const y1 = b.maxY + rng.int(1, 3);
  let full: Quarter[] = [];
  for (let x = x0; x <= x1; x++) for (let y = 0; y <= y1; y++) full.push(...cell(x, y));
  let plate = minus(full, gap);
  if (!isCleanPiece(plate)) return null;

  // Turn the whole figure so the mouth faces up, right, down or left.
  const r = rng.int(0, 4);
  plate = rotN(plate, r);
  gap = rotN(gap, r);
  full = rotN(full, r);
  const fb = cellBounds(full);
  plate = translate(plate, -fb.minX, -fb.minY);
  gap = translate(gap, -fb.minX, -fb.minY);
  let out: Pt = { x: 0, y: -1 };
  for (let i = 0; i < r; i++) out = { x: -out.y, y: out.x };
  return {
    plate,
    gap,
    frame: { x: 0, y: 0, w: fb.maxX - fb.minX + 1, h: fb.maxY - fb.minY + 1 },
    mouthOut: out,
  };
}

/**
 * Hard: split the gap into two pieces along cell sides / half-cell diagonals.
 * Both pieces are clean, chiral, asymmetric and not congruent to each other.
 */
export function splitGap(gap: Shape, spec: LevelSpec, rng: Rng): [Quarter[], Quarter[]] | null {
  const at = atoms(gap);
  const total = gap.length;
  for (let tries = 0; tries < 30; tries++) {
    const share = 0.4 + rng.next() * 0.2;
    const inP = new Set<number>([rng.int(0, at.length)]);
    let area = at[[...inP][0]!]!.length;
    while (area < share * total) {
      const front: number[] = [];
      for (let i = 0; i < at.length; i++) {
        if (inP.has(i)) continue;
        if ([...inP].some((j) => atomsTouch(at[i]!, at[j]!))) front.push(i);
      }
      if (front.length === 0) break;
      const pick = rng.pick(front);
      inP.add(pick);
      area += at[pick]!.length;
    }
    const P = at.filter((_, i) => inP.has(i)).flat();
    const Q = at.filter((_, i) => !inP.has(i)).flat();
    const fair = (s: Quarter[]) =>
      isCleanPiece(s) &&
      areaOf(s) >= spec.pieceCells[0] &&
      areaOf(s) <= spec.pieceCells[1] + 0.5 &&
      isChiral(s) &&
      rotationalOrder(s) === 1 &&
      reflexCount(polygonOf(s)) >= 1;
    if (!fair(P) || !fair(Q) || congruent(P, Q)) continue;
    return [P, Q];
  }
  return null;
}
