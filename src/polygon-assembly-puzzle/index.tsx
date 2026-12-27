import { useCallback, useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import clsx from 'clsx';
import type { AssemblyPuzzle, Difficulty, DifficultyOrMixed, Fault, Settings, SheetResult } from './types';
import { DifficultyBadge } from './DifficultyBadge';
import { TargetCard } from './TargetCard';
import { OptionCard } from './OptionCard';
import { AssemblyReplay } from './AssemblyReplay';
import { HowToPlay } from './HowToPlay';
import { generateSession, previewSignature, signatureOf } from './generate';
import { DIFFICULTY_HINT } from './difficulty';
import { COUNT_PRESETS, EXAM_K, examLimitSec, loadSettings } from './exam';
import { exportPolygonAssemblyPdf } from './exportPdf';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { formatDuration, useTimer } from '@/rotation-puzzle/hooks/useTimer';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { ResultHeader } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
import { ExamModeToggle, ExamResult, fmtClock, tallyAnswers, useExamClock, type PracticeMode } from '@/shared/exam';

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

type Phase = 'setup' | 'loading' | 'sheet' | 'summary';

/** Scroll to the top (skipped under jsdom, which does not implement it). */
function toTop() {
  if (typeof window === 'undefined' || /jsdom/i.test(window.navigator.userAgent)) return;
  window.scrollTo({ top: 0 });
}

function readLegacy(key: string): unknown {
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

type Props = {
  onHome?: () => void;
  /** Accepted for the app shell's call site; the level comes from the stored settings. */
  difficulty?: string;
};

export function PolygonAssemblyPuzzle({ onHome }: Props = {}) {
  // Cumulative score, shared with the home page (key 'assembly:score').
  const [, reportScore] = useTestScore('polygon-assembly');
  const [stored, setStored] = useLocalStorage<unknown>('assembly:settings', null);
  const settings = useMemo(() => loadSettings(stored, readLegacy), [stored]);
  const setSettings = useCallback((s: Settings) => setStored(s), [setStored]);
  const history = useSignatureHistory('assembly:sigHistory', { max: 60 });
  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) => [previewSignature(settings, s)],
      }).seed,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [history.recent, settings.difficulty],
  );
  const seedState = useSeed('assembly:lastSeed', undefined, { pickSeed });
  const seed = seedState.seed;

  const [phase, setPhase] = useState<Phase>('setup');
  const [mode, setMode] = useState<PracticeMode>('practice');
  const [puzzles, setPuzzles] = useState<AssemblyPuzzle[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  /** Practice: items already checked. */
  const [checked, setChecked] = useState<boolean[]>([]);
  /** Exam: sheet submitted. */
  const [submitted, setSubmitted] = useState(false);
  const [limitSec, setLimitSec] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  const [pending, setPending] = useState<{ seed: number; settings: Settings } | null>(null);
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
  // Submitting by hand with blanks left asks once; the clock running out does not.
  const submitByHand = useCallback(() => {
    const blank = answers.filter((a) => a === null).length;
    if (blank > 0 && !window.confirm(`ยังเว้นว่าง ${blank} ข้อ ส่งเลยไหม?`)) return;
    submitExam();
  }, [answers, submitExam]);

  // Building a sheet takes a moment (every wrong set is proven untileable),
  // so show a loading card and build on the next tick.
  const launch = useCallback(
    (s: number) => {
      seedState.commit(s);
      setPending({ seed: s, settings });
      setPhase('loading');
      toTop();
    },
    [seedState, settings],
  );
  useEffect(() => {
    if (phase !== 'loading' || !pending) return;
    const id = window.setTimeout(() => {
      const pz = generateSession(pending.settings, pending.seed);
      history.add(pz.map(signatureOf));
      setPuzzles(pz);
      setAnswers(pz.map(() => null));
      setChecked(pz.map(() => false));
      setSubmitted(false);
      setMode(pending.settings.mode);
      setLimitSec(examLimitSec(pending.settings));
      resetTimer();
      setPending(null);
      setPhase('sheet');
    }, 30);
    return () => window.clearTimeout(id);
    // history.add and resetTimer are stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, pending]);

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
      // Change freely; tap the same option again to leave it blank.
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
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 flex items-center gap-4">
          <button
            onClick={onHome}
            disabled={!onHome}
            aria-label="Back to home"
            className="group flex items-center gap-3 rounded-md px-1 -mx-1 enabled:hover:bg-bg-card-hover transition"
          >
            <LogoMark />
            <div className="font-mono text-xs text-text-dim leading-tight text-left">
              <div className="group-enabled:group-hover:text-text">Polygon Assembly · ประกอบรูป</div>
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
                    <span className="tabular-nums">
                      {mode === 'exam' ? fmtClock(clock.remaining ?? 0) : formatDuration(elapsed)}
                    </span>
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
          <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-8 text-center text-sm text-text-dim" role="status">
            กำลังสร้างโจทย์และตรวจว่าแต่ละข้อมีคำตอบเดียว…
          </div>
        )}

        {phase === 'sheet' && (
          <>
            <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-text-dim/80">
              <span>Seed #{seed}</span>
              <span>·</span>
              <span>{mode === 'exam' ? 'จำลองสอบ (Exam)' : 'ฝึก (Practice)'}</span>
              {mode === 'exam' && !submitted && (
                <span>· เวลารวม {fmtClock(limitSec)} (ประมาณการเพื่อฝึก ไม่ใช่เวลาทางการ)</span>
              )}
            </div>
            <div className="flex flex-col gap-12 pb-28">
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
              onSubmit={submitByHand}
              onSummary={() => {
                setPhase('summary');
                toTop();
              }}
              onPdf={() => exportPolygonAssemblyPdf(puzzles)}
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
  settings: Settings;
  onChange: (s: Settings) => void;
  onStart: () => void;
  seedState: UseSeed;
  onApplySeed: () => void;
  onReplay: () => void;
}) {
  const levels: { value: DifficultyOrMixed; label: string }[] = [
    { value: 'easy', label: 'Easy' },
    { value: 'medium', label: 'Medium' },
    { value: 'hard', label: 'Hard' },
    { value: 'expert', label: 'Expert' },
    { value: 'mixed', label: 'Mixed' },
  ];
  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <h2 className="font-display text-2xl font-medium text-text">Polygon Assembly</h2>
      <p className="text-sm text-text-dim mt-1 mb-6 leading-relaxed">
        ประกอบรูป (แบบ Form Board) — ดูรูปเป้าหมาย แล้วเลือกชุดชิ้นส่วน (A–E) ชุดเดียวที่นำมาหมุนแล้วต่อกันได้รูปเป้าหมายพอดี
        ไม่มีช่องว่าง ไม่ทับกัน ห้ามพลิกกลับด้าน ทุกชุดมีจำนวนชิ้นและพื้นที่รวมเท่ากัน ต่างกันแค่ชิ้นที่เกือบใช่
      </p>
      <div className="space-y-5">
        <div>
          <div className="text-xs text-text-dim mb-2">โหมด (Mode)</div>
          <ExamModeToggle value={settings.mode} onChange={(m) => onChange({ ...settings, mode: m })} />
          {settings.mode === 'exam' && (
            <p className="mt-1.5 text-[11px] text-text-dim/80">
              เวลา {fmtClock(examLimitSec(settings))} สำหรับ {settings.count} ข้อ — เป็นค่าประมาณเพื่อการฝึก ไม่ใช่เวลาทางการของ SIAP/TG
              · ตอบผิดหัก 1/{EXAM_K - 1} คะแนน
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
                max={40}
                value={settings.count}
                onChange={(e) => onChange({ ...settings, count: Math.max(1, Math.min(40, Number(e.target.value) || 1)) })}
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
          <span className="hidden sm:inline text-text-dim/70"> · ชุดไหนประกอบเป็นรูปเป้าหมายได้พอดี</span>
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
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 items-start">
        <TargetCard puzzle={puzzle} />
        {puzzle.options.map((o, c) => (
          <OptionCard
            key={c}
            option={o}
            letter={LETTERS[c]!}
            stageHalf={puzzle.stageHalf}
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
    <div className="rounded-xl border border-border bg-bg-card p-3 md:p-4 grid gap-4 md:grid-cols-[280px_1fr]">
      <div className="max-w-[300px] w-full mx-auto md:mx-0">
        <AssemblyReplay puzzle={puzzle} initial={puzzle.correctIndex} reduced={reduced} />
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
          กดตัวอักษรเหนือภาพเพื่อดูแต่ละชุดลองประกอบ · ชิ้นขอบแดง = ชิ้นที่ลงช่องไม่ได้ · สีแดงจาง = ช่องว่างที่เหลือ · สีส้ม = ส่วนที่ล้นหรือทับ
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
      <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-2">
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

const FAULT_TIP: Record<Fault, string> = {
  angle: 'ชิ้นที่มุมต่างไป — ลองเทียบมุมแหลม/มุมป้านของแต่ละชิ้นกับมุมของเป้า',
  edge: 'ชิ้นที่ด้านยาวไม่ตรง — นับความยาวด้านเทียบกับขอบเป้า',
  mirror: 'ชิ้นกลับด้าน — หมุนชิ้นในใจให้ขอบยาวตรงกับช่อง แล้วดูว่าส่วนเว้าอยู่ฝั่งเดียวกันไหม',
  transfer: 'ชุดที่ตัดใหม่ — ดูขนาดชิ้นเทียบกับช่องที่ต้องเติม',
};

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
  const by: Record<Difficulty, { c: number; t: number }> = {
    easy: { c: 0, t: 0 },
    medium: { c: 0, t: 0 },
    hard: { c: 0, t: 0 },
    expert: { c: 0, t: 0 },
  };
  for (const r of scored) {
    by[r.puzzle.difficulty].t++;
    if (r.correct) by[r.puzzle.difficulty].c++;
  }
  // Which near-miss fooled the solver most often.
  const fooled = new Map<Fault, number>();
  for (const r of answered) {
    if (r.correct) continue;
    for (const f of r.puzzle.options[r.selected!]!.faults) fooled.set(f, (fooled.get(f) ?? 0) + 1);
  }
  const top = [...fooled.entries()].sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="rounded-2xl border border-border bg-bg-card p-6 md:p-8">
        <ResultHeader correct={correct} total={scored.length} title="สรุปผล · Polygon Assembly" className="mb-4" />
        <p className="text-sm text-text-dim">
          {mode === 'exam' ? `ถูก ${correct} จาก ${results.length} ข้อ` : `ฝึกไป ${answered.length} ข้อ ถูก ${correct} ข้อ`} · เวลา{' '}
          {fmtClock(elapsedSec)}
        </p>
        {top && <p className="mt-2 text-sm text-text-dim">พลาดบ่อยสุด: {FAULT_TIP[top[0]]}</p>}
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

export default PolygonAssemblyPuzzle;
