import { useMemo } from 'react';
import { FrameSvg } from './FrameSvg';
import { FrameCell } from './ItemBoard';
import { ruleChips } from './ReviewCard';
import { generateItem } from './generate';
import { LETTERS } from './types';

/** Thai how-to with a worked example (a fixed Easy item, answers shown). */
export function HowToPlay() {
  const ex = useMemo(() => generateItem(20261227, 'easy', 'orbit'), []);
  const chips = ruleChips(ex);
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-4">
      <div className="font-display text-lg">วิธีทำ</div>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed">
        <li>ดูภาพที่ 1–5 แล้วหาว่า <b>อะไรเปลี่ยน</b> ทีละภาพ: ทิศที่หมุน · ตำแหน่ง · ลาย (ว่าง / ลายเส้น / ทึบ) · ขนาด · จุดที่มุม · จำนวน</li>
        <li>แต่ละอย่างเปลี่ยนเท่ากันทุกภาพ (ข้อยาก: ภาพคี่กับภาพคู่อาจมีกฎแยกกัน)</li>
        <li>
          เลือก <b>ภาพที่ 6</b> ก่อน แล้ว <b>ภาพที่ 7</b> จากตัวเลือก A–F — ข้อหนึ่งได้คะแนนเมื่อถูกทั้งสองช่อง
        </li>
        <li>แตะช่อง 6 หรือ 7 ที่เลือกแล้วเพื่อลบ · บนคอมพิวเตอร์กด A–F ได้เลย</li>
        <li>ระวังตัวหลอก: ภาพที่ 7 วางผิดช่อง, ภาพที่ 8 (เลยไป 1 ภาพ) และภาพที่ทำตามกฎแค่บางข้อ</li>
      </ol>
      <div className="mt-4 text-xs text-text-dim">ตัวอย่าง (ระดับง่าย)</div>
      <div className="mt-1.5 grid grid-cols-7 gap-1 max-w-md">
        {ex.frames.map((f, i) => (
          <FrameCell key={i} n={i + 1} className={i >= 5 ? 'border-2 border-correct' : undefined}>
            <FrameSvg scene={ex.scene} frame={f} className="block w-full h-full" />
          </FrameCell>
        ))}
      </div>
      <p className="mt-2 text-sm">
        กฎ: {chips.map((c) => c.text).join(' · ')} — ภาพที่ 6 และ 7 จึงเป็นภาพในกรอบเขียว (ในข้อจริงคือ {LETTERS[ex.answer[0]]} และ{' '}
        {LETTERS[ex.answer[1]]})
      </p>
    </div>
  );
}
