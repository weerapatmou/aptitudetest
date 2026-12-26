// Generator gates. Everything here works on the exact geometry or on the
// ray-cast ID buffer (idbuffer.ts), never on the SVG.
//
// 1. Visibility: every brick shows at least one whole unit face, and both of
//    its end cells show part of a face, so its full extent can be seen.
// 2. Uniqueness: no other placement of any single brick that obeys the
//    rules shown to the solver (same-size bricks, each resting on the floor
//    or on other bricks, each at least partly visible) draws the same
//    picture. Brute force over every single-brick move.
// 3. Labels: each target letter sits on its largest visible face with room
//    for the letter's circle inside that face.

import { BRICK_LEN, type Axis, type Brick, type Pt } from '../types';
import {
  NEIGHBOURS,
  brickCells,
  buildOccupancy,
  cellKey,
  footprint,
  overlaps,
  placementCells,
  supportedCells,
  type FaceDir,
  type Placement,
} from './geometry';
import {
  CLASS_EMPTY,
  FACE_CODES,
  boxOf,
  boxesOf,
  hitBox,
  keyAt,
  pointVisible,
  regionDistance,
  renderIdBuffer,
  renderTop2Buffer,
  type Box,
  type FloorRect,
  type IdBuffer,
  type ScreenRect,
  type Top2Buffer,
} from './idbuffer';
import { boundsOf, dot, project, unproject, type Basis, type V3 } from './projection';

// ── Visibility ────────────────────────────────────────────────────────────────

/** Samples per unit face side (n × n grid, inset from the edges). */
const SAMPLES = 5;

export type CellView = {
  /** Best visible fraction among the cell's camera-facing exterior faces. */
  best: number;
};

export type BrickView = {
  /** Visible fraction of each unit face, keyed `${cellIndex}:${face}`. */
  faces: Map<string, number>;
  /** Number of unit faces that are 100% visible. */
  fullFaces: number;
  /** Per cell (0..2 along the brick), the best visible fraction of any face. */
  cells: number[];
  /** Total visible area (unit faces, projected weight ignored). */
  area: number;
};

/** Exact (sampled) visibility of every brick's exterior unit faces. */
export function brickViews(bricks: ReadonlyArray<Brick>, basis: Basis): Map<number, BrickView> {
  const occ = buildOccupancy(bricks);
  const boxes = boxesOf(bricks);
  const out = new Map<number, BrickView>();
  for (const b of bricks) {
    const view: BrickView = { faces: new Map(), fullFaces: 0, cells: [0, 0, 0], area: 0 };
    brickCells(b).forEach((c, ci) => {
      for (const n of NEIGHBOURS) {
        if (dot(n.d, basis.v) <= 1e-9) continue;
        if (occ.has(cellKey(c.x + n.d.x, c.y + n.d.y, c.z + n.d.z))) continue;
        const frac = unitFaceVisibility(c, n.d, basis, boxes, b.id);
        view.faces.set(`${ci}:${n.face}`, frac);
        if (frac >= 1) view.fullFaces++;
        view.cells[ci] = Math.max(view.cells[ci]!, frac);
        view.area += frac;
      }
    });
    out.set(b.id, view);
  }
  return out;
}

function unitFaceVisibility(c: V3, n: V3, basis: Basis, boxes: ReadonlyArray<Box>, ownId: number): number {
  // Two in-plane axes.
  const t1 = n.x !== 0 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 };
  const t2 = n.z !== 0 ? { x: 0, y: 1, z: 0 } : { x: 0, y: 0, z: 1 };
  const base = {
    x: c.x + 0.5 + n.x * (0.5 + 1e-4),
    y: c.y + 0.5 + n.y * (0.5 + 1e-4),
    z: c.z + 0.5 + n.z * (0.5 + 1e-4),
  };
  let seen = 0;
  for (let i = 0; i < SAMPLES; i++) {
    for (let j = 0; j < SAMPLES; j++) {
      // Samples at ±0.46 of the face, so "fully visible" means corner to corner.
      const a = -0.46 + (0.92 * i) / (SAMPLES - 1);
      const bb = -0.46 + (0.92 * j) / (SAMPLES - 1);
      const q = {
        x: base.x + t1.x * a + t2.x * bb,
        y: base.y + t1.y * a + t2.y * bb,
        z: base.z + t1.z * a + t2.z * bb,
      };
      if (pointVisible(q, basis.v, boxes, ownId)) seen++;
    }
  }
  return seen / (SAMPLES * SAMPLES);
}

/** A cell counts as "in view" when this share of one of its faces shows. */
export const CELL_SEEN = 0.3;

/**
 * The visibility gate. Every brick shows at least one whole unit face (it is
 * clearly there and can carry a label) and at least one of its two end cells
 * (you can see where it ends). In a woodpile every layer crosses the one
 * below, so a visible end fixes the whole brick: it runs 3 units along its
 * layer's direction. A brick deep inside a 3-layer pile can show no more than
 * that: its top carries crossing bricks and its long sides touch neighbours.
 */
export function passesVisibility(views: Map<number, BrickView>): boolean {
  for (const v of views.values()) {
    if (v.fullFaces < 1) return false;
    if (v.cells[0]! < CELL_SEEN && v.cells[BRICK_LEN - 1]! < CELL_SEEN) return false;
  }
  return true;
}

// ── Scene framing ─────────────────────────────────────────────────────────────

/** Floor grid: the pile's footprint plus one cell all round. */
export function floorOf(bricks: ReadonlyArray<Brick>): FloorRect {
  const f = footprint(bricks);
  return { x0: f.x0 - 1, y0: f.y0 - 1, x1: f.x1 + 1, y1: f.y1 + 1 };
}

/** Screen rectangle covering the floor and every brick, plus a margin. */
export function sceneRect(bricks: ReadonlyArray<Brick>, basis: Basis, floor: FloorRect, margin = 0.25): ScreenRect {
  const pts: Pt[] = [];
  for (const x of [floor.x0, floor.x1]) for (const y of [floor.y0, floor.y1]) pts.push(project(basis, { x, y, z: 0 }));
  for (const b of bricks) {
    const bx = boxOf(b.id, b);
    for (const x of [bx.lo.x, bx.hi.x])
      for (const y of [bx.lo.y, bx.hi.y]) for (const z of [bx.lo.z, bx.hi.z]) pts.push(project(basis, { x, y, z }));
  }
  const r = boundsOf(pts);
  return { minX: r.minX - margin, minY: r.minY - margin, maxX: r.maxX + margin, maxY: r.maxY + margin };
}

// ── Uniqueness ────────────────────────────────────────────────────────────────

/** Pixels per unit for the uniqueness comparison. */
export const UNIQUE_PX = 8;
/** Pictures differing in at most this many pixels count as the same picture. */
export const SAME_PICTURE_TOL = 3;

const ALT_AXES: ReadonlyArray<Axis | 'z'> = ['x', 'y', 'z'];

export type Alternative = { brickId: number; placement: Placement };

/** Every single-brick move that obeys the stated rules (ignoring visibility). */
export function* ruleAlternatives(bricks: ReadonlyArray<Brick>): Generator<Alternative> {
  const f = footprint(bricks);
  const top = bricks.reduce((m, b) => Math.max(m, b.origin.z + 1), 0);
  for (const b of bricks) {
    const others = bricks.filter((o) => o.id !== b.id);
    const occ = buildOccupancy(others);
    // Bricks that rest only on `b`: the moved brick must still carry them.
    const needy = others
      .filter((o) => supportedCells(o, occ, o.id) === 0)
      .map((o) => placementCells(o).map((c) => cellKey(c.x, c.y, c.z - 1)));
    for (const axis of ALT_AXES) {
      for (let z = 0; z <= top; z++) {
        for (let x = f.x0 - BRICK_LEN; x <= f.x1 + 1; x++) {
          for (let y = f.y0 - BRICK_LEN; y <= f.y1 + 1; y++) {
            if (axis === b.axis && x === b.origin.x && y === b.origin.y && z === b.origin.z) continue;
            const p: Placement = { origin: { x, y, z }, axis };
            if (overlaps(p, occ)) continue;
            // Rests on the floor or on other bricks (at least one cell).
            if (supportedCells(p, occ) < 1) continue;
            // Every other brick still rests on something.
            if (needy.length) {
              const cells = new Set(placementCells(p).map((c) => cellKey(c.x, c.y, c.z)));
              if (!needy.every((under) => under.some((k) => cells.has(k)))) continue;
            }
            yield { brickId: b.id, placement: p };
          }
        }
      }
    }
  }
}

/** Screen bbox of a box, in pixels of `buf`, grown by `pad` pixels and clamped. */
function pixelBox(buf: IdBuffer, basis: Basis, box: Box, pad: number) {
  const pts: Pt[] = [];
  for (const x of [box.lo.x, box.hi.x])
    for (const y of [box.lo.y, box.hi.y]) for (const z of [box.lo.z, box.hi.z]) pts.push(project(basis, { x, y, z }));
  const r = boundsOf(pts);
  return {
    i0: Math.max(0, Math.floor((r.minX - buf.x0) * buf.px) - pad),
    j0: Math.max(0, Math.floor((r.minY - buf.y0) * buf.px) - pad),
    i1: Math.min(buf.w - 1, Math.ceil((r.maxX - buf.x0) * buf.px) + pad),
    j1: Math.min(buf.h - 1, Math.ceil((r.maxY - buf.y0) * buf.px) + pad),
  };
}

/**
 * Does moving one brick to `alt` draw the same picture (same face class in
 * every pixel and the same region boundaries, compared without brick ids),
 * with the moved brick still visible? Only pixels near the old and new
 * positions can change, so only those are compared.
 */
export function samePicture(bricks: ReadonlyArray<Brick>, base: Top2Buffer, basis: Basis, alt: Alternative): boolean {
  const moved = alt.brickId;
  const oldBox = boxOf(moved, bricks.find((b) => b.id === moved)!);
  const newBox = boxOf(moved, alt.placement);
  // A moved brick reaching past the buffer's margin stands on empty
  // background: that is a different picture.
  const nb = pixelBox(base, basis, newBox, 0);
  if (nb.i0 <= 0 || nb.j0 <= 0 || nb.i1 >= base.w - 1 || nb.j1 >= base.h - 1) return false;
  const a = pixelBox(base, basis, oldBox, 2);
  const b = pixelBox(base, basis, newBox, 2);
  const i0 = Math.min(a.i0, b.i0);
  const j0 = Math.min(a.j0, b.j0);
  const i1 = Math.max(a.i1, b.i1);
  const j1 = Math.max(a.j1, b.j1);
  // Scratch arrays live on the buffer; a stamp marks this call's entries.
  const sc = scratchFor(base);
  const stamp = ++sc.stamp;
  const altKey = sc.key;
  const keyStamp = sc.keyStamp;
  const done = sc.doneStamp;
  let movedSeen = 0;
  /** Key of pixel (i, j) after the move, computed once on demand. */
  const altAt = (i: number, j: number): number => {
    const k = j * base.w + i;
    if (keyStamp[k] === stamp) return altKey[k]!;
    // Nearest of the other bricks (or the floor)…
    let id = base.id[k]!;
    let cls = base.cls[k]!;
    let t = base.t[k]!;
    if (id === moved) {
      id = base.id2[k]!;
      cls = base.cls2[k]!;
      t = base.t2[k]!;
    }
    // …unless the moved brick is nearer.
    if (i >= b.i0 && i <= b.i1 && j >= b.j0 && j <= b.j1) {
      const hit = hitBox(
        unproject(basis, base.x0 + (i + 0.5) / base.px, base.y0 + (j + 0.5) / base.px),
        basis.v,
        newBox,
      );
      if (hit && hit.t > t) {
        id = moved;
        cls = hit.cls;
        movedSeen++;
      }
    }
    const key = (id + 2) * 8 + cls;
    altKey[k] = key;
    keyStamp[k] = stamp;
    return key;
  };
  // Each pixel is checked once: its class, and the region boundaries to its
  // left and above (compared without ids, so relabelled regions still match).
  let diffs = 0;
  const check = (i: number, j: number): boolean => {
    const k = j * base.w + i;
    if (done[k] === stamp) return true;
    done[k] = stamp;
    const ka = altAt(i, j);
    if ((ka & 7) !== base.cls[k] && ++diffs > SAME_PICTURE_TOL) return false;
    const kb = keyAt(base, k);
    if (i > i0 && (ka !== altAt(i - 1, j)) !== (kb !== keyAt(base, k - 1)) && ++diffs > SAME_PICTURE_TOL) return false;
    if (j > j0 && (ka !== altAt(i, j - 1)) !== (kb !== keyAt(base, k - base.w)) && ++diffs > SAME_PICTURE_TOL)
      return false;
    return true;
  };
  // Coarse passes over where the brick lands and where it was first (one of
  // the two almost always changes), then every pixel: most moves fail fast.
  const ob = pixelBox(base, basis, oldBox, 0);
  for (const [r, step] of [
    [nb, 4],
    [ob, 4],
    [nb, 1],
    [ob, 1],
    [{ i0, j0, i1, j1 }, 1],
  ] as const) {
    for (let j = r.j0; j <= r.j1; j += step) for (let i = r.i0; i <= r.i1; i += step) if (!check(i, j)) return false;
  }
  // Same picture — but a counter-example only if the moved brick still shows
  // ("every block is at least partly visible").
  return movedSeen > 0;
}

type Scratch = { stamp: number; key: Int32Array; keyStamp: Uint32Array; doneStamp: Uint32Array };
const SCRATCH = new WeakMap<Top2Buffer, Scratch>();
function scratchFor(buf: Top2Buffer): Scratch {
  let s = SCRATCH.get(buf);
  if (!s) {
    const n = buf.w * buf.h;
    s = { stamp: 0, key: new Int32Array(n), keyStamp: new Uint32Array(n), doneStamp: new Uint32Array(n) };
    SCRATCH.set(buf, s);
  }
  return s;
}

/** The ID buffer the uniqueness gate compares against. */
export function uniquenessBuffer(bricks: ReadonlyArray<Brick>, basis: Basis): Top2Buffer {
  const floor = floorOf(bricks);
  const rect = sceneRect(bricks, basis, floor, 1.5);
  return renderTop2Buffer(boxesOf(bricks), basis, rect, UNIQUE_PX, floor);
}

/** First single-brick move that redraws the same picture, or null if the picture is unique. */
export function findLookalike(bricks: ReadonlyArray<Brick>, basis: Basis): Alternative | null {
  const base = uniquenessBuffer(bricks, basis);
  for (const alt of ruleAlternatives(bricks)) {
    if (samePicture(bricks, base, basis, alt)) return alt;
  }
  return null;
}

// ── Labels ────────────────────────────────────────────────────────────────────

/** Pixels per unit for label placement. */
export const LABEL_PX = 16;
/** Letter circle radius on a target, and the room it needs inside its face. */
export const LETTER_R = 0.27;
export const LETTER_ROOM = 0.31;
/** Number circle radius for the other bricks in review. */
export const NUMBER_R = 0.2;

export type LabelSpot = { at: Pt; room: number; face: FaceDir; area: number };

/**
 * For each brick, its largest visible face and the point on it with the most
 * room (centre of the largest inscribed circle).
 */
export function labelSpots(bricks: ReadonlyArray<Brick>, basis: Basis): Map<number, LabelSpot> {
  const floor = floorOf(bricks);
  const rect = sceneRect(bricks, basis, floor, 0.5);
  const buf = renderIdBuffer(boxesOf(bricks), basis, rect, LABEL_PX, floor);
  const dist = regionDistance(buf);
  // Per (brick, face class): area, best pixel.
  type Acc = { area: number; best: number; bestK: number };
  const acc = new Map<number, Acc>();
  for (let k = 0; k < buf.w * buf.h; k++) {
    const id = buf.id[k]!;
    if (id < 0 || buf.cls[k] === CLASS_EMPTY) continue;
    const key = id * 8 + buf.cls[k]!;
    let a = acc.get(key);
    if (!a) {
      a = { area: 0, best: -1, bestK: k };
      acc.set(key, a);
    }
    a.area++;
    if (dist[k]! > a.best) {
      a.best = dist[k]!;
      a.bestK = k;
    }
  }
  const out = new Map<number, LabelSpot>();
  for (const b of bricks) {
    let pick: { a: Acc; cls: number } | null = null;
    let roomy: { a: Acc; cls: number } | null = null;
    for (let cls = 0; cls < 6; cls++) {
      const a = acc.get(b.id * 8 + cls);
      if (!a) continue;
      // Largest face that has room for a letter…
      if (a.best / LABEL_PX >= LETTER_ROOM && (!pick || a.area > pick.a.area)) pick = { a, cls };
      // …else the face with the most room.
      if (!roomy || a.best > roomy.a.best) roomy = { a, cls };
    }
    const chosen = pick ?? roomy;
    if (!chosen) continue;
    const k = chosen.a.bestK;
    const i = k % buf.w;
    const j = Math.floor(k / buf.w);
    out.set(b.id, {
      at: { x: buf.x0 + (i + 0.5) / LABEL_PX, y: buf.y0 + (j + 0.5) / LABEL_PX },
      room: chosen.a.best / LABEL_PX,
      face: FACE_CODES[chosen.cls]!,
      area: chosen.a.area / (LABEL_PX * LABEL_PX),
    });
  }
  return out;
}
