import { PRO1_MEMORY, PRO1_SOURCE, pro1Part } from '@/pro1';
import { fmtClock } from '@/shared/exam';

/** Thai how-to for Memory Passage. */
export function MemoryHowTo() {
  const part = pro1Part('memory-passage');
  return (
    <>
      <p>ทำตามลำดับเดียวกับที่ผู้สอบจริงเล่า ย้อนกลับไม่ได้:</p>
      <ol className="list-decimal pl-5 space-y-1">
        <li>
          <span className="text-text">อ่านบทความภาษาอังกฤษ {fmtClock(PRO1_MEMORY.readSec)} นาที</span> ครั้งเดียว ห้ามจด (โหมดฝึกกดอ่านเสร็จก่อนได้)
        </li>
        <li>
          <span className="text-text">ผู้คุมสอบพูดคั่นราว {PRO1_MEMORY.talkSec} วินาที</span> (เปิดเสียงไว้ มีคำบรรยายบนจอ)
        </li>
        <li>
          <span className="text-text">ประมาณค่า {PRO1_MEMORY.approxItems} ข้อ</span> {PRO1_MEMORY.approxSec / 60} นาที — ไม่รวมในคะแนนพาร์ทนี้
        </li>
        <li>
          <span className="text-text">ตอบคำถาม {part.items} ข้อจากความจำ</span> ข้อละ 4 ตัวเลือก ({fmtClock(part.seconds)} นาที)
        </li>
        <li>คำถามสุดท้าย “เวลาอ่านพอไหม” ไม่คิดคะแนน</li>
      </ol>
      <p>
        บทความเป็นภาษาง่าย ๆ มี 4 แบบ (รายงานศูนย์ปฏิบัติการ ข่าวสนามบิน ประกาศถึงพนักงาน กำหนดการเดินทาง) และ{' '}
        <span className="text-text">“เหมือนบทความเดิมแต่เปลี่ยนตัวเลข”</span> — ชื่อ เวลา จำนวน เงิน เปอร์เซ็นต์ สี และวัน เปลี่ยนทุกชุด
      </p>
      <p>
        ตัวเลือกผิดส่วนใหญ่ <span className="text-text">มีอยู่จริงในบทความ</span> แต่เป็นของเหตุการณ์อื่น เช่น ถามเวลาออกเดินทางแต่ให้เวลาลงจอดมาเป็นตัวเลือก
        หรือเป็นค่าใกล้เคียง (เวลาต่าง 5–15 นาที) จึงต้องจำว่า <span className="text-text">ค่าไหนเป็นของเรื่องไหน</span> ไม่ใช่แค่ “เคยเห็นตัวเลขนี้”
      </p>
      <p>
        เคล็ดลับ: อ่านทีละย่อหน้า ผูก “ใคร–ทำอะไร–เมื่อไร–เท่าไร” เป็นภาพเดียว และพูดตัวเลขในใจซ้ำหนึ่งครั้งก่อนไปย่อหน้าถัดไป
      </p>
      <p>
        แป้นพิมพ์: A–D หรือ 1–4 เลือกคำตอบ · ← → เปลี่ยนข้อ · Enter ข้อต่อไป (โหมดฝึก)
      </p>
      <p className="text-xs">
        จำนวนข้อและเวลาอ่าน: {PRO1_SOURCE} · เวลาพูดคั่น เวลาประมาณค่า และเวลาตอบ {fmtClock(part.seconds)} นาที เป็นค่าประมาณ
      </p>
    </>
  );
}
