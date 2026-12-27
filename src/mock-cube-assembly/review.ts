// Review texts (Thai): why each option is right or wrong, and pose captions.

import type { AsmItem, AsmOption } from './generate';
import { canonicalKey, mirrorPiece, toneCounts, yawQuarters, type Tone } from './poly';

export const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
export const TONE_TH: Record<Tone, string> = { 2: 'อ่อน', 1: 'เทา', 0: 'เข้ม' };
export const LAYER_TH: Record<Tone, string> = { 2: 'ชั้นบน', 1: 'ชั้นกลาง', 0: 'ชั้นล่าง' };
/** Display order: light (top) → dark (bottom), as the layers stack. */
export const TONE_ORDER: Tone[] = [2, 1, 0];

/** "อ่อน 3 · เทา 2 · เข้ม 4" */
export const countsText = (c: readonly number[]) => TONE_ORDER.map((t) => `${TONE_TH[t]} ${c[t]}`).join(' · ');

export const optionCounts = (o: AsmOption) => toneCounts(o.piece);
export const countsMatch = (it: AsmItem, o: AsmOption) => optionCounts(o).every((n, t) => n === it.need[t]);

/** Short tag on a revealed option card. */
export function faultTag(o: AsmOption): string {
  if (!o.fault) return 'พอดี';
  switch (o.fault.kind) {
    case 'mirror':
      return 'ภาพสะท้อน';
    case 'moved':
      return 'ย้าย 1 ก้อน';
    case 'moved2':
      return 'ย้าย 2 ก้อน';
    case 'mirrorMoved':
      return 'สะท้อน+ย้าย';
    case 'inverted':
      return 'สีกลับหัว';
    case 'recolour':
      return 'สีผิด 1 ก้อน';
    case 'copy':
      return `ชิ้นที่ ${o.fault.of}`;
  }
}

/** Letter of the option that is the mirror image of `o`, if any. */
export function mirrorPartner(it: AsmItem, o: AsmOption): string | null {
  const k = canonicalKey(mirrorPiece(o.piece));
  const j = it.options.findIndex((x) => x !== o && canonicalKey(x.piece) === k);
  return j >= 0 ? LETTERS[j]! : null;
}

/** One sentence: why this option does (not) complete the cube. */
export function explainOption(it: AsmItem, o: AsmOption): string {
  const c = optionCounts(o);
  const countLine = countsMatch(it, o) ? 'จำนวนสีตรง' : `นับสีไม่ตรง: มี ${countsText(c)} แต่ต้องการ ${countsText(it.need)}`;
  if (!o.fault) return `ถูก — ${countsText(c)} ตรงกับที่ต้องการ และหมุนให้สีอ่อนอยู่บนแล้วเติมช่องว่างได้พอดีทุกก้อน`;
  switch (o.fault.kind) {
    case 'mirror':
      return `${countLine} แต่เป็นภาพสะท้อน (ซ้าย↔ขวา) ของคำตอบ ${LETTERS[it.correctIndex]} — หมุนอย่างไรก็ไม่ทับช่องว่าง ก้อนที่ไฮไลต์คือก้อนที่ลงช่องไม่ได้`;
    case 'moved':
      return `${countLine} แต่ก้อน${TONE_TH[o.fault.to[1] as Tone]}ที่ไฮไลต์อยู่ผิดที่ (ย้ายไป 1 ตำแหน่งบน${LAYER_TH[o.fault.to[1] as Tone]}) จึงไม่พอดีช่อง`;
    case 'moved2':
      return `${countLine} แต่มี 2 ก้อนอยู่ผิดที่ (ที่ไฮไลต์) — รูปทรงต่างจากช่องว่าง`;
    case 'mirrorMoved':
      return `${countLine} แต่รูปทรงไม่ตรงช่อง: เป็นภาพสะท้อนของตัวเลือก ${mirrorPartner(it, o) ?? 'ที่ย้ายก้อน'} (ซึ่งย้ายก้อนไปแล้ว) — ก้อนที่ไฮไลต์ลงช่องไม่ได้`;
    case 'inverted':
      return `รูปทรงเหมือนคำตอบ แต่สีกลับหัว (อ่อน↔เข้ม) — ${countLine}; ถ้าพลิกให้สีอ่อนอยู่บน รูปทรงจะคว่ำและไม่พอดีช่อง`;
    case 'recolour':
      return `ก้อนที่ไฮไลต์เป็นสี${TONE_TH[o.fault.to]} แต่ตำแหน่งนั้นอยู่${LAYER_TH[o.fault.from]} ต้องเป็นสี${TONE_TH[o.fault.from]} — ${countLine}`;
    case 'copy':
      return `นี่คือชิ้นที่ ${o.fault.of} ที่หมุนแล้ว ไม่ใช่ชิ้นที่หายไป — ${countLine}`;
  }
}

/** Booklet-style pose caption for a drawing at Easy. */
export function poseCaption(rot: number): string {
  const q = yawQuarters(rot);
  if (q === 0) return 'วางตามจริง (ไม่หมุน)';
  if (q === 1) return 'หมุน 90° ทวนเข็ม (มองจากบน)';
  if (q === 2) return 'หมุน 180° (มองจากบน)';
  if (q === 3) return 'หมุน 90° ตามเข็ม (มองจากบน)';
  return 'เอียง + หมุน';
}

export const METHOD_TIP =
  'วิธีคิด: ① นับสีของชิ้นที่ 1 + 2 แล้วหา 9 − a − b ของแต่ละสี ตัดตัวเลือกที่นับไม่ตรง ② ที่เหลือ หมุนในใจให้ก้อนสีอ่อนอยู่บน สีเข้มอยู่ล่าง แล้วเทียบกับช่องว่างทีละชั้น (ดูจากบนลงล่าง) ③ ระวังภาพสะท้อน: ถ้าทุกชั้นดูคล้ายแต่กลับซ้าย-ขวา แปลว่าผิด';
