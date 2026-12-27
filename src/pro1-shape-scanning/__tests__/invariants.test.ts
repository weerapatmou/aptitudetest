import { describe, expect, it } from 'vitest';
import { seedCount, sweepYield } from '@/shared/testing/seeds';
import { pro1Part } from '@/pro1';
import { generateSession } from '../generate';
import { LETTERS } from '../generate/letters';
import { CHOICES, ITEMS_PER_PAGE, LEVELS, NUM_FS, PAGES, SESSION_ITEMS, pageSize } from '../difficulty';
import { checkPage, phoneReadability } from '../verify';
import { DECOY_CLASSES, LEVELS_ORDER, SHAPE_KINDS, type Level, type Session } from '../types';

const N = seedCount(4);
const seeds = (level: Level) => Array.from({ length: N }, (_, i) => 1000 + i * 7919 + level.length * 31);

/** Sessions are cached per level so the statistical tests share the sweep. */
const cache = new Map<Level, Session[]>();
async function sessions(level: Level): Promise<Session[]> {
  if (!cache.has(level)) {
    const out: Session[] = [];
    for (const [i, s] of seeds(level).entries()) {
      out.push(generateSession(s, level));
      await sweepYield(i, 2);
    }
    cache.set(level, out);
  }
  return cache.get(level)!;
}

describe('Pro 1 Shape Scanning — session shape', () => {
  it('the real part: 40 items, 6 min, no skipping', () => {
    const p = pro1Part('shape-scanning');
    expect(p.items).toBe(SESSION_ITEMS);
    expect(p.seconds).toBe(360);
    expect(p.noSkip).toBe(true);
    expect(PAGES * ITEMS_PER_PAGE).toBe(40);
  });

  it('a seed always replays the same session', () => {
    const a = generateSession(4242, 'normal');
    const b = generateSession(4242, 'normal');
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(JSON.stringify(generateSession(4243, 'normal').items.map((i) => i.number))).not.toBe(JSON.stringify(a.items.map((i) => i.number)));
  });
});

describe.each(LEVELS_ORDER)('Pro 1 Shape Scanning — invariants (%s)', (level) => {
  it(`every page passes checkPage (${N} sessions)`, { timeout: 120_000 }, async () => {
    for (const s of await sessions(level)) {
      expect(s.items).toHaveLength(SESSION_ITEMS);
      expect(s.pages).toHaveLength(PAGES);
      for (const p of s.pages) expect(checkPage(p)).toEqual([]);
    }
  });

  it('the target (shape, number) is on its page exactly once; no two targets of a page share a number', async () => {
    for (const s of await sessions(level))
      for (const p of s.pages) {
        expect(new Set(p.items.map((i) => i.number)).size).toBe(ITEMS_PER_PAGE);
        for (const it of p.items) expect(p.cells.filter((c) => c.kind === it.kind && c.number === it.number)).toHaveLength(1);
      }
  });

  it('every trap class is on the page at exactly the configured rate, and a chosen trap is a visible choice', async () => {
    for (const s of await sessions(level))
      for (const p of s.pages) {
        for (const cls of DECOY_CLASSES) expect(p.items.filter((i) => i.decoys.some((d) => d.cls === cls)).length).toBe(LEVELS[level].decoys[cls]);
        for (const it of p.items) {
          for (const d of it.decoys) expect(p.cells[d.cellIndex]!.letter).not.toBe(p.cells[it.cellIndex]!.letter);
          if (it.decoys.length) expect(it.choices.some((c) => c.role !== 'target' && c.role !== 'random' && c.role !== 'neighbour')).toBe(true);
        }
      }
  });

  it('each shape is the target 10 times in a session', async () => {
    for (const s of await sessions(level)) for (const k of SHAPE_KINDS) expect(s.items.filter((i) => i.kind === k)).toHaveLength(10);
  });

  it('readable at 390 px and on a 1400×900 desktop', async () => {
    for (const s of await sessions(level))
      for (const p of s.pages) {
        const ph = phoneReadability(p);
        expect(ph.ok, JSON.stringify(ph)).toBe(true);
        // Desktop: the page is drawn at min(860, 900 − 160) px tall.
        const desk = Math.min(860, 900 - 160) / p.height;
        expect(NUM_FS * desk).toBeGreaterThanOrEqual(16);
      }
  });
});

describe('Pro 1 Shape Scanning — no shortcuts', () => {
  it('the answer sits in each of the 5 positions exactly twice per page', async () => {
    for (const level of LEVELS_ORDER)
      for (const s of await sessions(level))
        for (const p of s.pages) {
          const pos = Array(CHOICES).fill(0);
          for (const it of p.items) pos[it.answer]++;
          expect(pos).toEqual(Array(CHOICES).fill(2));
        }
  });

  it('letters on the page are uniform', async () => {
    const counts = new Map(LETTERS.map((l) => [l, 0]));
    let total = 0;
    for (const level of LEVELS_ORDER) for (const s of await sessions(level)) for (const p of s.pages) for (const c of p.cells) (counts.set(c.letter, counts.get(c.letter)! + 1), total++);
    const mean = total / LETTERS.length;
    for (const [l, n] of counts) expect(Math.abs(n - mean), `${l}: ${n} vs ${mean.toFixed(0)}`).toBeLessThan(5 * Math.sqrt(mean));
  });

  it('the answer letter is not the alphabetically first/last choice more than chance', async () => {
    const rank = Array(CHOICES).fill(0);
    let n = 0;
    for (const level of LEVELS_ORDER)
      for (const s of await sessions(level))
        for (const it of s.items) {
          const sorted = it.choices.map((c) => c.letter).sort();
          rank[sorted.indexOf(it.choices[it.answer]!.letter)]++;
          n++;
        }
    for (const r of rank) expect(Math.abs(r / n - 1 / CHOICES)).toBeLessThan(0.08 + 0.6 / Math.sqrt(n));
  });

  it('how often a letter appears on the page does not give the answer away', async () => {
    let uniqueMax = 0;
    let uniqueMin = 0;
    let n = 0;
    for (const level of LEVELS_ORDER)
      for (const s of await sessions(level))
        for (const it of s.items) {
          const page = s.pages[it.page]!;
          const freq = it.choices.map((c) => page.cells.filter((x) => x.letter === c.letter).length);
          const a = freq[it.answer]!;
          if (freq.every((f, k) => k === it.answer || f < a)) uniqueMax++;
          if (freq.every((f, k) => k === it.answer || f > a)) uniqueMin++;
          n++;
        }
    expect(uniqueMax / n).toBeLessThan(0.3);
    expect(uniqueMin / n).toBeLessThan(0.3);
  });

  it('targets are spread over the whole page (no "look at the top" shortcut)', async () => {
    for (const level of LEVELS_ORDER) {
      let top = 0;
      let left = 0;
      let n = 0;
      for (const s of await sessions(level))
        for (const it of s.items) {
          const p = s.pages[it.page]!;
          const c = p.cells[it.cellIndex]!;
          if (c.cy < p.height / 2) top++;
          if (c.cx < p.width / 2) left++;
          n++;
        }
      expect(Math.abs(top / n - 0.5)).toBeLessThan(0.1 + 1 / Math.sqrt(n));
      expect(Math.abs(left / n - 0.5)).toBeLessThan(0.1 + 1 / Math.sqrt(n));
    }
  });

  it('a target number in another shape is usually there, so the shape must be checked', async () => {
    for (const level of LEVELS_ORDER) {
      for (const s of await sessions(level))
        for (const p of s.pages) {
          const withOther = p.items.filter((it) => p.cells.some((c) => c.number === it.number && c.kind !== it.kind)).length;
          expect(withOther).toBe(LEVELS[level].decoys.otherShape);
        }
    }
  });
});

describe('Pro 1 Shape Scanning — levels differ along the skill', () => {
  it('Easy < Normal < Hard in density, rotation and traps', async () => {
    const stat = async (level: Level) => {
      const ss = await sessions(level);
      const cells = ss.flatMap((s) => s.pages.flatMap((p) => p.cells));
      const items = ss.flatMap((s) => s.items);
      return {
        perPage: ss[0]!.pages[0]!.cells.length,
        maxRot: Math.max(...cells.map((c) => Math.min(Math.abs(c.rot) % 360, 360 - (Math.abs(c.rot) % 360)))),
        rotated: cells.filter((c) => c.kind !== 'circle' && c.rot !== 0).length / cells.length,
        traps: items.reduce((a, i) => a + i.decoys.length, 0) / items.length,
        sameShapeTraps: items.reduce((a, i) => a + i.decoys.filter((d) => d.cls !== 'otherShape').length, 0) / items.length,
        area: pageSize(level).width * pageSize(level).height,
      };
    };
    const e = await stat('easy');
    const n = await stat('normal');
    const h = await stat('hard');
    expect(e.perPage).toBe(70);
    expect(n.perPage).toBeGreaterThanOrEqual(100);
    expect(n.perPage).toBeLessThanOrEqual(120);
    expect(h.perPage).toBeGreaterThan(n.perPage);
    expect(e.perPage / e.area).toBeLessThan(n.perPage / n.area);
    expect(n.perPage / n.area).toBeLessThan(h.perPage / h.area);
    expect(e.rotated).toBe(0);
    expect(n.rotated).toBeGreaterThan(0.5);
    expect(n.maxRot).toBeLessThanOrEqual(30);
    expect(h.maxRot).toBeGreaterThan(60);
    expect(e.traps).toBeLessThan(n.traps);
    expect(n.traps).toBeLessThan(h.traps);
    expect(e.sameShapeTraps).toBeLessThan(n.sameShapeTraps);
    expect(n.sameShapeTraps).toBeLessThan(h.sameShapeTraps);
  });
});
