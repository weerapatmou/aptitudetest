import { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { TestHeader } from '@/shared/layout';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { randomSeed } from '@/shared/seed';
import { fmtClock } from '@/shared/exam';
import { ResultHeader } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
import { HelpButton, HelpModal, ScorePill, Stat } from '@/med1/ui';
import {
  ARROW_SHOW,
  COORD_SHOW,
  GRID,
  GRID_LETTERS,
  QUESTION_SHOW,
  SCALE_COLS,
  SCALE_ROWS,
  emptyAnswers,
  makePlan,
  scoreSheet,
  showing,
  type Plan,
  type SheetAnswers,
  type SheetScore,
} from './generate';

type Phase = 'idle' | 'run' | 'complete';
const FIELD_H = 300;
const DIAMOND_H = 24;
const EXCURSION_SEC = 1.5;

/** Diamond top (px) at time t: wanders between the lines, and runs past one during an excursion. */
function diamondY(plan: Plan, t: number): number {
  const top = FIELD_H * 0.3;
  const bottom = FIELD_H * 0.7 - DIAMOND_H;
  const mid = (top + bottom) / 2;
  const amp = (bottom - top) / 2;
  const wander = mid + amp * (0.65 * Math.sin(1.7 * t) + 0.3 * Math.sin(4.3 * t + 1.1));
  const ex = plan.excursions.find((e) => t >= e.t && t < e.t + EXCURSION_SEC);
  if (!ex) return wander;
  const k = 1 - Math.abs((t - ex.t) / (EXCURSION_SEC / 2) - 1); // 0 → 1 → 0
  const goal = ex.value === 'UP' ? 0 : FIELD_H - DIAMOND_H;
  return wander + (goal - wander) * Math.min(1, k * 1.6);
}

/** Arrow height (0–1) at time t: it glides, and freezes while a number is shown. */
function arrowPos(plan: Plan, t: number): { pos: number; value: number | null } {
  let paused = 0;
  for (const n of plan.numbers) {
    if (t >= n.t + ARROW_SHOW) paused += ARROW_SHOW;
    else if (t >= n.t) {
      const te = n.t - paused;
      return { pos: glide(te), value: n.value };
    }
  }
  return { pos: glide(t - paused), value: null };
}
const glide = (t: number) => 0.5 + 0.42 * Math.sin(0.55 * t) * Math.cos(0.17 * t + 0.6);

export function MultitaskPro3Test({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('multitask-pro3');
  const [seed, setSeed] = useLocalStorage<number>('multitaskPro3:seed', randomSeed());
  const plan = useMemo(() => makePlan(seed), [seed]);
  const [phase, setPhase] = useState<Phase>('idle');
  const [t, setT] = useState(0);
  const [answers, setAnswers] = useState<SheetAnswers>(emptyAnswers);
  const [result, setResult] = useState<SheetScore | null>(null);
  const [pointed, setPointed] = useState<{ ok: number; n: number }>({ ok: 0, n: 0 });
  const [flash, setFlash] = useState<'UP' | 'DOWN' | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase !== 'run') return;
    const t0 = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const e = (now - t0) / 1000;
      setT(e);
      if (e >= plan.endsAt) {
        setPhase('complete');
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, plan]);

  const generate = () => {
    if (phase === 'run') return;
    setSeed(randomSeed());
    setAnswers(emptyAnswers());
    setResult(null);
    setPhase('idle');
    setT(0);
    setPointed({ ok: 0, n: 0 });
  };

  const start = () => {
    setAnswers(emptyAnswers());
    setResult(null);
    setPointed({ ok: 0, n: 0 });
    setT(0);
    setPhase('run');
  };

  const point = (dir: 'UP' | 'DOWN') => {
    if (phase !== 'run') return;
    const ex = plan.excursions.find((e) => t >= e.t && t < e.t + EXCURSION_SEC + 1.5);
    setPointed((p) => ({ ok: p.ok + (ex && ex.value === dir ? 1 : 0), n: p.n + 1 }));
    setFlash(dir);
    window.setTimeout(() => setFlash(null), 250);
  };

  const submit = () => {
    if (result) return;
    if (phase === 'run' && !window.confirm('ยังไม่จบการทดสอบ ส่งกระดาษคำตอบเลยไหม?')) return;
    const r = scoreSheet(plan, answers);
    setResult(r);
    if (phase === 'run') setPhase('complete');
    const right = r.mathRight + r.scale.right + r.grid.right;
    const wrong = r.mathWrong + r.scale.wrong + r.grid.wrong;
    reportScore(right, plan.math.length + plan.numbers.length + plan.coords.length, {
      round: {
        right,
        wrong,
        total: plan.math.length + plan.numbers.length + plan.coords.length,
        elapsedSec: Math.min(t, plan.endsAt),
        limitSec: Math.round(plan.endsAt),
        extra: { score: r.score, scaleSkipped: r.scale.skipped, gridSkipped: r.grid.skipped },
      },
    });
  };

  const coord = phase === 'run' ? showing(plan.coords, t, COORD_SHOW) : null;
  const greenIdx = coord ? plan.coords.indexOf(coord) % 3 : -1;
  const question = phase === 'run' ? showing(plan.questions, t, QUESTION_SHOW) : null;
  const arrow = phase === 'run' ? arrowPos(plan, t) : { pos: 0.5, value: null };
  const dy = phase === 'run' ? diamondY(plan, t) : FIELD_H / 2 - DIAMOND_H / 2;

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && <Help onClose={() => setShowHelp(false)} />}
      <TestHeader
        title="Multitasking · Pro 3"
        onHome={onHome}
        right={
          <>
            {phase === 'run' && <span className="px-2.5 py-1.5 rounded-md border border-border bg-bg-card font-mono text-xs tabular-nums text-text">⏱ {fmtClock(t)}</span>}
            <ScorePill score={score} onReset={resetScore} />
            <HelpButton onClick={() => setShowHelp(true)} />
          </>
        }
      />
      <main className="max-w-6xl mx-auto px-3 md:px-6 py-4 space-y-5">
        <div className="flex flex-wrap gap-2">
          <button onClick={generate} disabled={phase === 'run'} className="px-4 py-2 rounded-lg border border-border font-mono text-xs text-text disabled:opacity-40">
            สร้างชุดใหม่
          </button>
          <button onClick={start} disabled={phase === 'run'} className="px-4 py-2 rounded-lg bg-accent text-bg font-mono text-xs font-semibold disabled:opacity-40">
            เริ่ม
          </button>
          <button onClick={() => sheetRef.current?.scrollIntoView({ behavior: 'smooth' })} className="px-4 py-2 rounded-lg border border-border font-mono text-xs text-text">
            ไปกระดาษคำตอบ ↓
          </button>
          <span className="self-center text-[11px] text-text-dim">รีเฟรชหน้าแล้วยังได้ชุดเดิม กด "สร้างชุดใหม่" เพื่อเปลี่ยน · ใช้กระดาษจริงจดแทนได้</span>
        </div>

        {/* Test screen */}
        <div className="rounded-2xl border border-border bg-bg-card p-3 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-6">
              {(['UP', 'DOWN'] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => point(d)}
                  className={clsx('h-16 rounded-lg border-2 font-bold text-lg transition', flash === d ? 'border-accent bg-accent/20' : 'border-border bg-bg text-text')}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="relative rounded-lg bg-sky-300/70" style={{ height: FIELD_H }}>
              <div className="absolute left-[15%] w-[70%] h-1.5 bg-sky-900" style={{ top: FIELD_H * 0.3 }} />
              <div className="absolute left-[15%] w-[70%] h-1.5 bg-sky-900" style={{ top: FIELD_H * 0.7 - 6 }} />
              <div className="absolute left-1/2 -translate-x-1/2 w-40 bg-white" style={{ top: dy, height: DIAMOND_H, clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }} />
            </div>
          </div>

          <div className="space-y-3">
            <div className="relative mx-auto w-3/4" style={{ height: 300 }}>
              <div className="absolute inset-y-0 left-0 w-12 border border-border rounded flex flex-col justify-between py-1 text-[11px] font-mono text-text-dim text-center">
                {[100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0].map((v) => (
                  <span key={v}>{v}</span>
                ))}
              </div>
              <div
                className="absolute left-12 w-20 h-9 bg-red-600 flex items-center justify-center text-white font-bold font-mono"
                style={{ top: (1 - arrow.pos) * (300 - 36), clipPath: 'polygon(0% 50%, 25% 0%, 100% 0%, 100% 100%, 25% 100%)' }}
              >
                {arrow.value ?? ''}
              </div>
            </div>
            <div className="mx-auto w-3/4 h-56 rounded-lg border border-border bg-bg flex">
              <div className="w-1/2 flex items-center justify-center font-mono text-3xl font-bold text-text">{coord?.value ?? ''}</div>
              <div className="w-1/2 flex flex-col items-center justify-around py-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className={clsx('w-12 h-12 rounded-full ring-2 ring-black/10', i === greenIdx ? 'bg-green-500' : 'bg-red-600')} />
                ))}
              </div>
            </div>
          </div>

          <div className="relative rounded-lg overflow-hidden min-h-64">
            <Runway />
            {question && (
              <div className="absolute inset-x-3 top-6 rounded-lg bg-black/70 text-white text-center font-semibold px-3 py-3 text-base">{question.value.text}</div>
            )}
          </div>
        </div>

        {phase === 'complete' && !result && (
          <div className="rounded-2xl border border-accent bg-accent/10 p-4 text-sm text-text">
            ครบทุกรายการแล้ว กรอกกระดาษคำตอบด้านล่างให้เสร็จแล้วกดส่ง
          </div>
        )}

        {result && (
          <div className="rounded-2xl border border-border bg-bg-card p-5">
            <ResultHeader correct={result.mathRight + result.scale.right + result.grid.right} total={plan.math.length + plan.numbers.length + plan.coords.length} title="ผล Multitasking" className="mb-4" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Stat label="คะแนน" value={String(result.score)} tone="text-accent" />
              <Stat label="เลข ถูก/ผิด" value={`${result.mathRight}/${result.mathWrong}`} />
              <Stat label="สเกล ถูก/ผิด/ข้าม" value={`${result.scale.right}/${result.scale.wrong}/${result.scale.skipped}`} />
              <Stat label="พิกัด ถูก/ผิด/ข้าม" value={`${result.grid.right}/${result.grid.wrong}/${result.grid.skipped}`} />
            </div>
            <p className="mt-3 text-[11px] text-text-dim leading-relaxed">
              คะแนน = เลขถูก + 2 × (สเกลถูก + พิกัดถูก) − เลขผิด − สเกลผิด − สเกลที่ข้าม − พิกัดผิด − พิกัดที่ข้าม (ไม่ต่ำกว่า 0) · สเกลและพิกัดต้องเรียงตามลำดับที่ขึ้นจอ
              {pointed.n > 0 && ` · ชี้ UP/DOWN ถูก ${pointed.ok}/${pointed.n} (ไม่นับคะแนน)`}
            </p>
            <details className="mt-3 text-xs text-text-dim">
              <summary className="cursor-pointer">ดูคำตอบคำถามบนรันเวย์ ({plan.questions.length} ข้อ)</summary>
              <ol className="mt-2 space-y-1 list-decimal pl-5">
                {plan.questions.map((q, i) => (
                  <li key={i}>
                    {q.value.text} → <span className="text-text">{q.value.answer}</span>
                  </li>
                ))}
              </ol>
            </details>
          </div>
        )}

        <div ref={sheetRef}>
          <AnswerSheet plan={plan} answers={answers} setAnswers={setAnswers} result={result} onSubmit={submit} />
        </div>
      </main>
    </div>
  );
}

function Runway() {
  return (
    <svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden>
      <rect width={200} height={260} fill="#7cc4ef" />
      <rect y={90} width={200} height={170} fill="#5f9b4f" />
      <path d="M 88 90 L 112 90 L 170 260 L 30 260 Z" fill="#4b5563" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={99 - i * 0.8} y={100 + i * 27} width={2 + i * 1.6} height={8 + i * 3} fill="#f9fafb" />
      ))}
    </svg>
  );
}

function AnswerSheet({
  plan,
  answers,
  setAnswers,
  result,
  onSubmit,
}: {
  plan: Plan;
  answers: SheetAnswers;
  setAnswers: (f: (a: SheetAnswers) => SheetAnswers) => void;
  result: SheetScore | null;
  onSubmit: () => void;
}) {
  const locked = !!result;
  const real = plan.numbers.map((n) => n.value);
  // Which scale boxes were matched, replaying the in-order rule cell by cell.
  const scaleMarks = useMemo(() => {
    if (!result) return null;
    const marks: ('ok' | 'bad' | null)[][] = answers.scale.map((col) => col.map(() => null));
    let ptr = 0;
    for (let c = 0; c < SCALE_COLS; c++)
      for (let r = 0; r < SCALE_ROWS; r++) {
        const v = answers.scale[c]![r]!.trim();
        if (!v) continue;
        const at = real.indexOf(Number(v));
        if (at < 0 || at < ptr) marks[c]![r] = 'bad';
        else {
          marks[c]![r] = 'ok';
          ptr = at + 1;
        }
      }
    return marks;
  }, [result, answers.scale, real]);
  const gridRight = new Set(result ? result.grid.rightIdx.map((i) => plan.coords[i]!.value) : []);
  const gridSkipped = new Set(result ? result.grid.skippedItems.map((i) => plan.coords[i]!.value) : []);

  const toggleMark = (code: string) => {
    if (locked) return;
    setAnswers((a) => ({ ...a, marks: a.marks.includes(code) ? a.marks.filter((m) => m !== code) : [...a.marks, code] }));
  };

  return (
    <div className="rounded-2xl border border-border bg-bg-card p-4 md:p-5 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-medium text-text">กระดาษคำตอบ</h2>
        <button onClick={onSubmit} disabled={locked} className="px-4 py-2 rounded-lg bg-accent text-bg font-mono text-xs font-semibold disabled:opacity-40">
          ส่งคำตอบ
        </button>
      </div>
      <div className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 overflow-x-auto">
        <div className="space-y-1">
          {plan.math.map((m, i) => {
            const v = answers.math[i]!;
            const tone = result && v.trim() ? (Number(v) === m.answer ? 'border-correct bg-correct/15' : 'border-wrong bg-wrong/15') : 'border-border';
            return (
              <label key={i} className="flex items-center gap-2 font-mono text-sm text-text h-9">
                <span className="w-20 shrink-0 text-right">{m.text} =</span>
                <input
                  inputMode="numeric"
                  value={v}
                  disabled={locked}
                  onChange={(e) => setAnswers((a) => ({ ...a, math: a.math.map((x, k) => (k === i ? e.target.value.replace(/[^\d-]/g, '') : x)) }))}
                  className={clsx('w-24 px-2 py-1 rounded border bg-bg tabular-nums', tone)}
                  aria-label={`โจทย์ ${i + 1}`}
                />
              </label>
            );
          })}
        </div>
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${SCALE_COLS}, minmax(3.5rem, 1fr))` }}>
          {Array.from({ length: SCALE_ROWS }, (_, r) =>
            Array.from({ length: SCALE_COLS }, (_, c) => {
              const mark = scaleMarks?.[c]?.[r];
              return (
                <input
                  key={`${r}-${c}`}
                  inputMode="numeric"
                  value={answers.scale[c]![r]!}
                  disabled={locked}
                  onChange={(e) =>
                    setAnswers((a) => ({ ...a, scale: a.scale.map((col, ci) => (ci === c ? col.map((x, ri) => (ri === r ? e.target.value.replace(/\D/g, '') : x)) : col)) }))
                  }
                  className={clsx('h-9 px-2 rounded border bg-bg font-mono text-sm tabular-nums text-text', mark === 'ok' ? 'border-correct bg-correct/15' : mark === 'bad' ? 'border-wrong bg-wrong/15' : 'border-border')}
                  aria-label={`สเกล คอลัมน์ ${c + 1} แถว ${r + 1}`}
                />
              );
            }),
          )}
        </div>
      </div>
      <p className="text-[11px] text-text-dim">สเกล: เขียนเรียงจากบนลงล่าง คอลัมน์ซ้ายไปขวา · พิกัด: แตะช่องตามลำดับที่เห็น แตะซ้ำเพื่อลบ</p>
      <div className="overflow-x-auto">
        <table className="border-collapse mx-auto">
          <thead>
            <tr>
              <th className="w-8" />
              {GRID_LETTERS.split('').map((l) => (
                <th key={l} className="w-9 text-xs font-mono text-text-dim">
                  {l}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: GRID }, (_, r) => (
              <tr key={r}>
                <th className="text-xs font-mono text-text-dim pr-1">{r + 1}</th>
                {GRID_LETTERS.split('').map((l) => {
                  const code = `${l}${r + 1}`;
                  const order = answers.marks.indexOf(code);
                  const tone = result
                    ? gridRight.has(code)
                      ? 'bg-correct/70'
                      : order >= 0
                        ? 'bg-wrong/60'
                        : gridSkipped.has(code)
                          ? 'bg-accent/50'
                          : ''
                    : order >= 0
                      ? 'bg-accent/60'
                      : '';
                  return (
                    <td key={code} className="border border-border p-0">
                      <button type="button" onClick={() => toggleMark(code)} disabled={locked} aria-label={code} aria-pressed={order >= 0} className={clsx('w-9 h-8 text-[10px] font-mono text-text', tone)}>
                        {order >= 0 ? order + 1 : ''}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {result && <p className="text-[11px] text-text-dim">ตาราง: เขียว = ถูก · แดง = ผิดหรือผิดลำดับ · ฟ้า = พิกัดที่ข้ามไป</p>}
    </div>
  );
}

function Help({ onClose }: { onClose: () => void }) {
  return (
    <HelpModal
      title="วิธีทำ: Multitasking (Pro 3)"
      onClose={onClose}
      steps={[
        <>
          <strong className="text-text">เพชรสีขาว:</strong> เมื่อวิ่งเลยเส้นน้ำเงินขึ้นหรือลง ให้พูด "UP"/"DOWN" พร้อมชี้กล่องบนจอ (แตะกล่องเพื่อเช็กตัวเองได้)
        </>,
        <>
          <strong className="text-text">ลูกศรแดง:</strong> หยุดเมื่อไรจะโชว์ตัวเลข จดในช่องสเกลของกระดาษคำตอบ เรียงลงแนวตั้ง
        </>,
        <>
          <strong className="text-text">วงกลม 3 วง:</strong> วงไหนเป็นสีเขียวจะมีพิกัด (ตัวอักษร + เลข) ให้กาในตารางตามลำดับ
        </>,
        <>
          <strong className="text-text">คำถามบนรันเวย์:</strong> ตอบออกเสียง "The answer is …"
        </>,
        <>
          <strong className="text-text">โจทย์เลข 10 ข้อ:</strong> ทำในกระดาษคำตอบระหว่างทาง ส่งได้ทุกเมื่อ
        </>,
      ]}
      note={<>ทั้ง 5 งานสำคัญเท่ากัน · การทดสอบยาวประมาณ 6½ นาที · ลำดับสำคัญ: ข้ามสเกลหรือพิกัดถูกหักคะแนน</>}
    />
  );
}
