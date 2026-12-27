import { buildPageHtml, openPrintWindow, renderAnswerKey } from '@/shared/exportPdf';
import { LEVEL_LABEL } from '@/pro1';
import { pageSvgString, targetIconString } from './PageView';
import { SHAPE_TH, type Session } from './types';

/** Printable sheet: each page with its 10 targets and 5 letter choices, then the answer key. */
export function buildShapeScanningHtml(session: Session): string {
  const body = session.pages
    .map((page) => {
      const items = page.items
        .map(
          (it) =>
            `<div style="display:flex;align-items:center;gap:8px;font-size:12px;margin:3px 0;">` +
            `<b style="width:26px;">${it.index + 1}.</b>${targetIconString(it.kind, it.number)}` +
            `<span style="color:#64748b;width:110px;">${SHAPE_TH[it.kind]} ${it.number}</span>` +
            it.choices.map((c) => `<span style="display:inline-block;border:1.5px solid #cbd5e1;border-radius:5px;width:24px;text-align:center;font-weight:700;">${c.letter}</span>`).join('') +
            `</div>`,
        )
        .join('');
      return (
        `<div class="question" style="page-break-after:always;">` +
        `<div class="q-label">หน้า ${page.index + 1} — ข้อ ${page.index * 10 + 1}–${page.index * 10 + 10} · หาเลขในรูปที่ระบุ แล้วเขียนตัวอักษรที่อยู่ทางขวาของรูป</div>` +
        `<div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;">` +
        `<div style="flex:1 1 420px;max-width:520px;border:1px solid #e2e8f0;">${pageSvgString(page)}</div>` +
        `<div style="flex:0 0 auto;">${items}</div>` +
        `</div></div>`
      );
    })
    .join('');
  const key = renderAnswerKey(session.items.map((it) => ({ letter: it.choices[it.answer]!.letter })));
  return buildPageHtml(`Pro 1 Shape Scanning — ${LEVEL_LABEL[session.level]} — #${session.seed}`, session.items.length, body + key);
}

export function exportShapeScanningPdf(session: Session): void {
  openPrintWindow(buildShapeScanningHtml(session));
}
