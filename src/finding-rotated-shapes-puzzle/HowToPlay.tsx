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
          aria-labelledby="frs-howto-title"
        >
          <motion.div
            initial={{ scale: 0.95, y: 8, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 8, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="max-w-md w-full max-h-[90vh] overflow-y-auto rounded-2xl border border-border-strong bg-bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 id="frs-howto-title" className="text-lg font-medium">
                วิธีทำ <span className="text-text-dim text-sm font-normal">(How to play)</span>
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
                แต่ละแถวมี <span className="text-text">รูปต้นแบบ</span> หนึ่งรูป ตามด้วยรูปให้ตรวจ 6–10 รูป{' '}
                <span className="text-text">กาทุกรูปที่เป็นต้นแบบที่แค่หมุนไป</span> (แตะเพื่อกา แตะซ้ำเพื่อยกเลิก)
                ในแถวหนึ่งมีรูปที่ต้องกาอย่างน้อย 1 รูป และอาจมีหลายรูป — ไม่บอกจำนวน
              </p>
              <p>
                รูปที่ไม่ต้องกามี 2 แบบ: <span className="text-text">ภาพกลับด้าน</span> (ต้องพลิกเหมือนส่องกระจกจึงจะทับได้
                หมุนอย่างเดียวไม่มีทาง) และ <span className="text-text">รูปที่ถูกแก้</span> — มุมหนึ่งหรือด้านหนึ่งถูกเลื่อนไปเล็กน้อย
                ทุกรูปมีพื้นที่และจำนวนมุมเท่าต้นแบบ ขนาดหรือการนับมุมจึงช่วยไม่ได้
              </p>
              <p>
                เคล็ดลับ: หาจุดเด่นของต้นแบบ (รอยบากหรือส่วนที่ยื่น) แล้วดูว่าในแต่ละรูป จุดเด่นนั้นอยู่ทางซ้ายหรือขวาของด้านยาวเมื่อหมุนให้ตรงกัน
                ถ้าสลับข้าง = ภาพกลับด้าน
              </p>
              <p>
                <span className="text-text">คะแนน</span> = กาถูก − กาผิด — กาผิด 1 รูปหักเท่ากาถูก 1 รูป
                ส่วนรูปที่ไม่กาไม่ได้ไม่เสีย จึงควรกาเฉพาะรูปที่มั่นใจเกินครึ่ง แบบทดสอบนี้วัดทั้งความเร็วและความแม่นยำ
              </p>
              <p>
                <span className="text-text">โหมดฝึก</span> กด “ตรวจแถวนี้” เพื่อดูเฉลยทันที แตะรูปใดก็ได้เพื่อดูภาพเคลื่อนไหวการซ้อนทับกับต้นแบบ ·{' '}
                <span className="text-text">โหมดจำลองสอบ</span> ไม่เฉลยจนกว่าจะส่ง เวลาที่ตั้งไว้เป็นค่าประมาณเพื่อการฝึก
                ไม่ใช่เวลาทางการ
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
