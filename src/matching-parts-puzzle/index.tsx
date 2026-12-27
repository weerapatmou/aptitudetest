import { useCallback, useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import clsx from 'clsx';
import type { Difficulty } from './types';
import type { MatchItem, NearMissKind, PairPick, Settings, SheetResult } from './model';
import { DIFFICULTY_LABEL, LEVEL_IDS } from './model';
import { DIFFICULTY_HINT, LEVELS, examK } from './difficulty';
import { generateSession, isAnswer, signatureOf } from './generate';
import { AssemblyReplay, FitFigure, PoolFigure, ReferenceFigure } from './Figures';
import { HowToPlay } from './HowToPlay';
import { exportMatchingPartsPdf } from './exportPdf';
import { useElementWidth } from './useElementWidth';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { formatDuration, useTimer } from '@/rotation-puzzle/hooks/useTimer';
import { ExamSheetNotice, ExamSetupTime } from '@/rotation-puzzle/examKit';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { ResultHeader } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
import { ExamModeToggle, ExamResult, fmtClock, tallyAnswers, useExamClock, type PracticeMode } from '@/shared/exam';

const COUNT_PRESETS = [5, 10, 15, 20] as const;
const DEFAULT_SETTINGS: Settings = { count: 10, difficulty: 'medium', testMode: 'practice' };

/**
 * Settings from localStorage, whatever an older build wrote there: the old
 * `mode: 'sequential' | 'sheet'` layout field is dropped, unknown values fall
 * back to the defaults.
 */
export function sanitizeSettings(raw: unknown): Settings {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const difficulty = LEVEL_IDS.includes(o.difficulty as Difficulty) ? (o.difficulty as Difficulty) : DEFAULT_SETTINGS.difficulty;
  const n = Number(o.count);
  const count = Number.isFinite(n) ? Math.max(1, Math.min(50, Math.round(n))) : DEFAULT_SETTINGS.count;
  const testMode: PracticeMode = o.testMode === 'exam' ? 'exam' : 'practice';
  return { count, difficulty, testMode };
}

/** Practice-estimate exam time for a session (not an official SIAP/TG figure). */
export function examLimitSec(s: Settings): number {
  return s.count * LEVELS[s.difficulty].examSecPerItem;
}

/** A complete answer (two pieces, ascending) or null. */
function complete(p: PairPick | undefined): [number, number] | null {
  if (!p || p.length !== 2) return null;
  const [a, b] = [...p].sort((x, y) => x - y);
  return [a!, b!];
}

type Phase = 'setup' | 'sheet' | 'summary';

function toTop() {
  if (typeof window === 'undefined' || /jsdom/i.test(window.navigator.userAgent)) return;
  window.scrollTo({ top: 0 });
}

type Props = {
  /** Default level when nothing is saved yet (the app passes 'medium'). */
  difficulty?: Difficulty;
  onHome?: () => void;
};

export function MatchingPartsPuzzle({ difficulty: initialLevel, onHome }: Props = {}) {
  const [, reportScore] = useTestScore('matching');
  const [stored, setStored] = useLocalStorage<unknown>('matching:settings', {
    ...DEFAULT_SETTINGS,
    difficulty: initialLevel ?? DEFAULT_SETTINGS.difficulty,
  });
  const settings = sanitizeSettings(stored);
  const setSettings = useCallback((s: Settings) => setStored(s), [setStored]);
  const history = useSignatureHistory('matching:sigHistory', { max: 60 });
  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) => generateSession({ count: Math.min(settings.count, 2), difficulty: settings.difficulty }, s).map(signatureOf),
      }).seed,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [history.recent, settings.count, settings.difficulty],
  );
  const seedState = useSeed('matching:lastSeed', undefined, { pickSeed });
  const seed = seedState.seed;

  const [phase, setPhase] = useState<Phase>('setup');
  const [mode, setMode] = useState<PracticeMode>('practice');
  const [items, setItems] = useState<MatchItem[]>([]);
  const [picks, setPicks] = useState<PairPick[]>([]);
  const [checked, setChecked] = useState<boolean[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [limitSec, setLimitSec] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  const reduced = !!useReducedMotion();

  const running = phase === 'sheet' && !submitted;
  const { elapsed, reset: resetTimer } = useTimer(running && mode === 'practice');

  const submitExam = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);
    const right = items.filter((it, i) => isAnswer(it, picks[i])).length;
    reportScore(right, items.length);
    setPhase('summary');
    toTop();
  }, [submitted, items, picks, reportScore]);

  const clock = useExamClock(mode === 'exam' ? limitSec : null, running && mode === 'exam', submitExam);

  const launch = useCallback(
    (s: number) => {
      seedState.commit(s);
      const list = generateSession(settings, s);
      history.add(list.map(signatureOf));
      setItems(list);
      setPicks(list.map(() => []));
      setChecked(list.map(() => false));
      setSubmitted(false);
      setMode(settings.testMode);
      setLimitSec(examLimitSec(settings));
      resetTimer();
      setPhase('sheet');
      toTop();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [settings.count, settings.difficulty, settings.testMode, seedState, history, resetTimer],
  );
  const startSession = useCallback(() => launch(seedState.fresh()), [launch, seedState]);
  const replaySet = useCallback(() => launch(seed), [launch, seed]);
  const applyTypedSeed = useCallback(() => {
    const n = seedState.applyDraft();
    if (n !== null) launch(n);
  }, [seedState, launch]);

  const toggle = useCallback(
    (q: number, c: number) => {
      if (mode === 'practice' ? checked[q] : submitted) return;
      const cur = picks[q] ?? [];
      let next: PairPick;
      if (cur.includes(c)) next = cur.filter((x) => x !== c);
      else if (cur.length < 2) next = [...cur, c];
      else next = [cur[1]!, c]; // a third tap replaces the earlier pick
      setPicks((all) => all.map((v, i) => (i === q ? next : v)));
      if (mode === 'practice' && next.length === 2) {
        setChecked((all) => all.map((v, i) => (i === q ? true : v)));
        reportScore(isAnswer(items[q]!, next) ? 1 : 0, 1);
      }
    },
    [mode, checked, submitted, picks, items, reportScore],
  );
  const clear = useCallback((q: number) => setPicks((all) => all.map((v, i) => (i === q ? [] : v))), []);

  const results = useMemo<SheetResult[]>(
    () =>
      items.map((item, i) => {
        const selected = complete(picks[i]);
        return { item, selected, correct: isAnswer(item, selected) };
      }),
    [items, picks],
  );
  const revealedAt = (i: number) => (mode === 'practice' ? !!checked[i] : submitted);
  const answeredCount = results.filter((r) => r.selected !== null).length;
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
              <div className="group-enabled:group-hover:text-text">Matching Parts · จับคู่ชิ้นส่วน</div>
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
            <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-text-dim/80">
              <span>Seed #{seed}</span>
              <span>·</span>
              <span>{mode === 'exam' ? 'จำลองสอบ (Exam)' : 'ฝึก (Practice)'}</span>
              <span>·</span>
              <span>{DIFFICULTY_LABEL[settings.difficulty]}</span>
            </div>
            {mode === 'exam' && !submitted && (
              <div className="mb-6">
                <ExamSheetNotice
                  limitSec={limitSec}
                  k={items[0] ? examK(items[0].difficulty) : 10}
                  clearHint='แตะชิ้นเดิมซ้ำหรือกด "ล้าง" เพื่อเว้นว่าง · ต้องเลือกครบ 2 ชิ้น ไม่ครบนับเป็นเว้นว่าง'
                />
              </div>
            )}
            <div className="flex flex-col gap-10 pb-28">
              {results.map((r, i) => (
                <Item
                  key={r.item.id + ':' + i}
                  index={i}
                  total={results.length}
                  result={r}
                  pick={picks[i] ?? []}
                  mode={mode}
                  revealed={revealedAt(i)}
                  reduced={reduced}
                  onToggle={(c) => toggle(i, c)}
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
              onPdf={() => exportMatchingPartsPdf(items)}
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
  const per = LEVELS[settings.difficulty].examSecPerItem;
  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <h2 className="font-display text-2xl font-medium text-text">Matching Parts</h2>
      <p className="text-sm text-text-dim mt-1 mb-6 leading-relaxed">
        จับคู่ชิ้นส่วน — รูปต้นแบบถูกตัดเป็น 2 ชิ้นด้วยรอยตัดหักมุม ชิ้นส่วนที่วางกระจายอยู่มีทั้งชิ้นจริงและชิ้นที่ “เกือบใช่”
        เลือก <span className="text-text">2 ชิ้น</span> ที่หมุนแล้วประกบกันได้รูปต้นแบบพอดี (ห้ามพลิก) ทุกชุดสร้างใหม่ไม่ซ้ำ
      </p>
      <div className="space-y-5">
        <div>
          <div className="text-xs text-text-dim mb-2">โหมด (Mode)</div>
          <ExamModeToggle value={settings.testMode} onChange={(m) => onChange({ ...settings, testMode: m })} />
          {settings.testMode === 'exam' && (
            <ExamSetupTime
              totalSec={examLimitSec(settings)}
              perItem={`${per} วินาที/ข้อ × ${settings.count} ข้อ · ตอบผิดหัก 1/${examK(settings.difficulty) - 1} (มี ${examK(settings.difficulty)} คู่ให้เลือก)`}
            />
          )}
        </div>
        <div>
          <div className="text-xs text-text-dim mb-2">ระดับ (Difficulty)</div>
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {LEVEL_IDS.map((d) => (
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
              <Chip key={c} active={settings.count === c} onClick={() => onChange({ ...settings, count: c })}>
                {c}
              </Chip>
            ))}
            <label className="flex items-center gap-2 px-2 py-1 text-[11px] text-text-dim font-mono">
              Custom
              <input
                type="number"
                min={1}
                max={50}
                value={settings.count}
                onChange={(e) => onChange({ ...settings, count: Math.max(1, Math.min(50, Number(e.target.value) || 1)) })}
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
  pick,
  mode,
  revealed,
  reduced,
  onToggle,
  onClear,
}: {
  index: number;
  total: number;
  result: SheetResult;
  pick: PairPick;
  mode: PracticeMode;
  revealed: boolean;
  reduced: boolean;
  onToggle: (c: number) => void;
  onClear: () => void;
}) {
  const { item } = result;
  const [cellRef, cellW] = useElementWidth();
  const ppu = cellW / item.cellSpan;
  const n = item.pool.length;
  return (
    <section id={`q-${index}`} className="flex flex-col gap-3 scroll-mt-24">
      <div className="flex items-center justify-between gap-3 min-h-7">
        <div className="font-mono text-xs text-text-dim">
          ข้อ <span className="text-text">{index + 1}</span> / {total}
          <span className="ml-2 text-text-dim/70">เลือก 2 ชิ้นที่ประกบกันได้รูปต้นแบบ</span>
        </div>
        {!revealed && (
          <PickTag pick={pick} exam={mode === 'exam'} onClear={onClear} />
        )}
      </div>
      <div data-pdf-q={index} className="grid gap-3 md:grid-cols-[auto_1fr] items-start">
        <div className="relative mx-auto md:mx-0 rounded-2xl border-2 border-accent/50 bg-bg-card p-2 pt-6 flex items-center justify-center min-w-[9rem] self-stretch">
          <span className="absolute top-1.5 left-2 font-mono text-[11px] text-accent">ต้นแบบ</span>
          <ReferenceFigure item={item} ppu={ppu} className="block" />
        </div>
        <div className={clsx('grid gap-2 sm:gap-3 grid-cols-3', n === 6 ? 'lg:grid-cols-6' : 'lg:grid-cols-5')}>
          {item.pool.map((p, c) => {
            const selected = pick.includes(c);
            const isReal = p.role !== 'near-miss';
            const tone = revealed ? (isReal ? 'correct' : selected ? 'wrong' : 'muted') : selected ? 'selected' : 'idle';
            return (
              <button
                key={c}
                type="button"
                onClick={() => onToggle(c)}
                disabled={revealed}
                aria-pressed={selected}
                aria-label={`Piece ${c + 1}`}
                className={clsx(
                  'relative rounded-2xl border-2 bg-bg-card p-1.5 text-left transition focus-visible:outline-none disabled:cursor-default',
                  tone === 'idle' && 'border-border hover:border-accent/50 hover:bg-bg-card-hover',
                  tone === 'selected' && 'border-accent bg-accent/5 ring-2 ring-accent/30',
                  tone === 'correct' && 'border-correct bg-correct/5',
                  tone === 'wrong' && 'border-wrong bg-wrong/5',
                  tone === 'muted' && 'border-border opacity-80',
                )}
              >
                <span
                  className={clsx(
                    'absolute top-1 left-2 z-10 font-mono text-sm font-semibold',
                    tone === 'correct' ? 'text-correct' : tone === 'wrong' ? 'text-wrong' : selected ? 'text-accent' : 'text-text-dim',
                  )}
                >
                  {c + 1}
                  {revealed && isReal && ' ✓'}
                  {revealed && !isReal && selected && ' ✗'}
                </span>
                <div ref={c === 0 ? cellRef : undefined}>
                  <PoolFigure piece={p} span={item.cellSpan} label={`Piece ${c + 1}`} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
      {revealed && <Review result={result} pick={pick} reduced={reduced} />}
    </section>
  );
}

function PickTag({ pick, exam, onClear }: { pick: PairPick; exam: boolean; onClear: () => void }) {
  const sorted = [...pick].sort((a, b) => a - b).map((x) => x + 1);
  const label = sorted.length === 2 ? `${sorted[0]} + ${sorted[1]}` : sorted.length === 1 ? `${sorted[0]} + ?` : null;
  if (!exam && !label) return null;
  return (
    <div className="flex items-center gap-2 font-mono text-[11px] text-text-dim" data-testid="pick-tag">
      {exam ? 'คำตอบ:' : 'เลือกแล้ว:'}
      <span className={sorted.length === 2 ? 'text-accent' : 'text-text-dim/60'}>{label ?? 'เว้นว่าง'}</span>
      {exam && sorted.length === 1 && <span className="text-text-dim/60">(ยังไม่ครบ)</span>}
      {label !== null && (
        <button
          type="button"
          onClick={onClear}
          className="rounded border border-border px-1.5 py-0.5 hover:text-text hover:bg-bg-card-hover transition"
        >
          ล้าง
        </button>
      )}
    </div>
  );
}

function Review({ result, pick, reduced }: { result: SheetResult; pick: PairPick; reduced: boolean }) {
  const { item, selected, correct } = result;
  const [run, setRun] = useState(0);
  const [a, b] = item.answer;
  return (
    <div className="rounded-xl border border-border bg-bg-card p-3 md:p-4 grid gap-4 md:grid-cols-[minmax(260px,380px)_1fr]">
      <div className="min-w-0">
        <AssemblyReplay item={item} reduced={reduced} runKey={run} />
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="text-[11px] text-text-dim/80">ชิ้น {a + 1} กับ {b + 1} เลื่อน-หมุนเข้าที่ (ไม่ต้องพลิก)</span>
          <button
            onClick={() => setRun((r) => r + 1)}
            className="rounded-md border border-accent/40 bg-accent/5 px-2.5 py-1 text-[11px] font-mono text-accent hover:bg-accent/15 transition"
          >
            เล่นซ้ำ
          </button>
        </div>
      </div>
      <div className="min-w-0">
        <div className={clsx('text-sm font-medium mb-2', correct ? 'text-correct' : selected === null ? 'text-text-dim' : 'text-wrong')}>
          {selected === null ? 'ไม่ได้ตอบ' : correct ? 'ถูกต้อง' : 'ยังไม่ถูก'}
          <span className="ml-2 font-mono text-xs text-text-dim">
            เฉลย <span className="text-correct">ชิ้น {a + 1} + {b + 1}</span>
          </span>
        </div>
        <ul className="grid gap-1.5 text-xs">
          {item.pool.map((p, i) => {
            const real = p.role !== 'near-miss';
            const picked = pick.includes(i);
            return (
              <li
                key={i}
                className={clsx(
                  'flex items-center gap-2.5 rounded-md border px-2 py-1.5 leading-snug',
                  real ? 'border-correct/30 bg-correct/5 text-text' : picked ? 'border-wrong/30 bg-wrong/5 text-text' : 'border-border text-text-dim',
                )}
              >
                <FitFigure item={item} index={i} className="w-20 h-16 sm:w-24 sm:h-20 shrink-0" />
                <span className="min-w-0">
                  <span className={clsx('font-mono font-semibold mr-1.5', real ? 'text-correct' : picked ? 'text-wrong' : '')}>
                    {i + 1}
                    {picked && <span className="font-normal text-[10px] ml-1">(คุณเลือก)</span>}
                  </span>
                  {p.reason}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-[11px] text-text-dim/80">
          ภาพเล็ก: เส้นประ = รูปต้นแบบ · สีเทา = ชิ้นคู่จริง · เส้นแดงหนา = ขอบที่ไม่ตรง (ชิ้นถูกวางในตำแหน่งที่ชิ้นจริงควรอยู่)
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

const TRAP_LABEL: Record<NearMissKind, string> = {
  'cut-length': 'รอยตัดยาว/สั้นไป',
  'cut-angle': 'มุมรอยตัดเปลี่ยน',
  outline: 'ขอบนอกผิด (รอยตัดรับกันแต่ไม่ใช่รูปต้นแบบ)',
  mirror: 'ชิ้นกลับด้าน',
  scale: 'ขนาดผิด',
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
  const k = results[0] ? examK(results[0].item.difficulty) : 10;
  const tally = tallyAnswers(
    results.map((r) => r.selected),
    (a, i) => isAnswer(results[i]!.item, a),
    k,
  );
  // Which near-misses caught the wrong answers.
  const traps = new Map<NearMissKind, number>();
  for (const r of answered) {
    if (r.correct) continue;
    for (const idx of r.selected!) {
      const p = r.item.pool[idx]!;
      for (const o of p.ops) traps.set(o.kind, (traps.get(o.kind) ?? 0) + 1);
    }
  }
  const trapList = [...traps.entries()].sort((x, y) => y[1] - x[1]);

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="rounded-2xl border border-border bg-bg-card p-6 md:p-8">
        <ResultHeader correct={correct} total={scored.length} title="สรุปผล · Matching Parts" className="mb-4" />
        <p className="text-sm text-text-dim">
          {mode === 'exam' ? `ถูก ${correct} จาก ${results.length} ข้อ` : `ฝึกไป ${answered.length} ข้อ ถูก ${correct} ข้อ`} · เวลา{' '}
          {fmtClock(elapsedSec)}
        </p>
        {trapList.length > 0 && (
          <div className="mt-4 rounded-md border border-border bg-bg/30 px-3 py-2 text-xs text-text-dim leading-relaxed">
            ตัวหลอกที่เลือกผิดบ่อย:{' '}
            {trapList.map(([kind, c], i) => (
              <span key={kind}>
                {i > 0 && ' · '}
                <span className="text-text">{TRAP_LABEL[kind]}</span> {c} ครั้ง
              </span>
            ))}
            <div className="mt-1 text-text-dim/80">เคล็ดลับ: ไล่ดูรอยตัดทีละช่วง — ความยาวและทิศของแต่ละช่วงต้องตรงกันทั้งสองชิ้น แล้วค่อยเช็กขอบนอกกับต้นแบบ</div>
          </div>
        )}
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

export default MatchingPartsPuzzle;
