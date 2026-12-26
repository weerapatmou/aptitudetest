import type { Puzzle } from './types';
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

function renderQuestion(_puzzle: Puzzle, svgs: string[], qIdx: number): string {
  const promptSvg = svgs[0] ?? '';
  const optSvgs = svgs.slice(1, 6); // up to 5 choices A–E

  const opts = optSvgs.map((s, i) => svgOptionBox(s, PRINT_LETTERS[i]!)).join('');

  return (
    `<div class="question">` +
    `<div class="q-label">Q${qIdx + 1} — Which outline is a rotation of the reference shape?</div>` +
    `<div style="display:flex;gap:10px;align-items:flex-start;">` +
    `<div>` +
    `<div style="font-size:9px;color:#64748b;margin-bottom:3px;">Reference</div>` +
    svgPromptBox(promptSvg, 80) +
    `</div>` +
    `<div>` +
    `<div style="font-size:9px;color:#64748b;margin-bottom:3px;">Options</div>` +
    `<div class="opts-row">${opts}</div>` +
    `</div>` +
    `</div>` +
    `</div>`
  );
}

export function exportFindingRotatedPdf(puzzles: Puzzle[]): void {
  const containers = collectQuestionContainers();
  if (containers.length === 0) return;

  const body = containers
    .map((container, i) => {
      // Only the outline figures (question first, then A–E) — not icons or review overlays.
      const svgs = Array.from(container.querySelectorAll<SVGSVGElement>('svg[data-frs-fig]')).map(serializeSvg);
      return renderQuestion(puzzles[i]!, svgs, i);
    })
    .join('');

  const answerKey = renderAnswerKey(
    puzzles.slice(0, containers.length).map((p) => ({
      letter: PRINT_LETTERS[p.correctIndex] ?? '?',
    })),
  );

  const html = buildPageHtml(
    'Finding Rotated Shapes — Practice Sheet',
    containers.length,
    body + answerKey,
  );
  openPrintWindow(html);
}
