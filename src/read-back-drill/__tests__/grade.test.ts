import { describe, expect, it } from 'vitest';
import { gradeText, gradeTokens, normalizeNumbers, normalizeWords, wordMatches } from '../grade';

describe('normalizeNumbers', () => {
  it('splits digit runs', () => {
    expect(normalizeNumbers('4729')).toEqual(['4', '7', '2', '9']);
    expect(normalizeNumbers('47 29')).toEqual(['4', '7', '2', '9']);
    expect(normalizeNumbers('4, 7, 2, 9.')).toEqual(['4', '7', '2', '9']);
  });

  it('maps English words and homophones', () => {
    expect(normalizeNumbers('four seven to nine')).toEqual(['4', '7', '2', '9']);
    expect(normalizeNumbers('Oh one for eight')).toEqual(['0', '1', '4', '8']);
    expect(normalizeNumbers('three 5 six')).toEqual(['3', '5', '6']);
  });

  it('maps Thai words (with or without spaces) and Thai numerals', () => {
    expect(normalizeNumbers('สี่ เจ็ด สอง เก้า', 'th')).toEqual(['4', '7', '2', '9']);
    expect(normalizeNumbers('สี่เจ็ดสองเก้า', 'th')).toEqual(['4', '7', '2', '9']);
    expect(normalizeNumbers('ศูนย์หนึ่งแปด', 'th')).toEqual(['0', '1', '8']);
    expect(normalizeNumbers('๔๗๒', 'th')).toEqual(['4', '7', '2']);
  });

  it('ignores unrelated words', () => {
    expect(normalizeNumbers('um the answer is 3 2 1')).toEqual(['3', '2', '1']);
  });
});

describe('normalizeWords', () => {
  it('lowercases, strips punctuation and fillers', () => {
    expect(normalizeWords('Apple, and uh Mango. Cloud!')).toEqual(['apple', 'mango', 'cloud']);
    // A leading answer cue is dropped (Thai or English).
    expect(normalizeWords('answer apple mango')).toEqual(['apple', 'mango']);
    expect(normalizeWords('ตอบ apple mango')).toEqual(['apple', 'mango']);
    expect(normalizeNumbers('ตอบ 5 4 3')).toEqual(['5', '4', '3']);
    expect(normalizeNumbers('answer five four three')).toEqual(['5', '4', '3']);
  });
});

describe('wordMatches', () => {
  it('tolerates small slips', () => {
    expect(wordMatches('Dolphin', 'dolfin')).toBe(true);
    expect(wordMatches('Pencil', 'pencils')).toBe(true);
    expect(wordMatches('Umbrella', 'umbrela')).toBe(true);
  });
  it('rejects different words', () => {
    expect(wordMatches('Cat', 'car')).toBe(false);
    expect(wordMatches('Mango', 'melon')).toBe(false);
  });
});

describe('gradeTokens', () => {
  it('all correct', () => {
    const g = gradeTokens(['4', '7', '2'], ['4', '7', '2'], 'numbers');
    expect(g.correct).toBe(true);
    expect(g.marks).toEqual(['ok', 'ok', 'ok']);
    expect(g.givenMarks).toEqual(['ok', 'ok', 'ok']);
  });

  it('marks wrong, missing and extra', () => {
    expect(gradeTokens(['4', '7', '2'], ['4', '1'], 'numbers').marks).toEqual(['ok', 'wrong', 'missing']);
    const g = gradeTokens(['4', '7'], ['4', '7', '9'], 'numbers');
    expect(g.marks).toEqual(['ok', 'ok', 'extra']);
    expect(g.correct).toBe(false);
  });

  it('merges split compound words from the recogniser', () => {
    const g = gradeTokens(['Airplane', 'Mango'], ['air', 'plane', 'mango'], 'words');
    expect(g.correct).toBe(true);
  });
});

describe('gradeText', () => {
  it('grades a spoken backward answer', () => {
    const { grade } = gradeText(['9', '2', '7', '4'], 'nine two seven four', 'numbers', 'en');
    expect(grade.correct).toBe(true);
  });
  it('grades a typed word answer case-insensitively', () => {
    const { grade } = gradeText(['Cloud', 'River', 'Table'], 'cloud river table', 'words', 'en');
    expect(grade.correct).toBe(true);
  });
});
