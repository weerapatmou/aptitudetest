export function HowToPlay({ onClose }: { onClose: () => void }) {
  const rows: Array<[string, string]> = [
    ['Easy', 'กฎเดียว ใช้กับ 1–2 คุณสมบัติ'],
    ['Normal', '2 กฎพร้อมกัน (เช่น ขนาดเพิ่มขึ้น + รูปทรงสลับครบสามแบบ)'],
    ['Hard', '3 กฎ รวมการบวก/ลบจำนวน หรือ XOR/รวมตำแหน่ง'],
    ['Expert', 'ภาพซ้อน 2 ชั้น: กรอบนอกกับตารางด้านใน แต่ละชั้นมีกฎของตัวเอง'],
  ];
  const rules: Array<[string, string]> = [
    ['Constant', 'เหมือนกันตลอดแถว'],
    ['Progression', 'เพิ่ม/ลดทีละขั้นเท่ากัน (ขนาด สี จำนวน หมุน เลื่อนตำแหน่ง)'],
    ['Distribution of three', 'สามค่าเดิมสลับกันในทุกแถว'],
    ['Addition / Subtraction', 'จำนวนรูปช่องที่ 3 = ช่อง 1 ± ช่อง 2'],
    ['Union / XOR', 'ตำแหน่งช่องที่ 3 = รวมตำแหน่ง / เฉพาะที่ไม่ซ้ำกัน'],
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
        <h2 className="font-display text-lg font-medium text-text mb-4">วิธีทำ — Abstract Matrices</h2>
        <ol className="space-y-3 text-sm text-text-dim leading-relaxed">
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">1.</span>
            <span>
              ตาราง 3×3 ขาดช่อง<strong className="text-text">ขวาล่าง</strong> ภาพในแต่ละ<strong className="text-text">แถว</strong>
              เปลี่ยนตามกฎ แยกเป็นคุณสมบัติ: รูปทรง ขนาด สี จำนวน ตำแหน่ง ทิศที่ชี้
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">2.</span>
            <span>
              หากฎของแต่ละคุณสมบัติจากแถว 1 และ 2 แล้วใช้กับแถว 3 เลือกภาพจาก <strong className="text-text">A–F</strong> ที่ตรงกับ
              <strong className="text-text">ทุกกฎ</strong> มีคำตอบเดียวเสมอ
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-accent font-semibold shrink-0">3.</span>
            <span>
              ตัวเลือกผิดแต่ละตัวผิดกฎอย่างน้อยหนึ่งข้อ และค่าที่ถูกจะไม่ใช่ค่าที่ซ้ำมากที่สุดในตัวเลือก
              การนับหรือเดาจากตัวเลือกจึงไม่ช่วย ต้องหากฎจากแถวเท่านั้น
            </span>
          </li>
        </ol>

        <div className="mt-5 rounded-lg border border-border/50 bg-bg p-3 text-[11px] text-text-dim/90">
          <div className="font-semibold text-text mb-1">กฎที่ใช้ (Carpenter et al.)</div>
          <table className="w-full font-mono">
            <tbody>
              {rules.map(([k, v]) => (
                <tr key={k}>
                  <td className="pr-2 py-0.5 text-text align-top whitespace-nowrap">{k}</td>
                  <td className="py-0.5">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="font-semibold text-text mt-3 mb-1">ระดับความยาก</div>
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
            <strong className="text-accent">เคล็ดลับ:</strong> ดูทีละคุณสมบัติ ตัดตัวเลือกที่ผิดกฎแรกออกก่อน แล้วค่อยเช็กกฎถัดไป
            รูปแบบข้อสอบแนว SIAP (logical test) ข้อสอบจริงไม่ซ้ำกับข้อฝึก ฝึกให้คุ้นรูปแบบ ไม่ใช่ท่องจำข้อ
          </p>
        </div>

        <button onClick={onClose} className="mt-5 w-full py-2 rounded-lg bg-accent text-bg font-mono text-xs transition">
          เข้าใจแล้ว →
        </button>
      </div>
    </div>
  );
}
