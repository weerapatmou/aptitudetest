// Printable sheet: numbered rows (original | copy | errors ___) and an
// answer key, through the shared print helpers.

import { PRINT_C, buildPageHtml, openPrintWindow, renderAnswerKey } from '@/shared/exportPdf';
import { LEVEL_LABEL } from '@/pro1';
import { nameOf, type Sheet } from './types';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const C = PRINT_C;

export function sheetHtml(sheet: Sheet, title = 'Pro 1 Deviation — ตรวจชื่อและตัวเลข'): string {
  const cell = `padding:5px 8px;border-bottom:1px solid ${C.border};`;
  const rows = sheet.items
    .map(
      (it, i) =>
        `<tr data-pdf-row="${i}">` +
        `<td style="${cell}color:${C.textDim};font-size:10px;">${i + 1}</td>` +
        `<td style="${cell}">${esc(nameOf(it.left))}</td><td style="${cell}text-align:right;">${esc(it.left.number)}</td>` +
        `<td style="${cell}border-left:2px solid ${C.border};">${esc(it.right.name)}</td><td style="${cell}text-align:right;">${esc(it.right.number)}</td>` +
        `<td style="${cell}color:${C.textDim};font-size:11px;white-space:nowrap;">0 1 2 3 4</td>` +
        `</tr>`,
    )
    .join('');
  const table =
    `<p style="font-size:11px;color:${C.textDim};margin-bottom:8px;">นับจุดที่สำเนา (ขวา) ต่างจากต้นฉบับ (ซ้าย): แทนที่ / หาย / เกิน / สลับ = 1 จุด · ` +
    `${sheet.items.length} ข้อ · ระดับ ${LEVEL_LABEL[sheet.level]} · seed ${sheet.seed}</p>` +
    `<table style="width:100%;border-collapse:collapse;font-family:'IBM Plex Sans',Verdana,Tahoma,sans-serif;font-size:12px;">` +
    `<thead><tr style="font-size:10px;color:${C.textDim};text-align:left;"><th>#</th><th colspan="2">ต้นฉบับ</th><th colspan="2">สำเนา</th><th>จุดผิด</th></tr></thead>` +
    `<tbody>${rows}</tbody></table>`;
  const key = renderAnswerKey(sheet.items.map((it) => ({ letter: String(it.answer) })));
  const font = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600&display=swap">`;
  return buildPageHtml(title, sheet.items.length, font + table + key);
}

export function exportDeviationPdf(sheet: Sheet): void {
  openPrintWindow(sheetHtml(sheet));
}
