import { createElement } from 'react';
import { PRINT_C, PRINT_LETTERS, buildPageHtml, openPrintWindow, renderAnswerKey } from '../shared/exportPdf';
import type { BoxItem } from './types';
import { CubeDrawing } from './render/CubeDrawing';
import { NetDrawing } from './render/NetDrawing';

// Print sheet built from the item data (not the DOM, which shows one item at
// a time), with no review marks. The drawings are the same components the
// app uses, rendered to static SVG.

type Render = (el: ReturnType<typeof createElement>) => string;

export function sheetBody(items: BoxItem[], render: Render): string {
  const C = PRINT_C;
  return items
    .map((it, q) => {
      const net = render(createElement(NetDrawing, { layout: it.layout }));
      const opts = it.options
        .map(
          (o, i) =>
            `<div style="position:relative;width:96px;height:96px;border:1.5px solid ${C.border};border-radius:7px;padding:4px;">` +
            `<span class="opt-letter">${PRINT_LETTERS[i]}</span>` +
            render(createElement(CubeDrawing, { view: o.view })) +
            `</div>`,
        )
        .join('');
      return (
        `<div class="question">` +
        `<div class="q-label">Q${q + 1} — พับรูปคลี่แล้วได้กล่องใด</div>` +
        `<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;">` +
        `<div style="width:${Math.min(260, it.layout.cols * 52)}px;">${net}</div>` +
        `<div class="opts-row">${opts}</div></div></div>`
      );
    })
    .join('');
}

export async function exportBoxFoldingPdf(items: BoxItem[]): Promise<void> {
  const { renderToStaticMarkup } = await import('react-dom/server');
  const body = sheetBody(items, renderToStaticMarkup);
  const key = renderAnswerKey(items.map((it) => ({ letter: PRINT_LETTERS[it.correctIndex] ?? '?' })));
  openPrintWindow(buildPageHtml('Pro 1 · Box Folding — Practice Sheet', items.length, body + key));
}
