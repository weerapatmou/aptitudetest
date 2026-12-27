import type { Pro1Level } from '@/pro1';
import { buildPageHtml, openPrintWindow, PRINT_C, renderAnswerKey } from '@/shared/exportPdf';
import { LEVELS, VIEW_SIDE } from './difficulty';
import { lineD, pathD } from './geom/vec';
import { OUTLINE_THAI } from './geom/outlines';
import { pieceTransform } from './draw';
import { KIND_WHY, LETTERS, type JigsawItem } from './types';

const INK = '#111827';
/** px per unit on paper. */
const S = 0.95;

export function panelSvg(item: JigsawItem): string {
  const { w, h } = item.panel;
  const pieces = item.pieces
    .map(
      (p) =>
        `<g transform="${pieceTransform(p)}"><path d="${pathD(p.shape)}" fill="#e5e7eb" stroke="${INK}" stroke-width="1.4" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></g>`,
    )
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${(w * S).toFixed(0)}" height="${(h * S).toFixed(0)}" viewBox="0 0 ${w} ${h}">${pieces}</svg>`;
}

export function figureSvg(item: JigsawItem, i: number): string {
  const s = VIEW_SIDE;
  const o = item.options[i]!;
  const cuts = o.figure.cuts
    .map((c) => `<path d="${lineD(c.pts)}" fill="none" stroke="${INK}" stroke-width="1.3" vector-effect="non-scaling-stroke"/>`)
    .join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${(s * S).toFixed(0)}" height="${(s * S).toFixed(0)}" viewBox="${-s / 2} ${-s / 2} ${s} ${s}">` +
    cuts +
    `<path d="${pathD(item.outlinePoly)}" fill="none" stroke="${INK}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`
  );
}

function renderItem(item: JigsawItem, n: number): string {
  const opts = item.options
    .map(
      (_, i) =>
        `<div style="position:relative;border:1.5px solid ${PRINT_C.border};border-radius:7px;padding:3px;">` +
        `<span style="position:absolute;top:2px;left:5px;font-size:10px;font-weight:700;color:${PRINT_C.textDim};">${LETTERS[i]}</span>${figureSvg(item, i)}</div>`,
    )
    .join('');
  return (
    `<div class="question"><div class="q-label">Q${n}</div>` +
    `<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">` +
    `<div style="border:2px solid ${PRINT_C.border};border-radius:7px;padding:3px;">${panelSvg(item)}</div>${opts}</div></div>`
  );
}

/** Opens a printable sheet of `items` with the answer key and why each wrong figure fails. */
export function exportJigsawPdf(items: JigsawItem[], level: Pro1Level, seed: number): void {
  if (items.length === 0) return;
  const body = items.map((it, i) => renderItem(it, i + 1)).join('');
  const key = renderAnswerKey(items.map((it) => ({ letter: LETTERS[it.answer]! })));
  const notes =
    `<div class="answer-key"><div class="ak-title">เฉลยละเอียด</div>` +
    items
      .map((it, i) => {
        const n = it.pieces.length;
        const flips = it.pieces.filter((p) => p.flip).length;
        const wrong = it.options
          .map((o, j) => (j === it.answer ? '' : `${LETTERS[j]}: ${KIND_WHY[o.kind](n, o.bad.length)}`))
          .filter(Boolean)
          .join(' · ');
        return `<div style="font-size:11px;margin:4px 0;"><b>Q${i + 1} = ${LETTERS[it.answer]}</b> (${OUTLINE_THAI[it.outline]}, ${n} ชิ้น, พลิก ${flips} ชิ้น) — ${wrong}</div>`;
      })
      .join('') +
    `</div>`;
  const title = `Jigsaw — ${LEVELS[level].label} · seed ${seed}`;
  openPrintWindow(buildPageHtml(title, items.length, body + key + notes));
}
