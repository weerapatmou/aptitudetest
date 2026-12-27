// Shape Scanning session generator.
//
// A session is 4 pages × 10 items. A page is a jittered grid of shapes
// (△ □ ○ ⬠), each with a number inside and a letter just right of it. An item
// names a (shape, number) pair; its letter is the answer. Every (shape,
// number) pair appears at most once per page, and the traps around each
// target are planned exactly (plan.ts). Each page is checked (verify.ts) and
// rebuilt from a derived seed on failure.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import {
  CHOICES,
  DIGIT_H,
  DIGIT_W,
  ITEMS_PER_PAGE,
  LET_GAP,
  LET_H,
  LET_RAISE,
  LET_W,
  LEVELS,
  MARGIN,
  MAX_DECOY_CHOICES,
  PAGES,
  SHAPE_GAP,
  pageSize,
} from '../difficulty';
import { DECOY_CLASSES, SHAPE_KINDS, type Box, type Cell, type Choice, type Item, type Level, type Page, type Session, type ShapeKind } from '../types';
import { bboxGap, boxPoly, fitNumber, polyDist, shapePoly } from './geometry';
import { comboKey, type Combo } from './numbers';
import { planPage } from './plan';
import { attachNeed, checkPage } from '../verify';

import { LETTERS } from './letters';

export { LETTERS };

// ── layout ───────────────────────────────────────────────────────────────────

type Placed = Omit<Cell, 'letter'> & { letPoly: ReturnType<typeof boxPoly>; own: number };


function sampleRot(level: Level, kind: ShapeKind, rng: Rng): number {
  if (kind === 'circle') return 0;
  const r = LEVELS[level].rotation;
  if (r === 'none') return 0;
  if (r === 'any') return rng.int(0, 360);
  return rng.int(-r, r + 1);
}

/** Triangles are already the largest outline at the fitted size; they vary less. */
export const TRIANGLE_MAX_SIZE = 1.08;

function makeCell(kind: ShapeKind, n: number, cx: number, cy: number, sizeIn: number, rot: number): Placed {
  const fit = fitNumber(kind, rot);
  const size = kind === 'triangle' ? Math.min(sizeIn, TRIANGLE_MAX_SIZE) : sizeIn;
  const r = fit.r * size;
  const poly = shapePoly(kind, cx, cy, r, rot);
  const nx = cx + fit.ox * size;
  const ny = cy + fit.oy * size;
  const numBox: Box = { cx: nx, cy: ny, w: String(n).length * DIGIT_W, h: DIGIT_H };
  // The letter: raised a little, as close to the right of the outline as the gap allows.
  const ly = ny - LET_RAISE;
  let lx = nx;
  let letBox: Box = { cx: lx + LET_W / 2, cy: ly, w: LET_W, h: LET_H };
  let own = 0;
  for (let i = 0; i < 400; i++) {
    letBox = { cx: lx + LET_W / 2, cy: ly, w: LET_W, h: LET_H };
    own = polyDist(boxPoly(letBox), poly);
    if (own >= LET_GAP) break;
    lx += 0.5;
  }
  return { kind, number: n, cx, cy, r, rot, poly, numBox, letBox, letPoly: boxPoly(letBox), own };
}

function conflicts(a: Placed, b: Placed): boolean {
  if (bboxGap(a.poly, b.poly) < SHAPE_GAP && polyDist(a.poly, b.poly) < SHAPE_GAP) return true;
  if (bboxGap(a.letPoly, b.letPoly) < SHAPE_GAP && polyDist(a.letPoly, b.letPoly) < SHAPE_GAP) return true;
  const na = attachNeed(a.own);
  if (bboxGap(a.letPoly, b.poly) < na && polyDist(a.letPoly, b.poly) < na) return true;
  const nb = attachNeed(b.own);
  if (bboxGap(b.letPoly, a.poly) < nb && polyDist(b.letPoly, a.poly) < nb) return true;
  return false;
}

const TRIES = 40;
/** When a slot will not take its shape, try a few later shapes of another kind there (order is random anyway). */
const SWAP_CANDIDATES = 6;
const SWAP_TRIES = 16;

function layout(level: Level, input: Combo[], rng: Rng): Placed[] | null {
  const spec = LEVELS[level];
  const { width, height } = pageSize(level);
  const combos = input.slice();
  const placed: Placed[] = [];
  const shift = (LET_GAP + LET_W) / 2;
  for (let i = 0; i < combos.length; i++) {
    const r = Math.floor(i / spec.cols);
    const c = i % spec.cols;
    const sx = MARGIN + (c + 0.5) * spec.pitchX - shift;
    const sy = MARGIN + (r + 0.5) * spec.pitchY;
    const near: Placed[] = [];
    for (let j = 0; j < i; j++) {
      const rj = Math.floor(j / spec.cols);
      const cj = j % spec.cols;
      if (r - rj <= 2 && Math.abs(c - cj) <= 2) near.push(placed[j]!);
    }
    const attempt = (combo: Combo, tries: number): Placed | null => {
      for (let t = 0; t < tries; t++) {
        const k = 1 - t / tries;
        const j = spec.jitter * k;
        const size = rng.range(spec.sizeMin, spec.sizeMin + (spec.sizeMax - spec.sizeMin) * k);
        const cell = makeCell(combo.kind, combo.number, sx + rng.range(-j, j), sy + rng.range(-j, j), size, sampleRot(level, combo.kind, rng));
        const all = [...cell.poly, ...cell.letPoly];
        if (all.some((p) => p.x < 2 || p.y < 2 || p.x > width - 2 || p.y > height - 2)) continue;
        if (near.some((q) => conflicts(cell, q))) continue;
        return cell;
      }
      return null;
    };
    let ok = attempt(combos[i]!, TRIES);
    if (!ok) {
      const later = rng.shuffle(Array.from({ length: combos.length - i - 1 }, (_, k) => i + 1 + k)).filter((j) => combos[j]!.kind !== combos[i]!.kind);
      for (const j of later.slice(0, SWAP_CANDIDATES)) {
        ok = attempt(combos[j]!, SWAP_TRIES);
        if (ok) {
          [combos[i], combos[j]] = [combos[j]!, combos[i]!];
          break;
        }
      }
    }
    if (!ok) return null;
    placed.push(ok);
  }
  return placed;
}

// ── letters and choices ──────────────────────────────────────────────────────

function pickLetter(rng: Rng, avoid: Set<string>): string {
  const pool = LETTERS.filter((l) => !avoid.has(l));
  return rng.pick(pool);
}

/** The other cell whose letter sits closest to the target's outline — the "wrong neighbour" letter. */
export function neighbourOf(cells: Cell[], i: number): number {
  const target = cells[i]!;
  const poly = target.poly;
  let best = -1;
  let bestD = Infinity;
  cells.forEach((c, j) => {
    if (j === i || Math.hypot(c.cx - target.cx, c.cy - target.cy) > 200) return;
    const d = polyDist(boxPoly(c.letBox), poly);
    if (d < bestD) {
      bestD = d;
      best = j;
    }
  });
  return best;
}

function buildChoices(cells: Cell[], item: Omit<Item, 'choices' | 'answer'>, answerPos: number, rng: Rng): { choices: Choice[]; answer: number } {
  const target = cells[item.cellIndex]!;
  const exclude = new Set<string>([target.letter, ...item.decoys.map((d) => cells[d.cellIndex]!.letter)]);
  // One trap per class first, then the rest; at most MAX_DECOY_CHOICES.
  const byClass = rng.shuffle([...DECOY_CLASSES]).flatMap((cls) => rng.shuffle(item.decoys.filter((d) => d.cls === cls)));
  const seen = new Set<string>();
  const ordered = [...byClass.filter((d) => (seen.has(d.cls) ? false : (seen.add(d.cls), true))), ...byClass];
  const others: Choice[] = [];
  for (const d of ordered) {
    if (others.length >= MAX_DECOY_CHOICES) break;
    if (others.some((o) => o.cellIndex === d.cellIndex)) continue;
    others.push({ letter: cells[d.cellIndex]!.letter, role: d.cls, cellIndex: d.cellIndex });
  }
  // The wrong-neighbour letter when there is room for it and one random letter.
  if (CHOICES - 1 - others.length >= 2) {
    const nb = neighbourOf(cells, item.cellIndex);
    const l = nb >= 0 ? cells[nb]!.letter : null;
    if (l && !exclude.has(l)) {
      others.push({ letter: l, role: 'neighbour', cellIndex: nb });
      exclude.add(l);
    }
  }
  while (others.length < CHOICES - 1) {
    const l = pickLetter(rng, exclude);
    exclude.add(l);
    others.push({ letter: l, role: 'random', cellIndex: null });
  }
  const shuffled = rng.shuffle(others);
  const choices: Choice[] = [];
  for (let p = 0, k = 0; p < CHOICES; p++) choices.push(p === answerPos ? { letter: target.letter, role: 'target', cellIndex: item.cellIndex } : shuffled[k++]!);
  return { choices, answer: answerPos };
}

// ── page / session ───────────────────────────────────────────────────────────

function tryBuild(level: Level, pageIndex: number, kinds: ShapeKind[], rng: Rng): Page | null {
  const spec = LEVELS[level];
  const cellCount = spec.cols * spec.rows;
  const plan = planPage(level, kinds, cellCount, rng);
  if (!plan) return null;
  const combos: Combo[] = rng.shuffle([...plan.targets.map(({ kind, number }) => ({ kind, number })), ...plan.targets.flatMap((t) => t.decoys.map(({ kind, number }) => ({ kind, number }))), ...plan.fillers]);
  const placed = layout(level, combos, rng);
  if (!placed) return null;
  const cells: Cell[] = placed.map(({ letPoly: _lp, own: _own, ...c }) => ({ ...c, letter: rng.pick(LETTERS) }));
  const indexOf = new Map(cells.map((c, i) => [comboKey(c), i]));

  const answerPos = rng.shuffle(Array.from({ length: ITEMS_PER_PAGE }, (_, i) => i % CHOICES));
  const items: Item[] = plan.targets.map((t, i) => {
    const cellIndex = indexOf.get(comboKey(t))!;
    const decoys = t.decoys.map((d) => ({ cellIndex: indexOf.get(comboKey(d))!, cls: d.cls }));
    // Trap letters differ from the target's and from each other.
    const used = new Set([cells[cellIndex]!.letter]);
    for (const d of decoys) {
      const cell = cells[d.cellIndex]!;
      if (used.has(cell.letter)) cell.letter = pickLetter(rng, used);
      used.add(cell.letter);
    }
    return { index: pageIndex * ITEMS_PER_PAGE + i, page: pageIndex, kind: t.kind, number: t.number, cellIndex, decoys, choices: [], answer: 0 };
  });
  for (let i = 0; i < items.length; i++) {
    const it = items[i]!;
    const { choices, answer } = buildChoices(cells, it, answerPos[i]!, rng);
    it.choices = choices;
    it.answer = answer;
  }
  const { width, height } = pageSize(level);
  return { index: pageIndex, level, width, height, cells, items };
}

const MAX_ATTEMPTS = 150;

export function generatePage(seed: number, level: Level, pageIndex: number, kinds: ShapeKind[]): Page {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const page = tryBuild(level, pageIndex, kinds, rng);
    if (page && checkPage(page).length === 0) return page;
  }
  throw new Error(`pro1-shape-scanning: no valid page for seed ${seed} (${level}, page ${pageIndex})`);
}

export const pageSeed = (seed: number, p: number) => (seed ^ Math.imul(p + 1, 0x85ebca6b)) >>> 0;

export function generateSession(seed: number, level: Level): Session {
  const rng = makeRng(seed >>> 0);
  // 10 targets of each shape over the 40 items.
  const kinds = rng.shuffle(Array.from({ length: PAGES * ITEMS_PER_PAGE }, (_, i) => SHAPE_KINDS[i % SHAPE_KINDS.length]!));
  const pages = Array.from({ length: PAGES }, (_, p) => generatePage(pageSeed(seed, p), level, p, kinds.slice(p * ITEMS_PER_PAGE, (p + 1) * ITEMS_PER_PAGE)));
  return { seed, level, pages, items: pages.flatMap((p) => p.items) };
}
