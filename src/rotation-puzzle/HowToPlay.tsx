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
          aria-labelledby="rot-howto-title"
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
              <h2 id="rot-howto-title" className="text-lg font-medium">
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
                แต่ละข้อมี <span className="text-text">รูปต้นแบบ</span> เป็นแผ่นช่องสี่เหลี่ยมต่อกันพร้อมจุดสังเกต (●, ○, ■)
                ตัวเลือก <span className="text-accent">A–D</span> มีเพียงข้อเดียวที่เป็น{' '}
                <span className="text-text">รูปเดิมที่แค่หมุนบนพื้นกระดาษ</span> — ไม่ได้พลิกและไม่ได้แก้ส่วนใด
              </p>
              <p>
                ตัวหลอกมี <span className="text-text">ภาพกระจก</span> (พลิกด้านแล้ว หมุนอย่างไรก็ไม่ทับต้นแบบ) และในบางระดับมี
                รูปที่ <span className="text-text">จุดสังเกตหรือมุมหนึ่งย้ายที่</span> ทุกตัวเลือกมีจำนวนช่อง จำนวนมุม และขนาดกรอบเท่ากัน
                และถูกหมุนไปคนละมุม การนับหรือเลือกรูปที่ “หมุนน้อยสุด” จึงช่วยไม่ได้
              </p>
              <p>
                เคล็ดลับ: หาส่วนเด่นหนึ่งจุด เช่น แขนที่ยาวที่สุด หมุนตัวเลือกในใจให้ส่วนนั้นชี้ทางเดียวกับต้นแบบ
                แล้วดูว่าส่วนที่เหลือ (และจุดสังเกต) อยู่ด้านเดียวกันหรือไม่ ถ้าอยู่คนละด้าน คือภาพกระจก
              </p>
              <p>
                <span className="text-text">โหมดฝึก</span> เฉลยทันทีที่เลือก พร้อมภาพเคลื่อนไหวการหมุนจากต้นแบบไปคำตอบ
                ภาพกระจกจะพลิกข้ามเส้นประให้ดู และช่องที่ถูกย้ายจะมีสีส้ม ·{' '}
                <span className="text-text">โหมดจำลองสอบ</span> เปลี่ยนคำตอบหรือเว้นว่างได้จนกว่าจะส่ง ตอบผิดหัก 1/3 คะแนน
                เวลาที่ตั้งไว้เป็นค่าประมาณเพื่อการฝึก ไม่ใช่เวลาทางการ
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
