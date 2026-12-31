import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { TestHeader } from '@/shared/layout';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { randomSeed } from '@/shared/seed';
import { useTestScore } from '@/shared/progress';
import { ResultHeader } from '@/shared/ResultMascot';
import { ChipRow, ClockPill, HelpButton, HelpModal, ScorePill, Stat } from '@/med1/ui';
import {
  COLS,
  MATH_COUNT,
  MATH_SEC,
  RECALL_SEC,
  ROWS,
  STUDY_SEC,
  generateGrid,
  generateMath,
  gridScore,
  scoreGrid,
  type CodeMode,
  type GridScore,
  type MathQ,
} from './generate';

type Phase = 'setup' | 'study' | 'math' | 'recall' | 'result';

const MODE_OPTIONS: { value: CodeMode; label: string }[] = [
  { value: 'numbers', label: 'ตัวเลข (482)' },
  { value: 'letters', label: 'ตัวอักษร (JFK)' },
  { value: 'mixed', label: 'ผสม (J2K)' },
];

const emptyGrid = () => Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => ''));

/** Seconds left on a countdown that starts when `running` turns true. */
function useCountdown(sec: number, running: boolean, onDone: () => void, resetKey = 0) {
  const [left, setLeft] = useState(sec);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!running) return;
    const t0 = performance.now();
    setLeft(sec);
    let fired = false;
    const id = window.setInterval(() => {
      const l = sec - (performance.now() - t0) / 1000;
      setLeft(Math.max(0, l));
      if (l <= 0 && !fired) {
        fired = true;
        done.current();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [sec, running, resetKey]);
  return left;
}

export function GridMemoryTest({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('grid-memory');
  const [mode, setMode] = useLocalStorage<CodeMode>('gridMemory:mode', 'numbers');
  const [phase, setPhase] = useState<Phase>('setup');
  const [grid, setGrid] = useState<string[][]>([]);
  const [math, setMath] = useState<MathQ[]>([]);
  const [mathIn, setMathIn] = useState<string[]>([]);
  const [mathIdx, setMathIdx] = useState(0);
  const [draft, setDraft] = useState('');
  const [typed, setTyped] = useState<string[][]>(emptyGrid);
  const [result, setResult] = useState<GridScore | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const recallStart = useRef(0);

  const studyLeft = useCountdown(STUDY_SEC, phase === 'study', () => setPhase('math'));
  const recallLeft = useCountdown(RECALL_SEC, phase === 'recall', () => submitRef.current());
  const nextMath = (value: string) => {
    setMathIn((m) => m.map((x, k) => (k === mathIdx ? value : x)));
    setDraft('');
    if (mathIdx + 1 < MATH_COUNT) setMathIdx(mathIdx + 1);
    else {
      recallStart.current = performance.now();
      setPhase('recall');
    }
  };
  const nextMathRef = useRef(nextMath);
  nextMathRef.current = nextMath;
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const mathLeft = useCountdown(MATH_SEC, phase === 'math', () => nextMathRef.current(draftRef.current), mathIdx);

  const start = () => {
    const seed = randomSeed();
    setGrid(generateGrid(seed, mode));
    const m = generateMath(seed);
    setMath(m);
    setMathIn(m.map(() => ''));
    setMathIdx(0);
    setDraft('');
    setTyped(emptyGrid());
    setResult(null);
    setPhase('study');
  };

  const submit = () => {
    if (phase !== 'recall') return;
    const r = scoreGrid(grid, typed);
    setResult(r);
    setPhase('result');
    const mathRight = math.filter((q, i) => mathIn[i] !== '' && Number(mathIn[i]) === q.answer).length;
    const mathWrong = math.filter((q, i) => mathIn[i] !== '' && Number(mathIn[i]) !== q.answer).length;
    const wrongCells = r.total - r.correct - r.blank;
    reportScore(r.correct, r.total, {
      round: {
        right: r.correct,
        wrong: wrongCells,
        blank: r.blank,
        total: r.total,
        elapsedSec: (performance.now() - recallStart.current) / 1000,
        limitSec: RECALL_SEC,
        level: mode,
        extra: { score: gridScore(r.correct, mathRight, wrongCells, mathWrong), misplaced: r.misplaced, math: mathRight },
      },
    });
  };
  const submitRef = useRef(submit);
  submitRef.current = submit;

  const mathRight = math.filter((q, i) => mathIn[i] !== '' && Number(mathIn[i]) === q.answer).length;
  const mathWrong = math.filter((q, i) => mathIn[i] !== '' && Number(mathIn[i]) !== q.answer).length;
  const finalScore = result ? gridScore(result.correct, mathRight, result.total - result.correct - result.blank, mathWrong) : 0;

  const setCell = (r: number, c: number, v: string) =>
    setTyped((g) => g.map((row, ri) => (ri === r ? row.map((x, ci) => (ci === c ? v : x)) : row)));

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && (
        <HelpModal
          title="วิธีทำ: Grid Memory"
          onClose={() => setShowHelp(false)}
          steps={[
            <>ดูตาราง {ROWS}×{COLS} ช่องละรหัส 3 ตัว {STUDY_SEC / 60} นาที</>,
            <>ตารางหายไป ทำเลขคั่น {MATH_COUNT} ข้อ ทีละข้อ ข้อละ {MATH_SEC} วินาที</>,
            <>เติมรหัสลงตารางว่างให้ได้มากที่สุดใน {RECALL_SEC / 60} นาที ต้องตรงทุกตัว ตัวพิมพ์เล็กใหญ่มีผล</>,
          ]}
          note={<>เคล็ดลับ: จำทีละแถว ผูกรหัสกับสิ่งที่คุ้นเคย เช่น รหัสสนามบินหรือเลขเที่ยวบิน · ผลจะบอก "จำรหัสได้แต่ผิดช่อง" แยกให้ด้วย</>}
        />
      )}
      <TestHeader
        title="Grid Memory · จำตาราง"
        onHome={onHome}
        right={
          <>
            {phase === 'study' && <ClockPill sec={studyLeft} label="เวลาดูตาราง" />}
            {phase === 'recall' && <ClockPill sec={recallLeft} warnAt={30} label="เวลาเติมตาราง" />}
            <ScorePill score={score} onReset={resetScore} />
            <HelpButton onClick={() => setShowHelp(true)} />
          </>
        }
      />
      <main className="max-w-4xl mx-auto px-3 md:px-8 py-4 md:py-8">
        {phase === 'setup' && (
          <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
            <h2 className="font-display text-2xl font-medium text-text">Grid Memory</h2>
            <p className="text-sm text-text-dim mt-1 mb-6 leading-relaxed">
              ดูตาราง {ROWS}×{COLS} {STUDY_SEC / 60} นาที → เลขคั่น {MATH_COUNT} ข้อ (ข้อละ {MATH_SEC} วินาที) → เติมตารางว่าง {RECALL_SEC / 60} นาที · คะแนน = 3 × ช่องถูก + 2 × เลขถูก − 2 × ช่องผิด − เลขผิด (ช่องว่างไม่หัก)
            </p>
            <ChipRow label="ชนิดรหัส" value={mode} options={MODE_OPTIONS} onChange={setMode} />
            <button onClick={start} className="mt-7 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
              เริ่มจับเวลา
            </button>
          </div>
        )}

        {phase === 'study' && (
          <div className="space-y-4">
            <p className="text-sm text-text-dim text-center">จำให้ได้มากที่สุด ตารางจะหายไปเมื่อหมดเวลา</p>
            <CodeTable grid={grid} />
          </div>
        )}

        {phase === 'math' && math[mathIdx] && (
          <div className="max-w-md mx-auto rounded-2xl border border-border bg-bg-card p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-medium text-text">เลขคั่น · ข้อ {mathIdx + 1}/{MATH_COUNT}</h2>
              <span className={clsx('font-mono text-sm tabular-nums', mathLeft <= 5 ? 'text-wrong' : 'text-text-dim')}>{Math.ceil(mathLeft)} วิ</span>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                nextMath(draft);
              }}
            >
              <div className="text-center font-mono text-3xl text-text mb-5">{math[mathIdx].text}</div>
              <input
                key={mathIdx}
                autoFocus
                inputMode="numeric"
                value={draft}
                onChange={(e) => setDraft(e.target.value.replace(/[^\d-]/g, ''))}
                placeholder="= ?"
                aria-label="คำตอบ"
                className="w-full px-3 py-3 rounded-lg border border-border bg-bg text-center font-mono text-xl tabular-nums text-text"
              />
              <button type="submit" className="mt-4 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
                ส่ง →
              </button>
            </form>
            <p className="mt-4 text-[11px] text-text-dim">ข้อละ {MATH_SEC} วินาที คิดในใจ ส่งแล้วหรือหมดเวลาจะไปข้อต่อไป</p>
          </div>
        )}

        {phase === 'recall' && (
          <div className="space-y-4">
            <p className="text-sm text-text-dim text-center">เติมทุกช่องที่จำได้ ใช้ Tab เลื่อนช่อง ตัวพิมพ์เล็กใหญ่มีผล</p>
            <div className="overflow-x-auto">
              <table className="mx-auto border-collapse">
                <tbody>
                  {typed.map((row, r) => (
                    <tr key={r}>
                      {row.map((v, c) => (
                        <td key={c} className="border border-border p-1">
                          <input
                            value={v}
                            maxLength={3}
                            autoCapitalize="characters"
                            autoComplete="off"
                            spellCheck={false}
                            onChange={(e) => setCell(r, c, e.target.value)}
                            aria-label={`แถว ${r + 1} คอลัมน์ ${c + 1}`}
                            className="w-14 md:w-16 px-1 py-2 text-center rounded bg-bg font-mono text-base text-text"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button onClick={submit} className="w-full max-w-md mx-auto block px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
              ส่งคำตอบ
            </button>
          </div>
        )}

        {phase === 'result' && result && (
          <div className="rounded-2xl border border-border bg-bg-card p-6 md:p-8 space-y-5">
            <ResultHeader correct={result.correct} total={result.total} title="ผล Grid Memory" />
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <Stat label="คะแนน" value={String(finalScore)} tone="text-accent" />
              <Stat label="ถูกช่อง" value={`${result.correct}/${result.total}`} tone="text-correct" />
              <Stat label="จำได้แต่ผิดช่อง" value={String(result.misplaced)} tone="text-accent" />
              <Stat label="ช่องผิด" value={String(result.total - result.correct - result.blank)} tone="text-wrong" />
              <Stat label="เว้น" value={String(result.blank)} tone="text-text-dim" />
            </div>
            <div>
              <p className="text-xs text-text-dim mb-2">ตารางจริง (เขียว = ถูก · ส้ม = รหัสถูกแต่ผิดช่อง · แดง = ผิด) ตัวเล็กใต้ช่องคือที่คุณพิมพ์</p>
              <CodeTable grid={grid} typed={typed} marks={result.cells} />
            </div>
            <p className="text-xs text-text-dim">
              เลขคั่นถูก {mathRight}/{math.length} · ผิด {mathWrong} · คะแนน = 3 × ช่องถูก + 2 × เลขถูก − 2 × ช่องผิด − เลขผิด (ไม่ต่ำกว่า 0)
            </p>
            <button onClick={() => setPhase('setup')} className="w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
              ทำชุดใหม่
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

function CodeTable({ grid, typed, marks }: { grid: string[][]; typed?: string[][]; marks?: GridScore['cells'] }) {
  return (
    <div className="overflow-x-auto">
      <table className="mx-auto border-collapse bg-bg-card">
        <tbody>
          {grid.map((row, r) => (
            <tr key={r}>
              {row.map((code, c) => {
                const m = marks?.[r]?.[c];
                return (
                  <td
                    key={c}
                    className={clsx(
                      'border border-border px-2 md:px-3 py-2 text-center font-mono text-base md:text-lg text-text',
                      m === 'right' && 'bg-correct/15',
                      m === 'misplaced' && 'bg-accent/15',
                      m === 'wrong' && 'bg-wrong/15',
                    )}
                  >
                    {code}
                    {typed && m !== 'right' && (
                      <div className="text-[10px] text-text-dim leading-none mt-0.5 h-3">{typed[r]?.[c] || ''}</div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
