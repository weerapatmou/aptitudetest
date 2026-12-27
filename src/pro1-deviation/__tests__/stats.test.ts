import { describe, expect, it } from 'vitest';
import { generateSheet } from '../generate';
import { describeEdit, reviewStats, rowLesson, verdict } from '../stats';

describe('review statistics', () => {
  const sheet = generateSheet(321, 'normal', 47);
  const items = sheet.items;

  it('splits answered rows into right / under / over and attributes errors of under-counted rows', () => {
    const answers = items.map((it, i) => (i % 4 === 0 ? null : i % 4 === 1 ? it.answer : i % 4 === 2 ? Math.max(0, it.answer - 1) : Math.min(4, it.answer + 1)));
    const s = reviewStats(items, answers);
    expect(s.right + s.under + s.over + s.blank).toBe(items.length);
    expect(s.blank).toBe(answers.filter((a) => a === null).length);
    const under = items.filter((it, i) => answers[i] !== null && answers[i]! < it.answer);
    expect(s.under).toBe(under.length);
    expect(s.types.reduce((t, x) => t + x.inUnder, 0)).toBe(under.reduce((t, it) => t + it.edits.length, 0));
    expect(s.fields.name.seen + s.fields.number.seen).toBe(s.types.reduce((t, x) => t + x.seen, 0));
  });

  it('verdicts and lessons', () => {
    const it2 = items.find((x) => x.answer === 2)!;
    expect(verdict(it2, 2)).toBe('right');
    expect(verdict(it2, 1)).toBe('under');
    expect(verdict(it2, 3)).toBe('over');
    expect(verdict(it2, null)).toBe('blank');
    expect(rowLesson(it2, 1)).toContain('นับขาด 1');
    expect(rowLesson(it2, 4)).toContain('นับเกิน 2');
    const it0 = items.find((x) => x.answer === 0)!;
    expect(rowLesson(it0, 0)).toContain('ไม่มีจุดผิด');
    for (const it of items) for (const e of it.edits) expect(describeEdit(e)).toMatch(/^(แทนที่|หาย|เกิน|สลับ) /);
  });
});
