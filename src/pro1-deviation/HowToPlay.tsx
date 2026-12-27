import type { ReactNode } from 'react';
import { EDIT_LABEL, SCALES } from './types';
import { MARK_CLASS, ROW_FONT } from './RowText';

/** A tiny LINE A / LINE B pair with the changed part highlighted. */
function Ex({ a, b, note }: { a: ReactNode; b: ReactNode; note: string }) {
  return (
    <div className="grid grid-cols-[1fr_1fr] gap-x-3 gap-y-0.5 rounded-lg border border-border bg-white px-3 py-2">
      <div className="text-[11px] font-bold text-accent">LINE A</div>
      <div className="text-[11px] font-bold text-accent">LINE B</div>
      <div style={ROW_FONT} className="text-[15px] text-[#111]">{a}</div>
      <div style={ROW_FONT} className="text-[15px] text-[#111]">{b}</div>
      <div className="col-span-2 text-xs text-text-dim">{note}</div>
    </div>
  );
}

const M = ({ t, k }: { t: string; k: keyof typeof MARK_CLASS }) => <span className={MARK_CLASS[k]}>{t}</span>;
const Gap = ({ k }: { k: keyof typeof MARK_CLASS }) => <span className={MARK_CLASS[k]}>‸</span>;

/** The scale as a small table: letter over the count it stands for. */
export function ScaleTable({ scale }: { scale: keyof typeof SCALES }) {
  const s = SCALES[scale];
  return (
    <div className="inline-flex overflow-hidden rounded-lg border border-border text-center text-sm" data-scale-table={scale}>
      {s.letters.map((L, i) => (
        <div key={L} className="w-11 border-r border-border last:border-r-0">
          <div className="bg-bg-card py-0.5 font-semibold">{L}</div>
          <div className="py-0.5 text-xs tabular-nums text-text-dim">{s.hints[i]}</div>
        </div>
      ))}
    </div>
  );
}

/** The rules with worked examples. Used on the start screen and as a pop-up. */
export function HowToContent({ scaleTable = true }: { scaleTable?: boolean }) {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-text">
      <p>
        แต่ละข้อมี <strong>LINE A</strong> กับ <strong>LINE B</strong> เป็นชื่อ–นามสกุลตัวพิมพ์ใหญ่ตามด้วยตัวเลขแบบ{' '}
        <span style={ROW_FONT}>NN:NNNNNN</span> ให้นับว่า <strong>LINE B ต่างจาก LINE A กี่จุด</strong> แล้วตอบเป็นตัวอักษร
      </p>
      {scaleTable && (
      <div className="flex flex-wrap items-center gap-3">
        <ScaleTable scale="cbt" />
        <span className="text-xs text-text-dim">
          ข้อสอบคอมพิวเตอร์: E = 4 จุดขึ้นไป · ข้อสอบกระดาษใช้ A–F (F = 5 จุดขึ้นไป) เลือกได้ตอนเริ่ม
        </span>
      </div>
      )}
      <p className="font-medium">ผิด 1 จุด นับ 1 เสมอ</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <Ex
          a={<>SOM<M t="C" k="sub" />HAI</>}
          b={<>SOM<M t="G" k="sub" />HAI</>}
          note={`${EDIT_LABEL.sub} — ตัวหน้าตาคล้าย (C → G) หรือเลขเปลี่ยน (3 → 8) = 1`}
        />
        <Ex
          a={<>SRISA<M t="W" k="del" />AT</>}
          b={<>SRISA<Gap k="del" />AT</>}
          note={`${EDIT_LABEL.del} — ตัวอักษรหายไป 1 ตัว = 1`}
        />
        <Ex
          a={<>PHET<Gap k="ins" />CHARAT</>}
          b={<>PHET<M t="T" k="ins" />CHARAT</>}
          note={`${EDIT_LABEL.ins} — มีตัวเกินมา 1 ตัว = 1`}
        />
        <Ex
          a={<>31:50<M t="72" k="swap" />84</>}
          b={<>31:50<M t="27" k="swap" />84</>}
          note={`${EDIT_LABEL.swap} — สองตัวติดกันสลับที่ = 1 (ไม่ใช่ 2)`}
        />
      </div>
      <ul className="list-disc space-y-1 pl-5 text-text-dim">
        <li>
          ระวังตัวหน้าตาคล้าย: <span style={ROW_FONT} className="text-text">I/L, E/F, N/H, M/N, O/Q, C/G, U/V, R/P, 3/8, 1/7</span>
        </li>
        <li>ช่องว่างและเครื่องหมาย : ไม่เคยผิด ดูเฉพาะตัวอักษรและตัวเลข</li>
        <li>
          <b className="text-text">ห้ามข้าม · ห้ามย้อน · ห้ามทด</b> — ตอบตามลำดับทีละข้อ ตอบแล้วแก้ไม่ได้ ไม่มีกระดาษทด
        </li>
        <li>
          เคล็ดลับ: <b className="text-text">กวาดสายตาซ้าย–ขวาเร็ว ๆ</b> เทียบเป็นก้อน (ชื่อ · นามสกุล · เลขสองหลัก · เลขหกหลัก)
          อย่าอ่านทีละตัวอักษร
        </li>
        <li>
          ข้อสอบจริง 47 ข้อใน 6 นาที (≈ 7.7 วินาที/ข้อ) ผู้สอบส่วนใหญ่ทำไม่ทัน · คีย์บอร์ด: กด{' '}
          <kbd className="rounded border border-border px-1">A</kbd>–<kbd className="rounded border border-border px-1">E</kbd> หรือ{' '}
          <kbd className="rounded border border-border px-1">1</kbd>–<kbd className="rounded border border-border px-1">5</kbd> (1 = A
          คือปุ่มที่ 1 ไม่ใช่จำนวนจุด)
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
