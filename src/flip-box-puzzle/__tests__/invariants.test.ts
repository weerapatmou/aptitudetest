import { describe, it, expect } from 'vitest';
import { generatePuzzle } from '../generate';
import { applyCommand, orientationFor, placementKey, resolvePlacement, simulate } from '../generate/cube';
import { axisCount, DIFFICULTY_SPEC, hiddenPasses, isCleanSequence } from '../generate/difficulty';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { COMMANDS, type Difficulty, type Puzzle } from '../types';
import { IDENTITY, INVERSE } from '../generate/cube';
import { DEMO_START } from '../legendData';
import { seedCount } from '@/shared/testing/seeds';

const LEVELS: Difficulty[] = ['easy', 'normal', 'hard'];
const N = seedCount(600); // per level (SEEDS_SCALE=2.5 → the old 1500)

const cache = new Map<Difficulty, Puzzle[]>();
/**
 * Generated in batches with event-loop yields so a long synchronous run never
 * starves vitest's worker RPC ("Timeout calling onTaskUpdate").
 */
async function items(level: Difficulty): Promise<Puzzle[]> {
  let out = cache.get(level);
  if (!out) {
    out = [];
    for (let i = 0; i < N; i++) {
      if (i % 20 === 0) await new Promise((r) => setTimeout(r, 0));
      out.push(generatePuzzle(level, makeRng((0xf11b ^ (i * 0x9e3779b1)) >>> 0), `${level}-${i}`));
    }
    cache.set(level, out);
  }
  return out;
}

describe.each(LEVELS)('flip-box invariants — %s', (level) => {
  const spec = DIFFICULTY_SPEC[level];

  it('exactly one choice matches where the mark really ends up', async () => {
    for (const p of await items(level)) {
      // Re-derive the answer independently from the start pose + commands.
      const { steps } = simulate(orientationFor(p.initial), p.commands);
      const truth = placementKey(steps[steps.length - 1]!);
      const matches = p.choices.filter((c) => placementKey(c.placement) === truth);
      expect(matches).toHaveLength(1);
      expect(p.choices[p.correctIndex]).toBe(matches[0]);
      expect(p.choices.filter((c) => c.isCorrect)).toHaveLength(1);
      expect(new Set(p.choices.map((c) => placementKey(c.placement))).size).toBe(6);
    }
  });

  it('no most-frequent-face shortcut: every visible face appears exactly twice', async () => {
    for (const p of await items(level)) {
      const hist: Record<string, number> = {};
      for (const c of p.choices) hist[c.placement.face!] = (hist[c.placement.face!] ?? 0) + 1;
      expect(hist).toEqual({ top: 2, right: 2, left: 2 });
    }
  });

  it('the one-step-short landing is offered whenever it is a visible wrong answer', async () => {
    for (const p of await items(level)) {
      const n = p.steps.length;
      const short = n >= 2 ? p.steps[n - 2]! : p.initial;
      const final = p.steps[n - 1]!;
      if (short.face === null || placementKey(short) === placementKey(final)) continue;
      const keys = p.choices.map((c) => placementKey(c.placement));
      expect(keys).toContain(placementKey(short));
    }
  });

  it('sequences are clean, end somewhere new, and sit inside the level band', async () => {
    for (const p of await items(level)) {
      expect(isCleanSequence(p.commands)).toBe(true);
      expect(p.commands.length).toBeGreaterThanOrEqual(spec.steps[0]);
      expect(p.commands.length).toBeLessThanOrEqual(spec.steps[1]);
      const final = p.steps[p.steps.length - 1]!;
      expect(final.face).not.toBeNull();
      expect(placementKey(final)).not.toBe(placementKey(p.initial));
      const axes = axisCount(p.commands);
      expect(axes).toBeGreaterThanOrEqual(spec.minAxes);
      expect(axes).toBeLessThanOrEqual(spec.maxAxes);
      const hidden = hiddenPasses(p.steps);
      expect(hidden).toBeGreaterThanOrEqual(spec.minHidden);
      expect(hidden).toBeLessThanOrEqual(spec.maxHidden);
    }
  });

  it('the correct answer is spread evenly over A–F', async () => {
    const counts = [0, 0, 0, 0, 0, 0];
    for (const p of await items(level)) counts[p.correctIndex]!++;
    for (const n of counts) {
      expect(n / N).toBeGreaterThan(0.12);
      expect(n / N).toBeLessThan(0.215);
    }
  });

  it('hidden steps carry the face name for the replay', async () => {
    for (const p of await items(level)) {
      for (const s of p.steps) {
        if (s.face === null) {
          expect(['bottom', 'back', 'left-side']).toContain(s.hidden);
          expect(s.hiddenUp).toBeDefined();
        }
      }
    }
  });
});

describe('levels really differ', () => {
  it('steps, axes and hidden passes rise with level', async () => {
    const byLevel = new Map<Difficulty, Puzzle[]>();
    for (const l of LEVELS) byLevel.set(l, await items(l));
    const mean = (level: Difficulty, f: (p: Puzzle) => number) =>
      byLevel.get(level)!.reduce((s, p) => s + f(p), 0) / N;
    const steps = LEVELS.map((l) => mean(l, (p) => p.commands.length));
    const hidden = LEVELS.map((l) => mean(l, (p) => hiddenPasses(p.steps)));
    const axes = LEVELS.map((l) => mean(l, (p) => axisCount(p.commands)));
    expect(steps[0]!).toBeLessThan(steps[1]!);
    expect(steps[1]!).toBeLessThan(steps[2]!);
    expect(hidden[0]).toBe(0);
    expect(hidden[1]!).toBeGreaterThanOrEqual(1);
    expect(hidden[2]!).toBeGreaterThanOrEqual(2);
    expect(axes[2]).toBe(3);
    expect(axes[0]!).toBeLessThan(axes[1]!);
  });
});

describe('legend semantics', () => {
  it('every command tips/turns the mark as its name says, in the front/right-side frame', () => {
    // front = lower-left ('left'), right side = lower-right ('right').
    expect(resolvePlacement(applyCommand(IDENTITY, 'turn-forwards')).face).toBe('left');
    expect(resolvePlacement(applyCommand(IDENTITY, 'flip-right')).face).toBe('right');
    expect(resolvePlacement(applyCommand(IDENTITY, 'turn-backwards')).hidden).toBe('back');
    expect(resolvePlacement(applyCommand(IDENTITY, 'flip-left')).hidden).toBe('left-side');
    const onFront = applyCommand(IDENTITY, 'turn-forwards');
    expect(resolvePlacement(applyCommand(onFront, 'turn-left')).hidden).toBe('left-side');
    expect(resolvePlacement(applyCommand(onFront, 'turn-right')).face).toBe('right');
  });

  it('each command is undone by its INVERSE', () => {
    for (const c of COMMANDS) {
      expect(applyCommand(applyCommand(IDENTITY, c), INVERSE[c]).join()).toBe(IDENTITY.join());
    }
  });

  it('every legend demo shows the mark on a visible face before and after', () => {
    for (const c of COMMANDS) {
      const start = DEMO_START[c];
      expect(resolvePlacement(start).face).not.toBeNull();
      expect(resolvePlacement(applyCommand(start, c)).face).not.toBeNull();
      expect(placementKey(resolvePlacement(applyCommand(start, c)))).not.toBe(placementKey(resolvePlacement(start)));
    }
  });
});
