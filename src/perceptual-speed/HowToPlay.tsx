export function HowToPlay({ onClose }: { onClose: () => void }) {
  const rows: Array<[string, string]> = [
    ['Easy', '30 ช่อง · ตัวลวงแบบสลับหลัก (17/71) · 12 เป้าหมาย'],
    ['Normal', '48 ช่อง · เพิ่ม 6/9 และ 3/8 · กรอบเอียง เส้นรก · 18 เป้าหมาย'],
    ['Hard', '70 ช่อง · ตัวลวงทุกแบบ รวม 1/7 บางเลขมีตัวลวงสองตัว · 24 เป้าหมาย'],
  ];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text/40" onClick={onClose}>
      <div
        className="relative max-w-md w-full max-h-[90dvh] overflow-y-auto rounded-2xl border border-border bg-bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-text-dim hover:text-text font-mono text-sm" aria-label="Close">
          ✕
        </button>
        <h2 className="font-display text-lg font-medium text-text mb-4">วิธีทำ — Perceptual Speed</h2>
        <ol className="space-y-3 text-sm text-text-dim leading-relaxed">
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">1.</span>
            <span>
              หน้ากระดาษมีรูปกรอบจำนวนมาก แต่ละรูปมี<strong className="text-text">ตัวเลข</strong> (1–99 ไม่ซ้ำกัน) และ
              <strong className="text-text">ตัวอักษรเล็ก</strong>อยู่ชิดขวาบนของตัวเลขเสมอ เช่น <span className="font-semibold text-text">17</span>
              <sup className="font-semibold text-text">K</sup>
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">2.</span>
            <span>
              แถบด้านบนบอก<strong className="text-text">เลขเป้าหมาย</strong> หาเลขนั้นบนหน้า แล้วพิมพ์ตัวอักษรข้างเลข ระบบเลื่อนไปข้อถัดไปเอง
              กด <kbd className="px-1 rounded border border-border">Enter</kbd> เพื่อข้าม
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">3.</span>
            <span>
              ระวัง<strong className="text-text">ตัวลวง</strong>ที่หน้าตาคล้ายกัน: สลับหลัก 17/71, 6 กับ 9, 3 กับ 8, 1 กับ 7
              ตัวลวงมีตัวอักษรคนละตัวกับเป้าหมายเสมอ อ่านเลขให้ครบทั้งสองหลักก่อนตอบ
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">4.</span>
            <span>
              คะแนนคือ<strong className="text-text">จำนวนที่ถูกต่อนาที</strong> และจำนวนที่ผิด แยกตามชนิดตัวลวง ทั้งเร็วและแม่นสำคัญเท่ากัน
            </span>
          </li>
        </ol>
        <div className="mt-5 rounded-lg border border-border/50 bg-bg p-3 text-[11px] text-text-dim/90">
          <table className="w-full font-mono">
            <tbody>
              {rows.map(([k, v]) => (
                <tr key={k}>
                  <td className="pr-2 py-0.5 text-text align-top">{k}</td>
                  <td className="py-0.5">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2">
            เวลา 2 นาทีต่อหน้าเป็น<strong className="text-text">เวลาฝึกโดยประมาณ</strong> ไม่ใช่เวลาทางการของ SIAP · ข้อสอบจริงไม่ซ้ำกับข้อฝึก
            ฝึกให้คุ้นกับรูปแบบ ไม่ใช่ท่องจำ
          </p>
          <p className="mt-2">
            <strong className="text-accent">เคล็ดลับ:</strong> กวาดตาเป็นแถวจากซ้ายไปขวา มองหาหลักแรกก่อน แล้วเช็กหลักที่สอง
          </p>
        </div>
        <button onClick={onClose} className="mt-5 w-full py-2 rounded-lg bg-accent text-bg font-mono text-xs transition">
          เข้าใจแล้ว →
        </button>
      </div>
    </div>
  );
}
