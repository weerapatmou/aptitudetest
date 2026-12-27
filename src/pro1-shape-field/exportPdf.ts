import { buildPageHtml, openPrintWindow, renderAnswerKey } from '@/shared/exportPdf';
import { LEVEL_LABEL } from '@/pro1';
import { LAYOUT_TH } from './difficulty';
import { cardIconString, kindIconString, pictureSvgString } from './PictureView';
import { KIND_TH, type Item, type Session } from './types';

/** A paper card: item number, the kind outline with the number inside, and an empty box to write the letter. */
function paperCard(it: Item): string {
  return (
    `<div style="display:flex;align-items:center;gap:5px;break-inside:avoid;page-break-inside:avoid;margin:2px 0;">` +
    `<b style="width:22px;text-align:right;font-size:11px;color:#475569;">${it.index + 1}</b>` +
    cardIconString(it.kind, it.number, 36) +
    `<span style="display:inline-block;width:24px;height:24px;border:1.5px solid #64748b;border-radius:4px;"></span>` +
    `</div>`
  );
}

/** Strip layout: each strip across the page with its 10 cards below (2 rows of 5); the answer key on the last page. */
function stripBody(session: Session): string {
  return session.pictures
    .map((pic) => {
      const cards = pic.items.map(paperCard).join('');
      return (
        `<div class="question">` +
        `<div class="q-label">แถบ ${pic.index + 1} — ข้อ ${pic.items[0]!.index + 1}–${pic.items[pic.items.length - 1]!.index + 1} · หารูปตามการ์ดแล้วเขียนตัวอักษรในป้ายลงช่อง</div>` +
        `<div style="border:1px solid #e2e8f0;">${pictureSvgString(pic)}</div>` +
        `<div style="margin-top:6px;display:grid;grid-template-columns:repeat(5,1fr);gap:4px 10px;">${cards}</div>` +
        `</div>`
      );
    })
    .join('');
}

/** Sheet layout: the picture on its own page, then the 50 cards in 4 columns (down each column). */
function sheetBody(session: Session): string {
  const pic = session.pictures[0]!;
  const rows = Math.ceil(pic.items.length / 4);
  const cards = pic.items.map(paperCard).join('');
  return (
    `<div style="page-break-after:always;">` +
    `<div class="q-label">ภาพเดียว ${pic.items.length} ข้อ · หารูปตามการ์ดแล้วเขียนตัวอักษรในป้ายลงช่อง</div>` +
    `<div style="border:1px solid #e2e8f0;max-width:${Math.round((pic.width / pic.height) * 245)}mm;margin:0 auto;">${pictureSvgString(pic)}</div>` +
    `</div>` +
    `<div class="question" style="page-break-after:always;">` +
    `<div class="q-label">การ์ดโจทย์ ข้อ 1–${pic.items.length} (ตอบลงทีละคอลัมน์)</div>` +
    `<div style="display:grid;grid-auto-flow:column;grid-template-rows:repeat(${rows},auto);grid-template-columns:repeat(4,1fr);gap:3px 14px;">${cards}</div>` +
    `</div>`
  );
}

/** Choice layout (round 5): each picture on its own page with its 10 prompts and 5 letter choices. */
function choiceBody(session: Session): string {
  return session.pictures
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
}

/** Printable sheet for the session's layout, with the answer key on the last page. */
export function buildShapeFieldHtml(session: Session): string {
  const layout = session.layout ?? 'choice';
  const body = layout === 'strip' ? stripBody(session) : layout === 'sheet' ? sheetBody(session) : choiceBody(session);
  const key = `<div style="page-break-before:always;">${renderAnswerKey(session.items.map((it) => ({ letter: it.letter })))}</div>`;
  return buildPageHtml(`Pro 1 Shape Scanning (${LAYOUT_TH[layout]}) — ${LEVEL_LABEL[session.level]} — #${session.seed}`, session.items.length, body + key);
}

export function exportShapeFieldPdf(session: Session): void {
  openPrintWindow(buildShapeFieldHtml(session));
}
