import type { MatchItem } from './model';
import { buildPageHtml, collectQuestionContainers, openPrintWindow, renderAnswerKey, serializeSvg } from '../shared/exportPdf';

const BOX = 78;

function box(svg: string, label: string, size = BOX): string {
  return (
    `<div class="svg-box" style="width:${size}px;height:${size}px;">` +
    `<span class="opt-letter">${label}</span>` +
    svg +
    `</div>`
  );
}

function renderQuestion(item: MatchItem, ref: string, pool: string[], qIdx: number): string {
  // The reference keeps the pool's scale: its box is sized by its own extent relative to a pool cell.
  const xs = item.reference.map((p) => p.x);
  const ys = item.reference.map((p) => p.y);
  const ext = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + 1.6;
  const refSize = Math.round((BOX * ext) / item.cellSpan);
  return (
    `<div class="question">` +
    `<div class="q-label">Q${qIdx + 1} — Pick the TWO pieces that together form the reference (turn, don't flip).</div>` +
    `<div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap;">` +
    `<div><div style="font-size:9px;color:#64748b;margin-bottom:3px;">Reference</div>` +
    `<div style="width:${refSize}px;height:${refSize}px;">${ref}</div></div>` +
    `<div><div style="font-size:9px;color:#64748b;margin-bottom:3px;">Pieces</div>` +
    `<div class="opts-row">${pool.map((s, i) => box(s, String(i + 1))).join('')}</div></div>` +
    `</div></div>`
  );
}

export function exportMatchingPartsPdf(items: MatchItem[]): void {
  if (!items.length) return;
  const containers = collectQuestionContainers();
  if (containers.length === 0) return;
  const body = containers
    .map((el, i) => {
      const item = items[i];
      if (!item) return '';
      const ref = el.querySelector<SVGSVGElement>('svg[data-fig="ref"]');
      const pool = Array.from(el.querySelectorAll<SVGSVGElement>('svg[data-fig="pool"]')).map(serializeSvg);
      return renderQuestion(item, ref ? serializeSvg(ref) : '', pool, i);
    })
    .join('');
  const key = renderAnswerKey(items.map((it) => ({ letter: `${it.answer[0] + 1}+${it.answer[1] + 1}` })));
  openPrintWindow(buildPageHtml('Matching Parts — Practice Sheet', items.length, body + key));
}
