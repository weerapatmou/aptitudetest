import { useMemo } from 'react';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { LEVELS, TIME_CHOICES } from './difficulty';
import { makeLure, randomShape } from './generate';
import { FAMILY } from './shapes/families';
import { Tile } from './Tile';
import type { ShapeSpec } from './types';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** The worked example: 7 and S are the same shape; K is its mirror image. */
function useExample(): { shape: ShapeSpec; lure: ShapeSpec } {
  return useMemo(() => {
    for (let seed = 7; ; seed++) {
      const rng = makeRng(seed);
      const shape = randomShape(rng, FAMILY['flag']!, { ...LEVELS.easy, baseCut: 0, baseNotch: 0 });
      if (!shape) continue;
      const lure = makeLure(rng, { ...shape, rot: 0, mir: false }, 'turn', LEVELS.normal);
      if (lure) return { shape: { ...shape, rot: 0, mir: false }, lure: lure.spec };
    }
  }, []);
}

function Example() {
  const { shape, lure } = useExample();
  return (
    <div className="rounded-lg border border-border bg-bg px-3 py-2" data-example>
      <div className="flex flex-wrap items-end gap-3">
        <div className="text-center">
          <Tile spec={shape} label="7" />
          <div className="mt-0.5 text-[11px] text-text-dim">กลุ่ม 1</div>
        </div>
        <span className="mb-6 text-text-dim">=</span>
        <div className="text-center">
          <Tile spec={shape} label="S" border="#16a34a" />
          <div className="mt-0.5 text-[11px] text-correct">กลุ่ม 2 ✓</div>
        </div>
        <span className="mb-6 text-text-dim">≠</span>
        <div className="text-center">
          <Tile spec={lure} label="K" dashed />
          <div className="mt-0.5 text-[11px] text-wrong">หมุน 90°</div>
        </div>
        <p className="mb-5 ml-1 text-sm">
          พิมพ์ <b className="font-mono text-base">7S</b> แล้วกด Enter
        </p>
      </div>
    </div>
  );
}

/** Rules with a worked example. Used on the start screen and as a pop-up. */
export function HowToContent() {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-text">
      <p>
        มี 2 กลุ่ม กลุ่มละ 25 รูป: <strong>กลุ่ม 1</strong> ใช้เลข 1–25 และ <strong>กลุ่ม 2</strong> ใช้อักษร A–Y มี <strong>20 คู่</strong>{' '}
        ที่เหมือนกันทุกจุด (รูปร่าง ขนาด และมุมเอียง) อีก 5 รูปในแต่ละกลุ่มเป็น<strong>ตัวหลอก</strong> ที่เกือบเหมือนรูปหนึ่ง แต่ไม่มีคู่
      </p>
      <Example />
      <ul className="list-disc space-y-1 pl-5 text-text-dim">
        <li>
          พิมพ์คู่ที่พบ เช่น <b className="font-mono text-text">7S</b> หรือ <b className="font-mono text-text">s7</b> แล้วกด Enter / ปุ่มบันทึก
          — หรือคลิกรูปในกลุ่มหนึ่งแล้วคลิกคู่ของมันในอีกกลุ่ม ลืมเปลี่ยนแป้นเป็นภาษาไทยก็ยังอ่านได้
        </li>
        <li>เลขหรืออักษรที่ใช้แล้วจะจางลง ใส่คู่ซ้ำจะไม่นับ</li>
        <li>
          <strong className="text-text">ฝึก:</strong> บอก ✓/✗ ทุกครั้งที่ใส่ คู่ที่ผิดลบได้ ·{' '}
          <strong className="text-text">สอบ:</strong> 20 คู่ เลือกเวลา {TIME_CHOICES.map(fmt).join(' / ')} นาที ไม่บอกผลจนจบ
        </li>
        <li>คะแนน = ถูก − ผิด (ใส่ผิดหัก 1) — ไม่แน่ใจอย่าเดา</li>
        <li>เทคนิค: จำรูปในกลุ่ม 1 ทีละรูป แล้วกวาดตาหาในกลุ่ม 2 แถวต่อแถว เห็นรูปคล้ายให้เช็กด้านที่ยื่น มุมเอียง และรอยบากก่อนตอบ</li>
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
        <h2 className="mb-4 font-display text-lg font-medium">วิธีทำ — Scan Similarity Matching (จับคู่รูปที่เหมือน)</h2>
        <HowToContent />
        <button onClick={onClose} className="mt-5 w-full rounded-lg bg-accent py-2 text-sm text-white">
          เข้าใจแล้ว →
        </button>
      </div>
    </div>
  );
}
