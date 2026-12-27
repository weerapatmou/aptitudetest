// Printable sheet: numbered rows (LINE A | LINE B | the letter scale to
// circle) in the typewriter face, and an answer key, through the shared
// print helpers.

import { PRINT_C, buildPageHtml, openPrintWindow, renderAnswerKey } from '@/shared/exportPdf';
import { LEVEL_LABEL } from '@/pro1';
import { ROW_FONT_STACK } from './RowText';
import { SCALES, choiceOf, letterOf, lineOf, type Sheet } from './types';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const C = PRINT_C;

export function sheetHtml(sheet: Sheet, title = 'Pro 1 Deviation — ตรวจชื่อและตัวเลข'): string {
  const sc = SCALES[sheet.scale];
  const cell = `padding:5px 8px;border-bottom:1px solid ${C.border};vertical-align:top;`;
  const mono = `font-family:${ROW_FONT_STACK.replace(/"/g, "'")};font-size:12.5px;color:#111;`;
  const cap = `display:block;font-family:sans-serif;font-size:8px;font-weight:700;color:#1667d9;letter-spacing:.04em;`;
  const scaleCells = sc.letters
    .map((L, i) => `<span style="display:inline-block;width:20px;text-align:center;">${L}<br><span style="font-size:8px;color:${C.textDim};">${sc.hints[i]}</span></span>`)
    .join('');
  const rows = sheet.items
    .map(
      (it, i) =>
        `<tr data-pdf-row="${i}" style="break-inside:avoid;">` +
        `<td style="${cell}color:${C.textDim};font-size:10px;">${i + 1}</td>` +
        `<td style="${cell}"><span style="${cap}">LINE A</span><span style="${mono}">${esc(lineOf(it.left))}</span></td>` +
        `<td style="${cell}"><span style="${cap}">LINE B</span><span style="${mono}">${esc(`${it.right.name} ${it.right.number}`)}</span></td>` +
        `<td style="${cell}font-size:11px;white-space:nowrap;">${scaleCells}</td>` +
        `</tr>`,
    )
    .join('');
  const table =
    `<p style="font-size:11px;color:${C.textDim};margin-bottom:8px;">นับจุดที่ LINE B ต่างจาก LINE A: ตัวเปลี่ยน / ตัวหาย / ตัวเกิน / สลับสองตัว = 1 จุด · ` +
    `วงตัวอักษร ${sc.letters.map((L, i) => `${L}=${sc.hints[i]}`).join(' ')} · ห้ามข้าม ห้ามย้อน ห้ามทด · ` +
    `${sheet.items.length} ข้อ · ระดับ ${LEVEL_LABEL[sheet.level]} · seed ${sheet.seed}</p>` +
    `<table style="width:100%;border-collapse:collapse;">` +
    `<thead><tr style="font-size:10px;color:${C.textDim};text-align:left;"><th>#</th><th>LINE A</th><th>LINE B</th><th>คำตอบ</th></tr></thead>` +
    `<tbody>${rows}</tbody></table>`;
  const key = renderAnswerKey(sheet.items.map((it) => ({ letter: letterOf(choiceOf(it.answer, sheet.scale), sheet.scale) })));
  return buildPageHtml(title, sheet.items.length, table + key);
}

export function exportDeviationPdf(sheet: Sheet): void {
  openPrintWindow(sheetHtml(sheet));
}
