import { makePartResult, type PartResult } from '@/pro1';
import { CHOICES } from './difficulty';
import type { ChoiceRole, DecoyClass, Item, Session } from './types';

/** What the taker did: the picked choice index per item (null = not reached), ms per item, wall time. */
export type Outcome = { picks: (number | null)[]; ms: number[]; elapsedSec: number };

export type WrongRole = Exclude<ChoiceRole, 'target'>;
export const WRONG_ROLES: WrongRole[] = ['otherShape', 'reversal', 'lookalike', 'near', 'neighbour', 'random'];

export const ROLE_TH: Record<WrongRole, string> = {
  otherShape: 'เลขเดียวกันแต่ผิดรูป',
  reversal: 'เลขสลับหลัก',
  lookalike: 'เลขหน้าตาคล้าย (1/7, 3/8, 6/9)',
  near: 'เลขใกล้เคียง (±1)',
  neighbour: 'ตัวอักษรของรูปข้างเคียง',
  random: 'ตัวอักษรที่ไม่เกี่ยวข้อง',
};

export const CLASS_SHORT: Record<DecoyClass, string> = {
  otherShape: 'ผิดรูป',
  reversal: 'สลับหลัก',
  lookalike: 'เลขคล้าย',
  near: 'เลข ±1',
};

export type Row = {
  item: Item;
  status: 'right' | 'wrong' | 'blank';
  pick: number | null;
  role: ChoiceRole | null;
  ms: number;
};

export type Grade = {
  rows: Row[];
  right: number;
  wrong: number;
  blank: number;
  /** Correct answers per minute of working time. */
  perMin: number;
  /** Per wrong-choice role: how often it was on offer (answered items) and how often it was picked. */
  byRole: Record<WrongRole, { offered: number; picked: number }>;
  /** The role picked most often among wrong answers (ties: the earlier in WRONG_ROLES), or null. */
  top: WrongRole | null;
};

export function correctPerMinute(right: number, elapsedSec: number): number {
  if (!(elapsedSec > 0)) return 0;
  return Math.round((right / (elapsedSec / 60)) * 10) / 10;
}

export function gradeSession(session: Session, out: Outcome): Grade {
  const byRole = Object.fromEntries(WRONG_ROLES.map((r) => [r, { offered: 0, picked: 0 }])) as Grade['byRole'];
  let right = 0;
  let wrong = 0;
  let blank = 0;
  const rows = session.items.map((item, i): Row => {
    const raw = out.picks[i];
    const pick = typeof raw === 'number' && raw >= 0 && raw < CHOICES ? raw : null;
    const ms = out.ms[i] ?? 0;
    if (pick === null) {
      blank++;
      return { item, status: 'blank', pick: null, role: null, ms };
    }
    const roles = new Set(item.choices.map((c) => c.role));
    for (const r of WRONG_ROLES) if (roles.has(r)) byRole[r].offered++;
    if (pick === item.answer) {
      right++;
      return { item, status: 'right', pick, role: 'target', ms };
    }
    wrong++;
    const role = item.choices[pick]!.role;
    if (role !== 'target') byRole[role].picked++;
    return { item, status: 'wrong', pick, role, ms };
  });
  let top: WrongRole | null = null;
  for (const r of WRONG_ROLES) if (byRole[r].picked > 0 && (top === null || byRole[r].picked > byRole[top].picked)) top = r;
  return { rows, right, wrong, blank, perMin: correctPerMinute(right, out.elapsedSec), byRole, top };
}

export function toPartResult(session: Session, out: Outcome): PartResult {
  const g = gradeSession(session, out);
  return makePartResult(
    'shape-scanning',
    g.rows.map((r) => ({ correct: r.status === 'blank' ? null : r.status === 'right', ms: Math.round(r.ms) })),
    out.elapsedSec,
    CHOICES,
    { perMin: g.perMin, topTrap: g.top ? ROLE_TH[g.top] : '—' },
  );
}
