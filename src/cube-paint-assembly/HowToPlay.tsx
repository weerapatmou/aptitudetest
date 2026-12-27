import { useEffect } from 'react';
import { PaintLegend } from './ItemView';

/** Rules and tips (Thai). Also used inline on the setup screen. */
export function HowToText() {
  return (
    <div className="space-y-2.5 text-sm text-text-dim leading-relaxed">
      <p>
        ลูกบาศก์ใหญ่ 3×3×3 (27 ก้อน) ถูก<span className="text-text">ทาสีน้ำเงินที่ผิวนอก</span> แล้วตัดเป็น{' '}
        <span className="text-text">3 ชิ้น</span> หน้าที่เคยอยู่ด้านใน (รวมรอยตัด) จึงเป็นสีเทา:
      </p>
      <PaintLegend />
      <p>
        โจทย์ให้ <span className="text-text">ชิ้นที่ 1 และ 2</span> ด้านบน ให้เลือกตัวเลือก <span className="text-accent">A–D</span>{' '}
        ที่เป็นชิ้นที่ 3 — ต้องเติมช่องที่เหลือได้พอดี และเมื่อประกอบแล้ว
        <span className="text-text">ทุกหน้าน้ำเงินต้องหันออกนอก ทุกหน้าเทาต้องอยู่ด้านใน</span> ทุกภาพถูกหมุนมาคนละมุมแบบ 3 มิติ
        และก้อนเล็กแต่ละก้อนวาดห่างกันนิดหน่อยให้เห็นรอยต่อ
      </p>
      <p>
        <span className="text-text">เคล็ดลับ:</span> ก้อนมุมมีน้ำเงิน 3 หน้า ก้อนขอบ 2 หน้า ก้อนกลางหน้า 1 หน้า ก้อนกลางลูก 0 หน้า —
        ใช้บอกว่าแต่ละก้อนอยู่ตรงไหนของลูกบาศก์ แล้วหาว่าช่องที่เหลือมีรูปร่างอย่างไร
      </p>
      <p>
        ตัวหลอก: ภาพสะท้อน (กลับซ้าย-ขวา) · ย้าย 1 ก้อนไปที่อื่น (สีทาตามที่ใหม่จึงดูเนียน) · รูปทรงถูกแต่ทาสีเหมือนวางอีกท่า ·
        สีผิด 1 หน้า · (ระดับง่าย) ชิ้นที่ 1 หรือ 2 ที่หมุนแล้ว
      </p>
      <p>
        แป้นพิมพ์: <span className="font-mono text-text">A–D</span> หรือ <span className="font-mono text-text">1–4</span> เลือก ·{' '}
        <span className="font-mono text-text">← →</span> เปลี่ยนข้อ (สอบ) · <span className="font-mono text-text">Enter</span> ข้อต่อไป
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
      aria-labelledby="cubepaint-howto-title"
    >
      <div className="max-w-lg w-full max-h-full overflow-auto rounded-2xl border border-border-strong bg-bg-card p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h2 id="cubepaint-howto-title" className="text-lg font-medium">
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
