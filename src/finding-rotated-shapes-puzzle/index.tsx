import { useCallback, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import clsx from 'clsx';
import type { Difficulty, Puzzle, Settings } from './types';
import { CandidateCard } from './CandidateCard';
import { ShapeFigure } from './ShapeFigure';
import { RowReview } from './Review';
import { HowToPlay } from './HowToPlay';
import { drawnOutline, generateSession, levelOf } from './generate';
import { place } from './generate/fit';
import { DIFFICULTY_HINT, LEVELS } from './difficulty';
import { EMPTY_TALLY, outcomeOf, rowTally, sheetTally, type Tally } from './score';
import { ExamClockChip, ExamNotice, ExamTimeHint, TallyResult, confirmUntouched, examLimitSec } from './exam';
import { exportFindingRotatedPdf } from './exportPdf';
import { DifficultyChips } from '@/rotation-puzzle/DifficultyChips';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { formatDuration, useTimer } from '@/rotation-puzzle/hooks/useTimer';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { LogoMark } from '@/shared/LogoMark';
import { ResultHeader } from '@/shared/ResultMascot';
import { reportResult } from '@/shared/progress';
import { ExamModeToggle, fmtClock, type PracticeMode } from '@/shared/exam';

const TEST_ID = 'finding-rotated-shapes';
const COUNT_PRESETS = [5, 10, 15, 20] as const;
const MAX_ROWS = 40;
const DEFAULT_SETTINGS = { count: 10, difficulty: 'medium', mode: 'practice' } as const;

type Phase = 'setup' | 'sheet' | 'summary';
type Run = { difficulty: Difficulty; mode: PracticeMode; limitSec: number };

/**
 * Settings from localStorage may be from an older version (count = items of
 * the old pick-one format, no mode) or hand-edited: keep what is valid,
 * fall back for the rest, ignore unknown fields.
 */
export function normaliseSettings(raw: unknown): Required<Settings> {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const n = Math.round(Number(s.count));
  return {
    count: Number.isFinite(n) && n >= 1 ? Math.min(MAX_ROWS, n) : DEFAULT_SETTINGS.count,
    difficulty: levelOf({ difficulty: s.difficulty as Difficulty }),
    mode: s.mode === 'exam' ? 'exam' : 'practice',
  };
}

/** Scroll to the top (skipped under jsdom, which does not implement it). */
function toTop() {
  if (typeof window === 'undefined' || /jsdom/i.test(window.navigator.userAgent)) return;
  window.scrollTo({ top: 0 });
}

/** The candidate to review first: the first mistake, else the first match. */
function firstFocus(p: Puzzle, marks: ReadonlyArray<boolean>): number {
  const wrong = p.candidates.findIndex((c, i) => c.isMatch !== !!marks[i]);
  return wrong >= 0 ? wrong : Math.max(0, p.candidates.findIndex((c) => c.isMatch));
}

type Props = { onHome?: () => void };

export function FindingRotatedShapesPuzzle({ onHome }: Props = {}) {
  const [stored, setSettings] = useLocalStorage<Settings>('findingRotatedShapes:settings', DEFAULT_SETTINGS);
  const settings = useMemo(() => normaliseSettings(stored), [stored]);
  const seedState = useSeed('findingRotatedShapes:lastSeed');
  const seed = seedState.seed;

  const [phase, setPhase] = useState<Phase>('setup');
  const [run, setRun] = useState<Run>({ difficulty: 'medium', mode: 'practice', limitSec: 0 });
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);
  const [marks, setMarks] = useState<boolean[][]>([]);
  /** Practice: rows already checked. */
  const [checked, setChecked] = useState<boolean[]>([]);
  /** Exam: sheet submitted. */
  const [submitted, setSubmitted] = useState(false);
  const [focus, setFocus] = useState<number[]>([]);
  const [showHelp, setShowHelp] = useState(false);
  const [runId, setRunId] = useState(0);
  const examStartRef = useRef(0);
  const [examElapsed, setExamElapsed] = useState(0);
  const reduced = !!useReducedMotion();

  const isExam = run.mode === 'exam';
  const running = phase !== 'setup' && !submitted;
  const { elapsed, reset: resetTimer } = useTimer(phase === 'sheet' && !isExam);

  const launch = useCallback(
    (s: number) => {
      seedState.commit(s);
      const pz = generateSession(settings, s);
      setPuzzles(pz);
      setMarks(pz.map((p) => p.candidates.map(() => false)));
      setChecked(pz.map(() => false));
      setFocus(pz.map(() => 0));
      setSubmitted(false);
      setRun({ difficulty: settings.difficulty, mode: settings.mode, limitSec: examLimitSec(settings.difficulty, pz.length) });
      setRunId((n) => n + 1);
      examStartRef.current = performance.now();
      setExamElapsed(0);
      resetTimer();
      setPhase('sheet');
      toTop();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [settings.count, settings.difficulty, settings.mode, seedState],
  );
  const startSession = useCallback(() => launch(seedState.fresh()), [launch, seedState]);
  const replaySet = useCallback(() => launch(seed), [launch, seed]);
  const applyTypedSeed = useCallback(() => {
    const n = seedState.applyDraft();
    if (n !== null) launch(n);
  }, [seedState, launch]);

  const revealedAt = useCallback((q: number) => (isExam ? submitted : !!checked[q]), [isExam, submitted, checked]);

  const tapCandidate = useCallback(
    (q: number, c: number) => {
      if (revealedAt(q)) {
        setFocus((f) => f.map((v, i) => (i === q ? c : v)));
        return;
      }
      setMarks((m) => m.map((row, i) => (i === q ? row.map((v, j) => (j === c ? !v : v)) : row)));
    },
    [revealedAt],
  );

  // Practice: check one row; one progress report per row (exactly right = 1).
  const checkRow = useCallback(
    (q: number) => {
      if (isExam || checked[q]) return;
      const p = puzzles[q]!;
      const row = marks[q]!;
      setChecked((a) => a.map((v, i) => (i === q ? true : v)));
      setFocus((f) => f.map((v, i) => (i === q ? firstFocus(p, row) : v)));
      reportResult(TEST_ID, rowTally(p, row).exactRows, 1);
    },
    [isExam, checked, puzzles, marks],
  );

  // Exam: one report per submitted sheet (rows exactly right / rows).
  const submitExam = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);
    setExamElapsed(Math.min(run.limitSec, Math.ceil((performance.now() - examStartRef.current) / 1000)));
    setFocus(puzzles.map((p, i) => firstFocus(p, marks[i]!)));
    reportResult(TEST_ID, sheetTally(puzzles, marks).exactRows, puzzles.length);
    setPhase('summary');
    toTop();
  }, [submitted, run.limitSec, puzzles, marks]);

  const touched = marks.filter((row) => row.some(Boolean)).length;
  const checkedCount = checked.filter(Boolean).length;
  const tally = useMemo<Tally>(
    () => (puzzles.length === 0 ? EMPTY_TALLY : sheetTally(puzzles, marks, isExam ? undefined : (i) => !!checked[i])),
    [puzzles, marks, isExam, checked],
  );
  const elapsedSec = isExam ? examElapsed : elapsed / 1000;

  return (
    <div className="min-h-full bg-instrument">
      <HowToPlay open={showHelp} onClose={() => setShowHelp(false)} />

      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-3 flex items-center gap-4">
          <button
            onClick={onHome}
            disabled={!onHome}
            aria-label="Back to home"
            className="group flex items-center gap-3 rounded-md px-1 -mx-1 enabled:hover:bg-bg-card-hover transition"
          >
            <LogoMark />
            <div className="font-mono text-xs text-text-dim leading-tight text-left">
              <div className="group-enabled:group-hover:text-text">Finding Rotated Shapes · หารูปที่หมุน</div>
              <div className="text-[11px] text-text-dim/70 group-enabled:group-hover:text-accent">
                {onHome ? '← Aptitude Practice' : 'Aptitude Practice'}
              </div>
            </div>
          </button>
          <div className="ml-auto flex items-center gap-3 font-mono text-xs">
            {phase !== 'setup' && isExam && (
              <ExamClockChip key={runId} limitSec={run.limitSec} running={running} onExpire={submitExam} finalSec={examElapsed} />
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

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10">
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

        {phase === 'sheet' && (
          <>
            <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-text-dim/80">
              <span>Seed #{seed}</span>
              <span>·</span>
              <span>{isExam ? 'จำลองสอบ (Exam)' : 'ฝึก (Practice)'}</span>
              <span>·</span>
              <span className="first-letter:uppercase">{run.difficulty}</span>
            </div>
            {isExam && !submitted && <ExamNotice limitSec={run.limitSec} />}
            <div className="flex flex-col gap-10 pb-28">
              {puzzles.map((p, i) => (
                <Row
                  key={p.id}
                  index={i}
                  total={puzzles.length}
                  puzzle={p}
                  marks={marks[i]!}
                  revealed={revealedAt(i)}
                  practice={!isExam}
                  focus={focus[i] ?? 0}
                  reduced={reduced}
                  onTap={(c) => tapCandidate(i, c)}
                  onCheck={() => checkRow(i)}
                />
              ))}
            </div>
            <BottomBar
              exam={isExam}
              submitted={submitted}
              done={isExam ? touched : checkedCount}
              total={puzzles.length}
              onEnd={() => setPhase('setup')}
              onSubmit={() => {
                if (!confirmUntouched(puzzles.length - touched)) return;
                submitExam();
              }}
              onSummary={() => {
                setPhase('summary');
                toTop();
              }}
              onPdf={() => exportFindingRotatedPdf(puzzles)}
            />
          </>
        )}

        {phase === 'summary' && (
          <SummaryScreen
            tally={tally}
            exam={isExam}
            elapsedSec={elapsedSec}
            seed={seed}
            puzzles={puzzles}
            marks={marks}
            include={(i) => isExam || !!checked[i]}
            onReview={() => {
              setPhase('sheet');
              toTop();
            }}
            onReplay={replaySet}
            onAgain={() => setPhase('setup')}
          />
        )}
      </main>
    </div>
  );
}

// ---- Setup -------------------------------------------------------------------

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        'px-3 py-1.5 rounded-lg text-xs font-mono transition',
        active ? 'bg-accent text-bg' : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
      )}
    >
      {children}
    </button>
  );
}

function SetupScreen({
  settings,
  onChange,
  onStart,
  seedState,
  onApplySeed,
  onReplay,
}: {
  settings: Required<Settings>;
  onChange: (s: Settings) => void;
  onStart: () => void;
  seedState: UseSeed;
  onApplySeed: () => void;
  onReplay: () => void;
}) {
  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <h2 className="font-display text-2xl font-medium text-text">Finding Rotated Shapes</h2>
      <p className="text-sm text-text-dim mt-1 mb-6 leading-relaxed">
        หารูปที่หมุน — แต่ละแถวมีรูปต้นแบบหนึ่งรูปกับรูปให้ตรวจหลายรูป กาทุกรูปที่เป็นต้นแบบที่แค่หมุนไป
        ไม่ต้องกาภาพกลับด้านหรือรูปที่มุม/ด้านถูกเลื่อน แบบทดสอบความเร็วผสมการหมุนภาพในใจ คะแนน = กาถูก − กาผิด
      </p>
      <div className="space-y-5">
        <div>
          <div className="text-xs text-text-dim mb-2">โหมด (Mode)</div>
          <ExamModeToggle value={settings.mode} onChange={(m) => onChange({ ...settings, mode: m })} />
          {settings.mode === 'exam' && <ExamTimeHint difficulty={settings.difficulty} rows={settings.count} />}
        </div>
        <div>
          <div className="text-xs text-text-dim mb-2">ระดับ (Difficulty)</div>
          <DifficultyChips value={settings.difficulty} onChange={(d) => onChange({ ...settings, difficulty: d })} />
          <p className="mt-2 text-[11px] text-text-dim/80">{DIFFICULTY_HINT[settings.difficulty]}</p>
        </div>
        <div>
          <div className="text-xs text-text-dim mb-2">จำนวนแถว (Rows)</div>
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {COUNT_PRESETS.map((c) => (
              <Chip key={c} active={settings.count === c} onClick={() => onChange({ ...settings, count: c })}>
                {c}
              </Chip>
            ))}
            <label className="flex items-center gap-2 px-2 py-1 text-[11px] text-text-dim font-mono">
              Custom
              <input
                type="number"
                min={1}
                max={MAX_ROWS}
                value={settings.count}
                onChange={(e) => onChange({ ...settings, count: Math.max(1, Math.min(MAX_ROWS, Number(e.target.value) || 1)) })}
                className="w-16 px-2 py-1 rounded-md border border-border bg-bg-card text-text text-xs tabular-nums focus:outline-none focus:border-accent"
              />
            </label>
          </div>
          <p className="mt-2 text-[11px] text-text-dim/80">
            {LEVELS[settings.difficulty].candidates} รูปต่อแถว · รวม {settings.count * LEVELS[settings.difficulty].candidates} รูปให้ตัดสิน
          </p>
        </div>
        <div>
          <div className="text-xs text-text-dim mb-2">
            Seed <span className="text-text-dim/60">— ใส่เลขเดิมเพื่อทำชุดเดิมซ้ำ</span>
          </div>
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
      <button onClick={onStart} className="mt-7 w-full px-4 py-3 rounded-xl bg-accent text-bg text-sm font-semibold transition">
        เริ่ม (Start) →
      </button>
    </div>
  );
}

// ---- One row -----------------------------------------------------------------

/**
 * One grid per row holds the reference and the candidates, so every card —
 * reference included — is the same size: one scale for the whole row. From
 * md up the reference is the first cell (spanning two rows when the row
 * wraps); on phones it is pinned above the grid at exactly one column's width.
 */
const ROW_GRID: Record<number, { cols: string; ref: string; max?: string }> = {
  6: { cols: 'grid-cols-3 md:grid-cols-4 lg:grid-cols-7', ref: 'md:row-span-2 lg:row-span-1' },
  8: { cols: 'grid-cols-3 md:grid-cols-5', ref: 'md:row-span-2', max: 'md:max-w-[880px]' },
  10: { cols: 'grid-cols-3 md:grid-cols-6', ref: 'md:row-span-2', max: 'md:max-w-[1000px]' },
};

function ReferenceCard({ points, half, fig }: { points: ReturnType<typeof place>; half: number; fig?: boolean }) {
  return (
    <div className="relative rounded-xl border-2 border-accent/60 bg-bg-card p-1.5 pt-5">
      <span className="absolute top-1 left-1.5 z-10 font-mono text-[11px] text-accent">ต้นแบบ</span>
      <ShapeFigure points={points} half={half} fig={fig} className="block w-full aspect-square" ariaLabel="Reference outline" />
    </div>
  );
}

function Row({
  index,
  total,
  puzzle,
  marks,
  revealed,
  practice,
  focus,
  reduced,
  onTap,
  onCheck,
}: {
  index: number;
  total: number;
  puzzle: Puzzle;
  marks: boolean[];
  revealed: boolean;
  practice: boolean;
  focus: number;
  reduced: boolean;
  onTap: (c: number) => void;
  onCheck: () => void;
}) {
  const refPoints = useMemo(() => place(puzzle.reference, puzzle.centre, 0), [puzzle]);
  const drawn = useMemo(() => puzzle.candidates.map(drawnOutline), [puzzle]);
  const markedCount = marks.filter(Boolean).length;
  const t = revealed ? rowTally(puzzle, marks) : null;
  const layout = ROW_GRID[puzzle.candidates.length] ?? ROW_GRID[8]!;
  return (
    <section id={`q-${index}`} data-pdf-q={index} className="flex flex-col gap-3 scroll-mt-24">
      <div className="flex items-center justify-between gap-3 min-h-8 flex-wrap">
        <div className="font-mono text-xs text-text-dim">
          แถว <span className="text-text">{index + 1}</span> / {total}
          {!revealed && (
            <span className="ml-3">
              กาแล้ว <span className={markedCount > 0 ? 'text-accent' : 'text-text-dim/60'}>{markedCount}</span>
            </span>
          )}
        </div>
        {t && (
          <div className="font-mono text-[11px] text-text-dim" role="status">
            <span className="text-correct">กาถูก {t.hits}</span> · <span className="text-wrong">กาผิด {t.falseAlarms}</span> · ตกหล่น{' '}
            {t.misses}
            {t.exactRows === 1 && <span className="ml-2 text-correct">ถูกครบทั้งแถว</span>}
          </div>
        )}
        {practice && !revealed && (
          <button
            onClick={onCheck}
            className="px-3 py-1.5 rounded-lg border border-accent/40 bg-accent/5 text-[11px] font-mono text-accent hover:bg-accent/15 transition"
          >
            ตรวจแถวนี้
          </button>
        )}
      </div>
      {/* Phones: the reference stays pinned while the candidates scroll under it. */}
      <div className="md:hidden sticky top-[57px] z-20 -mx-1 px-1 pt-1 pb-2 bg-bg flex items-end gap-2">
        <div className="w-[calc((100%-1rem)/3)] shrink-0">
          <ReferenceCard points={refPoints} half={puzzle.half} />
        </div>
        <p className="pb-1 text-[11px] leading-snug text-text-dim">กาทุกรูปที่เป็นต้นแบบแค่หมุน — ไม่ใช่ภาพกลับด้าน ไม่ใช่รูปที่ถูกแก้</p>
      </div>
      <div className={clsx('grid gap-2 items-start', layout.cols, layout.max)}>
        <div className={clsx('hidden md:block', layout.ref)}>
          <ReferenceCard points={refPoints} half={puzzle.half} fig />
        </div>
        {puzzle.candidates.map((c, ci) => (
          <CandidateCard
            key={ci}
            number={ci + 1}
            points={drawn[ci]!}
            half={puzzle.half}
            marked={!!marks[ci]}
            outcome={revealed ? outcomeOf(c.isMatch, !!marks[ci]) : null}
            focused={revealed && focus === ci}
            onClick={() => onTap(ci)}
          />
        ))}
      </div>
      {revealed && <RowReview puzzle={puzzle} marks={marks} focus={focus} onFocus={onTap} reduced={reduced} />}
    </section>
  );
}

// ---- Bottom bar ----------------------------------------------------------------

function BottomBar({
  exam,
  submitted,
  done,
  total,
  onEnd,
  onSubmit,
  onSummary,
  onPdf,
}: {
  exam: boolean;
  submitted: boolean;
  done: number;
  total: number;
  onEnd: () => void;
  onSubmit: () => void;
  onSummary: () => void;
  onPdf: () => void;
}) {
  const btn = 'px-3 py-2 rounded-lg font-mono text-[11px] border border-border text-text-dim hover:text-text hover:bg-bg-card-hover';
  return (
    <div className="fixed bottom-0 inset-x-0 z-20 border-t border-border bg-bg">
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button onClick={onEnd} className={btn}>
            ← จบ
          </button>
          <button onClick={onPdf} className={clsx(btn, 'hidden sm:inline-block')}>
            PDF
          </button>
        </div>
        <div className="font-mono text-xs text-text-dim text-center">
          {exam ? 'กาแล้ว' : 'ตรวจแล้ว'} <span className="text-text tabular-nums">{done}</span>/{total} แถว
        </div>
        {exam && !submitted ? (
          <button onClick={onSubmit} className="px-4 py-2 rounded-lg font-mono text-xs bg-accent text-bg shrink-0">
            ส่งคำตอบ
          </button>
        ) : (
          <button onClick={onSummary} className="px-4 py-2 rounded-lg font-mono text-xs bg-accent text-bg shrink-0">
            สรุปผล →
          </button>
        )}
      </div>
    </div>
  );
}

// ---- Summary -------------------------------------------------------------------

function SummaryScreen({
  tally,
  exam,
  elapsedSec,
  seed,
  puzzles,
  marks,
  include,
  onReview,
  onReplay,
  onAgain,
}: {
  tally: Tally;
  exam: boolean;
  elapsedSec: number;
  seed: number;
  puzzles: Puzzle[];
  marks: boolean[][];
  include: (i: number) => boolean;
  onReview: () => void;
  onReplay: () => void;
  onAgain: () => void;
}) {
  // Which trap caught the false alarms: mirror images or edited outlines.
  let mirrorFA = 0;
  let editFA = 0;
  puzzles.forEach((p, i) => {
    if (!include(i)) return;
    p.candidates.forEach((c, j) => {
      if (!marks[i]![j] || c.isMatch) return;
      if (c.kind === 'mirror') mirrorFA++;
      else editFA++;
    });
  });
  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="rounded-2xl border border-border bg-bg-card p-6 md:p-8">
        <ResultHeader correct={tally.exactRows} total={tally.rows} title="สรุปผล · Finding Rotated Shapes" className="mb-4" />
        <p className="text-sm text-text-dim">
          {exam ? `ถูกครบทั้งแถว ${tally.exactRows} จาก ${tally.rows} แถว` : `ตรวจไป ${tally.rows} แถว ถูกครบทั้งแถว ${tally.exactRows}`} · เวลา{' '}
          {fmtClock(elapsedSec)}
        </p>
        {(mirrorFA > 0 || editFA > 0) && (
          <p className="mt-2 text-sm text-text-dim">
            กาผิด: ภาพกลับด้าน {mirrorFA} ครั้ง · รูปที่ถูกแก้ {editFA} ครั้ง
            {mirrorFA >= editFA
              ? ' — ก่อนกา ดูว่ารอยบาก/ส่วนยื่นอยู่ข้างเดียวกับต้นแบบไหมเมื่อหมุนให้ตรง'
              : ' — ก่อนกา ไล่ดูความยาวด้านและมุมทีละมุม ไม่ใช่แค่รูปทรงรวม'}
          </p>
        )}
        <div className="mt-5 font-mono text-[11px] text-text-dim/70">Seed #{seed} — กด “ทำชุดนี้ซ้ำ” เพื่อทำชุดเดิม</div>
      </div>
      <TallyResult tally={tally} elapsedSec={elapsedSec} title={exam ? 'ผลจำลองสอบ' : 'ผลการฝึก'} />
      <div className="flex flex-col sm:flex-row gap-3">
        <button onClick={onReview} className="px-4 py-3 rounded-xl border border-border text-text-dim hover:text-text hover:bg-bg-card-hover text-sm">
          ← ดูเฉลย
        </button>
        <button onClick={onReplay} className="px-4 py-3 rounded-xl border border-accent/40 text-accent hover:bg-accent/10 text-sm">
          ทำชุดนี้ซ้ำ
        </button>
        <button onClick={onAgain} className="flex-1 px-4 py-3 rounded-xl bg-accent text-bg text-sm font-semibold">
          ชุดใหม่
        </button>
      </div>
    </div>
  );
}

export default FindingRotatedShapesPuzzle;
