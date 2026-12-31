import { describe, expect, it } from 'vitest';
import { makeProblem } from '../generate';
import { makeRng } from '@/rotation-puzzle/generate/rng';

const evalText = (t: string) => Function(`return ${t.replace(/×/g, '*').replace(/−/g, '-')}`)() as number;

describe('Math Problem', () => {
  it('plain mode is 2-digit × 2-digit', () => {
    const rng = makeRng(1);
    for (let i = 0; i < 300; i++) {
      const p = makeProblem(rng, { plusMinus: false, ez: false });
      expect(/^\d\d × \d\d$/.test(p.text)).toBe(true);
      expect(p.answer).toBe(evalText(p.text));
    }
  });

  it('± mode adds or takes away a number and never goes negative', () => {
    const rng = makeRng(2);
    for (let i = 0; i < 300; i++) {
      const p = makeProblem(rng, { plusMinus: true, ez: false });
      expect(/^\d\d × \d\d [+−] \d+$/.test(p.text)).toBe(true);
      expect(p.answer).toBe(evalText(p.text));
      expect(p.answer).toBeGreaterThanOrEqual(0);
    }
  });

  it('EZ mode is (a ± b) × c with c a multiple of 10, read with "then" in both languages', () => {
    const rng = makeRng(3);
    for (let i = 0; i < 300; i++) {
      const p = makeProblem(rng, { plusMinus: false, ez: true });
      const m = /^\((\d+) ([+−]) (\d+)\) × (\d+)$/.exec(p.text)!;
      expect(m).not.toBeNull();
      expect(Number(m[4]) % 10).toBe(0);
      expect(p.answer).toBe(evalText(p.text));
      expect(p.answer).toBeGreaterThan(0);
      expect(p.spoken.en).toContain(', then');
      expect(p.spoken.th).toContain('แล้ว');
      expect(p.spoken.th).not.toContain('then');
    }
  });
});
