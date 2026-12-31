import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { TestHeader } from '@/shared/layout';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { randomSeed } from '@/shared/seed';
import { ResultHeader } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
import { createSpeech, type SpeechEngine } from '@/dot-walking-test/speech';
import { ChipRow, HelpButton, HelpModal, ScorePill, Stat } from '@/med1/ui';
import {
  DEFAULT_SPEEDS,
  SEQUENCES_PER_SET,
  SETS,
  SIZE,
  SPEED_MAX,
  SPEED_MIN,
  correctMarks,
  digitSum,
  generateSet,
  setScore,
  spoken,
  type Mark,
  type Sequence,
  type Side,
} from './generate';

type Status = 'idle' | 'playing' | 'done';
type SetState = { seqs: Sequence[]; marks: Mark[]; sum: string; status: Status; speed: number };
type Settings = { lang: 'en' | 'th'; showText: boolean };
const DEFAULT_SETTINGS: Settings = { lang: 'en', showText: false };
/** Clicks still count for this long after the last word of a set. */
const GRACE_MS = 1000;

const freshSets = (speeds: readonly number[]): SetState[] =>
  Array.from({ length: SETS }, (_, i) => ({ seqs: generateSet(randomSeed()), marks: [], sum: '', status: 'idle', speed: speeds[i] ?? 0.5 }));

type SetResult = { right: number; possible: number; sumOk: boolean; actual: number; typed: number; score: number };

function gradeSet(s: SetState): SetResult {
  const right = correctMarks(s.seqs, s.marks);
  const actual = digitSum(s.seqs);
  const typed = Number(s.sum.trim() || '0') || 0;
  const sumOk = typed === actual;
  return { right, possible: s.seqs.length, sumOk, actual, typed, score: setScore(right, s.seqs.length, sumOk, s.speed) };
}

export function UdlrTest({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('udlr');
  const [stored, setSettings] = useLocalStorage<Settings>('udlr:settings2', DEFAULT_SETTINGS);
  const settings: Settings = { ...DEFAULT_SETTINGS, ...stored };
  const [speeds, setSpeeds] = useLocalStorage<number[]>('udlr:speeds', [...DEFAULT_SPEEDS]);
  const [sets, setSets] = useState<SetState[]>(() => freshSets(speeds));
  const [active, setActive] = useState<number | null>(null);
  const [seqIdx, setSeqIdx] = useState(-1);
  const [view, setView] = useState(0);
  const [results, setResults] = useState<SetResult[] | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  const rateRef = useRef(0.5);
  const speechRef = useRef<SpeechEngine | null>(null);
  if (!speechRef.current) speechRef.current = createSpeech(() => false, () => rateRef.current);
  const graceRef = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      speechRef.current?.cancel();
      window.clearTimeout(graceRef.current);
    },
    [],
  );

  // Play the active set: one sequence after another, no gap and no waiting for clicks.
  useEffect(() => {
    if (active === null || seqIdx < 0) return;
    const set = sets[active]!;
    if (seqIdx >= set.seqs.length) {
      graceRef.current = window.setTimeout(() => {
        setSets((ss) => ss.map((s, i) => (i === active ? { ...s, status: 'done' } : s)));
        setActive(null);
        setSeqIdx(-1);
      }, GRACE_MS);
      return;
    }
    let cancelled = false;
    speechRef.current?.speakParts([{ text: spoken(set.seqs[seqIdx]!, settings.lang), lang: settings.lang }], () => {
      if (!cancelled) setSeqIdx((i) => i + 1);
    });
    return () => {
      cancelled = true;
    };
    // sets changes on every click; only the index and the active set drive playback
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, seqIdx]);

  const canPlay = (i: number) => active === null && !results && sets[i]!.status === 'idle' && (i === 0 || sets[i - 1]!.status === 'done');

  const play = (i: number) => {
    if (!canPlay(i)) return;
    speechRef.current?.prime();
    rateRef.current = sets[i]!.speed;
    setSets((ss) => ss.map((s, k) => (k === i ? { ...s, status: 'playing' } : s)));
    setView(i);
    setActive(i);
    setSeqIdx(0);
  };

  const click = (row: number, col: number, side: Side) => {
    if (active === null) return;
    setSets((ss) =>
      ss.map((s, i) => (i === active && s.marks.length < SEQUENCES_PER_SET ? { ...s, marks: [...s.marks, { row, col, side }] } : s)),
    );
  };

  const setSpeed = (i: number, v: number) => {
    if (sets[i]!.status !== 'idle') return;
    setSets((ss) => ss.map((s, k) => (k === i ? { ...s, speed: v } : s)));
    setSpeeds(speeds.map((x, k) => (k === i ? v : x)));
  };

  const played = sets.filter((s) => s.status === 'done');

  const submit = () => {
    if (active !== null || played.length === 0 || results) return;
    const rs = sets.map((s) => (s.status === 'done' ? gradeSet(s) : null));
    const done = rs.filter((r): r is SetResult => r !== null);
    setResults(rs as SetResult[]);
    const right = done.reduce((n, r) => n + r.right, 0);
    const possible = done.reduce((n, r) => n + r.possible, 0);
    const total = done.reduce((n, r) => n + r.score, 0);
    reportScore(right, possible, {
      round: {
        right,
        wrong: possible - right,
        total: possible,
        extra: { score: total, sums: done.filter((r) => r.sumOk).length, sets: done.length },
      },
    });
  };

  const newTest = () => {
    speechRef.current?.cancel();
    setSets(freshSets(speeds));
    setResults(null);
    setActive(null);
    setSeqIdx(-1);
    setView(0);
  };

  const shown = sets[view]!;
  const totalScore = results ? results.reduce((n, r) => n + (r?.score ?? 0), 0) : 0;
  const totalRight = results ? results.reduce((n, r) => n + (r?.right ?? 0), 0) : 0;
  const totalPossible = results ? results.reduce((n, r) => n + (r?.possible ?? 0), 0) : 0;

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && <Help onClose={() => setShowHelp(false)} />}
      <TestHeader
        title="UDLR · ขึ้น-ลง-ซ้าย-ขวา"
        onHome={onHome}
        right={
          <>
            <ScorePill score={score} onReset={resetScore} />
            <HelpButton onClick={() => setShowHelp(true)} />
          </>
        }
      />
      <main className="max-w-5xl mx-auto px-3 md:px-8 py-4 md:py-8">
        <div className="flex flex-col md:flex-row gap-5 items-start">
          <aside className="w-full md:w-72 shrink-0 space-y-4">
            <div className="rounded-2xl border border-border bg-bg-card p-4 space-y-3">
              {sets.map((s, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => play(i)}
                      disabled={!canPlay(i)}
                      className={clsx(
                        'w-24 shrink-0 px-3 py-2 rounded-lg font-mono text-xs font-semibold transition',
                        s.status === 'playing' ? 'bg-accent/20 text-accent' : 'bg-accent text-bg disabled:opacity-35',
                      )}
                    >
                      {s.status === 'playing' ? 'กำลังเล่น…' : s.status === 'done' ? `ชุด ${i + 1} ✓` : `เล่นชุด ${i + 1}`}
                    </button>
                    <input
                      type="range"
                      min={SPEED_MIN}
                      max={SPEED_MAX}
                      step={0.1}
                      value={s.speed}
                      disabled={s.status !== 'idle'}
                      onChange={(e) => setSpeed(i, Number(e.target.value))}
                      aria-label={`ความเร็วชุด ${i + 1}`}
                      className="flex-1 accent-[var(--color-accent)] disabled:opacity-40"
                    />
                    <span className="w-8 text-right font-mono text-xs text-text-dim tabular-nums">{s.speed.toFixed(1)}</span>
                  </div>
                  {s.status === 'done' && (
                    <label className="flex items-center gap-2 pl-1 font-mono text-xs text-text-dim">
                      ผลรวมชุด {i + 1}:
                      <input
                        inputMode="numeric"
                        value={s.sum}
                        disabled={!!results}
                        onChange={(e) => setSets((ss) => ss.map((x, k) => (k === i ? { ...x, sum: e.target.value.replace(/\D/g, '') } : x)))}
                        className="w-20 px-2 py-1 rounded border border-border bg-bg text-text tabular-nums"
                      />
                    </label>
                  )}
                </div>
              ))}
              <button
                onClick={results ? newTest : submit}
                disabled={!results && (active !== null || played.length === 0)}
                className="w-full mt-2 px-4 py-2.5 rounded-xl bg-accent text-bg font-mono text-sm font-semibold disabled:opacity-35"
              >
                {results ? 'ชุดใหม่' : 'ส่งคำตอบ'}
              </button>
            </div>
            <div className="rounded-2xl border border-border bg-bg-card p-4 space-y-4">
              <ChipRow
                label="ภาษาเสียง"
                value={settings.lang}
                options={[
                  { value: 'en', label: 'English' },
                  { value: 'th', label: 'ไทย' },
                ]}
                onChange={(lang) => setSettings({ ...settings, lang })}
              />
              <ChipRow
                label="แสดงคำบนจอ"
                value={settings.showText ? 'on' : 'off'}
                options={[
                  { value: 'off', label: 'ไม่แสดง (แบบสอบ)' },
                  { value: 'on', label: 'แสดง (ฝึก)' },
                ]}
                onChange={(v) => setSettings({ ...settings, showText: v === 'on' })}
              />
            </div>
          </aside>

          <section className="flex-1 min-w-0 space-y-4">
            {results && (
              <div className="rounded-2xl border border-border bg-bg-card p-5 md:p-6">
                <ResultHeader correct={totalRight} total={totalPossible} title="ผล UDLR" className="mb-4" />
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <Stat label="คะแนน" value={String(totalScore)} tone="text-accent" />
                  <Stat label="คลิกถูก" value={String(totalRight)} tone="text-correct" />
                  <Stat label="ผิด/พลาด" value={String(totalPossible - totalRight)} tone="text-wrong" />
                </div>
                <ul className="space-y-1 font-mono text-xs">
                  {results.map((r, i) =>
                    r ? (
                      <li key={i}>
                        <button onClick={() => setView(i)} className={clsx('w-full text-left px-2 py-1.5 rounded', view === i ? 'bg-accent/10' : 'hover:bg-bg-card-hover')}>
                          ชุด {i + 1}: {r.right}/{r.possible} · ผลรวม {r.typed}{' '}
                          <span className={r.sumOk ? 'text-correct' : 'text-wrong'}>{r.sumOk ? '(ถูก)' : `(ผิด: ${r.actual})`}</span> · {r.score} คะแนน
                        </button>
                      </li>
                    ) : null,
                  )}
                </ul>
                <p className="mt-3 text-[11px] text-text-dim leading-relaxed">
                  คะแนนต่อชุด = 2 × ความเร็ว × (2 × คลิกถูก − 1.5 × ผิด + 5 ถ้าผลรวมถูก หรือ −2 ถ้าผิด) ไม่ต่ำกว่า 0 · เร่งความเร็วได้คะแนนมากขึ้น
                </p>
              </div>
            )}
            <div className="rounded-2xl border border-border bg-bg-card p-4 md:p-6 flex flex-col items-center gap-4">
              <div className="h-10 flex items-center font-mono text-sm text-text-dim" role="status" aria-live="polite">
                {active !== null && seqIdx >= 0 && seqIdx < shown.seqs.length
                  ? settings.showText
                    ? spoken(shown.seqs[seqIdx]!, settings.lang)
                    : `ชุด ${active + 1} · ลำดับ ${seqIdx + 1}/${shown.seqs.length}`
                  : active !== null
                    ? 'คลิกตัวสุดท้าย…'
                    : results
                      ? `กระดานชุด ${view + 1}: จุดคือที่คุณคลิก กรอบเขียวคือคำตอบ`
                      : 'กดเล่นชุด แล้วคลิกครึ่งช่องตามที่ได้ยิน'}
              </div>
              <Board set={shown} clickable={active === view} onClick={click} reveal={!!results} />
              {active !== null && (
                <p className="text-[11px] font-mono text-text-dim">
                  คลิกแล้ว {shown.marks.length}/{SEQUENCES_PER_SET}
                </p>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function Board({ set, clickable, onClick, reveal }: { set: SetState; clickable: boolean; onClick: (r: number, c: number, s: Side) => void; reveal: boolean }) {
  const answerHalves = new Set(reveal ? set.seqs.map((q) => `${q.row},${q.col},${q.side}`) : []);
  return (
    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))` }}>
      {Array.from({ length: SIZE * SIZE }, (_, k) => {
        const row = Math.floor(k / SIZE);
        const col = k % SIZE;
        return (
          <div key={k} className="w-16 h-16 md:w-24 md:h-24 flex rounded-lg border-2 border-border overflow-hidden">
            {(['L', 'R'] as const).map((side) => {
              const marks = set.marks.filter((m) => m.row === row && m.col === col && m.side === side).length;
              const isAnswer = answerHalves.has(`${row},${col},${side}`);
              return (
                <button
                  key={side}
                  type="button"
                  disabled={!clickable}
                  onClick={() => onClick(row, col, side)}
                  aria-label={`แถว ${row + 1} คอลัมน์ ${col + 1} ครึ่ง${side === 'L' ? 'ซ้าย' : 'ขวา'}`}
                  className={clsx(
                    'relative w-1/2 h-full transition',
                    side === 'L' ? 'bg-wrong/10' : 'bg-correct/10',
                    clickable && (side === 'L' ? 'hover:bg-wrong/25' : 'hover:bg-correct/25'),
                    isAnswer && 'ring-2 ring-inset ring-correct',
                  )}
                >
                  <span className="absolute inset-1 grid grid-cols-2 gap-0.5 content-start">
                    {Array.from({ length: marks }, (_, d) => (
                      <span key={d} className={clsx('w-2.5 h-2.5 rounded-full', side === 'L' ? 'bg-wrong' : 'bg-correct')} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function Help({ onClose }: { onClose: () => void }) {
  return (
    <HelpModal
      title="วิธีทำ: UDLR"
      onClose={onClose}
      steps={[
        <>กระดาน 4×4 ทุกช่องแบ่งครึ่ง ซ้าย (แดง) กับขวา (เขียว) มี 5 ชุด ชุดละ 10 ลำดับ เสียงเล่นต่อกันไม่หยุดรอ</>,
        <>
          แต่ละลำดับ: 4 คำแรกบอกช่อง คู่ <strong className="text-text">ขึ้น/ลง</strong> เลือกแถว คำแรกเลือกครึ่งบนหรือล่าง คำที่สองเลือกแถวในครึ่งนั้น (ขึ้นขึ้น = แถว 1, ขึ้นลง = 2, ลงขึ้น = 3, ลงลง = 4)
        </>,
        <>คู่ <strong className="text-text">ซ้าย/ขวา</strong> เลือกคอลัมน์แบบเดียวกัน คู่ไหนมาก่อนก็ได้ คำที่ 5 บอกว่าคลิกครึ่งซ้ายหรือขวาของช่อง</>,
        <>บางลำดับมีเลขท้าย ให้บวกสะสมทั้งชุด แล้วกรอกในช่อง "ผลรวม" (ไม่มีเลขให้เว้นว่าง)</>,
        <>คลิกได้ระหว่างที่ชุดกำลังเล่นเท่านั้น ลำดับไหนช่องซ้ำก็คลิกซ้ำ ปรับความเร็วแต่ละชุดได้ก่อนเล่น</>,
      ]}
      note={<>คะแนนต่อชุด = 2 × ความเร็ว × (2 × คลิกถูก − 1.5 × ผิด ± ผลรวม: ถูก +5 ผิด −2) · ฟังลำดับใหม่ไปพร้อมกับคลิกลำดับก่อน</>}
    />
  );
}
