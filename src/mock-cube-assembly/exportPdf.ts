import { PRINT_LETTERS, buildPageHtml, openPrintWindow, renderAnswerKey, svgOptionBox, svgPromptBox } from '@/shared/exportPdf';
import type { AsmItem } from './generate';
import { drawingSvgString, staticDrawing } from './drawing';

const SIZE = 104;

function questionHtml(item: AsmItem, q: number): string {
  const p1 = drawingSvgString(staticDrawing(item.parts[0], item.p1.rot, item.p1.view), SIZE);
  const p2 = drawingSvgString(staticDrawing(item.parts[1], item.p2.rot, item.p2.view), SIZE);
  const opts = item.options
    .map((o, i) => svgOptionBox(drawingSvgString(staticDrawing(o.piece, o.drawing.rot, o.drawing.view), SIZE - 8), PRINT_LETTERS[i]!, SIZE))
    .join('');
  return (
    `<div class="question">` +
    `<div class="q-label">Q${q + 1} — ชิ้นที่ 1 + ชิ้นที่ 2 + ? = ลูกบาศก์ 3×3×3 (สีอ่อน = ชั้นบน · เทา = กลาง · เข้ม = ล่าง)</div>` +
    `<div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;">` +
    `<div><div style="font-size:9px;color:#64748b;margin-bottom:3px;">ชิ้นที่ 1 · ชิ้นที่ 2</div>` +
    `<div style="display:flex;gap:6px;">${svgPromptBox(p1, SIZE)}${svgPromptBox(p2, SIZE)}</div></div>` +
    `<div><div style="font-size:9px;color:#64748b;margin-bottom:3px;">ชิ้นที่ 3 คือข้อใด</div><div class="opts-row">${opts}</div></div>` +
    `</div></div>`
  );
}

/** Whole print document: the sheet plus an answer key. */
export function sheetHtml(items: AsmItem[], title = 'Pro 1 · 3D Spatial (cube assembly) — Practice Sheet'): string {
  const body = items.map(questionHtml).join('');
  const key = renderAnswerKey(items.map((it) => ({ letter: PRINT_LETTERS[it.correctIndex] ?? '?' })));
  return buildPageHtml(title, items.length, body + key);
}

export function exportAsmPdf(items: AsmItem[]): void {
  if (items.length) openPrintWindow(sheetHtml(items));
}
