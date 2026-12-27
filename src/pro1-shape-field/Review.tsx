import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { pro1Part } from '@/pro1';
import { fmtClock } from '@/shared/exam';
import { ITEMS_PER_PICTURE, PICTURES } from './difficulty';
import { LOOKALIKE_PAIRS } from './generate/numbers';
import { CLASS_SHORT, ROLE_TH, WRONG_ROLES, gradeSession, type Grade, type Outcome, type Row } from './grade';
import { PictureView, TargetPrompt, type Ring } from './PictureView';
import { KIND_CUE, KIND_TH, type Item, type Picture, type Session } from './types';

const SPEC = pro1Part('shape-scanning');
const REAL_PACE = SPEC.seconds / SPEC.items; // 7.2 s

export const GREEN = '#16a34a';
export const RED = '#dc2626';
export const AMBER = '#d97706';

const labelOf = (pic: Picture, i: number) => {
  const s = pic.shapes[i]!;
  return `${KIND_TH[s.kind]} ${s.number}${s.letter}`;
};

/** Which look-alike digits differ between two numbers, e.g. "3/8". */
function lookPair(a: number, b: number): string {
  const x = String(a);
  const y = String(b);
  for (let i = 0; i < 2; i++)
    if (x[i] !== y[i] && LOOKALIKE_PAIRS.some(([p, q]) => (p === x[i] && q === y[i]) || (q === x[i] && p === y[i]))) return `${x[i]}/${y[i]}`;
  return '';
}

/** How to scan for this item: only the target kind, with this picture's real counts. */
export function scanTip(session: Session, item: Item): string {
  const pic = session.pictures[item.picture]!;
  const nKind = pic.shapes.filter((s) => s.kind === item.kind).length;
  const nNum = pic.shapes.filter((s) => s.number === item.number).length;
  return (
    `ภาพนี้มี${KIND_TH[item.kind]} ${nKind} รูปจาก ${pic.shapes.length} รูป — กวาดตาหาเฉพาะ${KIND_TH[item.kind]} (${KIND_CUE[item.kind]}) แล้วอ่านป้ายแค่ในรูปพวกนั้น` +
    ` อ่านราว ${nKind} ป้ายแทน ${pic.shapes.length}` +
    (nNum > 1 ? ` · เลข ${item.number} อยู่ใน ${nNum} รูป ถ้าหาจากเลขก่อนจะเจอกับดักผิดรูป` : '')
  );
}

/** One-line teaching reason for an answer (pick = choice index, null = blank). */
export function explain(session: Session, item: Item, pick: number | null): string {
  const pic = session.pictures[item.picture]!;
  const target = pic.shapes[item.shapeIndex]!;
  const want = `${KIND_TH[item.kind]} ${item.number}`;
  const traps = item.decoys.length ? ` · กับดักในภาพ: ${item.decoys.map((d) => `${labelOf(pic, d.shapeIndex)} (${CLASS_SHORT[d.cls]})`).join(', ')}` : '';
  if (pick === null) return `ไม่ได้ตอบ — ${want} คือป้าย ${target.number}${target.letter} ตอบ ${target.letter}${traps}`;
  if (pick === item.answer) return `${want} คือป้าย ${target.number}${target.letter} ตอบ ${target.letter}${traps}`;
  const c = item.choices[pick]!;
  const p = c.shapeIndex !== null ? pic.shapes[c.shapeIndex]! : null;
  switch (c.role) {
    case 'otherKind':
      return `${c.letter} มาจาก${KIND_TH[p!.kind]} ${p!.number}${p!.letter} — เลขตรงแต่รูปผิด โจทย์ถาม${KIND_TH[item.kind]} (${KIND_CUE[item.kind]}) เช็กรูปก่อนอ่านเลขทุกครั้ง${traps}`;
    case 'reversal':
      return `${c.letter} มาจาก${KIND_TH[p!.kind]} ${p!.number} ซึ่งคือ ${item.number} สลับหลัก — อ่านหลักสิบก่อนแล้วค่อยหลักหน่วย${traps}`;
    case 'lookalike':
      return `${c.letter} มาจาก${KIND_TH[p!.kind]} ${p!.number} ต่างจาก ${item.number} หลักเดียวที่หน้าตาคล้ายกัน (${lookPair(item.number, p!.number)}) — ดูให้ครบทั้งสองหลัก${traps}`;
    default:
      return `${c.letter} ไม่ได้อยู่ในรูปที่มีเลข ${item.number} เลย — น่าจะเดาหรือกดพลาด คำตอบคือ ${target.letter}${traps}`;
  }
}

/** Rings for a reviewed item: the target, the picked trap (red), the other traps (dashed). */
export function ringsFor(item: Item, pick: number | null, status: Row['status']): Ring[] {
  // No text on the picture (it would cover other labels): the colours are explained beside it.
  const rings: Ring[] = [{ shapeIndex: item.shapeIndex, color: GREEN }];
  const c = pick !== null ? item.choices[pick]! : null;
  if (status === 'wrong' && c && c.shapeIndex !== null && c.role !== 'target')
    rings.push({ shapeIndex: c.shapeIndex, color: RED });
  for (const d of item.decoys) if (!c || d.shapeIndex !== c.shapeIndex) rings.push({ shapeIndex: d.shapeIndex, color: AMBER, dashed: true });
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

/** Seconds per item, coloured by outcome, with the real pace (7.2 s) as a line. */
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
        {Array.from({ length: PICTURES - 1 }, (_, p) => (
          <line key={p} x1={(p + 1) * ITEMS_PER_PICTURE * bw} x2={(p + 1) * ITEMS_PER_PICTURE * bw} y1={4} y2={H - 14} stroke="#cbd5e1" strokeDasharray="2 3" />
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
              fill={r.status === 'right' ? GREEN : RED}
              opacity={0.85}
              onClick={onPick ? () => onPick(i) : undefined}
              className={onPick ? 'cursor-pointer' : undefined}
            />
          ),
        )}
        <line x1={0} x2={W} y1={y(REAL_PACE)} y2={y(REAL_PACE)} stroke="#1667d9" strokeWidth={1.2} />
        <text x={W - 2} y={y(REAL_PACE) - 3} fontSize={10} textAnchor="end" fill="#1667d9">
          จังหวะจริง {REAL_PACE.toFixed(1)} วิ/ข้อ
        </text>
        {Array.from({ length: PICTURES }, (_, p) => (
          <text key={p} x={(p + 0.5) * ITEMS_PER_PICTURE * bw} y={H - 2} fontSize={10} textAnchor="middle" fill="#64748b">
            ภาพ {p + 1}
          </text>
        ))}
      </svg>
    </div>
  );
}

/**
 * Item-by-item review: per item, the picture with the target ringed, the
 * picked trap in red with its kind, the other traps dashed, the time spent,
 * and how to scan only the target kind (with a view that fades the others).
 */
export function Review({ session, outcome }: { session: Session; outcome: Outcome }) {
  const g = useMemo(() => gradeSession(session, outcome), [session, outcome]);
  const firstWrong = g.rows.findIndex((r) => r.status === 'wrong');
  const [sel, setSel] = useState(firstWrong >= 0 ? firstWrong : 0);
  const [focus, setFocus] = useState(false);
  const row = g.rows[sel]!;
  const { item } = row;
  const pic = session.pictures[item.picture]!;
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
                i % ITEMS_PER_PICTURE === 0 && i > 0 && 'ml-2',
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

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start" data-testid="review-item">
        <div className="overflow-x-auto rounded-xl border border-border bg-white">
          <PictureView picture={pic} rings={ringsFor(item, row.pick, row.status)} focus={focus ? item.kind : null} className="h-auto w-full min-w-[640px]" />
        </div>
        <div className="space-y-3 rounded-xl border border-border bg-bg-card p-3 text-sm">
          <div className="flex items-center gap-3">
            <TargetPrompt kind={item.kind} number={item.number} size={44} />
            <div>
              <div className="text-xs text-text-dim">
                ข้อ {sel + 1} · ภาพ {item.picture + 1} · ใช้เวลา {row.status === 'blank' ? '—' : `${(row.ms / 1000).toFixed(1)} วิ`}
              </div>
              <div className={clsx('font-medium', row.status === 'right' ? 'text-correct' : row.status === 'wrong' ? 'text-wrong' : 'text-text-dim')}>
                {row.status === 'right' ? 'ถูก' : row.status === 'wrong' ? `ตอบ ${pickC!.letter} — ผิด` : 'ไม่ได้ตอบ'} · เฉลย {item.choices[item.answer]!.letter}
              </div>
              {row.status === 'wrong' && pickC && pickC.role !== 'target' && <div className="text-xs text-wrong">{ROLE_TH[pickC.role]}</div>}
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
          <p className="text-xs leading-relaxed text-text-dim" data-testid="explain">
            {explain(session, item, row.pick)}
          </p>
          <div className="rounded-lg border border-accent/30 bg-accent/5 p-2 text-xs leading-relaxed" data-testid="tip">
            <b>วิธีสแกน:</b> {scanTip(session, item)}
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-xs">
            <input type="checkbox" checked={focus} onChange={(e) => setFocus(e.target.checked)} />
            ดูเฉพาะ{KIND_TH[item.kind]} (จางรูปอื่น)
          </label>
          <ul className="space-y-0.5 text-[11px] text-text-dim">
            <li>
              <span className="mr-1 inline-block h-2 w-3 rounded-sm bg-correct align-middle" /> เป้าหมาย
            </li>
            <li>
              <span className="mr-1 inline-block h-2 w-3 rounded-sm bg-wrong align-middle" /> ที่เลือก (ถ้าเป็นกับดัก)
            </li>
            <li>
              <span className="mr-1 inline-block h-2 w-3 rounded-sm border border-dashed border-amber-600 align-middle" /> กับดักอื่นของข้อนี้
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
