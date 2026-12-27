import { PRINT_LETTERS, buildPageHtml, openPrintWindow, renderAnswerKey, svgOptionBox, svgPromptBox } from '@/shared/exportPdf';
import type { PaintItem } from './generate';
import { drawingSvgString, staticDrawing } from './drawing';

const SIZE = 112;

function questionHtml(item: PaintItem, q: number): string {
  const p1 = drawingSvgString(staticDrawing(item.parts[0], item.p1.q, item.half), SIZE);
  const p2 = drawingSvgString(staticDrawing(item.parts[1], item.p2.q, item.half), SIZE);
  const opts = item.options
    .map((o, i) => svgOptionBox(drawingSvgString(staticDrawing(o.piece, o.drawing.q, item.half), SIZE - 8), PRINT_LETTERS[i]!, SIZE))
    .join('');
  return (
    `<div class="question">` +
    `<div class="q-label">Q${q + 1} — ลูกบาศก์ 3×3×3 ทาสีน้ำเงินที่ผิวนอก ตัดเป็น 3 ชิ้น (เทา = ด้านใน) · ชิ้นที่ 3 คือข้อใด</div>` +
    `<div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;">` +
    `<div><div style="font-size:9px;color:#64748b;margin-bottom:3px;">ชิ้นที่ 1 · ชิ้นที่ 2</div>` +
    `<div style="display:flex;gap:6px;">${svgPromptBox(p1, SIZE)}${svgPromptBox(p2, SIZE)}</div></div>` +
    `<div><div style="font-size:9px;color:#64748b;margin-bottom:3px;">เลือกชิ้นที่หายไป</div><div class="opts-row">${opts}</div></div>` +
    `</div></div>`
  );
}

/** Whole print document: the sheet plus an answer key. */
export function sheetHtml(items: PaintItem[], title = 'Cube Assembly · Painted — Practice Sheet'): string {
  const body = items.map(questionHtml).join('');
  const key = renderAnswerKey(items.map((it) => ({ letter: PRINT_LETTERS[it.correctIndex] ?? '?' })));
  return buildPageHtml(title, items.length, body + key);
}

export function exportPaintPdf(items: PaintItem[]): void {
  if (items.length) openPrintWindow(sheetHtml(items));
}
