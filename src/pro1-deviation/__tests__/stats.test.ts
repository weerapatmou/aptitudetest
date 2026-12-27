import { describe, expect, it } from 'vitest';
import { generateSheet } from '../generate';
import { describeEdit, keyLabel, reviewStats, rowLesson, verdict } from '../stats';
import { choiceOf } from '../types';
import { resultOf } from '..';

describe('review statistics', () => {
  const sheet = generateSheet(321, 'normal', 47);
  const items = sheet.items;
  const right = (i: number) => choiceOf(items[i]!.answer, 'cbt');

  it('splits answered rows into right / under / over and attributes errors of under-counted rows', () => {
    const answers = items.map((_, i) => (i % 4 === 0 ? null : i % 4 === 1 ? right(i) : i % 4 === 2 ? Math.max(0, right(i) - 1) : Math.min(4, right(i) + 1)));
    const s = reviewStats(items, answers, 'cbt');
    expect(s.right + s.under + s.over + s.blank).toBe(items.length);
    expect(s.blank).toBe(answers.filter((a) => a === null).length);
    const under = items.filter((_, i) => answers[i] !== null && answers[i]! < right(i));
    expect(s.under).toBe(under.length);
    expect(s.types.reduce((t, x) => t + x.inUnder, 0)).toBe(under.reduce((t, it) => t + it.edits.length, 0));
    expect(s.fields.name.seen + s.fields.number.seen).toBe(s.types.reduce((t, x) => t + x.seen, 0));
  });

  it('verdicts and lessons on letters; the top letter covers 4+ (CBT) and 5+ (paper)', () => {
    const it2 = items.find((x) => x.answer === 2)!;
    expect(verdict(it2, 2, 'cbt')).toBe('right');
    expect(verdict(it2, 1, 'cbt')).toBe('under');
    expect(verdict(it2, 3, 'cbt')).toBe('over');
    expect(verdict(it2, null, 'cbt')).toBe('blank');
    expect(rowLesson(it2, 1, 'cbt')).toContain('นับขาด');
    expect(rowLesson(it2, 4, 'cbt')).toContain('นับเกิน');
    expect(keyLabel(it2, 'cbt')).toBe('C (2 จุด)');
    const it5 = items.find((x) => x.answer === 5)!;
    expect(verdict(it5, 4, 'cbt')).toBe('right'); // E = 4 or more
    expect(keyLabel(it5, 'cbt')).toBe('E (5 จุด = 4 ขึ้นไป)');
    expect(verdict(it5, 5, 'paper')).toBe('right'); // F = 5 or more
    expect(verdict(it5, 4, 'paper')).toBe('under');
    const it0 = items.find((x) => x.answer === 0)!;
    expect(rowLesson(it0, 0, 'cbt')).toContain('ไม่มีจุดผิด');
    for (const it of items) for (const e of it.edits) expect(describeEdit(e)).toMatch(/^(แทนที่|หาย|เกิน|สลับ) /);
  });

  it('PartResult carries k = 5 on the computer scale and k = 6 on paper', () => {
    const blank = items.map(() => null);
    expect(resultOf(sheet, blank, [], 10).k).toBe(5);
    const paper = generateSheet(321, 'normal', 47, 'paper');
    const r = resultOf(paper, paper.items.map((it) => choiceOf(it.answer, 'paper')), [], 10);
    expect(r.k).toBe(6);
    expect(r.right).toBe(47);
    expect(r.extra?.scale).toBe('paper');
  });
});
