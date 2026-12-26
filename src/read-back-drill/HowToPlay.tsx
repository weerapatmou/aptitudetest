import { useEffect } from 'react';

type Props = {
  onClose: () => void;
};

export function HowToPlay({ onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text/40"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="readback-howto-title"
    >
      <div
        className="relative max-w-md w-full max-h-[90dvh] overflow-auto rounded-2xl border border-border bg-bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-text-dim hover:text-text transition font-mono text-sm"
          aria-label="Close"
        >
          ✕
        </button>

        <h2 id="readback-howto-title" className="font-display text-lg font-medium text-text mb-2">
          วิธีเล่น — ทวนคำ/ตัวเลข (Read Back)
        </h2>
        <p className="text-sm text-text-dim leading-relaxed mb-4">
          นักบินต้อง <strong className="text-text">ทวนคำสั่ง (read back)</strong> จากหอบังคับการบินให้ครบและถูกลำดับ
          เช่น ความสูง ความเร็ว รหัส squawk — แบบฝึกนี้ฝึกความจำช่วงสั้น (span) และการจัดลำดับในหัว
          แบบเดียวกับที่ใช้ในการสอบคัดเลือก
        </p>

        <ol className="space-y-3 text-sm text-text-dim leading-relaxed">
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">1.</span>
            <span>
              <strong className="text-text">ฟัง หรือ ดู</strong> ชุดคำศัพท์/ตัวเลขทีละตัว (ตั้งค่าได้ว่า ฟัง · ดู · ฟัง+ดู)
              — ถ้าปิดเสียงอยู่ในโหมดฟัง ระบบจะแสดงเป็นภาพแทน
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">2.</span>
            <span>
              ฟัง <strong className="text-text">คำสั่ง</strong> (ปกติบอกหลังจบชุด เหมือนสอบจริง):{' '}
              <strong className="text-text">ตาม</strong> = ทวนตามลำดับ ·{' '}
              <strong className="text-text">ย้อน</strong> = จากตัวสุดท้ายไปตัวแรก ·{' '}
              <strong className="text-text">มาก→น้อย / น้อย→มาก</strong> = เรียงตัวเลขใหม่ (เฉพาะตัวเลข)
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">3.</span>
            <span>
              <strong className="text-text">พิมพ์ หรือ พูด</strong> คำตอบ (พิมพ์ 4729 หรือ 4 7 2 9 ก็ได้) ·
              ระบบเทียบคำตอบทีละตำแหน่งแบบจัดแนว — ลืมไป 1 ตัว ตัวที่เหลือยังนับถูก
              และบอกว่า <span className="text-wrong">ผิด</span> / ขาด / เกิน ตรงไหน
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">4.</span>
            <span>
              ระบบตรวจให้อัตโนมัติ กด <strong className="text-text">Enter</strong> เพื่อยืนยัน หรือกด ✓ / ✗
              แก้ผลถ้าระบบจับเสียงผิด
            </span>
          </li>
        </ol>

        <div className="mt-5 rounded-lg border border-accent-warm/30 bg-accent-warm/5 p-3 font-mono text-[11px] text-text-dim/80 leading-relaxed">
          <strong className="text-accent-warm">ปรับตามฝีมือ (Adaptive):</strong> เปิดเป็นค่าเริ่มต้น เริ่มที่ 5 ตัวเลข / 4 คำ ·
          ถูก 2 ข้อติดกัน → ยาวขึ้น 1 · ผิด 1 ข้อ → สั้นลง 1 · แยกระดับตามแต่ละรูปแบบ (ตาม/ย้อน/เรียง)
          เพราะการทวนย้อนหรือเรียงใหม่ยากกว่าทวนตาม — ระดับที่วนอยู่คือช่วงความจำที่ตอบถูกราว 70%
        </div>

        <div className="mt-3 rounded-lg border border-border/50 bg-bg p-3 font-mono text-[11px] text-text-dim/70 leading-relaxed">
          <strong className="text-accent">เคล็ดลับ:</strong> จัดกลุ่มตัวเลขเป็นชุด 2–3 ตัว (47-29) ·
          พูดทวนในใจระหว่างฟัง · สำหรับโจทย์ย้อน ให้นึกภาพตัวเลขเรียงเป็นแถวแล้วอ่านจากขวาไปซ้าย
        </div>

        <button
          onClick={onClose}
          className="mt-5 w-full py-2 rounded-lg bg-accent text-bg font-mono text-xs first-letter:uppercase transition"
        >
          เข้าใจแล้ว →
        </button>
      </div>
    </div>
  );
}
