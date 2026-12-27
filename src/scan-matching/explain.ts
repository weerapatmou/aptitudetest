// Thai explanations: why a lure is not a pair, and why an entered pair is wrong.

import { family } from './shapes/families';
import type { Board, Entry, Lure } from './types';

/** Captions of a shape in group 1 and group 2 (undefined if absent). */
export function labelsOf(b: Board, shape: number): { g1?: string; g2?: string } {
  return { g1: b.g1.find((t) => t.shape === shape)?.label, g2: b.g2.find((t) => t.shape === shape)?.label };
}

const swapHV = (s: string) => s.replace(/ความกว้าง|ความสูง/g, (m) => (m === 'ความกว้าง' ? 'ความสูง' : 'ความกว้าง')).replace(/แนวตั้ง|แนวนอน/g, (m) => (m === 'แนวตั้ง' ? 'แนวนอน' : 'แนวตั้ง'));

/** What changed, in a few Thai words ("กลับซ้าย–ขวา", "ความกว้างมากกว่าราว 8%"). */
export function changeText(b: Board, l: Lure): string {
  const lure = b.shapes[l.shape]!;
  switch (l.op) {
    case 'mirror':
      return 'กลับซ้าย–ขวา (เป็นภาพในกระจก)';
    case 'turn':
      return 'หมุนไป 90°';
    case 'cut':
      return 'มีมุมถูกตัดเพิ่มมา 1 มุม';
    case 'notch-add':
      return 'มีรอยบากเล็กที่ขอบ ซึ่งรูปจริงไม่มี';
    case 'notch-remove':
      return 'ไม่มีรอยบากเล็กที่ขอบ ซึ่งรูปจริงมี';
    case 'stretch': {
      const q = family(lure.fam).params[l.param ?? 0]!;
      const pct = Math.round(Math.abs(l.frac ?? 0) * 100);
      const more = (l.frac ?? 0) > 0 ? 'มากกว่า' : 'น้อยกว่า';
      // Direction words are true only for an upright, unmirrored shape.
      const directional = /บน|ล่าง|ซ้าย|ขวา/.test(q.th);
      if (lure.rot % 2 === 1 || (directional && (lure.rot !== 0 || lure.mir))) return `สัดส่วนส่วนหนึ่งต่างไปราว ${pct}% (ดูวงสีส้ม)`;
      const name = lure.rot === 2 || lure.rot === 6 ? swapHV(q.th) : q.th;
      return `${name}${more}รูปจริงราว ${pct}%`;
    }
  }
}

/** One full sentence for the review: "12 ดูเหมือน S แต่… — S คู่กับ 4". */
export function lureReason(b: Board, l: Lure): string {
  const me = labelsOf(b, l.shape)[l.group === 1 ? 'g1' : 'g2']!;
  const twin = labelsOf(b, l.twin);
  const cross = l.group === 1 ? twin.g2! : twin.g1!;
  const own = l.group === 1 ? twin.g1! : twin.g2!;
  return `${me} ดูเหมือน ${cross} แต่${changeText(b, l)} — ${me} ไม่มีคู่ ส่วน ${cross} คู่จริงคือ ${own}`;
}

export function isCorrect(b: Board, num: number, letter: string): boolean {
  return b.pairs.some((p) => p.num === num && p.letter === letter);
}

/**
 * Why an entered pair is wrong, without giving away other answers: a lure is
 * named as one, two true-pair shapes are "different shapes".
 */
export function wrongReason(b: Board, e: Pick<Entry, 'num' | 'letter'>): string {
  const s1 = b.g1[e.num - 1]!.shape;
  const s2 = b.g2[b.g2.findIndex((t) => t.label === e.letter)]!.shape;
  const l1 = b.lures.find((l) => l.shape === s1);
  const l2 = b.lures.find((l) => l.shape === s2);
  if (l1 && l1.twin === s2) return `${e.num} เป็นตัวหลอก: ${changeText(b, l1)} เทียบกับ ${e.letter}`;
  if (l2 && l2.twin === s1) return `${e.letter} เป็นตัวหลอก: ${changeText(b, l2)} เทียบกับ ${e.num}`;
  const f1 = b.shapes[s1]!.fam;
  const f2 = b.shapes[s2]!.fam;
  if (f1 === f2) return `${e.num} กับ ${e.letter} เป็น${family(f1).th}เหมือนกัน แต่สัดส่วนหรือมุมเอียงต่างกัน`;
  return `${e.num} (${family(f1).th}) กับ ${e.letter} (${family(f2).th}) เป็นคนละรูป`;
}
