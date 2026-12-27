// 2D Puzzle generator (completion). One item = a plate with a notch-shaped
// gap and four options (A–D); exactly one option fills the gap exactly — no
// gap left, no overlap — using rotations only (a flip is never allowed).
//
// Options are a 2×2 design, so no option is the odd one out or the "centre"
// of the others:
//   1 piece (Easy/Normal): G (the gap's shape), mirror(G), V, mirror(V), where
//     V is a near-miss of G (one cell moved; on Easy also the wrong size).
//   2 pieces (Hard): {P, Q}, {P, Q′}, {P′, Q}, {P′, Q′}, where P and Q tile the
//     gap and P′, Q′ are each a mirror image or a one-cell-moved near-miss.
// Each piece in each option is shown at its own angle from the level's band.
//
// Proven here (and re-checked in the tests): the correct option tiles the gap;
// every other option does not (exhaustive over lattice placements, rotations
// only); all options are pairwise non-congruent; every near-miss differs by at
// least max(1 cell, 10%) under its best placement.

import { defaultRng, makeRng, type Rng } from '../../rotation-puzzle/generate/rng';
import { generateDistinctSession } from '@/shared/coverage';
import { LEVELS, MAX_EXTENT, SCALE_FACTORS, type LevelSpec, type NearMiss } from '../difficulty';
import type { Difficulty, Option, OptionPiece, PieceKind, Polygon, Puzzle, Settings } from '../types';
import {
  bestOverlay,
  canonical,
  centroidOf,
  congruent,
  mirror,
  misplacedQuarters,
  normalize,
  polygonOf,
  tiles,
  type Pt,
  type Quarter,
  type Shape,
} from './lattice';
import { buildPlate, splitGap } from './plate';
import { minMisplaced, moveVariant } from './nearMiss';

const ALL_DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];
const MAX_ATTEMPTS = 400;
/** Space between the two pieces of a set, in units. */
const SET_GAP = 0.9;

/** Derived per-attempt rng, so a seed always replays the same item. */
const attemptRng = (seed: number, attempt: number) => makeRng((seed ^ Math.imul(attempt + 1, 0x9e3779b1)) >>> 0);

// ---- geometry helpers -------------------------------------------------------------

/** Rotate clockwise on screen (y down) by `deg` about `c`. */
export function rotatePts(poly: readonly Pt[], deg: number, c: Pt): Polygon {
  const t = (deg * Math.PI) / 180;
  const cs = Math.cos(t);
  const sn = Math.sin(t);
  return poly.map((p) => {
    const x = p.x - c.x;
    const y = p.y - c.y;
    return { x: c.x + x * cs - y * sn, y: c.y + x * sn + y * cs };
  });
}

export function scalePts(poly: readonly Pt[], s: number, c: Pt): Polygon {
  return poly.map((p) => ({ x: c.x + (p.x - c.x) * s, y: c.y + (p.y - c.y) * s }));
}

export function boundsOf(polys: readonly (readonly Pt[])[]) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const poly of polys)
    for (const p of poly) {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    }
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}

const shift = (poly: readonly Pt[], dx: number, dy: number): Polygon => poly.map((p) => ({ x: p.x + dx, y: p.y + dy }));

/** Angular distance from the nearest multiple of 90°. */
export const offAxis = (deg: number) => {
  const m = ((deg % 90) + 90) % 90;
  return Math.min(m, 90 - m);
};

export function sampleAngle(spec: LevelSpec, rng: Rng): number {
  if (spec.turn === 'right') return rng.pick([90, 180, 270]);
  const { band, offAxis: off } = spec.turn;
  for (;;) {
    const a = rng.int(band[0], band[1] + 1);
    if (offAxis(a) >= off) return a;
  }
}

function pickWeighted<T>(list: ReadonlyArray<[T, number]>, rng: Rng): T {
  const total = list.reduce((s, [, w]) => s + w, 0);
  let r = rng.next() * total;
  for (const [v, w] of list) {
    r -= w;
    if (r <= 0) return v;
  }
  return list[list.length - 1]![0];
}

// ---- explanations ------------------------------------------------------------------

/** "1", "1½", "2" … from a count of quarter-cells. */
export function fmtCells(quarters: number): string {
  const halves = Math.round(quarters / 2);
  const whole = Math.floor(halves / 2);
  const frac = halves % 2 ? '½' : '';
  return whole === 0 && frac ? '½' : `${whole}${frac}`;
}

/** How to turn a piece shown at clockwise `angle` back to the gap's orientation. */
export function turnBack(angle: number): { deg: number; dir: 'ทวนเข็ม' | 'ตามเข็ม' } {
  const a = ((angle % 360) + 360) % 360;
  return a <= 180 ? { deg: a, dir: 'ทวนเข็ม' } : { deg: 360 - a, dir: 'ตามเข็ม' };
}

function pieceReason(p: OptionPiece, misplaced: number): string {
  const moved = `ช่องหนึ่งย้ายไป ${p.moveDist ?? 1} หน่วย — วางให้ทับมากที่สุดแล้วยังเหลือช่องว่าง ${fmtCells(misplaced)} ช่องและล้นออก ${fmtCells(misplaced)} ช่อง (สีแดง)`;
  const size = p.scale > 1 ? `ใหญ่ไป ${Math.round((p.scale - 1) * 100)}% — ใส่แล้วล้นขอบช่อง` : `เล็กไป ${Math.round((1 - p.scale) * 100)}% — ใส่แล้วเหลือช่องรอบขอบ`;
  switch (p.kind) {
    case 'mirror':
      return 'ภาพกลับด้าน (สะท้อนกระจก) — ต้องพลิกชิ้นจึงจะลงช่อง แต่ข้อนี้หมุนได้อย่างเดียว';
    case 'move':
      return moved;
    case 'mirror-move':
      return 'ภาพกลับด้าน และมีช่องหนึ่งย้ายที่ด้วย — ต่างจากช่องสองอย่าง';
    case 'scale':
      return `รูปทรงถูกแต่${size}`;
    case 'mirror-scale':
      return `ภาพกลับด้าน และขนาดผิดด้วย (${p.scale > 1 ? 'ใหญ่' : 'เล็ก'}ไป ${Math.round(Math.abs(p.scale - 1) * 100)}%)`;
    default: {
      const t = turnBack(p.angle);
      return `หมุน${t.dir} ${t.deg}° แล้วลงช่องได้สนิท`;
    }
  }
}

function explain(pieces: OptionPiece[], isCorrect: boolean, misplaced: number[]): string {
  if (pieces.length === 1) {
    const p = pieces[0]!;
    return isCorrect ? `พอดีช่อง — ${pieceReason(p, 0)} ไม่มีช่องเหลือ ไม่ล้น` : pieceReason(p, misplaced[0]!);
  }
  if (isCorrect)
    return `สองชิ้นต่อกันเต็มช่องพอดี — ${pieces.map((p, i) => `ชิ้นที่ ${i + 1} ${pieceReason(p, 0)}`).join(' · ')}`;
  return pieces
    .map((p, i) => (p.kind === 'correct' ? `ชิ้นที่ ${i + 1} ใช้ได้` : `ชิ้นที่ ${i + 1}: ${pieceReason(p, misplaced[i]!)}`))
    .join(' · ');
}

// ---- building options -------------------------------------------------------------------

type Planned = { kind: PieceKind; shape: Quarter[] | null; base: Quarter[]; scale: number; moveDist?: number };

/** Lay a planned piece over its target region (plate coords) for the review. */
function overlayFor(p: Planned, target: Quarter[]): { overlay: Polygon; overlayShape: Quarter[] | null } {
  if (p.shape) {
    const placed = p.kind === 'correct' ? target : bestOverlay(p.shape, target).placed;
    return { overlay: polygonOf(placed), overlayShape: placed };
  }
  // Wrong size: the right-size shape (or its mirror) at its best place, scaled about its centroid.
  const placed = p.kind === 'scale' ? target : bestOverlay(p.base, target).placed;
  const poly = polygonOf(placed);
  return { overlay: scalePts(poly, p.scale, centroidOf(poly)), overlayShape: null };
}

/** The drawn outline of a piece: rotated by `angle` about its centroid, scaled, centred on its box. */
function shownOutline(p: Planned, angle: number): Polygon {
  const poly = polygonOf(p.shape ?? p.base);
  const c = centroidOf(poly);
  const turned = scalePts(rotatePts(poly, angle, c), p.scale, c);
  const b = boundsOf([turned]);
  return shift(turned, -(b.minX + b.maxX) / 2, -(b.minY + b.maxY) / 2);
}

/** Arrange 1–2 outlines in a card (side by side or stacked, whichever is more compact). */
function arrange(outlines: Polygon[]): { placed: Polygon[]; size: number } {
  if (outlines.length === 1) {
    const b = boundsOf(outlines);
    return { placed: outlines, size: Math.max(b.w, b.h) };
  }
  const [a, c] = outlines as [Polygon, Polygon];
  const ba = boundsOf([a]);
  const bc = boundsOf([c]);
  const rowW = ba.w + SET_GAP + bc.w;
  const rowH = Math.max(ba.h, bc.h);
  const colW = Math.max(ba.w, bc.w);
  const colH = ba.h + SET_GAP + bc.h;
  if (Math.max(rowW, rowH) <= Math.max(colW, colH)) {
    const x0 = -rowW / 2;
    return {
      placed: [shift(a, x0 + ba.w / 2, 0), shift(c, x0 + ba.w + SET_GAP + bc.w / 2, 0)],
      size: Math.max(rowW, rowH),
    };
  }
  const y0 = -colH / 2;
  return {
    placed: [shift(a, 0, y0 + ba.h / 2), shift(c, 0, y0 + ba.h + SET_GAP + bc.h / 2)],
    size: Math.max(colW, colH),
  };
}


/** The 2×2 single-piece plan: G, mirror(G), V, mirror(V). */
function planSingle(G: Quarter[], spec: LevelSpec, rng: Rng): Planned[][] | null {
  const kind: NearMiss = pickWeighted(spec.nearMiss, rng);
  const mG = normalize(mirror(G));
  if (kind === 'scale') {
    const s = rng.pick(SCALE_FACTORS);
    return [
      [{ kind: 'correct', shape: G, base: G, scale: 1 }],
      [{ kind: 'mirror', shape: mG, base: mG, scale: 1 }],
      [{ kind: 'scale', shape: null, base: G, scale: s }],
      [{ kind: 'mirror-scale', shape: null, base: mG, scale: s }],
    ];
  }
  const v = moveVariant(G, spec, rng);
  if (!v) return null;
  const mV = normalize(mirror(v.shape));
  return [
    [{ kind: 'correct', shape: G, base: G, scale: 1 }],
    [{ kind: 'mirror', shape: mG, base: mG, scale: 1 }],
    [{ kind: 'move', shape: v.shape, base: v.shape, scale: 1, moveDist: v.dist }],
    [{ kind: 'mirror-move', shape: mV, base: mV, scale: 1, moveDist: v.dist }],
  ];
}

/** A wrong version of one piece of a set: its mirror image or a one-cell move. */
function wrongPiece(src: Quarter[], spec: LevelSpec, rng: Rng): Planned | null {
  if (rng.bool()) {
    const m = normalize(mirror(src));
    return { kind: 'mirror', shape: m, base: m, scale: 1 };
  }
  const v = moveVariant(src, spec, rng);
  return v ? { kind: 'move', shape: v.shape, base: v.shape, scale: 1, moveDist: v.dist } : null;
}

/** The balanced 2-piece plan: {P,Q}, {P,Q′}, {P′,Q}, {P′,Q′}. */
function planSet(P: Quarter[], Q: Quarter[], spec: LevelSpec, rng: Rng): Planned[][] | null {
  const p: Planned = { kind: 'correct', shape: normalize(P), base: normalize(P), scale: 1 };
  const q: Planned = { kind: 'correct', shape: normalize(Q), base: normalize(Q), scale: 1 };
  const pw = wrongPiece(p.shape!, spec, rng);
  const qw = wrongPiece(q.shape!, spec, rng);
  if (!pw || !qw) return null;
  return [
    [p, q],
    [p, qw],
    [pw, q],
    [pw, qw],
  ];
}

/** Does this option (all lattice pieces) fill the gap exactly? Wrong-size pieces never can (area). */
export function optionTiles(gap: Shape, pieces: readonly (Shape | null)[]): boolean {
  if (pieces.some((p) => p === null)) return false;
  return tiles(gap, pieces as Shape[]);
}

// ---- the item ------------------------------------------------------------------------------

/** One fair item for `difficulty`, reproducible from `seed`. Throws rather than emit an unfair item. */
export function generatePuzzle(difficulty: Difficulty, seed: number, id = `2d-${seed}`): Puzzle {
  const spec = LEVELS[difficulty];
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = attemptRng(seed, attempt);
    const built = buildPlate(spec, rng);
    if (!built) continue;
    const { plate, gap, frame, mouthOut } = built;

    let parts: Quarter[][] = [];
    let plan: Planned[][] | null;
    if (spec.pieces === 2) {
      const split = splitGap(gap, spec, rng);
      if (!split) continue;
      parts = split;
      plan = planSet(split[0], split[1], spec, rng);
    } else {
      plan = planSingle(normalize(gap), spec, rng);
    }
    if (!plan) continue;

    // Exactly one option tiles the gap; options pairwise distinct and visibly so.
    const lattice = plan.map((o) => o.map((p) => p.shape));
    const fits = lattice.map((o) => optionTiles(gap, o));
    if (!fits[0] || fits.slice(1).some(Boolean)) continue;
    if (!optionsDistinct(plan)) continue;

    // Display angles (own angle per piece) and the review overlays.
    const targets = spec.pieces === 2 ? parts : [gap];
    const options: Option[] = [];
    let maxSize = 0;
    for (let oi = 0; oi < plan.length; oi++) {
      const o = plan[oi]!;
      const angles = o.map(() => sampleAngle(spec, rng));
      const outlines = o.map((p, i) => shownOutline(p, angles[i]!));
      const { placed, size } = arrange(outlines);
      maxSize = Math.max(maxSize, size);
      const misplaced: number[] = [];
      const pieces: OptionPiece[] = o.map((p, i) => {
        const ov = overlayFor(p, targets[i]!);
        misplaced.push(p.shape ? misplacedQuarters(p.shape, targets[i]!) : 0);
        return {
          kind: p.kind,
          shape: p.shape,
          shown: placed[i]!,
          angle: angles[i]!,
          scale: p.scale,
          overlay: ov.overlay,
          overlayShape: ov.overlayShape,
          ...(p.moveDist !== undefined ? { moveDist: p.moveDist } : {}),
        };
      });
      options.push({ pieces, isCorrect: oi === 0, explanation: explain(pieces, oi === 0, misplaced) });
    }
    const extent = Math.ceil(Math.max(maxSize, frame.w, frame.h) + 1);
    if (extent > MAX_EXTENT) continue;

    // Answer slot uniform over A–D (a uniform shuffle of the four).
    const order = rng.shuffle([0, 1, 2, 3]);
    const shuffled = order.map((i) => options[i]!);
    return {
      id,
      seed,
      difficulty,
      plate,
      gap,
      platePoly: polygonOf(plate),
      gapPoly: polygonOf(gap),
      frame,
      mouthOut,
      parts,
      options: shuffled,
      correctIndex: order.indexOf(0),
      extent,
      gapKey: canonical(gap),
    };
  }
  throw new Error(`two-d-puzzle: no fair ${difficulty} item for seed ${seed}`);
}

/**
 * Every wrong option differs from the answer in at least one piece, and each
 * changed lattice piece is visibly off (>= max(1 cell, 10%) misplaced under
 * its best placement); single-piece options are pairwise non-congruent.
 */
function optionsDistinct(plan: Planned[][]): boolean {
  const ref = plan[0]!;
  for (const o of plan.slice(1)) {
    let differs = false;
    for (let k = 0; k < o.length; k++) {
      const p = o[k]!;
      if (p === ref[k]) continue;
      differs = true;
      const src = ref[k]!.shape!;
      if (p.shape && misplacedQuarters(p.shape, src) < minMisplaced(src.length)) return false;
    }
    if (!differs) return false;
  }
  for (let i = 0; i < plan.length; i++)
    for (let j = i + 1; j < plan.length; j++) {
      const a = plan[i]!;
      const b = plan[j]!;
      if (a.length === 1 && a[0]!.shape && b[0]!.shape && congruent(a[0]!.shape, b[0]!.shape)) return false;
    }
  return true;
}

/** What a solver could remember about an item: the gap's shape (mirror images differ). */
export function signatureOf(puzzle: Puzzle): string {
  return `${puzzle.difficulty}:${puzzle.gapKey}`;
}

/** A reproducible session for the settings (same seed → same items). */
export function generateSession(settings: Settings, seed?: number): Puzzle[] {
  const rng = seed !== undefined ? makeRng(seed) : defaultRng;
  let i = 0;
  return generateDistinctSession(
    settings.count,
    () => {
      const level = settings.difficulty === 'mixed' ? rng.pick(ALL_DIFFICULTIES) : settings.difficulty;
      const itemSeed = rng.int(1, 0x7fffffff);
      return generatePuzzle(level, itemSeed, `2d-${i++}`);
    },
    signatureOf,
  );
}

