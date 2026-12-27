import { describe, it, expect } from 'vitest';
import { generatePuzzle, tiltOf } from '../generate';
import { GATE, LEVELS } from '../difficulty';
import { LEVEL_IDS, type Level, type Option, type Puzzle } from '../model';
import {
  cellCentres,
  centroid,
  drawRadius,
  features,
  isRotationOf,
  mirrorShape,
  placePt,
  bestFit,
  fitCostAt,
  rotPt,
  rotationDiff,
  rotationKey,
  wrapDeg,
  type Pt,
  type Shape,
} from '../generate/poly';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';

const N = seedCount(16);
const CHUNK = 8;
const items = new Map<string, Puzzle>();
const item = (level: Level, s: number) => {
  const k = `${level}:${s}`;
  if (!items.has(k)) items.set(k, generatePuzzle(level, 900 + s * 104729));
  return items.get(k)!;
};

function sweep(name: string, check: (p: Puzzle, level: Level) => void) {
  describe.each(LEVEL_IDS)(`${name} — %s`, (level) => {
    for (let start = 0; start < N; start += CHUNK)
      it(`seeds ${start}–${Math.min(N, start + CHUNK) - 1}`, () => {
        for (let s = start; s < Math.min(N, start + CHUNK); s++) check(item(level, s), level);
      });
  });
}

/** The figure an option shows, as a lattice shape (mirror applied). */
const eff = (o: Option): Shape => (o.display.mirrored ? mirrorShape(o.base) : o.base);
/** Cell centres where the option is drawn (centred on its own centroid). */
const drawn = (s: Shape, rotation: number, mirrored: boolean): Pt[] =>
  cellCentres(s.cells).map((p) => placePt(p, centroid(s.cells), rotation, mirrored));
const close = (a: Pt[], b: Pt[], eps = 1e-9) => a.every((p, i) => Math.hypot(p.x - b[i]!.x, p.y - b[i]!.y) < eps);

sweep('exactly one answer, proven on the lattice', (p) => {
  const R = p.reference;
  const hits = p.options.map((o) => isRotationOf(R, eff(o)));
  expect(hits.filter(Boolean)).toHaveLength(1);
  expect(hits.indexOf(true)).toBe(p.correctIndex);
  p.options.forEach((o, i) => expect(o.isCorrect).toBe(i === p.correctIndex));
  expect(p.options[p.correctIndex]!.kind).toBe('correct');
  // No two options are the same figure turned (no "matching pair" elimination).
  expect(new Set(p.options.map((o) => rotationKey(eff(o)))).size).toBe(4);
});

sweep('distractors are visibly wrong', (p, level) => {
  const R = p.reference;
  for (const o of p.options) {
    if (o.isCorrect) continue;
    const d = rotationDiff(R, eff(o));
    // At best alignment at least one whole cell or landmark differs (≥ 18 px on a phone).
    expect(d).toBeGreaterThanOrEqual(1);
    if (o.display.mirrored) expect(d).toBeGreaterThanOrEqual(LEVELS[level].mirrorMargin);
  }
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++) expect(rotationDiff(eff(p.options[i]!), eff(p.options[j]!))).toBeGreaterThanOrEqual(1);
});

sweep('no simple-feature shortcut', (p) => {
  const f0 = features(p.reference);
  for (const o of p.options) expect(features(eff(o))).toEqual(f0);
});

sweep('drawing: the answer is the reference turned in the plane', (p) => {
  const ans = p.options[p.correctIndex]!;
  expect(ans.display.mirrored).toBe(false);
  expect(ans.display.rotation).toBeCloseTo(ans.turn, 9);
  const turnedRef = drawn(p.reference, 0, false).map((q) => rotPt(q, ans.turn));
  expect(close(drawn(ans.base, ans.display.rotation, false), turnedRef)).toBe(true);
});

sweep('apparent turns: in band, apart, never square-on', (p, level) => {
  const spec = LEVELS[level];
  for (const o of p.options) {
    // How far the drawn option looks turned (the reference's best visual match) is its `turn`.
    // `turn` is where the reference best fits the option as drawn (ties allowed).
    const fit = bestFit(p.reference, o.base, o.display.rotation, o.display.mirrored);
    const atTurn = fitCostAt(p.reference, o.base, o.display.rotation, o.display.mirrored, o.turn);
    expect(atTurn).toBeLessThanOrEqual(fit.cost + 0.01); // ≈ 0.2 px of outline: the same reading
    // A flat valley can move the optimum a few degrees, never to another reading.
    expect(Math.abs(wrapDeg(fit.turn - o.turn))).toBeLessThanOrEqual(10);
    if (o.isCorrect) expect(atTurn).toBeLessThan(1e-9);
    else {
      if (o.display.mirrored || o.change?.type === 'cell') expect(fit.cost).toBeGreaterThan(0.02);
      // One clear reading: no other fit ≥ 30° away comes close (half the generator's margin, for the search grid).
      const margin = Math.max(GATE.fitClarityAbs, GATE.fitClarityRel * fit.cost);
      expect(fit.runnerUp).toBeGreaterThanOrEqual(fit.cost + margin / 2);
    }
    expect(Math.abs(o.turn)).toBeGreaterThanOrEqual(spec.angle[0]);
    expect(Math.abs(o.turn)).toBeLessThanOrEqual(spec.angle[1]);
    expect(tiltOf(o.turn)).toBeGreaterThanOrEqual(GATE.minTiltDeg);
    expect(tiltOf(o.display.rotation)).toBeGreaterThanOrEqual(GATE.minTiltDeg);
  }
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++)
      expect(Math.abs(wrapDeg(p.options[i]!.turn - p.options[j]!.turn))).toBeGreaterThanOrEqual(spec.minSeparation);
});

sweep('mirror axis flips the option onto its base turned by its apparent turn', (p) => {
  for (const o of p.options) {
    if (!o.display.mirrored) {
      expect(o.axis).toBeNull();
      continue;
    }
    expect(o.axis).not.toBeNull();
    const a = (o.axis! * Math.PI) / 180;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const reflect = (q: Pt): Pt => {
      const t = q.x * ux + q.y * uy;
      return { x: 2 * t * ux - q.x, y: 2 * t * uy - q.y };
    };
    const flipped = drawn(o.base, o.display.rotation, true).map(reflect);
    const target = drawn(o.base, 0, false).map((q) => rotPt(q, o.turn));
    expect(close(flipped, target, 1e-9)).toBe(true);
    // For a plain mirror that target is the reference itself, turned.
    if (o.kind === 'mirror') expect(JSON.stringify(o.base)).toBe(JSON.stringify(p.reference));
  }
});

sweep('one scale per item, large enough on a phone', (p) => {
  for (const s of [p.reference, ...p.options.map((o) => o.base)]) expect(drawRadius(s.cells) + GATE.pad).toBeLessThanOrEqual(p.extent + 1e-12);
  expect(GATE.minCardPx / (2 * p.extent)).toBeGreaterThanOrEqual(GATE.minCellPx);
});

sweep('variants carry their change; the answer and mirrors carry none', (p) => {
  for (const o of p.options) {
    if (o.kind === 'correct' || o.kind === 'mirror') expect(o.change).toBeNull();
    else expect(o.change).not.toBeNull();
    expect(o.explanation.length).toBeGreaterThan(10);
  }
});

sweep('no consensus shortcut: the answer’s figure is not the one the options agree on', (p) => {
  // Ignoring handedness, how many other options show the same figure as each option.
  const loose = (s: Shape) => [rotationKey(s), rotationKey(mirrorShape(s))].sort().join('/');
  const keys = p.options.map((o) => loose(eff(o)));
  const mult = keys.map((k, i) => keys.filter((x, j) => j !== i && x === k).length);
  const ans = mult[p.correctIndex]!;
  expect(mult.some((m, i) => i !== p.correctIndex && m >= ans)).toBe(true);
});

describe('no position or "least turned" shortcut', () => {
  it('the answer slot is uniform over A–D', async () => {
    const n = seedCount(120);
    const counts = [0, 0, 0, 0];
    for (let s = 0; s < n; s++) {
      await sweepYield(s, 5);
      counts[generatePuzzle(LEVEL_IDS[s % 4]!, 31337 + s * 7).correctIndex]!++;
    }
    const tol = scaledTolerance(0.12, 80, n);
    for (const c of counts) expect(Math.abs(c / n - 0.25), counts.join('/')).toBeLessThanOrEqual(tol);
  });

  it('the answer is not the least- or most-turned option more than chance', async () => {
    const n = seedCount(80);
    let least = 0;
    let most = 0;
    for (let s = 0; s < n; s++) {
      await sweepYield(s, 5);
      const p = generatePuzzle(LEVEL_IDS[s % 4]!, 777 + s * 13);
      const a = p.options.map((o) => Math.abs(o.turn));
      const c = a[p.correctIndex]!;
      if (a.every((x) => x >= c)) least++;
      if (a.every((x) => x <= c)) most++;
    }
    const tol = scaledTolerance(0.13, 80, n);
    expect(Math.abs(least / n - 0.25)).toBeLessThanOrEqual(tol);
    expect(Math.abs(most / n - 0.25)).toBeLessThanOrEqual(tol);
  });
});
