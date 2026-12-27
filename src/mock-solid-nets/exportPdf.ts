import { createElement } from 'react';
import { MOCK_SOURCE } from '@/mock';
import { PRINT_C, PRINT_LETTERS, buildPageHtml, openPrintWindow, renderAnswerKey } from '../shared/exportPdf';
import type { SolidItem } from './types';
import { NetDrawing } from './render/NetDrawing';
import { SolidDrawing } from './render/SolidDrawing';
import { shapeExtent } from './generate/item';

// Print sheet built from the item data (the app shows one item at a time),
// with no review marks. The drawings are the app's own components rendered
// to static SVG.

type Render = (el: ReturnType<typeof createElement>) => string;

export function sheetBody(items: SolidItem[], render: Render): string {
  const C = PRINT_C;
  return items
    .map((it, q) => {
      const net = render(createElement(NetDrawing, { net: it.net }));
      const extent = shapeExtent(it.shape);
      const opts = it.options
        .map(
          (o, i) =>
            `<div style="position:relative;width:104px;height:104px;border:1.5px solid ${C.border};border-radius:7px;padding:3px;">` +
            `<span class="opt-letter">${PRINT_LETTERS[i]}</span>` +
            render(createElement(SolidDrawing, { solid: o.solid, extent })) +
            `</div>`,
        )
        .join('');
      return (
        `<div class="question">` +
        `<div class="q-label">Q${q + 1} — พับรูปคลี่แล้วได้ทรงใด</div>` +
        `<div style="width:300px;height:170px;margin-bottom:8px;">${net}</div>` +
        `<div class="opts-row">${opts}</div></div>`
      );
    })
    .join('');
}

export async function exportSolidNetsPdf(items: SolidItem[]): Promise<void> {
  const { renderToStaticMarkup } = await import('react-dom/server');
  const body = sheetBody(items, renderToStaticMarkup);
  const key = renderAnswerKey(items.map((it) => ({ letter: PRINT_LETTERS[it.correctIndex] ?? '?' })));
  const note = `<p style="font-size:10px;color:${PRINT_C.textDim};margin-bottom:10px;">${MOCK_SOURCE}</p>`;
  openPrintWindow(buildPageHtml('Solid Nets — Practice Sheet', items.length, note + body + key));
}
