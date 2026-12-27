import { describe, expect, it } from 'vitest';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';
import type { Pro1Level } from '@/pro1';
import { LEVELS } from '../difficulty';
import { isDirectional, sameDesign } from '../geom/designs';
import { checkNet } from '../geom/net';
import {
  K,
  drawingOk,
  generateItem,
  generateSession,
  oddOneOut,
  optionScale,
  posesOf,
  sessionPlan,
  planItem,
} from '../generate/item';
import { drawingReadable, netReadable } from '../generate/gates';
import { compatCounts, consistent, countsFit, kindCounts, matchingRotations } from '../generate/verify';
import { mirrorD, oppositeOf, rotateD } from '../generate/solid';
import { symmetries } from '../geom/group';
import type { SolidItem } from '../types';

const LEVEL_LIST: Pro1Level[] = ['easy', 'normal', 'hard'];

/** A sweep of items over every solid of a level. */
async function sweep(level: Pro1Level, perShape: number, f: (it: SolidItem) => void) {
  let i = 0;
  for (const shape of LEVELS[level].shapes)
    for (let s = 0; s < perShape; s++) {
      await sweepYield(i, 4);
      const it = generateItem(level, shape, 5000 + 97 * s + i, i % K);
      i++;
      f(it);
    }
}

/** Faces (ids) seen in option o that differ from drawing `base` at the same pose. */
function diffFaces(it: SolidItem, oi: number, base = it.truth): number[] {
  const o = it.options[oi]!;
  const ref = rotateD(base, o.pose);
  return o.visible.filter((v) => !sameDesign(o.solid.faces[v]!, ref.faces[v]!));
}

describe.each(LEVEL_LIST)('Solid Nets — %s', (level) => {
  const spec = LEVELS[level];
  const per = level === 'easy' ? seedCount(4) : seedCount(3);

  it('exactly one option is the folded net, proven over the rotation group', async () => {
    await sweep(level, per, (it) => {
      const fits = it.options.map((o) => matchingRotations(o, it.truth).length > 0);
      expect(fits.filter(Boolean)).toHaveLength(1);
      expect(fits[it.correctIndex]).toBe(true);
      // The answer is the truth drawn in its pose under some symmetry.
      expect(it.options[it.correctIndex]!.fault).toBeNull();
      expect(it.options.filter((o) => o.fault === null)).toHaveLength(1);
      expect(symmetries(it.shape).length).toBeGreaterThan(0);
    });
  });

  it('every distractor fails in exactly its recorded way', async () => {
    await sweep(level, per, (it) => {
      const mirror = mirrorD(it.truth);
      it.options.forEach((o, i) => {
        const f = o.fault;
        if (!f) return;
        expect(consistent(o, it.truth)).toBe(false);
        if (f.kind === 'mirror') {
          // The mirror solid, drawn exactly (no other change).
          expect(diffFaces(it, i, mirror)).toEqual([]);
          expect(consistent(o, mirror)).toBe(true);
          return;
        }
        // Not explainable as the mirror solid either.
        expect(consistent(o, mirror)).toBe(false);
        const d = diffFaces(it, i);
        const truthHere = rotateD(it.truth, o.pose);
        switch (f.kind) {
          case 'turn': {
            expect(d).toEqual([f.face]);
            expect(o.solid.faces[f.face]!.kind).toBe(truthHere.faces[f.face]!.kind);
            expect(isDirectional(o.solid.faces[f.face]!.kind)).toBe(true);
            break;
          }
          case 'wrong': {
            expect(d).toEqual([f.face]);
            expect(o.visible).not.toContain(f.from);
            expect(o.solid.faces[f.face]!.kind).toBe(it.truth.faces[f.from]!.kind);
            break;
          }
          case 'opposite': {
            expect(d).toEqual([f.face]);
            expect(o.visible).toContain(f.opposite);
            expect(oppositeOf(it.truth, f.opposite)).toBe(f.from);
            expect(o.solid.faces[f.face]!.kind).toBe(it.truth.faces[f.from]!.kind);
            break;
          }
          case 'swap': {
            const [a, b] = f.faces;
            expect(d.slice().sort()).toEqual([a, b].sort());
            expect(o.solid.faces[a]!.kind).toBe(truthHere.faces[b]!.kind);
            expect(o.solid.faces[b]!.kind).toBe(truthHere.faces[a]!.kind);
            break;
          }
        }
      });
    });
  });

  it('every option passes the same gate: readable pose, design mix, counts, px sizes', async () => {
    await sweep(level, per, (it) => {
      const counts = kindCounts(it.truth);
      const k = optionScale(it.shape);
      const keys = new Set(posesOf(it.shape).map((p) => p.key));
      for (const o of it.options) {
        expect(drawingOk(o, spec, counts)).toBe(true);
        expect(countsFit(o, counts)).toBe(true);
        expect(drawingReadable(o, k)).toBeNull();
        expect(keys.has(o.visible.slice().sort((a, b) => a - b).join(','))).toBe(true);
      }
      // Each option in its own pose.
      const poses = it.options.map((o) => o.pose.flat().map((x) => x.toFixed(4)).join(','));
      expect(new Set(poses).size).toBe(K);
    });
  });

  it('the net has no overlaps, is fat enough on a phone, and holds the level’s designs', async () => {
    await sweep(level, per, (it) => {
      expect(checkNet(it.net).ok).toBe(true);
      expect(netReadable(it.net)).toBe(true);
      expect(it.net.faces).toHaveLength(it.truth.faces.length);
      const ks = it.truth.faces.map((f) => f.kind);
      const dir = ks.filter(isDirectional).length;
      expect(dir).toBeGreaterThanOrEqual(spec.directional[0]);
      expect(dir).toBeLessThanOrEqual(spec.directional[1]);
      if (level === 'easy') expect(ks.every((x) => x === 'blank' || x === 'full' || x === 'light')).toBe(true);
      // Directional kinds are each used once.
      const used = ks.filter(isDirectional);
      expect(new Set(used).size).toBe(used.length);
      expect(spec.shapes).toContain(it.shape);
    });
  });

  it('no option is the odd one out on a simple count, and comparing options says nothing', async () => {
    await sweep(level, per, (it) => {
      expect(oddOneOut(it.options)).toBeNull();
      const c = compatCounts(it.options, kindCounts(it.truth), it.shape);
      if (spec.compat === 'equal') expect(new Set(c).size).toBe(1);
      else expect(c.filter((x) => x === Math.max(...c)).length).toBeGreaterThanOrEqual(2);
    });
  });

  it('faults per level: Hard is orientation only (turned designs + the mirror solid)', async () => {
    const seen = new Set<string>();
    await sweep(level, per, (it) => {
      for (const o of it.options) if (o.fault) seen.add(o.fault.kind);
    });
    if (level === 'hard') expect([...seen].sort()).toEqual(['mirror', 'turn']);
    if (level === 'normal') for (const k of ['turn', 'wrong', 'swap', 'mirror', 'opposite']) expect(seen).toContain(k);
    if (level === 'easy') {
      expect(seen.has('turn')).toBe(false);
      expect(seen.has('mirror')).toBe(false);
    }
  });
});

describe('Solid Nets — sessions', () => {
  it('the same seed gives the same items; lazily built items equal the session', () => {
    const a = generateSession('normal', 77, 4);
    const b = generateSession('normal', 77, 4);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    const plan = sessionPlan('normal', 77, 4);
    expect(JSON.stringify(planItem(plan, 2))).toBe(JSON.stringify(a[2]));
  });

  it('answer positions are uniform and solids rotate through the level', async () => {
    const n = seedCount(3);
    const slots = [0, 0, 0, 0, 0];
    for (let s = 0; s < n; s++) {
      await sweepYield(s, 1);
      const plan = sessionPlan('normal', 900 + s, 25);
      for (const x of plan.slots) slots[x]!++;
      // Every solid of the level appears, never twice in a row.
      expect(new Set(plan.shapes).size).toBe(LEVELS.normal.shapes.length);
      for (let i = 1; i < plan.shapes.length; i++) expect(plan.shapes[i]).not.toBe(plan.shapes[i - 1]);
    }
    const total = slots.reduce((a, b) => a + b, 0);
    for (const c of slots) expect(Math.abs(c / total - 0.2)).toBeLessThanOrEqual(0.05);
  });

  it('shortcut strategies score at chance: most-compatible, most-typical design set, most faces / designs seen', async () => {
    const strategies = { compat: 0, typical: 0, seen: 0, mostDirectional: 0, fewestDirectional: 0 };
    let n = 0;
    for (const level of LEVEL_LIST) {
      const per = seedCount(2);
      await sweep(level, per, (it) => {
        n++;
        const counts = kindCounts(it.truth);
        const pickMax = (score: number[]) => {
          const m = Math.max(...score);
          const top = score.map((x, i) => (x === m ? i : -1)).filter((i) => i >= 0);
          // Expected accuracy of choosing at random among the top.
          return top.includes(it.correctIndex) ? 1 / top.length : 0;
        };
        strategies.compat += pickMax(compatCounts(it.options, counts, it.shape));
        const sets = it.options.map((o) => o.visible.map((v) => o.solid.faces[v]!.kind).sort().join(','));
        strategies.typical += pickMax(sets.map((s) => sets.filter((t) => t === s).length));
        strategies.seen += pickMax(it.options.map((o) => o.visible.length));
        const dir = it.options.map((o) => o.visible.filter((v) => isDirectional(o.solid.faces[v]!.kind)).length);
        strategies.mostDirectional += pickMax(dir);
        strategies.fewestDirectional += pickMax(dir.map((x) => -x));
      });
    }
    const tol = scaledTolerance(0.12, 60, n);
    for (const [k, v] of Object.entries(strategies)) expect(v / n, k).toBeLessThanOrEqual(0.2 + tol);
  });

  it('rng is seeded: no Math.random in generation', () => {
    const orig = Math.random;
    Math.random = () => {
      throw new Error('Math.random used');
    };
    try {
      generateItem('normal', 'house', 4242, 3);
      generateItem('hard', 'lshape', 4243, 1);
    } finally {
      Math.random = orig;
    }
    expect(makeRng(1).next()).toBe(makeRng(1).next());
  });
});
