import { PRINT_LETTERS, buildPageHtml, openPrintWindow, renderAnswerKey } from '@/shared/exportPdf';
import type { ApproxItem } from '@/pro1-approximation/types';
import type { MemorySet } from './types';
import { renderParagraph } from './generate';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const BREAK = '<div style="page-break-before:always;height:0;"></div>';

/**
 * Printable sitting: page 1 the passage (read 3:30, then turn over), then the
 * approximation sheet, then the questions, then the answer keys.
 */
export function memorySheetHtml(set: MemorySet, approx: ApproxItem[]): string {
  const p = set.passage;
  const passage =
    `<div class="question"><div class="q-label">PASSAGE — read for 3 minutes 30 seconds, then turn the page over. No notes.</div>` +
    `<div style="font-family:Georgia,serif;font-size:14px;line-height:1.7;">` +
    `<div style="font-size:17px;font-weight:700;margin-bottom:8px;">${esc(p.title)}</div>` +
    p.paragraphs.map((segs) => `<p style="margin:0 0 9px;">${esc(renderParagraph(segs, p.facts))}</p>`).join('') +
    `</div></div>`;
  const approxHtml =
    `<div class="q-label" style="margin:6px 0 10px;">APPROXIMATION — choose the value closest to the exact answer</div>` +
    approx
      .map(
        (it, i) =>
          `<div class="question"><b>A${i + 1}.</b> <span style="font-size:16px;">${esc(it.expr)}</span>` +
          `<div class="opts-row" style="margin-top:6px;">` +
          it.options.map((o, c) => `<span style="margin-right:14px;font-size:13px;">${PRINT_LETTERS[c]} ${esc(o.label)}</span>`).join('') +
          `</div></div>`,
      )
      .join('');
  const questions =
    `<div class="q-label" style="margin:6px 0 10px;">QUESTIONS — answer from memory</div>` +
    set.questions
      .map(
        (q, i) =>
          `<div class="question"><div style="font-size:13px;margin-bottom:6px;"><b>Q${i + 1}.</b> ${esc(q.stem)}</div>` +
          `<div class="opts-row">` +
          q.options.map((o, c) => `<span style="margin-right:16px;font-size:13px;">${PRINT_LETTERS[c]} ${esc(o.text)}</span>`).join('') +
          `</div></div>`,
      )
      .join('');
  const keys =
    renderAnswerKey(set.questions.map((q) => ({ letter: PRINT_LETTERS[q.correctIndex] ?? '?' }))) +
    `<div class="answer-key"><div class="ak-title">APPROXIMATION KEY</div><div class="ak-grid">` +
    approx
      .map(
        (it, i) =>
          `<div class="ak-cell"><span class="ak-qnum">A${i + 1}</span><span class="ak-letter">${PRINT_LETTERS[it.correctIndex]}</span></div>`,
      )
      .join('') +
    `</div></div>`;
  return buildPageHtml(`Pro 1 Memory Passage — ${p.title}`, set.questions.length, passage + BREAK + approxHtml + BREAK + questions + keys);
}

export function exportMemoryPdf(set: MemorySet, approx: ApproxItem[]): void {
  openPrintWindow(memorySheetHtml(set, approx));
}
