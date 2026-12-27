// Thai wording for rules, values and option reasons.

import type { AttrKey, AttrRule, FigName, Scene, SeriesItem } from '../types';

export const ATTR_NAME: Record<AttrKey, string> = {
  rot: 'ทิศ',
  pos: 'ตำแหน่ง',
  shade: 'ลาย',
  size: 'ขนาด',
  mark: 'จุดที่มุม',
  count: 'จำนวน',
  kind: 'รูป',
};

export const FIG_NAME: Record<FigName, string> = {
  arrow: 'ลูกศร',
  flag: 'ธง',
  ell: 'ตัว L',
  tee: 'ตัว T',
  triangle: 'สามเหลี่ยม',
  square: 'สี่เหลี่ยม',
  pentagon: 'ห้าเหลี่ยม',
  hexagon: 'หกเหลี่ยม',
  circle: 'วงกลม',
};

const SHADE_NAME = ['ว่าง', 'ลายเส้น', 'ทึบ'];
const SIZE_NAME = ['เล็ก', 'กลาง', 'ใหญ่'];
const DIR8 = ['ขึ้น', 'ขวาบน', 'ขวา', 'ขวาล่าง', 'ลง', 'ซ้ายล่าง', 'ซ้าย', 'ซ้ายบน'];
const ORBIT8 = ['บน', 'ขวาบน', 'ขวา', 'ขวาล่าง', 'ล่าง', 'ซ้ายล่าง', 'ซ้าย', 'ซ้ายบน'];
const GRID8 = ['มุมซ้ายบน', 'บนกลาง', 'มุมขวาบน', 'ขวากลาง', 'มุมขวาล่าง', 'ล่างกลาง', 'มุมซ้ายล่าง', 'ซ้ายกลาง'];

/** A value in words, e.g. "ลายเส้น", "ชี้ขวาบน", "5 ชิ้น". */
export function valueName(scene: Scene, key: AttrKey, v: number): string {
  switch (key) {
    case 'rot':
      return `ชี้${DIR8[((v % 8) + 8) % 8]}`;
    case 'pos':
      return scene.template === 'grid' ? GRID8[v]! : `ด้าน${ORBIT8[v]}`;
    case 'shade':
      return SHADE_NAME[v]!;
    case 'size':
      return SIZE_NAME[v]!;
    case 'mark':
      return `มุมที่ ${v + 1}`;
    case 'count':
      return `${v} ชิ้น`;
    case 'kind':
      return FIG_NAME[scene.kinds[v]!];
  }
}

const turn = (d: number) => (d > 0 ? 'ตามเข็ม' : 'ทวนเข็ม');

/** One step of a rule, e.g. "หมุน 90° ตามเข็ม". */
export function stepText(scene: Scene, key: AttrKey, d: number): string {
  if (d === 0) return `${ATTR_NAME[key]}คงเดิม`;
  const a = Math.abs(d);
  switch (key) {
    case 'rot':
      return `หมุน ${a * 45}° ${turn(d)}`;
    case 'pos':
      return `เลื่อน ${a} ช่อง${turn(d)}${scene.template === 'grid' ? 'รอบตาราง' : 'บนวง'}`;
    case 'mark':
      return `จุดย้าย ${a} มุม${turn(d)}`;
    case 'count':
      return d > 0 ? `จำนวนเพิ่ม ${a}` : `จำนวนลด ${a}`;
    case 'shade':
      return d > 0 ? 'ลายวน ว่าง → เส้น → ทึบ' : 'ลายวน ทึบ → เส้น → ว่าง';
    case 'size':
      return d > 0 ? 'ขนาดวน เล็ก → กลาง → ใหญ่' : 'ขนาดวน ใหญ่ → กลาง → เล็ก';
    case 'kind':
      return 'สลับรูป';
  }
}

/** Short label of one step for the frame-by-frame chain. */
export function stepShort(scene: Scene, key: AttrKey, from: number, to: number, d: number): string {
  switch (key) {
    case 'rot':
      return d === 0 ? 'ทิศเดิม' : `${d > 0 ? '↻' : '↺'}${Math.abs(d) * 45}°`;
    case 'pos':
      return d === 0 ? 'ที่เดิม' : `${d > 0 ? '↻' : '↺'}${Math.abs(d)} ช่อง`;
    case 'mark':
      return d === 0 ? 'มุมเดิม' : `จุด ${d > 0 ? '↻' : '↺'}${Math.abs(d)} มุม`;
    case 'count':
      return `จำนวน ${from}→${to}`;
    case 'shade':
    case 'size':
    case 'kind':
      return `${ATTR_NAME[key]} ${valueName(scene, key, from)}→${valueName(scene, key, to)}`;
  }
}

/** The whole rule of one attribute, in one line. */
export function ruleText(scene: Scene, r: AttrRule): string {
  if (r.kind === 'const') return `${ATTR_NAME[r.key]}คงเดิม`;
  if (r.kind === 'step') return stepText(scene, r.key, r.step);
  if (r.key === 'kind') {
    return `ภาพคี่เป็น${FIG_NAME[scene.kinds[0]!]} ภาพคู่เป็น${FIG_NAME[scene.kinds[1]!]}`;
  }
  return `ภาพคี่ (1,3,5,7): ${stepText(scene, r.key, r.odd)} · ภาพคู่ (2,4,6): ${stepText(scene, r.key, r.even)}`;
}

/** Rules that change something (the ones a taker must find). */
export function changingRules(item: SeriesItem): AttrRule[] {
  return item.rules.filter((r) => item.ruled.includes(r.key));
}
