import { PRINT_LETTERS, buildPageHtml, openPrintWindow, renderAnswerKey } from '@/shared/exportPdf';
import { frameSvgString } from './FrameSvg';
import type { SeriesItem } from './types';

const box = (svg: string, label: string, size = 74, dashed = false) =>
  `<div style="display:inline-flex;flex-direction:column;align-items:center;gap:2px;">` +
  `<div class="svg-box" style="width:${size}px;height:${size}px;${dashed ? 'border-style:dashed;' : ''}">${svg}</div>` +
  `<span style="font-size:9px;color:#64748b;">${label}</span></div>`;

export function seriesSheetHtml(items: SeriesItem[], title: string): string {
  const body = items
    .map((it, q) => {
      const frames = it.frames
        .slice(0, 5)
        .map((f, i) => box(frameSvgString(it.scene, f, `q${q}f${i}`), String(i + 1)))
        .join('');
      const slots = [6, 7].map((n) => box('<div style="font-size:22px;color:#94a3b8;">?</div>', String(n), 74, true)).join('');
      const opts = it.options.map((o, i) => box(frameSvgString(it.scene, o, `q${q}o${i}`), PRINT_LETTERS[i]!, 74)).join('');
      return (
        `<div class="question">` +
        `<div class="q-label">Q${q + 1} — เลือกภาพที่ 6 และ 7</div>` +
        `<div style="display:flex;gap:6px;flex-wrap:wrap;">${frames}${slots}</div>` +
        `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">${opts}</div>` +
        `</div>`
      );
    })
    .join('');
  const key = renderAnswerKey(items.map((it) => ({ letter: `${PRINT_LETTERS[it.answer[0]]}${PRINT_LETTERS[it.answer[1]]}` })));
  return buildPageHtml(title, items.length, body + key.replace('ANSWER KEY', 'ANSWER KEY (ภาพที่ 6, ภาพที่ 7)'));
}

export function exportSeriesPdf(items: SeriesItem[], title = 'Series Picture — Practice Sheet'): void {
  openPrintWindow(seriesSheetHtml(items, title));
}
