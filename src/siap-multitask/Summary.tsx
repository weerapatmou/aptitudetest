import clsx from 'clsx';
import { ResultHeader } from '@/shared/ResultMascot';
import type { VerbalLang } from '@/shared/verbal';
import type { SessionResult } from './scoring';
import { TASK_IDS, type Logs, type Schedule, type TaskId } from './types';

export const TASK_NAMES: Record<TaskId, { n: number; th: string; en: string }> = {
  plot: { n: 1, th: 'พล็อตพิกัด', en: 'Plot' },
  arrow: { n: 2, th: 'ตัวเลขบนลูกศร', en: 'Arrow' },
  math: { n: 3, th: 'คิดเลข', en: 'Arithmetic' },
  gauge: { n: 4, th: 'เกจ', en: 'Indicator' },
  verbal: { n: 5, th: 'คำถามเสียง', en: 'Questions' },
};

const TIPS: Record<TaskId, string> = {
  plot: 'ไฟเขียวอยู่ไม่นาน ให้เหลือบดูหลอดไฟทุกรอบที่กวาดตา และคลิกช่องเดียวให้แน่ใจ (คลิกแรกเท่านั้นที่นับ)',
  arrow: 'เลขบนลูกศรเปลี่ยนโดยไม่มีสัญญาณ ต้องกลับมาเช็กเป็นระยะ ๆ ไม่ใช่รอให้มันเรียก',
  math: 'งานคิดเลขไม่มีใครเตือน ทำแทรก 1 ข้อทุกครั้งที่งานอื่นว่าง อย่าปล่อยให้ค้างทั้งรอบ',
  gauge: 'เข็มหลุดแถบช้า ๆ สังเกตยาก ให้มองเกจทุกรอบ ▲ = หลุดขึ้น ▼ = หลุดลง และอย่าลืมกดโซนเมื่อมีคำสั่งรายงาน',
  verbal: 'คำถามเสียงดึงความสนใจเองอยู่แล้ว ตอบให้สั้นแล้วกลับไปกวาดตาต่อ ถ้ายังไม่แน่ใจ พิมพ์ทีหลังได้ภายในเวลา',
};

const pct = (x: number) => `${Math.round(x * 100)}%`;
const sec = (ms: number | null) => (ms === null ? '—' : `${(ms / 1000).toFixed(1)} s`);
const tone = (x: number) => (x >= 0.8 ? 'bg-correct' : x >= 0.5 ? 'bg-accent' : 'bg-accent-warm');

function balanceLine(r: SessionResult): string {
  const weak = TASK_NAMES[r.weakest].th;
  if (r.overall === 0) return 'ยังไม่มีงานไหนได้คะแนน ลองรอบสั้น 1–2 นาทีก่อน แล้วค่อยเพิ่มความยาว';
  if (r.balance === null) return 'รอบนี้สั้นเกินไปที่จะวัดความสมดุล ลองรอบ 1 นาทีขึ้นไป';
  if (r.balance >= 0.8) return `กระจายความสนใจได้สม่ำเสมอ งานที่ยังอ่อนสุดคือ "${weak}"`;
  if (r.balance >= 0.6) return `ค่อนข้างสมดุล แต่ "${weak}" ต่ำกว่างานอื่นชัดเจน`;
  return `ทุ่มให้บางงานมากเกินไป และทิ้ง "${weak}" — SIAP ให้ความสำคัญทุกงานเท่ากัน คะแนนรวมจึงเสียมากกว่าที่คิด`;
}

export function Summary({
  result,
  sched,
  logs,
  lang,
  onHome,
  onSetup,
  onAgain,
  onReplay,
}: {
  result: SessionResult;
  sched: Schedule;
  logs: Logs;
  lang: VerbalLang;
  onHome: () => void;
  onSetup: () => void;
  onAgain: () => void;
  onReplay: () => void;
}) {
  const answers = new Map<number, Logs['verbalAnswers'][number]>();
  for (const a of logs.verbalAnswers) if (!answers.has(a.id)) answers.set(a.id, a);
  const asked = sched.verbal.filter((v) => v.t < result.endMs);
  return (
    <div className="flex-1 min-h-0 overflow-auto">
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-5">
        <ResultHeader correct={result.correct} total={result.total} title="สรุปผล · Multitask" as="h1" center />

        <div className="rounded-2xl border border-border bg-bg-card p-5 grid grid-cols-3 gap-3 text-center">
          <Stat label="คะแนนเฉลี่ย 5 งาน" value={pct(result.overall)} tone="text-accent" />
          <Stat label="ความสมดุล (Balance)" value={result.balance === null ? '—' : pct(result.balance)} tone="text-text" />
          <Stat label="เวลาตอบสนองกลาง" value={sec(result.medianRt)} tone="text-text" />
        </div>

        <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-3">
          <div className="text-xs text-text-dim">คะแนนแต่ละงาน (ผิด/ตอบเกินหักครึ่งข้อ · เกณฑ์ฝึก)</div>
          {TASK_IDS.map((id) => {
            const t = result.tasks[id];
            const name = TASK_NAMES[id];
            return (
              <div key={id} className="grid grid-cols-[1fr_auto] sm:grid-cols-[1.5fr_1.6fr_auto] items-center gap-x-3 gap-y-1 text-sm">
                <span className="text-text">
                  <span className="font-mono text-accent mr-1.5">{name.n}</span>
                  {name.th} <span className="text-[11px] text-text-dim/70">{name.en}</span>
                </span>
                <span className="font-mono text-[11px] text-text-dim tabular-nums text-right sm:order-last sm:w-40">
                  {id === 'math'
                    ? `ถูก ${t.successes} / เป้า ${Math.round(t.opportunities)}`
                    : `ได้ ${t.successes}/${Math.round(t.opportunities)}`}
                  {t.commissions > 0 && (
                    <span className="text-wrong">
                      {' '}
                      · {id === 'math' ? 'ผิด' : 'เกิน'} {t.commissions}
                    </span>
                  )}
                  {t.medianRt !== null && id !== 'math' && <span> · {sec(t.medianRt)}</span>}
                </span>
                <span className="col-span-2 sm:col-span-1 flex items-center gap-2">
                  <span className="flex-1 h-2 rounded-full bg-border overflow-hidden">
                    <span className={clsx('block h-full rounded-full', tone(t.score))} style={{ width: pct(t.score) }} />
                  </span>
                  <span className="w-10 text-right font-mono tabular-nums text-text">
                    {t.opportunities > 0 ? pct(t.score) : '—'}
                  </span>
                </span>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-2 text-sm leading-relaxed">
          <div className="text-xs text-text-dim">คำแนะนำ</div>
          <p className="text-text">{balanceLine(result)}</p>
          <p className="text-text-dim">
            <strong className="text-text">{TASK_NAMES[result.weakest].th}:</strong> {TIPS[result.weakest]}
          </p>
          {result.medianRt !== null && result.medianRt > 3000 && (
            <p className="text-text-dim">
              เวลาตอบสนองกลาง {sec(result.medianRt)} ค่อนข้างช้า แปลว่ากลับมาดูแต่ละงานห่างเกินไป ลองกวาดตาให้เป็นรอบสั้นลง
            </p>
          )}
          <p className="text-[11px] text-text-dim/70">
            ความสมดุล = 1 − (ส่วนเบี่ยงเบน ÷ ค่าเฉลี่ย) ของคะแนน 5 งาน: 100% คือทุกงานได้เท่ากัน
            ถ้าทิ้ง 1 งานแต่อีก 4 งานเต็ม จะเหลือ 50%
          </p>
        </div>

        {asked.length > 0 && (
          <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-1.5">
            <div className="text-xs text-text-dim mb-1">คำถามเสียงในรอบนี้</div>
            {asked.map((v) => {
              const a = answers.get(v.id);
              return (
                <div key={v.id} className="flex items-start gap-2 text-sm">
                  <span className={clsx('w-4 shrink-0', a?.correct ? 'text-correct' : 'text-wrong')}>
                    {a ? (a.correct ? '✓' : '✗') : '·'}
                  </span>
                  <span className="flex-1 text-text">{v.item.prompt[lang]}</span>
                  <span className="font-mono text-text-dim">{v.item.answer[lang]}</span>
                  {!a && <span className="text-[11px] text-text-dim/60">ไม่ได้ตอบ</span>}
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

function Stat({ label, value, tone: t }: { label: string; value: string; tone: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className={clsx('font-display text-2xl font-semibold tabular-nums', t)}>{value}</span>
      <span className="text-[11px] text-text-dim">{label}</span>
    </div>
  );
}
