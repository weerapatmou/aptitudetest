import { describe, expect, it } from 'vitest';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';
import type { Pro1Level } from '@/pro1';
import { attributePredictions, generateItem, generateSession, optionDiffs, signatureOf, validOptions } from '../generate';
import { GATE, LEVELS } from '../difficulty';
import { centrality } from '../generate/design';
import { framePrims, type Prim, type Pt } from '../generate/geometry';
import type { AttrKey, Frame, SeriesItem } from '../types';

const LEVEL_LIST: Pro1Level[] = ['easy', 'normal', 'hard'];

function toPoly(p: Prim): Pt[] {
  if (p.t === 'poly') return p.pts;
  return Array.from({ length: 32 }, (_, k) => [p.cx + p.r * Math.cos((k * Math.PI) / 16), p.cy + p.r * Math.sin((k * Math.PI) / 16)] as Pt);
}
function segDist(p: Pt, a: Pt, b: Pt): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
function inside(p: Pt, poly: Pt[]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]!;
    const [xj, yj] = poly[j]!;
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
/** Smallest distance between two polygon outlines (negative if they overlap). */
function polyGap(a: Pt[], b: Pt[]): number {
  if (a.some((p) => inside(p, b)) || b.some((p) => inside(p, a))) return -1;
  let d = Infinity;
  for (const p of a) for (let i = 0; i < b.length; i++) d = Math.min(d, segDist(p, b[i]!, b[(i + 1) % b.length]!));
  for (const p of b) for (let i = 0; i < a.length; i++) d = Math.min(d, segDist(p, a[i]!, a[(i + 1) % a.length]!));
  return d;
}
const N = seedCount(40);
const CHUNK = 10;

const cache = new Map<string, SeriesItem>();
function item(seed: number, level: Pro1Level): SeriesItem {
  const k = `${level}:${seed}`;
  let it = cache.get(k);
  if (!it) {
    it = generateItem(seed * 7919 + 13, level);
    cache.set(k, it);
  }
  return it;
}

const key = (it: SeriesItem, f: Frame) => it.attrs.map((a) => f[a]).join('.');

function chunks(n: number) {
  const out: Array<[number, number]> = [];
  for (let s = 0; s < n; s += CHUNK) out.push([s, Math.min(n, s + CHUNK)]);
  return out;
}

describe.each(LEVEL_LIST)('Series Picture generator — %s', (level) => {
  it.each(chunks(N))('seeds %i–%i: exactly one answer per slot under the whole rule library', async (a, b) => {
    for (let s = a; s < b; s++) {
      await sweepYield(s, 5);
      const it = item(s, level);
      const pred = attributePredictions(it);
      for (const k of it.attrs) {
        expect(pred[k], `${k} predictions`).toEqual([[it.frames[5]![k], it.frames[6]![k]]]);
      }
      const [ok6, ok7] = validOptions(it);
      expect(ok6).toEqual([it.answer[0]]);
      expect(ok7).toEqual([it.answer[1]]);
      expect(it.options[it.answer[0]]).toEqual(it.frames[5]);
      expect(it.options[it.answer[1]]).toEqual(it.frames[6]);
    }
  });

  it.each(chunks(N))('seeds %i–%i: six distinct options, visibly different at phone size', async (a, b) => {
    for (let s = a; s < b; s++) {
      await sweepYield(s, 5);
      const it = item(s, level);
      expect(new Set(it.options.map((o) => key(it, o))).size).toBe(6);
      const d = optionDiffs(it);
      expect(d.minPx).toBeGreaterThanOrEqual(GATE.minOptionDiffPx);
      expect(d.minRel).toBeGreaterThanOrEqual(GATE.minOptionDiffRel);
    }
  });

  it.each(chunks(N))('seeds %i–%i: no frequency shortcut — every bisected value is used equally often', async (a, b) => {
    for (let s = a; s < b; s++) {
      await sweepYield(s, 5);
      const it = item(s, level);
      for (const k of it.coords) {
        const counts = new Map<number, number>();
        for (const o of it.options) counts.set(o[k]!, (counts.get(o[k]!) ?? 0) + 1);
        const vals = [...counts.values()];
        // Equal counts: the answers' values are never the most common or the odd one out.
        expect(new Set(vals).size, `${k} counts ${vals}`).toBe(1);
        expect(vals[0]).toBeGreaterThanOrEqual(2);
      }
      // Non-bisected attributes are the same in every option.
      for (const k of it.attrs.filter((x) => !it.coords.includes(x))) {
        expect(new Set(it.options.map((o) => o[k])).size).toBe(1);
      }
      // Answers are never uniquely the most / least "central" options.
      const vec = it.options.map((o) => it.coords.map((k) => o[k]!));
      const c = centrality(vec);
      const rest = c.filter((_, i) => i !== it.answer[0] && i !== it.answer[1]);
      const ans = [c[it.answer[0]]!, c[it.answer[1]]!];
      expect(Math.max(...rest)).toBeGreaterThanOrEqual(Math.max(...ans));
      expect(Math.min(...rest)).toBeLessThanOrEqual(Math.min(...ans));
    }
  });

  it.each(chunks(N))('seeds %i–%i: rules really change, the trap is there, every distractor explains itself', async (a, b) => {
    for (let s = a; s < b; s++) {
      await sweepYield(s, 5);
      const it = item(s, level);
      for (const k of it.ruled) expect(new Set(it.frames.slice(0, 5).map((f) => f[k])).size).toBeGreaterThan(1);
      if (!it.interleaved) expect(it.ruled).toHaveLength(LEVELS[level].rules);
      const distractors = it.notes.filter((n) => n.answerFor === null);
      expect(distractors).toHaveLength(4);
      for (const n of distractors) {
        expect(n.text.length).toBeGreaterThan(10);
        if (n.trap === 'mix') {
          expect(n.broken.length).toBeGreaterThanOrEqual(1);
          expect(n.broken.length).toBeLessThanOrEqual(2);
        }
      }
      // Near-misses break exactly one rule. Balanced bisection forces one two-rule
      // distractor with a rule plus a constant (Easy) or three 3-level rules, and up
      // to two on interleaved items whose third coordinate has 2 levels.
      const twoRule = distractors.filter((n) => n.trap === 'mix' && n.broken.length === 2).length;
      expect(twoRule).toBeLessThanOrEqual(level === 'normal' ? 0 : level === 'easy' ? 1 : it.interleaved ? 2 : 1);
      expect(it.notes.filter((n) => n.answerFor === 6)).toHaveLength(1);
      expect(it.notes.filter((n) => n.answerFor === 7)).toHaveLength(1);
    }
  });

  it.each(chunks(N))('seeds %i–%i: every frame fits its box, elements keep apart, features are big enough', async (a, b) => {
    const unitPx = GATE.minFramePx / 100;
    for (let s = a; s < b; s++) {
      await sweepYield(s, 5);
      const it = item(s, level);
      for (const f of [...it.frames, ...it.options]) {
        const prims = framePrims(it.scene, f);
        const polys = prims.map(toPoly);
        for (let i = 0; i < prims.length; i++) {
          const pts = polys[i]!;
          const h = prims[i]!.sw / 2;
          const xs = pts.map((p) => p[0]);
          const ys = pts.map((p) => p[1]);
          expect(Math.min(...xs) - h).toBeGreaterThanOrEqual(0.5);
          expect(Math.min(...ys) - h).toBeGreaterThanOrEqual(0.5);
          expect(Math.max(...xs) + h).toBeLessThanOrEqual(99.5);
          expect(Math.max(...ys) + h).toBeLessThanOrEqual(99.5);
          expect(Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * unitPx).toBeGreaterThanOrEqual(GATE.minFeaturePx);
        }
        // Separate elements (figure, mark, token, pips) never touch.
        for (let i = 0; i < prims.length; i++)
          for (let j = i + 1; j < prims.length; j++) {
            const gap = polyGap(polys[i]!, polys[j]!) - prims[i]!.sw / 2 - prims[j]!.sw / 2;
            expect(gap * unitPx, `${prims[i]!.role}/${prims[j]!.role}`).toBeGreaterThanOrEqual(GATE.minGapPx);
          }
      }
    }
  });

  it('a seed always replays the same item and session', () => {
    expect(signatureOf(generateItem(4242, level))).toBe(signatureOf(generateItem(4242, level)));
    const a = generateSession(99, 20, level).map(signatureOf);
    expect(generateSession(99, 20, level).map(signatureOf)).toEqual(a);
    expect(new Set(a).size).toBe(20);
  });
});

describe('Series Picture — answer letters and shortcut solvers', () => {
  const M = seedCount(150);
  const items: SeriesItem[] = [];
  it('builds the sweep', async () => {
    for (const level of LEVEL_LIST)
      for (let s = 0; s < M; s++) {
        await sweepYield(s, 10);
        items.push(item(1000 + s, level));
      }
  });

  it('answer letters are uniform over A–F for slot 6 and for slot 7', () => {
    const n = items.length;
    const tol = scaledTolerance(0.06, 450, n);
    for (const slot of [0, 1] as const) {
      const counts = Array(6).fill(0) as number[];
      for (const it of items) counts[it.answer[slot]]!++;
      for (const c of counts) expect(Math.abs(c / n - 1 / 6), `slot ${slot + 6}: ${counts}`).toBeLessThan(tol);
    }
  });

  it('majority-vote, odd-one-out and centrality guessing stay at chance', () => {
    const n = items.length;
    let mode = 0;
    let odd = 0;
    let central = 0;
    for (const it of items) {
      const score = it.options.map((o) =>
        it.coords.reduce((s, k) => s + it.options.filter((x) => x[k] === o[k]).length, 0),
      );
      const top2 = [...score.keys()].sort((x, y) => score[y]! - score[x]! || x - y).slice(0, 2);
      const low2 = [...score.keys()].sort((x, y) => score[x]! - score[y]! || x - y).slice(0, 2);
      const set = (p: number[]) => p.includes(it.answer[0]) && p.includes(it.answer[1]);
      if (set(top2)) mode++;
      if (set(low2)) odd++;
      const vec = it.options.map((o) => it.coords.map((k) => o[k]!));
      const c = centrality(vec);
      const topC = [...c.keys()].sort((x, y) => c[y]! - c[x]! || x - y).slice(0, 2);
      if (set(topC)) central++;
    }
    // Chance of naming the answer pair (as a set) is 1/15.
    const limit = 1 / 15 + scaledTolerance(0.05, 450, n);
    expect(mode / n).toBeLessThan(limit);
    expect(odd / n).toBeLessThan(limit);
    expect(central / n).toBeLessThan(limit);
  });

  it('"pick the frame-8 trap last" is not a shortcut: the trap is a real option in most items', () => {
    const withNext = items.filter((it) => it.notes.some((x) => x.trap === 'next')).length;
    expect(withNext / items.length).toBeGreaterThan(0.6);
  });
});

describe('Series Picture — the levels really differ', () => {
  const M = seedCount(60);
  const stats = (level: Pro1Level) => {
    const its = Array.from({ length: M }, (_, s) => item(2000 + s, level));
    const ruled = its.reduce((s, it) => s + it.ruled.filter((k) => k !== 'kind').length, 0) / M;
    const inter = its.filter((it) => it.interleaved).length / M;
    const steps = new Set<number>();
    for (const it of its)
      for (const r of it.rules) {
        if (r.key !== 'rot') continue;
        if (r.kind === 'step') steps.add(Math.abs(r.step));
        if (r.kind === 'inter') [r.odd, r.even].forEach((x) => x && steps.add(Math.abs(x)));
      }
    const templates = new Set(its.map((it) => it.scene.template));
    return { ruled, inter, steps, templates };
  };
  it('Easy 1 rule at 90°; Normal 2 rules; Hard 3 rules or interleaved, with 45°/135° turns', () => {
    const e = stats('easy');
    const n = stats('normal');
    const h = stats('hard');
    expect(e.ruled).toBe(1);
    expect(n.ruled).toBe(2);
    expect(h.ruled).toBeGreaterThan(1.9);
    expect(e.inter).toBe(0);
    expect(n.inter).toBe(0);
    expect(h.inter).toBeGreaterThan(0.15);
    expect([...e.steps]).toEqual([2]);
    expect(h.steps.has(3) || h.steps.has(1)).toBe(true);
    for (const s of [e, n, h]) expect(s.templates.size).toBeGreaterThanOrEqual(3);
  });

  it('frames of an interleaved item alternate two figures', () => {
    const it = Array.from({ length: 80 }, (_, s) => item(3000 + s, 'hard')).find((x) => x.interleaved)!;
    expect(it).toBeTruthy();
    expect(it.scene.kinds).toHaveLength(2);
    expect(it.frames.map((f) => f.kind)).toEqual([0, 1, 0, 1, 0, 1, 0]);
  });
});

describe('Series Picture — sessions', () => {
  it('a 20-item exam set spreads over every template', () => {
    const s = generateSession(7, 20, 'normal');
    expect(new Set(s.map((x) => x.scene.template)).size).toBe(4);
    const k: AttrKey[] = s.flatMap((x) => x.ruled);
    expect(new Set(k).size).toBeGreaterThanOrEqual(4);
  });
});
