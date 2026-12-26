import { describe, expect, it } from 'vitest';
import { generateSession, LABELS, signatureOf } from '../generate';
import { LEVELS } from '../generate/difficulty';
import { SHAPE_POOL } from '../generate/shapes';
import { bbox, collinear, polygonArea } from '../generate/geometry';
import {
  EXACT,
  NEAR,
  QUALITY,
  arrangementIssue,
  arrangementPoints,
  bestPartialPlacement,
  findPlacements,
  minVertexGap,
  outlineFits,
  smallestCell,
} from '../generate/verify';
import { FIGURE_SIZE, LEGEND_SIZE } from '../generate/buildComplexFigure';
import type { Difficulty, HiddenFiguresSession, Segment } from '../types';
import { seedCount } from '@/shared/testing/seeds';

const LEVEL_NAMES: Difficulty[] = ['easy', 'normal', 'hard'];
const SEEDS = seedCount(60); // sessions per level (SEEDS_SCALE=2 → the old 120)
const PER_SESSION = 5;

const sessions: Record<Difficulty, HiddenFiguresSession[]> = { easy: [], normal: [], hard: [] };
for (const d of LEVEL_NAMES) {
  for (let s = 1; s <= SEEDS; s++) sessions[d].push(generateSession(s * 7919, PER_SESSION, d));
}
const items = (d: Difficulty) =>
  sessions[d].flatMap((sess) => sess.questions.map((q) => ({ sess, q })));

/** Distinct infinite lines in a drawing (collinear pieces merged). */
function lineCount(segs: Segment[]): number {
  const lines: Segment[] = [];
  for (const s of segs) if (!lines.some((l) => collinear(l, s))) lines.push(s);
  return lines.length;
}

describe('hidden-figures shape pool', () => {
  it('every shape fits the legend cell at the shared scale', () => {
    for (const s of SHAPE_POOL) {
      const b = bbox(s.points);
      expect(b.maxX - b.minX).toBeLessThanOrEqual(LEGEND_SIZE - 8);
      expect(b.maxY - b.minY).toBeLessThanOrEqual(LEGEND_SIZE - 8);
      expect(Math.abs(b.minX + b.maxX)).toBeLessThan(1e-9);
      expect(Math.abs(b.minY + b.maxY)).toBeLessThan(1e-9);
    }
  });
});

describe.each(LEVEL_NAMES)('hidden-figures generator — %s', (d) => {
  const spec = LEVELS[d];

  it('is deterministic per seed', () => {
    const a = generateSession(424242, 4, d);
    const b = generateSession(424242, 4, d);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('the answer is drawn at the legend size and angle (a pure translation)', () => {
    for (const { sess, q } of items(d)) {
      const legend = sess.simpleShapes[q.correctIndex]!.def.points;
      const placed = q.complexFigure.answerPoints;
      const dx = placed[0]![0] - legend[0]![0];
      const dy = placed[0]![1] - legend[0]![1];
      placed.forEach((p, i) => {
        expect(p[0] - legend[i]![0]).toBeCloseTo(dx, 9);
        expect(p[1] - legend[i]![1]).toBeCloseTo(dy, 9);
      });
      expect(outlineFits(placed, q.complexFigure.segments, EXACT)).toBe(true);
    }
  });

  it('exactly one legend shape fits (verifier, generous tolerance)', () => {
    for (const { sess, q } of items(d)) {
      const segs = q.complexFigure.segments;
      const anchors = arrangementPoints(segs);
      const fitting = sess.simpleShapes
        .map((s, i) => (findPlacements(s.def.points, segs, NEAR, anchors).length > 0 ? i : -1))
        .filter((i) => i >= 0);
      expect(fitting).toEqual([q.correctIndex]);
    }
  });

  it('draws inside the shared viewBox without slivers, double lines or glancing crossings', () => {
    for (const { q } of items(d)) {
      const segs = q.complexFigure.segments;
      expect(arrangementIssue(segs)).toBeNull();
      expect(minVertexGap(arrangementPoints(segs))).toBeGreaterThanOrEqual(QUALITY.minVertexGap);
      // No sliver cells: every cell of the drawing has a visible area and thickness.
      const cell = smallestCell(segs);
      expect(cell.area).toBeGreaterThanOrEqual(QUALITY.minCellArea);
      expect(cell.width).toBeGreaterThanOrEqual(QUALITY.minCellWidth);
      for (const s of segs) {
        for (const v of [s.x1, s.y1, s.x2, s.y2]) expect(Math.abs(v)).toBeLessThanOrEqual(FIGURE_SIZE / 2 - 4);
      }
    }
  });

  it('legend shapes respect the level spec', () => {
    for (const sess of sessions[d]) {
      const shapes = sess.simpleShapes.map((s) => s.def);
      expect(new Set(shapes.map((s) => s.family)).size).toBe(5);
      for (const s of shapes) {
        expect(s.points.length).toBeGreaterThanOrEqual(spec.vertices[0]);
        expect(s.points.length).toBeLessThanOrEqual(spec.vertices[1]);
      }
      const counts = new Map<number, number>();
      for (const s of shapes) counts.set(s.points.length, (counts.get(s.points.length) ?? 0) + 1);
      if (d !== 'easy') {
        // Side counts are shared, so counting lines can't single out the answer.
        expect(Math.max(...counts.values())).toBeGreaterThanOrEqual(2);
        expect([...counts.values()].filter((c) => c === 1).length).toBeLessThanOrEqual(1);
      }
      expect(shapes.filter((s) => !s.convex).length).toBeGreaterThanOrEqual(spec.minConcave);
    }
  });

  it('noise and camouflage follow the spec', () => {
    for (const { q } of items(d)) {
      const f = q.complexFigure;
      expect(f.noiseLines).toBeGreaterThanOrEqual(spec.noise[0]);
      expect(f.noiseLines).toBeLessThanOrEqual(spec.noise[1]);
      expect(spec.frames).toContain(f.frameKind);
      if (spec.decoyEdges) {
        expect(f.decoy).not.toBeNull();
        const n = f.decoy!.points.length;
        expect(f.decoy!.drawnEdges).toBeGreaterThanOrEqual(Math.ceil(n * 0.6));
        expect(f.decoy!.drawnEdges).toBeLessThan(n);
        expect(f.decoy!.shapeIndex).not.toBe(q.correctIndex);
      } else {
        expect(f.decoy).toBeNull();
      }
    }
  });

  it('each answer letter is used about 20% of the time', () => {
    const tally = [0, 0, 0, 0, 0];
    for (const { q } of items(d)) tally[q.correctIndex]!++;
    const n = items(d).length;
    for (const c of tally) {
      expect(c / n).toBeGreaterThan(0.14);
      expect(c / n).toBeLessThan(0.26);
    }
    for (const { q } of items(d)) expect(q.correctLabel).toBe(LABELS[q.correctIndex]);
  });

  it('counting lines does not reveal the answer', () => {
    // Strategy: guess the legend shape whose side count best matches
    // (distinct lines − frame sides − mean noise).
    const meanNoise = (spec.noise[0] + spec.noise[1]) / 2;
    let hits = 0;
    const all = items(d);
    for (const { sess, q } of all) {
      const est = lineCount(q.complexFigure.segments) - 4 - meanNoise;
      let best = 0;
      sess.simpleShapes.forEach((s, i) => {
        const e = Math.abs(s.def.points.length - est);
        const eb = Math.abs(sess.simpleShapes[best]!.def.points.length - est);
        if (e < eb) best = i;
      });
      if (best === q.correctIndex) hits++;
    }
    expect(hits / all.length).toBeLessThan(0.36);
  });

  it('a wrong legend shape never has every edge drawn (review near-miss)', () => {
    for (const { sess, q } of items(d).slice(0, 60)) {
      for (let i = 0; i < 5; i++) {
        if (i === q.correctIndex) continue;
        const best = bestPartialPlacement(sess.simpleShapes[i]!.def.points, q.complexFigure.segments);
        expect(best.presentCount).toBeLessThan(best.points.length);
      }
    }
  });
});

describe('hidden-figures levels differ', () => {
  const stat = (d: Difficulty) => {
    const all = items(d);
    const lines = all.reduce((s, { q }) => s + lineCount(q.complexFigure.segments), 0) / all.length;
    const verts = all.reduce((s, { q }) => s + q.complexFigure.answerPoints.length, 0) / all.length;
    const area =
      all.reduce((s, { q }) => s + Math.abs(polygonArea(q.complexFigure.answerPoints)), 0) / all.length;
    return { lines, verts, area };
  };

  it('more lines and more complex shapes as the level rises', () => {
    const e = stat('easy');
    const n = stat('normal');
    const h = stat('hard');
    expect(n.lines).toBeGreaterThan(e.lines + 2);
    expect(h.lines).toBeGreaterThan(n.lines + 2);
    expect(n.verts).toBeGreaterThan(e.verts + 0.6);
    expect(h.verts).toBeGreaterThan(n.verts + 0.6);
    expect(e.area).toBeGreaterThan(0);
  });

  it('easy leaves some hidden edges ending at the corners; normal/hard carry every edge on', () => {
    // On easy some edges are drawn corner to corner, so a drawn endpoint sits on a hidden vertex
    // with nothing beyond it. On normal/hard every hidden edge continues past its vertices.
    const endsAtCorner = (d: Difficulty) =>
      items(d).filter(({ q }) =>
        q.complexFigure.segments.some((s) =>
          q.complexFigure.answerPoints.some(
            (p, i) =>
              Math.hypot(s.x1 - p[0], s.y1 - p[1]) < 0.01 &&
              (() => {
                const nx = q.complexFigure.answerPoints[(i + 1) % q.complexFigure.answerPoints.length]!;
                return Math.hypot(s.x2 - nx[0], s.y2 - nx[1]) < 0.01;
              })(),
          ),
        ),
      ).length / items(d).length;
    expect(endsAtCorner('easy')).toBeGreaterThan(0.5);
    expect(endsAtCorner('normal')).toBe(0);
    expect(endsAtCorner('hard')).toBe(0);
  });
});

describe('hidden-figures signature', () => {
  it('is the legend only — the answer key is not part of it', () => {
    const s = generateSession(99, 6, 'normal');
    const sig = signatureOf(s);
    expect(sig.startsWith('normal:')).toBe(true);
    for (const shape of s.simpleShapes) expect(sig).toContain(shape.def.kind);
    expect(sig).not.toMatch(/:[0-4]+$/);
  });
});
