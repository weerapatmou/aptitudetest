// Review text and highlights: what to look at, and why each wrong option is wrong.

import { POSITIONS, POS_NORMAL, apply, isCornerPattern, pdot, pkey, psub, type Face, type Pattern } from './generate/cube';
import { cellVertices, makeFolding, netAdjacentPairs, netSegmentsOfEdge } from './generate/net';
import type { BoxItem } from './types';
import type { NetHighlight } from './render/NetDrawing';

export const PATTERN_TH: Record<Pattern, string> = {
  blank: 'หน้าว่าง',
  solid: 'หน้าทึบ',
  cross: 'เครื่องหมายบวก',
  diag: 'เส้นทแยง',
  stripes: 'ลายแถบ',
  tri: 'สามเหลี่ยมทึบ',
  dot: 'จุด',
  arc: 'เส้นโค้ง',
};

export const POS_TH = ['ด้านบน', 'ด้านหน้า', 'ด้านขวา'] as const;

export const LETTERS = ['A', 'B', 'C', 'D'] as const;

/** Visible neighbours (by position) whose face touches corner c of the drawing. */
function touching(self: number, c: number[]): number[] {
  return [0, 1, 2].filter((k) => k !== self && pdot(POS_NORMAL[POSITIONS[k]!], c as [number, number, number]) === 1);
}

const names = (view: Face[], ks: number[]) => ks.map((k) => PATTERN_TH[view[k]!.pattern]).join('และ');

/** Where the pattern on face `pos` of a TRUE drawing points, in words. */
export function whereItPoints(view: Face[], pos: number): string {
  const f = view[pos]!;
  if (isCornerPattern(f.pattern)) {
    const ks = touching(pos, f.feat[0]!);
    const what = f.pattern === 'tri' ? 'มุมฉากของสามเหลี่ยมควรอยู่ที่มุม' : 'ควรอยู่มุม';
    return ks.length ? `${what}ที่ชิด${names(view, ks)}` : `${what}ที่ไม่ชิดหน้าอื่นที่มองเห็น`;
  }
  if (f.pattern === 'diag') {
    const ends = f.feat.map((c) => touching(pos, c).length);
    return ends.includes(2) ? 'ที่ถูกต้องลากผ่านมุมที่สามหน้าชนกัน' : 'ที่ถูกต้องไม่ผ่านมุมที่สามหน้าชนกัน';
  }
  if (f.pattern === 'stripes') {
    const d = psub(f.feat[1]!, f.feat[0]!);
    const ks = [0, 1, 2].filter((k) => k !== pos && pdot(POS_NORMAL[POSITIONS[k]!], d) === 0);
    return ks.length ? `ที่ถูกต้องขนานกับขอบที่ติด${names(view, ks)}` : '';
  }
  return '';
}

/** One Thai line: why option `i` is right or wrong. */
export function optionLine(item: BoxItem, i: number): string {
  const o = item.options[i]!;
  const f = o.fault;
  if (!f) return 'ถูก — พับรูปคลี่แล้วได้ทั้ง 3 หน้าตรงกัน ลายชี้ทิศเดียวกัน';
  const v = o.view;
  switch (f.kind) {
    case 'turn': {
      const shown = v[f.pos]!;
      const name = PATTERN_TH[shown.pattern];
      const where = POS_TH[f.pos];
      const truth = trueView(item, i);
      const hint = truth ? whereItPoints(truth, f.pos) : '';
      let what: string;
      if (shown.pattern === 'diag') what = `${name}${where}กลับทิศ`;
      else if (shown.pattern === 'stripes') what = `${name}${where}ผิดแนว (หมุนไป 90°)`;
      else if (shown.pattern === 'tri')
        what = f.quarters === 2 ? `${name}${where}กลับด้าน 180°` : `${name}${where}หมุนผิดไป 90°`;
      else what = f.quarters === 2 ? `${name}${where}อยู่มุมตรงข้าม (กลับ 180°)` : `${name}${where}อยู่ผิดมุม (เลื่อนไปมุมข้าง ๆ)`;
      return hint ? `${what} — ${hint}` : what;
    }
    case 'swap': {
      const [a, b] = f.pos;
      return `${PATTERN_TH[v[b]!.pattern]}กับ${PATTERN_TH[v[a]!.pattern]}สลับที่กัน (${POS_TH[a]}/${POS_TH[b]}) — ลำดับรอบมุมกลับด้าน`;
    }
    case 'mirror':
      return 'เป็นภาพสะท้อนในกระจกของกล่องจริง — ลำดับหน้ารอบมุมเวียนกลับด้าน';
    case 'opposite': {
      const a = PATTERN_TH[v[f.pos]!.pattern];
      const b = PATTERN_TH[v[f.oppositeOf]!.pattern];
      return `${a}กับ${b}อยู่ตรงข้ามกันเมื่อพับ จึงเห็นพร้อมกันไม่ได้`;
    }
  }
}

/** The un-faulted drawing a distractor was made from (true cube, same pose). */
export function trueView(item: BoxItem, i: number): Face[] | null {
  const o = item.options[i]!;
  if (o.mirrored) return null;
  return POSITIONS.map((p) => {
    const n = POS_NORMAL[p];
    const f = item.cube.find((g) => pkey(apply(o.pose, g.n)) === pkey(n))!;
    return { n, pattern: f.pattern, feat: f.feat.map((x) => apply(o.pose, x)) };
  });
}

/** Net highlight for option i: the faces it is decided on and the deciding edge. */
export function netHighlight(item: BoxItem, i: number): NetHighlight {
  const d = item.options[i]!.decider;
  const cells = d.faces.map((n) => item.cube.findIndex((f) => pkey(f.n) === pkey(n))).filter((x) => x >= 0);
  const segs = d.edge ? netSegmentsOfEdge(cellVertices(item.layout, makeFolding(item.layout.cells)), d.edge[0], d.edge[1]) : [];
  return { cells, segs };
}

/**
 * The teaching tip for option i (the answer by default): which edge to
 * check, and whether its two faces are already joined on the net.
 */
export function answerTip(item: BoxItem, i = item.correctIndex): string {
  const o = item.options[i]!;
  const [a, b] = o.decider.faces.map((n) => item.cube.findIndex((f) => pkey(f.n) === pkey(n)));
  const pa = PATTERN_TH[item.layout.cells[a!]!.pattern];
  const pb = PATTERN_TH[item.layout.cells[b!]!.pattern];
  if (!o.decider.edge) return `${pa}กับ${pb} (กรอบส้มบนรูปคลี่) พับแล้วอยู่ตรงข้ามกัน — กล่องไม่มีทางเห็นสองหน้านี้พร้อมกัน`;
  const joined = netAdjacentPairs(item.layout.cells).some(
    ([x, y]) => (x === a && y === b) || (x === b && y === a),
  );
  return joined
    ? `ดูขอบที่${pa}ชนกับ${pb} (สีส้ม): ในรูปคลี่สองหน้านี้ติดกันอยู่แล้ว ดูว่าลายชี้เข้าหาขอบนี้หรือไม่`
    : `ดูขอบที่${pa}ชนกับ${pb} (สีส้ม): ในรูปคลี่สองหน้านี้ไม่ติดกัน — เส้นสีส้มสองเส้นจะมาประกบกันเมื่อพับ`;
}
