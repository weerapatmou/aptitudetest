import { describe, expect, it } from 'vitest';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';
import { SPECS, type SpecId } from '../difficulty';
import {
  answerIsCentre,
  centrality,
  generateItem,
  generateSession,
  oddOneOut,
  poseVisibility,
  sameOrientedMirror,
  samePicture,
  simpleFeatures,
  type AsmItem,
} from '../generate';
import {
  ALL_CELLS,
  ROTS,
  bboxMin,
  canonicalKey,
  cellKey,
  countsKey,
  isAchiral,
  isBar,
  isConnected,
  isFlat,
  mirrorPiece,
  pieceOk,
  poseClass,
  toneCounts,
  yawQuarters,
  type Cell,
  type Piece,
} from '../poly';
import { completes } from '../verify';
import { BOX_HALF, UNIT, blockVisibility, facesBox, painterMismatch, staticFaces } from '../render';

const SPEC_IDS: SpecId[] = ['easy', 'booklet', 'pro1', 'hard'];
const N = seedCount(24);
const CHUNK = 8;

const items = new Map<SpecId, AsmItem[]>();
function sweep(spec: SpecId): AsmItem[] {
  if (!items.has(spec)) items.set(spec, Array.from({ length: N }, (_, s) => generateItem(9000 + s * 131, spec, s % 5)));
  return items.get(spec)!;
}

/**
 * An independent, deliberately naive solver: every rotation × translation of
 * part 1, part 2 and the option, cell by cell, with no masks or hashing.
 */
function naiveCompletes(p1: Piece, p2: Piece, o: Piece): boolean {
  const poses = (piece: Piece) => {
    const out: Map<string, number>[] = [];
    for (const m of ROTS) {
      const r = piece.map((b) => ({
        p: [0, 1, 2].map((i) => m[i]![0]! * b.p[0] + m[i]![1]! * b.p[1] + m[i]![2]! * b.p[2]) as Cell,
        c: b.c,
      }));
      const lo = bboxMin(r);
      for (let tx = -3; tx <= 3; tx++)
        for (let ty = -3; ty <= 3; ty++)
          for (let tz = -3; tz <= 3; tz++) {
            const cells = new Map<string, number>();
            let ok = true;
            for (const b of r) {
              const q = [b.p[0] - lo[0] + tx, b.p[1] - lo[1] + ty, b.p[2] - lo[2] + tz];
              if (q.some((x) => x < 0 || x > 2) || b.c !== q[1]) {
                ok = false;
                break;
              }
              cells.set(cellKey(q), b.c);
            }
            if (ok) out.push(cells);
          }
    }
    return out;
  };
  const A = poses(p1);
  const B = poses(p2);
  const C = poses(o);
  for (const a of A)
    for (const b of B) {
      if ([...a.keys()].some((k) => b.has(k))) continue;
      const rest = ALL_CELLS.filter((c) => !a.has(cellKey(c)) && !b.has(cellKey(c)));
      for (const c of C) if (c.size === rest.length && rest.every((x) => c.has(cellKey(x)))) return true;
    }
  return false;
}

describe.each(SPEC_IDS)('cube assembly items — %s', (specId) => {
  const spec = SPECS[specId];

  it('the three parts partition the cube: 7–11 cubes, connected, ≥ 2 layers, not flat, no bar, no buried cube, colour = layer', async () => {
    const list = sweep(specId);
    for (let s = 0; s < list.length; s++) {
      await sweepYield(s);
      const it = list[s]!;
      const all = it.parts.flatMap((p) => p.map((b) => cellKey(b.p)));
      expect(new Set(all).size).toBe(27);
      for (const p of it.parts) {
        const cells = p.map((b) => b.p);
        expect(p.length).toBeGreaterThanOrEqual(7);
        expect(p.length).toBeLessThanOrEqual(11);
        expect(isConnected(cells)).toBe(true);
        expect(isFlat(cells)).toBe(false);
        expect(isBar(cells)).toBe(false);
        expect(new Set(cells.map((c) => c[1])).size).toBeGreaterThanOrEqual(2);
        expect(p.every((b) => b.c === b.p[1])).toBe(true);
        expect(pieceOk(p)).toBe(true);
      }
      const a = toneCounts(it.parts[0]);
      const b = toneCounts(it.parts[1]);
      expect(it.need).toEqual([0, 1, 2].map((t) => 9 - a[t]! - b[t]!));
      expect(toneCounts(it.parts[2])).toEqual(it.need);
    }
  });

  for (let c0 = 0; c0 < N; c0 += CHUNK)
    it(`exactly one option completes the cube — naive brute force over 24 rotations × translations (items ${c0}–${Math.min(N, c0 + CHUNK) - 1})`, async () => {
      const list = sweep(specId).slice(c0, c0 + CHUNK);
      for (let s = 0; s < list.length; s++) {
        await sweepYield(s, 2);
        const it = list[s]!;
        const fits = it.options.map((o) => naiveCompletes(it.parts[0], it.parts[1], o.piece));
        expect(fits.filter(Boolean)).toHaveLength(1);
        expect(fits[it.correctIndex]).toBe(true);
        // The fast verifier agrees.
        it.options.forEach((o, i) => expect(!!completes(it.parts[0], it.parts[1], o.piece)).toBe(fits[i]));
      }
    });

  it('five different pieces; every option meets the piece rules; faults recorded', async () => {
    for (const it of sweep(specId)) {
      const keys = it.options.map((o) => canonicalKey(o.piece));
      expect(new Set(keys).size).toBe(5);
      for (const o of it.options) {
        expect(pieceOk(o.piece)).toBe(true);
        expect(o.correct).toBe(o.fault === null);
      }
      expect(it.options[it.correctIndex]!.correct).toBe(true);
      expect(it.options.filter((o) => o.correct)).toHaveLength(1);
    }
  });

  it(`colour counts: ${spec.sameCount} distractor(s) share the answer's counts — the counting shortcut works only as the level intends`, () => {
    for (const it of sweep(specId)) {
      const ans = countsKey(it.options[it.correctIndex]!.piece);
      const same = it.options.filter((o) => !o.correct && countsKey(o.piece) === ans).length;
      expect(same).toBe(spec.sameCount);
      // Counting 9 − a − b leaves this many candidates.
      const survivors = it.options.filter((o) => toneCounts(o.piece).every((n, t) => n === it.need[t])).length;
      expect(survivors).toBe(1 + spec.sameCount);
    }
  });

  it('distractor kinds follow the level (mirrors where required; moves stay on their layer, near at Hard)', () => {
    for (const it of sweep(specId)) {
      const kinds = it.options.filter((o) => o.fault).map((o) => o.fault!.kind);
      if (spec.mirrorRequired) {
        expect(kinds).toContain('mirror');
        expect(isAchiral(it.parts[2])).toBe(false);
      }
      for (const o of it.options) {
        const f = o.fault;
        if (!f) continue;
        if (spec.sameCount === 0) expect(['recolour', 'inverted', 'copy']).toContain(f.kind);
        if (f.kind === 'moved') {
          expect(f.from[1]).toBe(f.to[1]);
          if (spec.nearMoves) expect(Math.abs(f.from[0] - f.to[0]) + Math.abs(f.from[2] - f.to[2])).toBe(1);
        }
        if (f.kind === 'mirror') expect(canonicalKey(o.piece)).toBe(canonicalKey(mirrorPiece(it.parts[2])));
        if (f.kind === 'copy') expect(canonicalKey(o.piece)).toBe(canonicalKey(it.parts[f.of - 1]!));
        if (f.kind === 'recolour' || f.kind === 'moved') expect(o.marks.length).toBeGreaterThan(0);
      }
    }
  });

  it('poses follow the level (upright / fixed / turned on two axes) and pass the visibility gate', () => {
    for (const it of sweep(specId)) {
      const p1 = poseClass(it.p1.rot);
      if (spec.p1Pose === 'fixed') expect(it.p1.rot).toBe(0);
      else expect(p1).toBe(spec.p1Pose);
      expect(poseClass(it.p2.rot)).toBe(spec.p2Pose);
      if (specId === 'easy') expect(yawQuarters(it.p2.rot)).not.toBe(0);
      for (const o of it.options) expect(poseClass(o.drawing.rot)).toBe(spec.optionPose);
      // Gate: every cube shows ≥ 25% of one face, re-measured at a finer raster (small tolerance).
      const drawings: [Piece, { rot: number; view: number }][] = [
        [it.parts[0], it.p1],
        [it.parts[1], it.p2],
        ...it.options.map((o) => [o.piece, o.drawing] as [Piece, { rot: number; view: number }]),
      ];
      for (const [piece, d] of drawings) {
        expect(poseVisibility(piece, d.rot, d.view)).toBeGreaterThanOrEqual(0.25);
        const fine = blockVisibility(staticFaces(piece, d.rot, d.view), piece.length, 30);
        expect(Math.min(...fine)).toBeGreaterThanOrEqual(0.21);
      }
    }
  });

  it('no shortcut: the answer is never the odd one out on a simple feature, nor the single most typical option', () => {
    let success = 0;
    for (const it of sweep(specId)) {
      const pieces = it.options.map((o) => o.piece);
      for (const f of simpleFeatures(specId)) expect(oddOneOut(pieces, it.correctIndex, f)).toBe(false);
      if (specId !== 'easy') expect(answerIsCentre(pieces, it.correctIndex)).toBe(false);
      // Strategy "pick the most typical option (random among ties)".
      const c = centrality(pieces);
      const min = Math.min(...c);
      const ties = c.filter((x) => x === min).length;
      if (c[it.correctIndex] === min) success += 1 / ties;
    }
    // Near chance (0.2) where shapes must be compared; Easy is meant to fall to counting anyway.
    if (specId !== 'easy') expect(success / N).toBeLessThan(0.25 + scaledTolerance(0.1, 24, N));
  });

  it('pictures: every drawing fits the shared box (one scale); no copy reuses its part\'s picture; no two options are plain mirror pictures', () => {
    for (const it of sweep(specId)) {
      const all: [Piece, { rot: number; view: number }][] = [
        [it.parts[0], it.p1],
        [it.parts[1], it.p2],
        ...it.options.map((o) => [o.piece, o.drawing] as [Piece, { rot: number; view: number }]),
      ];
      for (const [piece, d] of all) {
        const b = facesBox(staticFaces(piece, d.rot, d.view));
        expect(Math.max(b.w, b.h) / 2).toBeLessThanOrEqual(BOX_HALF * UNIT + 1e-6);
      }
      it.options.forEach((o, i) => {
        if (o.fault?.kind === 'copy') expect(samePicture(o.piece, o.drawing, it.parts[o.fault.of - 1]!, o.fault.of === 1 ? it.p1 : it.p2)).toBe(false);
        for (let j = 0; j < i; j++) expect(sameOrientedMirror(o.piece, o.drawing, it.options[j]!.piece, it.options[j]!.drawing)).toBe(false);
      });
    }
  });

  it('seeded: the same seed gives the same item', () => {
    const a = generateItem(4242, specId, 3);
    const b = generateItem(4242, specId, 3);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(a.correctIndex).toBe(3);
  });
});

describe('cube assembly — sessions and rendering', () => {
  it('answer positions are balanced across a session and uniform over many sessions', () => {
    const counts = [0, 0, 0, 0, 0];
    const S = seedCount(4);
    for (let s = 0; s < S; s++) {
      const list = generateSession(500 + s, 14, 'pro1');
      const c = [0, 0, 0, 0, 0];
      list.forEach((it) => c[it.correctIndex]++);
      expect(Math.max(...c) - Math.min(...c)).toBeLessThanOrEqual(1);
      c.forEach((x, i) => (counts[i] += x));
      expect(new Set(list.map((it) => it.parts.map((p) => canonicalKey(p)).sort().join('|'))).size).toBe(14);
    }
    const total = counts.reduce((a, b) => a + b, 0);
    for (const x of counts) expect(Math.abs(x / total - 0.2)).toBeLessThan(scaledTolerance(0.06, 56, total));
  });

  it("painter's order matches a z-buffer on every static drawing", () => {
    for (const it of sweep('pro1').slice(0, 6)) {
      for (const o of it.options) expect(painterMismatch(staticFaces(o.piece, o.drawing.rot, o.drawing.view), 24)).toBeLessThan(0.004);
      expect(painterMismatch(staticFaces(it.parts[1], it.p2.rot, it.p2.view), 24)).toBeLessThan(0.004);
    }
  });

  it('the rotation group has 24 members and the pose classes split it 4 / 6 / 14', () => {
    expect(ROTS).toHaveLength(24);
    expect(new Set(ROTS.map((m) => m.flat().join())).size).toBe(24);
    const by = { upright: 0, tilt1: 0, tilt2: 0 };
    ROTS.forEach((_, r) => by[poseClass(r)]++);
    expect(by).toEqual({ upright: 4, tilt1: 6, tilt2: 14 });
  });
});
