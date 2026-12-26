import { fmtClock, summarizeExam, wrongPenalty, type ExamTally } from './scoring';

/** Exam-mode result block: raw vs penalty-adjusted score, blanks, time. */
export function ExamResult({ tally, elapsedSec }: { tally: ExamTally; elapsedSec?: number }) {
  const s = summarizeExam(tally);
  const pen = wrongPenalty(tally.k);
  const cell = (value: string, label: string, tone = 'text-text') => (
    <div className="text-center">
      <div className={`text-2xl font-bold tabular-nums ${tone}`}>{value}</div>
      <div className="text-xs text-text-dim mt-0.5">{label}</div>
    </div>
  );
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-4">
      <div className="text-sm font-semibold text-text">ผลจำลองสอบ</div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {cell(String(s.right), 'ถูก', 'text-correct')}
        {cell(String(s.wrong), 'ผิด', 'text-wrong')}
        {cell(String(s.blank), 'เว้นว่าง', 'text-text-dim')}
        {cell(pen > 0 ? s.formula.toFixed(2) : String(s.raw), pen > 0 ? 'คะแนนหลังหัก' : 'คะแนน', 'text-accent')}
      </div>
      {pen > 0 && (
        <p className="text-xs text-text-dim leading-relaxed">
          คะแนนดิบ {s.raw}/{s.total} · ผิดข้อละ −{pen.toFixed(2)} รวม {s.penalty.toFixed(2)}
          {s.wrong > 0
            ? ` — ถ้าเว้นข้อที่ไม่แน่ใจไว้ จะได้ ${s.raw} แทน ${s.formula.toFixed(2)}`
            : ' — ไม่มีข้อผิด ไม่เสียคะแนนจากการเดา'}
        </p>
      )}
      {elapsedSec !== undefined && <p className="text-xs text-text-dim">เวลาที่ใช้ {fmtClock(elapsedSec)}</p>}
    </div>
  );
}
