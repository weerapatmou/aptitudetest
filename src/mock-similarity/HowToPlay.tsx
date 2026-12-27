import { useMemo } from 'react';
import { GlyphSvg } from './Glyph';
import { generateItem } from './generate';
import { EXAM_ITEMS, EXAM_SECONDS } from './difficulty';
import { LETTERS } from './types';

/** A fixed worked example (Easy, answer C), generated like every other item. */
const EXAMPLE_SEED = 20261227;

function Example() {
  const item = useMemo(() => generateItem(EXAMPLE_SEED, 'easy', 2), []);
  return (
    <div className="rounded-lg border border-border bg-bg px-3 py-2">
      <div className="flex flex-wrap items-end gap-2">
        <figure className="text-center">
          <div className="h-[56px] w-[56px] rounded-md border-2 border-text/60 bg-white p-[2px]">
            <GlyphSvg glyph={item.model} size="100%" view={item.view} pad={1} />
          </div>
          <figcaption className="mt-0.5 text-[11px] text-text-dim">ต้นแบบ</figcaption>
        </figure>
        <span className="mb-5 text-text-dim">→</span>
        {item.options.map((o, k) => (
          <figure key={k} className="text-center">
            <div className={`h-[56px] w-[56px] rounded-md border-2 bg-white p-[2px] ${k === item.answer ? 'border-correct' : 'border-border'}`}>
              <GlyphSvg glyph={o.glyph} size="100%" view={item.view} pad={1} ring={o.change} />
            </div>
            <figcaption className={`mt-0.5 text-[11px] font-semibold ${k === item.answer ? 'text-correct' : 'text-text-dim'}`}>
              {LETTERS[k]}
              {k === item.answer ? ' ✓' : ''}
            </figcaption>
          </figure>
        ))}
      </div>
      <ul className="mt-1.5 space-y-0.5 text-xs">
        {item.options.map((o, k) =>
          o.change ? (
            <li key={k}>
              <b>{LETTERS[k]}</b> — {o.change.text}
            </li>
          ) : (
            <li key={k} className="text-correct">
              <b>{LETTERS[k]}</b> — เหมือนต้นแบบทุกจุด = คำตอบ
            </li>
          ),
        )}
      </ul>
    </div>
  );
}

/** The rules with a worked example. Used on the start screen and as a pop-up. */
export function HowToContent() {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-text">
      <p>
        แต่ละแถวมี<strong>รูปต้นแบบ</strong> (กรอบหนาซ้ายสุด) และตัวเลือก <strong>A–E</strong> ที่หน้าตาเกือบเหมือนกัน
        มี<strong>ตัวเดียวที่เหมือนต้นแบบทุกจุด</strong> อีก 4 ตัวต่างไป 1 จุดเล็ก ๆ ให้กดตัวที่เหมือน
      </p>
      <Example />
      <p className="font-medium">จุดต่างที่พบได้ (ตัวเลือกละ 1 จุด)</p>
      <ul className="grid list-disc gap-x-6 pl-5 text-text-dim sm:grid-cols-2">
        <li>ทั้งรูป หรือบางส่วน กลับซ้าย–ขวา</li>
        <li>ส่วนหนึ่งหายไป หรือมีเกินมา</li>
        <li>รูถูกถมทึบ หรือส่วนทึบกลายเป็นกลวง</li>
        <li>ส่วนหนึ่งเลื่อนไป 1 ช่อง</li>
        <li>วงกลม ↔ สี่เหลี่ยม · สามเหลี่ยมเปลี่ยนแบบ</li>
        <li>ใหญ่ขึ้น / เล็กลง · หมุน 90°</li>
        <li>จำนวนจุด / ขีด / ช่อง เปลี่ยน</li>
      </ul>
      <ul className="list-disc space-y-1 pl-5 text-text-dim">
        <li>
          บางข้อทุกตัวเลือกต่างกันที่<strong className="text-text">ส่วนเดียวกัน</strong> (แต่ละตัวต่างคนละแบบ) — ต้องเทียบกับต้นแบบ
          การเทียบตัวเลือกกันเองหาไม่เจอ
        </li>
        <li>
          คีย์บอร์ด: <kbd className="rounded border border-border px-1">A</kbd>–<kbd className="rounded border border-border px-1">E</kbd> หรือ{' '}
          <kbd className="rounded border border-border px-1">1</kbd>–<kbd className="rounded border border-border px-1">5</kbd> ตอบแล้วไปข้อถัดไป ·{' '}
          <kbd className="rounded border border-border px-1">↑</kbd> <kbd className="rounded border border-border px-1">↓</kbd> เลื่อนข้อ ·{' '}
          <kbd className="rounded border border-border px-1">PgUp</kbd> <kbd className="rounded border border-border px-1">PgDn</kbd> เปลี่ยนหน้า
        </li>
        <li>
          ข้อสอบเก่า {EXAM_ITEMS} ข้อใน {EXAM_SECONDS / 60} นาที (5 วินาที/ข้อ) แบ่ง 3 หน้า หน้าละ 20 ข้อ ข้ามข้อและย้อนกลับได้เหมือนกระดาษ —
          ข้อที่ไม่แน่ใจให้ข้ามไปก่อน
        </li>
      </ul>
    </div>
  );
}

export function HowToPlay({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-text/40 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-label="วิธีทำ"
        className="relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute right-4 top-4 text-sm text-text-dim hover:text-text" aria-label="Close">
          ✕
        </button>
        <h2 className="mb-4 font-display text-lg font-medium">วิธีทำ — Similarity (หารูปที่เหมือน)</h2>
        <HowToContent />
        <button onClick={onClose} className="mt-5 w-full rounded-lg bg-accent py-2 text-sm text-white">
          เข้าใจแล้ว →
        </button>
      </div>
    </div>
  );
}
