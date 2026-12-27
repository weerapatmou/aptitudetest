import { makePartResult, type PartResult } from '@/pro1';
import { CHOICES, LAYOUT_TH } from './difficulty';
import type { ChoiceRole, DecoyClass, Item, Session } from './types';

/**
 * What the taker did, ms per item and wall time. Choice layout: the picked
 * choice index per item. Typed layouts: the typed letter per item. null = not
 * reached (blank).
 */
export type Outcome = { picks: (number | null)[]; typed?: (string | null)[]; ms: number[]; elapsedSec: number };

/** Letters a typed layout accepts: one of A–Z, any case. */
export const TYPED_K = 26;
export const isTyped = (s: Pick<Session, 'layout'>) => (s.layout ?? 'choice') !== 'choice';

/** One A–Z letter (any case) as upper case, else null. */
export function normLetter(raw: unknown): string | null {
  return typeof raw === 'string' && /^[a-z]$/i.test(raw) ? raw.toUpperCase() : null;
}

/** Where a typed letter points on the item's picture: the item's trap with that letter, else every shape with it (maybe none). */
export function typedHit(session: Session, item: Item, letter: string): { role: ChoiceRole; shapes: number[] } {
  if (letter === item.letter) return { role: 'target', shapes: [item.shapeIndex] };
  const pic = session.pictures[item.picture]!;
  const d = item.decoys.find((x) => pic.shapes[x.shapeIndex]!.letter === letter);
  if (d) return { role: d.cls, shapes: [d.shapeIndex] };
  return { role: 'random', shapes: pic.shapes.flatMap((s, i) => (s.letter === letter ? [i] : [])) };
}

export type WrongRole = Exclude<ChoiceRole, 'target'>;
export const WRONG_ROLES: WrongRole[] = ['otherKind', 'reversal', 'lookalike', 'random'];

export const ROLE_TH: Record<WrongRole, string> = {
  otherKind: 'เลขเดียวกันแต่ผิดรูป',
  reversal: 'เลขสลับหลัก',
  lookalike: 'เลขหน้าตาคล้าย',
  random: 'ตัวอักษรที่ไม่เกี่ยวข้อง',
};

/** Typed layouts: a wrong letter that is no trap of the item came from some other shape (or none). */
export const ROLE_TH_TYPED: Record<WrongRole, string> = { ...ROLE_TH, random: 'ตัวอักษรของรูปอื่น / ไม่มีในภาพ' };
export const roleTh = (session: Pick<Session, 'layout'>, r: WrongRole) => (isTyped(session) ? ROLE_TH_TYPED : ROLE_TH)[r];

export const CLASS_SHORT: Record<DecoyClass, string> = {
  otherKind: 'ผิดรูป',
  reversal: 'สลับหลัก',
  lookalike: 'เลขคล้าย',
};

export type Row = {
  item: Item;
  status: 'right' | 'wrong' | 'blank';
  pick: number | null;
  /** Typed layouts: the letter typed (upper case). */
  typed: string | null;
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
  const typed = isTyped(session);
  let right = 0;
  let wrong = 0;
  let blank = 0;
  const rows = session.items.map((item, i): Row => {
    const ms = Number.isFinite(out.ms[i]) ? out.ms[i]! : 0;
    if (typed) {
      // correct = typed === answer (case-insensitive); anything but one letter is a blank.
      const t = normLetter(out.typed?.[i]);
      if (t === null) {
        blank++;
        return { item, status: 'blank', pick: null, typed: null, role: null, ms };
      }
      // Offered: the trap classes this item has on its picture, and "any other letter" always.
      for (const r of new Set([...item.decoys.map((d) => d.cls), 'random' as const])) byRole[r].offered++;
      if (t === item.letter) {
        right++;
        return { item, status: 'right', pick: null, typed: t, role: 'target', ms };
      }
      wrong++;
      const role = typedHit(session, item, t).role as WrongRole;
      byRole[role].picked++;
      return { item, status: 'wrong', pick: null, typed: t, role, ms };
    }
    const raw = out.picks[i];
    const pick = typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw < CHOICES ? raw : null;
    if (pick === null) {
      blank++;
      return { item, status: 'blank', pick: null, typed: null, role: null, ms };
    }
    const roles = new Set(item.choices.map((c) => c.role));
    for (const r of WRONG_ROLES) if (roles.has(r)) byRole[r].offered++;
    if (pick === item.answer) {
      right++;
      return { item, status: 'right', pick, typed: null, role: 'target', ms };
    }
    wrong++;
    const role = item.choices[pick]!.role;
    if (role !== 'target') byRole[role].picked++;
    return { item, status: 'wrong', pick, typed: null, role, ms };
  });
  let top: WrongRole | null = null;
  for (const r of WRONG_ROLES) if (byRole[r].picked > 0 && (top === null || byRole[r].picked > byRole[top].picked)) top = r;
  return { rows, right, wrong, blank, perMin: correctPerMinute(right, out.elapsedSec), byRole, top };
}

/** The Pro 1 result: k = 5 for the choice layout, k = 26 for typed letters (guessing barely pays). */
export function toPartResult(session: Session, out: Outcome): PartResult {
  const g = gradeSession(session, out);
  const layout = session.layout ?? 'choice';
  return makePartResult(
    'shape-scanning',
    g.rows.map((r) => ({ correct: r.status === 'blank' ? null : r.status === 'right', ms: Math.round(r.ms) })),
    out.elapsedSec,
    isTyped(session) ? TYPED_K : CHOICES,
    { perMin: g.perMin, topTrap: g.top ? roleTh(session, g.top) : '—', layout: LAYOUT_TH[layout] },
  );
}
