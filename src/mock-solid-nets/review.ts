// Review text and highlights: what decides each option, in words, on the
// drawing (red) and on the net (orange).

import { geoAnchor } from './geom/designs';
import { DESIGN_TH } from './geom/designs';
import { sharedEdge } from './geom/net';
import { SHAPE_TH } from './geom/shapes';
import { rotateD, srcOf } from './generate/solid';
import type { DFace, SolidItem } from './types';

export const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

const name = (f: DFace) => DESIGN_TH[f.kind];

/** Faces to outline on option i's drawing (face ids, all seen in it). */
export function optionMarks(item: SolidItem, i: number): number[] {
  const f = item.options[i]!.fault;
  if (!f) return [];
  switch (f.kind) {
    case 'turn':
    case 'wrong':
      return [f.face];
    case 'swap':
    case 'mirror':
      return [...f.faces];
    case 'opposite':
      return [f.face, f.opposite];
  }
}

/** Net faces (solid face ids) that decide option i. */
export function netMarks(item: SolidItem, i: number): number[] {
  const o = item.options[i]!;
  const f = o.fault;
  if (!f) {
    // The answer: the faces it shows that carry a design.
    return o.visible.filter((v) => o.solid.faces[v]!.kind !== 'blank');
  }
  switch (f.kind) {
    case 'turn':
      return [f.face];
    case 'wrong':
      return [f.face, f.from];
    case 'swap':
      return [...f.faces];
    case 'opposite':
      return [f.opposite, f.from];
    case 'mirror':
      return f.faces.map((p) => srcOf(o.solid.faces[p]!));
  }
}

/** The face seen next to `face` (sharing an edge) that lies nearest to point p. */
function neighbourToward(item: SolidItem, i: number, face: number, p: ReturnType<typeof geoAnchor>): DFace | null {
  if (!p) return null;
  const o = item.options[i]!;
  let best: DFace | null = null;
  let bd = Infinity;
  for (const v of o.visible) {
    if (v === face) continue;
    const e = sharedEdge(o.solid.faces[face]!.verts, o.solid.faces[v]!.verts);
    if (!e) continue;
    const m = [(e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2, (e[0][2] + e[1][2]) / 2];
    const d = Math.hypot(m[0]! - p[0], m[1]! - p[1], m[2]! - p[2]);
    if (d < bd) {
      bd = d;
      best = o.solid.faces[v]!;
    }
  }
  return best;
}

/** One Thai line: why option i is right or wrong. */
export function optionLine(item: SolidItem, i: number): string {
  const o = item.options[i]!;
  const f = o.fault;
  if (!f) return 'ถูก — พับแล้วทุกหน้าที่เห็นตรงกับรูปคลี่ ทั้งตำแหน่งและทิศของลาย';
  const shown = (id: number) => o.solid.faces[id]!;
  const truthHere = rotateD(item.truth, o.pose);
  switch (f.kind) {
    case 'turn': {
      const what = name(shown(f.face));
      const right = truthHere.faces[f.face]!;
      const nb = neighbourToward(item, i, f.face, geoAnchor(right.geo));
      const where = nb ? ` — ที่ถูกต้องควรอยู่ฝั่งที่ติดกับ${nb.kind === 'blank' ? 'หน้าว่าง' : name(nb)}` : '';
      return `${what}อยู่ผิดทิศบนหน้าของมัน (หมุนหรือกลับด้าน)${where}`;
    }
    case 'wrong': {
      const right = truthHere.faces[f.face]!;
      return `หน้านี้ต้องเป็น${right.kind === 'blank' ? 'หน้าว่าง' : name(right)} — ${name(shown(f.face))}เป็นของอีกหน้าหนึ่ง (กรอบส้มบนรูปคลี่) ซึ่งมุมนี้มองไม่เห็น`;
    }
    case 'swap': {
      const [a, b] = f.faces;
      const na = shown(a).kind === 'blank' ? 'หน้าว่าง' : name(shown(a));
      const nb = shown(b).kind === 'blank' ? 'หน้าว่าง' : name(shown(b));
      return `${na}กับ${nb}สลับหน้ากัน — บนรูปคลี่สองลายนี้อยู่คนละที่กับในรูปนี้`;
    }
    case 'opposite': {
      const a = name(shown(f.face));
      const b = shown(f.opposite).kind === 'blank' ? 'หน้าว่าง' : name(shown(f.opposite));
      return `${a}กับ${b}อยู่ตรงข้ามกันเมื่อพับ (กรอบส้มบนรูปคลี่) จึงเห็นพร้อมกันไม่ได้`;
    }
    case 'mirror':
      return 'เป็นภาพสะท้อนในกระจกของทรงที่ถูก — ลายรอบมุมเรียงเวียนกลับด้าน';
  }
}

/** The teaching tip for an item. */
export function answerTip(item: SolidItem): string {
  const shape = SHAPE_TH[item.shape];
  const kinds = new Set(item.options.flatMap((o) => (o.fault ? [o.fault.kind] : [])));
  const tips: string[] = [`${shape}: เริ่มจากหน้าที่มีลายชัดที่สุดบนรูปคลี่ แล้วดูว่าหน้าไหนอยู่ติดกับขอบไหนของมัน`];
  if (kinds.has('opposite') || kinds.has('wrong')) tips.push('หน้าที่อยู่ตรงข้ามกันเมื่อพับ ไม่มีทางเห็นพร้อมกัน');
  if (kinds.has('turn') || kinds.has('mirror')) tips.push('ลายที่มีทิศ ให้ดูว่าชี้เข้าหาหน้าไหน แล้วเทียบกับรูป');
  return tips.join(' · ');
}
