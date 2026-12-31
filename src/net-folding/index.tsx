import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { TestStatsButton } from '@/shared/progress/TestStatsButton';
import clsx from 'clsx';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { ResultHeader } from '@/shared/ResultMascot';
import { useTestScore, roundFromTally } from '@/shared/progress';
import { ExamModeToggle, ExamResult, fmtClock, tallyAnswers, useExamClock, type PracticeMode } from '@/shared/exam';
import { DIFFICULTY_HINT, LEVELS } from './difficulty';
import { generateItem, generateSession, itemSignature } from './generate';
import { HowToPlay } from './HowToPlay';
import { ItemCard } from './ItemCard';
import { DIFFICULTY_LABEL, type Difficulty, type ErrorType, type NetSession, type Settings } from './types';

const DEFAULT_SETTINGS: Settings = { difficulty: 'normal', questionCount: 10, mode: 'practice' };
const COUNTS = [6, 10, 15, 20];
const DIFFS: Difficulty[] = ['easy', 'normal', 'hard'];
type Phase = 'setup' | 'sheet' | 'summary';

export function NetFoldingPuzzle({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('net-folding');
  const [stored, setSettings] = useLocalStorage<Settings>('netFolding:settings', DEFAULT_SETTINGS);
  const settings: Settings = { ...DEFAULT_SETTINGS, ...stored };
  const history = useSignatureHistory('netFolding:sigHistory', { max: 80 });
  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) => [itemSignature(generateItem(s, 0, settings.difficulty))],
        candidates: 3,
      }).seed,
    [history.recent, settings.difficulty],
  );
  const seedState = useSeed('netFolding:lastSeed', undefined, { pickSeed });

  const [phase, setPhase] = useState<Phase>('setup');
  const [session, setSession] = useState<NetSession | null>(null);
  const [mode, setMode] = useState<PracticeMode>(settings.mode);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const submittedRef = useRef(false);

  const launch = useCallback(
    (seed: number) => {
      seedState.commit(seed);
      const s = generateSession(seed, settings.questionCount, settings.difficulty);
      history.add(s.items.map(itemSignature));
      setSession(s);
      setMode(settings.mode);
      setAnswers(s.items.map(() => null));
      setRevealed(s.items.map(() => false));
      setSubmitted(false);
      submittedRef.current = false;
      setPhase('sheet');
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
    },
    [seedState, settings.questionCount, settings.difficulty, settings.mode, history],
  );

  const limit = session && mode === 'exam' ? session.items.length * LEVELS[session.difficulty].secPerItem : null;

  const submitAll = useCallback(() => {
    if (!session || submittedRef.current) return;
    submittedRef.current = true;
    // Report every item not already reported by a per-item check.
    let correct = 0;
    let total = 0;
    session.items.forEach((it, i) => {
      if (revealed[i]) return;
      total++;
      if (answers[i] === it.correctIndex) correct++;
    });
    if (total > 0) {
      const tally = tallyAnswers(
        session.items.map((_, i) => answers[i] ?? null),
        (a, i) => a === session.items[i]!.correctIndex,
        4,
      );
      reportScore(correct, total, mode === 'exam' ? { round: roundFromTally(tally, undefined, limit ?? undefined) } : { sheet: true });
    }
    setRevealed(session.items.map(() => true));
    setSubmitted(true);
  }, [session, revealed, answers, reportScore]);

  const { remaining, elapsed } = useExamClock(limit, phase === 'sheet' && !submitted, submitAll);

  const checkOne = useCallback(
    (i: number) => {
      if (!session || revealed[i] || answers[i] === null) return;
      reportScore(answers[i] === session.items[i]!.correctIndex ? 1 : 0, 1);
      setRevealed((r) => r.map((x, j) => (j === i ? true : x)));
    },
    [session, revealed, answers, reportScore],
  );

  const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
  const answered = answers.filter((a) => a !== null).length;
  const total = session?.items.length ?? 0;

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && <HowToPlay onClose={() => setShowHelp(false)} />}
      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-3 flex items-center gap-3">
          <button
            onClick={onHome}
            aria-label="กลับหน้าแรก"
            className="group flex items-center gap-3 rounded-md px-1 -mx-1 hover:bg-bg-card-hover transition min-w-0"
          >
            <LogoMark />
            <div className="font-mono text-xs text-text-dim leading-tight text-left">
              <div className="group-hover:text-text">Net Folding</div>
              <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← หน้าแรก</div>
            </div>
          </button>
          <TestStatsButton />
          {session && phase !== 'setup' && (
            <div className="hidden md:flex items-center gap-2 ml-2 font-mono text-xs text-text-dim/70">
              <span>{DIFFICULTY_LABEL[session.difficulty]}</span>
              <span className="text-text-dim/40">·</span>
              <span>{mode === 'exam' ? 'จำลองสอบ' : 'ฝึก'}</span>
              <span className="text-text-dim/40">·</span>
              <span>
                Seed <span className="text-text">#{session.seed}</span>
              </span>
            </div>
          )}
          <div className="ml-auto flex items-center gap-2 font-mono text-xs">
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
              <span className="text-text-dim/70 hidden sm:inline">คะแนน</span>
              <span className="text-text tabular-nums">
                {score.correct}
                <span className="text-text-dim/60">/{score.total}</span>
              </span>
              <span className="text-accent tabular-nums">{accuracy}%</span>
              <button
                onClick={() => {
                  if (score.total === 0) return;
                  if (typeof window !== 'undefined' && !window.confirm('ล้างคะแนนสะสมเป็น 0/0?')) return;
                  resetScore();
                }}
                disabled={score.total === 0}
                aria-label="ล้างคะแนน"
                className="ml-0.5 w-5 h-5 inline-flex items-center justify-center rounded text-text-dim/70 hover:text-wrong disabled:opacity-30"
              >
                ↺
              </button>
            </div>
            {phase === 'sheet' && (
              <div className="px-2.5 py-1.5 rounded-md border border-border bg-bg-card tabular-nums">
                {remaining !== null ? (
                  <span className={remaining <= 30 && !submitted ? 'text-wrong' : 'text-text'}>{fmtClock(remaining)}</span>
                ) : (
                  <span className="text-text">{fmtClock(elapsed)}</span>
                )}
              </div>
            )}
            <button
              onClick={() => setShowHelp(true)}
              aria-label="วิธีทำ"
              className="px-2.5 py-1.5 rounded-md border border-border bg-bg-card text-text-dim hover:text-text transition text-[11px]"
            >
              ?
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8">
        {phase === 'setup' && (
          <Setup
            settings={settings}
            onChange={setSettings}
            seedState={seedState}
            onStart={() => launch(seedState.fresh())}
            onReplay={() => launch(seedState.seed)}
            onApplySeed={() => {
              const n = seedState.applyDraft();
              if (n !== null) launch(n);
            }}
          />
        )}
        {phase === 'sheet' && session && (
          <div className="pb-28 space-y-4">
            <p className="text-sm text-text-dim">
              {mode === 'exam'
                ? 'จำลองสอบ: ไม่เฉลยจนกว่าจะส่ง เว้นข้อได้ (แตะตัวเลือกเดิมซ้ำเพื่อลบ) ตอบผิดหัก 1/3 คะแนน'
                : 'เลือกคำตอบแล้วกด “ตรวจข้อนี้” เพื่อดูเฉลยพร้อมภาพการพับ'}
            </p>
            {session.items.map((it, i) => (
              <ItemCard
                key={`${session.seed}-${i}`}
                item={it}
                index={i}
                answer={answers[i] ?? null}
                revealed={revealed[i] ?? false}
                canCheck={mode === 'practice'}
                onPick={(k) => {
                  if (revealed[i]) return;
                  setAnswers((a) => a.map((x, j) => (j === i ? (x === k && mode === 'exam' ? null : k) : x)));
                }}
                onCheck={() => checkOne(i)}
              />
            ))}
          </div>
        )}
        {phase === 'summary' && session && (
          <Summary
            session={session}
            mode={mode}
            answers={answers}
            elapsed={elapsed}
            onBack={() => setPhase('sheet')}
            onReplay={() => launch(session.seed)}
            onNew={() => launch(seedState.fresh())}
            onSetup={() => setPhase('setup')}
          />
        )}
      </main>

      {phase === 'sheet' && session && (
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-bg">
          <div className="max-w-6xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
            <button
              onClick={() => setPhase('setup')}
              className="px-3 py-2 rounded-lg font-mono text-[11px] text-text-dim hover:text-text border border-border"
            >
              {submitted ? '← ตั้งค่า' : '← เลิก'}
            </button>
            <div className="font-mono text-xs text-text-dim">
              ตอบแล้ว <span className={answered === total ? 'text-accent' : 'text-text'}>{answered}/{total}</span>
            </div>
            {submitted ? (
              <button onClick={() => setPhase('summary')} className="px-5 py-2 rounded-lg font-mono text-xs bg-accent text-bg">
                สรุปผล →
              </button>
            ) : (
              <button
                onClick={submitAll}
                disabled={mode === 'practice' && answered === 0}
                className="px-5 py-2 rounded-lg font-mono text-xs bg-accent text-bg disabled:opacity-40"
              >
                ส่งทั้งหมด
              </button>
            )}
          </div>
        </div>
      )}
    </div>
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

function Setup({
  settings,
  onChange,
  seedState,
  onStart,
  onReplay,
  onApplySeed,
}: {
  settings: Settings;
  onChange: (s: Settings) => void;
  seedState: UseSeed;
  onStart: () => void;
  onReplay: () => void;
  onApplySeed: () => void;
}) {
  const spec = LEVELS[settings.difficulty];
  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <h2 className="font-display text-2xl font-medium text-text">Net Folding</h2>
      <p className="text-sm text-text-dim mt-0.5 mb-4">พับแบบคลี่</p>
      <p className="text-text-dim text-sm mb-6 leading-relaxed">
        พับแบบคลี่ 2 มิติในใจให้เป็นกล่อง แล้วเลือกจาก 4 ตัวเลือกว่ากล่องใด<strong className="text-text">พับได้จริง</strong> —
        ทั้งตำแหน่งหน้าและทิศของสัญลักษณ์ต้องตรง
      </p>
      <div className="space-y-5">
        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">ระดับความยาก</label>
          <div role="radiogroup" aria-label="ระดับความยาก" className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {DIFFS.map((d) => (
              <Chip key={d} active={settings.difficulty === d} onClick={() => onChange({ ...settings, difficulty: d })}>
                {DIFFICULTY_LABEL[d]}
              </Chip>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-text-dim/80">{DIFFICULTY_HINT[settings.difficulty]}</p>
        </div>
        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">จำนวนข้อ</label>
          <div role="radiogroup" aria-label="จำนวนข้อ" className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {COUNTS.map((c) => (
              <Chip key={c} active={settings.questionCount === c} onClick={() => onChange({ ...settings, questionCount: c })}>
                {c}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">โหมด</label>
          <ExamModeToggle value={settings.mode} onChange={(m) => onChange({ ...settings, mode: m })} />
          {settings.mode === 'exam' && (
            <p className="mt-2 text-[11px] text-text-dim/80">
              เวลา {fmtClock(settings.questionCount * spec.secPerItem)} ({spec.secPerItem} วินาทีต่อข้อ) — ค่าประมาณสำหรับฝึก
              ไม่ใช่เวลาทางการของ SIAP
            </p>
          )}
        </div>
      </div>
      <div className="mt-6">
        <label className="block font-mono text-[11px] text-text-dim mb-2">
          Seed <span className="text-text-dim/60">— ใส่เลขเดิมเพื่อเล่นชุดเดิมซ้ำ</span>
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
      <button onClick={onStart} className="mt-7 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
        เริ่ม →
      </button>
    </div>
  );
}

const ERROR_LABEL: Record<ErrorType, string> = {
  rotate: 'สัญลักษณ์หมุนผิดทิศ',
  swap: 'สลับหน้า',
  mirror: 'ภาพสะท้อนกระจก',
  opposite: 'เห็นหน้าตรงข้ามพร้อมกัน',
};

function Summary({
  session,
  mode,
  answers,
  elapsed,
  onBack,
  onReplay,
  onNew,
  onSetup,
}: {
  session: NetSession;
  mode: PracticeMode;
  answers: (number | null)[];
  elapsed: number;
  onBack: () => void;
  onReplay: () => void;
  onNew: () => void;
  onSetup: () => void;
}) {
  const items = session.items;
  const correct = items.filter((it, i) => answers[i] === it.correctIndex).length;
  const tally = tallyAnswers(answers, (a, i) => a === items[i]!.correctIndex, 4);
  const traps = useMemo(() => {
    const m = new Map<ErrorType, number>();
    items.forEach((it, i) => {
      const a = answers[i];
      if (a === null || a === undefined || a === it.correctIndex) return;
      const e = it.errors[a];
      if (e) m.set(e.type, (m.get(e.type) ?? 0) + 1);
    });
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [items, answers]);
  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="rounded-2xl border border-border bg-bg-card p-6 md:p-8">
        <ResultHeader correct={correct} total={items.length} title="จบชุด — Net Folding" className="mb-4" />
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-accent/30 bg-accent/5 p-4 text-center">
          <div>
            <div className="font-display text-3xl text-text tabular-nums">
              {correct}/{items.length}
            </div>
            <div className="text-[11px] text-text-dim font-mono">ตอบถูก</div>
          </div>
          <div>
            <div className="font-display text-3xl text-text tabular-nums">{fmtClock(elapsed)}</div>
            <div className="text-[11px] text-text-dim font-mono">เวลาที่ใช้</div>
          </div>
        </div>
        {traps.length > 0 && (
          <div className="mt-4">
            <div className="font-mono text-[11px] text-text-dim mb-2">ตัวลวงที่เลือกผิด</div>
            <ul className="space-y-1 text-sm text-text">
              {traps.map(([t, n]) => (
                <li key={t} className="flex justify-between rounded-lg border border-border bg-bg px-3 py-1.5">
                  <span>{ERROR_LABEL[t]}</span>
                  <span className="tabular-nums text-wrong">{n}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="mt-3 text-xs text-text-dim">
          {DIFFICULTY_LABEL[session.difficulty]} · Seed #{session.seed}
        </p>
      </div>
      {mode === 'exam' && <ExamResult tally={tally} elapsedSec={elapsed} />}
      <div className="flex flex-col sm:flex-row gap-3">
        <button onClick={onBack} className="px-4 py-3 rounded-xl border border-border text-text-dim hover:text-text font-mono text-sm">
          ← ดูเฉลย
        </button>
        <button onClick={onSetup} className="px-4 py-3 rounded-xl border border-border text-text-dim hover:text-text font-mono text-sm">
          ตั้งค่า
        </button>
        <button
          onClick={onReplay}
          className="px-4 py-3 rounded-xl border border-accent/40 text-accent hover:bg-accent/10 font-mono text-sm"
        >
          เล่นชุดนี้ซ้ำ
        </button>
        <button onClick={onNew} className="flex-1 px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
          ชุดใหม่ →
        </button>
      </div>
    </div>
  );
}
