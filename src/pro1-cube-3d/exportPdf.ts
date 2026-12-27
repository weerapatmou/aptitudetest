import { I3 } from '@/net-folding/geom/vec';
import { PRINT_LETTERS, buildPageHtml, openPrintWindow, renderAnswerKey, svgOptionBox, svgPromptBox } from '@/shared/exportPdf';
import type { CubeItem } from './generate';
import { BOX_HALF, CAM1, CAM2, cubeFaces, displayFaces, drawFaces, svgString } from './render';

const SIZE = 96;

function questionHtml(item: CubeItem, q: number): string {
  const ref = cubeFaces(item.cube, I3);
  const v1 = svgString(drawFaces(ref, CAM1), { size: SIZE, half: BOX_HALF });
  const v2 = svgString(drawFaces(ref, CAM2), { size: SIZE, half: BOX_HALF });
  const opts = item.options
    .map((o, i) => svgOptionBox(svgString(drawFaces(displayFaces(o.display), CAM1), { size: SIZE - 8, half: BOX_HALF }), PRINT_LETTERS[i]!, SIZE))
    .join('');
  return (
    `<div class="question">` +
    `<div class="q-label">Q${q + 1} — ตัวเลือกใดคือลูกบาศก์ต้นแบบที่ถูกหมุน</div>` +
    `<div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;">` +
    `<div><div style="font-size:9px;color:#64748b;margin-bottom:3px;">ต้นแบบ: มุมมอง 1 (บน หน้า ขวา) · มุมมอง 2 (ล่าง หลัง ซ้าย)</div>` +
    `<div style="display:flex;gap:6px;">${svgPromptBox(v1, SIZE)}${svgPromptBox(v2, SIZE)}</div></div>` +
    `<div><div style="font-size:9px;color:#64748b;margin-bottom:3px;">ตัวเลือก</div><div class="opts-row">${opts}</div></div>` +
    `</div></div>`
  );
}

/** Whole print document: the sheet plus an answer key. */
export function sheetHtml(items: CubeItem[], title = 'Pro 1 · 3D Cube — Practice Sheet'): string {
  const body = items.map(questionHtml).join('');
  const key = renderAnswerKey(items.map((it) => ({ letter: PRINT_LETTERS[it.correctIndex] ?? '?' })));
  return buildPageHtml(title, items.length, body + key);
}

export function exportCubePdf(items: CubeItem[]): void {
  if (items.length) openPrintWindow(sheetHtml(items));
}
