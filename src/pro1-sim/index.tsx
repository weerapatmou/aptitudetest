// Full TG Pro 1 simulation: the 7 parts in the order one candidate reported,
// each on its own clock, with a "start part" gate between them (as at the
// test centre) and a per-part report at the end.
//
// Progress (seed, current part, finished results) is kept in sessionStorage so
// a refresh does not lose the run. A part interrupted by a refresh restarts at
// its gate with a fresh item set. Item-by-item reviews are available for parts
// finished in this page session: finished parts stay mounted (hidden) and
// render their own review, per the `Part` contract in `src/pro1/types.ts`.

import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import { BackBrand } from '@/shared/layout';
import clsx from 'clsx';
import { ResultHeader } from '@/shared/ResultMascot';
import { fmtClock } from '@/shared/exam';
import { reportResult, roundFromPart } from '@/shared/progress';
import type { TestId } from '@/demo/home/catalog';
import {
  PRO1_MEMORY,
  PRO1_PARTS,
  PRO1_SOURCE,
  paceSec,
  pro1Line,
  type PartProps,
  type PartResult,
  type Pro1PartId,
} from '@/pro1';
import { SeriesPicturePart } from '@/pro1-series-picture';
import { BoxFoldingPart } from '@/pro1-box-folding';
import { ShapeFieldPart } from '@/pro1-shape-field';
import { MemoryPassagePart } from '@/pro1-memory-passage';
import { DeviationPart } from '@/pro1-deviation';
import { CubeAssemblyPart } from '@/mock-cube-assembly';
import { NumberSeriesPart } from '@/pro1-number-series';

const PART_COMPONENTS: Record<Pro1PartId, ComponentType<PartProps>> = {
  'series-picture': SeriesPicturePart,
  'box-folding': BoxFoldingPart,
  // Picture format (5 pictures × 10 items); the grid version is "· ชุดเดิม".
  'shape-scanning': ShapeFieldPart,
  'memory-passage': MemoryPassagePart,
  deviation: DeviationPart,
  // 3×3×3 cube in 3 parts; the dice-comparison version is "· ชุดเดิม".
  'cube-3d': CubeAssemblyPart,
  'number-series': NumberSeriesPart,
};

// v2: parts 3 and 6 changed format, so an older saved run is not resumed.
export const SIM_STORAGE_KEY = 'pro1sim:run:v2';

type Phase = 'intro' | 'gate' | 'part' | 'report';

export type SimRun = {
  seed: number;
  idx: number;
  phase: Phase;
  results: (PartResult | null)[];
  /** Set when a refresh interrupted the current part. */
  restarted?: boolean;
  /** Bumped on each interrupted part, so its restart draws a new item set. */
  nonce?: number;
  reported?: boolean;
};

const freshRun = (seed: number): SimRun => ({
  seed,
  idx: 0,
  phase: 'intro',
  results: PRO1_PARTS.map(() => null),
});

/** Restore a saved run; a run caught mid-part goes back to that part's gate. */
export function restoreRun(raw: string | null): SimRun | null {
  if (!raw) return null;
  try {
    const r = JSON.parse(raw) as Partial<SimRun>;
    if (
      typeof r.seed !== 'number' ||
      typeof r.idx !== 'number' ||
      !Array.isArray(r.results) ||
      r.results.length !== PRO1_PARTS.length ||
      r.idx < 0 ||
      r.idx > PRO1_PARTS.length
    )
      return null;
    const phase: Phase = r.phase === 'part' ? 'gate' : (['intro', 'gate', 'report'] as Phase[]).includes(r.phase as Phase) ? (r.phase as Phase) : 'intro';
    return {
      seed: r.seed,
      idx: r.idx,
      phase,
      results: r.results as (PartResult | null)[],
      restarted: r.phase === 'part' || !!r.restarted,
      nonce: (typeof r.nonce === 'number' ? r.nonce : 0) + (r.phase === 'part' ? 1 : 0),
      reported: !!r.reported,
    };
  } catch {
    return null;
  }
}

/** Index of the part with the lowest right/total among finished parts. */
export function weakestPart(results: (PartResult | null)[]): number | null {
  let best: number | null = null;
  let bestRate = Infinity;
  results.forEach((r, i) => {
    if (!r || r.total === 0) return;
    const rate = r.right / r.total;
    if (rate < bestRate) {
      bestRate = rate;
      best = i;
    }
  });
  return best;
}

/** Seed for part i; changes when a refresh forced that part to restart. */
export const partSeed = (run: SimRun, i: number): number =>
  (run.seed + (i + 1) * 7919 + (run.nonce ?? 0) * 104729) >>> 0;

const newSeed = () => (Date.now() ^ Math.floor(performance.now() * 1000)) >>> 0;
const TOTAL_SEC =
  PRO1_PARTS.reduce((s, p) => s + p.seconds, 0) + PRO1_MEMORY.readSec + PRO1_MEMORY.talkSec + PRO1_MEMORY.approxSec;

export function Pro1Simulation({ onHome, onSelect }: { onHome?: () => void; onSelect?: (id: TestId) => void }) {
  const [run, setRun] = useState<SimRun>(() => {
    if (typeof window === 'undefined') return freshRun(1);
    return restoreRun(window.sessionStorage.getItem(SIM_STORAGE_KEY)) ?? freshRun(newSeed());
  });
  /** Parts finished in this page session: their components are still mounted. */
  const [live, setLive] = useState<Set<number>>(() => new Set());
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    window.sessionStorage.setItem(SIM_STORAGE_KEY, JSON.stringify(run));
  }, [run]);

  useEffect(() => {
    if (run.phase !== 'report' || run.reported) return;
    const done = run.results.filter((r): r is PartResult => !!r);
    const sum = (f: (r: PartResult) => number) => done.reduce((s, r) => s + f(r), 0);
    const right = sum((r) => r.right);
    const total = sum((r) => r.total);
    if (total > 0)
      // One confirmation for the whole sitting; each part is also logged under its own test.
      reportResult('pro1-sim', right, total, {
        round: { right, wrong: sum((r) => r.wrong), blank: sum((r) => r.blank), total, elapsedSec: sum((r) => r.elapsedSec) },
        parts: run.results.flatMap((r, i) =>
          r ? [{ test: PRO1_PARTS[i]!.testId, round: roundFromPart(r, PRO1_PARTS[i]!.seconds) }] : [],
        ),
      });
    setRun((r) => ({ ...r, reported: true }));
  }, [run.phase, run.reported, run.results]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [run.phase, run.idx]);

  const finish = useCallback((i: number, result: PartResult) => {
    setLive((s) => new Set(s).add(i));
    setRun((r) => {
      if (r.idx !== i || r.phase !== 'part') return r;
      const results = r.results.slice();
      // A shared mock-format part reports its own id; file it under this slot.
      results[i] = { ...result, partId: PRO1_PARTS[i]!.id };
      const idx = i + 1;
      return { ...r, results, idx, phase: idx >= PRO1_PARTS.length ? 'report' : 'gate', restarted: false };
    });
  }, []);

  const restart = () => {
    setLive(new Set());
    setOpen(null);
    setRun({ ...freshRun(newSeed()) });
  };

  const quit = () => {
    if (window.confirm('ออกจากการจำลองสอบ? ความคืบหน้าจะถูกล้าง')) {
      window.sessionStorage.removeItem(SIM_STORAGE_KEY);
      onHome?.();
    }
  };

  const parts = PRO1_PARTS.map((p, i) => {
    const Comp = PART_COMPONENTS[p.id];
    const current = i === run.idx && run.phase === 'part';
    if (!current && !live.has(i)) return null;
    const visible = current || (run.phase === 'report' && open === i);
    return (
      <div key={p.id} hidden={!visible} data-part={p.id}>
        <Comp seed={partSeed(run, i)} mode="simulation" onFinish={(r) => finish(i, r)} onQuit={quit} />
      </div>
    );
  });

  const showFrame = run.phase !== 'part' && !(run.phase === 'report' && open !== null);

  return (
    <>
      {parts}
      {run.phase === 'report' && open !== null && (
        <div className="fixed bottom-4 right-4 z-40">
          <button
            onClick={() => setOpen(null)}
            className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white shadow-lg"
          >
            ← กลับไปสรุปผล
          </button>
        </div>
      )}
      {showFrame && (
        <div className="min-h-screen bg-bg text-text">
          <header className="sticky top-0 z-30 border-b border-border bg-bg">
            <div className="max-w-5xl mx-auto px-3 md:px-8 py-3 flex items-center gap-3">
              <BackBrand onHome={onHome} title="Pro 1 · จำลองสอบทั้งชุด" />
              {run.phase !== 'intro' && run.phase !== 'report' && (
                <span className="ml-auto text-xs text-text-dim tabular-nums">
                  พาร์ท {Math.min(run.idx + 1, PRO1_PARTS.length)} / {PRO1_PARTS.length}
                </span>
              )}
            </div>
          </header>
          <main className="max-w-5xl mx-auto px-3 md:px-8 py-6 md:py-10">
            {run.phase === 'intro' && <Intro onStart={() => setRun((r) => ({ ...r, phase: 'gate' }))} />}
            {run.phase === 'gate' && (
              <Gate
                run={run}
                onStart={() => setRun((r) => ({ ...r, phase: 'part', restarted: false }))}
                onQuit={quit}
              />
            )}
            {run.phase === 'report' && (
              <Report run={run} live={live} onOpen={setOpen} onRestart={restart} onSelect={onSelect} onHome={onHome} />
            )}
          </main>
        </div>
      )}
    </>
  );
}

function PartList({ run }: { run?: SimRun }) {
  return (
    <ol className="mt-4 divide-y divide-border rounded-2xl border border-border bg-bg-card">
      {PRO1_PARTS.map((p, i) => {
        const r = run?.results[i];
        const cur = run && run.idx === i;
        return (
          <li key={p.id} className={clsx('flex items-center gap-3 px-4 py-3', cur && 'bg-accent/5')}>
            <span className="w-6 text-center font-mono text-sm text-text-dim">{p.order}</span>
            <div className="min-w-0 flex-1">
              <div className="font-medium">
                {p.title} <span className="text-text-dim font-normal">· {p.thai}</span>
              </div>
              <div className="text-xs text-text-dim">
                {p.id === 'memory-passage'
                  ? `อ่าน ${fmtClock(PRO1_MEMORY.readSec)} · พูดคั่น + ประมาณค่า ${PRO1_MEMORY.approxItems} ข้อ · ตอบ ${p.items} ข้อ`
                  : pro1Line(p)}
                {p.noSkip && ' · ห้ามข้ามข้อ'}
              </div>
            </div>
            {r ? (
              <span className="text-sm tabular-nums text-text">
                {r.right}/{r.total}
              </span>
            ) : cur ? (
              <span className="text-xs text-accent">ถัดไป</span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <div>
      <span className="rounded-full border border-accent/40 px-2 py-px text-[11px] text-accent">PRO 1</span>
      <h1 className="mt-2 font-display text-3xl font-medium">จำลองสอบ TG Pro 1 ทั้งชุด</h1>
      <p className="mt-3 text-sm leading-relaxed">
        ทำ 7 พาร์ทต่อกันตามลำดับที่ผู้สอบจริงเล่า แต่ละพาร์ทจับเวลาของตัวเอง ไม่มีเฉลยระหว่างทำ
        ข้อที่ไม่ได้ตอบนับเป็นไม่ได้คะแนน รวมประมาณ {Math.round(TOTAL_SEC / 60)} นาที ไม่รวมเวลาพักระหว่างพาร์ท
        เฉลยทุกพาร์ทดูได้ตอนสรุปผล
      </p>
      <PartList />
      <ul className="mt-4 space-y-1 text-xs text-text-dim">
        <li>• จำนวนข้อและเวลา: {PRO1_SOURCE} · พาร์ทที่รีวิวไม่ได้บอกเวลาเป็นค่าประมาณ</li>
        <li>• ข้อสอบจริงไม่ได้บอกวิธีคิดคะแนน ที่นี่แสดงคะแนนดิบเป็นหลัก</li>
        <li>• ถ้ารีเฟรชหน้าระหว่างทำ พาร์ทที่ทำอยู่จะเริ่มใหม่ด้วยโจทย์ชุดใหม่ ส่วนพาร์ทที่เสร็จแล้วเก็บคะแนนไว้</li>
        <li>• คู่มือ TG แนะนำว่าไม่ต้องจำโจทย์ ให้ฝึกจนคุ้นรูปแบบและจังหวะเวลา</li>
      </ul>
      <button onClick={onStart} className="mt-6 rounded-lg bg-accent px-5 py-2.5 font-medium text-white hover:opacity-90">
        เริ่มจำลองสอบ
      </button>
    </div>
  );
}

function Gate({ run, onStart, onQuit }: { run: SimRun; onStart: () => void; onQuit: () => void }) {
  const p = PRO1_PARTS[run.idx];
  return (
    <div>
      <div className="text-sm text-text-dim">
        พาร์ท {p.order} จาก {PRO1_PARTS.length}
      </div>
      <h1 className="mt-1 font-display text-3xl font-medium">
        {p.title} <span className="text-text-dim text-2xl">· {p.thai}</span>
      </h1>
      <p className="mt-2 text-sm">
        {p.id === 'memory-passage'
          ? `อ่านบทความ ${fmtClock(PRO1_MEMORY.readSec)} นาที แล้วฟังผู้คุมสอบพูดคั่น ทำประมาณค่า ${PRO1_MEMORY.approxItems} ข้อ จากนั้นตอบคำถาม ${p.items} ข้อจากความจำ`
          : `${pro1Line(p)}${p.noSkip ? ' · ต้องตอบตามลำดับ ห้ามข้ามและย้อนกลับ' : ''}`}
      </p>
      {run.restarted && (
        <p className="mt-3 rounded-lg border border-accent-warm/40 bg-accent-warm/5 px-3 py-2 text-sm text-accent-warm">
          หน้าถูกรีเฟรชระหว่างพาร์ทนี้ พาร์ทนี้จะเริ่มใหม่ด้วยโจทย์ชุดใหม่
        </p>
      )}
      <blockquote className="mt-4 border-l-2 border-border-strong pl-3 text-sm text-text-dim">“{p.review}”</blockquote>
      <div className="mt-6 flex gap-2">
        <button onClick={onStart} className="rounded-lg bg-accent px-5 py-2.5 font-medium text-white hover:opacity-90">
          เริ่มพาร์ทนี้
        </button>
        <button onClick={onQuit} className="rounded-lg border border-border px-4 py-2.5 text-sm text-text-dim hover:text-text">
          ออก
        </button>
      </div>
      <PartList run={run} />
    </div>
  );
}

function Report({
  run,
  live,
  onOpen,
  onRestart,
  onSelect,
  onHome,
}: {
  run: SimRun;
  live: Set<number>;
  onOpen: (i: number) => void;
  onRestart: () => void;
  onSelect?: (id: TestId) => void;
  onHome?: () => void;
}) {
  const right = run.results.reduce((s, r) => s + (r?.right ?? 0), 0);
  const total = run.results.reduce((s, r) => s + (r?.total ?? 0), 0);
  const weak = useMemo(() => weakestPart(run.results), [run.results]);
  const memExtra = run.results[PRO1_PARTS.findIndex((p) => p.id === 'memory-passage')]?.extra;
  return (
    <div>
      <ResultHeader correct={right} total={total} title="สรุปผลจำลองสอบ Pro 1" />
      <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-bg-card">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-text-dim">
            <tr className="border-b border-border">
              <th className="px-4 py-2 font-normal">พาร์ท</th>
              <th className="px-3 py-2 font-normal">ถูก</th>
              <th className="px-3 py-2 font-normal">ทำไป</th>
              <th className="px-3 py-2 font-normal">แม่น</th>
              <th className="px-3 py-2 font-normal">ความเร็ว (จริง)</th>
              <th className="px-3 py-2 font-normal" />
            </tr>
          </thead>
          <tbody>
            {PRO1_PARTS.map((p, i) => {
              const r = run.results[i];
              const pace = r ? paceSec(r) : null;
              const real = p.seconds / p.items;
              return (
                <tr key={p.id} className={clsx('border-b border-border last:border-0', weak === i && 'bg-wrong/5')}>
                  <td className="px-4 py-2.5">
                    <div className="font-medium">{p.title}</div>
                    <div className="text-xs text-text-dim">{p.thai}</div>
                  </td>
                  <td className="px-3 py-2.5 tabular-nums">{r ? `${r.right}/${r.total}` : '—'}</td>
                  <td className="px-3 py-2.5 tabular-nums">{r ? r.attempted : '—'}</td>
                  <td className="px-3 py-2.5 tabular-nums">
                    {r && r.attempted > 0 ? `${Math.round((r.right / r.attempted) * 100)}%` : '—'}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-xs">
                    {pace !== null ? `${pace.toFixed(1)} s` : '—'} ({real.toFixed(real < 10 ? 1 : 0)} s)
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    {live.has(i) && (
                      <button onClick={() => onOpen(i)} className="text-xs text-accent hover:underline">
                        ดูเฉลย
                      </button>
                    )}
                    {onSelect && (
                      <button onClick={() => onSelect(p.testId)} className="ml-3 text-xs text-text-dim hover:text-accent">
                        ฝึกพาร์ทนี้
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {memExtra && typeof memExtra.approxTotal === 'number' && (
        <p className="mt-3 text-sm text-text-dim">
          ประมาณค่าระหว่างพาร์ทความจำ: ถูก {memExtra.approxRight} / {memExtra.approxTotal} (ไม่รวมในคะแนนพาร์ท)
        </p>
      )}
      {weak !== null && (
        <p className="mt-3 text-sm">
          พาร์ทที่ควรฝึกเพิ่มที่สุด: <b>{PRO1_PARTS[weak].title}</b> ({PRO1_PARTS[weak].thai})
        </p>
      )}
      <p className="mt-3 text-xs text-text-dim">
        คะแนนดิบ ข้อสอบจริงไม่เปิดเผยวิธีคิดคะแนนหรือเกณฑ์ผ่าน · ความเร็ว = วินาทีต่อข้อที่ทำ เทียบกับเวลาเฉลี่ยของข้อสอบจริงในวงเล็บ ·{' '}
        {PRO1_SOURCE}
      </p>
      <div className="mt-6 flex flex-wrap gap-2 print:hidden">
        <button onClick={onRestart} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white">
          จำลองสอบอีกครั้ง (โจทย์ชุดใหม่)
        </button>
        <button onClick={() => window.print()} className="rounded-lg border border-border px-4 py-2 text-sm">
          พิมพ์ / บันทึก PDF
        </button>
        {onHome && (
          <button onClick={onHome} className="rounded-lg border border-border px-4 py-2 text-sm text-text-dim">
            กลับหน้าแรก
          </button>
        )}
      </div>
    </div>
  );
}
