import { useMemo, useState } from 'react';
import { TestHeader } from '@/shared/layout';
import { randomSeed } from '@/shared/seed';
import { useTestScore } from '@/shared/progress';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { HelpButton, HelpModal, ScorePill } from '@/med1/ui';
import { PER_ROW, SCAN_SEC, ScanSheet, Strike, type ScanScore } from '@/med1/scan';
import { DEFAULT_TARGETS, SYMBOL_COUNT, generateSheet, randomTargets, symName, type FindSheet, type Sym } from './generate';
import { SymGlyph } from './SymGlyph';

export function Med1SymbolFindingTest({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('med1-symbol-finding');
  const [targets, setTargets] = useState<Sym[]>([...DEFAULT_TARGETS]);
  const [sheet, setSheet] = useState<FindSheet | null>(null);
  const [round, setRound] = useState(0);
  const [showHelp, setShowHelp] = useState(false);

  const start = () => {
    setSheet(generateSheet(randomSeed(), targets));
    setRound((r) => r + 1);
  };

  const onDone = (s: ScanScore) =>
    reportScore(s.correct, s.correct + s.wrong + s.missed, {
      round: { right: s.correct, wrong: s.wrong + s.missed, total: s.correct + s.wrong + s.missed, elapsedSec: SCAN_SEC, limitSec: SCAN_SEC, extra: { score: s.score, wrong: s.wrong, missed: s.missed } },
    });

  const cells = sheet?.cells;
  const renderCell = useMemo(
    () => (i: number, struck: boolean) => (
      <span className="relative inline-flex p-0.5">
        <SymGlyph s={cells![i]!} />
        {struck && <Strike />}
      </span>
    ),
    [cells],
  );

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && (
        <HelpModal
          title="วิธีทำ: Symbol Finding"
          onClose={() => setShowHelp(false)}
          steps={[
            <>สัญลักษณ์ 6 แบบ: สี่เหลี่ยม วงกลม สามเหลี่ยม แต่ละแบบมีทึบดำกับโปร่งขาว</>,
            <>แตะขีดทับเฉพาะเป้า 2 แบบที่กำหนด แตะซ้ำเพื่อยกเลิก ไล่จากซ้ายไปขวา บนลงล่าง</>,
            <>มีเวลา {SCAN_SEC / 60} นาที ทั้งแผ่น {SYMBOL_COUNT.toLocaleString()} ตัว ไม่ต้องทำให้หมด</>,
            <>คะแนน = ขีดถูก − ขีดผิด − เป้าที่ข้ามไป (นับถึงตัวสุดท้ายที่ขีด)</>,
          ]}
          note={<>เคล็ดลับ: ไล่ทีละแถวอย่างสม่ำเสมอ ข้ามเป้าเสียคะแนนเท่ากับขีดผิด</>}
        />
      )}
      <TestHeader
        title="Symbol Finding · หาสัญลักษณ์"
        onHome={onHome}
        right={
          <>
            <ScorePill score={score} onReset={resetScore} />
            <HelpButton onClick={() => setShowHelp(true)} />
          </>
        }
      />
      <main className="max-w-5xl mx-auto px-3 md:px-8 py-4 md:py-6 space-y-4">
        <div className="rounded-2xl border border-border bg-bg-card p-4 flex flex-wrap items-center gap-4">
          <span className="font-mono text-xs text-text-dim">เป้า:</span>
          {targets.map((t, k) => (
            <span key={k} className="inline-flex items-center gap-2 text-text">
              <SymGlyph s={t} size={30} />
              <span className="text-sm">{symName(t)}</span>
            </span>
          ))}
          {!sheet && (
            <button
              onClick={() => setTargets(randomTargets(makeRng(randomSeed())))}
              className="ml-auto px-3 py-1.5 rounded-lg border border-border font-mono text-xs text-text-dim hover:text-text"
            >
              สุ่มเป้า
            </button>
          )}
        </div>

        {!sheet ? (
          <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
            <h2 className="font-display text-2xl font-medium text-text">Symbol Finding</h2>
            <ul className="mt-4 space-y-2 text-sm text-text-dim leading-relaxed list-disc pl-5">
              <li>แผ่นเดียว {SYMBOL_COUNT.toLocaleString()} ตัว แถวละ {PER_ROW} ตัว เลื่อนลงไปได้ เวลา {SCAN_SEC / 60} นาที</li>
              <li>แตะขีดทับเป้าทั้ง 2 แบบ แตะซ้ำเพื่อยกเลิก (สุ่มเป้าได้ก่อนเริ่มเท่านั้น)</li>
              <li>คะแนน = ถูก − ผิด − พลาด (ไม่ต่ำกว่า 0)</li>
            </ul>
            <button onClick={start} className="mt-7 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
              เริ่ม
            </button>
          </div>
        ) : (
          <ScanSheet
            key={round}
            isTarget={sheet.isTarget}
            renderCell={renderCell}
            cellLabel={(i) => symName(sheet.cells[i]!)}
            onDone={onDone}
            onNew={() => setSheet(null)}
          />
        )}
      </main>
    </div>
  );
}
