import type { Pattern } from './generate/cube';
import { Ink } from './render/Ink';
import type { Pt } from './render/camera';
import { PATTERN_TH } from './review';
import { LEVEL_HINT } from './difficulty';
import { LEVEL_LABEL, type Pro1Level } from '@/pro1';

const LEGEND: [Pattern, number][] = [
  ['blank', 0],
  ['solid', 0],
  ['cross', 0],
  ['diag', 0],
  ['stripes', 0],
  ['tri', 0],
  ['dot', 0],
  ['arc', 0],
];

function Swatch({ pattern, anchor }: { pattern: Pattern; anchor: number }) {
  const s = 34;
  const cs: Pt[] = [
    [3, 3],
    [3 + s, 3],
    [3 + s, 3 + s],
    [3, 3 + s],
  ];
  return (
    <svg viewBox={`0 0 ${s + 6} ${s + 6}`} className="h-10 w-10" aria-hidden>
      <rect x={3} y={3} width={s} height={s} fill="#fff" stroke="#1d3461" strokeWidth={1.5} />
      <Ink corners={cs} anchor={anchor} pattern={pattern} stroke={2.4} />
    </svg>
  );
}

/** Thai how-to: the task, the 8 face patterns, what to check, and the keys. */
export function HowToPlay() {
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-4 md:p-5 text-sm leading-relaxed">
      <h2 className="font-display text-lg">
        วิธีทำ <span className="text-sm text-text-dim">(How to play)</span>
      </h2>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-text-dim">
        <li>
          ซ้ายมือคือ <b className="text-text">รูปคลี่ของกล่องลูกบาศก์</b> ลายทุกหน้าอยู่ด้านนอกกล่อง เส้นประคือรอยพับ
        </li>
        <li>
          พับในใจ แล้วเลือกกล่อง <b className="text-text">A–D</b> ที่เป็นกล่องใบนี้ (เห็นหน้าบน หน้า และขวา) มีถูกข้อเดียว
        </li>
        <li>
          ตัวลวงผิดเพียงจุดเดียว: ลายหมุนผิดทิศ · สองหน้าสลับที่ · ภาพสะท้อนกระจก · (ระดับง่าย) เห็นสองหน้าที่ต้องอยู่ตรงข้ามกัน
        </li>
      </ol>
      <div className="mt-3 flex flex-wrap gap-3">
        {LEGEND.map(([p, a]) => (
          <div key={p} className="flex flex-col items-center gap-0.5">
            <Swatch pattern={p} anchor={a} />
            <span className="text-[11px] text-text-dim">{PATTERN_TH[p]}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-text-dim">
        <b className="text-text">เคล็ดลับ:</b> สองช่องที่อยู่ห่างกันหนึ่งช่องในแถวตรง จะเป็นหน้าตรงข้ามกัน ·
        ลายที่มีทิศ (จุด เส้นโค้ง สามเหลี่ยม เส้นทแยง ลายแถบ) ให้ดูว่าชี้เข้าหา <b className="text-text">ขอบ/มุมที่ชนกับหน้าไหน</b>{' '}
        แล้วเทียบกับกล่อง — ลายที่หมุนแล้วเหมือนเดิม (ทึบ บวก ว่าง) ใช้ดูแค่ตำแหน่ง
      </p>
      <ul className="mt-3 space-y-0.5 text-xs text-text-dim">
        {(Object.keys(LEVEL_HINT) as Pro1Level[]).map((l) => (
          <li key={l}>
            <b className="text-text">{LEVEL_LABEL[l]}</b> — {LEVEL_HINT[l]}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-text-dim">
        คีย์ลัด: A–D หรือ 1–4 เลือกตอบ · โหมดสอบ ← → เปลี่ยนข้อ (เลือกแล้วไปข้อถัดไปเอง) · โหมดฝึก Enter ข้อต่อไป
      </p>
    </div>
  );
}
