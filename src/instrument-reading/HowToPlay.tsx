import { AttitudeIndicator, HeadingIndicator } from './Gauges';
import { AircraftPicture } from './AircraftPicture';

const EXAMPLE = { bank: 30, pitchCat: 'up' as const, pitchDeg: 18, heading: 90 };

export function HowToPlay({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-text/40" onClick={onClose}>
      <div
        className="relative max-w-lg w-full max-h-[92dvh] overflow-y-auto rounded-2xl border border-border bg-bg-card p-5 md:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-text-dim hover:text-text transition font-mono text-sm"
          aria-label="Close"
        >
          ✕
        </button>
        <h2 className="font-display text-lg font-medium text-text mb-1">How to Play — Instrument Reading</h2>
        <p className="text-xs text-text-dim mb-4">อ่านเครื่องวัด แล้วเลือกภาพเครื่องบินที่ท่าทางตรงกัน</p>

        <ol className="space-y-3 text-sm text-text-dim leading-relaxed">
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">1.</span>
            <span>
              <strong className="text-text">ขอบฟ้าเทียม (Attitude)</strong>: สัญลักษณ์เครื่องบินสีส้มอยู่กับที่
              ส่วนฟ้า/ดินขยับรอบมัน เครื่อง<strong className="text-text">เอียงขวา</strong> → เส้นขอบฟ้าเอียงสวนไป
              (ซ้ายต่ำ ขวาสูง) และสามเหลี่ยมชี้ฟ้าเลื่อนไปทางซ้ายของขีด 0 · <strong className="text-text">เชิดหัว</strong> →
              เส้นขอบฟ้าลงไปอยู่ใต้สัญลักษณ์เครื่องบิน (เห็นฟ้ามากขึ้น)
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">2.</span>
            <span>
              <strong className="text-text">เข็มทิศ (Heading)</strong>: ทิศที่อยู่ใต้สามเหลี่ยมส้มด้านบนคือทิศที่หัวเครื่องชี้
              (N = 0°, E = 90°, S = 180°, W = 270°)
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">3.</span>
            <span>
              <strong className="text-text">ระดับ Normal ขึ้นไป</strong> มีเครื่องวัดความสูง (ALT) และ VSI เพิ่ม:
              เข็ม VSI ชี้ขึ้น (UP) = ไต่ → ภาพต้องเชิดหัว, ชี้ลง (DN) = ร่อน → กดหัว, อยู่ที่ 0 = บินระดับ
              ระดับ Hard มุมเชิดบนขอบฟ้าเทียมเล็กมาก ให้ดู VSI ยืนยัน
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">4.</span>
            <span>
              <strong className="text-text">ภาพเครื่องบิน</strong>: เรายืนมองจากทางใต้
              <strong className="text-text"> หันหน้าไปทางทิศเหนือ</strong> — ทิศ W อยู่ซ้าย E อยู่ขวา
              เครื่องบินมุ่งหน้า E หัวจึงชี้ไปทางขวา, มุ่ง NE หัวชี้ขวาและห่างออกไป, มุ่ง SW หัวชี้ซ้ายและเข้าหาเรา
              ครีบหางสีส้มอยู่ท้ายเครื่องเสมอ กระจกห้องนักบินสีเข้มอยู่ด้านบนหัว
            </span>
          </li>
        </ol>

        <div className="mt-4 rounded-xl border border-border bg-bg p-3">
          <div className="text-[11px] font-mono text-text-dim mb-2">
            ตัวอย่าง: เอียงขวา 30° · เชิดหัว · HDG 090 (E) — ภาพที่ตรง
          </div>
          <div className="grid grid-cols-[1fr_1fr_1.6fr] gap-2 items-center">
            <AttitudeIndicator bank={30} pitch={10} />
            <HeadingIndicator heading={90} />
            <div className="rounded-lg overflow-hidden border border-border">
              <AircraftPicture picture={EXAMPLE} elev={20} />
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-border/50 bg-bg p-3 text-[11px] text-text-dim/90">
          <table className="w-full font-mono">
            <tbody>
              <tr>
                <td className="pr-2 py-0.5 text-text align-top">Easy</td>
                <td className="py-0.5">ขอบฟ้าเทียม + เข็มทิศ · เอียง 30–45° · ตัวเลือกผิดต่างจากคำตอบ 2 อย่าง</td>
              </tr>
              <tr>
                <td className="pr-2 py-0.5 text-text align-top">Normal</td>
                <td className="py-0.5">เพิ่ม ALT + VSI · เอียง 20–30° · มีบินระดับ · ตัวเลือกผิดบางข้อต่างแค่อย่างเดียว</td>
              </tr>
              <tr>
                <td className="pr-2 py-0.5 text-text align-top">Hard</td>
                <td className="py-0.5">เอียง 10–20° · หัวเกือบระดับ · ตัวเลือกผิดส่วนใหญ่ต่างแค่อย่างเดียว</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-2 leading-relaxed">
            <strong className="text-accent">เคล็ดลับ:</strong> อ่านทีละเรื่อง — เอียงซ้าย/ขวา → ตัดภาพที่ผิดทิ้ง, เชิด/กด/ระดับ →
            ตัดทิ้ง, ทิศ → ตัดทิ้ง ข้อสอบจริงไม่ซ้ำข้อ ฝึกให้คุ้นรูปแบบการอ่าน ไม่ใช่จำข้อ
          </p>
          <p className="mt-1">
            <strong className="text-text">จำลองสอบ:</strong> ตอบผิดหัก 1/3 คะแนน เว้นว่างได้ เวลาเป็นค่าประมาณเพื่อฝึก
            ไม่ใช่เวลาทางการ
          </p>
        </div>

        <button
          onClick={onClose}
          className="mt-5 w-full py-2 rounded-lg bg-accent text-bg font-mono text-xs first-letter:uppercase transition"
        >
          Got it →
        </button>
      </div>
    </div>
  );
}
