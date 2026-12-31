import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, ladderLength, makeRound, normalizeRange, orderItems, NUMBER_LIMITS } from '../generate';
import type { Settings } from '../types';

const N = 400;

// Length-range tests use random lengths; adaptive (the default) is tested separately.
const cfg = (patch: Partial<Settings>): Settings => ({ ...DEFAULT_SETTINGS, adaptive: false, ...patch });

describe('makeRound — lengths', () => {
  it('numbers stay within the chosen range', () => {
    const s = cfg({ kind: 'numbers', numberRange: { min: 6, max: 8 } });
    for (let i = 0; i < N; i++) {
      const r = makeRound(s);
      expect(r.kind).toBe('numbers');
      expect(r.items.length).toBeGreaterThanOrEqual(6);
      expect(r.items.length).toBeLessThanOrEqual(8);
    }
  });

  it('words stay within the chosen range', () => {
    const s = cfg({ kind: 'words', wordRange: { min: 3, max: 6 } });
    const seen = new Set<number>();
    for (let i = 0; i < N; i++) {
      const r = makeRound(s);
      expect(r.kind).toBe('words');
      seen.add(r.items.length);
      expect(r.items.length).toBeGreaterThanOrEqual(3);
      expect(r.items.length).toBeLessThanOrEqual(6);
    }
    expect([...seen].sort()).toEqual([3, 4, 5, 6]);
  });

  it('clamps out-of-range settings to limits', () => {
    expect(normalizeRange({ min: 1, max: 99 }, NUMBER_LIMITS)).toEqual({ min: 3, max: 12 });
    expect(normalizeRange({ min: 9, max: 5 }, NUMBER_LIMITS)).toEqual({ min: 5, max: 9 });
  });

  it('adaptive level fixes the length, per (kind, order)', () => {
    const s = cfg({ kind: 'numbers', adaptive: true });
    const levels = {
      'numbers|forward': { level: 7, streak: 0 },
      'numbers|backward': { level: 5, streak: 0 },
      'numbers|asc': { level: 6, streak: 1 },
      'numbers|desc': { level: 4, streak: 0 },
    };
    const want = { forward: 7, backward: 5, asc: 6, desc: 4 } as const;
    for (let i = 0; i < 100; i++) {
      const r = makeRound(s, levels);
      expect(r.items.length).toBe(want[r.order]);
    }
  });

  it('adaptive is on by default and starts at 5 digits / 4 words', () => {
    expect(DEFAULT_SETTINGS.adaptive).toBe(true);
    for (let i = 0; i < 100; i++) {
      const r = makeRound({ ...DEFAULT_SETTINGS, kind: 'mixed' });
      expect(r.items.length).toBe(r.kind === 'numbers' ? 5 : 4);
    }
  });

  it('mixed produces both kinds', () => {
    const kinds = new Set(Array.from({ length: 100 }, () => makeRound(cfg({ kind: 'mixed' })).kind));
    expect(kinds).toEqual(new Set(['words', 'numbers']));
  });
});

describe('makeRound — orders', () => {
  it('only uses enabled number orders', () => {
    const s = cfg({ kind: 'numbers', numberOrders: { forward: false, backward: false, desc: true, asc: false } });
    for (let i = 0; i < 100; i++) expect(makeRound(s).order).toBe('desc');
  });

  it('words never get sorted orders', () => {
    const s = cfg({ kind: 'words' });
    for (let i = 0; i < N; i++) expect(['forward', 'backward']).toContain(makeRound(s).order);
  });

  it('falls back to forward when nothing is enabled', () => {
    const s = cfg({ kind: 'words', wordOrders: { forward: false, backward: false } });
    expect(makeRound(s).order).toBe('forward');
  });

  it('expected answer is correct for each order', () => {
    const items = ['4', '7', '2', '9', '0'];
    expect(orderItems(items, 'forward', 'numbers')).toEqual(['4', '7', '2', '9', '0']);
    expect(orderItems(items, 'backward', 'numbers')).toEqual(['0', '9', '2', '7', '4']);
    expect(orderItems(items, 'asc', 'numbers')).toEqual(['0', '2', '4', '7', '9']);
    expect(orderItems(items, 'desc', 'numbers')).toEqual(['9', '7', '4', '2', '0']);
    // Does not mutate input.
    expect(items).toEqual(['4', '7', '2', '9', '0']);
  });

  it('round.expected matches orderItems(round.items)', () => {
    const s = cfg({ kind: 'numbers' });
    for (let i = 0; i < N; i++) {
      const r = makeRound(s);
      expect(r.expected).toEqual(orderItems(r.items, r.order, r.kind));
    }
  });
});

describe('makeRound — items', () => {
  it('digits are 0–9, never 3+ times, never doubled back-to-back', () => {
    const s = cfg({ kind: 'numbers', numberRange: { min: 10, max: 10 } });
    for (let i = 0; i < N; i++) {
      const r = makeRound(s);
      const counts = new Map<string, number>();
      r.items.forEach((d, j) => {
        expect(d).toMatch(/^[0-9]$/);
        counts.set(d, (counts.get(d) ?? 0) + 1);
        if (j > 0) expect(d).not.toBe(r.items[j - 1]);
      });
      for (const c of counts.values()) expect(c).toBeLessThanOrEqual(2);
    }
  });

  it('words are distinct', () => {
    const s = cfg({ kind: 'words', wordRange: { min: 6, max: 6 } });
    for (let i = 0; i < N; i++) {
      const r = makeRound(s);
      expect(new Set(r.items).size).toBe(r.items.length);
    }
  });

  it('uses the custom word pool when large enough', () => {
    const words = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot'];
    const s = cfg({ kind: 'words', words, wordRange: { min: 4, max: 4 } });
    for (let i = 0; i < 50; i++) for (const w of makeRound(s).items) expect(words).toContain(w);
  });
});

describe('ladder mode (two sets per length, then one longer)', () => {
  it('steps up every two rounds from the range minimum and stops at the maximum', () => {
    const range = { min: 3, max: 5 };
    expect([0, 1, 2, 3, 4, 5, 6, 9].map((d) => ladderLength(range, d))).toEqual([3, 3, 4, 4, 5, 5, 5, 5]);
  });

  it('makeRound uses the ladder length, even when adaptive is also on', () => {
    const s = cfg({ kind: 'numbers', adaptive: true, ladder: true, numberRange: { min: 3, max: 12 } });
    expect(makeRound(s, {}, Math.random, 0).items).toHaveLength(3);
    expect(makeRound(s, {}, Math.random, 5).items).toHaveLength(5);
    expect(makeRound(s, {}, Math.random, 30).items).toHaveLength(12);
  });

  it('12-digit sequences still never repeat a digit back to back', () => {
    const s = cfg({ kind: 'numbers', numberRange: { min: 12, max: 12 } });
    for (let i = 0; i < 200; i++) {
      const r = makeRound(s);
      expect(r.items).toHaveLength(12);
      r.items.forEach((d, j) => j > 0 && expect(d).not.toBe(r.items[j - 1]));
    }
  });
});
