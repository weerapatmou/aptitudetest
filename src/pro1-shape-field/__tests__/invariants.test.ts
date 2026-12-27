import { describe, expect, it } from 'vitest';
import { seedCount, sweepYield } from '@/shared/testing/seeds';
import { pro1Part } from '@/pro1';
import {
  CHOICES,
  ITEMS_PER_PICTURE,
  LABEL_GAP,
  LEVELS,
  MIN_LABEL_PX_DESKTOP,
  MIN_LABEL_PX_DESKTOP_SMALL,
  MIN_LABEL_PX_PHONE_ZOOM,
  OTHER_CLEAR,
  PICTURES,
  SESSION_ITEMS,
} from '../difficulty';
import { generateSession, gridCellOf } from '../generate';
import { inside } from '../generate/ops';
import { checkPicture, labelPx, overlapArea, targetsPerCell, tiltOf } from '../verify';
import { LEVELS_ORDER, type Level, type Picture, type Session } from '../types';
import { shapeArea } from '../generate/shapes';

const cache = new Map<string, Session>();
const session = (seed: number, level: Level) => {
  const k = `${level}:${seed}`;
  if (!cache.has(k)) cache.set(k, generateSession(seed, level));
  return cache.get(k)!;
};

const SEEDS = seedCount(3);
const seeds = Array.from({ length: SEEDS }, (_, i) => 1000 + i * 7919);

/** Independent brute-force solver: every letter written in a shape of that kind with that number. */
const solve = (pic: Picture, kind: string, number: number) => pic.shapes.filter((s) => s.kind === kind && s.number === number).map((s) => s.letter);

describe('format', () => {
  it('matches the part spec: 50 items = 5 pictures × 10, 5 choices, 6 min, no skipping', () => {
    const spec = pro1Part('shape-scanning');
    expect(spec.items).toBe(SESSION_ITEMS);
    expect(PICTURES * ITEMS_PER_PICTURE).toBe(50);
    expect(spec.seconds).toBe(360);
    expect(spec.noSkip).toBe(true);
    expect(CHOICES).toBe(5);
  });

  it('same seed → same session; different seeds differ', () => {
    const a = generateSession(42, 'normal');
    const b = generateSession(42, 'normal');
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    const c = generateSession(43, 'normal');
    expect(JSON.stringify(c.items.map((i) => [i.kind, i.number]))).not.toBe(JSON.stringify(a.items.map((i) => [i.kind, i.number])));
  });
});

for (const level of LEVELS_ORDER) {
  describe(`${level}: every picture passes every invariant`, () => {
    for (const seed of seeds)
      it(`seed ${seed}`, async () => {
        const s = session(seed, level);
        expect(s.pictures).toHaveLength(PICTURES);
        expect(s.items).toHaveLength(SESSION_ITEMS);
        s.items.forEach((it, i) => {
          expect(it.index).toBe(i);
          expect(it.picture).toBe(Math.floor(i / ITEMS_PER_PICTURE));
        });
        for (const [p, pic] of s.pictures.entries()) {
          await sweepYield(p, 1);
          expect(checkPicture(pic), `picture ${p}`).toEqual([]);
          for (const it of pic.items) {
            // Exactly one correct answer, by brute force over the whole picture.
            const letters = solve(pic, it.kind, it.number);
            expect(letters).toHaveLength(1);
            expect(it.choices.filter((c) => c.letter === letters[0])).toHaveLength(1);
            expect(it.choices[it.answer]!.letter).toBe(letters[0]);
          }
        }
      });
  });
}

describe('label ownership, checked independently by sampling', () => {
  it('no point of a label box lies inside, or within the clearance of, another shape; labels keep apart', () => {
    const bad: string[] = [];
    for (const level of LEVELS_ORDER) {
      const pic = session(seeds[0]!, level).pictures[0]!;
      for (const [i, s] of pic.shapes.entries()) {
        const pts: { x: number; y: number }[] = [];
        for (let u = 0; u <= 12; u++)
          for (let v = 0; v <= 4; v++) pts.push({ x: s.label.cx - s.label.w / 2 + (s.label.w * u) / 12, y: s.label.cy - s.label.h / 2 + (s.label.h * v) / 4 });
        if (!pts.every((p) => inside(p, s))) bad.push(`label ${i} leaves its own shape`);
        for (const [j, o] of pic.shapes.entries()) {
          if (j === i || Math.hypot(o.cx - s.cx, o.cy - s.cy) > 140) continue;
          // The label grown by (almost) the clearance: a ring of offsets around each sample.
          const hit = pts.some((p) =>
            Array.from({ length: 8 }, (_, a) => ({ x: p.x + OTHER_CLEAR * 0.95 * Math.cos((a * Math.PI) / 4), y: p.y + OTHER_CLEAR * 0.95 * Math.sin((a * Math.PI) / 4) })).some((q) => inside(q, o)),
          );
          if (hit) bad.push(`${level}: label ${i} near shape ${j}`);
          const dx = Math.abs(o.label.cx - s.label.cx) - s.label.w;
          const dy = Math.abs(o.label.cy - s.label.cy) - s.label.h;
          if (Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) < LABEL_GAP - 1e-6) bad.push(`${level}: labels ${i}/${j}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
});

describe('the levels differ along the skill', () => {
  const stats = (level: Level) => {
    let overlapping = 0;
    let shapes = 0;
    let maxTilt = 0;
    let otherKind = 0;
    let reversal = 0;
    let lookalike = 0;
    let maxCover = 0;
    const kinds = new Set<string>();
    for (const seed of seeds.slice(0, 2))
      for (const pic of session(seed, level).pictures) {
        for (const [i, s] of pic.shapes.entries()) {
          shapes++;
          kinds.add(s.kind);
          if (s.kind !== 'circle') maxTilt = Math.max(maxTilt, Math.abs(tiltOf(s, 360)));
          let cov = 0;
          for (const [j, o] of pic.shapes.entries()) if (j !== i && Math.hypot(o.cx - s.cx, o.cy - s.cy) < 120) cov += overlapArea(s, o);
          if (cov > 0) overlapping++;
          maxCover = Math.max(maxCover, cov / shapeArea(s.kind, s.s));
        }
        for (const it of pic.items) {
          otherKind += it.decoys.filter((d) => d.cls === 'otherKind').length;
          reversal += it.decoys.filter((d) => d.cls === 'reversal').length;
          lookalike += it.decoys.filter((d) => d.cls === 'lookalike').length;
        }
      }
    return { perPicture: shapes / (2 * PICTURES), kinds: kinds.size, overlapping: overlapping / shapes, maxTilt, maxCover, otherKind, reversal, lookalike };
  };
  it('shapes, kinds, decoys, tilt and overlap grow Easy → Normal → Hard', () => {
    const e = stats('easy');
    const n = stats('normal');
    const h = stats('hard');
    expect([e.perPicture, n.perPicture, h.perPicture]).toEqual([50, 105, 135]);
    expect([e.kinds, n.kinds, h.kinds]).toEqual([5, 7, 7]);
    expect(e.overlapping).toBe(0);
    expect(e.maxTilt).toBe(0);
    expect(n.overlapping).toBeGreaterThan(0.2);
    expect(h.overlapping).toBeGreaterThan(n.overlapping * 0.9);
    expect(n.maxCover).toBeLessThanOrEqual(LEVELS.normal.maxOverlap + 0.01);
    expect(h.maxCover).toBeLessThanOrEqual(LEVELS.hard.maxOverlap + 0.01);
    expect(n.maxTilt).toBeLessThanOrEqual(35);
    expect(n.maxTilt).toBeGreaterThan(25);
    expect(h.maxTilt).toBeGreaterThan(90);
    expect(e.otherKind).toBe(2 * SESSION_ITEMS); // exactly 1 per target
    expect(n.otherKind / (2 * SESSION_ITEMS)).toBeGreaterThan(2);
    expect(n.otherKind / (2 * SESSION_ITEMS)).toBeLessThan(3);
    expect(h.otherKind / (2 * SESSION_ITEMS)).toBeGreaterThan(3);
    expect([e.reversal, n.reversal, h.reversal]).toEqual([0, 2 * PICTURES * 3, 2 * PICTURES * 5]);
    expect([e.lookalike, n.lookalike, h.lookalike]).toEqual([0, 2 * PICTURES * 2, 2 * PICTURES * 4]);
  });
});

describe('spread and balance', () => {
  it('targets spread over the 3×3 grid (≤ 3 per cell); kinds balanced; draw order shuffled', async () => {
    for (const level of LEVELS_ORDER)
      for (const [k, seed] of seeds.entries()) {
        await sweepYield(k, 1);
        const s = session(seed, level);
        for (const pic of s.pictures) {
          expect(Math.max(...targetsPerCell(pic))).toBeLessThanOrEqual(3);
          // Cells used: the 10 targets touch at least 7 of the 9 cells.
          expect(new Set(pic.items.map((it) => gridCellOf(pic.width, pic.height, pic.shapes[it.shapeIndex]!.cx, pic.shapes[it.shapeIndex]!.cy))).size).toBeGreaterThanOrEqual(7);
          // Each kind holds about shapes / kinds.
          const per = LEVELS[level].kinds.map((k) => pic.shapes.filter((x) => x.kind === k).length);
          expect(Math.max(...per) - Math.min(...per)).toBeLessThanOrEqual(Math.ceil(pic.shapes.length * 0.12));
        }
        // Asked kinds over the 50 items: balanced within 1.
        const asked = LEVELS[level].kinds.map((k) => s.items.filter((it) => it.kind === k).length);
        expect(Math.max(...asked) - Math.min(...asked)).toBeLessThanOrEqual(1);
        // Targets are not drawn first.
        const meanIdx = s.items.reduce((a, it) => a + it.shapeIndex / s.pictures[it.picture]!.shapes.length, 0) / s.items.length;
        expect(meanIdx).toBeGreaterThan(0.3);
        expect(meanIdx).toBeLessThan(0.7);
      }
  });
});

describe('readability gates (rendered px)', () => {
  it('label font: ≥ 16 px at 1400×900, ≥ 13 px at 1280×720, ≥ 13 px on a 390 px phone (zoomed view)', () => {
    expect(labelPx(1400, 900)).toBeGreaterThanOrEqual(MIN_LABEL_PX_DESKTOP);
    expect(labelPx(1280, 720)).toBeGreaterThanOrEqual(MIN_LABEL_PX_DESKTOP_SMALL);
    expect(labelPx(390, 844)).toBeGreaterThanOrEqual(MIN_LABEL_PX_PHONE_ZOOM);
  });
  it('the zoomed phone picture fits the phone height with the answer panel (pan sideways only)', () => {
    for (const level of LEVELS_ORDER) expect(LEVELS[level].height + 57 + 30 + 130).toBeLessThanOrEqual(844);
  });
});
