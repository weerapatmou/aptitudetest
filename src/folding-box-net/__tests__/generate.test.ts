import { describe, expect, it } from 'vitest';
import { ITEM_COUNT, K, LEVEL_IDS, generateSession, layoutKey, type Level } from '../generate';
import { ROTATIONS, faceKey, viewOf, type Cube, type Face, type P3, type View } from '@/pro1-box-folding/generate/cube';
import { featureCornerIdx, type NetLayout } from '@/pro1-box-folding/generate/net';
import { seedCount } from '@/shared/testing/seeds';

const N = seedCount(3);

// ── an independent folder: roll the cube square by square across the net ────
// Net seen from outside. The first square is the face z = +1; crossing an edge
// to a neighbouring square folds that square back by 90°, so its far corners
// are the shared corners moved by −2n (n = the current face's outward normal).

type Corners = [P3, P3, P3, P3]; // TL, TR, BR, BL
const sub2n = (p: P3, n: P3): P3 => [p[0] - 2 * n[0], p[1] - 2 * n[1], p[2] - 2 * n[2]];
const normalOf = (cs: Corners): P3 => [0, 1, 2].map((k) => cs.reduce((s, p) => s + p[k]!, 0) / 4) as P3;

function rollFold(layout: NetLayout): Cube {
  const at = new Map(layout.cells.map((c, i) => [`${c.c},${c.r}`, i]));
  const corners: (Corners | undefined)[] = layout.cells.map(() => undefined);
  corners[0] = [
    [-1, 1, 1],
    [1, 1, 1],
    [1, -1, 1],
    [-1, -1, 1],
  ];
  const queue = [0];
  while (queue.length) {
    const i = queue.shift()!;
    const [TL, TR, BR, BL] = corners[i]!;
    const n = normalOf(corners[i]!);
    const { c, r } = layout.cells[i]!;
    const steps: [number, number, Corners][] = [
      [0, -1, [sub2n(TL, n), sub2n(TR, n), TR, TL]],
      [1, 0, [TR, sub2n(TR, n), sub2n(BR, n), BR]],
      [0, 1, [BL, BR, sub2n(BR, n), sub2n(BL, n)]],
      [-1, 0, [sub2n(TL, n), TL, BL, sub2n(BL, n)]],
    ];
    for (const [dc, dr, cs] of steps) {
      const j = at.get(`${c + dc},${r + dr}`);
      if (j === undefined || corners[j]) continue;
      corners[j] = cs;
      queue.push(j);
    }
  }
  return layout.cells.map((cell, i): Face => {
    const cs = corners[i]!;
    return { n: normalOf(cs), pattern: cell.pattern, feat: featureCornerIdx(cell.pattern, cell.anchor).map((j) => cs[j]!) };
  });
}

const fits = (layout: NetLayout, view: View) => {
  const cube = rollFold(layout);
  const want = view.map(faceKey).join('/');
  return ROTATIONS.some((q) => viewOf(cube, q).map(faceKey).join('/') === want);
};

describe('Folding Box (cube → net)', () => {
  it('is reproducible from its seed', () => {
    const a = generateSession('normal', 99, 3);
    expect(generateSession('normal', 99, 3)).toEqual(a);
    expect(generateSession('normal', 100, 3)).not.toEqual(a);
  });

  it.each(LEVEL_IDS)('%s: 20 items, 4 distinct six-square nets, exactly one folds into the drawn cube', (level: Level) => {
    for (let s = 1; s <= N; s++) {
      const items = generateSession(level, s * 7919);
      expect(items).toHaveLength(ITEM_COUNT);
      for (const it of items) {
        expect(it.options).toHaveLength(K);
        expect(new Set(it.options.map((o) => layoutKey(o.layout))).size).toBe(K);
        for (const o of it.options) expect(o.layout.cells).toHaveLength(6);
        const ok = it.options.map((o) => fits(o.layout, it.view));
        expect(ok.filter(Boolean)).toHaveLength(1);
        expect(ok[it.correctIndex]).toBe(true);
        expect(it.options[it.correctIndex]!.fault).toBeNull();
        // Every option uses the same six patterns: nothing to spot without folding.
        const pats = it.options.map((o) => o.layout.cells.map((c) => c.pattern).sort().join(','));
        expect(new Set(pats).size).toBe(1);
      }
    }
  });

  it('answer slots are balanced and levels behave as described', () => {
    const items = generateSession('hard', 5);
    const slots = [0, 0, 0, 0];
    for (const it of items) slots[it.correctIndex]!++;
    for (const s of slots) expect(s).toBe(5);
    for (const it of items) {
      expect(new Set(it.options.map((o) => o.layout.name)).size).toBe(K);
      expect(it.view.filter((f) => ['diag', 'stripes', 'tri', 'dot', 'arc'].includes(f.pattern))).toHaveLength(3);
    }
    for (const it of generateSession('easy', 6, 6)) expect(new Set(it.options.map((o) => o.layout.name)).size).toBe(1);
  });
});
