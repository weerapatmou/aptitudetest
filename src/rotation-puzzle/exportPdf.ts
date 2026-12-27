import type { Puzzle } from './model';
import { figureSvgString } from './draw';
import { PRINT_LETTERS, buildPageHtml, openPrintWindow, renderAnswerKey, svgOptionBox, svgPromptBox } from '../shared/exportPdf';

/** One printable question, drawn from the item data (no review overlays). */
export function renderQuestionHtml(puzzle: Puzzle, qIdx: number): string {
  const ref = figureSvgString(puzzle.reference, { rotation: 0, mirrored: false }, puzzle.extent);
  const opts = puzzle.options
    .map((o, i) => svgOptionBox(figureSvgString(o.base, o.display, puzzle.extent), PRINT_LETTERS[i]!, 96))
    .join('');
  return (
    `<div class="question">` +
    `<div class="q-label">Q${qIdx + 1} — Which option is the reference figure, only turned in the plane (not flipped)?</div>` +
    `<div style="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;">` +
    `<div><div style="font-size:9px;color:#64748b;margin-bottom:3px;">Reference</div>${svgPromptBox(ref, 96)}</div>` +
    `<div><div style="font-size:9px;color:#64748b;margin-bottom:3px;">Options</div><div class="opts-row">${opts}</div></div>` +
    `</div></div>`
  );
}

export function buildRotationPdfHtml(puzzles: Puzzle[]): string {
  const body = puzzles.map(renderQuestionHtml).join('');
  const key = renderAnswerKey(puzzles.map((p) => ({ letter: PRINT_LETTERS[p.correctIndex] ?? '?' })));
  return buildPageHtml('Rotation Test — Practice Sheet', puzzles.length, body + key);
}

export function exportRotationPdf(puzzles: Puzzle[]): void {
  if (puzzles.length === 0) return;
  openPrintWindow(buildRotationPdfHtml(puzzles));
}
