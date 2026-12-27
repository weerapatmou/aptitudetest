import { useEffect } from 'react';

/** Rules and tips (Thai). Also used inline on the setup screen. */
export function HowToText() {
  return (
    <div className="space-y-2.5 text-sm text-text-dim leading-relaxed">
      <p>
        แต่ละข้อมี <span className="text-text">ลูกบาศก์ต้นแบบ</span> ที่มีสัญลักษณ์ต่างกันครบ 6 หน้า แสดง 2 มุมมอง:{' '}
        <span className="text-text">มุมมอง 1</span> เห็นด้านบน หน้า ขวา และ <span className="text-text">มุมมอง 2</span>{' '}
        มองจากมุมตรงข้าม (จากด้านล่าง) เห็นด้านล่าง หลัง ซ้าย — จึงรู้ครบทุกหน้าและรู้ว่าแต่ละสัญลักษณ์หันทางไหน
      </p>
      <p>
        ตัวเลือก <span className="text-accent">A–D</span> คือลูกบาศก์ที่ถูกหมุนไป มีเพียงข้อเดียวที่เป็นลูกต้นแบบจริง ตัวหลอกมีแบบ:
        สัญลักษณ์หันผิดทาง 90° หรือ 180° · สองหน้าสลับที่กัน · ภาพกระจก (หน้าครบแต่เรียงวนกลับทิศ) · หน้าที่อยู่ตรงข้ามกันโผล่พร้อมกัน
      </p>
      <p>
        เคล็ดลับ: จับสัญลักษณ์หนึ่งในตัวเลือก หาว่าในต้นแบบมันอยู่หน้าไหนและชี้ไปทางไหน แล้วถามว่า “ขอบที่มันชี้ไปติดกับหน้าไหน” —
        หน้านั้นต้องอยู่ตรงนั้นในตัวเลือก ทำซ้ำกับอีกหน้าหนึ่ง ถ้าตรงหมดคือคำตอบ
      </p>
      <p>
        แป้นพิมพ์: <span className="font-mono text-text">A–D</span> หรือ <span className="font-mono text-text">1–4</span> เลือก ·{' '}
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
      aria-labelledby="cube3d-howto-title"
    >
      <div className="max-w-lg w-full max-h-full overflow-auto rounded-2xl border border-border-strong bg-bg-card p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h2 id="cube3d-howto-title" className="text-lg font-medium">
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
