import { describe, expect, it } from 'vitest';
import { seedCount, sweepYield } from '@/shared/testing/seeds';
import type { Pro1Level } from '@/pro1';
import { LEVELS } from '../difficulty';
import { sameDesign } from '../geom/designs';
import { polyCentroid } from '../geom/poly';
import { near } from '../geom/shapes';
import { generateItem, K } from '../generate/item';
import { makeFoldFrames } from '../render/FoldReplay';
import { answerTip, netMarks, optionLine, optionMarks } from '../review';

const LEVEL_LIST: Pro1Level[] = ['easy', 'normal', 'hard'];

describe('Solid Nets — review', () => {
  it('a sentence per option, marks on faces the drawing shows, net marks on real faces', async () => {
    let i = 0;
    for (const level of LEVEL_LIST)
      for (const shape of LEVELS[level].shapes)
        for (let s = 0; s < seedCount(1); s++) {
          await sweepYield(i, 3);
          const it = generateItem(level, shape, 7100 + i * 7, i % K);
          i++;
          const lines = it.options.map((_, j) => optionLine(it, j));
          expect(lines[it.correctIndex]).toMatch(/^ถูก/);
          lines.forEach((l, j) => {
            expect(l.length).toBeGreaterThan(20);
            if (j !== it.correctIndex) expect(l).not.toMatch(/^ถูก/);
          });
          expect(answerTip(it).length).toBeGreaterThan(20);
          const ids = new Set(it.net.faces.map((f) => f.faceId));
          it.options.forEach((o, j) => {
            const m = optionMarks(it, j);
            expect(m.every((x) => o.visible.includes(x))).toBe(true);
            if (o.fault) expect(m.length).toBeGreaterThan(0);
            const nm = netMarks(it, j);
            expect(nm.length).toBeGreaterThan(0);
            expect(nm.every((x) => ids.has(x))).toBe(true);
          });
        }
  });

  it('the fold replay ends exactly on the answer drawing', async () => {
    let i = 0;
    for (const level of LEVEL_LIST)
      for (const shape of LEVELS[level].shapes) {
        await sweepYield(i, 3);
        const it = generateItem(level, shape, 8100 + i * 11, i % K);
        i++;
        const { frameAt } = makeFoldFrames(it);
        const end = frameAt(1).faces;
        const answer = it.options[it.correctIndex]!.solid;
        for (const f of end) {
          const g = answer.faces.find((x) => near(polyCentroid(x.verts), polyCentroid(f.verts), 1e-5));
          expect(g, `${shape} face ${f.id}`).toBeTruthy();
          expect(f.verts.every((v) => g!.verts.some((w) => near(v, w, 1e-5)))).toBe(true);
          expect(sameDesign(f, g!)).toBe(true);
        }
        // Start: the flat net (every face in the plane z = 0 before turning).
        const start = frameAt(0).faces;
        expect(start.every((f) => f.verts.every((v) => Math.abs(v[2]) < 1e-9))).toBe(true);
      }
  });
});
