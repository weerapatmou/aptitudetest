import { useCallback, useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import clsx from 'clsx';
import { LEVEL_IDS, type Level, type LevelOrMixed, type Puzzle, type Settings, type SheetResult } from './model';
import { DifficultyBadge } from './DifficultyBadge';
import { PolyFigure } from './PolyFigure';
import { OptionCard } from './OptionCard';
import { TurnReplay } from './TurnReplay';
import { HowToPlay } from './HowToPlay';
import { generateSession, signatureOf } from './generate';
import { LEVEL_HINT } from './difficulty';
import { EXAM_K, examLimitSec, examSecPerItem } from './exam';
import { exportRotationPdf } from './exportPdf';
import { ExamAnswerTag, ExamClockChip, ExamSetupTime, ExamSheetNotice, scrollTop } from './examKit';
import { useLocalStorage } from './hooks/useLocalStorage';
import { formatDuration, useTimer } from './hooks/useTimer';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { ResultHeader } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
import { ExamModeToggle, ExamResult, fmtClock, tallyAnswers, useExamClock, type PracticeMode } from '@/shared/exam';

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const COUNT_PRESETS = [10, 15, 20, 30] as const;
const MAX_COUNT = 60;
const DEFAULT_SETTINGS: Required<Settings> = { count: 10, difficulty: 'normal', testMode: 'practice' };

type Phase = 'setup' | 'sheet' | 'summary';

const isLevelOrMixed = (v: unknown): v is LevelOrMixed =>
  v === 'mixed' || (typeof v === 'string' && (LEVEL_IDS as readonly string[]).includes(v));

/**
 * Settings from localStorage, whatever an older build saved there: the old
 * 'medium' level becomes 'normal'; the old layout field (`mode`:
 * sequential/sheet) and any other unknown field are ignored.
 */
export function readSettings(raw: unknown): Required<Settings> {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const d = o.difficulty === 'medium' ? 'normal' : o.difficulty;
  const n = typeof o.count === 'number' && Number.isFinite(o.count) ? Math.round(o.count) : DEFAULT_SETTINGS.count;
  return {
    count: Math.max(1, Math.min(MAX_COUNT, n)),
    difficulty: isLevelOrMixed(d) ? d : DEFAULT_SETTINGS.difficulty,
    testMode: o.testMode === 'exam' ? 'exam' : 'practice',
  };
}

type Props = {
  /** Accepted for the router's sake (it passes the old 'medium'); saved settings win. */
  difficulty?: string;
  onHome?: () => void;
};

export function RotationPuzzle({ onHome }: Props = {}) {
  const [, reportScore] = useTestScore('rotation');
  const [stored, setStored] = useLocalStorage<unknown>('rotation:settings', DEFAULT_SETTINGS);
  const settings = useMemo(() => readSettings(stored), [stored]);
  const setSettings = useCallback((s: Settings) => setStored(readSettings(s)), [setStored]);
  const history = useSignatureHistory('rotation:sigHistory', { max: 150 });
  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) => generateSession({ ...settings, count: Math.min(settings.count, 2) }, s).map(signatureOf),
      }).seed,
    [history.recent, settings],
  );
  const seedState = useSeed('rotation:lastSeed', undefined, { pickSeed });
  const seed = seedState.seed;

  const [phase, setPhase] = useState<Phase>('setup');
  const [mode, setMode] = useState<PracticeMode>('practice');
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  /** Practice: items already checked. */
  const [checked, setChecked] = useState<boolean[]>([]);
  /** Exam: sheet submitted. */
  const [submitted, setSubmitted] = useState(false);
  const [limitSec, setLimitSec] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  const reduced = !!useReducedMotion();

  const running = phase === 'sheet' && !submitted;
  const { elapsed, reset: resetTimer } = useTimer(running && mode === 'practice');

  const submitExam = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);
    const right = puzzles.filter((p, i) => answers[i] === p.correctIndex).length;
    reportScore(right, puzzles.length);
    setPhase('summary');
    scrollTop();
  }, [submitted, puzzles, answers, reportScore]);

  const clock = useExamClock(mode === 'exam' ? limitSec : null, running && mode === 'exam', submitExam);

  const launch = useCallback(
    (s: number) => {
      seedState.commit(s);
      const pz = generateSession(settings, s);
      history.add(pz.map(signatureOf));
      setPuzzles(pz);
      setAnswers(pz.map(() => null));
      setChecked(pz.map(() => false));
      setSubmitted(false);
      setMode(settings.testMode);
      setLimitSec(examLimitSec(settings));
      resetTimer();
      setPhase('sheet');
      scrollTop();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [settings, seedState, history, resetTimer],
  );
  const startSession = useCallback(() => launch(seedState.fresh()), [launch, seedState]);
  const replaySet = useCallback(() => launch(seed), [launch, seed]);
  const applyTypedSeed = useCallback(() => {
    const n = seedState.applyDraft();
    if (n !== null) launch(n);
  }, [seedState, launch]);

  const select = useCallback(
    (q: number, c: number) => {
      if (mode === 'practice') {
        if (checked[q]) return;
        setAnswers((a) => a.map((v, i) => (i === q ? c : v)));
        setChecked((a) => a.map((v, i) => (i === q ? true : v)));
        reportScore(c === puzzles[q]!.correctIndex ? 1 : 0, 1);
        return;
      }
      if (submitted) return;
      // Exam: change freely; tap the same option again to leave it blank.
      setAnswers((a) => a.map((v, i) => (i === q ? (v === c ? null : c) : v)));
    },
    [mode, checked, submitted, puzzles, reportScore],
  );
  const clear = useCallback(
    (q: number) => {
      if (!submitted) setAnswers((a) => a.map((v, i) => (i === q ? null : v)));
    },
    [submitted],
  );

  const results = useMemo<SheetResult[]>(
    () =>
      puzzles.map((p, i) => {
        const selected = answers[i] ?? null;
        return { puzzle: p, selected, correct: selected === p.correctIndex };
      }),
    [puzzles, answers],
  );
  const revealedAt = (i: number) => (mode === 'practice' ? !!checked[i] : submitted);
  const answeredCount = answers.filter((a) => a !== null).length;
  const rightCount = results.filter((r) => r.correct).length;
  const examClockState = { remaining: clock.remaining, elapsed: clock.elapsed };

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
              <div className="group-enabled:group-hover:text-text">Rotation Test · หมุนภาพ</div>
              <div className="text-[11px] text-text-dim/70 group-enabled:group-hover:text-accent">
                {onHome ? '← Aptitude Practice' : 'Aptitude Practice'}
              </div>
            </div>
          </button>
          <div className="ml-auto flex items-center gap-3 font-mono text-xs">
            {phase === 'sheet' &&
              (mode === 'exam' ? (
                <ExamClockChip clock={examClockState} limitSec={limitSec} submitted={submitted} />
              ) : (
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
                  <span className="text-text-dim/70">เวลา</span>
                  <span className="tabular-nums">{formatDuration(elapsed)}</span>
                </div>
              ))}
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
            <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-text-dim/80">
              <span>Seed #{seed}</span>
              <span>·</span>
              <span>{mode === 'exam' ? 'จำลองสอบ (Exam)' : 'ฝึก (Practice)'}</span>
            </div>
            {mode === 'exam' && !submitted && (
              <div className="mb-6">
                <ExamSheetNotice limitSec={limitSec} k={EXAM_K} />
              </div>
            )}
            <div className="flex flex-col gap-10 pb-28">
              {results.map((r, i) => (
                <Item
                  key={r.puzzle.id}
                  index={i}
                  total={results.length}
                  result={r}
                  mode={mode}
                  revealed={revealedAt(i)}
                  reduced={reduced}
                  onSelect={(c) => select(i, c)}
                  onClear={() => clear(i)}
                />
              ))}
            </div>
            <BottomBar
              mode={mode}
              submitted={submitted}
              answered={answeredCount}
              right={rightCount}
              total={results.length}
              onEnd={() => setPhase('setup')}
              onSubmit={submitExam}
              onSummary={() => {
                setPhase('summary');
                scrollTop();
              }}
              onPdf={() => exportRotationPdf(puzzles)}
            />
          </>
        )}

        {phase === 'summary' && (
          <SummaryScreen
            results={results}
            mode={mode}
            elapsedSec={mode === 'exam' ? clock.elapsed : elapsed / 1000}
            seed={seed}
            onReview={() => {
              setPhase('sheet');
              scrollTop();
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
  const levels: { value: LevelOrMixed; label: string }[] = [
    { value: 'easy', label: 'Easy' },
    { value: 'normal', label: 'Normal' },
    { value: 'hard', label: 'Hard' },
    { value: 'expert', label: 'Expert' },
    { value: 'mixed', label: 'Mixed' },
  ];
  const per = examSecPerItem(settings.difficulty);
  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <h2 className="font-display text-2xl font-medium text-text">Rotation Test</h2>
      <p className="text-sm text-text-dim mt-1 mb-6 leading-relaxed">
        หมุนภาพ 2 มิติ — ดูรูปต้นแบบ แล้วเลือกตัวเลือก (A–D) ข้อเดียวที่เป็นรูปเดิมแค่หมุนบนพื้นกระดาษ ตัวหลอกคือภาพกระจก
        (พลิกด้าน) และรูปที่จุดสังเกตหรือมุมหนึ่งย้ายที่ ทุกตัวเลือกหมุนไปคนละมุม — ทุกชุดสร้างใหม่ไม่ซ้ำ
      </p>
      <div className="space-y-5">
        <div>
          <div className="text-xs text-text-dim mb-2">โหมด (Mode)</div>
          <ExamModeToggle value={settings.testMode} onChange={(m) => onChange({ ...settings, testMode: m })} />
          {settings.testMode === 'exam' && (
            <ExamSetupTime
              totalSec={examLimitSec(settings)}
              perItem={`${per} วินาที/ข้อ × ${settings.count} ข้อ · ทำทั้งชุดในหน้าเดียว`}
            />
          )}
        </div>
        <div>
          <div className="text-xs text-text-dim mb-2">ระดับ (Difficulty)</div>
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {levels.map((d) => (
              <Chip key={d.value} active={settings.difficulty === d.value} onClick={() => onChange({ ...settings, difficulty: d.value })}>
                {d.label}
              </Chip>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-text-dim/80">{LEVEL_HINT[settings.difficulty]}</p>
        </div>
        <div>
          <div className="text-xs text-text-dim mb-2">จำนวนข้อ (Questions)</div>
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
                max={MAX_COUNT}
                value={settings.count}
                onChange={(e) => onChange({ ...settings, count: Number(e.target.value) || 1 })}
                className="w-16 px-2 py-1 rounded-md border border-border bg-bg-card text-text text-xs tabular-nums focus:outline-none focus:border-accent"
              />
            </label>
          </div>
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

// ---- One item ----------------------------------------------------------------

function Item({
  index,
  total,
  result,
  mode,
  revealed,
  reduced,
  onSelect,
  onClear,
}: {
  index: number;
  total: number;
  result: SheetResult;
  mode: PracticeMode;
  revealed: boolean;
  reduced: boolean;
  onSelect: (c: number) => void;
  onClear: () => void;
}) {
  const { puzzle, selected } = result;
  return (
    <section id={`q-${index}`} data-pdf-q={index} className="flex flex-col gap-3 scroll-mt-24">
      <div className="flex items-center justify-between gap-3 min-h-7">
        <div className="font-mono text-xs text-text-dim">
          ข้อ <span className="text-text">{index + 1}</span> / {total}
        </div>
        {revealed ? (
          <DifficultyBadge level={puzzle.level} />
        ) : (
          mode === 'exam' && (
            <ExamAnswerTag label={selected !== null ? LETTERS[selected]! : null} onClear={onClear} />
          )
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3 items-start">
        <div className="col-span-2 sm:col-span-1 mx-auto w-[calc(50%-0.3125rem)] sm:w-full relative rounded-2xl border-2 border-accent/50 bg-bg-card p-2">
          <span className="absolute top-1.5 left-2 z-10 font-mono text-[11px] text-accent">ต้นแบบ</span>
          <PolyFigure
            shape={puzzle.reference}
            display={{ rotation: 0, mirrored: false }}
            extent={puzzle.extent}
            className="w-full aspect-square block"
            ariaLabel="Reference figure"
          />
        </div>
        {puzzle.options.map((o, c) => (
          <OptionCard
            key={c}
            option={o}
            letter={LETTERS[c]!}
            extent={puzzle.extent}
            selected={selected === c}
            revealed={revealed}
            disabled={revealed}
            reduced={reduced}
            onSelect={() => onSelect(c)}
          />
        ))}
      </div>
      {revealed && <Review result={result} reduced={reduced} />}
    </section>
  );
}

function Review({ result, reduced }: { result: SheetResult; reduced: boolean }) {
  const { puzzle, selected, correct } = result;
  return (
    <div className="rounded-xl border border-border bg-bg-card p-3 md:p-4 grid gap-4 md:grid-cols-[220px_1fr]">
      <div className="max-w-[240px] w-full mx-auto md:mx-0">
        <TurnReplay puzzle={puzzle} reduced={reduced} />
      </div>
      <div className="min-w-0">
        <div className={clsx('text-sm font-medium mb-2', correct ? 'text-correct' : selected === null ? 'text-text-dim' : 'text-wrong')}>
          {selected === null ? 'ไม่ได้ตอบ' : correct ? 'ถูกต้อง' : 'ยังไม่ถูก'}
          <span className="ml-2 font-mono text-xs text-text-dim">
            เฉลย <span className="text-correct">{LETTERS[puzzle.correctIndex]}</span>
          </span>
        </div>
        <ul className="grid gap-1.5 text-xs">
          {puzzle.options.map((o, i) => (
            <li
              key={i}
              className={clsx(
                'rounded-md border px-2 py-1.5 leading-snug',
                o.isCorrect
                  ? 'border-correct/30 bg-correct/5 text-text'
                  : selected === i
                    ? 'border-wrong/30 bg-wrong/5 text-text'
                    : 'border-border text-text-dim',
              )}
            >
              <span className={clsx('font-mono font-semibold mr-1.5', o.isCorrect ? 'text-correct' : selected === i ? 'text-wrong' : '')}>
                {LETTERS[i]}
              </span>
              {o.explanation}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11px] text-text-dim/80 leading-relaxed">
          เส้นประสีน้ำเงิน = แกนกระจก (ภาพกระจกจะพลิกข้ามแกนนี้ให้ดู แล้วกลายเป็นต้นแบบที่หมุนแล้ว) · สีส้ม = ส่วนที่ย้ายที่
          (กรอบประส้มคือตำแหน่งที่ถูกต้อง)
        </p>
      </div>
    </div>
  );
}

// ---- Bottom bar ----------------------------------------------------------------

function BottomBar({
  mode,
  submitted,
  answered,
  right,
  total,
  onEnd,
  onSubmit,
  onSummary,
  onPdf,
}: {
  mode: PracticeMode;
  submitted: boolean;
  answered: number;
  right: number;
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
          ตอบแล้ว <span className="text-text tabular-nums">{answered}</span>/{total}
          {mode === 'exam' && !submitted && <span className="hidden sm:inline"> · เว้นว่าง {total - answered}</span>}
          {(mode === 'practice' || submitted) && (
            <>
              {' '}
              · ถูก <span className="text-correct tabular-nums">{right}</span>
            </>
          )}
        </div>
        {mode === 'exam' && !submitted ? (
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
  results,
  mode,
  elapsedSec,
  seed,
  onReview,
  onReplay,
  onAgain,
}: {
  results: SheetResult[];
  mode: PracticeMode;
  elapsedSec: number;
  seed: number;
  onReview: () => void;
  onReplay: () => void;
  onAgain: () => void;
}) {
  const answered = results.filter((r) => r.selected !== null);
  const scored = mode === 'exam' ? results : answered;
  const correct = scored.filter((r) => r.correct).length;
  const tally = tallyAnswers(
    results.map((r) => r.selected),
    (a, i) => a === results[i]!.puzzle.correctIndex,
    EXAM_K,
  );
  const by = Object.fromEntries(LEVEL_IDS.map((l) => [l, { c: 0, t: 0 }])) as Record<Level, { c: number; t: number }>;
  for (const r of scored) {
    by[r.puzzle.level].t++;
    if (r.correct) by[r.puzzle.level].c++;
  }
  // Which trap caught the wrong picks.
  const wrongPicks = answered.filter((r) => !r.correct).map((r) => r.puzzle.options[r.selected!]!.kind);
  const mirrorPicks = wrongPicks.filter((k) => k === 'mirror').length;
  const changePicks = wrongPicks.length - mirrorPicks;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="rounded-2xl border border-border bg-bg-card p-6 md:p-8">
        <ResultHeader correct={correct} total={scored.length} title="สรุปผล · Rotation Test" className="mb-4" />
        <p className="text-sm text-text-dim leading-relaxed">
          {mode === 'exam' ? `ถูก ${correct} จาก ${results.length} ข้อ` : `ฝึกไป ${answered.length} ข้อ ถูก ${correct} ข้อ`} · เวลา{' '}
          {fmtClock(elapsedSec)}
          {mirrorPicks > 0 && ` · เลือกภาพกระจก ${mirrorPicks} ครั้ง — ลองหาส่วนเด่นแล้วดูว่าส่วนที่เหลืออยู่ด้านเดียวกันไหม`}
          {changePicks > 0 && ` · เลือกรูปที่มีจุดย้ายที่ ${changePicks} ครั้ง — เช็กจุดสังเกตทุกจุดหลังหมุน`}
        </p>
        <div className="mt-5 space-y-2">
          {LEVEL_IDS.map((d) =>
            by[d].t === 0 ? null : (
              <div key={d} className="flex items-center justify-between rounded-md border border-border bg-bg/30 px-3 py-2">
                <DifficultyBadge level={d} />
                <span className="font-mono text-xs text-text tabular-nums">
                  {by[d].c}/{by[d].t}
                  <span className="ml-3 text-accent">{Math.round((by[d].c / by[d].t) * 100)}%</span>
                </span>
              </div>
            ),
          )}
        </div>
        <div className="mt-5 font-mono text-[11px] text-text-dim/70">Seed #{seed} — กด “ทำชุดนี้ซ้ำ” เพื่อทำชุดเดิม</div>
      </div>
      {mode === 'exam' && <ExamResult tally={tally} elapsedSec={elapsedSec} />}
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

export default RotationPuzzle;
