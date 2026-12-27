import { describe, expect, it } from 'vitest';
import { seedCount, sweepYield } from '@/shared/testing/seeds';
import type { Pro1Level } from '@/pro1';
import { TEMPLATES, article, factSentence, generateMemorySet, grammarIssues, passageText, verifyMemorySet } from '../generate';
import { paraSlots } from '../generate/passage';
import { isNumeric, toMin } from '../generate/groups';
import { MEMORY_LEVELS, WORD_TOLERANCE } from '../difficulty';
import type { MemorySet, MQuestion } from '../types';
import { memorySheetHtml } from '../exportPdf';
import { generateApproxSet } from '@/pro1-approximation/generate';

const LEVELS: Pro1Level[] = ['easy', 'normal', 'hard'];
const SEEDS = seedCount(12);

async function sweep(level: Pro1Level, perTemplate = SEEDS): Promise<MemorySet[]> {
  const out: MemorySet[] = [];
  let i = 0;
  for (const t of TEMPLATES) {
    for (let s = 1; s <= perTemplate; s++) {
      await sweepYield(i++, 5);
      out.push(generateMemorySet(level, s * 104729 + t.id.length, t.id));
    }
  }
  return out;
}

/** Numeric value of an option text, or null for words. */
function num(text: string): number | null {
  if (/^\d\d:\d\d$/.test(text)) return toMin(text);
  const m = text.replace(/,/g, '').match(/-?\d+(\.\d+)?/);
  return m && !/[A-Za-z]{2,}\s[A-Za-z]/.test(text) && !/^[A-Z]\d+$/.test(text) && !/^\d+[A-K]$/.test(text) && !/^TG /.test(text) ? Number(m[0]) : null;
}

describe('templates', () => {
  it('four templates; slots unique and each used exactly once; every paragraph has ≥ 2 facts', () => {
    expect(TEMPLATES.map((t) => t.id).sort()).toEqual(['news', 'notice', 'ops', 'trip']);
    for (const t of TEMPLATES) {
      const used = t.paras.flatMap((p) => paraSlots(p.text));
      expect(new Set(t.slots.map((s) => s.id)).size).toBe(t.slots.length);
      expect(used.sort()).toEqual(t.slots.map((s) => s.id).sort());
      for (const p of t.paras) expect(paraSlots(p.text).length, p.text).toBeGreaterThanOrEqual(2);
      expect(new Set(t.slots.map((s) => s.q)).size).toBe(t.slots.length);
      expect(t.paras.filter((p) => p.tier === 0)).toHaveLength(9);
      expect(t.paras.filter((p) => p.tier <= 1)).toHaveLength(11);
    }
  });

  it('about 30 slot facts at Normal (≈ Pro 1)', () => {
    for (const t of TEMPLATES) {
      const s = generateMemorySet('normal', 3, t.id);
      expect(s.passage.facts.length).toBeGreaterThanOrEqual(28);
      expect(s.passage.facts.length).toBeLessThanOrEqual(36);
    }
  });

  it('a / an follows the sound of the next word', () => {
    expect(article('orange')).toBe('an');
    expect(article('yellow')).toBe('a');
    expect(article('8')).toBe('an');
    expect(article('18')).toBe('an');
    expect(article('180')).toBe('a');
    expect(article('11,500')).toBe('an');
    expect(article('A350')).toBe('an');
    expect(article('B777')).toBe('a');
    expect(article('uniform')).toBe('a');
    expect(article('hour')).toBe('an');
    expect(grammarIssues('He saw a orange van.')).not.toHaveLength(0);
    expect(grammarIssues('He saw an red van.')).not.toHaveLength(0);
    expect(grammarIssues('He saw an orange van. it left.')).not.toHaveLength(0);
  });
});

describe.each(LEVELS)('memory passage · %s', (level) => {
  const spec = MEMORY_LEVELS[level];

  it('every set verifies: length, grammar, ≤ 2 per paragraph, one matching option, no stem leaks', async () => {
    const sets = await sweep(level);
    for (const s of sets) {
      expect(verifyMemorySet(s)).toBeNull();
      expect(s.questions).toHaveLength(spec.questions);
      expect(Math.abs(s.passage.words - spec.targetWords)).toBeLessThanOrEqual(spec.targetWords * WORD_TOLERANCE);
      expect(grammarIssues(passageText(s.passage))).toEqual([]);
      // Spread: every paragraph is asked about before any gets a second question.
      const per = new Map<number, number>();
      s.questions.forEach((q) => per.set(q.para, (per.get(q.para) ?? 0) + 1));
      expect(Math.max(...per.values())).toBeLessThanOrEqual(2);
      expect(per.size).toBe(Math.min(s.passage.paragraphs.length, spec.questions));
      for (const q of s.questions) {
        const f = s.passage.facts.find((x) => x.id === q.factId)!;
        expect(q.options[q.correctIndex]!.text).toBe(f.text);
        expect(q.options.filter((o) => o.text === f.text)).toHaveLength(1);
        expect(factSentence(s.passage, f.id)).toContain(f.text);
        expect(q.stem).not.toMatch(/\d/);
      }
    }
  });

  it('answer positions are balanced in every set', async () => {
    const sets = await sweep(level, Math.max(3, Math.round(SEEDS / 2)));
    for (const s of sets) {
      const counts = [0, 0, 0, 0];
      s.questions.forEach((q) => counts[q.correctIndex]++);
      expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
    }
  });

  it('no shortcut: rank, twin and centrality heuristics stay near chance', async () => {
    const sets = await sweep(level);
    const qs: MQuestion[] = sets.flatMap((s) => s.questions);
    const numeric = qs
      .map((q) => ({ q, v: q.options.map((o) => num(o.text)) }))
      .filter((x) => x.v.every((v) => v !== null)) as { q: MQuestion; v: number[] }[];
    expect(numeric.length).toBeGreaterThan(qs.length / 3);
    // Rank of the answer among the sorted values.
    const ranks = [0, 0, 0, 0];
    for (const { q, v } of numeric) ranks[v.filter((x) => x < v[q.correctIndex]!).length]++;
    for (const r of ranks) expect(r / numeric.length).toBeGreaterThan(0.12);
    for (const r of ranks) expect(r / numeric.length).toBeLessThan(0.38);
    // "Pick the one with a close twin" and "pick the most central".
    const twin = numeric.filter(({ q, v }) => {
      const nn = v.map((x, i) => Math.min(...v.filter((_, j) => j !== i).map((y) => Math.abs(y - x))));
      const best = Math.min(...nn);
      return nn.filter((d) => d === best).length === 1 && nn.indexOf(best) === q.correctIndex;
    }).length;
    const central = numeric.filter(({ q, v }) => {
      const sum = v.map((x) => v.reduce((s, y) => s + Math.abs(y - x), 0));
      return sum.indexOf(Math.min(...sum)) === q.correctIndex;
    }).length;
    expect(twin / numeric.length).toBeLessThan(0.36);
    expect(central / numeric.length).toBeLessThan(0.4);
    // Names: "pick the name that shares a part with another option".
    const names = qs.filter((q) => q.options.every((o) => /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(o.text)));
    if (names.length > 20) {
      const share = names.filter((q) => {
        const parts = q.options.map((o) => o.text.split(' '));
        const score = parts.map((p, i) => parts.filter((o, j) => j !== i && (o[0] === p[0] || o[1] === p[1])).length);
        const best = Math.max(...score);
        return best > 0 && score.filter((x) => x === best).length === 1 && score.indexOf(best) === q.correctIndex;
      }).length;
      expect(share / names.length).toBeLessThan(0.36);
    }
  });

  it('distractors are memory errors: passage values (swaps / intrusions) are common above Easy', async () => {
    const sets = await sweep(level);
    const qs = sets.flatMap((s) => s.questions);
    const withPassage = qs.filter((q) => q.options.some((o) => o.kind === 'swap' || o.kind === 'intrusion')).length / qs.length;
    if (level === 'easy') expect(withPassage).toBeGreaterThan(0.5);
    else expect(withPassage).toBeGreaterThan(0.7);
    // Easy wrong options that are not passage values are all far.
    if (level === 'easy') {
      const lookalikes = qs.flatMap((q) => q.options.filter((o) => o.kind === 'near' || o.kind === 'far'));
      expect(lookalikes.filter((o) => o.kind === 'far').length / lookalikes.length).toBeGreaterThan(0.95);
    }
  });

  it('is deterministic per seed', () => {
    const a = generateMemorySet(level, 4242);
    const b = generateMemorySet(level, 4242);
    expect(passageText(a.passage)).toBe(passageText(b.passage));
    expect(a.questions.map((q) => q.options.map((o) => o.text))).toEqual(b.questions.map((q) => q.options.map((o) => o.text)));
  });
});

describe('levels differ', () => {
  it('longer passages and closer look-alikes from Easy to Hard', async () => {
    const closeness = async (level: Pro1Level) => {
      const sets = await sweep(level, Math.max(3, Math.round(SEEDS / 2)));
      const words = sets.reduce((s, x) => s + x.passage.words, 0) / sets.length;
      // Time look-alikes (not in the passage): minutes to the nearest real
      // passage time they imitate. Far on Easy, 10–25 on Normal, 5–10 on Hard.
      const d: number[] = [];
      for (const s of sets) {
        const times = s.passage.facts.filter((f) => f.group === 'time').map((f) => Number(f.value));
        for (const q of s.questions) {
          if (!/^\d\d:\d\d$/.test(q.options[q.correctIndex]!.text)) continue;
          for (const o of q.options)
            if (o.kind === 'near' || o.kind === 'far') d.push(Math.min(...times.map((t) => Math.abs(t - toMin(o.text)))));
        }
      }
      return { words, time: d.reduce((s, x) => s + x, 0) / Math.max(1, d.length) };
    };
    const e = await closeness('easy');
    const n = await closeness('normal');
    const h = await closeness('hard');
    expect(e.words).toBeLessThan(n.words);
    expect(n.words).toBeLessThan(h.words);
    expect(e.time).toBeGreaterThan(n.time);
    expect(n.time).toBeGreaterThan(h.time);
    expect(MEMORY_LEVELS.hard.order).toBe('shuffled');
  });

  it('slot groups used for numbers are numeric', () => {
    expect(isNumeric('time')).toBe(true);
    expect(isNumeric('name')).toBe(false);
  });
});

describe('PDF', () => {
  it('prints the passage, the approximation sheet, the questions and both keys', () => {
    const s = generateMemorySet('normal', 9);
    const html = memorySheetHtml(s, generateApproxSet('normal', 9, 10));
    expect(html).toContain(s.passage.title);
    expect(html).toContain('APPROXIMATION');
    expect(html).toContain('ANSWER KEY');
    expect(html).toContain('APPROXIMATION KEY');
    expect((html.match(/<b>Q\d+\.<\/b>/g) ?? []).length).toBe(20);
  });
});
