// Printable board: both 5×5 grids side by side, a line to write pairs on,
// then (on a new page) the answer key and the 10 lures with their reasons.

import { PRINT_C, buildPageHtml, openPrintWindow } from '@/shared/exportPdf';
import { lureReason } from './explain';
import { shapeSvgString } from './Tile';
import { LEVEL_NAME, SOURCE } from './meta';
import type { Board, Tile } from './types';

const C = PRINT_C;
const SIZE = 52;

function gridHtml(title: string, tiles: Tile[], b: Board): string {
  const rows: string[] = [];
  for (let r = 0; r < 5; r++) {
    const cells = tiles
      .slice(r * 5, r * 5 + 5)
      .map(
        (t) =>
          `<td style="padding:2px;"><div data-pdf-tile="${t.label}" style="width:${SIZE + 6}px;border:1px solid ${C.text};border-radius:4px;overflow:hidden;background:#fff;">` +
          `<div style="width:${SIZE}px;height:${SIZE}px;padding:3px;">${shapeSvgString(b.shapes[t.shape]!, SIZE)}</div>` +
          `<div style="border-top:1px solid ${C.border};background:#f1f5f9;text-align:center;font-size:11px;font-weight:700;line-height:15px;">${t.label}</div></div></td>`,
      )
      .join('');
    rows.push(`<tr>${cells}</tr>`);
  }
  return `<div style="display:inline-block;vertical-align:top;margin-right:18px;"><p style="font-size:11px;font-weight:700;margin-bottom:4px;">${title}</p><table style="border-collapse:collapse;">${rows.join('')}</table></div>`;
}

export function boardHtml(b: Board, title = 'Scan Similarity Matching — จับคู่รูปที่เหมือน'): string {
  const intro =
    `<p style="font-size:11px;color:${C.textDim};margin-bottom:8px;">หาคู่รูปที่เหมือนกันทุกจุด (รูปร่าง ขนาด มุมเอียง) ข้ามสองกลุ่ม แล้วเขียน เช่น 7S · ` +
    `20 คู่ + ตัวหลอกกลุ่มละ 5 · ${LEVEL_NAME[b.level]} · seed ${b.seed} · ${SOURCE}</p>`;
  const grids = `<div style="margin-bottom:12px;">${gridHtml('Group 1 · กลุ่ม 1 (1–25)', b.g1, b)}${gridHtml('Group 2 · กลุ่ม 2 (A–Y)', b.g2, b)}</div>`;
  const blanks = Array.from({ length: 20 }, (_, i) => `<span style="display:inline-block;width:64px;border-bottom:1px solid ${C.text};margin:0 6px 14px 0;font-size:9px;color:${C.textDim};">${i + 1}.</span>`).join('');
  const sheet = `<div style="page-break-after:always;">${grids}<p style="font-size:11px;margin:6px 0;">คำตอบ:</p><div>${blanks}</div></div>`;
  const key =
    `<div class="answer-key"><div class="ak-title">ANSWER KEY · 20 คู่</div><div class="ak-grid">` +
    b.pairs.map((p) => `<div class="ak-cell" data-pdf-key><span class="ak-qnum">${p.num}</span><span class="ak-letter">${p.letter}</span></div>`).join('') +
    `</div><p style="font-size:10px;color:${C.textDim};margin-top:10px;margin-bottom:4px;">ตัวหลอก (ไม่มีคู่)</p><ol style="font-size:10px;padding-left:16px;">` +
    b.lures.map((l) => `<li data-pdf-lure>${lureReason(b, l)}</li>`).join('') +
    `</ol></div>`;
  return buildPageHtml(title, 20, intro + sheet + key);
}

export function exportBoardPdf(b: Board): void {
  openPrintWindow(boardHtml(b));
}
