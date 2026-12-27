import type { HiddenItem, ShapeDef } from '../types';
import { LABELS } from '../types';
import type { ShapeEdge } from './shapes';

/** Thai name of an edge by where it sits on the shape: "ด้านบน", "ด้านเฉียงขวาล่าง", … */
export function edgeName(shape: ShapeDef, e: ShapeEdge): string {
  const a = shape.pts[e.from]!;
  const b = shape.pts[(e.from + 1) % shape.pts.length]!;
  const mx = (a[0] + b[0]) / 2 - shape.w / 2;
  const my = (a[1] + b[1]) / 2 - shape.h / 2;
  const v = my < 0 ? 'บน' : my > 0 ? 'ล่าง' : 'กลาง';
  const h = mx < 0 ? 'ซ้าย' : mx > 0 ? 'ขวา' : 'กลาง';
  if (e.dir === 'H') return `ด้านแนวนอน${v === 'กลาง' ? 'ตรงกลาง' : `ด้าน${v}`}`;
  if (e.dir === 'V') return `ด้านแนวตั้ง${h === 'กลาง' ? 'ตรงกลาง' : `ด้าน${h}`}`;
  return `ด้านเฉียง${h === 'กลาง' ? '' : h}${v === 'กลาง' ? '' : v}`;
}

export type OptionReason = {
  label: string;
  isAnswer: boolean;
  /** Wrong shape with every edge but one drawn somewhere. */
  almost: boolean;
  /** Index of the missing edge when `almost`. */
  missingEdge: number | null;
  text: string;
};

/** One line per option: why it is (or is not) the hidden shape. */
export function explainItem(item: HiddenItem, legend: readonly ShapeDef[]): OptionReason[] {
  return legend.map((shape, i) => {
    const n = shape.edges.length;
    const label = LABELS[i]!;
    if (i === item.answerIndex) {
      const run = item.stats.continued;
      return {
        label,
        isAnswer: true,
        almost: false,
        missingEdge: null,
        text:
          `ครบทั้ง ${n} ด้าน ขนาดและมุมเท่ารูปต้นแบบ (สีส้ม)` +
          (run > 0 ? ` · ${run} ด้านมีเส้นต่อยาวเลยมุมออกไป จึงมองไม่เห็นว่าเป็นมุม` : ''),
      };
    }
    const near = item.near[i]!;
    if (near.coveredCount === n - 1) {
      const miss = near.covered.indexOf(false);
      return {
        label,
        isAnswer: false,
        almost: true,
        missingEdge: miss,
        text: `เกือบครบ: มี ${n - 1}/${n} ด้าน แต่ขาด${edgeName(shape, shape.edges[miss]!)} (เส้นประแดง)`,
      };
    }
    const c = near.coveredCount;
    return {
      label,
      isAnswer: false,
      almost: false,
      missingEdge: null,
      text:
        c <= 1
          ? `ไม่มีตำแหน่งไหนในรูปที่มีด้านของรูปนี้ครบเกิน ${c} ด้าน`
          : `ใกล้ที่สุดมีแค่ ${c}/${n} ด้าน — ขาดไป ${n - c} ด้าน (เส้นประแดง)`,
    };
  });
}
