import type { V3 } from '@/net-folding/geom/vec';
import { MOCK_LEVEL_LABEL, type Pro1Level } from '@/pro1';
import { DESIGN_TH, designGeo } from './geom/designs';
import type { DesignKind } from './types';
import { DesignInk, EDGE, pts } from './render/ink';
import { LEVEL_HINT } from './difficulty';

const SQ: V3[] = [
  [0, 0, 0],
  [1, 0, 0],
  [1, 1, 0],
  [0, 1, 0],
];

const LEGEND: { kind: DesignKind; anchor: number }[] = [
  { kind: 'full', anchor: 0 },
  { kind: 'light', anchor: 0 },
  { kind: 'half', anchor: 0 },
  { kind: 'band', anchor: 0 },
  { kind: 'line', anchor: 1 },
  { kind: 'corner', anchor: 3 },
  { kind: 'inner', anchor: 0 },
];

function Swatch({ kind, anchor }: { kind: DesignKind; anchor: number }) {
  const geo = designGeo(SQ, { kind, anchor, flip: false }) ?? { fills: [], lines: [] };
  const to = (v: V3): [number, number] => [3 + v[0] * 34, 37 - v[1] * 34];
  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden>
      <polygon points={pts(SQ.map(to))} fill="#fff" />
      <DesignInk kind={kind} geo={geo} to={to} stroke={3.4} />
      <polygon points={pts(SQ.map(to))} fill="none" stroke={EDGE} strokeWidth={1.6} />
    </svg>
  );
}

/** Thai how-to: the task, the face designs, what to check, and the keys. */
export function HowToPlay() {
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-4 md:p-5 text-sm leading-relaxed">
      <h2 className="font-display text-lg">
        วิธีทำ <span className="text-sm text-text-dim">(How to play)</span>
      </h2>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-text-dim">
        <li>
          ด้านบนคือ <b className="text-text">รูปคลี่ของทรงตัน</b> (ลูกบาศก์ พีระมิด ปริซึม ทรงบ้าน ทรงแปดหน้า ทรงตัว L ฯลฯ) ลายอยู่ด้านนอก
          เส้นทึบหนาคือขอบตัด เส้นประคือรอยพับ
        </li>
        <li>
          พับในใจ แล้วเลือกทรง <b className="text-text">A–E</b> ที่เป็นทรงนี้ (มองจากมุมบนเฉียง) มีถูกข้อเดียว
        </li>
        <li>
          ตัวลวงผิดจุดเดียว: ลายหมุน/กลับด้านบนหน้าของมัน · ลายไปอยู่ผิดหน้า · สองหน้าสลับลายกัน · ภาพสะท้อนในกระจก · เห็นสองหน้าที่ต้องอยู่ตรงข้ามกัน
        </li>
      </ol>
      <div className="mt-3 flex flex-wrap gap-3">
        {LEGEND.map(({ kind, anchor }) => (
          <div key={kind} className="flex w-16 flex-col items-center gap-0.5 text-center">
            <Swatch kind={kind} anchor={anchor} />
            <span className="text-[11px] leading-tight text-text-dim">{DESIGN_TH[kind]}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-text-dim">
        <b className="text-text">เคล็ดลับ:</b> เลือกหน้าที่มีลายชัดหนึ่งหน้าเป็นหลัก ดูว่าบนรูปคลี่หน้าไหนติดกับขอบไหนของมัน ·
        หน้าที่อยู่ตรงข้ามกันเมื่อพับไม่มีทางเห็นพร้อมกัน · ลายมีทิศ (แรเงาครึ่งหน้า แถบ เส้น สามเหลี่ยมที่มุม) ให้ดูว่าชี้เข้าหา
        <b className="text-text"> ขอบหรือมุมที่ติดกับหน้าไหน</b> · นับจำนวนลายในรูปไม่ช่วยตัดตัวเลือก ต้องพับจริง
      </p>
      <ul className="mt-3 space-y-0.5 text-xs text-text-dim">
        {(Object.keys(LEVEL_HINT) as Pro1Level[]).map((l) => (
          <li key={l}>
            <b className="text-text">{MOCK_LEVEL_LABEL[l]}</b> — {LEVEL_HINT[l]}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-text-dim">
        คีย์ลัด: A–E หรือ 1–5 เลือกตอบ · โหมดสอบ ← → เปลี่ยนข้อ (เลือกแล้วไปข้อถัดไปเอง) · โหมดฝึก Enter ข้อต่อไป
      </p>
    </div>
  );
}
