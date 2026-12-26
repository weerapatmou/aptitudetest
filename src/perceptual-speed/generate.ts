// Perceptual-speed page generator (SIAP written battery: "find the letter
// next to the number in the figure on a busy page").
//
// Numbers 1–99 are unique on a page. Each target number gets a controlled
// set of look-alikes: on the decoy targets exactly the chosen look-alikes of
// the level's kinds are present, on the plain targets none at all. Every
// page is checked (verify.ts) and rebuilt from a derived seed on failure.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { LEVELS, LET_SIZE, NUM_SIZE } from './difficulty';
import type { Box, Cell, DecoyType, Difficulty, FrameKind, Page, Target } from './types';
import { checkPage } from './verify';
import { lookalikes } from './lookalikes';

export { lookalikes };

/** Answer letters: no I/O/Q (they read as 1/0). */
export const LETTERS = 'ABCDEFGHJKLMNPRSTUVWXYZ'.split('');

// ── number selection ─────────────────────────────────────────────────────────

type Plan = { numbers: number[]; targets: Array<{ number: number; decoys: Array<{ number: number; type: DecoyType }> }> };

export function planNumbers(d: Difficulty, rng: Rng): Plan | null {
  const spec = LEVELS[d];
  const N = spec.cols * spec.rows;
  const nDecoy = Math.round(spec.decoyRate * spec.targets);
  const page = new Set<number>();
  const forbidden = new Set<number>();
  const targets: Plan['targets'] = [];
  const pool = rng.shuffle(Array.from({ length: 99 }, (_, i) => i + 1));
  const free = (n: number) => !page.has(n) && !forbidden.has(n);
  const touchesPage = (t: number, except: number[] = []) => lookalikes(t).some((x) => page.has(x.number) && !except.includes(x.number));

  for (const t of pool) {
    if (targets.length >= nDecoy) break;
    if (!free(t) || touchesPage(t)) continue;
    const allowed = lookalikes(t).filter((x) => spec.decoyTypes.includes(x.type) && free(x.number));
    // A decoy must not itself sit next to another target's look-alike set.
    const usable = allowed.filter((x) => !targets.some((u) => lookalikes(u.number).some((y) => y.number === x.number)));
    if (!usable.length) continue;
    const k = usable.length >= 2 && rng.bool(spec.twoDecoyP) ? 2 : 1;
    const chosen = rng.shuffle(usable).slice(0, k);
    page.add(t);
    for (const c of chosen) page.add(c.number);
    for (const x of lookalikes(t)) if (!chosen.some((c) => c.number === x.number)) forbidden.add(x.number);
    targets.push({ number: t, decoys: chosen });
  }
  if (targets.length < nDecoy) return null;

  for (const t of pool) {
    if (targets.length >= spec.targets) break;
    if (!free(t) || touchesPage(t)) continue;
    page.add(t);
    for (const x of lookalikes(t)) forbidden.add(x.number);
    targets.push({ number: t, decoys: [] });
  }
  if (targets.length < spec.targets) return null;

  for (const n of pool) {
    if (page.size >= N) break;
    if (free(n)) page.add(n);
  }
  if (page.size < N) return null;
  return { numbers: [...page], targets: rng.shuffle(targets) };
}

// ── geometry ─────────────────────────────────────────────────────────────────

/** Estimated advance width of the digits (tabular, ≈ 0.6 em) and of a capital letter (≈ 0.68 em). */
export const digitW = (fs: number) => 0.6 * fs;
export const letterW = (fs: number) => 0.68 * fs;
const GAP = 0.14 * NUM_SIZE;

function polyPath(cx: number, cy: number, r: number, n: number, rotDeg: number): string {
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((rotDeg - 90 + (i * 360) / n) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}

function framePath(kind: FrameKind, cx: number, cy: number, r: number, rot: number): string {
  switch (kind) {
    case 'circle':
      return `M${(cx - r).toFixed(1)} ${cy.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0Z`;
    case 'square':
      return polyPath(cx, cy, r * 1.05, 4, 45 + rot);
    case 'diamond':
      return polyPath(cx, cy, r * 1.08, 4, rot);
    case 'triangle':
      return polyPath(cx, cy, r * 1.15, 3, rot);
    case 'pentagon':
      return polyPath(cx, cy, r, 5, rot);
    case 'hexagon':
      return polyPath(cx, cy, r, 6, rot);
  }
}

const FRAMES: FrameKind[] = ['circle', 'square', 'diamond', 'triangle', 'pentagon', 'hexagon'];

function clutterStroke(rng: Rng, w: number, h: number, pitch: number): string {
  const x = rng.range(0, w);
  const y = rng.range(0, h);
  const kind = rng.int(0, 3);
  const len = rng.range(0.6, 1.6) * pitch;
  const a = rng.range(0, Math.PI * 2);
  const x2 = x + len * Math.cos(a);
  const y2 = y + len * Math.sin(a);
  if (kind === 0) return `M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
  if (kind === 1) {
    const mx = (x + x2) / 2 + rng.range(-0.4, 0.4) * pitch;
    const my = (y + y2) / 2 + rng.range(-0.4, 0.4) * pitch;
    return `M${x.toFixed(1)} ${y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  // zig-zag
  const pts: string[] = [];
  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const off = (i % 2 ? 1 : -1) * 0.12 * pitch;
    pts.push(`${(x + (x2 - x) * t - Math.sin(a) * off).toFixed(1)} ${(y + (y2 - y) * t + Math.cos(a) * off).toFixed(1)}`);
  }
  return `M${pts.join('L')}`;
}

/** Text boxes of a cell centred on (cx, cy). The letter sits right of the number, raised a little. */
export function cellText(cx: number, cy: number, n: number): Pick<Cell, 'numEndX' | 'numBaseY' | 'letX' | 'letBaseY' | 'numBox' | 'letBox'> {
  const numW = String(n).length * digitW(NUM_SIZE);
  const letW = letterW(LET_SIZE);
  const groupW = numW + GAP + letW;
  const numEndX = cx - groupW / 2 + numW;
  const letX = numEndX + GAP;
  const numCY = cy;
  const letCY = cy - 0.3 * NUM_SIZE;
  const numBox: Box = { cx: numEndX - numW / 2, cy: numCY, w: numW, h: 0.72 * NUM_SIZE };
  const letBox: Box = { cx: letX + letW / 2, cy: letCY, w: letW, h: 0.72 * LET_SIZE };
  return { numEndX, numBaseY: numCY + 0.36 * NUM_SIZE, letX, letBaseY: letCY + 0.36 * LET_SIZE, numBox, letBox };
}

function tryBuild(seed: number, d: Difficulty, rng: Rng): Page | null {
  const spec = LEVELS[d];
  const plan = planNumbers(d, rng);
  if (!plan) return null;

  // A margin so frames near the edge stay on the page.
  const pad = Math.round(spec.pitch * Math.max(0.1, (spec.frameScale - 0.8) * 0.6 + 0.1));
  const width = spec.cols * spec.pitch + 2 * pad;
  const height = spec.rows * spec.pitch + 2 * pad;
  const order = rng.shuffle(plan.numbers);
  const cells: Cell[] = order.map((n, i) => {
    const c = i % spec.cols;
    const r = Math.floor(i / spec.cols);
    const j = spec.jitter * spec.pitch;
    const cx = pad + (c + 0.5) * spec.pitch + rng.range(-j, j);
    const cy = pad + (r + 0.5) * spec.pitch + rng.range(-j, j);
    const kind = rng.pick(FRAMES);
    const fr = (spec.frameScale * spec.pitch) / 2 * rng.range(0.88, 1.04);
    const rot = spec.frameTilt ? rng.range(-25, 25) : 0;
    return { number: n, letter: 'A', ...cellText(cx, cy, n), frame: framePath(kind, cx, cy, fr, rot) };
  });

  const indexOf = new Map(cells.map((c, i) => [c.number, i]));
  const targets: Target[] = plan.targets.map((t) => ({
    number: t.number,
    cellIndex: indexOf.get(t.number)!,
    decoys: t.decoys.map((x) => ({ ...x, cellIndex: indexOf.get(x.number)! })),
  }));

  // Letters: random, but a target's decoys never share its letter (or each other's),
  // so typing a decoy's letter always shows up as an error of that decoy's kind.
  for (const c of cells) c.letter = rng.pick(LETTERS);
  for (const t of targets) {
    const used = new Set([cells[t.cellIndex]!.letter]);
    for (const x of t.decoys) {
      const cell = cells[x.cellIndex]!;
      while (used.has(cell.letter)) cell.letter = rng.pick(LETTERS);
      used.add(cell.letter);
    }
  }

  const clutter = Array.from({ length: spec.clutterStrokes }, () => clutterStroke(rng, width, height, spec.pitch));
  const page: Page = { seed, difficulty: d, width, height, numSize: NUM_SIZE, letSize: LET_SIZE, cells, targets, clutter, timeSec: spec.timeSec };
  return checkPage(page).length === 0 ? page : null;
}

const MAX_ATTEMPTS = 200;

export function generatePage(seed: number, d: Difficulty): Page {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const page = tryBuild(seed, d, rng);
    if (page) return page;
  }
  throw new Error(`perceptual-speed: no valid page for seed ${seed} (${d})`);
}

export function signatureOf(page: Page): string {
  return `${page.difficulty}:${page.targets.map((t) => t.number).join(',')}`;
}
