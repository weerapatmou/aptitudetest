// Words for the review: attribute names, value names, and each rule in Thai
// with its English name.

import type { AttrKey, AttrPlay, Layout, MatrixItem, Panel, RuleKind } from './types';
import { CENTER_TYPES, GRID_TYPES, OUTER_TYPES, RING, gridN, popcount, type ShapeName } from './generate/attributes';

export const ATTR_NAME: Record<AttrKey, { th: string; en: string }> = {
  type: { th: 'รูปทรง', en: 'Shape' },
  size: { th: 'ขนาด', en: 'Size' },
  fill: { th: 'ความเข้มสี', en: 'Shade' },
  rotation: { th: 'ทิศที่ชี้', en: 'Rotation' },
  number: { th: 'จำนวน', en: 'Number' },
  position: { th: 'ตำแหน่ง', en: 'Position' },
  outer: { th: 'กรอบนอก', en: 'Outer shape' },
};

/** Chip labels in the review. */
export const ATTR_SHORT: Record<AttrKey, string> = {
  type: 'รูปทรง',
  size: 'ขนาด',
  fill: 'สี',
  rotation: 'ทิศ',
  number: 'จำนวน',
  position: 'ตำแหน่ง',
  outer: 'กรอบ',
};

export const RULE_NAME: Record<RuleKind, string> = {
  constant: 'Constant',
  progression: 'Progression',
  distribute3: 'Distribution of three',
  add: 'Addition',
  sub: 'Subtraction',
  subRev: 'Subtraction',
  union: 'Union (OR)',
  xor: 'XOR',
  and: 'AND',
  diff: 'Difference',
};

const SHAPE_TH: Record<ShapeName, string> = {
  triangle: 'สามเหลี่ยม',
  square: 'สี่เหลี่ยม',
  pentagon: 'ห้าเหลี่ยม',
  hexagon: 'หกเหลี่ยม',
  circle: 'วงกลม',
};

const SIZE_TH_5 = ['เล็กสุด', 'เล็ก', 'กลาง', 'ใหญ่', 'ใหญ่สุด'];
const SIZE_TH_3 = ['เล็ก', 'กลาง', 'ใหญ่'];
const FILL_TH = ['ขาว', 'เทาอ่อน', 'เทา', 'เทาเข้ม', 'ดำ'];

export function shapeOf(layout: Layout, key: 'type' | 'outer', v: number): ShapeName {
  if (key === 'outer') return OUTER_TYPES[v]!;
  return (layout.kind === 'center' ? CENTER_TYPES : GRID_TYPES)[v]!;
}

/** Short Thai name of a value (position masks: "n ช่อง"). */
export function valueName(layout: Layout, key: AttrKey, v: number): string {
  switch (key) {
    case 'type':
    case 'outer':
      return SHAPE_TH[shapeOf(layout, key, v)];
    case 'size':
      return (layout.kind === 'center' ? SIZE_TH_5 : SIZE_TH_3)[v]!;
    case 'fill':
      return FILL_TH[v]!;
    case 'rotation':
      return `${v * 45}°`;
    case 'number':
      return `${v} รูป`;
    case 'position':
      return `${popcount(v)} ช่อง`;
  }
}

function progressionText(layout: Layout, key: AttrKey, step: number): string {
  const n = Math.abs(step);
  const up = step > 0;
  switch (key) {
    case 'size':
      return up ? `ใหญ่ขึ้นทีละ ${n} ขั้น` : `เล็กลงทีละ ${n} ขั้น`;
    case 'fill':
      return up ? `เข้มขึ้นทีละ ${n} ขั้น` : `อ่อนลงทีละ ${n} ขั้น`;
    case 'type':
    case 'outer':
      return up ? `เพิ่มจำนวนเหลี่ยมทีละ ${n} (วงกลมคือขั้นสุดท้าย)` : `ลดจำนวนเหลี่ยมทีละ ${n}`;
    case 'rotation':
      return up ? `หมุนตามเข็มนาฬิกาทีละ ${n * 45}°` : `หมุนทวนเข็มนาฬิกาทีละ ${n * 45}°`;
    case 'number':
      return up ? `เพิ่มทีละ ${n}` : `ลดทีละ ${n}`;
    case 'position': {
      const L = RING[gridN(layout) ** 2]!.length;
      const cw = step <= L / 2;
      const k = cw ? step : L - step;
      return `ทุกรูปเลื่อน${cw ? 'ตาม' : 'ทวน'}เข็มนาฬิกา ${k} ช่องรอบขอบ`;
    }
  }
}

/** One-line Thai statement of the rule an attribute follows along each row. */
export function ruleText(item: MatrixItem, a: AttrPlay): string {
  const { kind, step } = a.rule;
  if (!a.ruled) return 'เหมือนกันทุกช่อง';
  switch (kind) {
    case 'constant':
      return 'เหมือนกันตลอดแถว แต่ละแถวใช้ค่าต่างกัน';
    case 'progression':
      return progressionText(item.layout, a.key, step ?? 1);
    case 'distribute3':
      return 'สามค่าเดิมสลับตำแหน่งกันในทุกแถว';
    case 'add':
      return 'ช่องที่ 3 = ช่องที่ 1 + ช่องที่ 2';
    case 'sub':
      return 'ช่องที่ 3 = ช่องที่ 1 − ช่องที่ 2';
    case 'union':
      return 'ช่องที่ 3 = ทุกตำแหน่งที่มีในช่องที่ 1 หรือ 2 (รวมกัน)';
    case 'xor':
      return 'ช่องที่ 3 = ตำแหน่งที่มีในช่องที่ 1 หรือ 2 แต่ไม่ใช่ทั้งสองช่อง (ที่ซ้ำกันหายไป)';
    default:
      return RULE_NAME[kind];
  }
}

/** Row r's three values as words (position rows are drawn as mini grids instead). */
export function rowWords(item: MatrixItem, key: AttrKey, r: number, withAnswer = true): string[] {
  return [0, 1, 2].map((c) => {
    const p: Panel = item.grid[r * 3 + c]!;
    if (r === 2 && c === 2 && !withAnswer) return '?';
    return valueName(item.layout, key, p[key]!);
  });
}

/** Why option `i` is wrong, one line per broken attribute. */
export function brokenLines(item: MatrixItem, i: number): string[] {
  const ans = item.grid[8]!;
  const o = item.options[i]!;
  return item.broken[i]!.map((k) => {
    const name = ATTR_NAME[k].th;
    if (k === 'position') {
      const diff = popcount(o.position! ^ ans.position!);
      return `${name}: ผิดไป ${diff} ช่อง (วงแดง)`;
    }
    return `${name}: ควรเป็น ${valueName(item.layout, k, ans[k]!)} ไม่ใช่ ${valueName(item.layout, k, o[k]!)}`;
  });
}
