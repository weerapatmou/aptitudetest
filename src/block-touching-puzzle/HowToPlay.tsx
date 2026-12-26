import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

type Props = { open: boolean; onClose: () => void };

export function HowToPlay({ open, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text/40"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="block-howto-title"
        >
          <motion.div
            initial={{ scale: 0.95, y: 8, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 8, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="max-w-md w-full rounded-2xl border border-border-strong bg-bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 id="block-howto-title" className="text-lg font-medium">
                วิธีเล่น · How to play
              </h2>
              <button
                onClick={onClose}
                aria-label="Close"
                className="text-text-dim hover:text-text px-2 py-1 rounded-md hover:bg-bg-card-hover"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3 text-sm text-text-dim leading-relaxed">
              <p>
                แต่ละรูปเป็น<span className="text-text">กองบล็อกขนาดเท่ากันทุกก้อน</span> (ยาว 3 กว้าง 1 สูง 1)
                วางแบบกองฟืน: ก้อนในชั้นเดียวกันวางขนานกัน และแต่ละชั้นวางขวางกับชั้นล่าง
              </p>
              <p>
                คำถาม: <span className="text-text">บล็อกที่มีตัวอักษร (A, B, C…) สัมผัสบล็อกอื่นกี่ก้อน?</span>{' '}
                นับเป็น<span className="text-text">จำนวนก้อน</span> ไม่ใช่จำนวนหน้า ก้อนที่แนบกันแบบ
                <span className="text-text">หน้าชนหน้า</span> (มีพื้นที่แนบกัน แม้เพียงบางส่วน) นับ 1 ก้อน —
                แตะกันแค่ขอบหรือมุมไม่นับ
              </p>
              <div>
                <div className="text-text mb-1">กติกาของรูป</div>
                <ul className="list-disc pl-5 space-y-0.5">
                  <li>ทุกก้อนขนาดเท่ากัน</li>
                  <li>ทุกก้อนมองเห็นได้อย่างน้อยบางส่วน (ไม่มีก้อนซ่อนอยู่ทั้งก้อน)</li>
                  <li>ทุกก้อนวางบนพื้นหรือบนก้อนอื่นเต็มทั้งก้อน ไม่ลอย ไม่ยื่น</li>
                  <li>ก้อนในชั้นเดียวกันวางขนานกัน และแต่ละชั้นวางขวางกับชั้นล่าง — เห็นปลายก้อนเดียวก็รู้ว่าก้อนนั้นวางไปทางไหน</li>
                </ul>
              </div>
              <p>
                เคล็ดลับ: ไล่ทีละด้าน — ข้างล่าง (ก้อนที่รองอยู่) ข้างบน ด้านข้าง และ
                <span className="text-text">ด้านหลังที่มองไม่เห็น</span> ก้อนที่วางอยู่บนชั้นล่างที่ขวางกันมักรองด้วย 3 ก้อน
              </p>
              <p>
                <span className="text-text">ฝึก</span>: กด “ตรวจรูปนี้” เพื่อดูเฉลยทีละรูป แล้วกด “ดูก้อนที่แตะ” หรือ “ดู 3 มิติ”
                เพื่อหมุนดูก้อนที่ซ่อนอยู่ · <span className="text-text">จำลองสอบ</span>: จับเวลา ไม่เฉลยจนกว่าจะส่ง
                แก้คำตอบได้จนกว่าจะส่ง เว้นว่างได้
              </p>
              <p className="text-text-dim/80">
                ข้อสอบจริงไม่ซ้ำกัน — ฝึกให้คุ้นกับรูปแบบและวิธีคิด ไม่ใช่จำข้อ
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
