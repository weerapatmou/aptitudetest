import { useEffect } from 'react';

const STEPS: { n: number; title: string; body: string }[] = [
  {
    n: 1,
    title: 'พล็อตพิกัด (Plot)',
    body: 'หลอดไฟแดง → เขียว แล้วพิกัด เช่น C-4 จะขึ้นข้างหลอด ให้คลิกช่องนั้นบนตาราง (คอลัมน์ A–F, แถว 1–6) ก่อนไฟกลับเป็นแดง คลิกแรกเท่านั้นที่นับ',
  },
  {
    n: 2,
    title: 'ตัวเลขบนลูกศร (Arrow)',
    body: 'ลูกศรเลื่อนขึ้นลงตลอดเวลา และเลขข้างในเปลี่ยนเงียบ ๆ ไม่มีสัญญาณเตือน พิมพ์เลข 2 หลักที่เห็น (ส่งอัตโนมัติเมื่อครบ 2 หลัก) ทุกครั้งที่เลขเปลี่ยน',
  },
  {
    n: 3,
    title: 'คิดเลข (Arithmetic)',
    body: 'รายการโจทย์ง่าย ๆ ที่ไม่มีใครเตือนให้ทำ ทำแทรกเมื่อมีช่วงว่าง พิมพ์แล้วกด Enter ผิดหักครึ่งข้อ',
  },
  {
    n: 4,
    title: 'เกจ (Indicator)',
    body: 'เข็มควรอยู่ในแถบเขียว ถ้าหลุดขึ้นบนกด ▲ ถ้าหลุดลงล่างกด ▼ และเมื่อมีคำว่า "รายงานตำแหน่ง" ให้กดเลขโซน 1–5 ที่เข็มอยู่',
  },
  {
    n: 5,
    title: 'คำถามเสียง (Questions)',
    body: 'ฟังคำถาม เช่น เมืองหลวงของเยอรมนี, 2 วันที่แล้วเป็นวันอะไร, 13 × 11 แล้วพิมพ์คำตอบ หรือพูดตอบแล้วกด "ดูเฉลย" และให้คะแนนตัวเอง ✓/✗',
  },
];

export function HowToPlay({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text/40"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mu-howto-title"
    >
      <div
        className="relative max-w-lg w-full max-h-[90dvh] overflow-auto rounded-2xl border border-border bg-bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-text-dim hover:text-text transition font-mono text-sm"
          aria-label="Close"
        >
          ✕
        </button>
        <h2 id="mu-howto-title" className="font-display text-lg font-medium text-text mb-2">
          วิธีเล่น — ทำ 5 งานพร้อมกัน (SIAP Multitask)
        </h2>
        <p className="text-sm text-text-dim leading-relaxed mb-4">
          รูปแบบนี้จำลองแบบทดสอบ Multitasking ของ SIAP (Lager et al., 2024): ห้างานทำพร้อมกัน 330 วินาที
          แต่ละงานง่าย ความยากอยู่ที่การแบ่งความสนใจ ผู้สอบได้รับคำสั่งให้{' '}
          <strong className="text-text">ให้ความสำคัญทุกงานเท่ากัน</strong>
        </p>
        <ol className="space-y-3 text-sm text-text-dim leading-relaxed">
          {STEPS.map((s) => (
            <li key={s.n} className="flex gap-3">
              <span className="font-mono text-accent font-semibold shrink-0">{s.n}.</span>
              <span>
                <strong className="text-text">{s.title}</strong> — {s.body}
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-5 rounded-lg border border-accent-warm/30 bg-accent-warm/5 p-3 text-xs text-text-dim leading-relaxed">
          <strong className="text-accent-warm">สัญญาณแรงไม่เท่ากันโดยตั้งใจ:</strong> คำถามเสียงดึงความสนใจเอง
          หลอดไฟเปลี่ยนสีพอเห็น แต่เข็มเกจหลุดช้า ๆ เลขบนลูกศรเปลี่ยนเงียบ ๆ และงานคิดเลขไม่มีสัญญาณเลย
          งานที่ไม่เรียกร้องความสนใจคือส่วนที่คนมักทิ้ง ให้กวาดตาเป็นรอบ: ไฟ → ลูกศร → เกจ → คิดเลข 1 ข้อ → วนใหม่
        </div>
        <div className="mt-3 rounded-lg border border-border/50 bg-bg p-3 text-xs text-text-dim/80 leading-relaxed">
          <strong className="text-accent">หมายเหตุ:</strong> ความยาว 330 วินาทีมาจากคำอธิบายของ SIAP ส่วนความถี่ของเหตุการณ์
          เกณฑ์คะแนน และตัวชี้วัดความสมดุลเป็นค่าสำหรับฝึก ไม่ใช่เกณฑ์ทางการ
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
