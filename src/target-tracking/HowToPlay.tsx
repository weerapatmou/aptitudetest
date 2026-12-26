import { useEffect } from 'react';
import { COLLISION_PENALTY, HIT_POINTS, STUN_MS } from './difficulty';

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
      aria-labelledby="tt-howto-title"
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
        <h2 id="tt-howto-title" className="font-display text-lg font-medium text-text mb-2">
          วิธีเล่น — บังคับเป้า (Target Tracking)
        </h2>
        <p className="text-sm text-text-dim leading-relaxed mb-4">
          จำลองแบบทดสอบจอยสติ๊กของ SIAP (Lager et al., 2024): บังคับไปแตะเป้าที่เคลื่อนที่ หลบสิ่งกีดขวาง 3 ชิ้น
          และตอบคำถามที่ได้ยินไปพร้อมกัน เช่น "Spell Stockholm backward", "13 × 11", "ทวนเลข 9381 ย้อนหลัง"
        </p>
        <ol className="space-y-3 text-sm text-text-dim leading-relaxed">
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">1.</span>
            <span>
              <strong className="text-text">บังคับ</strong> ด้วยเมาส์ (เครื่องบินวิ่งตามเคอร์เซอร์) ลูกศร/WASD หรือจอยสติ๊ก
              (เสียบแล้วขยับคันโยก ระบบจับเองอัตโนมัติ) บนมือถือใช้นิ้วลากบนสนาม
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">2.</span>
            <span>
              <strong className="text-text">แตะเป้า</strong> ได้ +{HIT_POINTS} แล้วเป้าจะไปโผล่ที่ใหม่ เป้าสลับสีแดง/เขียวเป็นระยะ
              (ตั้งค่าได้ให้แตะได้เฉพาะสีเขียว)
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">3.</span>
            <span>
              <strong className="text-text">ชนสิ่งกีดขวาง</strong> (วงกลมสีเข้มขอบส้ม) เสีย −{COLLISION_PENALTY}
              และบังคับไม่ได้ {STUN_MS / 1000} วินาที
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">4.</span>
            <span>
              <strong className="text-text">ตอบคำถามออกเสียง</strong> โดยไม่หยุดบังคับ เมื่อตอบแล้วกด{' '}
              <kbd className="px-1 rounded border border-border">Space</kbd> เพื่อดูเฉลย (หรือรอให้เฉลยขึ้นเอง) แล้วให้คะแนนตัวเอง{' '}
              <kbd className="px-1 rounded border border-border">Y</kbd> ถูก / <kbd className="px-1 rounded border border-border">N</kbd> ผิด
              (จอย: A = ถูก, B = ผิด, X = ดูเฉลย)
            </span>
          </li>
        </ol>
        <div className="mt-5 rounded-lg border border-accent-warm/30 bg-accent-warm/5 p-3 text-xs text-text-dim leading-relaxed">
          <strong className="text-accent-warm">ภาระความจำเพิ่มขึ้นตามเวลา:</strong> ช่วงแรกคำถามสั้น (เลข 4 ตัว, คำ 4 ตัวอักษร)
          ช่วงท้ายยาวขึ้น (เลข 6 ตัว, STOCKHOLM) ผลสรุปจะเทียบการบังคับตอนมีคำถามกับตอนไม่มีคำถาม
          เพื่อดูว่าคำถามดึงความสนใจจากมือไปมากแค่ไหน
        </div>
        <div className="mt-3 rounded-lg border border-border/50 bg-bg p-3 text-xs text-text-dim/80 leading-relaxed">
          <strong className="text-accent">หมายเหตุ:</strong> ความยาว 300 วินาทีมาจากคำอธิบายของ SIAP ส่วนความเร็ว คะแนน
          และจังหวะคำถามเป็นค่าสำหรับฝึก ไม่ใช่เกณฑ์ทางการ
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
