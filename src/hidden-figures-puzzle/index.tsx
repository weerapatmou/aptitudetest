import { useCallback, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import clsx from 'clsx';
import type { Difficulty, HiddenSession, Settings } from './types';
import { DIFFICULTY_LABEL, LABELS } from './types';
import { generateSession, legendSignature, signatureOf } from './generate';
import { DIFFICULTY_HINT, LEVELS } from './difficulty';
import { ShapeLegend } from './ShapeLegend';
import { ItemCard } from './ItemCard';
import { HowToPlay } from './HowToPlay';
import { exportHiddenFiguresPdf } from './exportPdf';
import { EXAM_K, ExamNotice, ExamTimeHint, confirmBlanks, examLimitSec } from './exam';
import { useLocalStorage } from '../rotation-puzzle/hooks/useLocalStorage';
import { formatDuration, useTimer } from '../rotation-puzzle/hooks/useTimer';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { ResultHeader } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
import { ExamModeToggle, ExamResult, fmtClock, tallyAnswers, useExamClock, type PracticeMode } from '@/shared/exam';

const COUNT_PRESETS = [8, 16, 24] as const;
const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];
const DEFAULT_SETTINGS: Required<Settings> = { questionCount: 8, difficulty: 'normal', mode: 'practice' };

/** Saved settings from any earlier version load safely: unknown or bad fields fall back to defaults. */
export function sanitizeSettings(raw: unknown): Required<Settings> {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const difficulty = DIFFICULTIES.includes(r.difficulty as Difficulty) ? (r.difficulty as Difficulty) : DEFAULT_SETTINGS.difficulty;
  const n = Number(r.questionCount);
  const questionCount = Number.isFinite(n) && n >= 1 ? Math.min(40, Math.round(n)) : DEFAULT_SETTINGS.questionCount;
  const mode: PracticeMode = r.mode === 'exam' ? 'exam' : 'practice';
  return { questionCount, difficulty, mode };
}

type Phase = 'setup' | 'sheet' | 'summary';

/** Scroll to the top (skipped under jsdom, which does not implement it). */
function toTop() {
  if (typeof window === 'undefined' || /jsdom/i.test(window.navigator.userAgent)) return;
  window.scrollTo({ top: 0 });
}

type Props = { onHome?: () => void };

export function HiddenFiguresPuzzle({ onHome }: Props = {}) {
  // Cumulative score, shared with the home page (key 'hiddenFigures:score').
  const [, reportScore] = useTestScore('hidden-figures');
  const [stored, setSettings] = useLocalStorage<Settings>('hiddenFigures:settings', DEFAULT_SETTINGS);
  const settings = sanitizeSettings(stored);
  const history = useSignatureHistory('hiddenFigures:sigHistory', { max: 60 });
  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) => [legendSignature(s, settings.difficulty)],
      }).seed,
    [history.recent, settings.difficulty],
  );
  const seedState = useSeed('hiddenFigures:lastSeed', undefined, { pickSeed });
  const seed = seedState.seed;

  const [phase, setPhase] = useState<Phase>('setup');
  const [mode, setMode] = useState<PracticeMode>('practice');
  const [session, setSession] = useState<HiddenSession | null>(null);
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
    if (submitted || !session) return;
    setSubmitted(true);
    const right = session.items.filter((it, i) => answers[i] === it.answerIndex).length;
    reportScore(right, session.items.length);
    setPhase('summary');
    toTop();
  }, [submitted, session, answers, reportScore]);

  const clock = useExamClock(mode === 'exam' ? limitSec : null, running && mode === 'exam', submitExam);

  const launch = useCallback(
    (s: number) => {
      seedState.commit(s);
      const sess = generateSession(s, settings.questionCount, settings.difficulty);
      history.add([signatureOf(sess)]);
      setSession(sess);
      setAnswers(sess.items.map(() => null));
      setChecked(sess.items.map(() => false));
      setSubmitted(false);
      setMode(settings.mode);
      setLimitSec(examLimitSec(settings.difficulty, sess.items.length));
      resetTimer();
      setPhase('sheet');
      toTop();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [settings.questionCount, settings.difficulty, settings.mode, seedState, history, resetTimer],
  );
  const startSession = useCallback(() => launch(seedState.fresh()), [launch, seedState]);
  const replaySet = useCallback(() => launch(seed), [launch, seed]);
  const applyTypedSeed = useCallback(() => {
    const n = seedState.applyDraft();
    if (n !== null) launch(n);
  }, [seedState, launch]);

  const select = useCallback(
    (q: number, c: number) => {
      if (!session) return;
      if (mode === 'practice') {
        if (checked[q]) return;
        setAnswers((a) => a.map((v, i) => (i === q ? c : v)));
        setChecked((a) => a.map((v, i) => (i === q ? true : v)));
        reportScore(c === session.items[q]!.answerIndex ? 1 : 0, 1);
        return;
      }
      if (submitted) return;
      // Exam: tap the same letter again to clear it (leave the item blank).
      setAnswers((a) => a.map((v, i) => (i === q ? (v === c ? null : c) : v)));
    },
    [mode, checked, submitted, session, reportScore],
  );

  const revealedAt = (i: number) => (mode === 'practice' ? !!checked[i] : submitted);
  const answered = answers.filter((a) => a !== null).length;
  const right = session ? session.items.filter((it, i) => answers[i] === it.answerIndex).length : 0;

  return (
    // --hf-u: px per lattice unit, shared by the legend and every figure.
    <div className="min-h-full bg-instrument [--hf-u:14px] sm:[--hf-u:16px] md:[--hf-u:20px]">
      {showHelp && <HowToPlay onClose={() => setShowHelp(false)} />}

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
              <div className="group-enabled:group-hover:text-text">Hidden Figures · ภาพซ่อน</div>
              <div className="text-[11px] text-text-dim/70 group-enabled:group-hover:text-accent">
                {onHome ? '← Aptitude Practice' : 'Aptitude Practice'}
              </div>
            </div>
          </button>
          <div className="ml-auto flex items-center gap-3 font-mono text-xs">
            {phase === 'sheet' && (
              <div
                role="timer"
                className={clsx(
                  'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border bg-bg-card',
                  mode === 'exam' && clock.remaining !== null && clock.remaining < 60 && !submitted
                    ? 'border-wrong text-wrong'
                    : 'border-border',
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

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-5 md:py-8">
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

        {phase === 'sheet' && session && (
          <div className="pb-28">
            <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-text-dim/80">
              <span>Seed #{session.seed}</span>
              <span>·</span>
              <span>{DIFFICULTY_LABEL[session.difficulty]}</span>
              <span>·</span>
              <span>{mode === 'exam' ? 'จำลองสอบ (Exam)' : 'ฝึก (Practice)'}</span>
            </div>
            {mode === 'exam' && !submitted && <ExamNotice limitSec={limitSec} />}
            <div className="sticky top-[57px] z-20 mb-4 rounded-xl border border-border bg-bg-card px-3 py-2 shadow-sm">
              <div className="text-[11px] text-text-dim/70 mb-1.5 text-center">
                รูปต้นแบบ — ซ่อนอยู่ในแต่ละข้อ 1 รูป ขนาดและมุมเท่านี้พอดี
              </div>
              <ShapeLegend legend={session.legend} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-start">
              {session.items.map((item, i) => (
                <ItemCard
                  key={`${session.seed}-${i}`}
                  item={item}
                  index={i}
                  legend={session.legend}
                  selected={answers[i] ?? null}
                  revealed={revealedAt(i)}
                  mode={mode}
                  reduced={reduced}
                  onSelect={(c) => select(i, c)}
                />
              ))}
            </div>
            <BottomBar
              mode={mode}
              submitted={submitted}
              answered={answered}
              right={right}
              total={session.items.length}
              onEnd={() => setPhase('setup')}
              onSubmit={() => {
                if (!confirmBlanks(session.items.length - answered)) return;
                submitExam();
              }}
              onSummary={() => {
                setPhase('summary');
                toTop();
              }}
              onPdf={() => exportHiddenFiguresPdf(session)}
            />
          </div>
        )}

        {phase === 'summary' && session && (
          <SummaryScreen
            session={session}
            answers={answers}
            mode={mode}
            elapsedSec={mode === 'exam' ? clock.elapsed : elapsed / 1000}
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

// ── Setup ─────────────────────────────────────────────────────────────────────

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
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
      <h2 className="font-display text-2xl font-medium text-text">Hidden Figures</h2>
      <p className="text-sm text-text-dim mt-1 mb-6 leading-relaxed">
        ภาพซ่อน — มีรูปง่าย ๆ 5 รูป (A–E) แต่ละข้อมีรูปเส้นซับซ้อนที่ซ่อนรูปเหล่านี้ไว้{' '}
        <strong className="text-text">รูปเดียว ขนาดและมุมเดิมพอดี</strong> ไม่หมุน ไม่ย่อขยาย หาให้เจอว่าเป็นรูปไหน
        ระวังรูปที่ "เกือบครบ" แต่ขาดด้านเดียว ฝึกให้คุ้นกับรูปแบบข้อสอบ ไม่ใช่จำข้อ — ทุกชุดสร้างใหม่ไม่ซ้ำ
      </p>
      <div className="space-y-5">
        <div>
          <div className="text-xs text-text-dim mb-2">โหมด (Mode)</div>
          <ExamModeToggle value={settings.mode} onChange={(m) => onChange({ ...settings, mode: m })} />
          {settings.mode === 'exam' && <ExamTimeHint difficulty={settings.difficulty} count={settings.questionCount} />}
        </div>
        <div>
          <div className="text-xs text-text-dim mb-2">ระดับ (Difficulty)</div>
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {DIFFICULTIES.map((d) => (
              <Chip key={d} active={settings.difficulty === d} onClick={() => onChange({ ...settings, difficulty: d })}>
                {DIFFICULTY_LABEL[d]}
              </Chip>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-text-dim/80">{DIFFICULTY_HINT[settings.difficulty]}</p>
        </div>
        <div>
          <div className="text-xs text-text-dim mb-2">จำนวนข้อ (Questions)</div>
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {COUNT_PRESETS.map((c) => (
              <Chip key={c} active={settings.questionCount === c} onClick={() => onChange({ ...settings, questionCount: c })}>
                {c}
              </Chip>
            ))}
            <label className="flex items-center gap-2 px-2 py-1 text-[11px] text-text-dim font-mono">
              Custom
              <input
                type="number"
                min={1}
                max={40}
                value={settings.questionCount}
                onChange={(e) =>
                  onChange({ ...settings, questionCount: Math.max(1, Math.min(40, Number(e.target.value) || 1)) })
                }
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

// ── Bottom bar ────────────────────────────────────────────────────────────────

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
    <div className="fixed bottom-0 inset-x-0 z-30 border-t border-border bg-bg">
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

// ── Summary ───────────────────────────────────────────────────────────────────

function SummaryScreen({
  session,
  answers,
  mode,
  elapsedSec,
  onReview,
  onReplay,
  onAgain,
}: {
  session: HiddenSession;
  answers: (number | null)[];
  mode: PracticeMode;
  elapsedSec: number;
  onReview: () => void;
  onReplay: () => void;
  onAgain: () => void;
}) {
  const items = session.items;
  const answeredIdx = items.map((_, i) => i).filter((i) => answers[i] !== null && answers[i] !== undefined);
  const scored = mode === 'exam' ? items.map((_, i) => i) : answeredIdx;
  const correct = scored.filter((i) => answers[i] === items[i]!.answerIndex).length;
  const tally = tallyAnswers(answers, (a, i) => a === items[i]!.answerIndex, EXAM_K);
  // Wrong picks that were an "almost there" shape (every edge but one drawn).
  const almostPicks = answeredIdx.filter((i) => {
    const a = answers[i]!;
    return a !== items[i]!.answerIndex && items[i]!.near[a]!.coveredCount === session.legend[a]!.edges.length - 1;
  }).length;
  const wrongPicks = answeredIdx.filter((i) => answers[i] !== items[i]!.answerIndex).length;
  const byShape = session.legend.map((_, si) => {
    const qs = scored.filter((i) => items[i]!.answerIndex === si);
    return { total: qs.length, found: qs.filter((i) => answers[i] === si).length };
  });

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="rounded-2xl border border-border bg-bg-card p-6 md:p-8">
        <ResultHeader correct={correct} total={scored.length} title="สรุปผล · Hidden Figures" className="mb-4" />
        <p className="text-sm text-text-dim">
          {DIFFICULTY_LABEL[session.difficulty]} ·{' '}
          {mode === 'exam' ? `ถูก ${correct} จาก ${items.length} ข้อ` : `ฝึกไป ${answeredIdx.length} ข้อ ถูก ${correct} ข้อ`} · เวลา{' '}
          {fmtClock(elapsedSec)}
        </p>
        {wrongPicks > 0 && (
          <p className="mt-2 text-sm text-text-dim">
            ตอบผิด {wrongPicks} ข้อ — {almostPicks} ข้อเป็นรูปที่ "เกือบครบ" (ขาดแค่ด้านเดียว) ·
            ก่อนตอบให้ไล่ตรวจให้ครบทุกด้าน
          </p>
        )}
        <div className="mt-5">
          <div className="text-xs text-text-dim mb-2">หาเจอ แยกตามรูปที่ซ่อน</div>
          <div className="grid grid-cols-5 gap-2">
            {byShape.map((s, i) => (
              <div key={i} className="rounded-md border border-border bg-bg/30 px-2 py-2 text-center font-mono text-xs">
                <div className="text-accent font-semibold">{LABELS[i]}</div>
                <div className="text-text tabular-nums">{s.total === 0 ? '–' : `${s.found}/${s.total}`}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-5 font-mono text-[11px] text-text-dim/70">
          Seed #{session.seed} — กด “ทำชุดนี้ซ้ำ” เพื่อทำชุดเดิม · {LEVELS[session.difficulty].size}×
          {LEVELS[session.difficulty].size} หน่วย
        </div>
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

export default HiddenFiguresPuzzle;
