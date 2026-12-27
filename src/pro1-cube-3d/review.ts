// Teaching text for the review (Thai, one line per option).

import { GLYPHS } from './glyphs';
import { PATHS, SLOT_TH, type Fault, type Turn } from './geom';
import type { CubeItem, CubeOption } from './generate';

export const LETTERS = ['A', 'B', 'C', 'D'] as const;

const gname = (g: number) => `“${GLYPHS[g]!.th}”`;

/** One quarter turn about a world axis, described by where a visible face goes. */
export function turnText(t: Turn): string {
  if (t.axis === 1) return t.sign > 0 ? 'หมุนรอบแกนตั้งไปทางขวา — ด้านหน้าไปอยู่ด้านขวา' : 'หมุนรอบแกนตั้งไปทางซ้าย — ด้านขวามาอยู่ด้านหน้า';
  if (t.axis === 0) return t.sign > 0 ? 'พลิกไปข้างหน้า — ด้านบนลงมาเป็นด้านหน้า' : 'พลิกไปข้างหลัง — ด้านหน้าขึ้นไปเป็นด้านบน';
  return t.sign > 0 ? 'ตะแคงไปทางซ้าย — ด้านขวาขึ้นมาเป็นด้านบน' : 'ตะแคงไปทางขวา — ด้านบนไปอยู่ด้านขวา';
}

/** Short axis name for the animation label. */
export const AXIS_TH = ['แกนซ้าย–ขวา', 'แกนตั้ง', 'แกนหน้า–หลัง'] as const;

export function stepsOf(item: CubeItem): Turn[] {
  return PATHS[item.answerRot]!;
}

const quarterText = (q: 1 | 2 | 3) => (q === 2 ? '180°' : q === 1 ? '90° ทวนเข็ม' : '90° ตามเข็ม');

/** One-line reason for an option. */
export function explainOption(item: CubeItem, o: CubeOption): string {
  if (o.correct) {
    const n = stepsOf(item).length;
    return `ถูก: คือลูกบาศก์ต้นแบบหมุน ${n} ครั้ง (ดูภาพเคลื่อนไหว) ทั้งสามหน้าอยู่ถูกที่และหันถูกทาง`;
  }
  const f = o.fault as Fault;
  const d = o.display;
  switch (f.kind) {
    case 'turn':
      return `ผิด: ${gname(d[f.slot].glyph)} ที่${SLOT_TH[f.slot]}หันผิด ${quarterText(f.quarter)} — ตำแหน่งสามหน้าถูก แต่ทิศของสัญลักษณ์นี้ไม่ตรงกับต้นแบบ`;
    case 'swap':
      return `ผิด: ${gname(d[f.slots[0]].glyph)} (${SLOT_TH[f.slots[0]]}) กับ ${gname(d[f.slots[1]].glyph)} (${SLOT_TH[f.slots[1]]}) สลับที่กัน — ลำดับวนรอบมุมกลับทิศกับต้นแบบ`;
    case 'mirror':
      return 'ผิด: เป็นภาพกระจกของต้นแบบ — สามหน้าชุดเดียวกัน แต่เรียงวนรอบมุมกลับทิศ หมุนอย่างไรก็ไม่ได้รูปนี้';
    case 'opposite':
      return `ผิด: ${gname(d[f.slots[0]].glyph)} กับ ${gname(d[f.slots[1]].glyph)} อยู่ด้านตรงข้ามกันในต้นแบบ จึงมองเห็นพร้อมกันไม่ได้`;
  }
}

/** Short tag for the option card after reveal. */
export function faultTag(o: CubeOption): string {
  if (o.correct) return 'คำตอบ';
  switch (o.fault!.kind) {
    case 'turn':
      return 'หันผิด';
    case 'swap':
      return 'สลับหน้า';
    case 'mirror':
      return 'ภาพกระจก';
    case 'opposite':
      return 'หน้าตรงข้าม';
  }
}
