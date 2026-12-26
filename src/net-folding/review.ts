import { goodPoses } from './generate';
import { faceCenter, faceNormal, rotateSolid } from './geom/solids';
import { near } from './geom/vec';
import { visibleFaces, visibleGlyphs } from './geom/view';
import { GLYPHS } from './glyphs';
import type { NetItem, OptionError, SolidView } from './types';

const LETTERS = ['A', 'B', 'C', 'D'];
const gname = (g: number) => GLYPHS[g]?.th ?? '?';

/** One-line reason why an option cannot be folded from the net (Thai). */
export function reasonText(item: NetItem, i: number): string {
  const e = item.errors[i];
  const L = LETTERS[i];
  if (!e) {
    return item.direction === 'forward'
      ? `${L} ถูก — หมุนกล่องที่พับจริงจะเห็นสามหน้านี้ ทิศสัญลักษณ์ตรงกันทุกหน้า`
      : `${L} ถูก — พับแบบคลี่นี้แล้ว หมุนให้มุมเดียวกับโจทย์ได้ทุกหน้า`;
  }
  return `${L} ผิด — ${errorText(e)}`;
}

export function errorText(e: OptionError): string {
  switch (e.type) {
    case 'rotate':
      return `สัญลักษณ์${gname(e.glyphs[0]!)}หมุนผิดทิศ เมื่อพับจริงจะชี้ไปอีกทาง`;
    case 'swap':
      return `${gname(e.glyphs[0]!)}กับ${gname(e.glyphs[1]!)}สลับที่กัน ลำดับหน้ารอบมุมจึงกลับด้าน`;
    case 'mirror':
      return 'เป็นภาพสะท้อนกระจกของกล่องจริง ลำดับหน้ารอบมุมกลับด้านทั้งหมด';
    case 'opposite':
      return `${gname(e.glyphs[0]!)}กับ${gname(e.glyphs[1]!)}อยู่ตรงข้ามกันเมื่อพับ จึงมองเห็นพร้อมกันไม่ได้`;
  }
}

/**
 * For a wrong option drawing: the real solid turned so it shows the same
 * glyphs from the same sides as far as possible — "this is what that corner
 * really looks like". Null when no pose shows the same glyph set (e.g. the
 * opposite-faces giveaway).
 */
export function trueCounterpart(item: NetItem, view: SolidView): SolidView | null {
  const want = visibleGlyphs(view).join(',');
  const shown = visibleFaces(rotateSolid(view.solid, view.pose));
  let best: { v: SolidView; score: number } | null = null;
  for (const pose of goodPoses(item.truth)) {
    const v: SolidView = { solid: item.truth, pose };
    if (visibleGlyphs(v).join(',') !== want) continue;
    const faces = visibleFaces(rotateSolid(item.truth, pose));
    let score = 0;
    for (const f of faces) {
      const g = shown.find((x) => x.glyph === f.glyph);
      if (g && near(faceNormal(g), faceNormal(f))) score += 2;
      if (g && near(faceCenter(g), faceCenter(f)) && near(g.up, f.up)) score += 1;
    }
    if (!best || score > best.score) best = { v, score };
  }
  return best?.v ?? null;
}
