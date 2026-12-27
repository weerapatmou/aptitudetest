import { frac, int } from './generate/frac';
import { Num } from './Num';

const Ex = ({ terms, ans, note }: { terms: string[]; ans: string; note: string }) => (
  <li className="flex flex-wrap items-baseline gap-x-2">
    <span className="font-mono text-text">
      {terms.join(', ')}, <b className="text-accent">{ans}</b>
    </span>
    <span className="text-text-dim">— {note}</span>
  </li>
);

/** Thai how-to: the task, the rule families to look for, the pace, and the keys. */
export function HowToPlay() {
  return (
    <details className="rounded-2xl border border-border bg-bg-card p-4 text-sm leading-relaxed" open>
      <summary className="cursor-pointer font-display text-lg">วิธีทำ</summary>
      <div className="mt-2 space-y-3 text-text-dim">
        <p className="text-text">
          แต่ละข้อมีตัวเลข 5–6 ตัวเรียงตามกฎหนึ่งข้อ และมีช่อง <b className="text-accent">?</b> หนึ่งช่อง (ส่วนใหญ่เป็นตัวถัดไป
          บางข้อเป็นช่องกลางชุด) เลือกค่าที่ใช่จาก 5 ตัวเลือก
        </p>
        <p>ไล่ดูตามลำดับนี้ — ข้อส่วนใหญ่จบที่ 1–3:</p>
        <ol className="list-decimal space-y-1 pl-5">
          <li>ผลต่างระหว่างตัวติดกัน (+, −) คงที่ไหม</li>
          <li>อัตราส่วน (×, ÷) คงที่ไหม</li>
          <li>ผลต่างเปลี่ยนแบบมีกฎไหม (ดูชั้นที่ 2 พอ — ข้อสอบจริงไม่มีผลต่าง 3 ชั้น)</li>
          <li>เป็นสองชุดสลับกันไหม (ดูตัวเว้นตัว) หรือสลับการดำเนินการ (+3, ×2, +3, ×2)</li>
          <li>จำนวนที่คุ้นตา: กำลังสอง, จำนวนเฉพาะ, n×(n+1), ผลบวกสองตัวก่อนหน้า</li>
          <li>
            เศษส่วน (ข้อสอบจริงมีประมาณ 2 ข้อ): ดูตัวเศษกับตัวส่วนแยกกัน เช่น <Num v={frac(1, 2)} />, <Num v={frac(2, 3)} />,{' '}
            <Num v={frac(3, 4)} /> หรือหารครึ่งไปเรื่อยๆ <Num v={int(2)} />, <Num v={int(1)} />, <Num v={frac(1, 2)} />
          </li>
        </ol>
        <ul className="space-y-1 rounded-lg border border-border bg-bg p-3">
          <Ex terms={['3', '7', '11', '15', '19']} ans="23" note="+4 ทุกตัว" />
          <Ex terms={['2', '5', '10', '17', '26']} ans="37" note="ผลต่าง +3, +5, +7, +9 → +11" />
          <Ex terms={['4', '20', '7', '18', '10', '16']} ans="13" note="ตัวที่ 1, 3, 5 บวก 3 · ตัวที่ 2, 4, 6 ลบ 2" />
          <Ex terms={['1/2', '2/3', '3/4', '4/5']} ans="5/6" note="เศษ +1 ส่วน +1" />
        </ul>
        <p>
          ข้อสอบจริง 20 ข้อใน 6 นาที = <b className="text-text">18 วินาทีต่อข้อ</b> ถ้าข้อไหนเกิน ~25 วินาทีให้ข้ามไปก่อนแล้วค่อยกลับมา
          ตัวเลือกผิดทุกตัวมาจากความผิดพลาดที่เจอบ่อย (ใช้ผลต่างเดิมซ้ำ, คูณแทนบวก, ต่อผิดชุด) — คิดให้ได้คำตอบก่อนแล้วค่อยหาในตัวเลือก
        </p>
        <p className="font-mono text-xs">ปุ่มลัด: 1–5 หรือ A–E ตอบ · ← → เลื่อนข้อ (โหมดสอบ) · Enter ไปข้อต่อไป (โหมดฝึก)</p>
      </div>
    </details>
  );
}
