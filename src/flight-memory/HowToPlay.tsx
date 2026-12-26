import { LEVELS } from './difficulty';

export function HowToPlay({ onClose }: { onClose: () => void }) {
  const rows = (['easy', 'normal', 'hard'] as const).map((d) => ({ d, s: LEVELS[d] }));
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
        <h2 className="font-display text-lg font-medium text-text mb-1">วิธีทำ — Flight Story Memory</h2>
        <p className="text-xs text-text-dim mb-4">รูปแบบเดียวกับแบบทดสอบความจำ (memory retention) ของ SIAP</p>

        <ol className="space-y-3 text-sm text-text-dim leading-relaxed">
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">1.</span>
            <span>
              <strong className="text-text">อ่านเรื่องเที่ยวบิน</strong> ภายในเวลาที่กำหนด ห้ามจด เมื่อหมดเวลาข้อความจะถูกซ่อน
              (อ่านจบก่อนกดไปต่อได้)
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">2.</span>
            <span>
              <strong className="text-text">งานคั่น</strong>: คิดเลขในใจให้เร็วและถูกที่สุดจนหมดเวลา ช่วงนี้มีไว้กันไม่ให้ท่องซ้ำ
              ไม่นับคะแนน
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">3.</span>
            <span>
              <strong className="text-text">ตอบคำถาม 4 ตัวเลือก</strong> จากความจำ ตัวลวงมักเป็นตัวเลขหรือชื่อ
              <em> อื่นจากในเรื่องเดียวกัน</em> (เช่น ETA แทน ETD) หรือค่าที่ใกล้เคียงกัน (FL350 กับ FL370)
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">4.</span>
            <span>
              ส่งคำตอบแล้วดูเฉลย: แต่ละข้อแสดงประโยคต้นทางของคำตอบ และบอกว่าตัวเลือกที่ผิดมาจากส่วนไหนของเรื่อง
            </span>
          </li>
        </ol>

        <div className="mt-5 rounded-lg border border-border/50 bg-bg p-3 text-[11px] text-text-dim/90">
          <table className="w-full font-mono">
            <thead>
              <tr className="text-text-dim/70">
                <td className="pr-2 pb-1" />
                <td className="pr-2 pb-1">ข้อ</td>
                <td className="pr-2 pb-1">อ่าน</td>
                <td className="pr-2 pb-1">คั่น</td>
                <td className="pb-1">ตอบ (สอบ)</td>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ d, s }) => (
                <tr key={d}>
                  <td className="pr-2 py-0.5 text-text capitalize">{d}</td>
                  <td className="pr-2 py-0.5 tabular-nums">{s.questions}</td>
                  <td className="pr-2 py-0.5 tabular-nums">{s.readSec} วิ</td>
                  <td className="pr-2 py-0.5 tabular-nums">{s.gapSec} วิ</td>
                  <td className="py-0.5 tabular-nums">{s.answerSec / 60} นาที</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2">เวลาทั้งหมดเป็นค่าประมาณสำหรับฝึก ไม่ใช่เวลาทางการของ SIAP</p>
          <p className="mt-2">
            <strong className="text-accent">เคล็ดลับ:</strong> ระหว่างอ่าน จัดข้อมูลเป็นกลุ่ม — ใคร/เครื่องอะไร, จากไหนไปไหน, เวลา,
            ระดับบินและน้ำมัน, เกิดอะไรขึ้น — แล้วผูกตัวเลขกับความหมาย (ETD ก่อน ETA, holding ต่ำกว่า cruise)
          </p>
          <p className="mt-2">
            ข้อสอบจริงไม่ซ้ำกัน การฝึกนี้มีไว้ให้คุ้นกับรูปแบบ ไม่ใช่ให้ท่องจำข้อ
          </p>
        </div>

        <button
          onClick={onClose}
          className="mt-5 w-full py-2 rounded-lg bg-accent text-bg font-mono text-xs transition"
        >
          เข้าใจแล้ว →
        </button>
      </div>
    </div>
  );
}
