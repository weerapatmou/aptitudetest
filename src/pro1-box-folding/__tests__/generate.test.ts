import { describe, expect, it } from 'vitest';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';
import type { Pro1Level } from '@/pro1';
import {
  MIRROR_X,
  POSITIONS,
  POS_NORMAL,
  ROTATIONS,
  apply,
  faceKey,
  isDirectional,
  matchingRotations,
  neg,
  pcross,
  pdot,
  pkey,
  quarterTurn,
  transformCube,
  transformFace,
  transposeM,
  turnFace,
  turnVisible,
  validCube,
  viewKey,
  viewOf,
  type View,
} from '../generate/cube';
import { foldToCube } from '../generate/net';
import {
  K,
  answerIsOddOneOut,
  blankCount,
  compatCounts,
  dirCount,
  generateItem,
  generateSession,
  netAdjacentInPose,
  paintLayout,
  sharedPatternScores,
} from '../generate/item';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { LEVELS } from '../difficulty';
import type { BoxItem } from '../types';

const LEVEL_LIST: Pro1Level[] = ['easy', 'normal', 'hard'];

function sweep(level: Pro1Level, n: number, base = 1): BoxItem[] {
  const out: BoxItem[] = [];
  for (let s = 0; s < n; s++) out.push(generateItem(level, base + s * 7919, s % K));
  return out;
}

/** Re-make a distractor from its recorded base pose and single fault. */
function replay(item: BoxItem, i: number): View {
  const o = item.options[i]!;
  const f = o.fault!;
  if (f.kind === 'mirror') return viewOf(transformCube(item.cube, MIRROR_X), o.pose);
  const v = viewOf(item.cube, o.pose).slice() as View;
  if (f.kind === 'turn') v[f.pos] = turnFace(v[f.pos]!, f.quarters);
  if (f.kind === 'swap') {
    const [a, b] = f.pos;
    const R = quarterTurn(pcross(POS_NORMAL[POSITIONS[a]!], POS_NORMAL[POSITIONS[b]!]));
    const fa = v[a]!;
    v[a] = transformFace(v[b]!, transposeM(R));
    v[b] = transformFace(fa, R);
  }
  if (f.kind === 'opposite') {
    const posed = transformCube(item.cube, o.pose);
    const ny = POS_NORMAL[POSITIONS[f.oppositeOf]!];
    const h = posed.find((g) => pkey(g.n) === pkey(neg(ny)))!;
    v[f.pos] = transformFace(h, quarterTurn(pcross(neg(ny), POS_NORMAL[POSITIONS[f.pos]!])));
  }
  return v;
}

describe.each(LEVEL_LIST)('Box Folding generator — %s', (level) => {
  const spec = LEVELS[level];
  const N = seedCount(40);

  it(`exactly one option folds from the net, proven over all 24 rotations (${N} items)`, async () => {
    for (let s = 0; s < N; s++) {
      await sweepYield(s);
      const item = generateItem(level, 31 + s * 104729, s % K);
      // The cube is re-folded here from the net alone.
      const cube = foldToCube(item.layout);
      expect(validCube(cube)).toBe(true);
      expect(item.options).toHaveLength(K);
      item.options.forEach((o, i) => {
        const fits = ROTATIONS.filter((q) => viewKey(viewOf(cube, q)) === viewKey(o.view));
        expect(fits.length > 0, `option ${i} of seed ${s}`).toBe(i === item.correctIndex);
        expect(matchingRotations(o.view, cube).length > 0).toBe(i === item.correctIndex);
      });
    }
  });

  it('each distractor carries exactly one recorded fault, replayable from its base pose', async () => {
    for (const [s, item] of sweep(level, N, 5).entries()) {
      await sweepYield(s);
      item.options.forEach((o, i) => {
        if (i === item.correctIndex) {
          expect(o.fault).toBeNull();
          expect(viewKey(viewOf(item.cube, o.pose))).toBe(viewKey(o.view));
          return;
        }
        expect(o.fault).not.toBeNull();
        expect(viewKey(replay(item, i))).toBe(viewKey(o.view));
        // The unfaulted base drawing is true; the fault is what breaks it.
        if (!o.mirrored) expect(matchingRotations(viewOf(item.cube, o.pose), item.cube).length).toBeGreaterThan(0);
        const f = o.fault!;
        if (f.kind === 'turn') {
          const base = viewOf(item.cube, o.pose)[f.pos]!;
          // A rotation-symmetric pattern never carries a "turned" fault.
          expect(isDirectional(base.pattern)).toBe(true);
          expect(turnVisible(base, f.quarters)).toBe(true);
          expect(spec.turnQuarters).toContain(f.quarters);
        }
        if (f.kind === 'swap') expect(o.view[f.pos[0]]!.pattern).not.toBe(o.view[f.pos[1]]!.pattern);
        if (f.kind === 'opposite') {
          // The two faces shown together really are opposite on the folded cube.
          const shownTrue = apply(transposeM(o.pose), POS_NORMAL[POSITIONS[f.oppositeOf]!]);
          const opp = item.cube.find((g) => pdot(g.n, shownTrue) === -1)!;
          expect(opp.pattern).toBe(o.view[f.pos]!.pattern);
          expect(opp.pattern).not.toBe('blank');
        }
      });
    }
  });

  it('fault kinds follow the level spec', () => {
    const kinds = new Set<string>();
    for (const item of sweep(level, N, 11))
      for (const o of item.options) if (o.fault) kinds.add(o.fault.kind);
    const allowed = new Set(spec.recipes.flat());
    for (const k of kinds) expect(allowed.has(k as never)).toBe(true);
    if (level === 'normal') {
      expect(kinds.has('opposite')).toBe(false);
      expect([...kinds].sort()).toEqual(['mirror', 'swap', 'turn']);
    }
    if (level === 'easy') expect(kinds.has('opposite')).toBe(true);
    if (level === 'hard') expect([...kinds]).toEqual(['turn']);
  });

  it('nets: allowed families, ≤ 2 blanks, every other pattern used once', () => {
    const names = new Set<string>();
    for (const item of sweep(level, N, 17)) {
      expect(spec.families).toContain(item.layout.family);
      names.add(item.layout.name);
      const pats = item.layout.cells.map((c) => c.pattern);
      const blanks = pats.filter((p) => p === 'blank').length;
      expect(blanks).toBeLessThanOrEqual(2);
      const rest = pats.filter((p) => p !== 'blank');
      expect(new Set(rest).size).toBe(rest.length);
      expect(spec.mixes.some(([b, d]) => b === blanks && pats.filter(isDirectional).length === d)).toBe(true);
      expect(item.layout.cols).toBeGreaterThanOrEqual(item.layout.rows);
    }
    // Coverage over a larger, cheap sample of painted nets.
    const seen = new Set<string>();
    for (let s = 0; s < 300; s++) seen.add(paintLayout(spec, makeRng(s + 1)).name);
    expect(seen.size).toBe(level === 'easy' ? 6 : 11);
    expect(names.size).toBeGreaterThan(level === 'easy' ? 4 : 7);
  });

  it('drawings: distinct, at different cube corners, readable, and the answer shows enough', () => {
    for (const item of sweep(level, N, 23)) {
      const keys = item.options.map((o) => viewKey(o.view));
      expect(new Set(keys).size).toBe(K);
      const corners = item.options.map((o) => {
        const c = apply(transposeM(o.pose), [1, 1, 1]);
        return pkey(o.mirrored ? apply(MIRROR_X, c) : c);
      });
      expect(new Set(corners).size).toBe(K);
      for (const o of item.options) expect(blankCount(o.view)).toBeLessThanOrEqual(1);
      const ans = item.options[item.correctIndex]!;
      expect(dirCount(ans.view)).toBeGreaterThanOrEqual(spec.minDirVisible);
      const adj = netAdjacentInPose(item.layout, item.cube, ans.pose);
      expect(adj).toBeGreaterThanOrEqual(spec.netAdjacent[0]);
      expect(adj).toBeLessThanOrEqual(spec.netAdjacent[1]);
      if (level === 'hard') for (const o of item.options) expect(dirCount(o.view)).toBe(3);
    }
  });

  it('no shortcut: the answer is never the odd one out on a surface feature, and option-vs-option comparison is uninformative', () => {
    for (const item of sweep(level, N, 29)) {
      const views = item.options.map((o) => o.view);
      expect(answerIsOddOneOut(views, item.correctIndex)).toBeNull();
      if (spec.balance.includes('compat')) expect(new Set(compatCounts(views)).size).toBe(1);
    }
  });

  it('every option has a deciding face pair (and edge unless the fault is "opposite")', () => {
    for (const item of sweep(level, N, 37))
      item.options.forEach((o) => {
        expect(o.decider.faces).toHaveLength(2);
        if (o.fault?.kind === 'opposite') expect(o.decider.edge).toBeNull();
        else {
          expect(o.decider.edge).not.toBeNull();
          // The edge lies on both deciding faces.
          for (const v of o.decider.edge!) for (const n of o.decider.faces) expect(pdot(v, n)).toBe(1);
        }
      });
  });
});

describe('Box Folding sessions', () => {
  it('are deterministic per seed and differ across seeds', () => {
    const a = generateSession('normal', 4242, 6).map((i) => viewKey(i.options[0]!.view) + i.layout.name);
    const b = generateSession('normal', 4242, 6).map((i) => viewKey(i.options[0]!.view) + i.layout.name);
    const c = generateSession('normal', 4243, 6).map((i) => viewKey(i.options[0]!.view) + i.layout.name);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });

  it('the same net shape never appears twice in a row', () => {
    for (const level of LEVEL_LIST) {
      const s = generateSession(level, 99, 24);
      for (let i = 1; i < s.length; i++) expect(s[i]!.layout.name).not.toBe(s[i - 1]!.layout.name);
    }
  });

  it('answer slots: each letter is the key ~25% of the time, and exactly 6× in a 24-item exam', async () => {
    for (const level of LEVEL_LIST) {
      const counts = [0, 0, 0, 0];
      const sessions = seedCount(6);
      for (let s = 0; s < sessions; s++) {
        await sweepYield(s, 2);
        const sess = generateSession(level, 1000 + s, 24);
        const per = [0, 0, 0, 0];
        for (const it of sess) {
          counts[it.correctIndex]!++;
          per[it.correctIndex]!++;
        }
        expect(per).toEqual([6, 6, 6, 6]);
      }
      const total = counts.reduce((a, b) => a + b, 0);
      for (const c of counts) expect(Math.abs(c / total - 0.25)).toBeLessThan(0.01);
    }
  });

  it('cross-option heuristics stay near chance', async () => {
    // Heuristics a test-taker could run on the options alone, never looking at
    // the net: pick the option most like the others, the most directional, the
    // one sharing most patterns, the one most compatible with the others (and
    // their opposites). Each must hit about 1 in 4. At Easy the opposite-faces
    // distractor is the deliberate giveaway, so "most compatible" may reach
    // 1 in 3 (set that one aside, guess among three).
    const pick = (scores: number[], ans: number, max: boolean) => {
      const best = max ? Math.max(...scores) : Math.min(...scores);
      const ties = scores.flatMap((s, i) => (s === best ? [i] : []));
      return ties.includes(ans) ? 1 / ties.length : 0;
    };
    for (const level of LEVEL_LIST) {
      const n = seedCount(200);
      const hits: Record<string, number> = {};
      const add = (k: string, scores: number[], ans: number) => {
        hits[`${k}-max`] = (hits[`${k}-max`] ?? 0) + pick(scores, ans, true);
        hits[`${k}-min`] = (hits[`${k}-min`] ?? 0) + pick(scores, ans, false);
      };
      for (let s = 0; s < n; s++) {
        await sweepYield(s);
        const item = generateItem(level, 77 + s * 3571, s % K);
        const v = item.options.map((o) => o.view);
        add(
          'position-majority',
          v.map((x, i) => v.reduce((acc, y, j) => acc + (j === i ? 0 : x.filter((f, k) => faceKey(f) === faceKey(y[k]!)).length), 0)),
          item.correctIndex,
        );
        add('directional', v.map(dirCount), item.correctIndex);
        add('shared-patterns', sharedPatternScores(v), item.correctIndex);
        add('compatible', compatCounts(v), item.correctIndex);
      }
      const tol = scaledTolerance(0.09, 200, n);
      for (const [k, h] of Object.entries(hits)) {
        const cap = level === 'easy' && k === 'compatible-max' ? 1 / 3 : 0.25;
        expect(h / n, `${level} ${k}`).toBeLessThan(cap + tol);
      }
    }
  });

  it('levels really differ along the skill: directional faces, folding distance, fault subtlety', () => {
    const stat = (level: Pro1Level) => {
      const items = sweep(level, seedCount(40), 41);
      const ans = items.map((it) => it.options[it.correctIndex]!);
      return {
        dir: ans.reduce((a, o) => a + dirCount(o.view), 0) / items.length,
        adj: items.reduce((a, it) => a + netAdjacentInPose(it.layout, it.cube, it.options[it.correctIndex]!.pose), 0) / items.length,
        opposite: items.flatMap((it) => it.options).filter((o) => o.fault?.kind === 'opposite').length,
        turn180: items.flatMap((it) => it.options).filter((o) => o.fault?.kind === 'turn' && o.fault.quarters === 2).length,
      };
    };
    const e = stat('easy');
    const n = stat('normal');
    const h = stat('hard');
    expect(e.dir).toBeLessThan(n.dir);
    expect(n.dir).toBeLessThan(h.dir);
    expect(e.adj).toBeGreaterThan(h.adj);
    expect(e.opposite).toBeGreaterThan(0);
    expect(n.opposite + h.opposite).toBe(0);
    expect(h.turn180).toBe(0);
  });

});
