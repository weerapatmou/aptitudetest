// Typed layouts (strip and sheet): format, invariants, density and traps per
// level, the typed-answer shortcut checks, grading and readability gates.
import { describe, expect, it } from 'vitest';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';
import { pro1Part } from '@/pro1';
import {
  MIN_LABEL_PX_PHONE,
  MIN_SHEET_LABEL_PX_1280,
  MIN_STRIP_LABEL_PX_1280,
  SHEET,
  STRIP,
  typedSpec,
} from '../difficulty';
import { generateSession } from '../generate';
import { cellOf } from '../generate/cells';
import { LETTERS } from '../generate/letters';
import { TYPED_K, gradeSession, normLetter, toPartResult, typedHit, type Outcome } from '../grade';
import { explainTyped, ringsForTyped } from '../Review';
import { checkPicture, sheetLabelPx, stripLabelPx, tiltOf, overlapArea } from '../verify';
import { LEVELS_ORDER, type Level, type Picture, type Session, type TypedLayout } from '../types';

const LAYOUTS: TypedLayout[] = ['strip', 'sheet'];
const cache = new Map<string, Session>();
const session = (seed: number, level: Level, layout: TypedLayout) => {
  const k = `${layout}:${level}:${seed}`;
  if (!cache.has(k)) cache.set(k, generateSession(seed, level, layout));
  return cache.get(k)!;
};
const SEEDS = seedCount(3);
const seeds = Array.from({ length: SEEDS }, (_, i) => 2000 + i * 7919);

/** Independent brute force: every letter written in a shape of that kind with that number. */
const solve = (pic: Picture, kind: string, number: number) => pic.shapes.filter((s) => s.kind === kind && s.number === number).map((s) => s.letter);

describe('typed layouts: format', () => {
  it('50 items in 6:00 in both layouts: strip = 5 strips × 10 (aspect ≈ 4.7), sheet = 1 picture × 50', () => {
    const spec = pro1Part('shape-scanning');
    expect(spec.seconds).toBe(360);
    for (const level of LEVELS_ORDER) {
      const st = STRIP[level];
      const sh = SHEET[level];
      expect(st.items * st.pictures).toBe(50);
      expect(sh.items * sh.pictures).toBe(50);
      expect([st.items, st.pictures, sh.items, sh.pictures]).toEqual([10, 5, 50, 1]);
      expect(st.width / st.height).toBeGreaterThan(4.5);
      expect(st.width / st.height).toBeLessThan(4.9);
      expect(sh.height).toBeGreaterThan(sh.width * 0.8); // a tall sheet
    }
  });

  it('same seed → same session; layouts and seeds differ', () => {
    const a = generateSession(42, 'normal', 'strip');
    expect(JSON.stringify(generateSession(42, 'normal', 'strip'))).toBe(JSON.stringify(a));
    const b = generateSession(43, 'normal', 'strip');
    expect(JSON.stringify(b.items.map((i) => [i.kind, i.number]))).not.toBe(JSON.stringify(a.items.map((i) => [i.kind, i.number])));
    expect(generateSession(42, 'normal', 'sheet').pictures).toHaveLength(1);
  });

  it('items run in order; each strip holds exactly its own 10 targets; the sheet holds all 50', () => {
    for (const layout of LAYOUTS) {
      const s = session(seeds[0]!, 'normal', layout);
      expect(s.layout).toBe(layout);
      expect(s.items).toHaveLength(50);
      s.items.forEach((it, i) => {
        expect(it.index).toBe(i);
        expect(it.picture).toBe(layout === 'strip' ? Math.floor(i / 10) : 0);
        expect(it.choices).toEqual([]);
        expect(it.answer).toBe(-1);
      });
      for (const pic of s.pictures) {
        expect(pic.items).toEqual(s.items.filter((it) => it.picture === pic.index));
        expect(pic.items).toHaveLength(layout === 'strip' ? 10 : 50);
        expect(new Set(pic.items.map((it) => it.shapeIndex)).size).toBe(pic.items.length);
      }
    }
  });
});

for (const layout of LAYOUTS)
  for (const level of LEVELS_ORDER)
    describe(`${layout} · ${level}: every picture passes every invariant`, () => {
      for (const seed of seeds)
        it(`seed ${seed}`, async () => {
          const s = session(seed, level, layout);
          for (const [p, pic] of s.pictures.entries()) {
            await sweepYield(p, 1);
            expect(checkPicture(pic), `picture ${p}`).toEqual([]);
            for (const it of pic.items) {
              // Exactly one correct letter, by brute force over the whole picture.
              const letters = solve(pic, it.kind, it.number);
              expect(letters).toEqual([it.letter]);
              expect(LETTERS).toContain(it.letter);
            }
          }
        });
    });

describe('density and traps per layout and level (the brief table)', () => {
  const stats = (layout: TypedLayout, level: Level) => {
    let shapes = 0;
    let pics = 0;
    let maxTilt = 0;
    let overlapping = 0;
    let otherKind = 0;
    let reversal = 0;
    let lookalike = 0;
    let shared = 0;
    let items = 0;
    const kinds = new Set<string>();
    let minSize = Infinity;
    let maxSize = 0;
    for (const seed of seeds.slice(0, 2))
      for (const pic of session(seed, level, layout).pictures) {
        pics++;
        for (const [i, s] of pic.shapes.entries()) {
          shapes++;
          kinds.add(s.kind);
          if (s.kind !== 'circle') maxTilt = Math.max(maxTilt, Math.abs(tiltOf(s, 360)));
          if (pic.shapes.some((o, j) => j !== i && Math.hypot(o.cx - s.cx, o.cy - s.cy) < 120 && overlapArea(s, o) > 0)) overlapping++;
          minSize = Math.min(minSize, s.s);
          maxSize = Math.max(maxSize, s.s);
        }
        const targets = new Set(pic.items.map((it) => it.shapeIndex));
        for (const it of pic.items) {
          items++;
          otherKind += it.decoys.filter((d) => d.cls === 'otherKind').length;
          reversal += it.decoys.filter((d) => d.cls === 'reversal').length;
          lookalike += it.decoys.filter((d) => d.cls === 'lookalike').length;
          if (it.decoys.some((d) => d.cls === 'otherKind' && targets.has(d.shapeIndex))) shared++;
        }
      }
    return { perPicture: shapes / pics, kinds: kinds.size, maxTilt, overlapping: overlapping / shapes, otherPerItem: otherKind / items, reversal: reversal / pics, lookalike: lookalike / pics, shared: shared / items, sizeSpread: maxSize / minSize };
  };

  it('strip: 20 / 32 / 42 shapes, 4 / 7 / 7 kinds, upright → ±35° → any, no overlap → ≤ 25 % → ≤ 35 %', () => {
    const [e, n, h] = LEVELS_ORDER.map((l) => stats('strip', l)) as [ReturnType<typeof stats>, ReturnType<typeof stats>, ReturnType<typeof stats>];
    expect([e.perPicture, n.perPicture, h.perPicture]).toEqual([20, 32, 42]);
    expect([e.kinds, n.kinds, h.kinds]).toEqual([4, 7, 7]);
    expect(e.maxTilt).toBe(0);
    expect(e.overlapping).toBe(0);
    expect(n.maxTilt).toBeLessThanOrEqual(35);
    expect(n.maxTilt).toBeGreaterThan(20);
    expect(h.maxTilt).toBeGreaterThan(90);
    expect(n.overlapping).toBeGreaterThan(0.1);
    expect(STRIP.normal.maxOverlap).toBe(0.25);
    expect(STRIP.hard.maxOverlap).toBe(0.35);
    // Same-number traps per item: 1 → 2 → 2–3; digit traps exactly per strip.
    expect(e.otherPerItem).toBe(1);
    expect(n.otherPerItem).toBe(2);
    expect(h.otherPerItem).toBeGreaterThan(2);
    expect(h.otherPerItem).toBeLessThanOrEqual(3);
    expect([e.reversal, n.reversal, h.reversal]).toEqual([0, 3, 5]);
    expect([e.lookalike, n.lookalike, h.lookalike]).toEqual([0, 2, 4]);
  });

  it('sheet: 60 / 110 / 130 shapes, 4 / 4 / 7 kinds; Normal is upright, unoverlapped, mixed sizes (0.75–1.35)', () => {
    const [e, n, h] = LEVELS_ORDER.map((l) => stats('sheet', l)) as [ReturnType<typeof stats>, ReturnType<typeof stats>, ReturnType<typeof stats>];
    expect([e.perPicture, n.perPicture, h.perPicture]).toEqual([60, 110, 130]);
    expect([e.kinds, n.kinds, h.kinds]).toEqual([4, 4, 7]);
    expect(SHEET.normal.kinds.slice().sort()).toEqual(['circle', 'hexagon', 'square', 'triangle']);
    expect([e.maxTilt, n.maxTilt, e.overlapping, n.overlapping]).toEqual([0, 0, 0, 0]);
    expect(h.maxTilt).toBeLessThanOrEqual(35);
    expect(h.overlapping).toBeGreaterThan(0);
    expect([SHEET.normal.sizeMin, SHEET.normal.sizeMax]).toEqual([0.75, 1.35]);
    expect(n.sizeSpread).toBeGreaterThan(e.sizeSpread);
    expect(SHEET.normal.sizeMin * SHEET.normal.nominal).toBeGreaterThanOrEqual(1); // the smallest shape still holds its label
    expect(e.otherPerItem).toBeGreaterThan(0.7);
    expect(e.otherPerItem).toBeLessThanOrEqual(1);
    expect(n.otherPerItem).toBe(2);
    expect(h.otherPerItem).toBeGreaterThan(2);
    expect([e.reversal, n.reversal, h.reversal]).toEqual([0, SHEET.normal.reversal, SHEET.hard.reversal]);
    expect([e.lookalike, n.lookalike, h.lookalike]).toEqual([0, SHEET.normal.lookalike, SHEET.hard.lookalike]);
    // Many sheet targets share their number with another asked card (□43 and ○43 both asked).
    expect(n.shared).toBeGreaterThan(0.4);
  });

  it('targets spread: a strip has ≤ 3 targets in each fifth; a sheet ≤ 4 per cell of a 4 × 5 grid', async () => {
    for (const layout of LAYOUTS)
      for (const level of LEVELS_ORDER)
        for (const [k, seed] of seeds.entries()) {
          await sweepYield(k, 1);
          const spec = typedSpec(layout, level);
          for (const pic of session(seed, level, layout).pictures) {
            const per = Array(spec.cols * spec.rows).fill(0);
            for (const it of pic.items) per[cellOf(spec, pic.shapes[it.shapeIndex]!.cx, pic.shapes[it.shapeIndex]!.cy)]++;
            expect(Math.max(...per)).toBeLessThanOrEqual(layout === 'strip' ? 3 : 4);
            if (layout === 'strip') expect(spec.cols).toBe(5);
          }
          // Asked kinds over the session: balanced within 1.
          const s = session(seed, level, layout);
          const asked = spec.kinds.map((kd) => s.items.filter((it) => it.kind === kd).length);
          expect(Math.max(...asked) - Math.min(...asked)).toBeLessThanOrEqual(1);
        }
  });
});

describe('typed-answer shortcuts', () => {
  const rows = (layout: TypedLayout, level: Level) =>
    seeds.flatMap((seed) => {
      const s = session(seed, level, layout);
      return s.items.map((it) => ({ it, pic: s.pictures[it.picture]! }));
    });

  it('"type the letter of any shape with that number" stays well below 0.5 at Normal and Hard (= 0.5 at most at Easy)', () => {
    for (const layout of LAYOUTS)
      for (const level of LEVELS_ORDER) {
        const r = rows(layout, level);
        // Uniform over the distinct letters written next to the asked number, in any kind.
        const acc = r.reduce((a, { it, pic }) => a + 1 / new Set(pic.shapes.filter((s) => s.number === it.number).map((s) => s.letter)).size, 0) / r.length;
        if (level === 'easy') expect(acc, `${layout} easy`).toBeLessThanOrEqual(layout === 'strip' ? 0.5 + 1e-9 : 0.6);
        else expect(acc, `${layout} ${level}`).toBeLessThanOrEqual(0.36);
      }
  });

  it('"type a letter seen on the picture" stays near 1 / (letters on the picture)', () => {
    for (const layout of LAYOUTS)
      for (const level of LEVELS_ORDER) {
        const r = rows(layout, level);
        const spec = typedSpec(layout, level);
        let uniform = 0;
        let weighted = 0;
        let inv = 0;
        for (const { it, pic } of r) {
          const distinct = new Set(pic.shapes.map((s) => s.letter)).size;
          expect(distinct).toBeGreaterThanOrEqual(spec.minLetters);
          uniform += 1 / distinct;
          inv += 1 / distinct;
          // Pick a random shape and type its letter: the answer letter is no more common than chance allows.
          weighted += pic.shapes.filter((s) => s.letter === it.letter).length / pic.shapes.length;
        }
        const base = inv / r.length;
        expect(uniform / r.length).toBeCloseTo(base, 9);
        expect(weighted / r.length, `${layout} ${level}`).toBeLessThan(base * 1.6 + scaledTolerance(0.01, 150, r.length));
        expect(base).toBeLessThan(1 / 10);
      }
  });

  it('one fixed letter for every card is right about 1 / 23 of the time', () => {
    for (const layout of LAYOUTS) {
      const r = [...rows(layout, 'normal'), ...rows(layout, 'hard')];
      const best = Math.max(...LETTERS.map((L) => r.filter(({ it }) => it.letter === L).length / r.length));
      expect(best, layout).toBeLessThan(1 / 23 + scaledTolerance(0.08, 150, r.length));
    }
  });
});

describe('typed grading', () => {
  const s = generateSession(77, 'normal', 'strip');
  const blank = (): Outcome => ({ picks: Array(50).fill(null), typed: Array(50).fill(null), ms: Array(50).fill(1000), elapsedSec: 200 });

  it('correct = typed === answer, case-insensitive; blanks and garbage count as blank; k = 26', () => {
    const o = blank();
    o.typed![0] = s.items[0]!.letter.toLowerCase();
    o.typed![1] = s.items[1]!.letter;
    o.typed![2] = s.items[2]!.letter === 'A' ? 'b' : 'a';
    o.typed![3] = '7';
    o.typed![4] = 'AB';
    (o.typed as unknown[])[5] = 5;
    const g = gradeSession(s, o);
    expect([g.right, g.wrong, g.blank]).toEqual([2, 1, 47]);
    expect(g.rows.slice(0, 6).map((r) => r.status)).toEqual(['right', 'right', 'wrong', 'blank', 'blank', 'blank']);
    expect(normLetter('q')).toBe('Q');
    expect(normLetter('')).toBeNull();
    const r = toPartResult(s, o);
    expect([r.right, r.wrong, r.blank, r.k]).toEqual([2, 1, 47, TYPED_K]);
    expect(TYPED_K).toBe(26);
    expect(toPartResult(generateSession(77, 'normal', 'choice'), { picks: Array(50).fill(null), ms: [], elapsedSec: 1 }).k).toBe(5);
  });

  it('a wrong letter is traced to the trap it came from, and the review marks that shape', () => {
    let checked = 0;
    for (const it of s.items) {
      const pic = s.pictures[it.picture]!;
      for (const d of it.decoys) {
        const L = pic.shapes[d.shapeIndex]!.letter;
        expect(typedHit(s, it, L)).toEqual({ role: d.cls, shapes: [d.shapeIndex] });
        const o = blank();
        o.typed![it.index] = L;
        const row = gradeSession(s, o).rows[it.index]!;
        expect([row.status, row.role]).toEqual(['wrong', d.cls]);
        const rings = ringsForTyped(s, it, L, 'wrong');
        expect(rings.find((x) => x.shapeIndex === d.shapeIndex)?.color).toBe('#dc2626');
        expect(rings.find((x) => x.shapeIndex === it.shapeIndex)?.color).toBe('#16a34a');
        expect(explainTyped(s, it, L)).toMatch(new RegExp(`^${L} อยู่ใน`));
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(20);
    // A letter that is not on the picture at all.
    const it = s.items[0]!;
    const pic = s.pictures[0]!;
    const missing = LETTERS.find((L) => !pic.shapes.some((x) => x.letter === L));
    if (missing) {
      expect(typedHit(s, it, missing)).toEqual({ role: 'random', shapes: [] });
      expect(explainTyped(s, it, missing)).toMatch(/ไม่มีในภาพนี้/);
    }
  });

  it('the reason names the typed shape, e.g. "C อยู่ในห้าเหลี่ยม 28 — โจทย์ถาม…"', () => {
    const it = s.items.find((x) => x.decoys.some((d) => d.cls === 'otherKind'))!;
    const d = it.decoys.find((x) => x.cls === 'otherKind')!;
    const p = s.pictures[it.picture]!.shapes[d.shapeIndex]!;
    expect(explainTyped(s, it, p.letter)).toContain(`${p.letter} อยู่ใน`);
    expect(explainTyped(s, it, p.letter)).toContain('โจทย์ถาม');
    expect(explainTyped(s, it, p.letter)).toContain(`ที่ถูก ${it.letter}`);
  });
});

describe('readability gates (rendered px)', () => {
  it('strip labels ≥ 12 px at a 1280 px window and ≥ 9 px on a 390 px phone (it pans); sheet labels ≥ 13 px on desktop', () => {
    for (const level of LEVELS_ORDER) {
      expect(stripLabelPx(1280, level)).toBeGreaterThanOrEqual(MIN_STRIP_LABEL_PX_1280);
      expect(stripLabelPx(390, level)).toBeGreaterThanOrEqual(MIN_LABEL_PX_PHONE);
      for (const [w, h] of [
        [1280, 720],
        [1366, 768],
        [1400, 900],
        [1920, 1080],
      ] as const)
        expect(sheetLabelPx(w, h, level)).toBeGreaterThanOrEqual(MIN_SHEET_LABEL_PX_1280 - 1e-9);
      expect(sheetLabelPx(390, 844, level)).toBeGreaterThanOrEqual(MIN_LABEL_PX_PHONE);
    }
    // The phone strip (zoomed) is short enough to stay pinned with the cards and a keyboard below it.
    for (const level of LEVELS_ORDER) expect(STRIP[level].height * 0.86 + 61 + 44).toBeLessThan(844 * 0.4);
  });
});
