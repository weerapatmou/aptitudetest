import { DECOY_TYPES, type DecoyType, type Page } from './types';

export type Answer = string | null;

export type ItemResult = {
  target: number;
  correctLetter: string;
  typed: Answer;
  status: 'right' | 'wrong' | 'blank';
  /** For a wrong answer: the look-alike whose letter was typed, if any. */
  decoyHit: { number: number; type: DecoyType } | null;
};

export type TypeStat = { targets: number; errors: number; decoyHits: number };

export type Grade = {
  right: number;
  wrong: number;
  blank: number;
  items: ItemResult[];
  /** Per decoy kind: targets carrying it, errors on them, and errors where the decoy's letter was typed. */
  byType: Record<DecoyType, TypeStat>;
  /** Wrong answers on targets with no look-alike on the page. */
  plainErrors: number;
};

export const normLetter = (s: string) => s.trim().toUpperCase().slice(0, 1);

export function gradePage(page: Page, answers: Answer[]): Grade {
  const byType = Object.fromEntries(DECOY_TYPES.map((t) => [t, { targets: 0, errors: 0, decoyHits: 0 }])) as Record<DecoyType, TypeStat>;
  let right = 0;
  let wrong = 0;
  let blank = 0;
  let plainErrors = 0;
  const items = page.targets.map((t, i): ItemResult => {
    const correctLetter = page.cells[t.cellIndex]!.letter;
    const raw = answers[i];
    const typed = raw ? normLetter(raw) : null;
    const kinds = new Set(t.decoys.map((d) => d.type));
    for (const k of kinds) byType[k].targets++;
    if (!typed) {
      blank++;
      return { target: t.number, correctLetter, typed: null, status: 'blank', decoyHit: null };
    }
    if (typed === correctLetter) {
      right++;
      return { target: t.number, correctLetter, typed, status: 'right', decoyHit: null };
    }
    wrong++;
    for (const k of kinds) byType[k].errors++;
    if (!kinds.size) plainErrors++;
    const hit = t.decoys.find((d) => page.cells[d.cellIndex]!.letter === typed) ?? null;
    if (hit) byType[hit.type].decoyHits++;
    return { target: t.number, correctLetter, typed, status: 'wrong', decoyHit: hit ? { number: hit.number, type: hit.type } : null };
  });
  return { right, wrong, blank, items, byType, plainErrors };
}

/** Correct answers per minute of working time. */
export function correctPerMinute(right: number, elapsedSec: number): number {
  if (elapsedSec <= 0) return 0;
  return Math.round((right / (elapsedSec / 60)) * 10) / 10;
}
