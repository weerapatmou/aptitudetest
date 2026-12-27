import type { AssemblyPuzzle } from './types';
import {
  PRINT_LETTERS,
  buildPageHtml,
  collectQuestionContainers,
  openPrintWindow,
  renderAnswerKey,
  serializeSvg,
  svgOptionBox,
  svgPromptBox,
} from '../shared/exportPdf';

/** One question: the target, then the five piece sets A–E (all at the item's one scale). */
function renderQuestion(svgs: string[], qIdx: number): string {
  const target = svgs[0] ?? '';
  const opts = svgs
    .slice(1, 6)
    .map((s, i) => svgOptionBox(s, PRINT_LETTERS[i]!, 104))
    .join('');
  return (
    `<div class="question">` +
    `<div class="q-label">Q${qIdx + 1} — Which set of pieces, turned but not flipped, makes the target exactly?</div>` +
    `<div style="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;">` +
    `<div>` +
    `<div style="font-size:9px;color:#64748b;margin-bottom:3px;">Target</div>` +
    svgPromptBox(target, 104) +
    `</div>` +
    `<div>` +
    `<div style="font-size:9px;color:#64748b;margin-bottom:3px;">Options</div>` +
    `<div class="opts-row">${opts}</div>` +
    `</div>` +
    `</div>` +
    `</div>`
  );
}

/**
 * Print the sheet. Only the question cards are copied (target + A–E, tagged
 * `data-pa-card`), never the review animation, and only in their unanswered
 * look: verdict colours are stripped by re-reading each piece's base fill.
 */
export function exportPolygonAssemblyPdf(puzzles: AssemblyPuzzle[]): void {
  const containers = collectQuestionContainers();
  if (containers.length === 0) return;
  const body = containers
    .map((container, i) => {
      const svgs = Array.from(container.querySelectorAll<SVGSVGElement>('svg[data-pa-card]')).map((el) => {
        const copy = el.cloneNode(true) as SVGSVGElement;
        copy.querySelectorAll('path[data-fault]').forEach((p) => {
          p.setAttribute('fill', 'var(--accent)');
          p.setAttribute('fill-opacity', '0.2');
          p.setAttribute('stroke', 'var(--accent)');
          p.setAttribute('stroke-width', '1.6');
          p.removeAttribute('data-fault');
        });
        return serializeSvg(copy);
      });
      return renderQuestion(svgs, i);
    })
    .join('');
  const answerKey = renderAnswerKey(
    puzzles.slice(0, containers.length).map((p) => ({ letter: PRINT_LETTERS[p.correctIndex] ?? '?' })),
  );
  const html = buildPageHtml('Polygon Assembly — Practice Sheet', containers.length, body + answerKey);
  openPrintWindow(html);
}
