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
          aria-labelledby="mp-howto-title"
        >
          <motion.div
            initial={{ scale: 0.95, y: 8, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 8, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="max-w-md w-full rounded-2xl border border-border-strong bg-bg-card p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 id="mp-howto-title" className="text-lg font-medium">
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
                <span className="text-text">รูปต้นแบบ</span> ถูกตัดครั้งเดียวด้วยรอยตัดหักมุม (2–4 ช่วง) ได้เป็น{' '}
                <span className="text-text">2 ชิ้น</span> ชิ้นส่วนที่วางกระจาย (5–6 ชิ้น) มีชิ้นจริงทั้งสองปนอยู่กับชิ้นที่ “เกือบใช่”
                แตะเลือก <span className="text-accent">2 ชิ้น</span> ที่ประกบกันแล้วได้รูปต้นแบบพอดี
              </p>
              <p>
                ชิ้นส่วนหมุนได้แต่ <span className="text-text">ห้ามพลิก</span> ทุกชิ้นถูกหมุนไปคนละมุมในช่วงเดียวกัน
                ขนาดทุกชิ้นใช้มาตราส่วนเดียวกับต้นแบบ
              </p>
              <p>
                ชิ้นที่ “เกือบใช่” ต่างจากชิ้นจริงเพียงจุดเดียวหรือสองจุด: รอยตัดช่วงหนึ่งยาว/สั้นไป · มุมหักของรอยตัดเปลี่ยน
                (พื้นที่เท่าเดิม) · ขอบนอกยาว/สั้นไป (รอยตัดยังรับกันได้ แต่รวมแล้วไม่ใช่ต้นแบบ) · กลับด้านเป็นภาพกระจก ·
                ขนาดผิด
              </p>
              <p>
                เคล็ดลับ: หามุมของต้นแบบในแต่ละชิ้นก่อน แล้วไล่รอยตัดทีละช่วง — ความยาวและทิศของทุกช่วงต้องตรงกันทั้งสองชิ้น
                จากนั้นเช็กขอบนอกกับต้นแบบอีกครั้ง
              </p>
              <p>
                <span className="text-text">โหมดฝึก</span> เฉลยทันทีเมื่อเลือกครบ 2 ชิ้น พร้อมภาพชิ้นจริงเลื่อนเข้าที่ และเหตุผลของทุกชิ้น ·{' '}
                <span className="text-text">โหมดจำลองสอบ</span> เปลี่ยนหรือเว้นว่างได้จนกว่าจะส่ง ตอบผิดหัก 1/(จำนวนคู่ − 1)
                — 1/9 เมื่อมี 5 ชิ้น, 1/14 เมื่อมี 6 ชิ้น เวลาที่ตั้งไว้เป็นค่าประมาณเพื่อการฝึก ไม่ใช่เวลาทางการ
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
