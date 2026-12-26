import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { DIFFICULTIES, DIFFICULTY_LABEL, OPTION_LABELS, type MatrixItem, type RuleKind, type Settings } from './types';
import { DIFFICULTY_HINT, LEVELS } from './difficulty';
import { generateSession, signatureOf, type MatrixSession } from './generate';
import { RULE_NAME } from './describe';
import { ItemView } from './ItemView';
import { HowToPlay } from './HowToPlay';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { formatDuration, useTimer } from '@/rotation-puzzle/hooks/useTimer';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { ResultHeader } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
import { ExamModeToggle, ExamResult, fmtClock, tallyAnswers, useExamClock } from '@/shared/exam';

const QUESTION_COUNTS = [6, 10, 15, 20];
const K = 6;

const DEFAULT_SETTINGS: Settings = { difficulty: 'normal', questionCount: 10, mode: 'practice' };

type Phase = 'setup' | 'sheet' | 'summary';

export function AbstractMatricesPuzzle({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('abstract-matrices');
  const [stored, setSettings] = useLocalStorage<Settings>('abstractMatrices:settings', DEFAULT_SETTINGS);
  const settings: Settings = { ...DEFAULT_SETTINGS, ...stored };
  const history = useSignatureHistory('abstractMatrices:sigHistory', { max: 80 });

  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) => [signatureOf(generateSession(s, 1, settings.difficulty).items[0]!)],
      }).seed,
    [history.recent, settings.difficulty],
  );
  const seedState = useSeed('abstractMatrices:lastSeed', undefined, { pickSeed });

  const [phase, setPhase] = useState<Phase>('setup');
  const [session, setSession] = useState<MatrixSession | null>(null);
  const [mode, setMode] = useState(settings.mode);
  const [answers, setAnswers] = useState<Array<number | null>>([]);
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const [idx, setIdx] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [examElapsed, setExamElapsed] = useState(0);

  const running = phase === 'sheet' && !submitted;
  const practiceTimer = useTimer(running && mode === 'practice');
  const submitRef = useRef<() => void>(() => {});
  const limit = session ? LEVELS[session.difficulty].examSecPerItem * session.items.length : null;
  const clock = useExamClock(mode === 'exam' ? limit : null, running && mode === 'exam', () => submitRef.current());

  const launch = useCallback(
    (seed: number) => {
      seedState.commit(seed);
      const sess = generateSession(seed, settings.questionCount, settings.difficulty);
      history.add(sess.items.map(signatureOf));
      setSession(sess);
      setMode(settings.mode);
      setAnswers(Array(sess.items.length).fill(null));
      setRevealed(Array(sess.items.length).fill(false));
      setIdx(0);
      setSubmitted(false);
      setExamElapsed(0);
      practiceTimer.reset();
      setPhase('sheet');
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [settings.questionCount, settings.difficulty, settings.mode, seedState, history],
  );

  const start = useCallback(() => launch(seedState.fresh()), [launch, seedState]);
  const replay = useCallback(() => launch(seedState.seed), [launch, seedState.seed]);
  const applySeed = useCallback(() => {
    const n = seedState.applyDraft();
    if (n !== null) launch(n);
  }, [seedState, launch]);

  const pick = useCallback(
    (i: number) => {
      if (!session || submitted) return;
      if (mode === 'practice') {
        if (revealed[idx]) return;
        setAnswers((a) => a.map((v, j) => (j === idx ? i : v)));
        setRevealed((r) => r.map((v, j) => (j === idx ? true : v)));
        reportScore(i === session.items[idx]!.answerIndex ? 1 : 0, 1);
      } else {
        setAnswers((a) => a.map((v, j) => (j === idx ? (v === i ? null : i) : v)));
      }
    },
    [session, submitted, mode, revealed, idx, reportScore],
  );

  const submit = useCallback(() => {
    if (!session || submitted) return;
    if (mode === 'exam') {
      const right = session.items.filter((it, i) => answers[i] === it.answerIndex).length;
      reportScore(right, session.items.length);
      setExamElapsed(clock.elapsed);
    }
    setSubmitted(true);
    setPhase('summary');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  }, [session, submitted, mode, answers, reportScore, clock.elapsed]);
  submitRef.current = submit;

  const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
  const item = session?.items[idx];
  const answeredCount = answers.filter((a) => a !== null).length;

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && <HowToPlay onClose={() => setShowHelp(false)} />}
      <Header
        onHome={onHome}
        title="Abstract Matrices"
        meta={phase !== 'setup' && session ? `${DIFFICULTY_LABEL[session.difficulty]} · #${session.seed}` : null}
        score={score}
        accuracy={accuracy}
        onReset={() => {
          if (score.total === 0) return;
          if (typeof window !== 'undefined' && !window.confirm('Reset score to 0/0?')) return;
          resetScore();
        }}
        clock={
          phase === 'sheet' && !submitted
            ? mode === 'exam'
              ? `⏱ ${fmtClock(clock.remaining ?? 0)}`
              : formatDuration(practiceTimer.elapsed)
            : null
        }
        onHelp={() => setShowHelp(true)}
      />

      <main className="max-w-6xl mx-auto px-3 md:px-8 py-5 md:py-8">
        {phase === 'setup' && (
          <SetupScreen settings={settings} onChange={setSettings} onStart={start} seedState={seedState} onApplySeed={applySeed} onReplay={replay} />
        )}

        {phase === 'sheet' && session && item && (
          <div className="pb-24">
            <Palette
              count={session.items.length}
              idx={idx}
              onGo={setIdx}
              state={(i) =>
                submitted || revealed[i]
                  ? answers[i] === session.items[i]!.answerIndex
                    ? 'right'
                    : answers[i] === null
                      ? 'blank'
                      : 'wrong'
                  : answers[i] !== null
                    ? 'answered'
                    : 'open'
              }
            />
            <ItemView
              key={`${session.seed}-${idx}`}
              item={item}
              number={idx + 1}
              picked={answers[idx] ?? null}
              reveal={submitted || revealed[idx]!}
              onPick={pick}
            />
            {mode === 'exam' && !submitted && (
              <p className="mt-3 text-center text-xs text-text-dim">กดตัวเลือกเดิมซ้ำเพื่อเว้นว่าง · เปลี่ยนคำตอบได้จนกว่าจะส่ง</p>
            )}
          </div>
        )}

        {phase === 'summary' && session && (
          <SummaryScreen
            session={session}
            answers={answers}
            mode={mode}
            elapsedSec={mode === 'exam' ? examElapsed : practiceTimer.elapsed / 1000}
            onReview={() => {
              setIdx(0);
              setPhase('sheet');
            }}
            onReplay={replay}
            onAgain={() => setPhase('setup')}
          />
        )}
      </main>

      {phase === 'sheet' && session && (
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-bg">
          <div className="max-w-6xl mx-auto px-3 md:px-8 py-3 flex items-center justify-between gap-2">
            <button
              onClick={() => (submitted ? setPhase('summary') : setPhase('setup'))}
              className="px-3 py-2 rounded-lg font-mono text-[11px] text-text-dim hover:text-text hover:bg-bg-card-hover border border-border"
            >
              {submitted ? '← สรุปผล' : '← ออก'}
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIdx((i) => Math.max(0, i - 1))}
                disabled={idx === 0}
                className="px-3 py-2 rounded-lg font-mono text-xs border border-border text-text disabled:opacity-30"
              >
                ←
              </button>
              <span className="font-mono text-xs text-text-dim tabular-nums">
                {idx + 1}/{session.items.length}
                {mode === 'exam' && !submitted && <span className="hidden sm:inline"> · ตอบแล้ว {answeredCount}</span>}
              </span>
              {idx < session.items.length - 1 ? (
                <button
                  onClick={() => setIdx((i) => Math.min(session.items.length - 1, i + 1))}
                  disabled={mode === 'practice' && !submitted && !revealed[idx]}
                  className={clsx(
                    'px-4 py-2 rounded-lg font-mono text-xs transition',
                    mode === 'practice' && !submitted && !revealed[idx] ? 'border border-border text-text-dim/50' : 'bg-accent text-bg',
                  )}
                >
                  {mode === 'practice' && !submitted ? 'ข้อต่อไป →' : '→'}
                </button>
              ) : null}
              {!submitted && (mode === 'exam' || idx === session.items.length - 1) && (
                <button
                  onClick={() => {
                    if (mode === 'exam' && answeredCount < session.items.length && typeof window !== 'undefined') {
                      if (!window.confirm(`ยังเว้นว่าง ${session.items.length - answeredCount} ข้อ ส่งเลยไหม?`)) return;
                    }
                    submit();
                  }}
                  disabled={mode === 'practice' && !revealed[idx]}
                  className="px-4 py-2 rounded-lg font-mono text-xs bg-accent text-bg disabled:opacity-40"
                >
                  {mode === 'exam' ? 'ส่งคำตอบ' : 'ดูสรุป →'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── pieces ───────────────────────────────────────────────────────────────────

function Palette({
  count,
  idx,
  onGo,
  state,
}: {
  count: number;
  idx: number;
  onGo: (i: number) => void;
  state: (i: number) => 'open' | 'answered' | 'right' | 'wrong' | 'blank';
}) {
  return (
    <div className="mb-4 flex flex-wrap justify-center gap-1.5" aria-label="Questions">
      {Array.from({ length: count }, (_, i) => {
        const s = state(i);
        return (
          <button
            key={i}
            onClick={() => onGo(i)}
            aria-current={i === idx}
            className={clsx(
              'w-8 h-8 rounded-md font-mono text-xs tabular-nums border transition',
              i === idx && 'ring-2 ring-accent/50',
              s === 'open' && 'border-border bg-bg-card text-text-dim',
              s === 'answered' && 'border-accent bg-accent/10 text-accent',
              s === 'right' && 'border-correct bg-correct/10 text-correct',
              s === 'wrong' && 'border-wrong bg-wrong/10 text-wrong',
              s === 'blank' && 'border-border-strong bg-bg text-text-dim',
            )}
          >
            {i + 1}
          </button>
        );
      })}
    </div>
  );
}

function Header({
  onHome,
  title,
  meta,
  score,
  accuracy,
  onReset,
  clock,
  onHelp,
}: {
  onHome?: () => void;
  title: string;
  meta: string | null;
  score: { correct: number; total: number };
  accuracy: number;
  onReset: () => void;
  clock: string | null;
  onHelp: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg">
      <div className="max-w-6xl mx-auto px-3 md:px-8 py-3 flex items-center gap-3 md:gap-4">
        <button
          onClick={onHome}
          aria-label="Back to home"
          className="group flex items-center gap-3 rounded-md px-1 -mx-1 hover:bg-bg-card-hover transition"
        >
          <LogoMark />
          <div className="font-mono text-xs text-text-dim leading-tight text-left">
            <div className="group-hover:text-text">{title}</div>
            <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>
          </div>
        </button>
        {meta && <div className="hidden md:block ml-2 font-mono text-xs text-text-dim/70">{meta}</div>}
        <div className="ml-auto flex items-center gap-2 md:gap-4 font-mono text-xs">
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
            <span className="text-text-dim/70">Score</span>
            <span className="text-text tabular-nums">
              {score.correct}
              <span className="text-text-dim/60">/{score.total}</span>
            </span>
            <span className="text-accent tabular-nums">{accuracy}%</span>
            <button onClick={onReset} disabled={score.total === 0} aria-label="Reset score" className="text-text-dim/70 hover:text-wrong disabled:opacity-30">
              ↺
            </button>
          </div>
          {clock && (
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-border bg-bg-card text-text tabular-nums">{clock}</div>
          )}
          <button
            onClick={onHelp}
            aria-label="How to play"
            className="px-2.5 py-1.5 rounded-md border border-border bg-bg-card text-text-dim hover:text-text transition text-[11px]"
          >
            ?
          </button>
        </div>
      </div>
    </header>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      role="radio"
      aria-checked={active}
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
  const limit = LEVELS[settings.difficulty].examSecPerItem * settings.questionCount;
  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <h2 className="font-display text-2xl font-medium text-text">Abstract Matrices</h2>
      <p className="text-sm text-text-dim mt-1 mb-6 leading-relaxed">
        เมทริกซ์ภาพ 3×3 ขาดช่องขวาล่าง หากฎของแต่ละแถว แล้วเลือกภาพที่ถูกจาก 6 ตัวเลือก รูปแบบแนว SIAP logical test
      </p>
      <div className="space-y-5">
        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">ระดับ (Difficulty)</label>
          <div role="radiogroup" className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {DIFFICULTIES.map((d) => (
              <Chip key={d} active={settings.difficulty === d} onClick={() => onChange({ ...settings, difficulty: d })}>
                {DIFFICULTY_LABEL[d]}
              </Chip>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-text-dim/80">{DIFFICULTY_HINT[settings.difficulty]}</p>
        </div>
        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">จำนวนข้อ (Questions)</label>
          <div role="radiogroup" className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {QUESTION_COUNTS.map((c) => (
              <Chip key={c} active={settings.questionCount === c} onClick={() => onChange({ ...settings, questionCount: c })}>
                {c}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">โหมด (Mode)</label>
          <ExamModeToggle value={settings.mode} onChange={(m) => onChange({ ...settings, mode: m })} />
          {settings.mode === 'exam' && (
            <p className="mt-2 text-[11px] text-text-dim/80">
              เวลา {fmtClock(limit)} ({LEVELS[settings.difficulty].examSecPerItem} วินาที/ข้อ) — เวลาฝึกโดยประมาณ ไม่ใช่เวลาทางการของ SIAP ·
              ผิดข้อละ −1/{K - 1}
            </p>
          )}
        </div>
      </div>
      <div className="mt-6">
        <label className="block font-mono text-[11px] text-text-dim mb-2">Seed — ใส่เลขเดิมเพื่อทำชุดเดิมซ้ำ</label>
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
      <button onClick={onStart} className="mt-7 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold transition">
        เริ่ม →
      </button>
    </div>
  );
}

function SummaryScreen({
  session,
  answers,
  mode,
  elapsedSec,
  onReview,
  onReplay,
  onAgain,
}: {
  session: MatrixSession;
  answers: Array<number | null>;
  mode: Settings['mode'];
  elapsedSec: number;
  onReview: () => void;
  onReplay: () => void;
  onAgain: () => void;
}) {
  const total = session.items.length;
  const correct = session.items.filter((it, i) => answers[i] === it.answerIndex).length;
  const tally = tallyAnswers(answers, (a, i) => a === session.items[i]!.answerIndex, K);

  // Accuracy by rule kind: which rules cost points.
  const byKind = useMemo(() => {
    const m = new Map<RuleKind, { n: number; ok: number }>();
    session.items.forEach((it: MatrixItem, i) => {
      for (const a of it.attrs.filter((x) => x.ruled)) {
        const e = m.get(a.rule.kind) ?? { n: 0, ok: 0 };
        e.n++;
        if (answers[i] === it.answerIndex) e.ok++;
        m.set(a.rule.kind, e);
      }
    });
    return [...m.entries()];
  }, [session, answers]);

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="rounded-2xl border border-border bg-bg-card p-6 md:p-8">
        <ResultHeader correct={correct} total={total} className="mb-4" />
        <p className="text-text-dim text-sm mb-5">
          {DIFFICULTY_LABEL[session.difficulty]} · {mode === 'exam' ? 'จำลองสอบ' : 'ฝึก'} · ถูก {correct}/{total} · เวลา {fmtClock(elapsedSec)}
          {total > 0 && ` · เฉลี่ย ${Math.round(elapsedSec / total)} วินาที/ข้อ`}
        </p>
        <div className="mb-5">
          <div className="font-mono text-[11px] text-text-dim mb-2">ความแม่นตามชนิดกฎ (ข้อที่มีกฎนั้น)</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {byKind.map(([k, v]) => (
              <div key={k} className="rounded-md border border-border bg-bg/40 px-3 py-2 text-xs">
                <div className="text-text">{RULE_NAME[k]}</div>
                <div className="text-text-dim tabular-nums">
                  {v.ok}/{v.n}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="font-mono text-[11px] text-text-dim/70 mb-5">Seed #{session.seed} — เล่นซ้ำเพื่อทำชุดเดิม</div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={onReview} className="px-4 py-3 rounded-xl border border-border text-text-dim hover:text-text font-mono text-sm">
            ← ดูเฉลยทีละข้อ
          </button>
          <button onClick={onReplay} className="px-4 py-3 rounded-xl border border-accent/40 text-accent hover:bg-accent/10 font-mono text-sm">
            ทำชุดนี้ซ้ำ
          </button>
          <button onClick={onAgain} className="flex-1 px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
            ชุดใหม่
          </button>
        </div>
      </div>
      {mode === 'exam' && <ExamResult tally={tally} elapsedSec={elapsedSec} />}
      <div className="rounded-2xl border border-border bg-bg-card p-4">
        <div className="font-mono text-[11px] text-text-dim mb-2">คำตอบทีละข้อ</div>
        <div className="flex flex-wrap gap-1.5 text-xs font-mono">
          {session.items.map((it, i) => {
            const a = answers[i];
            const ok = a === it.answerIndex;
            return (
              <span
                key={i}
                className={clsx(
                  'rounded px-2 py-1 border',
                  a === null ? 'border-border text-text-dim' : ok ? 'border-correct text-correct' : 'border-wrong text-wrong',
                )}
              >
                {i + 1}: {a === null ? '–' : OPTION_LABELS[a]}
                {!ok && ` (${OPTION_LABELS[it.answerIndex]})`}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
