// Pro 1 · Approximation — the 10-item estimation sheet the candidate did on
// paper between reading the memory passage and answering its questions. It
// is also a standalone test, with Practice levels.

import { useCallback, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  LEVEL_LABEL,
  PRO1_APPROX,
  PartSummary,
  Pro1Setup,
  makePartResult,
  pro1Line,
  type PartProps,
  type PartResult,
  type Pro1Level,
  type Pro1Start,
} from '@/pro1';
import { reportResult, roundFromPart } from '@/shared/progress';
import { generateApproxSet } from './generate';
import { APPROX_LEVELS } from './difficulty';
import { ApproxReviewList, ApproxRun, type ApproxRunResult } from './ApproxRun';
import { ApproxHowTo } from './HowToPlay';
import { exportApproxPdf } from './exportPdf';
import { HelpModal, PageFrame, newSeed, readLevel, saveLevel, toTop } from './ui';
import type { ApproxItem } from './types';

export { generateApproxSet } from './generate';
export { ApproxSheetBody, ApproxReviewList, type ApproxAnswers } from './ApproxRun';
export type { ApproxItem } from './types';

const TEST_ID = 'pro1-approximation';
const LEVEL_KEY = 'pro1Approx:settings';
export const APPROX_K = 5;

/**
 * Part result for an approximation run. There is no Pro 1 part id for the
 * interlude sheet, so it is reported under 'memory-passage' with
 * `extra.kind = 'approx'` (the simulation only ever sees it inside Memory
 * Passage's own result, as extra.approxRight / approxTotal).
 */
export function approxPartResult(items: ApproxItem[], r: ApproxRunResult): PartResult {
  return makePartResult(
    'memory-passage',
    items.map((it, i) => ({ correct: r.answers[i] == null ? null : r.answers[i] === it.correctIndex, ms: r.ms[i] ?? 0 })),
    r.elapsedSec,
    APPROX_K,
    { kind: 'approx' },
  );
}

const SPEC = {
  title: 'Approximation',
  items: PRO1_APPROX.items,
  seconds: PRO1_APPROX.seconds,
  estimate: PRO1_APPROX.estimate,
};

export function Pro1ApproximationTest({ onHome }: { onHome?: () => void }) {
  const [phase, setPhase] = useState<'setup' | 'run' | 'result'>('setup');
  const [start, setStart] = useState<Pro1Start>({ mode: 'exam' });
  const [seed, setSeed] = useState(0);
  const [items, setItems] = useState<ApproxItem[]>([]);
  const [result, setResult] = useState<ApproxRunResult | null>(null);
  const [help, setHelp] = useState(false);
  const [defaultLevel] = useState<Pro1Level>(() => (typeof window === 'undefined' ? 'normal' : readLevel(LEVEL_KEY)));
  const animate = !useReducedMotion();
  const runKey = useRef(0);

  const launch = useCallback((s: Pro1Start, sd: number) => {
    const level = s.mode === 'practice' ? s.level : 'normal';
    if (s.mode === 'practice') saveLevel(LEVEL_KEY, s.level);
    setStart(s);
    setSeed(sd);
    setItems(generateApproxSet(level, sd, PRO1_APPROX.items));
    setResult(null);
    runKey.current++;
    setPhase('run');
    toTop();
  }, []);

  const done = useCallback(
    (r: ApproxRunResult) => {
      setResult(r);
      if (start.mode === 'exam') {
        const part = approxPartResult(items, r);
        reportResult(TEST_ID, part.right, part.total, { round: roundFromPart(part, PRO1_APPROX.seconds) });
      }
      setPhase('result');
    },
    [start.mode, items],
  );

  const helpModal = (
    <HelpModal open={help} onClose={() => setHelp(false)} title="Approximation">
      <ApproxHowTo />
    </HelpModal>
  );

  if (phase === 'run') {
    return (
      <>
        {helpModal}
        <ApproxRun
          key={runKey.current}
          items={items}
          mode={start.mode}
          limitSec={start.mode === 'exam' ? PRO1_APPROX.seconds : null}
          badge={start.mode === 'exam' ? 'สอบเสมือนจริง' : `ฝึก · ${LEVEL_LABEL[start.level]}`}
          onDone={done}
          onHome={() => setPhase('setup')}
          homeLabel="← ออก"
          onAnswerPractice={(ok) => reportResult(TEST_ID, ok ? 1 : 0, 1)}
        />
      </>
    );
  }

  if (phase === 'result' && result) {
    const pr = approxPartResult(items, result);
    return (
      <PageFrame title="Approximation" thai="ประมาณค่า" onHome={onHome} onHelp={() => setHelp(true)}>
        {helpModal}
        <div className="mx-auto max-w-4xl space-y-6">
          <PartSummary
            result={pr}
            spec={SPEC}
            actions={
              <>
                <button onClick={() => launch(start, newSeed())} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white">
                  ทำชุดใหม่
                </button>
                <button onClick={() => launch(start, seed)} className="rounded-lg border border-accent/40 px-4 py-2 text-sm text-accent">
                  ทำชุดนี้ซ้ำ
                </button>
                <button onClick={() => exportApproxPdf(items)} className="rounded-lg border border-border px-4 py-2 text-sm text-text-dim">
                  PDF
                </button>
                <button onClick={() => setPhase('setup')} className="rounded-lg border border-border px-4 py-2 text-sm text-text-dim">
                  ← ตั้งค่า
                </button>
              </>
            }
          >
            <p className="mt-3 text-xs text-text-dim">
              {start.mode === 'practice' ? `ฝึก · ${LEVEL_LABEL[start.level]}` : 'สอบเสมือนจริง'} · Seed #{seed}
            </p>
          </PartSummary>
          <h2 className="font-display text-xl">เฉลยทีละข้อ</h2>
          <ApproxReviewList items={items} answers={result.answers} animate={animate} />
        </div>
      </PageFrame>
    );
  }

  return (
    <PageFrame title="Approximation" thai="ประมาณค่า" onHome={onHome} onHelp={() => setHelp(true)}>
      {helpModal}
      <Pro1Setup
        title="Approximation"
        thai="ประมาณค่า · ชุดคั่นของพาร์ทความจำ"
        spec={{ ...SPEC, review: 'มีประมาณค่า 10 ข้อบนกระดาษ คั่นระหว่างอ่านบทความกับตอบคำถาม' }}
        defaultLevel={defaultLevel}
        intro={
          <>
            <p>
              โจทย์คำนวณสั้น ๆ เช่น <span className="font-mono">498 × 21</span>, <span className="font-mono">7.9% of 3,140</span>,{' '}
              <span className="font-mono">1,196 ÷ 39</span> มี 5 ตัวเลือกเรียงจากน้อยไปมาก ให้เลือกตัวที่ใกล้คำตอบจริงที่สุด
              ไม่ต้องคิดละเอียด ปัดตัวเลขให้กลมแล้วคิดในใจ
            </p>
            <p className="mt-2 text-text-dim">
              สอบเสมือนจริง: {pro1Line(SPEC)} — เวลาเป็นค่าประมาณ เพราะรีวิวบอกแค่ว่ามี 10 ข้อและเวลาเหลือ
            </p>
          </>
        }
        howTo={
          <div className="rounded-2xl border border-border bg-bg-card p-4 text-sm">
            <div className="text-xs text-text-dim mb-2">ตัวอย่าง</div>
            <div className="font-mono text-lg">498 × 21</div>
            <div className="mt-1 font-mono text-xs text-text-dim">A 7,060 · B 8,600 · C 10,500 · D 12,300 · E 14,700</div>
            <p className="mt-2 text-text-dim">
              498 ≈ 500 → 500 × 21 = 10,500 → ตอบ <b className="text-correct">C</b> ระดับ: {APPROX_LEVELS.easy.hint} (ง่าย) ·{' '}
              {APPROX_LEVELS.hard.hint} (ยาก)
            </p>
          </div>
        }
        onStart={(s) => launch(s, newSeed())}
      />
      <div className="mx-auto mt-4 max-w-3xl text-right">
        <button
          onClick={() => exportApproxPdf(generateApproxSet('normal', newSeed(), PRO1_APPROX.items))}
          className="rounded-lg border border-border px-3 py-1.5 text-xs text-text-dim hover:text-text"
        >
          พิมพ์ชุดฝึก 10 ข้อ (PDF พร้อมเฉลย)
        </button>
      </div>
    </PageFrame>
  );
}

/**
 * One approximation sheet for a simulation host. Real format: 10 items,
 * 5 minutes (estimate), level normal, no feedback; the review shows after.
 */
export function ApproximationPart({ seed, mode, level, onFinish, onQuit }: PartProps) {
  const lv: Pro1Level = mode === 'practice' ? (level ?? 'normal') : 'normal';
  const items = useMemo(() => generateApproxSet(lv, seed, PRO1_APPROX.items), [lv, seed]);
  const [result, setResult] = useState<ApproxRunResult | null>(null);
  const sent = useRef(false);
  const animate = !useReducedMotion() && mode !== 'simulation';
  const done = useCallback(
    (r: ApproxRunResult) => {
      setResult(r);
      if (sent.current) return;
      sent.current = true;
      onFinish(approxPartResult(items, r));
    },
    [items, onFinish],
  );
  if (!result) {
    return (
      <ApproxRun
        items={items}
        mode={mode}
        limitSec={mode === 'practice' ? null : PRO1_APPROX.seconds}
        badge={mode === 'simulation' ? 'จำลองสอบ' : undefined}
        onDone={done}
        onHome={onQuit}
        homeLabel="← ออกจากการสอบ"
      />
    );
  }
  return (
    <div className="min-h-screen bg-bg text-text">
      <main className="mx-auto max-w-4xl px-3 md:px-8 py-6 space-y-6">
        <h2 className="font-display text-xl">Approximation — เฉลยทีละข้อ</h2>
        <ApproxReviewList items={items} answers={result.answers} animate={animate} />
      </main>
    </div>
  );
}
