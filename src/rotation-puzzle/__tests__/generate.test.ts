import { describe, it, expect } from 'vitest';
import { generatePuzzle, generateSession, signatureOf, formatTurn } from '../generate';
import { LEVELS } from '../difficulty';
import { LEVEL_IDS, type Level, type Puzzle } from '../model';
import { isAsymmetric, chiralityMargin, isSimpleRegion, bounds } from '../generate/poly';
import { seedCount } from '@/shared/testing/seeds';

const N = seedCount(16);
const CHUNK = 8;

function sweep(level: Level, check: (p: Puzzle) => void) {
  for (let start = 0; start < N; start += CHUNK)
    it(`${level} seeds ${start}–${Math.min(N, start + CHUNK) - 1}`, () => {
      for (let s = start; s < Math.min(N, start + CHUNK); s++) check(generatePuzzle(level, 1000 + s * 7919));
    });
}

describe('determinism and sessions', () => {
  it('the same seed replays the same item', () => {
    for (const level of LEVEL_IDS) expect(JSON.stringify(generatePuzzle(level, 4242))).toBe(JSON.stringify(generatePuzzle(level, 4242)));
  });

  it('a session is deterministic per seed and has distinct figures', () => {
    for (const difficulty of [...LEVEL_IDS, 'mixed'] as const) {
      const a = generateSession({ count: 6, difficulty }, 777);
      const b = generateSession({ count: 6, difficulty }, 777);
      expect(a.map(signatureOf)).toEqual(b.map(signatureOf));
      expect(new Set(a.map(signatureOf)).size).toBe(6);
      expect(new Set(a.map((p) => p.id)).size).toBe(6);
    }
  });

  it('mixed sessions draw from every level', () => {
    const levels = new Set(generateSession({ count: 30, difficulty: 'mixed' }, 31).map((p) => p.level));
    expect(levels.size).toBe(4);
  });

  it('formats turns with a direction', () => {
    expect(formatTurn(72.4)).toBe('72° ทวนเข็มนาฬิกา');
    expect(formatTurn(-105.6)).toBe('106° ตามเข็มนาฬิกา');
  });
});

describe.each(LEVEL_IDS)('level spec — %s', (level) => {
  const spec = LEVELS[level];
  sweep(level, (p) => {
    const R = p.reference;
    expect(p.level).toBe(level);
    expect(spec.cells).toContain(R.cells.length);
    expect(R.marks).toHaveLength(spec.marks);
    expect(isSimpleRegion(R.cells)).toBe(true);
    // No rotational symmetry and no mirror line: the turn is unique and the mirror is a different figure.
    expect(isAsymmetric(R.cells)).toBe(true);
    expect(chiralityMargin(R.cells)).toBeGreaterThanOrEqual(spec.mirrorMargin);
    const b = bounds(R.cells);
    expect(Math.max(b.w, b.h)).toBeLessThanOrEqual(spec.maxSide);
    // The level's distractor mix.
    const kinds = p.options.filter((o) => !o.isCorrect).map((o) => o.kind).sort();
    expect(kinds).toEqual([...spec.slots].sort());
    expect(p.options.filter((o) => o.display.mirrored)).toHaveLength(spec.slots.filter((s) => s !== 'variant').length);
    // Normal/Hard: the variant and the mirrored variant are one variant and its mirror image (balanced 2×2).
    if (spec.slots.includes('variant') && spec.slots.includes('mirror-variant')) {
      const v = p.options.find((o) => o.kind === 'variant')!;
      const mv = p.options.find((o) => o.kind === 'mirror-variant')!;
      expect(JSON.stringify(mv.base)).toBe(JSON.stringify(v.base));
    }
  });
});

describe('levels really differ', () => {
  const stats = (level: Level) => {
    const ps = Array.from({ length: seedCount(24) }, (_, s) => generatePuzzle(level, 50 + s * 31));
    const turns = ps.flatMap((p) => p.options.map((o) => Math.abs(o.turn)));
    const moves = ps.flatMap((p) => p.options.filter((o) => o.change).map((o) => Math.max(Math.abs(o.change!.from[0] - o.change!.to[0]), Math.abs(o.change!.from[1] - o.change!.to[1]))));
    return {
      cells: ps.reduce((s, p) => s + p.reference.cells.length, 0) / ps.length,
      meanTurn: turns.reduce((s, x) => s + x, 0) / turns.length,
      maxMove: Math.max(...moves),
      minMove: Math.min(...moves),
    };
  };
  it('more cells, larger turns, closer variants as the level rises', () => {
    const e = stats('easy');
    const n = stats('normal');
    const h = stats('hard');
    const x = stats('expert');
    expect(e.cells).toBeLessThan(n.cells);
    expect(n.cells).toBeLessThan(h.cells);
    expect(h.cells).toBeLessThan(x.cells);
    expect(e.meanTurn).toBeLessThan(n.meanTurn);
    expect(n.meanTurn).toBeLessThan(h.meanTurn);
    expect(e.minMove).toBeGreaterThanOrEqual(3);
    expect(n.minMove).toBeGreaterThanOrEqual(3);
    expect(h.maxMove).toBeLessThanOrEqual(2);
    expect(x.maxMove).toBeLessThanOrEqual(2);
  });
});
