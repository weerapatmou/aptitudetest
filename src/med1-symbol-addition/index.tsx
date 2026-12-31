import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { TestHeader } from '@/shared/layout';
import { randomSeed } from '@/shared/seed';
import { fmtClock } from '@/shared/exam';
import { ResultHeader } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
import { Glyph } from '@/med1/Glyph';
import { HelpButton, HelpModal, ScorePill, Stat } from '@/med1/ui';
import { BLINK_SEC, COLUMNS, COLUMN_SEC, GRACE_SEC, ROWS, emptyTyped, generateSheet, gradeSheet, type SheetResult } from './generate';
import type { Sheet, Typed } from './types';

type Phase = 'setup' | 'run' | 'result';

export function Med1SymbolAdditionTest({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('med1-symbol-addition');
  const [phase, setPhase] = useState<Phase>('setup');
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [typed, setTyped] = useState<Typed>(emptyTyped);
  const [col, setCol] = useState(0);
  /** Seconds into the current column (0 … COLUMN_SEC + GRACE_SEC). */
  const [t, setT] = useState(0);
  const [result, setResult] = useState<SheetResult | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const typedRef = useRef(typed);
  typedRef.current = typed;

  const start = () => {
    setSheet(generateSheet(randomSeed()));
    setTyped(emptyTyped());
    setCol(0);
    setT(0);
    setResult(null);
    setPhase('run');
  };

  const finish = (s: Sheet) => {
    const r = gradeSheet(s, typedRef.current);
    setResult(r);
    setPhase('result');
    reportScore(r.correct, COLUMNS, {
      round: { right: r.correct, wrong: r.wrong, total: COLUMNS, elapsedSec: COLUMNS * COLUMN_SEC, limitSec: COLUMNS * COLUMN_SEC, extra: { score: r.score } },
    });
  };

  // Column clock: 30 s per column + 3 s to type, then the next column.
  useEffect(() => {
    if (phase !== 'run' || !sheet) return;
    const t0 = performance.now();
    setT(0);
    const id = window.setInterval(() => {
      const e = (performance.now() - t0) / 1000;
      setT(e);
      if (e >= COLUMN_SEC + GRACE_SEC) {
        window.clearInterval(id);
        if (col + 1 < COLUMNS) setCol(col + 1);
        else finish(sheet);
      }
    }, 100);
    return () => window.clearInterval(id);
    // finish reads refs; restarting per column is the point
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, col, sheet]);

  const setCell = (c: number, r: number, v: string) =>
    setTyped((g) => g.map((column, ci) => (ci === c ? column.map((x, ri) => (ri === r ? v.replace(/\D/g, '') : x)) : column)));

  const left = Math.max(0, COLUMN_SEC - t);
  const grace = t >= COLUMN_SEC;
  const blinking = phase === 'run' && left <= BLINK_SEC && !grace;
  const totalLeft = phase === 'run' ? (COLUMNS - col - 1) * COLUMN_SEC + left : 0;

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && <Help onClose={() => setShowHelp(false)} />}
      <TestHeader
        title="Symbol Addition · บวกสัญลักษณ์"
        onHome={onHome}
        right={
          <>
            {phase === 'run' && (
              <span className={clsx('px-2.5 py-1.5 rounded-md border bg-bg-card font-mono text-xs tabular-nums', grace ? 'border-wrong text-wrong' : 'border-border text-text')}>
                {grace ? `พิมพ์ผลรวม ${Math.ceil(COLUMN_SEC + GRACE_SEC - t)}` : `⏱ ${fmtClock(left)}`} · รวม {fmtClock(totalLeft)}
              </span>
            )}
            <ScorePill score={score} onReset={resetScore} />
            <HelpButton onClick={() => setShowHelp(true)} />
          </>
        }
      />
      <main className="max-w-5xl mx-auto px-3 md:px-8 py-4 md:py-6">
        {phase === 'setup' && (
          <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
            <h2 className="font-display text-2xl font-medium text-text">Symbol Addition</h2>
            <ul className="mt-4 space-y-2 text-sm text-text-dim leading-relaxed list-disc pl-5">
              <li>ด้านบนมีตารางเทียบสัญลักษณ์ 10 ตัว แทนเลข 0–9 (สุ่มใหม่ทุกรอบ)</li>
              <li>แผ่นงาน {COLUMNS} คอลัมน์ × {ROWS} แถว ทำทีละคอลัมน์ คอลัมน์ละ {COLUMN_SEC} วินาที</li>
              <li>บวกค่าสะสมจากบนลงล่างในใจ หมดเวลาแล้วพิมพ์ผลรวมสะสมในช่องข้างสัญลักษณ์ตัวสุดท้ายที่บวกถึง</li>
              <li>{BLINK_SEC} วินาทีสุดท้ายกรอบจะกะพริบ หมดเวลามีเวลาพิมพ์อีก {GRACE_SEC} วินาที แล้วเลื่อนคอลัมน์เอง</li>
              <li>คะแนน = จำนวนสัญลักษณ์ที่บวกได้ในคอลัมน์ที่ตอบถูก · คอลัมน์ที่เว้นว่างนับเป็นผิด · เวลารวม {fmtClock(COLUMNS * COLUMN_SEC)}</li>
            </ul>
            <button onClick={start} className="mt-7 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
              เริ่ม
            </button>
          </div>
        )}

        {phase !== 'setup' && sheet && (
          <div className="space-y-4">
            <KeyStrip sheet={sheet} />
            {result && (
              <div className="rounded-2xl border border-border bg-bg-card p-5">
                <ResultHeader correct={result.correct} total={COLUMNS} title="ผล Symbol Addition" className="mb-4" />
                <div className="grid grid-cols-3 gap-3">
                  <Stat label="คะแนน (สัญลักษณ์)" value={String(result.score)} tone="text-accent" />
                  <Stat label="คอลัมน์ถูก" value={String(result.correct)} tone="text-correct" />
                  <Stat label="คอลัมน์ผิด/ว่าง" value={String(result.wrong)} tone="text-wrong" />
                </div>
                <button onClick={start} className="mt-4 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
                  ชุดใหม่
                </button>
              </div>
            )}
            <div className="grid grid-cols-5 gap-2 md:gap-3">
              {sheet.columns.map((values, c) => {
                const isActive = phase === 'run' && c === col;
                const res = result?.columns[c];
                return (
                  <div
                    key={c}
                    className={clsx(
                      'rounded-xl border-2 bg-bg-card p-1.5 md:p-2 transition-opacity',
                      isActive ? 'border-accent' : 'border-border',
                      isActive && blinking && 'animate-pulse',
                      phase === 'run' && c !== col && 'opacity-35',
                    )}
                  >
                    <div className="text-center font-mono text-[11px] text-text-dim mb-1">คอลัมน์ {c + 1}</div>
                    {values.map((v, r) => {
                      const isAnswerRow = res && res.row === r;
                      return (
                        <div key={r} className="flex items-center gap-1 md:gap-2 h-8">
                          <Glyph shape={sheet.key[v]!} size={20} className="text-text shrink-0" />
                          <input
                            inputMode="numeric"
                            value={typed[c]![r]!}
                            disabled={!isActive}
                            onChange={(e) => setCell(c, r, e.target.value)}
                            aria-label={`คอลัมน์ ${c + 1} แถว ${r + 1}`}
                            className={clsx(
                              'w-full min-w-0 px-1 py-0.5 rounded border font-mono text-xs tabular-nums bg-bg text-text',
                              isAnswerRow ? (res.ok ? 'border-correct bg-correct/15' : 'border-wrong bg-wrong/15') : 'border-border',
                            )}
                          />
                          {isAnswerRow && !res.ok && <span className="text-[10px] font-mono text-correct">{res.expected}</span>}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function KeyStrip({ sheet }: { sheet: Sheet }) {
  return (
    <div className="sticky top-0 z-10 rounded-xl border border-border bg-bg-card/95 backdrop-blur p-2 grid grid-cols-10 gap-1">
      {sheet.key.map((shape, d) => (
        <div key={d} className="flex flex-col items-center">
          <Glyph shape={shape} size={22} className="text-text" />
          <span className="font-mono text-sm text-accent font-semibold">{d}</span>
        </div>
      ))}
    </div>
  );
}

function Help({ onClose }: { onClose: () => void }) {
  return (
    <HelpModal
      title="วิธีทำ: Symbol Addition"
      onClose={onClose}
      steps={[
        <>ดูค่าของสัญลักษณ์จากแถบด้านบน (0–9)</>,
        <>บวกสะสมจากบนลงล่างในคอลัมน์ที่สว่างอยู่ในใจ ไม่ต้องพิมพ์ระหว่างทาง</>,
        <>เมื่อหมดเวลา ({COLUMN_SEC} วินาที) พิมพ์ผลรวมสะสมในช่องข้างสัญลักษณ์ตัวสุดท้ายที่บวกถึง มีเวลาเพิ่ม {GRACE_SEC} วินาที</>,
        <>ยิ่งบวกได้ลึก คะแนนยิ่งมาก แต่ถ้าผลรวมผิด คอลัมน์นั้นได้ 0</>,
      ]}
      note={<>เคล็ดลับ: จำค่าสัญลักษณ์ที่พบบ่อยให้ได้ก่อน แล้วบวกทีละตัวโดยไม่ย้อนดูแถบบ่อยเกินไป · รูปแบบสร้างเอง ไม่ใช่ข้อสอบทางการ</>}
    />
  );
}
