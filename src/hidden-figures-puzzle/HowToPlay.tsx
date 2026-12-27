import { LEVELS } from './difficulty';

type Props = {
  onClose: () => void;
};

const ROWS = [
  ['Easy', `รูป ${LEVELS.easy.sides[0]}–${LEVELS.easy.sides[1]} ด้าน · เส้นน้อย · บางด้านมีเส้นต่อยาวเลยมุม`],
  ['Normal', `รูป ${LEVELS.normal.sides[0]}–${LEVELS.normal.sides[1]} ด้าน · ด้านส่วนใหญ่ต่อยาว · มีรูปอื่น 2 รูปที่ขาดแค่ด้านเดียว`],
  ['Hard', `รูป ${LEVELS.hard.sides[0]}–${LEVELS.hard.sides[1]} ด้าน มีรูปเว้า · ทุกด้านต่อยาว · รูปผิดทั้ง 4 รูปขาดแค่ด้านเดียว`],
] as const;

export function HowToPlay({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text/40" onClick={onClose}>
      <div
        className="relative max-w-md w-full max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="How to play"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-text-dim hover:text-text transition font-mono text-sm"
          aria-label="Close"
        >
          ✕
        </button>
        <h2 className="font-display text-lg font-medium text-text mb-1">วิธีทำ · Hidden Figures (ภาพซ่อน)</h2>
        <p className="text-xs text-text-dim mb-4">หารูปที่ซ่อนอยู่ (Embedded Figures) — วัดการแยกรูปทรงออกจากพื้นหลังที่รบกวน</p>

        <ol className="space-y-3 text-sm text-text-dim leading-relaxed">
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">1.</span>
            <span>
              ด้านบนมีรูปง่าย ๆ 5 รูป <strong className="text-text">A–E</strong> ใช้ชุดเดียวกันทั้งแผ่น
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">2.</span>
            <span>
              แต่ละข้อมีรูปซับซ้อน 1 รูป ซ่อนรูป A–E ไว้ <strong className="text-text">รูปเดียว ที่เดียว</strong> —{' '}
              <strong className="text-text">ขนาดเท่าเดิม มุมเดิม</strong> ไม่หมุน ไม่พลิก ไม่ย่อขยาย
              เส้นขอบของรูปอยู่ครบทุกด้าน แต่มักต่อยาวเลยมุมออกไปหรือมีเส้นอื่นตัดผ่าน
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">3.</span>
            <span>
              ระวังรูปที่ <strong className="text-text">"เกือบครบ"</strong> — มีทุกด้านยกเว้นด้านเดียว ต้องเห็นครบทุกด้านจึงนับ
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">4.</span>
            <span>
              โหมดฝึก: เลือกแล้วเฉลยทันที รูปที่ซ่อนจะถูกวาดเป็นสีส้ม และแตะตัวเลือกที่ผิดเพื่อดูว่าขาดด้านไหน (เส้นประแดง)
              · โหมดจำลองสอบ: จับเวลา เว้นว่างได้ ตอบผิดหัก 1/4 ข้อ
            </span>
          </li>
        </ol>

        <div className="mt-5 rounded-lg border border-border/50 bg-bg p-3 text-[11px] text-text-dim/90">
          <table className="w-full">
            <tbody>
              {ROWS.map(([lvl, text]) => (
                <tr key={lvl}>
                  <td className="pr-2 py-0.5 font-mono text-text align-top">{lvl}</td>
                  <td className="py-0.5">{text}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2">
            <strong className="text-accent">เคล็ดลับ:</strong> จำมุมเด่นของรูปต้นแบบ (มุมแหลม มุมเว้า ด้านเฉียง) หาจุดนั้นในรูปก่อน
            แล้วไล่ตรวจทีละด้านว่ามีเส้นครบและยาวพอดี
          </p>
          <p className="mt-2 text-text-dim/70">
            ฝึกให้คุ้นกับรูปแบบข้อสอบ ไม่ใช่จำข้อ — ทุกชุดสร้างใหม่ไม่ซ้ำ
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
