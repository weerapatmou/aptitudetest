// Printable sheet: pages of 20 numbered rows (MODEL | A–E) like the
// booklet's table, then an answer key, through the shared print helpers.

import { PRINT_C, buildPageHtml, openPrintWindow, renderAnswerKey } from '@/shared/exportPdf';
import { MOCK_LEVEL_LABEL } from '@/pro1';
import { MOCK_SOURCE } from '@/mock';
import { PAGE_SIZE } from './difficulty';
import { glyphSvgString } from './glyph/shapes';
import { LETTERS, type Sheet } from './types';

const C = PRINT_C;
const SIZE = 46;

export function sheetHtml(sheet: Sheet, title = 'Similarity — หารูปที่เหมือน'): string {
  const cell = `padding:3px 5px;border-bottom:1px solid ${C.border};text-align:center;`;
  const head =
    `<tr style="font-size:10px;color:${C.textDim};"><th style="width:28px">#</th><th>MODEL</th>` +
    LETTERS.map((l) => `<th>${l}</th>`).join('') +
    `</tr>`;
  const pages: string[] = [];
  for (let p = 0; p * PAGE_SIZE < sheet.items.length; p++) {
    const rows = sheet.items
      .slice(p * PAGE_SIZE, (p + 1) * PAGE_SIZE)
      .map((it, k) => {
        const i = p * PAGE_SIZE + k;
        const model = `<div style="display:inline-block;width:${SIZE}px;height:${SIZE}px;border:2px solid ${C.text};border-radius:4px;">${glyphSvgString(it.model, SIZE, it.view)}</div>`;
        const opts = it.options
          .map((o) => `<td style="${cell}"><div style="display:inline-block;width:${SIZE}px;height:${SIZE}px;border:1px solid ${C.border};border-radius:4px;">${glyphSvgString(o.glyph, SIZE, it.view)}</div></td>`)
          .join('');
        return `<tr data-pdf-row="${i}"><td style="${cell}color:${C.textDim};font-size:10px;">${i + 1}</td><td style="${cell}">${model}</td>${opts}</tr>`;
      })
      .join('');
    pages.push(
      `<div style="page-break-after:${(p + 1) * PAGE_SIZE < sheet.items.length ? 'always' : 'auto'};margin-bottom:16px;">` +
        `<p style="font-size:10px;color:${C.textDim};margin-bottom:4px;">หน้า ${p + 1}</p>` +
        `<table style="border-collapse:collapse;">${head}<tbody>${rows}</tbody></table></div>`,
    );
  }
  const intro =
    `<p style="font-size:11px;color:${C.textDim};margin-bottom:8px;">เลือกรูปที่เหมือนรูปต้นแบบ (MODEL) ทุกจุด · ` +
    `${sheet.items.length} ข้อ · ${MOCK_LEVEL_LABEL[sheet.level]} · seed ${sheet.seed} · ${MOCK_SOURCE}</p>`;
  const key = renderAnswerKey(sheet.items.map((it) => ({ letter: LETTERS[it.answer]! })));
  return buildPageHtml(title, sheet.items.length, intro + pages.join('') + key);
}

export function exportSimilarityPdf(sheet: Sheet): void {
  openPrintWindow(sheetHtml(sheet));
}
