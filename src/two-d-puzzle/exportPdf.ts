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

function renderQuestion(puzzle: Puzzle, svgs: string[], qIdx: number): string {
  const promptSvg = svgs[0] ?? '';
  const optSvgs = svgs.slice(1, 5); // 4 options A–D
  const opts = optSvgs.map((s, i) => svgOptionBox(s, PRINT_LETTERS[i]!)).join('');
  const set = puzzle.options[0]!.pieces.length > 1;
  const ask = set
    ? 'Which 2-piece set fills the gap exactly? (rotate only, no flipping)'
    : 'Which piece fills the gap exactly? (rotate only, no flipping)';
  return (
    `<div class="question">` +
    `<div class="q-label">Q${qIdx + 1} — ${ask}</div>` +
    `<div style="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;">` +
    `<div>` +
    `<div style="font-size:9px;color:#64748b;margin-bottom:3px;">Shape with gap</div>` +
    svgPromptBox(promptSvg, 90) +
    `</div>` +
    `<div>` +
    `<div style="font-size:9px;color:#64748b;margin-bottom:3px;">Options</div>` +
    `<div class="opts-row">${opts}</div>` +
    `</div>` +
    `</div>` +
    `</div>`
  );
}

export function exportTwoDPdf(puzzles: Puzzle[]): void {
  const containers = collectQuestionContainers();
  if (containers.length === 0) return;

  const body = containers
    .map((container, i) => {
      const svgs = Array.from(container.querySelectorAll<SVGSVGElement>('svg')).map(serializeSvg);
      return renderQuestion(puzzles[i]!, svgs, i);
    })
    .join('');

  const answerKey = renderAnswerKey(
    puzzles.slice(0, containers.length).map((p) => ({
      letter: PRINT_LETTERS[p.correctIndex] ?? '?',
    })),
  );

  const html = buildPageHtml('2D Puzzle — Practice Sheet', containers.length, body + answerKey);
  openPrintWindow(html);
}
