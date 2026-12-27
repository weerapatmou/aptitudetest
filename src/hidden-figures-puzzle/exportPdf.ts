import type { HiddenItem, HiddenSession, ShapeDef } from './types';
import { LABELS } from './types';
import { segEnds } from './generate/lattice';
import { PRINT_C, buildPageHtml, openPrintWindow, renderAnswerKey } from '../shared/exportPdf';

// Print sheet built from the session data (not the DOM), so review overlays
// never leak into it. Legend and figures share one px-per-unit scale, so a
// printed legend shape is exactly the size it is hidden at.

const U = 9; // px per lattice unit on paper
const SW = 1.2; // stroke, px

function figureSvg(item: HiddenItem): string {
  const n = item.size;
  const pad = 0.4;
  const lines = item.segments
    .map((s) => {
      const [a, b] = segEnds(s);
      return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
    })
    .join('');
  const px = (n + 2 * pad) * U;
  // The print CSS sizes every svg to its box, so the box carries the size.
  return (
    `<div style="width:${px}px;height:${px}px;">` +
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${n + 2 * pad} ${n + 2 * pad}">` +
    `<g stroke="${PRINT_C.text}" stroke-width="${SW / U}" stroke-linecap="round">${lines}</g></svg></div>`
  );
}

function legendSvg(shape: ShapeDef): string {
  const box = 4.6;
  const ox = (box - shape.w) / 2;
  const oy = (box - shape.h) / 2;
  const pts = shape.pts.map((p) => `${p[0] + ox},${p[1] + oy}`).join(' ');
  return (
    `<div style="width:${box * U}px;height:${box * U}px;">` +
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box} ${box}">` +
    `<polygon points="${pts}" fill="none" stroke="${PRINT_C.text}" stroke-width="${SW / U}"/></svg></div>`
  );
}

export function sheetHtml(session: HiddenSession): string {
  const C = PRINT_C;
  const legend = session.legend
    .map(
      (s, i) =>
        `<div style="display:flex;flex-direction:column;align-items:center;gap:3px;">` +
        `<div style="border:1px solid ${C.border};border-radius:6px;padding:2px;">${legendSvg(s)}</div>` +
        `<span style="font-size:11px;font-weight:700;color:${C.fill};">${LABELS[i]}</span></div>`,
    )
    .join('');
  const preamble =
    `<div class="question"><div class="q-label">Simple shapes — each figure hides exactly one, same size and angle (no turning, flipping or resizing)</div>` +
    `<div style="display:flex;gap:14px;align-items:flex-end;">${legend}</div></div>`;
  const items = session.items
    .map(
      (it, i) =>
        `<div style="display:inline-flex;flex-direction:column;align-items:center;gap:4px;margin:4px 6px 10px;vertical-align:top;page-break-inside:avoid;">` +
        `<div class="q-label" style="margin:0;">Q${i + 1} &nbsp; A &nbsp; B &nbsp; C &nbsp; D &nbsp; E</div>${figureSvg(it)}</div>`,
    )
    .join('');
  const key = renderAnswerKey(session.items.map((it) => ({ letter: LABELS[it.answerIndex]! })));
  return buildPageHtml(
    `Hidden Figures — ${session.difficulty} · seed ${session.seed}`,
    session.items.length,
    preamble + `<div>${items}</div>` + key,
  );
}

export function exportHiddenFiguresPdf(session: HiddenSession | null): void {
  if (!session) return;
  openPrintWindow(sheetHtml(session));
}
