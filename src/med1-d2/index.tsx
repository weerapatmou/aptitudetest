import { useMemo, useState, type ReactNode } from 'react';
import { TestHeader } from '@/shared/layout';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { randomSeed } from '@/shared/seed';
import { useTestScore } from '@/shared/progress';
import { ChipRow, HelpButton, HelpModal, ScorePill } from '@/med1/ui';
import { PER_ROW, SCAN_SEC, ScanSheet, Strike, type ScanScore } from '@/med1/scan';
import { D2ClassicTest } from './classic';
import { REF_COUNT, REF_TARGETS, generateRefSheet, isRefTarget, type RefCell } from './ref';

type Variant = 'sheet' | 'classic';

/** A letter d with small "i"-shaped marks above and below (0–2 each). */
export function DMarks({ c, size = 1 }: { c: RefCell; size?: number }) {
  const xs = (n: number) => (n === 1 ? [13] : n === 2 ? [9.5, 16.5] : []);
  return (
    <svg width={26 * size} height={46 * size} viewBox="0 0 26 46" aria-hidden>
      {xs(c.top).map((x) => (
        <g key={`t${x}`} fill="currentColor" stroke="currentColor">
          <circle cx={x} cy={3.2} r={1} stroke="none" />
          <line x1={x} y1={6} x2={x} y2={11} strokeWidth={1.6} strokeLinecap="round" />
        </g>
      ))}
      <text x={13} y={29} textAnchor="middle" fontSize={20} fontFamily="ui-sans-serif, system-ui, sans-serif" fill="currentColor">
        d
      </text>
      {xs(c.bottom).map((x) => (
        <g key={`b${x}`} fill="currentColor" stroke="currentColor">
          <circle cx={x} cy={35.2} r={1} stroke="none" />
          <line x1={x} y1={38} x2={x} y2={43} strokeWidth={1.6} strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

const label = (c: RefCell) => `d บน ${c.top} ล่าง ${c.bottom}`;

export function Med1D2Test({ onHome }: { onHome?: () => void }) {
  const [variant, setVariant] = useLocalStorage<Variant>('med1D2:variant', 'sheet');
  if (variant === 'classic')
    return (
      <div className="min-h-full">
        <VariantBar value={variant} onChange={setVariant} />
        <D2ClassicTest onHome={onHome} />
      </div>
    );
  return <D2SheetTest onHome={onHome} variantBar={<VariantBar value={variant} onChange={setVariant} />} />;
}

function VariantBar({ value, onChange }: { value: Variant; onChange: (v: Variant) => void }) {
  return (
    <div className="max-w-5xl mx-auto px-3 md:px-8 pt-3">
      <ChipRow
        label="รูปแบบ"
        value={value}
        options={[
          { value: 'sheet', label: `แผ่นเดียว ${REF_COUNT} ตัว · ${SCAN_SEC / 60} นาที` },
          { value: 'classic', label: 'แบบคลาสสิก d/p ทีละแถว' },
        ]}
        onChange={onChange}
      />
    </div>
  );
}

function D2SheetTest({ onHome, variantBar }: { onHome?: () => void; variantBar: ReactNode }) {
  const [score, reportScore, resetScore] = useTestScore('med1-d2');
  const [cells, setCells] = useState<RefCell[] | null>(null);
  const [round, setRound] = useState(0);
  const [showHelp, setShowHelp] = useState(false);

  const start = () => {
    setCells(generateRefSheet(randomSeed()));
    setRound((r) => r + 1);
  };
  const isTarget = useMemo(() => (cells ? cells.map(isRefTarget) : []), [cells]);
  const renderCell = useMemo(
    () => (i: number, struck: boolean) => (
      <span className="relative inline-flex">
        <DMarks c={cells![i]!} size={0.8} />
        {struck && <Strike />}
      </span>
    ),
    [cells],
  );

  const onDone = (s: ScanScore) =>
    reportScore(s.correct, s.correct + s.wrong + s.missed, {
      round: { right: s.correct, wrong: s.wrong + s.missed, total: s.correct + s.wrong + s.missed, elapsedSec: SCAN_SEC, limitSec: SCAN_SEC, level: 'sheet', extra: { score: s.score, wrong: s.wrong, missed: s.missed } },
    });

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && (
        <HelpModal
          title="วิธีทำ: D2"
          onClose={() => setShowHelp(false)}
          steps={[
            <>ทุกตัวเป็น d มีขีดเล็กด้านบน 0–2 ขีด และด้านล่าง 0–2 ขีด</>,
            <>ขีดทับเฉพาะ d ที่มีขีดรวม 2 ขีด: บน 2 / บน 1 ล่าง 1 / ล่าง 2</>,
            <>เวลา {SCAN_SEC / 60} นาที ทั้งแผ่น {REF_COUNT} ตัว แตะซ้ำเพื่อยกเลิก</>,
            <>คะแนน = ขีดถูก − ขีดผิด − เป้าที่ข้ามไป</>,
          ]}
          note={<>ไม่ต้องรีบจนข้าม: เป้าที่ข้ามหักเท่ากับขีดผิด · เป้าประมาณ 1 ใน 3 ของแผ่น</>}
        />
      )}
      <TestHeader
        title="D2 · ขีด d สองขีด"
        onHome={onHome}
        right={
          <>
            <ScorePill score={score} onReset={resetScore} />
            <HelpButton onClick={() => setShowHelp(true)} />
          </>
        }
      />
      {!cells && variantBar}
      <main className="max-w-5xl mx-auto px-3 md:px-8 py-4 md:py-6 space-y-4">
        <div className="rounded-2xl border border-border bg-bg-card p-4 flex flex-wrap items-center gap-4 text-text">
          <span className="font-mono text-xs text-text-dim">เป้า:</span>
          {REF_TARGETS.map((c, k) => (
            <DMarks key={k} c={c} />
          ))}
        </div>
        {!cells ? (
          <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
            <h2 className="font-display text-2xl font-medium text-text">D2</h2>
            <ul className="mt-4 space-y-2 text-sm text-text-dim leading-relaxed list-disc pl-5">
              <li>แผ่นเดียว {REF_COUNT} ตัว แถวละ {PER_ROW} ตัว เวลา {SCAN_SEC / 60} นาที</li>
              <li>ขีดทับ d ที่มีขีดรวม 2 ขีดเท่านั้น</li>
              <li>คะแนน = ถูก − ผิด − พลาด (ไม่ต่ำกว่า 0)</li>
            </ul>
            <button onClick={start} className="mt-7 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
              เริ่ม
            </button>
          </div>
        ) : (
          <ScanSheet key={round} isTarget={isTarget} renderCell={renderCell} cellLabel={(i) => label(cells[i]!)} onDone={onDone} onNew={() => setCells(null)} />
        )}
      </main>
    </div>
  );
}
