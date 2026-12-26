import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import type { Difficulty, DifficultyOrMixed, Puzzle, Settings, SheetResult } from './types';
import { DifficultyBadge } from './DifficultyBadge';
import { BlockFigure, type Highlight } from './BlockFigure';
import { Block3DViewer } from './Block3DViewer';
import { HowToPlay } from './HowToPlay';
import { answerOf, examSeconds, sessionItems, signatureOf, targetsOf } from './generate';
import { LEVEL_SPEC, MAX_ANSWER } from './generate/difficulty';
import { KIND_TH, contactRows } from './generate/orbit';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { formatDuration, useTimer } from '@/rotation-puzzle/hooks/useTimer';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { ResultHeader } from '@/shared/ResultMascot';
import { reportResult } from '@/shared/progress';
import { ExamModeToggle, ExamResult, fmtClock, tallyAnswers, useExamClock, type PracticeMode } from '@/shared/exam';
import { exportBlockTouchingPdf } from './exportPdf';

const TEST_ID = 'block-touching';
const COUNT_PRESETS = [5, 10, 20, 30] as const;

type Phase = 'setup' | 'loading' | 'sheet' | 'summary';
type Answers = Record<number, Record<string, number | null>>;

type Props = { onHome?: () => void };

/** Each target brick scores on its own. */
function gradePuzzle(puzzle: Puzzle, sel: Record<string, number | null>): SheetResult {
  const perLabel: Record<string, boolean> = {};
  let correctBlocks = 0;
  let answeredBlocks = 0;
  const targets = targetsOf(puzzle);
  for (const b of targets) {
    const v = sel[b.label];
    if (v !== null && v !== undefined) answeredBlocks++;
    const ok = v === answerOf(b);
    perLabel[b.label] = ok;
    if (ok) correctBlocks++;
  }
  return { puzzle, selected: sel, perLabel, correctBlocks, answeredBlocks, totalBlocks: targets.length };
}

export function BlockTouchingPuzzle({ onHome }: Props = {}) {
  const [settings, setSettings] = useLocalStorage<Settings>('blockTouching:settings', {
    count: 10,
    difficulty: 'mixed',
    mode: 'practice',
  });
  const mode: PracticeMode = settings.mode ?? 'practice';
  const history = useSignatureHistory('blockTouching:sigHistory', { max: 150 });
  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        candidates: 3,
        previewSignatures: (s) => {
          const out: string[] = [];
          for (const p of sessionItems({ ...settings, count: Math.min(settings.count, 2) }, s)) out.push(signatureOf(p));
          return out;
        },
      }).seed,
    [history.recent, settings],
  );
  const seedState = useSeed('blockTouching:lastSeed', undefined, { pickSeed });
  const seed = seedState.seed;

  const [phase, setPhase] = useState<Phase>('setup');
  const [progress, setProgress] = useState(0);
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);
  const [answers, setAnswers] = useState<Answers>({});
  /** Practice: figures checked one by one. */
  const [checked, setChecked] = useState<ReadonlySet<number>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const [sheetMode, setSheetMode] = useState<PracticeMode>(mode);
  const [showHelp, setShowHelp] = useState(false);
  const genToken = useRef(0);

  const running = phase === 'sheet' && !submitted;
  const { elapsed, reset: resetTimer } = useTimer(running);

  const results = useMemo<SheetResult[]>(
    () => puzzles.map((p, i) => gradePuzzle(p, answers[i] ?? {})),
    [puzzles, answers],
  );
  const score = results.reduce((n, r) => n + r.correctBlocks, 0);
  const total = results.reduce((n, r) => n + r.totalBlocks, 0);

  const submit = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);
    // Report every figure not already reported by a per-figure check.
    let c = 0;
    let t = 0;
    results.forEach((r, i) => {
      if (checked.has(i)) return;
      c += r.correctBlocks;
      t += r.totalBlocks;
    });
    reportResult(TEST_ID, c, t);
  }, [submitted, results, checked]);

  const examLimit = useMemo(() => (sheetMode === 'exam' ? examSeconds(puzzles) : null), [sheetMode, puzzles]);
  const clock = useExamClock(examLimit, running && sheetMode === 'exam', submit);

  const launch = useCallback(
    (useSeedValue: number) => {
      seedState.commit(useSeedValue);
      const token = ++genToken.current;
      setPhase('loading');
      setProgress(0);
      setPuzzles([]);
      setAnswers({});
      setChecked(new Set());
      setSubmitted(false);
      setSheetMode(mode);
      const it = sessionItems(settings, useSeedValue);
      const built: Puzzle[] = [];
      // Build a few items per tick so a long sheet never freezes the page.
      const step = () => {
        if (genToken.current !== token) return;
        const t0 = performance.now();
        for (;;) {
          const n = it.next();
          if (n.done) {
            history.add(built.map(signatureOf));
            setPuzzles(built);
            resetTimer();
            setPhase('sheet');
            window.scrollTo?.({ top: 0 });
            return;
          }
          built.push(n.value);
          if (performance.now() - t0 > 40) break;
        }
        setProgress(built.length);
        window.setTimeout(step, 0);
      };
      window.setTimeout(step, 0);
    },
    [settings, mode, resetTimer, seedState, history],
  );

  useEffect(() => () => void (genToken.current += 1), []);

  const startSession = useCallback(() => launch(seedState.fresh()), [launch, seedState]);
  const replaySet = useCallback(() => launch(seed), [launch, seed]);
  const applyTypedSeed = useCallback(() => {
    const n = seedState.applyDraft();
    if (n !== null) launch(n);
  }, [seedState, launch]);

  const setAnswer = useCallback(
    (qIdx: number, label: string, value: number | null) => {
      if (submitted || checked.has(qIdx)) return;
      setAnswers((prev) => ({ ...prev, [qIdx]: { ...(prev[qIdx] ?? {}), [label]: value } }));
    },
    [submitted, checked],
  );

  const checkOne = useCallback(
    (qIdx: number) => {
      if (submitted || checked.has(qIdx) || sheetMode !== 'practice') return;
      const r = results[qIdx];
      if (!r) return;
      setChecked((prev) => new Set(prev).add(qIdx));
      reportResult(TEST_ID, r.correctBlocks, r.totalBlocks);
    },
    [submitted, checked, sheetMode, results],
  );

  const backToSetup = useCallback(() => {
    genToken.current += 1;
    setPhase('setup');
    setPuzzles([]);
    setAnswers({});
    setChecked(new Set());
    setSubmitted(false);
  }, []);

  const answeredCount = results.reduce((n, r) => n + r.answeredBlocks, 0);
  const isExam = sheetMode === 'exam';

  return (
    <div className="min-h-full bg-instrument">
      <HowToPlay open={showHelp} onClose={() => setShowHelp(false)} />

      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 flex items-center gap-4">
          {onHome ? (
            <button
              onClick={onHome}
              aria-label="Back to home"
              className="group flex items-center gap-3 rounded-md px-1 -mx-1 hover:bg-bg-card-hover transition"
            >
              <LogoMark />
              <div className="font-mono text-xs first-letter:uppercase text-text-dim leading-tight text-left">
                <div className="group-hover:text-text">Block Touching</div>
                <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>
              </div>
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <LogoMark />
              <div className="font-mono text-xs first-letter:uppercase text-text-dim leading-tight">
                <div>Block Touching</div>
                <div className="text-[11px] text-text-dim/70">Aptitude Practice</div>
              </div>
            </div>
          )}
          <div className="ml-auto flex items-center gap-2 md:gap-4 font-mono text-xs">
            {phase === 'sheet' && submitted && (
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
                <span className="text-text-dim/70">คะแนน</span>
                <span className="text-text tabular-nums">
                  {score}
                  <span className="text-text-dim/60">/{total}</span>
                </span>
              </div>
            )}
            {phase === 'sheet' && !submitted && isExam && clock.remaining !== null && (
              <div
                className={clsx(
                  'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border bg-bg-card',
                  clock.remaining < 30 ? 'border-wrong/50 text-wrong' : 'border-border text-text',
                )}
                aria-label="Time left"
              >
                <span className="text-text-dim/70">เหลือ</span>
                <span className="tabular-nums">{fmtClock(clock.remaining)}</span>
              </div>
            )}
            {phase === 'sheet' && !isExam && (
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
                <span className="text-text-dim/70">เวลา</span>
                <span className="text-text tabular-nums">{formatDuration(elapsed)}</span>
              </div>
            )}
            <button
              onClick={() => setShowHelp(true)}
              aria-label="How to play"
              className="px-2.5 py-1.5 rounded-md border border-border bg-bg-card hover:bg-bg-card-hover text-text-dim hover:text-text"
            >
              ?
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 md:px-8 py-6 md:py-10">
        {phase === 'setup' && (
          <SetupScreen
            settings={settings}
            onChange={setSettings}
            onStart={startSession}
            seedState={seedState}
            onApplySeed={applyTypedSeed}
            onReplay={replaySet}
          />
        )}

        {phase === 'loading' && (
          <div className="max-w-md mx-auto rounded-2xl border border-border bg-bg-card p-6 text-center">
            <div className="text-sm text-text mb-3">กำลังจัดกองบล็อก… (Building piles)</div>
            <div className="h-2 rounded-full bg-bg overflow-hidden border border-border">
              <div
                className="h-full bg-accent transition-[width]"
                style={{ width: `${Math.round((progress / Math.max(1, settings.count)) * 100)}%` }}
              />
            </div>
            <div className="mt-2 font-mono text-xs text-text-dim tabular-nums">
              {progress}/{settings.count}
            </div>
          </div>
        )}

        {phase === 'sheet' && (
          <SheetScreen
            results={results}
            answers={answers}
            checked={checked}
            submitted={submitted}
            exam={isExam}
            answeredCount={answeredCount}
            score={score}
            total={total}
            seed={seed}
            onSetAnswer={setAnswer}
            onCheck={checkOne}
            onSubmit={submit}
            onEndSession={backToSetup}
            onViewSummary={() => setPhase('summary')}
          />
        )}

        {phase === 'summary' && (
          <SummaryScreen
            results={results}
            exam={isExam}
            elapsedSec={isExam ? clock.elapsed : elapsed / 1000}
            seed={seed}
            onBack={() => setPhase('sheet')}
            onReplay={replaySet}
            onAgain={() => setPhase('setup')}
          />
        )}
      </main>
    </div>
  );
}

// ---- Setup ----

const DIFFICULTY_HINT: Record<DifficultyOrMixed, string> = {
  easy: `${LEVEL_SPEC.easy.bricks[0]}–${LEVEL_SPEC.easy.bricks[1]} ก้อน · 1–2 ชั้น · ถาม ${LEVEL_SPEC.easy.targets} ก้อนต่อรูป`,
  normal: `${LEVEL_SPEC.normal.bricks[0]}–${LEVEL_SPEC.normal.bricks[1]} ก้อน · 3 ชั้น · ถาม ${LEVEL_SPEC.normal.targets} ก้อนต่อรูป`,
  hard: `${LEVEL_SPEC.hard.bricks[0]}–${LEVEL_SPEC.hard.bricks[1]} ก้อน · 4 ชั้นแบบขั้นบันได · ถาม ${LEVEL_SPEC.hard.targets} ก้อนต่อรูป`,
  mixed: 'แต่ละรูปสุ่มระดับ ง่าย / กลาง / ยาก',
};

function SetupScreen({
  settings,
  onChange,
  onStart,
  seedState,
  onApplySeed,
  onReplay,
}: {
  settings: Settings;
  onChange: (s: Settings) => void;
  onStart: () => void;
  seedState: UseSeed;
  onApplySeed: () => void;
  onReplay: () => void;
}) {
  const difficulties: Array<{ value: DifficultyOrMixed; label: string }> = [
    { value: 'easy', label: 'Easy' },
    { value: 'normal', label: 'Normal' },
    { value: 'hard', label: 'Hard' },
    { value: 'mixed', label: 'Mixed' },
  ];
  const mode = settings.mode ?? 'practice';

  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <h2 className="font-display text-2xl font-medium text-text mb-1">Block Touching</h2>
      <p className="text-text-dim text-sm mb-1">บล็อกสัมผัส · How many blocks touch block X?</p>
      <p className="text-text-dim text-sm mb-6 leading-relaxed">
        กองบล็อกขนาดเท่ากันทุกก้อน (3×1×1) วางซ้อนแบบกองฟืน ตอบว่าบล็อกที่มีตัวอักษร
        <span className="text-text"> สัมผัสบล็อกอื่นกี่ก้อน</span> — นับเฉพาะที่แนบกันแบบหน้าชนหน้า
        แตะกันแค่ขอบหรือมุมไม่นับ อย่าลืมก้อนที่รองอยู่ข้างล่างและก้อนที่ชิดอยู่ด้านหลัง
      </p>

      <div className="space-y-5">
        <div>
          <label className="block font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">โหมด · Mode</label>
          <ExamModeToggle value={mode} onChange={(m) => onChange({ ...settings, mode: m })} freeEntry />
          {mode === 'exam' && (
            <p className="mt-1.5 text-[11px] text-text-dim/80">
              เวลาจำลอง {LEVEL_SPEC.easy.examSecPerTarget}/{LEVEL_SPEC.normal.examSecPerTarget}/
              {LEVEL_SPEC.hard.examSecPerTarget} วินาทีต่อก้อน (ง่าย/กลาง/ยาก) — เป็นค่าประมาณเพื่อการฝึก
              ไม่ใช่เวลาทางการของ SIAP
            </p>
          )}
        </div>

        <div>
          <label className="block font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">
            ระดับ · Difficulty
          </label>
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {difficulties.map((d) => {
              const active = settings.difficulty === d.value;
              return (
                <button
                  key={d.value}
                  onClick={() => onChange({ ...settings, difficulty: d.value })}
                  aria-pressed={active}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs first-letter:uppercase font-mono transition',
                    active ? 'bg-accent text-bg' : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
                  )}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-text-dim/80">{DIFFICULTY_HINT[settings.difficulty]}</p>
        </div>

        <div>
          <label className="block font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">
            จำนวนรูป · Figures
          </label>
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {COUNT_PRESETS.map((c) => {
              const active = settings.count === c;
              return (
                <button
                  key={c}
                  onClick={() => onChange({ ...settings, count: c })}
                  aria-pressed={active}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs font-mono transition',
                    active ? 'bg-accent text-bg' : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
                  )}
                >
                  {c}
                </button>
              );
            })}
            <div className="flex items-center gap-2 px-2 py-1">
              <span className="text-[11px] text-text-dim font-mono">กำหนดเอง:</span>
              <input
                type="number"
                min={1}
                max={50}
                value={settings.count}
                onChange={(e) => {
                  const n = Math.max(1, Math.min(50, Number(e.target.value) || 1));
                  onChange({ ...settings, count: n });
                }}
                className="w-16 px-2 py-1 rounded-md border border-border bg-bg-card text-text font-mono text-xs tabular-nums focus:outline-none focus:border-accent"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <label className="block font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">
          Seed <span className="text-text-dim/50 normal-case tracking-normal">— วางเลขเดิมเพื่อเล่นชุดเดิมซ้ำ</span>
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

      <button
        onClick={onStart}
        className="mt-7 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold transition"
      >
        เริ่ม · Start →
      </button>
    </div>
  );
}

// ---- Sheet ----

function SheetScreen({
  results,
  answers,
  checked,
  submitted,
  exam,
  answeredCount,
  score,
  total,
  seed,
  onSetAnswer,
  onCheck,
  onSubmit,
  onEndSession,
  onViewSummary,
}: {
  results: SheetResult[];
  answers: Answers;
  checked: ReadonlySet<number>;
  submitted: boolean;
  exam: boolean;
  answeredCount: number;
  score: number;
  total: number;
  seed: number;
  onSetAnswer: (qIdx: number, label: string, value: number | null) => void;
  onCheck: (qIdx: number) => void;
  onSubmit: () => void;
  onEndSession: () => void;
  onViewSummary: () => void;
}) {
  const scorePct = total > 0 ? Math.round((score / total) * 100) : 0;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-text-dim/80">
        <span>
          Seed <span className="text-text-dim">#{seed}</span>
        </span>
        {exam && !submitted && (
          <span className="rounded px-1.5 py-0.5 bg-accent/10 text-accent">จำลองสอบ: ไม่เฉลยจนกว่าจะส่ง · เว้นว่างได้</span>
        )}
      </div>
      <div className="mb-6 rounded-xl border border-border bg-bg-card px-4 py-3 text-[13px] text-text-dim leading-relaxed">
        <span className="text-text font-semibold">บล็อกที่มีตัวอักษรสัมผัสบล็อกอื่นกี่ก้อน?</span> นับก้อนที่แนบกันแบบหน้าชนหน้า
        (ไม่นับแค่ขอบหรือมุม) · กติกา: ทุกก้อนขนาดเท่ากัน (3×1×1) · ทุกก้อนมองเห็นอย่างน้อยบางส่วน ·
        ทุกก้อนวางบนพื้นหรือบนก้อนอื่นเต็มทั้งก้อน ไม่ลอย · ชั้นเดียวกันวางขนานกัน แต่ละชั้นวางขวางชั้นล่าง
      </div>
      <div className="flex flex-col gap-12 pb-28">
        {results.map((r, i) => (
          <QuestionBlock
            key={r.puzzle.id}
            index={i}
            total={results.length}
            result={r}
            answer={answers[i] ?? {}}
            revealed={submitted || checked.has(i)}
            canCheck={!exam && !submitted && !checked.has(i)}
            onSetAnswer={(label, value) => onSetAnswer(i, label, value)}
            onCheck={() => onCheck(i)}
          />
        ))}
      </div>

      <div className="fixed bottom-0 inset-x-0 z-20 border-t border-border bg-bg">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={onEndSession}
              className="px-3 py-2 rounded-lg font-mono text-[11px] text-text-dim hover:text-text hover:bg-bg-card-hover border border-border"
            >
              {submitted ? '← ชุดใหม่' : '← ออก'}
            </button>
            <button
              onClick={() => exportBlockTouchingPdf(results.map((r) => r.puzzle))}
              disabled={results.length === 0}
              className="hidden sm:inline-block px-4 py-2 rounded-lg font-mono text-xs border border-accent/40 text-accent hover:bg-accent/10 disabled:opacity-30 transition"
            >
              Export PDF
            </button>
          </div>
          {submitted ? (
            <>
              <div className="font-mono text-xs text-text-dim">
                คะแนน{' '}
                <span className="text-text tabular-nums">
                  {score}
                  <span className="text-text-dim/60">/{total}</span>
                </span>{' '}
                <span className="text-accent tabular-nums">({scorePct}%)</span>
              </div>
              <button
                onClick={onViewSummary}
                className="px-4 py-2 rounded-lg font-mono text-xs bg-accent text-bg transition shrink-0"
              >
                สรุปผล →
              </button>
            </>
          ) : (
            <>
              <div className="font-mono text-xs text-text-dim">
                ตอบแล้ว <span className="text-text tabular-nums">{answeredCount}</span>
                <span className="text-text-dim/60">/{total}</span>
              </div>
              <button
                onClick={onSubmit}
                className="px-4 py-2 rounded-lg font-mono text-xs bg-accent text-bg transition shrink-0"
              >
                ส่งคำตอบ · Submit
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function QuestionBlock({
  index,
  total,
  result,
  answer,
  revealed,
  canCheck,
  onSetAnswer,
  onCheck,
}: {
  index: number;
  total: number;
  result: SheetResult;
  answer: Record<string, number | null>;
  revealed: boolean;
  canCheck: boolean;
  onSetAnswer: (label: string, value: number | null) => void;
  onCheck: () => void;
}) {
  const { puzzle } = result;
  const targets = targetsOf(puzzle);
  const [show3D, setShow3D] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const focusBrick = targets.find((t) => t.id === focus) ?? null;
  const highlight: Highlight = useMemo(
    () => (revealed && focusBrick ? { target: focusBrick.id, touching: new Set(focusBrick.touching) } : null),
    [revealed, focusBrick],
  );
  const tall = puzzle.difficulty === 'hard';

  return (
    <section id={`q-${index}`} data-pdf-q={index} className="flex flex-col gap-3 scroll-mt-24">
      {revealed && (
        <Block3DViewer
          open={show3D}
          puzzle={puzzle}
          targetId={focus ?? targets[0]!.id}
          onTargetChange={setFocus}
          onClose={() => setShow3D(false)}
        />
      )}
      <div className="flex items-center justify-between gap-3">
        <div className="font-mono text-xs text-text-dim">
          รูปที่ <span className="text-text">{index + 1}</span> / {total}
        </div>
        {revealed && <DifficultyBadge difficulty={puzzle.difficulty} />}
      </div>

      <div className="grid md:grid-cols-[1fr_minmax(0,17rem)] gap-4 items-stretch">
        <div className="relative rounded-2xl border-2 border-accent/30 bg-bg-card p-2 md:p-3">
          {revealed && (
            <button
              onClick={() => setShow3D(true)}
              className="absolute top-2 right-2 z-10 px-2.5 py-1.5 rounded-md border border-border bg-bg-card hover:bg-bg-card-hover text-text-dim hover:text-text font-mono text-[11px] transition"
            >
              ดู 3 มิติ
            </button>
          )}
          <div className={clsx('w-full flex items-center justify-center', tall ? 'h-72 md:h-[26rem]' : 'h-64 md:h-80')}>
            <BlockFigure
              puzzle={puzzle}
              reveal={revealed}
              perLabel={revealed ? result.perLabel : undefined}
              highlight={highlight}
              onPickTarget={(id) => setFocus((f) => (f === id ? null : id))}
              className="w-full h-full"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-bg-card p-3 md:p-4">
          <div className="text-[12px] text-text-dim mb-2">
            สัมผัสกี่ก้อน? <span className="text-text-dim/70">(0–{MAX_ANSWER})</span>
          </div>
          <div className="flex flex-col gap-2">
            {targets.map((b) => {
              const value = answer[b.label] ?? null;
              const ok = result.perLabel[b.label];
              const isFocus = focus === b.id;
              return (
                <div key={b.label}>
                  <div
                    className={clsx(
                      'flex items-center gap-2 rounded-lg border px-2 py-1.5',
                      revealed
                        ? ok
                          ? 'border-correct/40 bg-correct/5'
                          : 'border-wrong/40 bg-wrong/5'
                        : 'border-border bg-bg/40',
                    )}
                  >
                    <span className="inline-flex w-7 h-7 items-center justify-center rounded-full border-2 border-text bg-bg-card font-mono text-sm font-bold text-text">
                      {b.label}
                    </span>
                    {revealed ? (
                      <>
                        <div className="flex items-center gap-1.5 font-mono text-sm">
                          <span className={clsx('tabular-nums', ok ? 'text-correct' : 'text-wrong')}>{value ?? '—'}</span>
                          {!ok && (
                            <span className="text-text-dim">
                              → <span className="text-correct tabular-nums font-semibold">{answerOf(b)}</span>
                            </span>
                          )}
                          <span className={ok ? 'text-correct' : 'text-wrong'}>{ok ? '✓' : '✗'}</span>
                        </div>
                        <button
                          onClick={() => setFocus(isFocus ? null : b.id)}
                          aria-pressed={isFocus}
                          className={clsx(
                            'ml-auto px-2 py-1 rounded-md border text-[11px] transition',
                            isFocus ? 'border-accent bg-accent/10 text-accent' : 'border-border text-text-dim hover:text-text',
                          )}
                        >
                          {isFocus ? 'ซ่อน' : 'ดูก้อนที่แตะ'}
                        </button>
                      </>
                    ) : (
                      <input
                        type="number"
                        min={0}
                        max={MAX_ANSWER}
                        inputMode="numeric"
                        aria-label={`Blocks touching ${b.label}`}
                        value={value ?? ''}
                        onChange={(e) => {
                          const raw = e.target.value;
                          if (raw === '') return onSetAnswer(b.label, null);
                          const n = Math.max(0, Math.min(MAX_ANSWER, Math.floor(Number(raw))));
                          onSetAnswer(b.label, Number.isFinite(n) ? n : null);
                        }}
                        className="w-16 px-2 py-1 rounded-md border border-border bg-bg text-text font-mono text-base tabular-nums focus:outline-none focus:border-accent"
                      />
                    )}
                  </div>
                  {revealed && isFocus && <ContactList puzzle={puzzle} targetId={b.id} />}
                </div>
              );
            })}
          </div>
          {canCheck && (
            <button
              onClick={onCheck}
              className="mt-3 w-full px-3 py-2 rounded-lg border border-accent/40 text-accent hover:bg-accent/10 font-mono text-xs transition"
            >
              ตรวจรูปนี้ · Check
            </button>
          )}
          {revealed && (
            <p className="mt-3 text-[11px] text-text-dim/80 leading-snug">
              กด “ดูก้อนที่แตะ” หรือแตะตัวอักษรบนรูป: สีฟ้าคือก้อนที่ถาม สีส้มคือก้อนที่แตะกัน
              เลขบนก้อนอื่นใช้อ้างอิง · “ดู 3 มิติ” หมุนดูด้านหลังและด้านล่างได้
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/** Review: the bricks a target touches, where each one is, and which you cannot see. */
function ContactList({ puzzle, targetId }: { puzzle: Puzzle; targetId: number }) {
  const target = puzzle.bricks.find((b) => b.id === targetId)!;
  const rows = contactRows(puzzle, target);
  const hidden = rows.filter((r) => r.hidden).length;
  return (
    <div className="mt-1.5 mb-1 ml-2 pl-3 border-l-2 border-accent-warm/40 text-[12px] text-text-dim space-y-0.5">
      {rows.map((r) => (
        <div key={r.other.id} className="flex items-center gap-2">
          <span className="font-mono font-semibold text-text w-5 text-center">{r.other.label}</span>
          <span>{KIND_TH[r.kind]}</span>
          {r.hidden && <span className="text-accent-warm">· มองไม่เห็นในรูป</span>}
        </div>
      ))}
      <div className="pt-0.5 text-text-dim/80">
        รวม {rows.length} ก้อน{hidden > 0 ? ` (ซ่อนอยู่ ${hidden} — ด้านล่างหรือด้านหลัง)` : ''}
      </div>
    </div>
  );
}

// ---- Summary ----

function SummaryScreen({
  results,
  exam,
  elapsedSec,
  seed,
  onBack,
  onReplay,
  onAgain,
}: {
  results: SheetResult[];
  exam: boolean;
  elapsedSec: number;
  seed: number;
  onBack: () => void;
  onReplay: () => void;
  onAgain: () => void;
}) {
  const total = results.reduce((n, r) => n + r.totalBlocks, 0);
  const correct = results.reduce((n, r) => n + r.correctBlocks, 0);
  const attempted = results.reduce((n, r) => n + r.answeredBlocks, 0);
  const accuracyPct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  const figuresAllRight = results.filter((r) => r.correctBlocks === r.totalBlocks).length;

  // Exam tally per target brick (free entry: no guessing penalty).
  const flat: Array<{ value: number | null; answer: number }> = results.flatMap((r) =>
    targetsOf(r.puzzle).map((b) => ({ value: r.selected[b.label] ?? null, answer: answerOf(b) })),
  );
  const tally = tallyAnswers(
    flat.map((f) => f.value),
    (v, i) => v === flat[i]!.answer,
    Infinity,
  );

  const byDifficulty: Record<Difficulty, { correct: number; total: number }> = {
    easy: { correct: 0, total: 0 },
    normal: { correct: 0, total: 0 },
    hard: { correct: 0, total: 0 },
  };
  for (const r of results) {
    byDifficulty[r.puzzle.difficulty].total += r.totalBlocks;
    byDifficulty[r.puzzle.difficulty].correct += r.correctBlocks;
  }
  // Which contacts were missed most: hidden (back/bottom) ones?
  let under = 0;
  let over = 0;
  for (const f of flat) {
    if (f.value === null) continue;
    if (f.value < f.answer) under++;
    else if (f.value > f.answer) over++;
  }

  return (
    <div className="max-w-2xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <ResultHeader correct={correct} total={total} className="mb-4" />
      <p className="text-text-dim text-sm mb-5">
        ถูก {correct} จาก {total} ก้อน ({figuresAllRight} จาก {results.length} รูปถูกทุกก้อน) · เวลา{' '}
        {formatDuration(elapsedSec * 1000)}
      </p>

      {exam ? (
        <div className="mb-5">
          <ExamResult tally={tally} elapsedSec={elapsedSec} />
        </div>
      ) : (
        <div className="rounded-xl border border-accent/30 bg-accent/5 p-4 mb-5 grid grid-cols-2 gap-4">
          <div>
            <div className="text-[11px] text-text-dim mb-1">ความแม่น (ข้อที่ตอบ)</div>
            <div className="flex items-baseline gap-2">
              <div className="font-display text-4xl text-text tabular-nums">{accuracyPct}%</div>
              <div className="text-text-dim text-sm tabular-nums">
                {correct}/{attempted}
              </div>
            </div>
          </div>
          <div>
            <div className="text-[11px] text-text-dim mb-1">คะแนน</div>
            <div className="flex items-baseline gap-2">
              <div className="font-display text-4xl text-text tabular-nums">
                {total > 0 ? Math.round((correct / total) * 100) : 0}%
              </div>
              <div className="text-text-dim text-sm tabular-nums">
                {correct}/{total}
              </div>
            </div>
          </div>
        </div>
      )}

      {under + over > 0 && (
        <p className="mb-5 text-[13px] text-text-dim leading-relaxed">
          ตอบน้อยไป {under} ครั้ง · ตอบมากไป {over} ครั้ง
          {under > over
            ? ' — มักลืมก้อนที่มองไม่เห็น: ก้อนที่รองอยู่ข้างล่างและก้อนที่ชิดด้านหลัง'
            : over > under
              ? ' — ระวังนับก้อนที่แตะแค่ขอบหรือมุม ซึ่งไม่นับ'
              : ''}
        </p>
      )}

      <div className="space-y-2 mb-6">
        <div className="text-[11px] text-text-dim mb-1">แยกตามระดับ</div>
        {(Object.entries(byDifficulty) as Array<[Difficulty, { correct: number; total: number }]>).map(([d, s]) =>
          s.total === 0 ? null : (
            <div key={d} className="flex items-center justify-between gap-3 rounded-md border border-border bg-bg/30 px-3 py-2">
              <DifficultyBadge difficulty={d} />
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-text tabular-nums">
                  {s.correct}
                  <span className="text-text-dim/60">/{s.total}</span>
                </span>
                <span className="text-accent tabular-nums w-10 text-right">{Math.round((s.correct / s.total) * 100)}%</span>
              </div>
            </div>
          ),
        )}
      </div>

      <div className="mb-6 font-mono text-[11px] text-text-dim/70">
        Seed <span className="text-text-dim">#{seed}</span> <span className="text-text-dim/50">— เล่นชุดนี้ซ้ำได้</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={onBack}
          className="sm:w-auto px-4 py-3 rounded-xl border border-border text-text-dim hover:text-text hover:bg-bg-card-hover font-mono text-sm transition"
        >
          ← ดูเฉลย
        </button>
        <button
          onClick={onReplay}
          className="sm:w-auto px-4 py-3 rounded-xl border border-accent/40 text-accent hover:bg-accent/10 font-mono text-sm transition"
        >
          เล่นชุดนี้ซ้ำ
        </button>
        <button
          onClick={onAgain}
          className="flex-1 px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold transition"
        >
          ชุดใหม่
        </button>
      </div>
    </div>
  );
}

export default BlockTouchingPuzzle;
