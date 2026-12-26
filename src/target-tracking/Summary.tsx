import clsx from 'clsx';
import { ResultHeader } from '@/shared/ResultMascot';
import type { VerbalLang } from '@/shared/verbal';
import type { DualTaskCost, QuestionResult } from './metrics';
import { questionAccuracy } from './metrics';
import type { QuestionEvent } from './schedule';

export type RunSummary = {
  points: number;
  hits: number;
  collisions: number;
  redTouches: number;
  seconds: number;
  cost: DualTaskCost;
  questions: QuestionEvent[];
  results: QuestionResult[];
  lang: VerbalLang;
};

const pct = (x: number | null) => (x === null ? '—' : `${Math.round(x * 100)}%`);
const num = (x: number | null, d = 1) => (x === null ? '—' : x.toFixed(d));

function costLine(c: DualTaskCost): string {
  if (c.onTargetDrop === null) return 'ช่วงที่มีหรือไม่มีคำถามสั้นเกินไปที่จะเทียบ ลองรอบที่ยาวขึ้น';
  const d = c.onTargetDrop;
  if (d <= 5) return 'การบังคับแทบไม่ตกเลยตอนตอบคำถาม — แบ่งความสนใจได้ดี';
  if (d <= 15) return `ตอนมีคำถาม เวลาที่อยู่ใกล้เป้าลดลง ${Math.round(d)} จุด — ปกติสำหรับงานคู่ ลองฝึกให้มือยังตามเป้าขณะคิด`;
  return `ตอนมีคำถาม เวลาที่อยู่ใกล้เป้าลดลง ${Math.round(d)} จุด — มือหยุดเมื่อคิด ลองตอบสั้น ๆ ทีละส่วน และให้สายตาอยู่ที่เป้าตลอด`;
}

export function Summary({
  r,
  onHome,
  onSetup,
  onAgain,
  onReplay,
}: {
  r: RunSummary;
  onHome: () => void;
  onSetup: () => void;
  onAgain: () => void;
  onReplay: () => void;
}) {
  const qa = questionAccuracy(r.results);
  const byId = new Map(r.results.map((x) => [x.id, x.verdict]));
  const rows: { label: string; free: string; loaded: string }[] = [
    { label: 'เวลาอยู่ใกล้เป้า', free: pct(r.cost.free.onTarget), loaded: pct(r.cost.loaded.onTarget) },
    { label: 'ระยะห่างเฉลี่ย (หน่วยสนาม)', free: num(r.cost.free.meanGap, 0), loaded: num(r.cost.loaded.meanGap, 0) },
    { label: 'แตะเป้า / นาที', free: num(r.cost.free.hitsPerMin), loaded: num(r.cost.loaded.hitsPerMin) },
    { label: 'ชน / นาที', free: num(r.cost.free.collisionsPerMin), loaded: num(r.cost.loaded.collisionsPerMin) },
    { label: 'เวลาในช่วงนี้ (วินาที)', free: num(r.cost.free.seconds, 0), loaded: num(r.cost.loaded.seconds, 0) },
  ];
  return (
    <div className="flex-1 min-h-0 overflow-auto">
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-5">
        <ResultHeader correct={qa.correct} total={qa.asked} title="สรุปผล · Target Tracking" as="h1" center />

        <div className="rounded-2xl border border-border bg-bg-card p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <Stat label="คะแนน" value={String(r.points)} tone="text-accent" />
          <Stat label="แตะเป้า" value={String(r.hits)} tone="text-correct" />
          <Stat label="ชน" value={String(r.collisions)} tone="text-wrong" />
          <Stat label="ตอบคำถามถูก" value={`${qa.correct}/${qa.asked}`} tone="text-text" />
        </div>

        <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-3">
          <div className="text-xs text-text-dim">คุณภาพการบังคับ: ไม่มีคำถาม vs ระหว่างคิดคำตอบ</div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[11px] text-text-dim">
                <th className="text-left font-normal pb-1" />
                <th className="text-right font-normal pb-1">ไม่มีคำถาม</th>
                <th className="text-right font-normal pb-1">มีคำถาม</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-t border-border/60">
                  <td className="py-1.5 text-text">{row.label}</td>
                  <td className="py-1.5 text-right font-mono tabular-nums text-text">{row.free}</td>
                  <td className="py-1.5 text-right font-mono tabular-nums text-text">{row.loaded}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-sm text-text leading-relaxed">{costLine(r.cost)}</p>
          <p className="text-[11px] text-text-dim/70">
            "ใกล้เป้า" = ขอบเครื่องบินห่างขอบเป้าไม่เกิน 60 หน่วย (สนามกว้าง 1000) · "มีคำถาม" = ตั้งแต่เริ่มถามจนเฉลยขึ้น
          </p>
        </div>

        {r.questions.length > 0 && (
          <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-1.5">
            <div className="text-xs text-text-dim mb-1">คำถามในรอบนี้ (ภาระความจำเพิ่มขึ้นตามเวลา)</div>
            {r.questions.map((q) => {
              const v = byId.get(q.id);
              return (
                <div key={q.id} className="flex items-start gap-2 text-sm">
                  <span className={clsx('w-4 shrink-0', v ? 'text-correct' : 'text-wrong')}>
                    {v === undefined ? '·' : v ? '✓' : '✗'}
                  </span>
                  <span className="w-12 shrink-0 font-mono text-[11px] text-text-dim pt-0.5">
                    {'●'.repeat(q.item.load)}
                    <span className="opacity-30">{'●'.repeat(3 - q.item.load)}</span>
                  </span>
                  <span className="flex-1 text-text">{q.item.prompt[r.lang]}</span>
                  <span className="font-mono text-text-dim">{q.item.answer[r.lang]}</span>
                  {v === null && <span className="text-[11px] text-text-dim/60">ไม่ได้ให้คะแนน</span>}
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            onClick={onHome}
            className="flex-1 py-2.5 rounded-xl border border-border text-text-dim hover:text-text hover:bg-bg-card-hover font-mono text-xs"
          >
            หน้าแรก
          </button>
          <button
            onClick={onSetup}
            className="flex-1 py-2.5 rounded-xl border border-border text-text-dim hover:text-text hover:bg-bg-card-hover font-mono text-xs"
          >
            ตั้งค่า
          </button>
          <button
            onClick={onReplay}
            className="flex-1 py-2.5 rounded-xl border border-accent/40 text-accent hover:bg-accent/10 font-mono text-xs"
          >
            เล่นชุดเดิม
          </button>
          <button onClick={onAgain} className="flex-1 py-2.5 rounded-xl bg-accent text-bg font-mono text-xs">
            รอบใหม่
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className={clsx('font-display text-2xl font-semibold tabular-nums', tone)}>{value}</span>
      <span className="text-[11px] text-text-dim">{label}</span>
    </div>
  );
}
