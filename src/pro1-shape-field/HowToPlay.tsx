import { CAP_EM, FS, NOMINAL } from './difficulty';
import { fitScale, labelBox, shapePath } from './generate/shapes';
import { CardIcon, INK, LABEL_FONT, TargetPrompt } from './PictureView';
import type { AnswerLayout, ShapeKind } from './types';

type Ex = { kind: ShapeKind; label: string; x: number; rot?: number; tag: string; ok?: boolean };

const EXAMPLE: Ex[] = [
  { kind: 'circle', label: '43K', x: 48, tag: 'ผิดรูป' },
  { kind: 'hexagon', label: '34R', x: 148, rot: 10, tag: 'สลับหลัก' },
  { kind: 'hexagon', label: '43B', x: 250, rot: -12, tag: 'ตอบ B', ok: true },
  { kind: 'hexagon', label: '48T', x: 352, rot: 4, tag: 'เลขคล้าย 3/8' },
  { kind: 'trapezoid', label: '43N', x: 462, rot: -8, tag: 'ผิดรูป' },
];

function ExampleStrip() {
  return (
    <svg viewBox="0 0 520 112" className="w-full max-w-xl" role="img" aria-label="ตัวอย่าง: หาหกเหลี่ยมที่มีเลข 43">
      {EXAMPLE.map((e, i) => {
        const rot = e.rot ?? 0;
        const s = fitScale(e.kind, rot) * NOMINAL;
        const box = labelBox(e.kind, e.x, 46, s, rot)!;
        return (
          <g key={i}>
            <path d={shapePath(e.kind, e.x, 46, s, rot)} fill="none" stroke={e.ok ? '#16a34a' : '#1f2937'} strokeWidth={e.ok ? 2.6 : 1.3} strokeLinejoin="round" />
            <text x={box.cx} y={box.cy + (CAP_EM * FS) / 2} fontSize={FS} fontWeight={700} textAnchor="middle" fill={INK} fontFamily={LABEL_FONT}>
              {e.label}
            </text>
            <text x={e.x} y={104} fontSize={11.5} textAnchor="middle" fill={e.ok ? '#16a34a' : '#b45309'} fontWeight={700}>
              {e.tag}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Thai how-to block shown on the setup screen, for the chosen answer layout. */
export function HowToPlay({ layout = 'strip' }: { layout?: AnswerLayout }) {
  const typed = layout !== 'choice';
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-4 text-sm leading-relaxed">
      <div className="font-display text-lg">วิธีทำ</div>
      <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-text-dim">
        <li>
          ภาพมี<span className="text-text">รูปทรงเส้นขอบหลายสิบรูป</span> — สามเหลี่ยม วงกลม สี่เหลี่ยมจัตุรัส หกเหลี่ยม (ระดับสูงขึ้นมีห้าเหลี่ยม ขนมเปียกปูน คางหมู)
          บางระดับเอียงหรือซ้อนกัน ทุกรูปมี<span className="text-text">ป้ายตั้งตรงอยู่ข้างใน</span> เป็นเลข 2 หลัก + ตัวอักษร เช่น 54M
        </li>
        {typed ? (
          <li>
            โจทย์แต่ละข้อเป็นการ์ด: รูปทรงที่มีเลขอยู่ข้างใน เช่น{' '}
            <span className="mx-1 inline-block align-middle">
              <CardIcon kind="hexagon" number={43} size={34} />
            </span>{' '}
            คือหา “หกเหลี่ยมที่มีเลข 43” แล้ว<span className="text-text">พิมพ์ตัวอักษรในป้าย</span>ลงช่องข้างการ์ด (ตัวอย่างล่าง: พิมพ์ B)
          </li>
        ) : (
          <li>
            โจทย์ให้รูปกับเลข เช่น{' '}
            <span className="mx-1 inline-block align-middle">
              <TargetPrompt kind="hexagon" number={43} size={30} />
            </span>{' '}
            ให้หา “หกเหลี่ยมที่มีเลข 43” แล้วเลือกตัวอักษรในป้ายนั้นจาก 5 ตัวเลือก
          </li>
        )}
        {layout === 'strip' && (
          <li>
            เห็น<span className="text-text">แถบภาพ 1 แถบ กับการ์ด 10 ใบด้านล่าง</span> ตอบทีละใบจากซ้ายไปขวา ครบ 10 ใบ<span className="text-text">เปลี่ยนเป็นแถบใหม่</span> รวม 5 แถบ 50 ข้อ
          </li>
        )}
        {layout === 'sheet' && (
          <li>
            เห็น<span className="text-text">ภาพใหญ่ภาพเดียว กับการ์ด 50 ใบ 4 คอลัมน์</span> ตอบตามลำดับเลขข้อ (ลงทีละคอลัมน์) ทุกข้ออยู่ในภาพเดียวกัน
          </li>
        )}
        {layout === 'choice' && (
          <li>
            ภาพละ 10 ข้อ ครบแล้ว<span className="text-text">เปลี่ยนเป็นภาพใหม่</span> รวม 5 ภาพ 50 ข้อ
          </li>
        )}
        <li>
          <span className="text-text">ห้ามข้ามข้อ</span> ตอบได้เฉพาะข้อปัจจุบัน ตอบแล้วล็อก ย้อนกลับหรือแก้ไม่ได้
        </li>
        <li>
          กับดัก: เลข 43 เดียวกันแต่อยู่ในรูปแบบอื่น (วงกลม 43), เลขสลับหลัก (หกเหลี่ยม 34), เลขหน้าตาคล้าย (หกเหลี่ยม 48) —
          <span className="text-text"> กวาดตาหาเฉพาะรูปที่โจทย์ถามก่อน แล้วค่อยอ่านเลขให้ครบสองหลัก</span>
        </li>
        {typed ? (
          <li>
            คีย์บอร์ด: พิมพ์ตัวอักษรได้เลย (ตัวเล็กหรือใหญ่ก็ได้) ไม่ต้องกด Enter ช่องถัดไปพร้อมรับทันที · ป้ายไม่มีตัว I, O, Q · บนมือถือแถบภาพค้างอยู่ด้านบน
            เลื่อนดูด้านข้างได้ หรือกด “ดูทั้งแถบ/ขยาย”
          </li>
        ) : (
          <li>คีย์บอร์ด: กดตัวอักษรนั้นได้เลย หรือกด 1–5 ตามตำแหน่งปุ่ม · โหมดฝึกกด Enter ไปข้อถัดไป · บนมือถือกด “ขยาย/ดูทั้งภาพ” หรือซูมด้วยสองนิ้ว</li>
        )}
      </ol>
      <div className="mt-3 overflow-x-auto">
        <ExampleStrip />
      </div>
      <p className="mt-2 text-xs text-text-dim">
        สอบเสมือนจริง 50 ข้อใน 6 นาที (ข้อละ 7.2 วินาที) — ทำไม่ทันเป็นเรื่องปกติ ฝึกให้การ “หารูปก่อน แล้วอ่านเลข” เป็นอัตโนมัติ
      </p>
    </div>
  );
}
