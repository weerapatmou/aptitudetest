// Review texts (Thai): why each option is right or wrong.

import type { PaintItem, PaintOption } from './generate';
import { blueCount } from './paint';

export const LETTERS = ['A', 'B', 'C', 'D'] as const;

/** Short tag on a revealed option card. */
export function faultTag(o: PaintOption): string {
  if (!o.fault) return 'พอดี';
  switch (o.fault.kind) {
    case 'mirror':
      return 'ภาพสะท้อน';
    case 'moved':
      return o.fault.near ? 'ย้ายก้อนไปช่องข้าง ๆ' : 'ย้าย 1 ก้อน';
    case 'paint':
      return 'ทาสีผิดท่า';
    case 'flip':
      return 'สีผิด 1 หน้า';
    case 'copy':
      return `ชิ้นที่ ${o.fault.of}`;
  }
}

/** What part 3 must hold: 27 cubes and 54 blue faces in all. */
export function need(it: PaintItem): { cubes: number; blue: number } {
  return {
    cubes: 27 - it.parts[0].length - it.parts[1].length,
    blue: 54 - blueCount(it.parts[0]) - blueCount(it.parts[1]),
  };
}

/** One sentence: why this option does (not) complete the painted cube. */
export function explainOption(it: PaintItem, o: PaintOption): string {
  if (!o.fault) return 'ถูก — หมุนแล้วเติมช่องว่างได้พอดีทุกก้อน หน้าน้ำเงินทุกหน้าหันออกเป็นผิวนอก และหน้าเทาทุกหน้าอยู่ด้านใน';
  const ans = LETTERS[it.correctIndex];
  switch (o.fault.kind) {
    case 'mirror':
      return `ภาพสะท้อน (กลับซ้าย↔ขวา) ของคำตอบ ${ans} — สีทุกก้อนดูสมเหตุสมผล แต่หมุนอย่างไรก็ไม่ทับช่องว่าง ก้อนที่ขีดสีส้มลงช่องไม่ได้`;
    case 'moved':
      return `ก้อนที่ขีดสีส้มอยู่ผิดที่ (ย้ายไป${o.fault.near ? 'ช่องข้าง ๆ' : 'อีกตำแหน่ง'}) — สีของมันทาตามตำแหน่งใหม่จึงดูเนียน แต่รูปทรงไม่ตรงกับช่องว่าง`;
    case 'paint': {
      const toIn = o.markFaces.filter(([c, d]) => o.piece[c]!.m & (1 << d)).length;
      const toOut = o.markFaces.length - toIn;
      const parts = [toIn ? `หน้าน้ำเงิน ${toIn} หน้าจะหันเข้าด้านใน` : '', toOut ? `หน้าเทา ${toOut} หน้าจะอยู่ผิวนอก` : ''].filter(Boolean);
      return `รูปทรงพอดีช่องว่าง แต่ทาสีเหมือนชิ้นนี้ถูกวางอีกท่า — ถ้าใส่ลงช่อง ${parts.join(' และ ') || 'สีบางหน้าจะผิดที่'} (ขีดสีส้ม)`;
    }
    case 'flip':
      return o.fault.toBlue
        ? 'รูปทรงพอดีช่องว่าง แต่สีผิด 1 หน้า (ขีดสีส้ม): เป็นน้ำเงิน แต่หน้านี้จะหันเข้าด้านใน — ต้องเป็นเทา'
        : 'รูปทรงพอดีช่องว่าง แต่สีผิด 1 หน้า (ขีดสีส้ม): เป็นเทา แต่หน้านี้จะอยู่ผิวนอก — ต้องเป็นน้ำเงิน';
    case 'copy':
      return `นี่คือชิ้นที่ ${o.fault.of} ที่หมุนแล้ว ไม่ใช่ชิ้นที่หายไป — เทียบกับภาพชิ้นที่ ${o.fault.of} ด้านบน`;
  }
}

export const METHOD_TIP =
  'วิธีคิด: ① นับก้อน — ชิ้นที่ 3 ต้องมี 27 − (ชิ้น 1) − (ชิ้น 2) ก้อน ② หาก้อนมุม (น้ำเงิน 3 หน้าติดกัน) ก้อนขอบ (2 หน้า) ก้อนกลางหน้า (1 หน้า) ของชิ้นที่ 1–2 เพื่อรู้ว่าแต่ละชิ้นอยู่ตรงไหนของลูกบาศก์ ③ ช่องที่เหลือคือรูปของชิ้นที่ 3 — ตัวเลือกที่ถูกต้องรูปทรงตรง และทุกหน้าน้ำเงินต้องหันออกนอก ทุกหน้าเทาหันเข้าใน ④ ระวังภาพสะท้อน และก้อนที่ย้ายไปช่องข้าง ๆ';
