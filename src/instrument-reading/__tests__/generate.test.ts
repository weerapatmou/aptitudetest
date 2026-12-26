import { describe, expect, it } from 'vitest';
import {
  K_OPTIONS,
  MATCH,
  VISIBLE,
  drawable,
  pictureReadable,
  generateSession,
  itemIssue,
  mismatches,
  readPicture,
} from '../generate';
import { headingDelta, keypointDistance } from '../generate/attitude';
import { pitchCatOf } from '../generate/instruments';
import { reasons } from '../generate/explain';
import { LEVELS } from '../difficulty';
import type { Difficulty, Item, Picture } from '../types';
import { scaledTolerance, seedCount } from '@/shared/testing/seeds';

const LEVEL_NAMES: Difficulty[] = ['easy', 'normal', 'hard'];
const SESSIONS = seedCount(40); // per level
const PER_SESSION = 8;
const CHUNK = 10;

const cache = new Map<string, Item[]>();
function itemsFor(d: Difficulty, from: number, to: number): Item[] {
  const key = `${d}:${from}:${to}`;
  if (!cache.has(key)) {
    const out: Item[] = [];
    for (let s = from; s < to; s++) out.push(...generateSession(s * 7919 + 13, PER_SESSION, d).items);
    cache.set(key, out);
  }
  return cache.get(key)!;
}
const allItems = (d: Difficulty) => itemsFor(d, 1, SESSIONS + 1);

const chunks: Array<[number, number]> = [];
for (let s = 1; s <= SESSIONS; s += CHUNK) chunks.push([s, Math.min(SESSIONS + 1, s + CHUNK)]);

describe.each(LEVEL_NAMES)('instrument-reading %s: one answer, verified', (d) => {
  it.each(chunks)('seeds %i–%i: exactly one picture matches every instrument', (from, to) => {
    for (const it of itemsFor(d, from, to)) {
      const showVsi = it.instruments.includes('vsi');
      expect(itemIssue(it)).toBeNull();
      expect(it.options).toHaveLength(K_OPTIONS);
      const matching = it.options.filter((o) => mismatches(o, it.panel, showVsi).length === 0);
      expect(matching).toHaveLength(1);
      expect(mismatches(it.options[it.correctIndex]!, it.panel, showVsi)).toEqual([]);
      // The correct picture reads back to the panel's own numbers.
      const r = readPicture(it.options[it.correctIndex]!);
      expect(Math.abs(r.bank - it.panel.bank)).toBeLessThan(0.01);
      expect(Math.abs(headingDelta(r.heading, it.panel.heading))).toBeLessThan(0.01);
      expect(r.pitchCat).toBe(pitchCatOf(it.panel.pitch, showVsi ? it.panel.vsi : undefined));
      // Every wrong picture has a reason the review can print.
      it.options.forEach((o, i) => {
        if (i === it.correctIndex) return;
        expect(it.diffs[i]!.length).toBeGreaterThan(0);
        expect(reasons(o, it.diffs[i]!, it.panel, showVsi)).toHaveLength(it.diffs[i]!.length);
      });
    }
  });

  it.each(chunks)('seeds %i–%i: every wrong picture differs visibly', (from, to) => {
    for (const it of itemsFor(d, from, to)) {
      const c = it.options[it.correctIndex]!;
      it.options.forEach((o, i) => {
        expect(drawable(o.heading)).toBe(true);
        // Wings never edge-on, never folded onto the fuselage line.
        expect(pictureReadable(o, it.camElev)).toBe(true);
        if (i === it.correctIndex) return;
        const db = Math.abs(o.bank - c.bank);
        const dh = Math.abs(headingDelta(o.heading, c.heading));
        const dp = Math.abs(o.pitchDeg - c.pitchDeg);
        // Differences come only in visible steps, never in-between.
        if (db > 0) expect(db).toBeGreaterThanOrEqual(VISIBLE.bank);
        if (dh > 0) expect(dh).toBeGreaterThanOrEqual(VISIBLE.heading);
        if (o.pitchCat !== c.pitchCat) expect(dp).toBeGreaterThanOrEqual(VISIBLE.pitchDeg);
        expect(db > 0 || dh > 0 || o.pitchCat !== c.pitchCat).toBe(true);
        expect(db === 0 || db > 2 * MATCH.bank).toBe(true);
      });
      for (let i = 0; i < 4; i++)
        for (let j = i + 1; j < 4; j++) {
          const a = it.options[i]!;
          const b = it.options[j]!;
          expect(keypointDistance({ ...a, pitch: a.pitchDeg }, { ...b, pitch: b.pitchDeg }, it.camElev)).toBeGreaterThanOrEqual(
            VISIBLE.keypoint,
          );
        }
    }
  });

  it('level band: instruments, bank, pitch, VSI and heading as specified', () => {
    const spec = LEVELS[d];
    for (const it of allItems(d)) {
      const p = it.panel;
      expect(it.instruments).toEqual(spec.instruments);
      expect(Math.abs(p.bank)).toBeGreaterThanOrEqual(spec.bank[0]);
      expect(Math.abs(p.bank)).toBeLessThanOrEqual(spec.bank[1]);
      if (p.pitch !== 0) {
        expect(Math.abs(p.pitch)).toBeGreaterThanOrEqual(spec.pitch[0]);
        expect(Math.abs(p.pitch)).toBeLessThanOrEqual(spec.pitch[1]);
        expect(Math.sign(p.vsi)).toBe(Math.sign(p.pitch));
      } else {
        expect(spec.levelP).toBeGreaterThan(0);
        expect(p.vsi).toBe(0);
      }
      expect(drawable(p.heading)).toBe(true);
      expect(spec.designs.map(([x]) => x)).toContain(it.design);
    }
  });

  it('answer position is uniform (balanced within each session)', () => {
    const counts = [0, 0, 0, 0];
    const items = allItems(d);
    for (const it of items) counts[it.correctIndex]!++;
    const tol = scaledTolerance(0.05, 320, items.length);
    for (const c of counts) expect(Math.abs(c / items.length - 0.25)).toBeLessThan(tol);
    // Within a session of 8, each slot is used exactly twice.
    const sess = generateSession(4242, 8, d);
    const per = [0, 0, 0, 0];
    sess.items.forEach((it) => per[it.correctIndex]!++);
    expect(per).toEqual([2, 2, 2, 2]);
  });

  it('no shortcut: option-only heuristics stay at chance', () => {
    const items = allItems(d);
    const key = (o: Picture) => [String(o.bank), o.pitchCat, String(o.heading)];
    let majority = 0;
    let preferLevel = 0;
    let levelItems = 0;
    for (const it of items) {
      // Majority vote: score each option by how many others share each feature value.
      const keys = it.options.map(key);
      const score = keys.map((k, i) => keys.reduce((s, q, j) => s + (i === j ? 0 : k.filter((v, x) => v === q[x]).length), 0));
      const best = Math.max(...score);
      const tops = score.map((s, i) => (s === best ? i : -1)).filter((i) => i >= 0);
      if (tops.includes(it.correctIndex)) majority += 1 / tops.length;
      // "The level-nose one": only meaningful where some but not all options are level.
      const lv = it.options.map((o, i) => (o.pitchCat === 'level' ? i : -1)).filter((i) => i >= 0);
      if (lv.length > 0 && lv.length < 4) {
        levelItems++;
        if (lv.includes(it.correctIndex)) preferLevel += 1 / lv.length;
      }
    }
    const tol = scaledTolerance(0.06, 320, items.length);
    expect(majority / items.length).toBeLessThan(0.25 + tol);
    if (levelItems > 40) expect(preferLevel / levelItems).toBeLessThan(0.25 + scaledTolerance(0.1, 100, levelItems));
  });

  it('same seed → same session', () => {
    expect(generateSession(99, 6, d)).toEqual(generateSession(99, 6, d));
  });
});

describe('levels really differ along the skill', () => {
  const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
  it('bank and pitch get smaller, near-misses get more common', () => {
    const stats = LEVEL_NAMES.map((d) => {
      const items = allItems(d);
      const wrong = items.flatMap((it) => it.diffs.filter((x) => x.length > 0));
      return {
        bank: mean(items.map((it) => Math.abs(it.panel.bank))),
        pitch: mean(items.map((it) => Math.abs(it.panel.pitch))),
        oneFeature: wrong.filter((x) => x.length === 1).length / wrong.length,
        instruments: items[0]!.instruments.length,
      };
    });
    const [e, n, h] = stats as [(typeof stats)[0], (typeof stats)[0], (typeof stats)[0]];
    expect(e.bank).toBeGreaterThan(n.bank + 5);
    expect(n.bank).toBeGreaterThan(h.bank + 5);
    expect(e.pitch).toBeGreaterThan(n.pitch + 3);
    expect(n.pitch).toBeGreaterThan(h.pitch + 2);
    expect(e.oneFeature).toBe(0);
    expect(n.oneFeature).toBeGreaterThan(0.2);
    expect(h.oneFeature).toBeGreaterThan(n.oneFeature + 0.15);
    expect(e.instruments).toBe(2);
    expect(n.instruments).toBe(4);
  });
});
