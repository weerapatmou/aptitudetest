import type { Puzzle } from './types';
import {
  buildPageHtml,
  collectQuestionContainers,
  openPrintWindow,
  renderAnswerKey,
  serializeSvg,
  svgOptionBox,
  svgPromptBox,
} from '../shared/exportPdf';

/** The numbers to circle in a row, e.g. "2,5,7". */
export function answerNumbers(p: Puzzle): string {
  return p.candidates
    .map((c, i) => (c.isMatch ? String(i + 1) : null))
    .filter(Boolean)
    .join(',');
}

function renderRow(svgs: string[], qIdx: number): string {
  const ref = svgs[0] ?? '';
  const cands = svgs.slice(1).map((s, i) => svgOptionBox(s, String(i + 1), 64)).join('');
  return (
    `<div class="question">` +
    `<div class="q-label">Row ${qIdx + 1} — circle every shape that is the reference only rotated (not flipped, not changed)</div>` +
    `<div style="display:flex;gap:10px;align-items:flex-start;">` +
    `<div><div style="font-size:9px;color:#64748b;margin-bottom:3px;">Reference</div>${svgPromptBox(ref, 72)}</div>` +
    `<div><div style="font-size:9px;color:#64748b;margin-bottom:3px;">Mark all that match</div><div class="opts-row">${cands}</div></div>` +
    `</div></div>`
  );
}

export function exportFindingRotatedPdf(puzzles: Puzzle[]): void {
  const containers = collectQuestionContainers();
  if (containers.length === 0) return;
  const body = containers
    .map((container, i) => {
      // Only the question figures (reference first, then the candidates) — never review overlays.
      const svgs = Array.from(container.querySelectorAll<SVGSVGElement>('svg[data-frs-fig]')).map(serializeSvg);
      return renderRow(svgs, i);
    })
    .join('');
  const key = renderAnswerKey(puzzles.slice(0, containers.length).map((p) => ({ letter: answerNumbers(p) })));
  openPrintWindow(buildPageHtml('Finding Rotated Shapes — Practice Sheet', containers.length, body + key));
}
