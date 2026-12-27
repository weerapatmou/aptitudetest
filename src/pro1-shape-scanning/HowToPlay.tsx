import { BASE_LIFT, DIGIT_H, DIGIT_W, LET_FS, NUM_FS } from './difficulty';
import { fitNumber, shapePath } from './generate/geometry';
import { INK, TargetIcon } from './PageView';
import type { ShapeKind } from './types';

type Ex = { kind: ShapeKind; n: number; l: string; x: number; y: number; rot?: number; tag?: string; ok?: boolean };

const EXAMPLE: Ex[] = [
  { kind: 'circle', n: 47, l: 'K', x: 40, y: 44, tag: 'เลขเดียวกันแต่ผิดรูป' },
  { kind: 'pentagon', n: 74, l: 'R', x: 150, y: 44, rot: 12, tag: 'สลับหลัก' },
  { kind: 'pentagon', n: 47, l: 'B', x: 260, y: 44, rot: -8, ok: true },
  { kind: 'pentagon', n: 41, l: 'T', x: 370, y: 44, rot: 20, tag: 'เลขคล้าย 1/7' },
  { kind: 'pentagon', n: 48, l: 'N', x: 480, y: 44, tag: 'เลข ±1' },
];

function ExampleStrip() {
  return (
    <svg viewBox="0 0 560 108" className="w-full max-w-xl" role="img" aria-label="ตัวอย่าง">
      {EXAMPLE.map((e, i) => {
        const rot = e.rot ?? 0;
        const fit = fitNumber(e.kind, rot);
        const r = fit.r * 1.1;
        const nx = e.x + fit.ox * 1.1;
        const ny = e.y + fit.oy * 1.1;
        return (
          <g key={i}>
            <path d={shapePath(e.kind, e.x, e.y, r, rot)} fill="none" stroke={e.ok ? '#16a34a' : '#3b4866'} strokeWidth={e.ok ? 2.6 : 1.4} />
            <text x={nx} y={ny + DIGIT_H / 2 - BASE_LIFT * NUM_FS} fontSize={NUM_FS} fontWeight={700} textAnchor="middle" textLength={2 * DIGIT_W} lengthAdjust="spacingAndGlyphs" fill={INK}>
              {e.n}
            </text>
            <text x={e.x + r + 4} y={ny - 6 + 6} fontSize={LET_FS} fontWeight={600} fill={INK}>
              {e.l}
            </text>
            <text x={e.x + 8} y={100} fontSize={11} textAnchor="middle" fill={e.ok ? '#16a34a' : '#b45309'} fontWeight={700}>
              {e.ok ? 'ตอบ B' : e.tag}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Thai how-to block shown on the setup screen. */
export function HowToPlay() {
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-4 text-sm leading-relaxed">
      <div className="font-display text-lg">วิธีทำ</div>
      <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-text-dim">
        <li>
          หน้าจอมี <span className="text-text">รูปทรง 4 แบบ</span> — สามเหลี่ยม สี่เหลี่ยม วงกลม ห้าเหลี่ยม — แต่ละรูปมี
          <span className="text-text"> เลขอยู่ข้างใน</span> และมี <span className="text-text">ตัวอักษรอยู่ทางขวาของรูป</span> เสมอ
        </li>
        <li className="flex flex-wrap items-center gap-x-2">
          <span>โจทย์บอกรูปพร้อมเลข เช่น</span>
          <TargetIcon kind="pentagon" number={47} size={40} />
          <span>ให้หา “ห้าเหลี่ยมที่มีเลข 47” บนหน้า แล้วกดตัวอักษรที่อยู่ข้างรูปนั้น</span>
        </li>
        <li>
          <span className="text-text">ห้ามข้ามข้อ</span> ต้องตอบตามลำดับ ตอบแล้วย้อนกลับไม่ได้ ข้อต่อไปขึ้นทันที หน้าเปลี่ยนทุก 10 ข้อ (4 หน้า 40 ข้อ)
        </li>
        <li>
          ระวังกับดัก: เลขเดียวกันในรูปอื่น, เลขสลับหลัก (74), เลขหน้าตาคล้าย (41), และเลขใกล้เคียง (48) — เจอเลขแล้ว
          <span className="text-text"> เช็กรูปและเลขทุกหลักก่อนกด</span>
        </li>
        <li>คีย์บอร์ด: กดตัวอักษรนั้นได้เลย หรือกด 1–5 ตามตำแหน่งปุ่ม · ในโหมดฝึกกด Enter เพื่อไปข้อถัดไป</li>
      </ol>
      <div className="mt-3 overflow-x-auto">
        <ExampleStrip />
      </div>
      <p className="mt-2 text-xs text-text-dim">
        ข้อสอบจริง 40 ข้อใน 6 นาที (ข้อละ 9 วินาที) ผู้สอบส่วนใหญ่ทำไม่ทัน — ตั้งจังหวะ “หาเลขก่อน แล้วเช็กรูป” ให้เป็นอัตโนมัติ
      </p>
    </div>
  );
}
