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
          aria-labelledby="twod-howto-title"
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
              <h2 id="twod-howto-title" className="text-lg font-medium">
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
                แต่ละข้อมี <span className="text-text">แผ่นรูปทรงที่มีช่องว่าง</span> (ช่องเว้าเข้าไปจากขอบ เส้นประคือขอบเดิมของแผ่น)
                เลือกตัวเลือก <span className="text-accent">A–D</span> ข้อเดียวที่ใส่ลงช่องได้
                <span className="text-text"> พอดีเป๊ะ</span> — ไม่เหลือช่องว่าง ไม่ล้นออก ไม่ซ้อนกัน
              </p>
              <p>
                ชิ้นในตัวเลือก<span className="text-text">หมุนได้แต่ห้ามพลิก</span> ทุกชิ้นถูกหมุนไปคนละมุม และขนาดเท่าของจริง
                (ยกเว้นระดับง่ายที่บางข้อหลอกด้วยขนาดผิด) ระดับยากตัวเลือกเป็นชุด 2 ชิ้น ต้องต่อกันแล้วเต็มช่องพอดี
              </p>
              <p>
                ตัวหลอกที่ต้องระวัง: <span className="text-text">ภาพกลับด้าน</span> (เหมือนส่องกระจก หมุนอย่างไรก็ไม่ลงช่อง) และ
                <span className="text-text"> ชิ้นที่ช่องหนึ่งย้ายที่</span> (ขั้นหรือรอยบากเลื่อนไป ขอบด้านหนึ่งยาวไป อีกด้านสั้นไป 1 หน่วย)
              </p>
              <p>
                เคล็ดลับ: หาจุดเด่นของช่อง เช่น ขั้นบันไดหรือมุมเฉียง หมุนชิ้นในใจให้จุดนั้นหันทางเดียวกับในช่อง แล้วไล่เช็กว่าขั้นถัดไปอยู่ฝั่งเดียวกันไหม
              </p>
              <p>
                <span className="text-text">โหมดฝึก</span> เฉลยทันทีที่เลือก มีภาพชิ้นที่ถูกหมุนลงช่อง และวางตัวหลอกทับช่องให้เห็นส่วนที่เหลือ/ล้นเป็นสีแดง ·{' '}
                <span className="text-text">โหมดจำลองสอบ</span> เปลี่ยนคำตอบหรือเว้นว่างได้จนกว่าจะส่ง ตอบผิดหัก 1/3 คะแนน
                เวลาที่ตั้งไว้เป็นค่าประมาณเพื่อการฝึก ไม่ใช่เวลาทางการของ SIAP/การบินไทย
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
