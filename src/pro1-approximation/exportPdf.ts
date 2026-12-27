import { PRINT_LETTERS, buildPageHtml, openPrintWindow, renderAnswerKey } from '@/shared/exportPdf';
import type { ApproxItem } from './types';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Printable sheet: the items, an answer key and the rounding path for each. */
export function approxSheetHtml(items: ApproxItem[], title = 'Pro 1 Approximation — Practice Sheet'): string {
  const body = items
    .map(
      (it, i) =>
        `<div class="question"><div class="q-label">Q${i + 1} — choose the value closest to the exact answer</div>` +
        `<div style="font-size:22px;font-weight:700;margin:4px 0 10px;">${esc(it.expr)}</div>` +
        `<div class="opts-row">` +
        it.options
          .map(
            (o, c) =>
              `<div style="border:1.5px solid #e2e8f0;border-radius:7px;padding:6px 10px;min-width:84px;font-size:14px;">` +
              `<span style="font-size:10px;color:#64748b;margin-right:6px;">${PRINT_LETTERS[c]}</span>${esc(o.label)}</div>`,
          )
          .join('') +
        `</div></div>`,
    )
    .join('');
  const key = renderAnswerKey(items.map((it) => ({ letter: PRINT_LETTERS[it.correctIndex] ?? '?' })));
  const paths =
    `<div class="answer-key"><div class="ak-title">ROUNDING PATHS</div>` +
    items
      .map(
        (it, i) =>
          `<div style="font-size:11px;margin-bottom:5px;"><b>Q${i + 1}</b> ${esc(it.expr)}: ` +
          it.path.map((s) => esc(s.text)).join(' → ') +
          `</div>`,
      )
      .join('') +
    `</div>`;
  return buildPageHtml(title, items.length, body + key + paths);
}

export function exportApproxPdf(items: ApproxItem[]): void {
  openPrintWindow(approxSheetHtml(items));
}
