import type { ReactNode } from 'react';
import { EDIT_LABEL } from './types';
import { MARK_CLASS, ROW_FONT } from './RowText';

/** A tiny before/after pair with the changed part highlighted. */
function Ex({ a, b, note }: { a: ReactNode; b: ReactNode; note: string }) {
  return (
    <div className="grid grid-cols-[1fr_1fr] gap-x-3 gap-y-0.5 rounded-lg border border-border bg-bg px-3 py-2">
      <div className="text-[11px] text-text-dim">ต้นฉบับ</div>
      <div className="text-[11px] text-text-dim">สำเนา</div>
      <div style={ROW_FONT} className="text-[15px]">{a}</div>
      <div style={ROW_FONT} className="text-[15px]">{b}</div>
      <div className="col-span-2 text-xs text-text-dim">{note}</div>
    </div>
  );
}

const M = ({ t, k }: { t: string; k: keyof typeof MARK_CLASS }) => <span className={MARK_CLASS[k]}>{t}</span>;
const Gap = ({ k }: { k: keyof typeof MARK_CLASS }) => <span className={MARK_CLASS[k] + ' px-px'}>‸</span>;

/** The rules with worked examples. Used on the start screen and as a pop-up. */
export function HowToContent() {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-text">
      <p>
        แต่ละแถวมี<strong>ต้นฉบับ</strong> (ซ้าย) และ<strong>สำเนา</strong> (ขวา) เป็นชื่อคนแบบ <em>นามสกุล, ชื่อ</em> กับตัวเลข 5–7 หลัก
        ให้นับว่า<strong>สำเนาผิดจากต้นฉบับกี่จุด</strong> (0–4) แล้วกดปุ่มหรือกดเลข <kbd className="rounded border border-border px-1">0</kbd>–
        <kbd className="rounded border border-border px-1">4</kbd> บนคีย์บอร์ด
      </p>
      <p className="font-medium">ผิด 1 จุด นับ 1 เสมอ มี 4 แบบ</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <Ex
          a={<>Lind<M t="q" k="sub" />vist</>}
          b={<>Lind<M t="g" k="sub" />vist</>}
          note={`${EDIT_LABEL.sub} — ตัวหนึ่งถูกเปลี่ยนเป็นอีกตัว (q → g) = 1`}
        />
        <Ex
          a={<>Lindqvi<M t="s" k="del" />t</>}
          b={<>Lindqvi<Gap k="del" />t</>}
          note={`${EDIT_LABEL.del} — ตัวอักษรหายไปนับผิด 1 (ตัวเลขหายก็เช่นกัน)`}
        />
        <Ex
          a={<>48<Gap k="ins" />27193</>}
          b={<>48<M t="8" k="ins" />27193</>}
          note={`${EDIT_LABEL.ins} — มีตัวเกินมา 1 ตัว = 1`}
        />
        <Ex
          a={<>48<M t="27" k="swap" />193</>}
          b={<>48<M t="72" k="swap" />193</>}
          note={`${EDIT_LABEL.swap} — สองตัวติดกันสลับที่ = 1 (ไม่ใช่ 2)`}
        />
      </div>
      <ul className="list-disc space-y-1 pl-5 text-text-dim">
        <li>
          จุดผิดสองจุดในแถวเดียวกันอยู่ห่างกันอย่างน้อย 2 ตัวอักษรเสมอ จึงนับได้ทางเดียว เช่น{' '}
          <span style={ROW_FONT} className="text-text">Kittisak → Kitisak</span> = หาย 1 (ตัวซ้ำ tt เหลือ t)
        </li>
        <li>
          ระวังตัวหน้าตาคล้าย: <span style={ROW_FONT} className="text-text">e/c, n/m, i/l, I/l, 3/8, 1/7</span> และในระดับยาก{' '}
          <span style={ROW_FONT} className="text-text">0 (ศูนย์) / O (โอ)</span> ในตัวเลข
        </li>
        <li>ช่องว่างและจุลภาค (,) ไม่เคยผิด ดูเฉพาะตัวอักษรและตัวเลข</li>
        <li>
          ข้อสอบจริง 47 ข้อใน 6 นาที (≈ 7.7 วินาที/ข้อ) ผู้สอบส่วนใหญ่ทำไม่ทัน — ตอบข้อที่มั่นใจแล้วไปต่อ ข้ามได้ด้วย{' '}
          <kbd className="rounded border border-border px-1">↓</kbd>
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
        <h2 className="mb-4 font-display text-lg font-medium">วิธีทำ — Deviation (ตรวจชื่อและตัวเลข)</h2>
        <HowToContent />
        <button onClick={onClose} className="mt-5 w-full rounded-lg bg-accent py-2 text-sm text-white">
          เข้าใจแล้ว →
        </button>
      </div>
    </div>
  );
}
