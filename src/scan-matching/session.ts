// Entering pairs, as pure functions so the rules are testable without a DOM.
//
// - An exact repeat is ignored with a message.
// - A number or letter already in a listed pair: in the exam the entry is
//   refused (remove the old pair first); in practice a listed WRONG pair is
//   replaced (it stays counted as wrong), a correct one is locked.
// - Practice checks at once; the exam marks nothing until the end.

import { isCorrect, wrongReason } from './explain';
import { pairKey } from './parse';
import { PAIRS, type Board, type Entry } from './types';

export type RunMode = 'practice' | 'exam';

export type RunState = {
  entries: Entry[];
  /** Practice: every pair tried (an exact repeat is ignored). */
  tried: string[];
  /** Practice: wrong entries ever made, removed ones included. */
  wrongTotal: number;
  wrongLog: Entry[];
  streak: number;
  bestStreak: number;
};

export const initialRun = (): RunState => ({ entries: [], tried: [], wrongTotal: 0, wrongLog: [], streak: 0, bestStreak: 0 });

export type Feedback = { tone: 'ok' | 'bad' | 'info'; text: string };

export function enterPair(b: Board, s: RunState, num: number, letter: string, mode: RunMode): { state: RunState; fb: Feedback; added: boolean } {
  const key = pairKey(num, letter);
  const same = (e: Entry) => e.num === num && e.letter === letter;
  if (s.entries.some(same) || (mode === 'practice' && s.tried.includes(key)))
    return { state: s, fb: { tone: 'info', text: `ใส่ ${key} ไปแล้ว — ไม่นับซ้ำ` }, added: false };

  const clash = s.entries.filter((e) => e.num === num || e.letter === letter);
  let entries = s.entries;
  let note = '';
  if (clash.length) {
    if (mode === 'exam') {
      const c = clash[0]!;
      const what = c.num === num ? `เลข ${num}` : `ตัว ${letter}`;
      return { state: s, fb: { tone: 'info', text: `${what} อยู่ในคู่ ${pairKey(c.num, c.letter)} แล้ว — กด ✕ ที่คู่นั้นก่อนถ้าจะเปลี่ยน` }, added: false };
    }
    const locked = clash.find((e) => e.correct);
    if (locked) {
      const what = locked.num === num ? `เลข ${num}` : `ตัว ${letter}`;
      return { state: s, fb: { tone: 'info', text: `${what} จับคู่ถูกไปแล้ว (${pairKey(locked.num, locked.letter)})` }, added: false };
    }
    entries = entries.filter((e) => !clash.includes(e));
    note = ` (เอาคู่ผิด ${clash.map((e) => pairKey(e.num, e.letter)).join(', ')} ออกให้แล้ว)`;
  }

  const correct = isCorrect(b, num, letter);
  const entry: Entry = { num, letter, correct };
  const next: RunState = { ...s, entries: [...entries, entry] };
  if (mode === 'exam') return { state: next, fb: { tone: 'info', text: `บันทึก ${key}${entries.length + 1 >= PAIRS ? ' — ครบ 20 คู่แล้ว' : ''}` }, added: true };

  next.tried = [...s.tried, key];
  if (correct) {
    next.streak = s.streak + 1;
    next.bestStreak = Math.max(s.bestStreak, next.streak);
    return { state: next, fb: { tone: 'ok', text: `✓ ${key} ถูก${note}` }, added: true };
  }
  next.streak = 0;
  next.wrongTotal = s.wrongTotal + 1;
  next.wrongLog = [...s.wrongLog, entry];
  return { state: next, fb: { tone: 'bad', text: `✗ ${key} ผิด — ${wrongReason(b, entry)}${note}` }, added: true };
}

/** Remove a listed pair (exam: any; practice: only a wrong one). */
export function removePair(s: RunState, num: number, letter: string, mode: RunMode): RunState {
  const e = s.entries.find((x) => x.num === num && x.letter === letter);
  if (!e || (mode === 'practice' && e.correct)) return s;
  return { ...s, entries: s.entries.filter((x) => x !== e) };
}

/** Score of one board: right − wrong (wrong = practice: every wrong try; exam: wrong pairs in the final list). */
export function boardScore(entries: Entry[], mode: RunMode, wrongTotal: number): { right: number; wrong: number; score: number } {
  const right = entries.filter((e) => e.correct).length;
  const wrong = mode === 'practice' ? wrongTotal : entries.filter((e) => !e.correct).length;
  return { right, wrong, score: right - wrong };
}
