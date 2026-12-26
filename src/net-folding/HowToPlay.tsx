import { LEVELS } from './difficulty';

export function HowToPlay({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text/40" onClick={onClose}>
      <div
        className="relative max-w-md w-full max-h-[90dvh] overflow-y-auto rounded-2xl border border-border bg-bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-text-dim hover:text-text transition font-mono text-sm"
          aria-label="ปิด"
        >
          ✕
        </button>
        <h2 className="font-display text-lg font-medium text-text mb-1">วิธีทำ — Net Folding</h2>
        <p className="text-xs text-text-dim mb-4">รูปแบบเดียวกับแบบทดสอบมิติสัมพันธ์ (spatial) ของ SIAP: พับรูป 2 มิติเป็น 3 มิติ เลือก 1 ใน 4</p>
        <ol className="space-y-3 text-sm text-text-dim leading-relaxed">
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">1.</span>
            <span>
              แบบคลี่ด้านซ้ายพับตาม<strong className="text-text">เส้นประ</strong> ด้านที่มีสัญลักษณ์อยู่<strong className="text-text">นอกกล่อง</strong>
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">2.</span>
            <span>
              เลือกกล่องที่พับได้จริง <strong className="text-text">ทั้งตำแหน่งหน้าและทิศของสัญลักษณ์</strong>ต้องตรง กล่องแต่ละตัวเลือกถูกหมุนมาคนละมุม
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">3.</span>
            <span>
              ระดับ Hard มีโจทย์ย้อนกลับ: เห็นกล่องแล้วเลือกแบบคลี่ที่พับได้กล่องนั้น และมีกล่อง 1×1×2 กับปริซึมสามเหลี่ยม
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">4.</span>
            <span>เฉลยมีภาพพับแบบคลี่ทีละขั้น และวงสีแดงที่หน้าซึ่งทำให้ตัวเลือกนั้นผิด</span>
          </li>
        </ol>
        <div className="mt-5 rounded-lg border border-border/50 bg-bg p-3 text-[11px] text-text-dim/90 space-y-2">
          <p>
            <strong className="text-accent">เคล็ดลับ:</strong> เลือกหน้าหนึ่งเป็นหลัก แล้วไล่ดูว่าหน้าข้างเคียงทั้งสี่อยู่ด้านไหน
            สองหน้าที่ห่างกันหนึ่งช่องบนแถวตรงจะอยู่ตรงข้ามกันเสมอ — มองเห็นพร้อมกันไม่ได้
          </p>
          <p>
            ดูทิศสัญลักษณ์เทียบกับ<strong className="text-text">ขอบที่ใช้ร่วมกัน</strong>: ถ้าหัวของสัญลักษณ์ชี้ไปที่ขอบร่วมในแบบคลี่
            เมื่อพับแล้วก็ยังชี้ไปที่ขอบเดียวกัน
          </p>
          <p>
            เวลาโหมดสอบ (ค่าประมาณสำหรับฝึก ไม่ใช่เวลาทางการของ SIAP): Easy {LEVELS.easy.secPerItem} วิ · Normal{' '}
            {LEVELS.normal.secPerItem} วิ · Hard {LEVELS.hard.secPerItem} วิ ต่อข้อ
          </p>
          <p>ข้อสอบจริงไม่ซ้ำกัน ฝึกเพื่อให้คุ้นกับวิธีคิด ไม่ใช่เพื่อจำข้อ</p>
        </div>
        <button onClick={onClose} className="mt-5 w-full py-2 rounded-lg bg-accent text-bg font-mono text-xs transition">
          เข้าใจแล้ว →
        </button>
      </div>
    </div>
  );
}
