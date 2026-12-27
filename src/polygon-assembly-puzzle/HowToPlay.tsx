import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EXAM_K } from './exam';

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
          aria-labelledby="pa-howto-title"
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
              <h2 id="pa-howto-title" className="text-lg font-medium">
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
                แต่ละข้อมี <span className="text-accent">รูปเป้าหมาย</span> และชุดชิ้นส่วน{' '}
                <span className="text-text">A–E</span> ที่วางแยกกันและหมุนไปคนละมุม มีเพียง{' '}
                <span className="text-text">ชุดเดียว</span> ที่นำทุกชิ้นมาต่อกันได้รูปเป้าหมายพอดี — ไม่มีช่องว่าง ไม่ทับกัน
                (แบบทดสอบ Form Board ที่ใช้คัดเลือกนักบิน)
              </p>
              <p>
                ทุกรูปวาดด้วย<span className="text-text">มาตราส่วนเดียวกัน</span> หมุนชิ้นได้ทุกมุม แต่{' '}
                <span className="text-text">ห้ามพลิกกลับด้าน</span> ทุกชุดมีจำนวนชิ้นและพื้นที่รวมเท่ากัน
                นับชิ้นหรือดูขนาดรวมจึงช่วยไม่ได้ ชุดที่ผิดมีชิ้นที่ “เกือบใช่”: มุมหนึ่งต่างไป ด้านหนึ่งยาว/สั้นไปเล็กน้อย
                ชิ้นเป็นภาพกลับด้าน หรือสองชิ้นถูกตัดใหม่ให้ชิ้นหนึ่งขาดอีกชิ้นเกิน
              </p>
              <p>
                เคล็ดลับ: เริ่มจากมุมแหลมหรือส่วนเว้าของรูปเป้า หาว่าชิ้นไหนเติมตรงนั้นได้ แล้วไล่ชิ้นที่เหลือ
                เทียบชุดต่าง ๆ เฉพาะชิ้นที่ต่างกัน
              </p>
              <p>
                <span className="text-text">โหมดฝึก</span> เฉลยทันทีพร้อมภาพเคลื่อนไหวที่ชิ้นบินเข้าประกอบบนรูปเป้า
                กดดูชุดอื่นได้ว่าชิ้นไหนลงช่องไม่ได้ ·{' '}
                <span className="text-text">โหมดจำลองสอบ</span> เปลี่ยนคำตอบหรือเว้นว่างได้จนกว่าจะส่ง ตอบผิดหัก 1/
                {EXAM_K - 1} คะแนน เวลาที่ตั้งไว้เป็นค่าประมาณเพื่อการฝึก ไม่ใช่เวลาทางการ
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
