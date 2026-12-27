import type { ReactNode } from 'react';
import { ResultHeader } from '@/shared/ResultMascot';
import { fmtClock, formulaScore } from '@/shared/exam';
import { PRO1_SOURCE, type Pro1PartSpec } from './spec';
import type { PartResult } from './types';

/** Seconds per attempted item, or null when nothing was attempted. */
export function paceSec(r: PartResult): number | null {
  return r.attempted > 0 ? r.elapsedSec / r.attempted : null;
}

/**
 * Result card for one Pro 1 part. The real Pro 1 scoring is not published, so
 * the raw score leads; a guessing-corrected score is shown only as a note.
 */
export function PartSummary({
  result,
  spec,
  actions,
  children,
  source = PRO1_SOURCE,
  paceLabel = 'ข้อสอบจริงเฉลี่ย',
}: {
  result: PartResult;
  spec: Pick<Pro1PartSpec, 'title' | 'items' | 'seconds' | 'estimate'>;
  /** Buttons row (review, again, home). */
  actions?: ReactNode;
  /** Part-specific extras under the table. */
  children?: ReactNode;
  /** Where the counts and times come from (default: the Pro 1 review). */
  source?: string;
  /** Words before the reference pace (default: the real exam's average). */
  paceLabel?: string;
}) {
  const realPace = spec.seconds / spec.items;
  const pace = paceSec(result);
  const acc = result.attempted > 0 ? Math.round((result.right / result.attempted) * 100) : 0;
  const fs = result.k && result.k > 1 ? formulaScore({ right: result.right, wrong: result.wrong, blank: result.blank, k: result.k }) : null;
  const rows: [string, ReactNode][] = [
    ['ถูก', <b key="r" className="text-correct">{result.right}</b>],
    ['ผิด', <span key="w" className="text-wrong">{result.wrong}</span>],
    ['ไม่ได้ตอบ / ไม่ทัน', result.blank],
    ['ทำไป', `${result.attempted} / ${result.total} ข้อ`],
    ['ความแม่นในข้อที่ทำ', `${acc}%`],
    ['เวลาที่ใช้', fmtClock(result.elapsedSec)],
    [
      'ความเร็ว',
      pace === null
        ? '—'
        : `${pace.toFixed(1)} วินาที/ข้อ (${paceLabel} ${realPace.toFixed(realPace < 10 ? 1 : 0)} วินาที/ข้อ)`,
    ],
  ];
  return (
    <section className="rounded-2xl border border-border bg-bg-card p-5 md:p-6">
      <ResultHeader correct={result.right} total={result.total} title={`${spec.title} — ผลลัพธ์`} />
      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-text-dim">{k}</dt>
            <dd className="tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      {fs !== null && (
        <p className="mt-3 text-xs text-text-dim">
          ถ้าหักคะแนนเดา (ผิดหัก 1/{result.k! - 1}) จะได้ {fs.toFixed(2)} — ไม่ทราบว่าข้อสอบจริงหักหรือไม่
        </p>
      )}
      {children}
      <p className="mt-4 text-xs text-text-dim">
        จำนวนข้อและเวลา{spec.estimate ? ' (บางส่วนเป็นค่าประมาณ)' : ''}: {source}
      </p>
      {actions && <div className="mt-5 flex flex-wrap gap-2">{actions}</div>}
    </section>
  );
}
