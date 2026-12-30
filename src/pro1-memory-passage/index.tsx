// Pro 1 · Memory Passage — read a ~300-word English passage for 3:30, sit
// through a spoken interlude and a 10-item approximation sheet, then answer
// 20 questions from memory. Built from the review of one candidate who
// passed Pro 1 (Dec 2026): "the same passage with the numbers changed".

import { useCallback, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  LEVEL_LABEL,
  PRO1_MEMORY,
  PartSummary,
  Pro1Setup,
  makePartResult,
  pro1Part,
  type PartProps,
  type PartResult,
  type Pro1Level,
  type Pro1Start,
} from '@/pro1';
import { fmtClock } from '@/shared/exam';
import { reportResult, roundFromPart } from '@/shared/progress';
import { generateApproxSet } from '@/pro1-approximation/generate';
import { ApproxReviewList } from '@/pro1-approximation/ApproxRun';
import type { ApproxItem } from '@/pro1-approximation/types';
import { HelpModal, PageFrame, newSeed, readLevel, saveLevel, toTop } from '@/pro1-approximation/ui';
import { generateMemorySet } from './generate';
import { MEMORY_LEVELS } from './difficulty';
import { MemorySitting, type SittingResult } from './Sitting';
import { MemoryReview, errorProfile } from './Review';
import { MemoryHowTo } from './HowToPlay';
import { exportMemoryPdf } from './exportPdf';
import type { MemorySet } from './types';

export { generateMemorySet } from './generate';

const TEST_ID = 'pro1-memory-passage';
const LEVEL_KEY = 'pro1Memory:settings';
const PART = pro1Part('memory-passage');
const K = 4;

/** Approximation items share the seed but not the stream. */
export const approxSeed = (seed: number) => (seed ^ 0x5a5a5a5a) >>> 0;

export function buildSitting(level: Pro1Level, seed: number): { set: MemorySet; approx: ApproxItem[] } {
  return { set: generateMemorySet(level, seed), approx: generateApproxSet(level, approxSeed(seed), PRO1_MEMORY.approxItems) };
}

const READ_FB: Record<string, string> = { short: 'ไม่พอ', ok: 'พอดี', long: 'เหลือเวลา', skipped: 'ไม่ได้ตอบ' };

/** The 20 questions are the part's score; the approximation sheet goes in `extra`. */
export function memoryPartResult(set: MemorySet, approx: ApproxItem[], r: SittingResult): PartResult {
  const approxRight = approx.filter((it, i) => r.approx.answers[i] === it.correctIndex).length;
  const prof = errorProfile(set, r.answers);
  return makePartResult(
    'memory-passage',
    set.questions.map((q, i) => ({ correct: r.answers[i] == null ? null : r.answers[i] === q.correctIndex, ms: r.ms[i] ?? 0 })),
    r.elapsedSec,
    K,
    {
      approxRight,
      approxTotal: approx.length,
      readSec: r.readSec,
      readFeedback: r.readFeedback ?? 'skipped',
      template: set.passage.templateId,
      passagePicks: prof.swap + prof.intrusion,
      lookalikePicks: prof.near + prof.far,
    },
  );
}

function ResultExtras({ result, set, approx, r }: { result: PartResult; set: MemorySet; approx: ApproxItem[]; r: SittingResult }) {
  return (
    <div className="mt-4 grid gap-1 rounded-xl border border-border bg-bg p-3 text-sm text-text-dim">
      <div>
        ประมาณค่าช่วงคั่น: <b className="text-text">{result.extra?.approxRight}</b> / {approx.length}
        {r.approx.skipped ? ' (ข้าม)' : ` · ${fmtClock(r.approx.elapsedSec)}`} — ไม่รวมในคะแนนพาร์ทนี้
      </div>
      <div>
        เวลาอ่านที่ใช้ {fmtClock(r.readSec)} จาก {fmtClock(PRO1_MEMORY.readSec)} · ตอบ “เวลาอ่านพอไหม”: {READ_FB[String(result.extra?.readFeedback)]}
      </div>
      <div>
        บทความ: {set.passage.kind} · {set.passage.words} คำ · {set.passage.facts.length} ข้อเท็จจริง
      </div>
    </div>
  );
}

export function Pro1MemoryPassageTest({ onHome }: { onHome?: () => void }) {
  const [phase, setPhase] = useState<'setup' | 'run' | 'result'>('setup');
  const [start, setStart] = useState<Pro1Start>({ mode: 'exam' });
  const [seed, setSeed] = useState(0);
  const [sitting, setSitting] = useState<{ set: MemorySet; approx: ApproxItem[] } | null>(null);
  const [result, setResult] = useState<SittingResult | null>(null);
  const [help, setHelp] = useState(false);
  const [defaultLevel] = useState<Pro1Level>(() => (typeof window === 'undefined' ? 'normal' : readLevel(LEVEL_KEY)));
  const animate = !useReducedMotion();
  const runKey = useRef(0);

  const launch = useCallback((s: Pro1Start, sd: number) => {
    const level = s.mode === 'practice' ? s.level : 'normal';
    if (s.mode === 'practice') saveLevel(LEVEL_KEY, s.level);
    setStart(s);
    setSeed(sd);
    setSitting(buildSitting(level, sd));
    setResult(null);
    runKey.current++;
    setPhase('run');
    toTop();
  }, []);

  const done = useCallback(
    (r: SittingResult) => {
      setResult(r);
      if (start.mode === 'exam' && sitting) {
        const part = memoryPartResult(sitting.set, sitting.approx, r);
        reportResult(TEST_ID, part.right, part.total, { round: roundFromPart(part) });
      }
      setPhase('result');
      toTop();
    },
    [start.mode, sitting],
  );

  const helpModal = (
    <HelpModal open={help} onClose={() => setHelp(false)} title="Memory Passage">
      <MemoryHowTo />
    </HelpModal>
  );

  if (phase === 'run' && sitting) {
    return (
      <MemorySitting
        key={runKey.current}
        set={sitting.set}
        approxItems={sitting.approx}
        mode={start.mode}
        badge={start.mode === 'exam' ? 'สอบเสมือนจริง' : `ฝึก · ${LEVEL_LABEL[start.level]}`}
        onDone={done}
        onQuit={() => setPhase('setup')}
        quitLabel="← ออก"
        onPracticeAnswer={(ok) => reportResult(TEST_ID, ok ? 1 : 0, 1)}
      />
    );
  }

  if (phase === 'result' && result && sitting) {
    const pr = memoryPartResult(sitting.set, sitting.approx, result);
    const level = start.mode === 'practice' ? start.level : 'normal';
    return (
      <PageFrame title="Memory Passage" thai="ความจำบทความ" onHome={onHome} onHelp={() => setHelp(true)}>
        {helpModal}
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="mx-auto max-w-3xl">
            <PartSummary
              result={pr}
              spec={{ ...PART, items: MEMORY_LEVELS[level].questions }}
              actions={
                <>
                  <button onClick={() => launch(start, newSeed())} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white">
                    ทำชุดใหม่
                  </button>
                  <button onClick={() => launch(start, seed)} className="rounded-lg border border-accent/40 px-4 py-2 text-sm text-accent">
                    ทำชุดนี้ซ้ำ
                  </button>
                  <button
                    onClick={() => exportMemoryPdf(sitting.set, sitting.approx)}
                    className="rounded-lg border border-border px-4 py-2 text-sm text-text-dim"
                  >
                    PDF
                  </button>
                  <button onClick={() => setPhase('setup')} className="rounded-lg border border-border px-4 py-2 text-sm text-text-dim">
                    ← ตั้งค่า
                  </button>
                </>
              }
            >
              <ResultExtras result={pr} set={sitting.set} approx={sitting.approx} r={result} />
              <p className="mt-2 text-xs text-text-dim">
                {start.mode === 'practice' ? `ฝึก · ${LEVEL_LABEL[start.level]}` : 'สอบเสมือนจริง'} · Seed #{seed}
              </p>
            </PartSummary>
          </div>
          <h2 className="font-display text-xl">เฉลย: บทความและคำถาม</h2>
          <MemoryReview set={sitting.set} answers={result.answers} />
          <details className="rounded-2xl border border-border bg-bg-card p-4">
            <summary className="cursor-pointer text-sm font-medium">
              เฉลยประมาณค่าช่วงคั่น ({pr.extra?.approxRight}/{sitting.approx.length})
            </summary>
            <div className="mt-4">
              <ApproxReviewList items={sitting.approx} answers={result.approx.answers} animate={animate} />
            </div>
          </details>
        </div>
      </PageFrame>
    );
  }

  return (
    <PageFrame title="Memory Passage" thai="ความจำบทความ" onHome={onHome} onHelp={() => setHelp(true)}>
      {helpModal}
      <Pro1Setup
        title="Memory Passage"
        thai="ความจำบทความ"
        spec={{ items: PART.items, seconds: PART.seconds, estimate: PART.estimate, review: PART.review }}
        defaultLevel={defaultLevel}
        intro={
          <>
            <p>
              อ่านบทความภาษาอังกฤษง่าย ๆ ราว 300 คำ {fmtClock(PRO1_MEMORY.readSec)} นาที ฟังผู้คุมสอบพูดคั่น ทำประมาณค่า{' '}
              {PRO1_MEMORY.approxItems} ข้อ แล้วตอบคำถาม {PART.items} ข้อจากความจำ (ชื่อ เวลา จำนวน เงิน เปอร์เซ็นต์ สี วัน)
            </p>
            <p className="mt-2 text-text-dim">
              สอบเสมือนจริงใช้เวลารวมราว {Math.round((PRO1_MEMORY.readSec + PRO1_MEMORY.talkSec + PRO1_MEMORY.approxSec + PART.seconds) / 60)} นาที
              · เปิดเสียงเพื่อฟังช่วงพูดคั่น
            </p>
          </>
        }
        howTo={
          <div className="rounded-2xl border border-border bg-bg-card p-4 text-sm text-text-dim">
            <div className="text-xs mb-2">ระดับในโหมดฝึก</div>
            <ul className="space-y-1">
              {(['easy', 'normal', 'hard'] as const).map((l) => (
                <li key={l}>
                  <span className="text-text">{LEVEL_LABEL[l]}</span> — {MEMORY_LEVELS[l].hint}
                </li>
              ))}
            </ul>
            <button onClick={() => setHelp(true)} className="mt-3 text-xs text-accent underline">
              วิธีทำแบบละเอียด
            </button>
          </div>
        }
        onStart={(s) => launch(s, newSeed())}
      />
      <div className="mx-auto mt-4 max-w-3xl text-right">
        <button
          onClick={() => {
            const sit = buildSitting('normal', newSeed());
            exportMemoryPdf(sit.set, sit.approx);
          }}
          className="rounded-lg border border-border px-3 py-1.5 text-xs text-text-dim hover:text-text"
        >
          พิมพ์ชุดฝึก (PDF: บทความ + ประมาณค่า + คำถาม + เฉลย)
        </button>
      </div>
    </PageFrame>
  );
}

/**
 * The whole sitting for the simulation: read → talk → approximation sheet →
 * 20 questions → read-time question. Reports the 20 questions; the sheet's
 * score is in extra.approxRight / approxTotal. Stays mounted afterwards and
 * shows the full review.
 */
export function MemoryPassagePart({ seed, mode, level, onFinish, onQuit }: PartProps) {
  const lv: Pro1Level = mode === 'practice' ? (level ?? 'normal') : 'normal';
  const sitting = useMemo(() => buildSitting(lv, seed), [lv, seed]);
  const [result, setResult] = useState<SittingResult | null>(null);
  const sent = useRef(false);
  const animate = !useReducedMotion() && mode !== 'simulation';
  const done = useCallback(
    (r: SittingResult) => {
      setResult(r);
      if (sent.current) return;
      sent.current = true;
      onFinish(memoryPartResult(sitting.set, sitting.approx, r));
    },
    [sitting, onFinish],
  );
  if (!result) {
    return (
      <MemorySitting
        set={sitting.set}
        approxItems={sitting.approx}
        mode={mode}
        badge={mode === 'simulation' ? 'จำลองสอบ' : undefined}
        onDone={done}
        onQuit={onQuit}
        quitLabel="← ออกจากการสอบ"
      />
    );
  }
  return (
    <div className="min-h-screen bg-bg text-text">
      <main className="mx-auto max-w-6xl px-3 md:px-8 py-6 space-y-6">
        <h2 className="font-display text-xl">Memory Passage — เฉลยบทความและคำถาม</h2>
        <MemoryReview set={sitting.set} answers={result.answers} />
        <h3 className="font-display text-lg">ประมาณค่าช่วงคั่น — เฉลย</h3>
        <ApproxReviewList items={sitting.approx} answers={result.approx.answers} animate={animate} />
      </main>
    </div>
  );
}
