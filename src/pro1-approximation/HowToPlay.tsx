import { PRO1_SOURCE } from '@/pro1';

/** Thai how-to for the approximation sheet (also shown inside Memory Passage). */
export function ApproxHowTo() {
  return (
    <>
      <p>
        แต่ละข้อเป็นโจทย์คำนวณสั้น ๆ มี <span className="text-text">5 ตัวเลือก เรียงจากน้อยไปมาก</span> ให้เลือกตัวที่{' '}
        <span className="text-text">ใกล้คำตอบจริงที่สุด</span> ไม่ต้องคิดละเอียด ตัวเลือกห่างกันอย่างน้อย 8% เสมอ
        จึงปัดตัวเลขอย่างมีหลักก็เจอคำตอบ
      </p>
      <ul className="list-disc pl-5 space-y-1">
        <li>
          <span className="font-mono text-text">498 × 21</span> → 500 × 21 = 10,500
        </li>
        <li>
          <span className="font-mono text-text">7.9% of 3,140</span> → 8% × 3,100 = 248
        </li>
        <li>
          <span className="font-mono text-text">1,196 ÷ 39</span> → 1,200 ÷ 40 = 30 (เลือกตัวตั้งให้หารลงตัว)
        </li>
        <li>
          <span className="font-mono text-text">0.48 × 2,010</span> → ½ × 2,000 = 1,000
        </li>
        <li>
          <span className="font-mono text-text">61² − 8²</span> → (61 − 8)(61 + 8) = 53 × 69 ≈ 53 × 70 = 3,710
        </li>
      </ul>
      <p>
        เคล็ดลับระดับยาก: ปัดตัวหนึ่งขึ้น อีกตัวลง ให้ความคลาดเคลื่อนหักล้างกัน (เช่น 52 × 38 → 50 × 40 = 2,000 ใกล้ค่าจริง 1,976 เพราะปัด 52 ลงแต่ปัด 38 ขึ้น)
        ตำแหน่งคำตอบไม่มีรูปแบบ — ตัวกลางไม่ได้ถูกบ่อยกว่าตัวอื่น
      </p>
      <p>
        <span className="text-text">โหมดฝึก</span> เฉลยทันทีพร้อมทางลัดการปัดและเส้นจำนวน ·{' '}
        <span className="text-text">สอบเสมือนจริง</span> 10 ข้อ 5 นาที เปลี่ยนคำตอบหรือเว้นได้จนกว่าจะส่ง · แป้นพิมพ์ A–E หรือ 1–5
      </p>
      <p className="text-xs">จำนวนข้อ: {PRO1_SOURCE} · เวลา 5 นาทีเป็นค่าประมาณ ไม่ใช่เวลาทางการ</p>
    </>
  );
}
