import { buildPageHtml, openPrintWindow, renderAnswerKey } from '@/shared/exportPdf';
import { LEVEL_LABEL } from '@/pro1';
import { kindIconString, pictureSvgString } from './PictureView';
import { KIND_TH, type Session } from './types';

/** Printable sheet: each picture on its own page with its 10 prompts and 5 letter choices, then the answer key. */
export function buildShapeFieldHtml(session: Session): string {
  const body = session.pictures
    .map((pic) => {
      const items = pic.items
        .map(
          (it) =>
            `<div style="display:flex;align-items:center;gap:6px;font-size:12px;margin:3px 0;">` +
            `<b style="width:24px;">${it.index + 1}.</b>${kindIconString(it.kind)}` +
            `<b style="font-family:Arial,Helvetica,sans-serif;font-size:14px;width:24px;">${it.number}</b>` +
            `<span style="color:#64748b;width:96px;">${KIND_TH[it.kind]}</span>` +
            it.choices
              .map((c) => `<span style="display:inline-block;border:1.5px solid #cbd5e1;border-radius:5px;width:22px;text-align:center;font-weight:700;font-family:Arial,Helvetica,sans-serif;">${c.letter}</span>`)
              .join('') +
            `</div>`,
        )
        .join('');
      return (
        `<div class="question" style="page-break-after:always;">` +
        `<div class="q-label">ภาพ ${pic.index + 1} — ข้อ ${pic.index * 10 + 1}–${pic.index * 10 + 10} · หารูปที่ระบุที่มีเลขนั้น แล้วเขียนตัวอักษรในป้าย</div>` +
        `<div style="border:1px solid #e2e8f0;">${pictureSvgString(pic)}</div>` +
        `<div style="margin-top:8px;columns:2;column-gap:18px;">${items}</div>` +
        `</div>`
      );
    })
    .join('');
  const key = renderAnswerKey(session.items.map((it) => ({ letter: it.choices[it.answer]!.letter })));
  return buildPageHtml(`Pro 1 Shape Scanning (ภาพ) — ${LEVEL_LABEL[session.level]} — #${session.seed}`, session.items.length, body + key);
}

export function exportShapeFieldPdf(session: Session): void {
  openPrintWindow(buildShapeFieldHtml(session));
}
