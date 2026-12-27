// Scoring and the review's error-type statistics (pure, tested).

import { EDIT_LABEL, EDIT_TYPES, type Answer, type Edit, type EditType, type Field, type Item } from './types';

export type Verdict = 'right' | 'under' | 'over' | 'blank';

export function verdict(item: Item, a: Answer): Verdict {
  if (a === null) return 'blank';
  if (a === item.answer) return 'right';
  return a < item.answer ? 'under' : 'over';
}

export type TypeStat = { type: EditType; seen: number; inUnder: number };

export type ReviewStats = {
  answered: number;
  right: number;
  under: number;
  over: number;
  blank: number;
  /** Per error type: occurrences in answered rows, and how many sat in rows counted too low. */
  types: TypeStat[];
  fields: Record<Field, { seen: number; inUnder: number }>;
  lookalike: { seen: number; inUnder: number };
  /** Error-free rows answered, and how many were answered 0. */
  zero: { answered: number; right: number };
};

export function reviewStats(items: Item[], answers: Answer[]): ReviewStats {
  const types = new Map<EditType, TypeStat>(EDIT_TYPES.map((t) => [t, { type: t, seen: 0, inUnder: 0 }]));
  const fields: ReviewStats['fields'] = { name: { seen: 0, inUnder: 0 }, number: { seen: 0, inUnder: 0 } };
  const lookalike = { seen: 0, inUnder: 0 };
  const zero = { answered: 0, right: 0 };
  let right = 0;
  let under = 0;
  let over = 0;
  let blank = 0;
  items.forEach((it, i) => {
    const v = verdict(it, answers[i] ?? null);
    if (v === 'blank') {
      blank++;
      return;
    }
    if (v === 'right') right++;
    else if (v === 'under') under++;
    else over++;
    if (it.answer === 0) {
      zero.answered++;
      if (v === 'right') zero.right++;
    }
    for (const e of it.edits) {
      const t = types.get(e.type)!;
      t.seen++;
      fields[e.field].seen++;
      if (e.lookalike) lookalike.seen++;
      if (v === 'under') {
        t.inUnder++;
        fields[e.field].inUnder++;
        if (e.lookalike) lookalike.inUnder++;
      }
    }
  });
  return { answered: right + under + over, right, under, over, blank, types: [...types.values()], fields, lookalike, zero };
}

/** One-line description of an edit, for the review chips. */
export function describeEdit(e: Edit): string {
  const where = e.field === 'name' ? 'ชื่อ' : 'เลข';
  switch (e.type) {
    case 'sub':
      return `${EDIT_LABEL.sub} ${e.from} → ${e.to}${e.lookalike ? ' (หน้าตาคล้าย)' : ''} · ${where}`;
    case 'del':
      return `${EDIT_LABEL.del} “${e.from}”${e.repeat ? ' (ตัวซ้ำเหลือตัวเดียว)' : e.nearDouble ? ' (ข้างตัวซ้ำ)' : ''} · ${where}`;
    case 'ins':
      return `${EDIT_LABEL.ins} “${e.to}”${e.repeat ? ' (พิมพ์ซ้ำตัวข้าง ๆ)' : e.nearDouble ? ' (ข้างตัวซ้ำ)' : ''} · ${where}`;
    case 'swap':
      return `${EDIT_LABEL.swap} ${e.from} → ${e.to} · ${where}`;
  }
}

/** The teaching line under a reviewed row. */
export function rowLesson(item: Item, a: Answer): string {
  const v = verdict(item, a);
  if (item.answer === 0) {
    if (v === 'right') return 'ไม่มีจุดผิด ตอบ 0 ถูกต้อง';
    if (v === 'blank') return 'ไม่มีจุดผิด — คำตอบคือ 0';
    return `ไม่มีจุดผิดเลย แต่ตอบ ${a} — อ่านตัวต่อตัวอีกครั้ง อย่าเดาจากหน้าตาคำ`;
  }
  const hard = item.edits.filter((e) => e.lookalike || e.type === 'swap' || e.nearDouble);
  const hint = hard.length
    ? `จุดที่มองข้ามง่าย: ${hard
        .map((e) => (e.lookalike ? `${e.from}/${e.to} หน้าตาคล้าย` : e.type === 'swap' ? `สลับ ${e.from}→${e.to}` : e.repeat ? 'ตัวซ้ำ' : 'ข้างตัวซ้ำ'))
        .join(', ')}`
    : '';
  if (v === 'right') return `ถูก — ${item.answer} จุด${hint ? ` · ${hint}` : ''}`;
  if (v === 'blank') return `ไม่ได้ตอบ — มี ${item.answer} จุด${hint ? ` · ${hint}` : ''}`;
  if (v === 'under') return `นับขาด ${item.answer - a!} จุด${hint ? ` · ${hint}` : ''}`;
  return `นับเกิน ${a! - item.answer} จุด — ทุกจุดนับ 1 เท่านั้น (สลับสองตัว = 1, ตัวหายก็ = 1)`;
}
