import clsx from 'clsx';
import { formatDuration } from '../rotation-puzzle/hooks/useTimer';
import { ResultHeader } from '@/shared/ResultMascot';
import type { SessionReport, TapBucket } from './stats';

type Props = {
  session: { green: number; red: number; pages: number };
  report: SessionReport;
  questionsOn: boolean;
  elapsed: number;
  onStart: () => void;
  onHome: () => void;
};

const fmtPct = (p: number | null) => (p === null ? '—' : `${p}%`);
const fmtMs = (ms: number | null) => (ms === null ? '—' : `${ms} ms`);

export function SummaryPanel({ session, report, questionsOn, elapsed, onStart, onHome }: Props) {
  const total = session.green + session.red;
  const acc = total > 0 ? Math.round((session.green / total) * 100) : 0;
  const { free, loaded, questions } = report;
  const showDual = questionsOn && loaded.total > 0;
  const accCost = showDual && free.accuracy !== null && loaded.accuracy !== null ? free.accuracy - loaded.accuracy : null;
  const rtCost = showDual && free.meanRt !== null && loaded.meanRt !== null ? loaded.meanRt - free.meanRt : null;

  return (
    <div className="flex-1 min-h-0 overflow-auto">
      <div className="max-w-md mx-auto px-4 py-10 space-y-5">
        <ResultHeader correct={session.green} total={total} title="สรุปผล" as="h1" center />

        <div className="rounded-2xl border border-border bg-bg-card p-5 grid grid-cols-3 gap-3">
          <Stat label="ถูก (เขียว)" value={session.green} tone="text-correct" />
          <Stat label="ผิด (แดง)" value={session.red} tone="text-wrong" />
          <Stat label="ความแม่นยำ" value={`${acc}%`} tone="text-accent" />
          <Stat label="เวลาตอบสนองเฉลี่ย" value={fmtMs(report.all.meanRt)} tone="text-text" small />
          <Stat label="เวลา" value={formatDuration(elapsed)} tone="text-text" small />
          <Stat label="หน้า" value={session.pages} tone="text-text" small />
        </div>

        <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-2">
          <div className="font-mono text-[11px] first-letter:uppercase text-text-dim/70">ประเภทความผิดพลาด</div>
          <ErrorRow label="ไม่ทัน / ไม่กด (lapse)" n={report.lapses} hint="ช่วงสมาธิหลุด" />
          <ErrorRow label="กดผิดจุด" n={report.wrong} hint="จำลำดับ/ฝั่งพลาด" />
          <ErrorRow label="กดก่อนเสียงเคาะ" n={report.early} hint="ใจร้อน คาดเดาจังหวะ" />
        </div>

        {questionsOn && (
          <div className="rounded-2xl border border-accent-warm/30 bg-bg-card p-5 space-y-3">
            <div className="font-mono text-[11px] first-letter:uppercase text-text-dim/70">
              ทำสองอย่างพร้อมกัน (dual-task)
            </div>
            <table className="w-full font-mono text-xs">
              <thead>
                <tr className="text-text-dim/70">
                  <th className="text-left font-normal pb-1" />
                  <th className="text-right font-normal pb-1">แตะ</th>
                  <th className="text-right font-normal pb-1">แม่นยำ</th>
                  <th className="text-right font-normal pb-1">RT เฉลี่ย</th>
                </tr>
              </thead>
              <tbody>
                <BucketRow label="ไม่มีคำถาม" b={free} />
                <BucketRow label="ระหว่างถาม/ตอบ" b={loaded} />
              </tbody>
            </table>
            {showDual && (accCost !== null || rtCost !== null) && (
              <div className="rounded-lg bg-accent-warm/10 px-3 py-2 font-mono text-[11px] text-accent-warm leading-relaxed">
                ต้นทุนการทำสองอย่าง:{' '}
                {accCost !== null && (accCost > 0 ? `แม่นยำลดลง ${accCost} จุด` : 'แม่นยำไม่ลดลง')}
                {accCost !== null && rtCost !== null && ' · '}
                {rtCost !== null && (rtCost > 0 ? `ช้าลง ${rtCost} ms` : 'ไม่ช้าลง')}
              </div>
            )}
            <div className="flex items-center justify-between font-mono text-xs border-t border-border pt-3">
              <span className="text-text-dim">คำถามกรรมการ (ให้คะแนนเอง)</span>
              <span className="text-text tabular-nums">
                {questions.graded > 0 ? (
                  <>
                    <span className="text-correct">{questions.correct}</span>/{questions.graded} ·{' '}
                    <span className="text-accent">{fmtPct(questions.accuracy)}</span>
                  </>
                ) : (
                  '—'
                )}
              </span>
            </div>
            {questions.asked > questions.graded && (
              <div className="font-mono text-[11px] text-text-dim/60">
                ไม่ได้ให้คะแนน {questions.asked - questions.graded} จาก {questions.asked} ข้อ — กด ✓/✗ (หรือ Y/N) ตอนเฉลย
              </div>
            )}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={onHome}
            className="flex-1 py-2.5 rounded-xl border border-border text-text-dim hover:text-text hover:bg-bg-card-hover font-mono text-xs first-letter:uppercase transition"
          >
            หน้าแรก
          </button>
          <button
            onClick={onStart}
            className="flex-1 py-2.5 rounded-xl bg-accent text-bg font-mono text-xs first-letter:uppercase transition"
          >
            เริ่มใหม่
          </button>
        </div>
      </div>
    </div>
  );
}

function BucketRow({ label, b }: { label: string; b: TapBucket }) {
  return (
    <tr>
      <td className="py-1 text-text">{label}</td>
      <td className="py-1 text-right tabular-nums text-text-dim">{b.total}</td>
      <td className="py-1 text-right tabular-nums text-accent">{fmtPct(b.accuracy)}</td>
      <td className="py-1 text-right tabular-nums text-text">{fmtMs(b.meanRt)}</td>
    </tr>
  );
}

function ErrorRow({ label, n, hint }: { label: string; n: number; hint: string }) {
  return (
    <div className="flex items-center gap-3 font-mono text-xs">
      <span className="flex-1 text-text">
        {label} <span className="text-text-dim/60">· {hint}</span>
      </span>
      <span className={clsx('tabular-nums', n > 0 ? 'text-wrong' : 'text-text-dim')}>{n}</span>
    </div>
  );
}

function Stat({ label, value, tone, small }: { label: string; value: string | number; tone: string; small?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1 py-1.5 text-center">
      <span className={clsx('font-display font-semibold tabular-nums', small ? 'text-lg' : 'text-2xl', tone)}>{value}</span>
      <span className="font-mono text-[11px] first-letter:uppercase text-text-dim">{label}</span>
    </div>
  );
}
