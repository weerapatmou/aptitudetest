import { describe, expect, it } from 'vitest';
import { generateBoard } from '../generate';
import { parsePair } from '../parse';
import { boardScore, enterPair, initialRun, removePair } from '../session';
import { LETTERS } from '../types';

describe('Scan matching — parsing', () => {
  it('reads 7S, 7s, s7, 7 S, S-7, and Thai-keyboard keys', () => {
    for (const s of ['7S', '7s', 's7', ' 7 S ', 'S-7', '7:s', 'ึห']) expect(parsePair(s)).toEqual({ ok: true, num: 7, letter: 'S' });
    expect(parsePair('25y')).toEqual({ ok: true, num: 25, letter: 'Y' });
    expect(parsePair('a1')).toEqual({ ok: true, num: 1, letter: 'A' });
  });

  it('explains bad input', () => {
    const err = (s: string) => {
      const p = parsePair(s);
      return p.ok ? '' : p.error;
    };
    expect(err('')).toMatch(/1–25/);
    expect(err('7')).toMatch(/อ่าน/);
    expect(err('77')).toMatch(/อ่าน/);
    expect(err('SS')).toMatch(/อ่าน/);
    expect(err('7ST')).toMatch(/อ่าน/);
    expect(err('26A')).toMatch(/ไม่มีรูปเลข 26/);
    expect(err('0A')).toMatch(/ไม่มีรูปเลข 0/);
    expect(err('7Z')).toMatch(/ไม่มีรูป Z/);
  });
});

describe('Scan matching — entering pairs', () => {
  const b = generateBoard(2024, 'normal');
  const right = b.pairs[0]!;
  const right2 = b.pairs[1]!;
  const wrongLetter = LETTERS.find((l) => l !== right.letter && !b.pairs.some((p) => p.letter === l && p.num === right.num))!;

  it('practice: ✓/✗ at once, exact repeats ignored, a correct pair locks its number and letter', () => {
    let s = initialRun();
    let r = enterPair(b, s, right.num, wrongLetter, 'practice');
    expect(r.added).toBe(true);
    expect(r.fb.tone).toBe('bad');
    s = r.state;
    r = enterPair(b, s, right.num, wrongLetter, 'practice');
    expect(r.added).toBe(false);
    expect(r.fb.text).toMatch(/ไปแล้ว/);
    // Reusing the number of a wrong pair replaces it (still counted wrong).
    r = enterPair(b, s, right.num, right.letter, 'practice');
    expect(r.added).toBe(true);
    expect(r.fb.tone).toBe('ok');
    expect(r.fb.text).toMatch(/เอาคู่ผิด/);
    s = r.state;
    expect(s.entries).toEqual([{ num: right.num, letter: right.letter, correct: true }]);
    expect(s.wrongTotal).toBe(1);
    expect(s.wrongLog).toHaveLength(1);
    // Locked.
    r = enterPair(b, s, right.num, right2.letter, 'practice');
    expect(r.added).toBe(false);
    expect(removePair(s, right.num, right.letter, 'practice')).toBe(s);
    r = enterPair(b, s, right2.num, right2.letter, 'practice');
    expect(r.state.streak).toBe(2);
    expect(boardScore(r.state.entries, 'practice', r.state.wrongTotal)).toEqual({ right: 2, wrong: 1, score: 1 });
  });

  it('exam: no marks; a clash is refused until the old pair is removed', () => {
    let s = initialRun();
    let r = enterPair(b, s, right.num, wrongLetter, 'exam');
    expect(r.fb.tone).toBe('info');
    expect(r.fb.text).not.toMatch(/✓|✗|ถูก|ผิด/);
    s = r.state;
    r = enterPair(b, s, right.num, right.letter, 'exam');
    expect(r.added).toBe(false);
    expect(r.fb.text).toMatch(/กด ✕/);
    s = removePair(s, right.num, wrongLetter, 'exam');
    expect(s.entries).toHaveLength(0);
    s = enterPair(b, s, right.num, right.letter, 'exam').state;
    s = enterPair(b, s, right2.num, wrongLetter === right2.letter ? LETTERS[24]! : wrongLetter, 'exam').state;
    expect(boardScore(s.entries, 'exam', s.wrongTotal)).toEqual({ right: 1, wrong: 1, score: 0 });
  });
});
