import { useCallback, useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import clsx from 'clsx';
import type { Difficulty, DifficultyOrMixed, Puzzle, Settings, SheetResult } from './types';
import { DifficultyBadge } from './DifficultyBadge';
import { PlateFigure, OverlayFigure } from './Figures';
import { OptionCard } from './OptionCard';
import { FitReplay } from './FitReplay';
import { HowToPlay } from './HowToPlay';
import { generateSession, signatureOf } from './generate';
import { DIFFICULTY_HINT } from './difficulty';
import { EXAM_K, examLimitSec } from './exam';
import { exportTwoDPdf } from './exportPdf';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { formatDuration, useTimer } from '@/rotation-puzzle/hooks/useTimer';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { ResultHeader } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
import { ExamModeToggle, ExamResult, fmtClock, tallyAnswers, useExamClock, type PracticeMode } from '@/shared/exam';

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const COUNT_PRESETS = [10, 15, 20, 30] as const;
const LEVEL_IDS: DifficultyOrMixed[] = ['easy', 'normal', 'hard', 'mixed'];
const DEFAULT_SETTINGS: Required<Settings> = { count: 10, difficulty: 'normal', mode: 'practice' };

/**
 * Saved settings from any version (older ones carry `shapeScope` and may hold
 * odd values): keep what is valid, drop the rest.
 */
export function readSettings(stored: unknown): Required<Settings> {
  const s = (stored && typeof stored === 'object' ? stored : {}) as Record<string, unknown>;
  const count =
    typeof s.count === 'number' && Number.isFinite(s.count) ? Math.max(1, Math.min(60, Math.round(s.count))) : DEFAULT_SETTINGS.count;
  const difficulty = LEVEL_IDS.includes(s.difficulty as DifficultyOrMixed)
    ? (s.difficulty as DifficultyOrMixed)
    : DEFAULT_SETTINGS.difficulty;
  const mode: PracticeMode = s.mode === 'exam' ? 'exam' : 'practice';
  return { count, difficulty, mode };
}

type Phase = 'setup' | 'sheet' | 'summary';

/** Scroll to the top (skipped under jsdom, which does not implement it). */
function toTop() {
  if (typeof window === 'undefined' || /jsdom/i.test(window.navigator.userAgent)) return;
  window.scrollTo({ top: 0 });
}

type Props = { onHome?: () => void };

export function TwoDPuzzle({ onHome }: Props = {}) {
  const [, reportScore] = useTestScore('two-d-puzzle');
  const [stored, setSettings] = useLocalStorage<Settings>('twoDPuzzle:settings', DEFAULT_SETTINGS);
  const settings = readSettings(stored);
  const history = useSignatureHistory('twoDPuzzle:sigHistory', { max: 80 });
  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) => generateSession({ ...settings, count: Math.min(settings.count, 3) }, s).map(signatureOf),
      }).seed,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [history.recent, settings.count, settings.difficulty],
  );
  const seedState = useSeed('twoDPuzzle:lastSeed', undefined, { pickSeed });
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
    toTop();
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
      setMode(settings.mode);
      setLimitSec(examLimitSec(settings.difficulty, settings.count));
      resetTimer();
      setPhase('sheet');
      toTop();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [settings.count, settings.difficulty, settings.mode, seedState, history, resetTimer],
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
      setAnswers((a) => a.map((v, i) => (i === q ? (v === c ? null : c) : v)));
    },
    [mode, checked, submitted, puzzles, reportScore],
  );
  const clear = useCallback((q: number) => setAnswers((a) => a.map((v, i) => (i === q ? null : v))), []);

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
              <div className="group-enabled:group-hover:text-text">2D Puzzle · เติมช่องว่าง</div>
              <div className="text-[11px] text-text-dim/70 group-enabled:group-hover:text-accent">
                {onHome ? '← Aptitude Practice' : 'Aptitude Practice'}
              </div>
            </div>
          </button>
          <div className="ml-auto flex items-center gap-3 font-mono text-xs">
            {phase === 'sheet' && (
              <div
                role={mode === 'exam' ? 'timer' : undefined}
                className={clsx(
                  'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border bg-bg-card',
                  mode === 'exam' && clock.remaining !== null && clock.remaining < 60 ? 'border-wrong text-wrong' : 'border-border',
                )}
              >
                {mode === 'exam' && submitted ? (
                  <span>ส่งแล้ว</span>
                ) : (
                  <>
                    <span className="text-text-dim/70">{mode === 'exam' ? 'เหลือ' : 'เวลา'}</span>
                    <span className="tabular-nums">{mode === 'exam' ? fmtClock(clock.remaining ?? 0) : formatDuration(elapsed)}</span>
                  </>
                )}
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
              <span>{mode === 'exam' ? 'จำลองสอบ (Exam)' : 'ฝึก (Practice)'}</span>
              {mode === 'exam' && !submitted && (
                <span>· เวลารวม {fmtClock(limitSec)} (ประมาณการเพื่อฝึก ไม่ใช่เวลาทางการ) · ตอบผิดหัก 1/{EXAM_K - 1} · เว้นว่างได้</span>
              )}
            </div>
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
                toTop();
              }}
              onPdf={() => exportTwoDPdf(puzzles)}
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
  const levels: { value: DifficultyOrMixed; label: string }[] = [
    { value: 'easy', label: 'Easy' },
    { value: 'normal', label: 'Normal' },
    { value: 'hard', label: 'Hard' },
    { value: 'mixed', label: 'Mixed' },
  ];
  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <h2 className="font-display text-2xl font-medium text-text">2D Puzzle</h2>
      <p className="text-sm text-text-dim mt-1 mb-6 leading-relaxed">
        เติมช่องว่าง — แผ่นรูปทรงมีช่องเว้าหายไปหนึ่งส่วน เลือกตัวเลือก (A–D) ข้อเดียวที่หมุนแล้วใส่ลงช่องได้พอดีเป๊ะ
        ไม่เหลือช่อง ไม่ล้น ห้ามพลิกชิ้น ฝึกให้คุ้นกับรูปแบบข้อสอบ ไม่ใช่จำข้อ — ทุกชุดสร้างใหม่ไม่ซ้ำ
      </p>
      <div className="space-y-5">
        <div>
          <div className="text-xs text-text-dim mb-2">โหมด (Mode)</div>
          <ExamModeToggle value={settings.mode} onChange={(m) => onChange({ ...settings, mode: m })} />
          {settings.mode === 'exam' && (
            <p className="mt-1.5 text-[11px] text-text-dim/80">
              เวลา {fmtClock(examLimitSec(settings.difficulty, settings.count))} สำหรับ {settings.count} ข้อ — เป็นค่าประมาณเพื่อการฝึก
              ไม่ใช่เวลาทางการของ SIAP
            </p>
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
          <p className="mt-2 text-[11px] text-text-dim/80">{DIFFICULTY_HINT[settings.difficulty]}</p>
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
                max={60}
                value={settings.count}
                onChange={(e) => onChange({ ...settings, count: Math.max(1, Math.min(60, Number(e.target.value) || 1)) })}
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
  const set = puzzle.options[0]!.pieces.length > 1;
  return (
    <section id={`q-${index}`} data-pdf-q={index} className="flex flex-col gap-3 scroll-mt-24">
      <div className="flex items-center justify-between gap-3 min-h-7">
        <div className="font-mono text-xs text-text-dim">
          ข้อ <span className="text-text">{index + 1}</span> / {total}
          <span className="ml-2 text-text-dim/70">
            {set ? 'ชุด 2 ชิ้นไหนต่อกันแล้วเต็มช่องพอดี?' : 'ชิ้นไหนใส่ลงช่องได้พอดี?'}
          </span>
        </div>
        {revealed ? (
          <DifficultyBadge difficulty={puzzle.difficulty} />
        ) : (
          mode === 'exam' && (
            <div className="flex items-center gap-2 font-mono text-[11px] text-text-dim">
              คำตอบ:
              <span className={selected !== null ? 'text-accent' : 'text-text-dim/50'}>
                {selected !== null ? LETTERS[selected] : 'เว้นว่าง'}
              </span>
              {selected !== null && (
                <button
                  onClick={onClear}
                  className="rounded border border-border px-1.5 py-0.5 hover:text-text hover:bg-bg-card-hover transition"
                >
                  ล้าง
                </button>
              )}
            </div>
          )
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3 items-start">
        <div className="col-span-2 sm:col-span-1 mx-auto w-[calc(50%-0.3125rem)] sm:w-full relative rounded-2xl border-2 border-accent/50 bg-bg-card p-2">
          <span className="absolute top-1.5 left-2 z-10 font-mono text-[11px] text-accent">ช่องว่าง</span>
          <PlateFigure puzzle={puzzle} className="w-full aspect-square block" />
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
    <div className="rounded-xl border border-border bg-bg-card p-3 md:p-4 grid gap-4 md:grid-cols-[240px_1fr]">
      <div className="max-w-[260px] w-full mx-auto md:mx-0">
        <FitReplay puzzle={puzzle} reduced={reduced} />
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
                'flex items-center gap-2.5 rounded-md border px-2 py-1.5 leading-snug',
                o.isCorrect
                  ? 'border-correct/30 bg-correct/5 text-text'
                  : selected === i
                    ? 'border-wrong/30 bg-wrong/5 text-text'
                    : 'border-border text-text-dim',
              )}
            >
              <OverlayFigure puzzle={puzzle} option={o} className="w-20 h-20 shrink-0 rounded bg-bg" />
              <span>
                <span className={clsx('font-mono font-semibold mr-1.5', o.isCorrect ? 'text-correct' : selected === i ? 'text-wrong' : '')}>
                  {LETTERS[i]}
                </span>
                {o.explanation}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11px] text-text-dim/80">
          ภาพเล็กคือตัวเลือกที่วางทับช่องในตำแหน่งที่เข้ากันที่สุด · สีแดง = ช่องที่ยังว่าง หรือส่วนที่ล้นออก/ซ้อนกัน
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
  const by: Record<Difficulty, { c: number; t: number }> = { easy: { c: 0, t: 0 }, normal: { c: 0, t: 0 }, hard: { c: 0, t: 0 } };
  for (const r of scored) {
    by[r.puzzle.difficulty].t++;
    if (r.correct) by[r.puzzle.difficulty].c++;
  }
  // Which trap caught the wrong picks: a mirror image, or a moved cell / wrong size.
  const wrongPicks = answered.filter((r) => !r.correct).map((r) => r.puzzle.options[r.selected!]!);
  const mirrorPicks = wrongPicks.filter((o) => o.pieces.some((p) => p.kind.startsWith('mirror'))).length;
  const shapePicks = wrongPicks.length - mirrorPicks;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="rounded-2xl border border-border bg-bg-card p-6 md:p-8">
        <ResultHeader correct={correct} total={scored.length} title="สรุปผล · 2D Puzzle" className="mb-4" />
        <p className="text-sm text-text-dim">
          {mode === 'exam' ? `ถูก ${correct} จาก ${results.length} ข้อ` : `ฝึกไป ${answered.length} ข้อ ถูก ${correct} ข้อ`} · เวลา{' '}
          {fmtClock(elapsedSec)}
        </p>
        {wrongPicks.length > 0 && (
          <p className="mt-1.5 text-sm text-text-dim">
            ตอบผิดเพราะเลือกภาพกลับด้าน {mirrorPicks} ครั้ง · เลือกชิ้นที่รูปทรง/ขนาดต่างไป {shapePicks} ครั้ง
            {mirrorPicks > shapePicks ? ' — ลองดูว่าขั้นหรือมุมเฉียงของช่องอยู่ฝั่งซ้ายหรือขวาเมื่อหันจุดเด่นให้ตรงกัน' : ''}
          </p>
        )}
        <div className="mt-5 space-y-2">
          {(Object.keys(by) as Difficulty[]).map((d) =>
            by[d].t === 0 ? null : (
              <div key={d} className="flex items-center justify-between rounded-md border border-border bg-bg/30 px-3 py-2">
                <DifficultyBadge difficulty={d} />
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

export default TwoDPuzzle;
