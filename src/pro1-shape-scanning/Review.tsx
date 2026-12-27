import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { pro1Part } from '@/pro1';
import { fmtClock } from '@/shared/exam';
import { ITEMS_PER_PAGE } from './difficulty';
import { CLASS_SHORT, ROLE_TH, WRONG_ROLES, gradeSession, type Grade, type Outcome, type Row } from './grade';
import { PageView, TargetIcon, type Ring } from './PageView';
import { SHAPE_TH, type Item, type Session } from './types';

const SPEC = pro1Part('shape-scanning');
const REAL_PACE = SPEC.seconds / SPEC.items; // 9 s

const shapeNum = (s: Session, item: Item, cellIndex: number) => {
  const c = s.pages[item.page]!.cells[cellIndex]!;
  return `${SHAPE_TH[c.kind]} ${c.number}`;
};

/** One-line teaching reason for an answer (pick = choice index, null = blank). */
export function explain(session: Session, item: Item, pick: number | null): string {
  const page = session.pages[item.page]!;
  const target = page.cells[item.cellIndex]!;
  const want = `${SHAPE_TH[item.kind]} ${item.number}`;
  const traps = item.decoys.length
    ? ` · กับดักในหน้านี้: ${item.decoys.map((d) => `${shapeNum(session, item, d.cellIndex)} (${CLASS_SHORT[d.cls]})`).join(', ')}`
    : ' · ข้อนี้ไม่มีกับดัก เลขนี้มีแค่รูปเดียวในหน้า';
  if (pick === null) return `ไม่ได้ตอบ — เป้าหมายคือ ${want} ตัวอักษร ${target.letter}${traps}`;
  if (pick === item.answer) return `${want} อยู่ที่ตัว ${target.letter}${traps}`;
  const c = item.choices[pick]!;
  const picked = c.cellIndex !== null ? page.cells[c.cellIndex]! : null;
  switch (c.role) {
    case 'otherShape':
      return `${c.letter} อยู่ข้าง${SHAPE_TH[picked!.kind]}ที่มีเลข ${item.number} เหมือนกัน แต่โจทย์ถาม${SHAPE_TH[item.kind]} — เจอเลขแล้วต้องเช็กรูปทุกครั้ง${traps}`;
    case 'reversal':
      return `${c.letter} อยู่ข้าง ${picked!.number} ซึ่งคือ ${item.number} สลับหลัก — อ่านหลักสิบก่อนแล้วค่อยหลักหน่วย${traps}`;
    case 'lookalike':
      return `${c.letter} อยู่ข้าง ${picked!.number} ต่างจาก ${item.number} แค่หลักเดียวที่หน้าตาคล้ายกัน — ดูให้ครบทุกหลัก${traps}`;
    case 'near':
      return `${c.letter} อยู่ข้าง ${picked!.number} ห่างจาก ${item.number} แค่ 1 — อย่าหยุดที่เลขที่ “ใกล้เคียง”${traps}`;
    case 'neighbour':
      return `${c.letter} เป็นตัวอักษรของรูปที่อยู่ติดกัน (${SHAPE_TH[picked!.kind]} ${picked!.number}) — ตัวอักษรของแต่ละรูปอยู่ทางขวาของรูปนั้นเสมอ${traps}`;
    default:
      return `${c.letter} ไม่ได้อยู่ข้างรูปเป้าหมายหรือกับดักใดเลย — น่าจะเดา คำตอบคือ ${target.letter}${traps}`;
  }
}

function ringsFor(row: Row): Ring[] {
  const { item } = row;
  const rings: Ring[] = [{ cellIndex: item.cellIndex, color: '#16a34a', label: `เป้าหมาย ${item.number}`, pulse: true }];
  const c = row.pick !== null ? item.choices[row.pick]! : null;
  if (row.status === 'wrong' && c && c.cellIndex !== null && c.role !== 'target')
    rings.push({ cellIndex: c.cellIndex, color: '#dc2626', label: c.role === 'random' ? 'ที่เลือก' : ROLE_TH[c.role], below: true });
  for (const d of item.decoys) if (!c || d.cellIndex !== c.cellIndex) rings.push({ cellIndex: d.cellIndex, color: '#d97706', dashed: true });
  return rings;
}

function TrapTable({ g }: { g: Grade }) {
  const rows = WRONG_ROLES.filter((r) => g.byRole[r].offered > 0 || g.byRole[r].picked > 0);
  return (
    <div className="rounded-xl border border-border bg-bg-card p-3">
      <div className="text-sm font-medium">กับดักที่หลอกได้</div>
      <p className="mt-0.5 text-xs text-text-dim">
        {g.top ? (
          <>
            พลาดบ่อยสุด: <b className="text-wrong">{ROLE_TH[g.top]}</b> ({g.byRole[g.top].picked} ครั้ง)
          </>
        ) : (
          'ไม่โดนกับดักเลย'
        )}
      </p>
      <table className="mt-2 w-full text-xs">
        <thead className="text-text-dim">
          <tr>
            <th className="text-left font-normal">ตัวเลือกผิดแบบ</th>
            <th className="text-right font-normal">มีให้เลือก</th>
            <th className="text-right font-normal">โดนหลอก</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r} className={clsx(r === g.top && 'text-wrong')}>
              <td className="py-0.5">{ROLE_TH[r]}</td>
              <td className="text-right tabular-nums">{g.byRole[r].offered}</td>
              <td className="text-right tabular-nums">{g.byRole[r].picked}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Seconds per item, coloured by outcome, with the real pace (9 s) as a line. */
export function PaceCurve({ g, onPick }: { g: Grade; onPick?: (i: number) => void }) {
  const n = g.rows.length;
  const secs = g.rows.map((r) => r.ms / 1000);
  const max = Math.max(REAL_PACE * 2, ...secs.map((s) => Math.min(s, 40)));
  const W = 400;
  const H = 110;
  const bw = W / n;
  const y = (s: number) => H - 14 - (Math.min(s, max) / max) * (H - 24);
  return (
    <div className="rounded-xl border border-border bg-bg-card p-3">
      <div className="text-sm font-medium">จังหวะการทำ (วินาที/ข้อ)</div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 w-full" role="img" aria-label="กราฟเวลาต่อข้อ">
        {[1, 2, 3].map((p) => (
          <line key={p} x1={p * ITEMS_PER_PAGE * bw} x2={p * ITEMS_PER_PAGE * bw} y1={4} y2={H - 14} stroke="#cbd5e1" strokeDasharray="2 3" />
        ))}
        {g.rows.map((r, i) =>
          r.status === 'blank' ? (
            <rect key={i} x={i * bw + 1} y={H - 16} width={bw - 2} height={2} fill="#cbd5e1" />
          ) : (
            <rect
              key={i}
              x={i * bw + 1}
              y={y(secs[i]!)}
              width={bw - 2}
              height={H - 14 - y(secs[i]!)}
              fill={r.status === 'right' ? '#16a34a' : '#dc2626'}
              opacity={0.85}
              onClick={onPick ? () => onPick(i) : undefined}
              className={onPick ? 'cursor-pointer' : undefined}
            />
          ),
        )}
        <line x1={0} x2={W} y1={y(REAL_PACE)} y2={y(REAL_PACE)} stroke="#1667d9" strokeWidth={1.2} />
        <text x={W - 2} y={y(REAL_PACE) - 3} fontSize={10} textAnchor="end" fill="#1667d9">
          จังหวะจริง 9 วิ/ข้อ
        </text>
        {[0, 1, 2, 3].map((p) => (
          <text key={p} x={(p + 0.5) * ITEMS_PER_PAGE * bw} y={H - 2} fontSize={10} textAnchor="middle" fill="#64748b">
            หน้า {p + 1}
          </text>
        ))}
      </svg>
    </div>
  );
}

/**
 * Item-by-item review: per item, the page with the target circled, the
 * picked trap in red with its kind, the other traps dashed, and the time.
 */
export function Review({ session, outcome }: { session: Session; outcome: Outcome }) {
  const g = useMemo(() => gradeSession(session, outcome), [session, outcome]);
  const firstWrong = g.rows.findIndex((r) => r.status === 'wrong');
  const [sel, setSel] = useState(firstWrong >= 0 ? firstWrong : 0);
  const row = g.rows[sel]!;
  const { item } = row;
  const page = session.pages[item.page]!;
  const pickC = row.pick !== null ? item.choices[row.pick]! : null;

  return (
    <section className="mt-6 space-y-4" aria-label="เฉลยรายข้อ" data-testid="review">
      <div className="grid gap-3 md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-3">
          <div className="rounded-xl border border-border bg-bg-card p-3 text-sm">
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              <span>
                ถูก <b className="text-correct">{g.right}</b>
              </span>
              <span>
                ผิด <b className="text-wrong">{g.wrong}</b>
              </span>
              <span>ไม่ทัน {g.blank}</span>
              <span>
                ถูก <b>{g.perMin}</b> ข้อ/นาที
              </span>
            </div>
          </div>
          <TrapTable g={g} />
        </div>
        <PaceCurve g={g} onPick={setSel} />
      </div>

      <div>
        <div className="mb-2 text-sm font-medium">เฉลยรายข้อ — กดเลือกข้อ</div>
        <div className="flex flex-wrap gap-1">
          {g.rows.map((r, i) => (
            <button
              key={i}
              onClick={() => setSel(i)}
              aria-label={`ข้อ ${i + 1}`}
              aria-pressed={i === sel}
              className={clsx(
                'h-8 w-9 rounded-md border text-xs tabular-nums',
                r.status === 'right' && 'border-correct/50 bg-correct/10 text-correct',
                r.status === 'wrong' && 'border-wrong/50 bg-wrong/10 text-wrong',
                r.status === 'blank' && 'border-border text-text-dim',
                i === sel && 'ring-2 ring-accent',
              )}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_18rem] md:items-start" data-testid="review-item">
        <div className="overflow-hidden rounded-xl border border-border bg-white">
          <PageView key={`${item.page}-${sel}`} page={page} rings={ringsFor(row)} className="h-auto w-full" />
        </div>
        <div className="space-y-3 rounded-xl border border-border bg-bg-card p-3 text-sm">
          <div className="flex items-center gap-3">
            <TargetIcon kind={item.kind} number={item.number} size={56} />
            <div>
              <div className="text-xs text-text-dim">
                ข้อ {sel + 1} · หน้า {item.page + 1} · ใช้เวลา {row.status === 'blank' ? '—' : `${(row.ms / 1000).toFixed(1)} วิ`}
              </div>
              <div className={clsx('font-medium', row.status === 'right' ? 'text-correct' : row.status === 'wrong' ? 'text-wrong' : 'text-text-dim')}>
                {row.status === 'right' ? 'ถูก' : row.status === 'wrong' ? `ตอบ ${pickC!.letter} — ผิด` : 'ไม่ได้ตอบ'} · เฉลย {item.choices[item.answer]!.letter}
              </div>
              {row.status === 'wrong' && pickC && pickC.role !== 'target' && (
                <div className="text-xs text-wrong">{ROLE_TH[pickC.role]}</div>
              )}
            </div>
          </div>
          <div className="flex gap-1">
            {item.choices.map((c, k) => (
              <span
                key={k}
                className={clsx(
                  'flex h-8 flex-1 items-center justify-center rounded-md border text-sm font-semibold',
                  k === item.answer ? 'border-correct text-correct' : k === row.pick ? 'border-wrong text-wrong' : 'border-border text-text-dim',
                )}
                title={c.role === 'target' ? 'คำตอบ' : ROLE_TH[c.role]}
              >
                {c.letter}
              </span>
            ))}
          </div>
          <p className="text-xs leading-relaxed text-text-dim">{explain(session, item, row.pick)}</p>
          <ul className="space-y-0.5 text-[11px] text-text-dim">
            <li>
              <span className="mr-1 inline-block h-2 w-3 rounded-sm bg-correct align-middle" /> เป้าหมาย
            </li>
            <li>
              <span className="mr-1 inline-block h-2 w-3 rounded-sm bg-wrong align-middle" /> ตัวที่เลือก (ถ้าผิด)
            </li>
            <li>
              <span className="mr-1 inline-block h-2 w-3 rounded-sm border border-dashed border-amber-600 align-middle" /> กับดักอื่นในหน้า
            </li>
          </ul>
          <div className="flex gap-2">
            <button
              onClick={() => setSel((s) => Math.max(0, s - 1))}
              disabled={sel === 0}
              className="flex-1 rounded-lg border border-border px-2 py-1.5 text-xs disabled:opacity-40"
            >
              ← ข้อก่อน
            </button>
            <button
              onClick={() => setSel((s) => Math.min(g.rows.length - 1, s + 1))}
              disabled={sel === g.rows.length - 1}
              className="flex-1 rounded-lg border border-border px-2 py-1.5 text-xs disabled:opacity-40"
            >
              ข้อถัดไป →
            </button>
          </div>
          <div className="text-[11px] text-text-dim">เวลารวม {fmtClock(outcome.elapsedSec)}</div>
        </div>
      </div>
    </section>
  );
}
