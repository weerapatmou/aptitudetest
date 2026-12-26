import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { ExamModeToggle, ExamResult, fmtClock, tallyAnswers, useExamClock, type PracticeMode } from '@/shared/exam';
import { SeedBar, type UseSeed } from '@/shared/seed';
import { ResultHeader } from '@/shared/ResultMascot';
import { DIFFICULTY_HINT, LEVELS } from './difficulty';
import { FACT_LABEL, tokenIndex } from './generate';
import { DIFFICULTY_LABEL, type Difficulty, type FlightMemorySession, type Lang, type Option, type Settings } from './types';

const LETTERS = ['A', 'B', 'C', 'D'];
const DIFFS: Difficulty[] = ['easy', 'normal', 'hard'];

export type GapStats = { attempted: number; correct: number };

// ── Small pieces ─────────────────────────────────────────────────────────────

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

function Countdown({ remaining, total, label }: { remaining: number; total: number; label: string }) {
  const pct = Math.max(0, Math.min(100, (remaining / total) * 100));
  return (
    <div className="mb-4">
      <div className="flex items-baseline justify-between font-mono text-xs text-text-dim mb-1.5">
        <span>{label}</span>
        <span className={clsx('tabular-nums text-sm', remaining <= 10 ? 'text-wrong' : 'text-text')}>
          {fmtClock(remaining)}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-border overflow-hidden">
        <div className="h-full bg-accent transition-[width] duration-200" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** A sentence with one value marked. */
function Marked({ sentence, core, tone }: { sentence: string; core: string; tone: 'ok' | 'bad' }) {
  const i = tokenIndex(sentence, core);
  if (i < 0) return <>{sentence}</>;
  return (
    <>
      {sentence.slice(0, i)}
      <mark
        className={clsx(
          'rounded px-0.5 font-semibold',
          tone === 'ok' ? 'bg-correct/15 text-correct' : 'bg-wrong/10 text-wrong',
        )}
      >
        {core}
      </mark>
      {sentence.slice(i + core.length)}
    </>
  );
}

// ── Setup ────────────────────────────────────────────────────────────────────

export function SetupScreen({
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
      <h2 className="font-display text-2xl font-medium text-text">Flight Story Memory</h2>
      <p className="text-sm text-text-dim mt-0.5 mb-4">ความจำเรื่องเที่ยวบิน</p>
      <p className="text-text-dim text-sm mb-6 leading-relaxed">
        อ่านเรื่องราวของเที่ยวบินหนึ่งภายในเวลาที่กำหนด <strong className="text-text">ห้ามจด</strong> จากนั้นทำโจทย์คิดเลขคั่นเวลา
        แล้วตอบคำถามปรนัย 4 ตัวเลือกเรื่องตัวเลข ชื่อ และรายละเอียดในเรื่องจากความจำ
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
          <label className="block font-mono text-[11px] text-text-dim mb-2">ภาษาของเรื่อง</label>
          <div role="radiogroup" aria-label="ภาษาของเรื่อง" className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {(['th', 'en'] as Lang[]).map((l) => (
              <Chip key={l} active={settings.lang === l} onClick={() => onChange({ ...settings, lang: l })}>
                {l === 'th' ? 'ไทย (ศัพท์ ICAO เป็นอังกฤษ)' : 'English'}
              </Chip>
            ))}
          </div>
        </div>

        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">โหมด</label>
          <ExamModeToggle value={settings.mode} onChange={(m) => onChange({ ...settings, mode: m })} />
        </div>

        <div className="rounded-xl border border-border bg-bg p-3 font-mono text-[11px] text-text-dim grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-text text-sm tabular-nums">{spec.readSec} วิ</div>
            <div>อ่าน</div>
          </div>
          <div>
            <div className="text-text text-sm tabular-nums">{fmtClock(spec.gapSec)}</div>
            <div>งานคั่น</div>
          </div>
          <div>
            <div className="text-text text-sm tabular-nums">
              {spec.questions} ข้อ{settings.mode === 'exam' ? ` · ${spec.answerSec / 60} นาที` : ''}
            </div>
            <div>ตอบ</div>
          </div>
          <p className="col-span-3 text-[10px] text-text-dim/70">เวลาเป็นค่าประมาณสำหรับฝึก ไม่ใช่เวลาทางการของ SIAP</p>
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

      <button
        onClick={onStart}
        className="mt-7 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold transition"
      >
        เริ่มอ่าน →
      </button>
    </div>
  );
}

// ── Reading ──────────────────────────────────────────────────────────────────

export function ReadingScreen({ session, onDone }: { session: FlightMemorySession; onDone: () => void }) {
  const spec = LEVELS[session.difficulty];
  const { remaining } = useExamClock(spec.readSec, true, onDone);
  return (
    <div className="max-w-3xl mx-auto rounded-2xl border border-border bg-bg-card p-5 md:p-8">
      <Countdown remaining={remaining ?? 0} total={spec.readSec} label="อ่านให้จำ — ห้ามจด ข้อความจะถูกซ่อนเมื่อหมดเวลา" />
      <article
        lang={session.lang}
        className="text-[17px] md:text-lg leading-[1.9] text-text select-none"
        onCopy={(e) => e.preventDefault()}
      >
        {session.story.sentences.map((s, i) => (
          <span key={i}>
            {s}{' '}
          </span>
        ))}
      </article>
      <div className="mt-6 flex justify-end">
        <button onClick={onDone} className="px-4 py-2.5 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
          อ่านจบแล้ว ไปต่อ →
        </button>
      </div>
    </div>
  );
}

// ── Interference ─────────────────────────────────────────────────────────────

export function GapScreen({
  session,
  mode,
  onDone,
}: {
  session: FlightMemorySession;
  mode: PracticeMode;
  onDone: (s: GapStats) => void;
}) {
  const spec = LEVELS[session.difficulty];
  const [idx, setIdx] = useState(0);
  const [draft, setDraft] = useState('');
  const [stats, setStats] = useState<GapStats>({ attempted: 0, correct: 0 });
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const statsRef = useRef(stats);
  statsRef.current = stats;
  const doneRef = useRef(false);
  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone(statsRef.current);
  }, [onDone]);
  const { remaining } = useExamClock(spec.gapSec, true, finish);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => inputRef.current?.focus(), [idx]);

  const item = session.arithmetic[idx % session.arithmetic.length]!;
  const answer = () => {
    if (draft.trim() === '') return;
    const ok = Number(draft) === item.answer;
    setStats((s) => ({ attempted: s.attempted + 1, correct: s.correct + (ok ? 1 : 0) }));
    setFlash(ok ? 'ok' : 'bad');
    window.setTimeout(() => setFlash(null), 350);
    setDraft('');
    setIdx((i) => i + 1);
  };

  return (
    <div className="max-w-md mx-auto rounded-2xl border border-border bg-bg-card p-5 md:p-8">
      <Countdown remaining={remaining ?? 0} total={spec.gapSec} label="งานคั่น: คิดเลขในใจ (ไม่นับคะแนน)" />
      <p className="text-xs text-text-dim mb-5 leading-relaxed">
        เรื่องที่อ่านถูกซ่อนแล้ว ตั้งใจคิดเลขให้เร็วและถูก — ช่วงนี้มีไว้กันการท่องซ้ำ เหมือนงานคั่นในข้อสอบจริง
      </p>
      <div
        className={clsx(
          'rounded-xl border py-6 text-center font-display text-4xl tabular-nums transition-colors',
          flash === 'ok' ? 'border-correct/50 bg-correct/5' : flash === 'bad' ? 'border-wrong/40 bg-wrong/5' : 'border-border bg-bg',
        )}
      >
        {item.text} = ?
      </div>
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          answer();
        }}
      >
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value.replace(/[^\d]/g, '').slice(0, 4))}
          inputMode="numeric"
          aria-label="คำตอบ"
          className="flex-1 min-w-0 px-3 py-2.5 rounded-xl border border-border bg-bg text-text text-xl font-mono tabular-nums text-center focus:outline-none focus:border-accent"
        />
        <button type="submit" className="px-5 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
          ตอบ
        </button>
      </form>
      <div className="mt-4 flex items-center justify-between font-mono text-xs text-text-dim">
        <span>
          ตอบแล้ว <span className="text-text tabular-nums">{stats.attempted}</span> · ถูก{' '}
          <span className="text-correct tabular-nums">{stats.correct}</span>
        </span>
        {mode === 'practice' && (
          <button onClick={finish} className="underline hover:text-text">
            ข้ามงานคั่น
          </button>
        )}
      </div>
    </div>
  );
}

// ── Question sheet ───────────────────────────────────────────────────────────

export function SheetScreen({
  session,
  mode,
  answers,
  onAnswer,
  onSubmit,
  onQuit,
}: {
  session: FlightMemorySession;
  mode: PracticeMode;
  answers: (number | null)[];
  onAnswer: (qi: number, oi: number) => void;
  onSubmit: (elapsedSec: number) => void;
  onQuit: () => void;
}) {
  const spec = LEVELS[session.difficulty];
  const elapsedRef = useRef(0);
  const { remaining, elapsed } = useExamClock(mode === 'exam' ? spec.answerSec : null, true, () =>
    onSubmit(elapsedRef.current),
  );
  elapsedRef.current = elapsed;
  const answered = answers.filter((a) => a !== null).length;
  const total = session.questions.length;

  return (
    <div className="pb-28">
      <div className="max-w-3xl mx-auto mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-text-dim">
          ตอบจากความจำ{mode === 'exam' ? ' · ไม่แน่ใจเว้นว่างได้ (แตะตัวเลือกเดิมซ้ำเพื่อลบ) · ตอบผิดหัก 1/3 คะแนน' : ''}
        </p>
        <div className="shrink-0 font-mono text-xs px-2.5 py-1.5 rounded-md border border-border bg-bg-card tabular-nums">
          {remaining !== null ? (
            <span className={remaining <= 30 ? 'text-wrong' : 'text-text'}>{fmtClock(remaining)}</span>
          ) : (
            <span className="text-text">{fmtClock(elapsed)}</span>
          )}
        </div>
      </div>
      <ol className="max-w-3xl mx-auto space-y-3">
        {session.questions.map((q, qi) => (
          <li key={qi} className="rounded-xl border border-border bg-bg-card p-4">
            <div className="flex gap-2 text-[15px] text-text mb-3">
              <span className="font-mono text-accent font-semibold shrink-0">{qi + 1}.</span>
              <span lang={session.lang}>{q.prompt}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {q.options.map((o, oi) => {
                const picked = answers[qi] === oi;
                return (
                  <button
                    key={oi}
                    onClick={() => onAnswer(qi, oi)}
                    aria-pressed={picked}
                    className={clsx(
                      'flex items-center gap-2 text-left px-3 py-2.5 rounded-lg border text-sm transition min-h-[44px]',
                      picked ? 'border-accent bg-accent/10 text-text' : 'border-border bg-bg hover:border-accent/50',
                    )}
                  >
                    <span
                      className={clsx(
                        'shrink-0 w-6 h-6 rounded-full inline-flex items-center justify-center font-mono text-[11px] font-semibold',
                        picked ? 'bg-accent text-bg' : 'bg-bg-card border border-border text-text-dim',
                      )}
                    >
                      {LETTERS[oi]}
                    </span>
                    <span lang={session.lang} className="tabular-nums break-words min-w-0">
                      {o.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ol>

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-bg">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button
            onClick={onQuit}
            className="px-3 py-2 rounded-lg font-mono text-[11px] text-text-dim hover:text-text border border-border"
          >
            ← เลิก
          </button>
          <div className="font-mono text-xs text-text-dim">
            ตอบแล้ว <span className={answered === total ? 'text-accent' : 'text-text'}>{answered}/{total}</span>
          </div>
          <button
            onClick={() => onSubmit(elapsedRef.current)}
            disabled={mode === 'practice' && answered === 0}
            className="px-5 py-2 rounded-lg font-mono text-xs bg-accent text-bg disabled:opacity-40"
          >
            ส่งคำตอบ
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Summary + review ─────────────────────────────────────────────────────────

function optionNote(o: Option): string {
  if (o.kind === 'intrusion' && o.sourceFact) return `จากในเรื่อง: ${FACT_LABEL[o.sourceFact].th}`;
  if (o.kind === 'near') return 'ไม่มีในเรื่อง · ค่าใกล้เคียง';
  if (o.kind === 'plausible') return 'ไม่มีในเรื่อง';
  return '';
}

export function SummaryScreen({
  session,
  mode,
  answers,
  gap,
  answerSec,
  onReplay,
  onNew,
  onSetup,
}: {
  session: FlightMemorySession;
  mode: PracticeMode;
  answers: (number | null)[];
  gap: GapStats;
  answerSec: number;
  onReplay: () => void;
  onNew: () => void;
  onSetup: () => void;
}) {
  const qs = session.questions;
  const correct = qs.filter((q, i) => answers[i] === q.correctIndex).length;
  const tally = tallyAnswers(answers, (a, i) => a === qs[i]!.correctIndex, 4);
  const wrongPicks = qs
    .map((q, i) => (answers[i] !== null && answers[i] !== q.correctIndex ? q.options[answers[i]!]! : null))
    .filter((o): o is Option => o !== null);
  const intrusionErrors = wrongPicks.filter((o) => o.kind === 'intrusion').length;
  const [showStory, setShowStory] = useState(false);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="rounded-2xl border border-border bg-bg-card p-6 md:p-8">
        <ResultHeader correct={correct} total={qs.length} title="จบชุด — Flight Story Memory" className="mb-4" />
        <div className="grid grid-cols-3 gap-3 rounded-xl border border-accent/30 bg-accent/5 p-4 text-center">
          <div>
            <div className="font-display text-3xl text-text tabular-nums">
              {correct}/{qs.length}
            </div>
            <div className="text-[11px] text-text-dim font-mono">ตอบถูก</div>
          </div>
          <div>
            <div className="font-display text-3xl text-text tabular-nums">{intrusionErrors}</div>
            <div className="text-[11px] text-text-dim font-mono">สับสนกับค่าอื่นในเรื่อง</div>
          </div>
          <div>
            <div className="font-display text-3xl text-text tabular-nums">
              {gap.correct}/{gap.attempted}
            </div>
            <div className="text-[11px] text-text-dim font-mono">งานคั่นถูก</div>
          </div>
        </div>
        <p className="mt-3 text-xs text-text-dim">
          {DIFFICULTY_LABEL[session.difficulty]} · {session.lang === 'th' ? 'ไทย' : 'English'} · เวลาตอบ {fmtClock(answerSec)} · Seed #
          {session.seed}
        </p>
        {intrusionErrors > 0 && (
          <p className="mt-2 text-xs text-text-dim leading-relaxed">
            ข้อที่พลาด {intrusionErrors} ข้อเป็นค่าที่ <strong className="text-text">มีอยู่จริงในเรื่องแต่เป็นของอย่างอื่น</strong> —
            ลองผูกตัวเลขกับความหมายขณะอ่าน เช่น “ETD 09:00 → ออก”, “boarding 08:35 → ก่อนออก”
          </p>
        )}
      </div>

      {mode === 'exam' && <ExamResult tally={tally} elapsedSec={answerSec} />}

      <div className="rounded-2xl border border-border bg-bg-card p-4 md:p-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-lg text-text">เฉลยทีละข้อ</h3>
          <button onClick={() => setShowStory((v) => !v)} className="text-xs font-mono text-accent underline">
            {showStory ? 'ซ่อนเรื่อง' : 'ดูเรื่องทั้งหมด'}
          </button>
        </div>
        {showStory && (
          <article lang={session.lang} className="mb-4 rounded-xl border border-border bg-bg p-4 text-sm leading-7 text-text">
            {session.story.sentences.map((s, i) => (
              <span key={i}>{s} </span>
            ))}
          </article>
        )}
        <ol className="space-y-4">
          {qs.map((q, qi) => {
            const fact = session.story.facts.find((f) => f.id === q.factId)!;
            const pick = answers[qi];
            const right = pick === q.correctIndex;
            const wrongOpt = pick !== null && !right ? q.options[pick]! : null;
            const src = wrongOpt?.sourceFact ? session.story.facts.find((f) => f.id === wrongOpt.sourceFact) : null;
            return (
              <li key={qi} className="rounded-xl border border-border p-3 md:p-4">
                <div className="flex gap-2 text-sm text-text mb-2">
                  <span
                    className={clsx(
                      'font-mono font-semibold shrink-0',
                      pick === null ? 'text-text-dim' : right ? 'text-correct' : 'text-wrong',
                    )}
                  >
                    {qi + 1}. {pick === null ? '–' : right ? '✓' : '✗'}
                  </span>
                  <span lang={session.lang}>{q.prompt}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mb-3">
                  {q.options.map((o, oi) => {
                    const isAns = oi === q.correctIndex;
                    const isPick = oi === pick;
                    return (
                      <div
                        key={oi}
                        className={clsx(
                          'flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-[13px]',
                          isAns
                            ? 'border-correct/50 bg-correct/10'
                            : isPick
                              ? 'border-wrong/50 bg-wrong/5'
                              : 'border-border bg-bg',
                        )}
                      >
                        <span className="font-mono text-[11px] text-text-dim w-4">{LETTERS[oi]}</span>
                        <span lang={session.lang} className={clsx('tabular-nums', isAns && 'font-semibold text-correct')}>
                          {o.label}
                        </span>
                        {!isAns && (
                          <span className="ml-auto text-[10px] text-text-dim/80 text-right leading-tight">
                            {optionNote(o)}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="text-[13px] leading-6 text-text-dim">
                  <span className="font-mono text-[11px] text-text-dim/70 mr-1">ที่มา:</span>
                  <span lang={session.lang}>
                    <Marked sentence={session.story.sentences[fact.sentence]!} core={fact.text} tone="ok" />
                  </span>
                </p>
                {wrongOpt && (
                  <p className="mt-1.5 text-[13px] leading-6 text-text-dim">
                    {src ? (
                      <>
                        <span className="text-wrong font-medium">ตัวลวงจากในเรื่อง:</span> “{wrongOpt.core}” คือ
                        {FACT_LABEL[src.id].th} —{' '}
                        <span lang={session.lang}>
                          <Marked sentence={session.story.sentences[src.sentence]!} core={src.text} tone="bad" />
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-wrong font-medium">ค่าที่เลือกไม่มีในเรื่อง:</span> “{wrongOpt.core}”{' '}
                        {wrongOpt.kind === 'near' ? 'ใกล้เคียงแต่ไม่ใช่ค่าที่อ่าน' : 'เป็นค่าที่ดูสมเหตุสมผลแต่ไม่ได้อยู่ในเรื่อง'}
                      </>
                    )}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={onSetup}
          className="px-4 py-3 rounded-xl border border-border text-text-dim hover:text-text font-mono text-sm"
        >
          ← ตั้งค่า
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
