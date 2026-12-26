// Exam mode for Polygon Assembly: a setup card and a timed sheet. Practice mode
// (one item at a time with instant feedback) lives in index.tsx, unchanged.

import clsx from 'clsx';
import type { AssemblyPuzzle, Difficulty } from './types';
import { PromptCard } from './PromptCard';
import { OptionCard } from './OptionCard';
import { EXAM_COUNTS, EXAM_K, EXAM_SEC_PER_ITEM } from './exam';
import { SeedBar, type UseSeed } from '@/shared/seed';
import { ResultBadge } from '@/shared/ResultMascot';
import { ExamResult, type ExamTally } from '@/shared/exam';
import { ExamAnswerTag, ExamSetupTime, ExamSheetNotice } from '../rotation-puzzle/examKit';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export function ExamSetup({
  difficulty,
  count,
  onCount,
  seedState,
  onStart,
  onReplay,
  onApplySeed,
}: {
  difficulty: Difficulty;
  count: number;
  onCount: (n: number) => void;
  seedState: UseSeed;
  onStart: () => void;
  onReplay: () => void;
  onApplySeed: () => void;
}) {
  const per = EXAM_SEC_PER_ITEM[difficulty];
  return (
    <div className="max-w-xl rounded-2xl border border-border bg-bg-card p-5 md:p-6">
      <h2 className="font-display text-xl font-medium text-text mb-1">จำลองสอบ · Exam sheet</h2>
      <p className="text-sm text-text-dim leading-relaxed mb-5">
        ทำทั้งชุดในหน้าเดียวภายในเวลาที่กำหนด เลือกชุดชิ้นส่วนที่ประกอบเป็นรูปเป้าหมายได้พอดี ไม่เฉลยจนกว่าจะส่ง
        — ใช้ระดับความยากและโหมด Mirror/Strict ที่เลือกไว้ด้านบน
      </p>
      <div className="space-y-5">
        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">จำนวนข้อ · Questions</label>
          <div role="radiogroup" aria-label="Questions" className="inline-flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {EXAM_COUNTS.map((c) => (
              <button
                key={c}
                role="radio"
                aria-checked={count === c}
                onClick={() => onCount(c)}
                className={clsx(
                  'px-3 py-1.5 rounded-lg text-xs font-mono transition',
                  count === c ? 'bg-accent text-bg' : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
                )}
              >
                {c}
              </button>
            ))}
          </div>
          <ExamSetupTime totalSec={count * per} perItem={`${per} วินาที/ข้อ × ${count} ข้อ`} />
        </div>
        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">
            Seed <span className="text-text-dim/50">— ใส่เลขเดิมเพื่อทำชุดเดิม</span>
          </label>
          <SeedBar
            seed={seedState.seed}
            draft={seedState.draft}
            draftValid={seedState.draftValid}
            onDraftChange={seedState.setDraft}
            onApply={onApplySeed}
            onNew={onStart}
            onReplay={onReplay}
          />
        </div>
      </div>
      <button
        onClick={onStart}
        className="mt-6 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold transition"
      >
        เริ่มจำลองสอบ · Start →
      </button>
    </div>
  );
}

export function ExamSheet({
  items,
  answers,
  submitted,
  tally,
  limitSec,
  elapsedSec,
  reduced,
  onPick,
  onClear,
  onSubmit,
  onExit,
  onReplay,
}: {
  items: AssemblyPuzzle[];
  answers: Array<number | null>;
  submitted: boolean;
  tally: ExamTally;
  limitSec: number;
  elapsedSec: number;
  reduced: boolean;
  onPick: (q: number, c: number) => void;
  onClear: (q: number) => void;
  onSubmit: () => void;
  onExit: () => void;
  onReplay: () => void;
}) {
  const total = items.length;
  const answered = answers.filter((a) => a !== null).length;
  return (
    <>
      <div className="mb-8 max-w-4xl mx-auto">
        {submitted ? (
          <ExamResult tally={tally} elapsedSec={elapsedSec} />
        ) : (
          <ExamSheetNotice limitSec={limitSec} k={EXAM_K} />
        )}
      </div>

      <div className="flex flex-col gap-12 pb-28">
        {items.map((pz, q) => {
          const pick = answers[q] ?? null;
          return (
            <section key={q} id={`q-${q}`} className="flex flex-col items-center gap-5 scroll-mt-24">
              <div className="w-full flex items-center justify-between gap-3">
                <div className="font-mono text-xs text-text-dim">
                  ข้อ <span className="text-text">{q + 1}</span> / {total}
                </div>
                {submitted ? (
                  <div
                    className={clsx(
                      'flex items-center gap-2 font-mono text-[11px]',
                      pick === pz.correctIndex ? 'text-correct' : pick === null ? 'text-text-dim' : 'text-wrong',
                    )}
                  >
                    {pick === null ? 'เว้นว่าง' : pick === pz.correctIndex ? 'ถูก' : `ผิด (ตอบ ${LETTERS[pick]})`}
                    <span className="text-text-dim">· เฉลย {LETTERS[pz.correctIndex]}</span>
                  </div>
                ) : (
                  <ExamAnswerTag label={pick !== null ? LETTERS[pick]! : null} onClear={() => onClear(q)} />
                )}
              </div>
              <PromptCard puzzle={pz} />
              <div className="w-full">
                <div className="overflow-x-auto pb-3 -mx-4 px-4 md:-mx-8 md:px-8">
                <div className="flex flex-row flex-nowrap gap-3 md:gap-4" style={{ justifyContent: 'safe center' }}>
                  {pz.options.map((option, i) => (
                    <OptionCard
                      key={`${q}-${i}`}
                      option={option}
                      letter={LETTERS[i]!}
                      index={i}
                      focused={false}
                      selected={pick === i}
                      isCorrect={pz.correctIndex === i}
                      phase={submitted ? 'revealed' : 'answering'}
                      target={pz.target.polygon}
                      stage={pz.stage}
                      reduced={reduced}
                      onPick={() => onPick(q, i)}
                      onFocus={() => {}}
                    />
                  ))}
                </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <div className="fixed bottom-0 inset-x-0 z-20 border-t border-border bg-bg">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
          <button
            onClick={onExit}
            className="px-3 py-2 rounded-lg font-mono text-[11px] text-text-dim hover:text-text hover:bg-bg-card-hover border border-border shrink-0"
          >
            ← {submitted ? 'ชุดใหม่' : 'เลิก'}
          </button>
          {submitted ? (
            <>
              <div className="font-mono text-xs flex items-center gap-2 min-w-0">
                <ResultBadge correct={tally.right} total={Math.max(1, total)} size={30} showLine={false} />
                <span className="tabular-nums">
                  <span className="text-text">{tally.right}</span>
                  <span className="text-text-dim/60">/{total}</span>
                </span>
              </div>
              <button
                onClick={onReplay}
                className="px-4 py-2 rounded-lg font-mono text-xs border border-accent/40 text-accent hover:bg-accent/10 transition shrink-0"
              >
                ทำชุดนี้ซ้ำ
              </button>
            </>
          ) : (
            <>
              <div className="font-mono text-xs text-text-dim text-center">
                ตอบแล้ว <span className="text-text tabular-nums">{answered}</span>
                <span className="text-text-dim/60">/{total}</span>
                <span className="hidden sm:inline"> · เว้นว่าง {total - answered}</span>
              </div>
              <button onClick={onSubmit} className="px-4 py-2 rounded-lg font-mono text-xs bg-accent text-bg transition shrink-0">
                ส่งคำตอบ
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
