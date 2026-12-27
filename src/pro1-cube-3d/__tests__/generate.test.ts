import { describe, expect, it } from 'vitest';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';
import type { Pro1Level } from '@/pro1';
import { LEVELS } from '../difficulty';
import { generateItem, generateSession, signatureOf, type CubeItem } from '../generate';
import { CAM1 } from '../render';
import { diagnose, dist, faultKey, rotClass, sameDisplay, displayOf, axesUsed } from '../geom';

const LEVEL_LIST: Pro1Level[] = ['easy', 'normal', 'hard'];
const N = seedCount(60);

function sweep(level: Pro1Level, n = N): CubeItem[] {
  return Array.from({ length: n }, (_, s) => generateItem(7000 + s * 31, level, s % 4));
}

/** Glyphs of the faces only view 2 shows (−x, −y, −z). */
const view2Glyphs = (it: CubeItem) => new Set([1, 3, 5].map((f) => it.cube[f]!.glyph));

describe.each(LEVEL_LIST)('3D Cube items — %s', (level) => {
  const spec = LEVELS[level];

  it('exactly one option is the reference turned (brute force over 24 rotations); each distractor has one recorded fault', async () => {
    for (let s = 0; s < N; s++) {
      await sweepYield(s);
      const it = generateItem(11 + s * 977, level, s % 4);
      expect(it.cube.map((l) => l.glyph).sort()).toHaveLength(new Set(it.cube.map((l) => l.glyph)).size);
      let consistent = 0;
      it.options.forEach((o) => {
        const dg = diagnose(it.cube, o.display);
        if (o.correct) {
          expect(dg.consistent).toEqual([it.answerRot]);
          consistent++;
        } else {
          expect(dg.consistent).toEqual([]);
          expect(dg.explanations.map(faultKey)).toEqual([faultKey(o.fault!)]);
        }
      });
      expect(consistent).toBe(1);
      expect(it.options[it.correctIndex]!.correct).toBe(true);
      // Options are pairwise different pictures.
      for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) expect(sameDisplay(it.options[a]!.display, it.options[b]!.display)).toBe(false);
    }
  });

  it('orientations follow the level spec and every option is turned as far as the answer', async () => {
    for (let s = 0; s < N; s++) {
      await sweepYield(s);
      const it = generateItem(900 + s * 13, level, s % 4);
      expect(spec.classes).toContain(rotClass(it.answerRot));
      const d = dist(it.answerRot);
      expect(d).toBeGreaterThanOrEqual(spec.distance[0]);
      expect(d).toBeLessThanOrEqual(spec.distance[1]);
      expect(axesUsed(it.answerRot)).toBe(level === 'easy' ? 1 : 2);
      // Never view 1's own picture.
      for (const o of it.options) expect(sameDisplay(o.display, displayOf(it.cube, 0))).toBe(false);
      for (const o of it.options) {
        if (o.fault?.kind === 'opposite') continue;
        expect(rotClass(o.baseRot)).toBe(rotClass(it.answerRot));
      }
      if (spec.needView2Face) {
        const v2 = view2Glyphs(it);
        for (const o of it.options) expect(o.display.some((c) => v2.has(c.glyph))).toBe(true);
      }
    }
  });

  it('distractor kinds and glyph-turn sizes follow the spec', () => {
    for (const it of sweep(level)) {
      const kinds = it.options.filter((o) => !o.correct).map((o) => o.fault!.kind).sort();
      expect(kinds).toEqual([...spec.distractors].sort());
      for (const o of it.options)
        if (o.fault?.kind === 'turn') expect(spec.turnQuarters).toContain(o.fault.quarter);
      const turnSlots = it.options.filter((o) => o.fault?.kind === 'turn').map((o) => (o.fault as { slot: number }).slot);
      expect(new Set(turnSlots).size).toBe(turnSlots.length);
    }
  });

  it('which faces are shown never singles out the answer', () => {
    let uniqueMax = 0;
    let uniqueMin = 0;
    const items = sweep(level);
    for (const it of items) {
      const sets = it.options.map((o) => o.display.map((c) => c.glyph).sort().join());
      expect(new Set(sets).size).toBe(4);
      const freq = new Map<number, number>();
      for (const o of it.options) for (const c of o.display) freq.set(c.glyph, (freq.get(c.glyph) ?? 0) + 1);
      if (level !== 'easy') for (const v of freq.values()) expect(v).toBe(2); // tetrahedron: every glyph on two options
      const score = it.options.map((o) => o.display.reduce((s, c) => s + freq.get(c.glyph)!, 0));
      const a = score[it.correctIndex]!;
      if (score.filter((x) => x >= a).length === 1) uniqueMax++;
      if (score.filter((x) => x <= a).length === 1) uniqueMin++;
    }
    const tol = scaledTolerance(0.1, 60, items.length);
    expect(uniqueMax / items.length).toBeLessThanOrEqual(0.25 + tol);
    expect(uniqueMin / items.length).toBeLessThanOrEqual(0.25 + tol);
  });

  it('counting upright glyphs never singles out the answer', () => {
    let hits = 0;
    const items = sweep(level);
    for (const it of items) {
      // Glyphs whose up points up on screen (within 45°).
      const upright = it.options.map(
        (o) =>
          o.display.filter((c) => {
            const sy = c.up[0] * CAM1.U[0] + c.up[1] * CAM1.U[1] + c.up[2] * CAM1.U[2];
            const sx = c.up[0] * CAM1.R[0] + c.up[1] * CAM1.R[1] + c.up[2] * CAM1.R[2];
            return sy > Math.abs(sx);
          }).length,
      );
      const a = upright[it.correctIndex]!;
      if (upright.filter((x) => x === a).length === 1 && (a === Math.max(...upright) || a === Math.min(...upright))) hits++;
    }
    expect(hits / items.length).toBeLessThanOrEqual(0.5 + scaledTolerance(0.12, 60, items.length));
  });

  it('is deterministic per seed and never repeats an item within a session', () => {
    expect(signatureOf(generateItem(42, level, 1))).toBe(signatureOf(generateItem(42, level, 1)));
    const sess = generateSession(99, 14, level);
    expect(new Set(sess.map(signatureOf)).size).toBe(14);
  });
});

describe('3D Cube sessions', () => {
  it('answer positions are balanced in a session and uniform overall', () => {
    const counts = [0, 0, 0, 0];
    const sessions = seedCount(30);
    for (let s = 0; s < sessions; s++) {
      const sess = generateSession(5000 + s, 14, 'normal');
      const c = [0, 0, 0, 0];
      for (const it of sess) c[it.correctIndex]!++;
      expect(Math.max(...c) - Math.min(...c)).toBeLessThanOrEqual(1);
      c.forEach((v, i) => (counts[i]! += v));
    }
    const total = sessions * 14;
    for (const v of counts) expect(Math.abs(v / total - 0.25)).toBeLessThanOrEqual(scaledTolerance(0.05, 420, total));
  });

  it('levels really differ: turn distance, view-2 faces and traps', () => {
    const mean = (lv: Pro1Level) => {
      const its = sweep(lv, 40);
      return its.reduce((s, it) => s + dist(it.answerRot), 0) / its.length;
    };
    const e = mean('easy');
    const n = mean('normal');
    const h = mean('hard');
    expect(e).toBe(1);
    expect(n).toBeGreaterThan(2);
    expect(n).toBeLessThan(3);
    expect(h).toBe(3);
    // Hard: only 90° glyph turns and the mirror cube — no easy rule-outs.
    for (const it of sweep('hard', 30))
      for (const o of it.options) expect(['turn', 'mirror', undefined]).toContain(o.fault?.kind);
  });
});
