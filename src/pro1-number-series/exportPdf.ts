import type { Pro1Level } from '@/pro1';
import { PRINT_C, buildPageHtml, openPrintWindow, renderAnswerKey } from '@/shared/exportPdf';
import { LETTERS, type Item } from './types';
import { fmt, type Frac } from './generate/frac';
import { LEVELS } from './difficulty';

const C = PRINT_C;

/** A term as print HTML: fractions stacked like on screen. */
export function fracHtml(v: Frac): string {
  if (v.d === 1) return fmt(v);
  const sign = v.n < 0 ? '−' : '';
  return (
    `${sign}<span style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;font-size:0.8em;line-height:1;">` +
    `<span>${Math.abs(v.n)}</span><span style="border-top:1.5px solid currentColor;width:100%;margin:1px 0;"></span><span>${v.d}</span></span>`
  );
}

function renderItem(it: Item, n: number): string {
  const terms = it.terms
    .map((t, i) => (i === it.blank ? `<span style="color:${C.fill};font-weight:700;">&nbsp;?&nbsp;</span>` : fracHtml(t)))
    .join('<span style="color:#94a3b8;">,&nbsp;&nbsp;</span>');
  const opts = it.options
    .map((o, i) => `<span style="display:inline-flex;align-items:center;gap:4px;margin-right:22px;"><b>${LETTERS[i]})</b> ${fracHtml(o.value)}</span>`)
    .join('');
  return (
    `<div class="question"><div class="q-label">Q${n}</div>` +
    `<div style="font-size:18px;font-weight:700;margin:4px 0 10px;display:flex;align-items:center;flex-wrap:wrap;">${terms}</div>` +
    `<div style="font-size:13px;display:flex;align-items:center;flex-wrap:wrap;">${opts}</div></div>`
  );
}

/** Opens a printable sheet of `items` with the answer key and each item's rule. */
export function exportNumberSeriesPdf(items: Item[], level: Pro1Level, seed: number): void {
  if (items.length === 0) return;
  const body = items.map((it, i) => renderItem(it, i + 1)).join('');
  const key = renderAnswerKey(items.map((it) => ({ letter: LETTERS[it.answer]! })));
  const rules =
    `<div class="answer-key"><div class="ak-title">RULES · กฎของแต่ละข้อ</div>` +
    items.map((it, i) => `<div style="font-size:11px;margin:3px 0;"><b>Q${i + 1}</b> ${LETTERS[it.answer]} — ${it.rule}</div>`).join('') +
    `</div>`;
  const title = `Pro 1 Number Series — ${LEVELS[level].label} · seed ${seed}`;
  openPrintWindow(buildPageHtml(title, items.length, body + key + rules));
}
