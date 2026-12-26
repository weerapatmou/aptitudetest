import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import clsx from 'clsx';
import { DECOY_LABEL, DECOY_TYPES, DIFFICULTIES, DIFFICULTY_LABEL, type Page, type Settings } from './types';
import { DIFFICULTY_HINT, LEVELS } from './difficulty';
import { generatePage, signatureOf } from './generate';
import { correctPerMinute, gradePage, normLetter, type Answer } from './grade';
import { PageView, type Ring } from './PageView';
import { HowToPlay } from './HowToPlay';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { ResultHeader } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
import { ExamModeToggle, ExamResult, fmtClock, useExamClock } from '@/shared/exam';

const DEFAULT_SETTINGS: Settings = { difficulty: 'normal', mode: 'practice' };
type Phase = 'setup' | 'sheet' | 'summary';
const DECOY_SHORT = { reversal: '↔', sixNine: '6/9', threeEight: '3/8', oneSeven: '1/7' } as const;
const COLORS = { right: '#16a34a', wrong: '#dc2626', blank: '#4a5878', decoy: '#ea580c', focus: '#1667d9' };

export function PerceptualSpeedTest({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('perceptual-speed');
  const [stored, setSettings] = useLocalStorage<Settings>('perceptualSpeed:settings', DEFAULT_SETTINGS);
  const settings: Settings = { ...DEFAULT_SETTINGS, ...stored };
  const history = useSignatureHistory('perceptualSpeed:sigHistory', { max: 60 });
  const pickSeed = useCallback(
    () => pickFreshSeed({ recent: history.recent, previewSignatures: (s) => [signatureOf(generatePage(s, settings.difficulty))], candidates: 3 }).seed,
    [history.recent, settings.difficulty],
  );
  const seedState = useSeed('perceptualSpeed:lastSeed', undefined, { pickSeed });

  const [phase, setPhase] = useState<Phase>('setup');
  const [page, setPage] = useState<Page | null>(null);
  const [mode, setMode] = useState(settings.mode);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [idx, setIdx] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [elapsedAtSubmit, setElapsedAtSubmit] = useState(0);
  const [feedback, setFeedback] = useState<{ i: number; ok: boolean } | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const running = phase === 'sheet' && !submitted;
  const submitRef = useRef<() => void>(() => {});
  const clock = useExamClock(page ? page.timeSec : null, running, () => submitRef.current());

  const launch = useCallback(
    (seed: number) => {
      seedState.commit(seed);
      const p = generatePage(seed, settings.difficulty);
      history.add([signatureOf(p)]);
      setPage(p);
      setMode(settings.mode);
      setAnswers(Array(p.targets.length).fill(null));
      setIdx(0);
      setSubmitted(false);
      setFeedback(null);
      setPhase('sheet');
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
    },
    [settings.difficulty, settings.mode, seedState, history],
  );
  const start = useCallback(() => launch(seedState.fresh()), [launch, seedState]);
  const replay = useCallback(() => launch(seedState.seed), [launch, seedState.seed]);
  const applySeed = useCallback(() => {
    const n = seedState.applyDraft();
    if (n !== null) launch(n);
  }, [seedState, launch]);

  const submit = useCallback(
    (final?: Answer[]) => {
      if (!page || submitted) return;
      const ans = final ?? answers;
      if (mode === 'exam') {
        const g = gradePage(page, ans);
        reportScore(g.right, page.targets.length);
      }
      setElapsedAtSubmit(Math.min(clock.elapsed, page.timeSec));
      setSubmitted(true);
      setPhase('summary');
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
    },
    [page, submitted, answers, mode, reportScore, clock.elapsed],
  );
  submitRef.current = () => submit();

  const enter = useCallback(
    (raw: string) => {
      if (!page || submitted) return;
      const letter = normLetter(raw);
      if (!/^[A-Z]$/.test(letter)) return;
      const n = page.targets.length;
      if (mode === 'practice') {
        if (answers[idx] !== null) return;
        const ok = letter === page.cells[page.targets[idx]!.cellIndex]!.letter;
        reportScore(ok ? 1 : 0, 1);
        const next = answers.map((a, j) => (j === idx ? letter : a));
        setAnswers(next);
        setFeedback({ i: idx, ok });
        const nextOpen = next.findIndex((a, j) => a === null && j > idx);
        const anyOpen = next.findIndex((a) => a === null);
        if (anyOpen < 0) submit(next);
        else setIdx(nextOpen >= 0 ? nextOpen : anyOpen);
      } else {
        setAnswers((a) => a.map((v, j) => (j === idx ? letter : v)));
        setIdx((i) => Math.min(n - 1, i + 1));
      }
    },
    [page, submitted, mode, answers, idx, reportScore, submit],
  );

  const skip = useCallback(() => {
    if (!page) return;
    const n = page.targets.length;
    if (mode === 'practice') {
      const after = answers.findIndex((a, j) => a === null && j > idx);
      const any = answers.findIndex((a, j) => a === null && j !== idx);
      setIdx(after >= 0 ? after : any >= 0 ? any : idx);
    } else setIdx((i) => (i + 1) % n);
  }, [page, mode, answers, idx]);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!page) return;
    if (e.key.length === 1 && /[a-z]/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      enter(e.key);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      skip();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setIdx((i) => Math.min(page.targets.length - 1, i + 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Backspace' && mode === 'exam') {
      e.preventDefault();
      setAnswers((a) => a.map((v, j) => (j === idx ? null : v)));
    }
  };

  useEffect(() => {
    if (phase === 'sheet' && !submitted) inputRef.current?.focus({ preventScroll: true });
  }, [phase, submitted, idx]);

  const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
  const answered = answers.filter((a) => a !== null).length;

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && <HowToPlay onClose={() => setShowHelp(false)} />}
      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="max-w-6xl mx-auto px-3 md:px-8 py-3 flex items-center gap-3">
          <button onClick={onHome} aria-label="Back to home" className="group flex items-center gap-3 rounded-md px-1 -mx-1 hover:bg-bg-card-hover transition">
            <LogoMark />
            <div className="font-mono text-xs text-text-dim leading-tight text-left">
              <div className="group-hover:text-text">Perceptual Speed</div>
              <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>
            </div>
          </button>
          {page && phase !== 'setup' && (
            <div className="hidden md:block ml-2 font-mono text-xs text-text-dim/70">
              {DIFFICULTY_LABEL[page.difficulty]} · #{page.seed}
            </div>
          )}
          <div className="ml-auto flex items-center gap-2 md:gap-4 font-mono text-xs">
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
              <span className="text-text-dim/70">Score</span>
              <span className="text-text tabular-nums">
                {score.correct}
                <span className="text-text-dim/60">/{score.total}</span>
              </span>
              <span className="text-accent tabular-nums">{accuracy}%</span>
              <button
                onClick={() => {
                  if (score.total === 0) return;
                  if (typeof window !== 'undefined' && !window.confirm('Reset score to 0/0?')) return;
                  resetScore();
                }}
                disabled={score.total === 0}
                aria-label="Reset score"
                className="text-text-dim/70 hover:text-wrong disabled:opacity-30"
              >
                ↺
              </button>
            </div>
            {running && (
              <div
                className={clsx(
                  'px-2.5 py-1.5 rounded-md border bg-bg-card tabular-nums',
                  (clock.remaining ?? 99) <= 15 ? 'border-wrong text-wrong' : 'border-border text-text',
                )}
              >
                ⏱ {fmtClock(clock.remaining ?? 0)}
              </div>
            )}
            <button onClick={() => setShowHelp(true)} aria-label="How to play" className="px-2.5 py-1.5 rounded-md border border-border bg-bg-card text-text-dim hover:text-text text-[11px]">
              ?
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 md:px-8 py-4 md:py-6 [--ps:0.78] md:[--ps:1]">
        {phase === 'setup' && (
          <SetupScreen settings={settings} onChange={setSettings} onStart={start} seedState={seedState} onApplySeed={applySeed} onReplay={replay} />
        )}

        {phase === 'sheet' && page && (
          <div className="pb-20">
            <div className="sticky top-[57px] z-20 mb-3 rounded-xl border border-border bg-bg-card px-3 py-2.5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="text-[11px] font-mono text-text-dim leading-tight shrink-0">
                  หาเลข
                  <div className="tabular-nums">
                    {idx + 1}/{page.targets.length}
                  </div>
                </div>
                <div className="min-w-[3.2rem] text-center rounded-lg bg-accent text-bg font-display text-3xl leading-[2.75rem] tabular-nums px-2">
                  {page.targets[idx]!.number}
                </div>
                <span className="text-text-dim">→</span>
                <input
                  ref={inputRef}
                  value=""
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v) enter(v.slice(-1));
                  }}
                  onKeyDown={onKeyDown}
                  inputMode="text"
                  autoCapitalize="characters"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-label={`Letter next to ${page.targets[idx]!.number}`}
                  placeholder={answers[idx] ?? '?'}
                  className="w-12 h-11 rounded-lg border-2 border-accent text-center font-display text-2xl uppercase text-text placeholder:text-text-dim/60 focus:outline-none focus:ring-2 focus:ring-accent/30"
                />
                <button onClick={skip} className="px-2.5 py-2 rounded-lg border border-border text-xs font-mono text-text-dim hover:text-text">
                  ข้าม
                </button>
                <div className="hidden sm:block text-xs font-mono ml-1 min-w-0">
                  {mode === 'practice' && feedback && <Feedback page={page} answers={answers} feedback={feedback} />}
                  {mode === 'exam' && <span className="text-text-dim">ตอบแล้ว {answered}/{page.targets.length} · แก้ได้จนกว่าจะส่ง</span>}
                </div>
              </div>
              <div className="sm:hidden mt-1 text-xs font-mono min-h-4">
                {mode === 'practice' && feedback && <Feedback page={page} answers={answers} feedback={feedback} />}
                {mode === 'exam' && <span className="text-text-dim">ตอบแล้ว {answered}/{page.targets.length}</span>}
              </div>
              <div className="mt-2 flex gap-1 overflow-x-auto pb-0.5">
                {page.targets.map((t, i) => {
                  const a = answers[i];
                  const ok = a !== null && a === page.cells[t.cellIndex]!.letter;
                  return (
                    <button
                      key={i}
                      onClick={() => {
                        if (mode === 'exam' || a === null) setIdx(i);
                      }}
                      className={clsx(
                        'shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[11px] tabular-nums',
                        i === idx && 'ring-2 ring-accent/50',
                        a === null
                          ? 'border-border text-text-dim'
                          : mode === 'exam'
                            ? 'border-accent text-accent bg-accent/5'
                            : ok
                              ? 'border-correct text-correct bg-correct/5'
                              : 'border-wrong text-wrong bg-wrong/5',
                      )}
                    >
                      {t.number}
                      <span className="opacity-80">·{a ?? '_'}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="w-fit max-w-full mx-auto overflow-x-auto rounded-xl border border-border bg-white" onClick={() => inputRef.current?.focus({ preventScroll: true })}>
              <PageView page={page} />
            </div>
          </div>
        )}

        {phase === 'summary' && page && (
          <SummaryScreen
            page={page}
            answers={answers}
            mode={mode}
            elapsedSec={elapsedAtSubmit}
            onReplay={replay}
            onAgain={() => setPhase('setup')}
          />
        )}
      </main>

      {phase === 'sheet' && page && (
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-bg">
          <div className="max-w-6xl mx-auto px-3 md:px-8 py-3 flex items-center justify-between gap-2">
            <button onClick={() => setPhase('setup')} className="px-3 py-2 rounded-lg font-mono text-[11px] text-text-dim hover:text-text border border-border">
              ← ออก
            </button>
            <button
              onClick={() => {
                const blanks = page.targets.length - answered;
                if (mode === 'exam' && blanks > 0 && typeof window !== 'undefined' && !window.confirm(`ยังเว้นว่าง ${blanks} ข้อ ส่งเลยไหม?`)) return;
                submit();
              }}
              className="px-5 py-2 rounded-lg font-mono text-xs bg-accent text-bg"
            >
              {mode === 'exam' ? 'ส่งคำตอบ' : 'จบและดูสรุป'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Feedback({ page, answers, feedback }: { page: Page; answers: Answer[]; feedback: { i: number; ok: boolean } }) {
  const t = page.targets[feedback.i]!;
  const letter = page.cells[t.cellIndex]!.letter;
  return feedback.ok ? (
    <span className="text-correct">✓ {t.number} คือ {letter}</span>
  ) : (
    <span className="text-wrong">
      ✗ {t.number} คือ {letter} (พิมพ์ {answers[feedback.i]})
    </span>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      role="radio"
      aria-checked={active}
      className={clsx('px-3 py-1.5 rounded-lg text-xs font-mono transition', active ? 'bg-accent text-bg' : 'text-text-dim hover:text-text hover:bg-bg-card-hover')}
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
  const spec = LEVELS[settings.difficulty];
  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <h2 className="font-display text-2xl font-medium text-text">Perceptual Speed</h2>
      <p className="text-sm text-text-dim mt-1 mb-6 leading-relaxed">
        หาเลขเป้าหมายบนหน้ากระดาษที่รก แล้วพิมพ์ตัวอักษรที่อยู่ข้างเลขนั้น ให้เร็วและแม่นที่สุด รูปแบบแนว SIAP perceptual speed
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
          <label className="block font-mono text-[11px] text-text-dim mb-2">โหมด (Mode)</label>
          <ExamModeToggle value={settings.mode} onChange={(m) => onChange({ ...settings, mode: m })} freeEntry />
          <p className="mt-2 text-[11px] text-text-dim/80">
            เวลา {fmtClock(spec.timeSec)} ต่อหน้า — เวลาฝึกโดยประมาณ ไม่ใช่เวลาทางการของ SIAP
          </p>
        </div>
      </div>
      <div className="mt-6">
        <label className="block font-mono text-[11px] text-text-dim mb-2">Seed — ใส่เลขเดิมเพื่อทำหน้าเดิมซ้ำ</label>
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
  page,
  answers,
  mode,
  elapsedSec,
  onReplay,
  onAgain,
}: {
  page: Page;
  answers: Answer[];
  mode: Settings['mode'];
  elapsedSec: number;
  onReplay: () => void;
  onAgain: () => void;
}) {
  const g = useMemo(() => gradePage(page, answers), [page, answers]);
  const [focus, setFocus] = useState<number | null>(null);
  const cpm = correctPerMinute(g.right, Math.max(1, elapsedSec));
  const boxRef = useRef<HTMLDivElement>(null);
  // Bring the focused target into view (the page scrolls sideways on a phone).
  useEffect(() => {
    const box = boxRef.current;
    if (focus === null || !box) return;
    const svg = box.querySelector('svg');
    const scale = svg ? svg.clientWidth / page.width : 1;
    const c = page.cells[page.targets[focus]!.cellIndex]!;
    box.scrollLeft = c.numBox.cx * scale - box.clientWidth / 2;
    const r = box.getBoundingClientRect();
    if (r.top < 60 || r.bottom > window.innerHeight) box.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [focus, page]);
  const total = page.targets.length;

  const rings: Ring[] = useMemo(() => {
    const out: Ring[] = [];
    page.targets.forEach((t, i) => {
      const it = g.items[i]!;
      if (focus !== null && focus !== i) return;
      out.push({ cellIndex: t.cellIndex, color: COLORS[it.status], label: focus === i ? `${t.number}` : undefined });
      if (focus === i)
        for (const d of t.decoys)
          out.push({ cellIndex: d.cellIndex, color: COLORS.decoy, dashed: true, label: `ลวง ${DECOY_SHORT[d.type]}` });
    });
    return out;
  }, [page, g, focus]);

  const reason = (i: number): string => {
    const it = g.items[i]!;
    const t = page.targets[i]!;
    if (it.status === 'right') return t.decoys.length ? `ผ่านตัวลวง ${t.decoys.map((d) => d.number).join(', ')}` : '';
    if (it.status === 'blank') return 'เว้นว่าง';
    if (it.decoyHit) return `พิมพ์ตัวอักษรของ ${it.decoyHit.number} (${DECOY_LABEL[it.decoyHit.type].th}) แทน ${t.number}`;
    return t.decoys.length ? `มีตัวลวง ${t.decoys.map((d) => d.number).join(', ')} แต่ตัวอักษรที่พิมพ์ไม่ตรงทั้งคู่` : 'ตัวอักษรไม่ตรง อ่านผิดหรือพิมพ์พลาด';
  };

  return (
    <div className="space-y-5">
      <div className="max-w-3xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
        <ResultHeader correct={g.right} total={total} className="mb-4" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <Stat label="ถูกต่อนาที" value={cpm.toFixed(1)} tone="text-accent" />
          <Stat label="ถูก" value={`${g.right}/${total}`} tone="text-correct" />
          <Stat label="ผิด" value={String(g.wrong)} tone="text-wrong" />
          <Stat label="เว้น / เวลา" value={`${g.blank} · ${fmtClock(elapsedSec)}`} />
        </div>
        <div className="font-mono text-[11px] text-text-dim mb-2">ผิดตามชนิดตัวลวง</div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-text-dim text-left">
                <th className="py-1 pr-2 font-normal">ชนิด</th>
                <th className="py-1 pr-2 font-normal">ตัวอย่าง</th>
                <th className="py-1 pr-2 font-normal text-right">เป้าหมายที่มี</th>
                <th className="py-1 pr-2 font-normal text-right">ผิด</th>
                <th className="py-1 font-normal text-right">ตอบตัวลวง</th>
              </tr>
            </thead>
            <tbody>
              {DECOY_TYPES.filter((k) => LEVELS[page.difficulty].decoyTypes.includes(k)).map((k) => (
                <tr key={k} className="border-t border-border">
                  <td className="py-1 pr-2 text-text">{DECOY_LABEL[k].th}</td>
                  <td className="py-1 pr-2 text-text-dim tabular-nums">{DECOY_LABEL[k].example}</td>
                  <td className="py-1 pr-2 text-right tabular-nums">{g.byType[k].targets}</td>
                  <td className={clsx('py-1 pr-2 text-right tabular-nums', g.byType[k].errors > 0 && 'text-wrong')}>{g.byType[k].errors}</td>
                  <td className="py-1 text-right tabular-nums">{g.byType[k].decoyHits}</td>
                </tr>
              ))}
              <tr className="border-t border-border">
                <td className="py-1 pr-2 text-text">ไม่มีตัวลวง</td>
                <td />
                <td className="py-1 pr-2 text-right tabular-nums">{page.targets.filter((t) => !t.decoys.length).length}</td>
                <td className={clsx('py-1 pr-2 text-right tabular-nums', g.plainErrors > 0 && 'text-wrong')}>{g.plainErrors}</td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-5 font-mono text-[11px] text-text-dim/70">Seed #{page.seed} — ทำหน้าเดิมซ้ำได้</div>
        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <button onClick={onReplay} className="px-4 py-3 rounded-xl border border-accent/40 text-accent hover:bg-accent/10 font-mono text-sm">
            ทำหน้านี้ซ้ำ
          </button>
          <button onClick={onAgain} className="flex-1 px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
            หน้าใหม่
          </button>
        </div>
      </div>

      {mode === 'exam' && (
        <div className="max-w-3xl mx-auto">
          <ExamResult tally={{ right: g.right, wrong: g.wrong, blank: g.blank, k: Infinity }} elapsedSec={elapsedSec} />
        </div>
      )}

      <div className="rounded-2xl border border-border bg-bg-card p-4 md:p-5">
        <div className="flex items-center justify-between mb-2">
          <div className="font-mono text-[11px] text-text-dim">เฉลย — แตะเลขเพื่อดูตำแหน่งและตัวลวงบนหน้า</div>
          {focus !== null && (
            <button onClick={() => setFocus(null)} className="text-[11px] font-mono text-accent">
              แสดงทั้งหมด
            </button>
          )}
        </div>
        <div className="space-y-4">
          <div ref={boxRef} className="w-fit max-w-full mx-auto overflow-x-auto rounded-xl border border-border bg-white scroll-mt-20">
            <PageView page={page} rings={rings} />
          </div>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-1 text-xs">
            {g.items.map((it, i) => (
              <li key={i}>
                <button
                  onClick={() => setFocus(focus === i ? null : i)}
                  className={clsx('w-full h-full text-left rounded-md border px-2 py-1.5 flex gap-2 items-baseline', focus === i ? 'border-accent bg-accent/5' : 'border-border')}
                >
                  <span className="font-mono font-semibold tabular-nums w-6 text-text">{it.target}</span>
                  <span
                    className={clsx('font-mono w-12 shrink-0', it.status === 'right' ? 'text-correct' : it.status === 'wrong' ? 'text-wrong' : 'text-text-dim')}
                  >
                    {it.typed ?? '–'}
                    {it.status !== 'right' && ` → ${it.correctLetter}`}
                  </span>
                  <span className="text-text-dim">{reason(i)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, tone = 'text-text' }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-lg border border-border bg-bg/40 px-3 py-2 text-center">
      <div className={clsx('text-xl font-semibold tabular-nums', tone)}>{value}</div>
      <div className="text-[11px] text-text-dim mt-0.5">{label}</div>
    </div>
  );
}
