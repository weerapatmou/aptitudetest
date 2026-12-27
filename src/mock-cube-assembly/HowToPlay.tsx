import { useEffect } from 'react';
import { LayerLegend } from './ItemView';

/** Rules and tips (Thai). Also used inline on the setup screen. */
export function HowToText() {
  return (
    <div className="space-y-2.5 text-sm text-text-dim leading-relaxed">
      <p>
        ลูกบาศก์ 3×3×3 (27 ก้อน) ถูกตัดเป็น <span className="text-text">3 ชิ้น</span> แต่ละก้อนมีสีตาม
        <span className="text-text">ชั้น</span>ที่มันอยู่ในลูกบาศก์ที่ประกอบเสร็จ:
      </p>
      <LayerLegend />
      <p>
        โจทย์ให้ <span className="text-text">ชิ้นที่ 1 และ 2</span> (วาดในท่าที่หมุนไปแล้ว) ให้เลือกตัวเลือก{' '}
        <span className="text-accent">A–E</span> ที่เป็นชิ้นที่ 3 — ต้องเติมช่องที่เหลือได้พอดี และ
        <span className="text-text">ทุกก้อนต้องอยู่ชั้นของสีตัวเอง</span> ตัวเลือกก็ถูกหมุนมาเช่นกัน
      </p>
      <p>
        <span className="text-text">ขั้นที่ 1 นับสี:</span> แต่ละชั้นมี 9 ก้อน ชิ้นที่ 3 จึงต้องมีสีละ 9 − a − b
        (a, b = จำนวนสีนั้นในชิ้นที่ 1 และ 2) ตัดตัวเลือกที่นับไม่ตรงทิ้ง
      </p>
      <p>
        <span className="text-text">ขั้นที่ 2 ดูรูปทรง:</span> หมุนตัวเลือกในใจให้สีอ่อนอยู่บน สีเข้มอยู่ล่าง แล้วเทียบกับช่องว่างทีละชั้น
        ตัวหลอกที่จำนวนสีตรงมี: ภาพสะท้อน (กลับซ้าย-ขวา) · ย้ายก้อนไป 1–2 ตำแหน่งบนชั้นเดิม ส่วนตัวหลอกที่นับสีไม่ตรงมี: สีกลับหัว ·
        ก้อนสีผิด · ชิ้นที่ 1 หรือ 2 ที่หมุนแล้ว
      </p>
      <p>
        แป้นพิมพ์: <span className="font-mono text-text">A–E</span> หรือ <span className="font-mono text-text">1–5</span> เลือก ·{' '}
        <span className="font-mono text-text">← →</span> เปลี่ยนข้อ · <span className="font-mono text-text">Enter</span> ข้อต่อไป
      </p>
    </div>
  );
}

export function HowToPlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text/40"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cubeasm-howto-title"
    >
      <div className="max-w-lg w-full max-h-full overflow-auto rounded-2xl border border-border-strong bg-bg-card p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h2 id="cubeasm-howto-title" className="text-lg font-medium">
            วิธีทำ <span className="text-text-dim text-sm font-normal">(How to play)</span>
          </h2>
          <button onClick={onClose} aria-label="Close" className="text-text-dim hover:text-text px-2 py-1 rounded-md hover:bg-bg-card-hover">
            ✕
          </button>
        </div>
        <HowToText />
      </div>
    </div>
  );
}
