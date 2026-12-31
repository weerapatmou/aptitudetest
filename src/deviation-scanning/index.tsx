import { useState } from 'react';
import { TestHeader } from '@/shared/layout';
import { randomSeed } from '@/shared/seed';
import { useTestScore } from '@/shared/progress';
import { McqSheet, SheetIntro, type McqItem, type McqResult } from '@/shared/mcq/McqSheet';
import { HelpButton, HelpModal, ScorePill } from '@/med1/ui';
import { LINE_LENGTH, OPTIONS, QUESTION_COUNT, generateSheet, type DevItem } from './generate';

function toMcq(items: DevItem[]): McqItem[] {
  return items.map((it, i) => ({
    key: String(i),
    correct: it.correct,
    options: [...OPTIONS],
    body: (
      // Left vs right on one line; stacks only when the card is too narrow.
      <div className="@container">
        <div className="flex flex-col gap-y-1 font-mono text-[min(15px,4.6cqi)] text-text leading-relaxed whitespace-pre @[460px]:flex-row @[460px]:items-center @[460px]:gap-x-[1.1em] @[460px]:text-[min(17px,2.4cqi)]">
          <span>{it.a}</span>
          <span aria-hidden="true" className="hidden @[460px]:block self-stretch w-px bg-border" />
          <span>{it.b}</span>
        </div>
      </div>
    ),
  }));
}

export function DeviationScanningTest({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('deviation-scanning');
  const [items, setItems] = useState<McqItem[] | null>(null);
  const [round, setRound] = useState(0);
  const [showHelp, setShowHelp] = useState(false);

  const start = () => {
    setItems(toMcq(generateSheet(randomSeed())));
    setRound((r) => r + 1);
  };

  const onSubmit = (r: McqResult) =>
    reportScore(r.right, r.total, {
      round: { right: r.right, wrong: r.wrong, blank: r.blank, total: r.total, elapsedSec: r.elapsedSec, k: 5, extra: { score: r.score } },
    });

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && (
        <HelpModal
          title="วิธีทำ: Deviation Scanning"
          onClose={() => setShowHelp(false)}
          steps={[
            <>เทียบชุดซ้ายกับชุดขวาทีละตำแหน่ง</>,
            <>นับตำแหน่งที่อักขระต่างกัน (ความยาวเท่ากันเสมอ ไม่มีตัวหายหรือเกิน)</>,
            <>ตอบ 0, 1, 2, 3 หรือ 4+ ถ้าต่างกัน 4 จุดขึ้นไป</>,
          ]}
          note={<>เคล็ดลับ: กวาดทีละกลุ่ม 4–5 ตัว ระวังตัวที่หน้าตาคล้ายกัน เช่น l 1 | หรือ O 0 · โจทย์สุ่มใหม่ทุกครั้ง</>}
        />
      )}
      <TestHeader
        title="Deviation Scanning · นับจุดต่าง"
        onHome={onHome}
        right={
          <>
            <ScorePill score={score} onReset={resetScore} />
            <HelpButton onClick={() => setShowHelp(true)} />
          </>
        }
      />
      <main className="max-w-4xl mx-auto px-3 md:px-8 py-4 md:py-8">
        {!items ? (
          <SheetIntro
            title="Deviation Scanning"
            onStart={start}
            lines={[
              `${QUESTION_COUNT} ข้อ แต่ละข้อมีสตริงสุ่ม 2 บรรทัด ยาว ${LINE_LENGTH} ตัว (ตัวพิมพ์ใหญ่ เล็ก ตัวเลข สัญลักษณ์)`,
              'นับจำนวนตำแหน่งที่ต่างกัน แล้วตอบ 0 / 1 / 2 / 3 / 4+',
              'เวลานับขึ้น ส่งได้ทุกเมื่อ · ถูก +1 ผิด −2 เว้น 0 (คะแนนไม่ต่ำกว่า 0)',
            ]}
          />
        ) : (
          <McqSheet key={round} items={items} onSubmit={onSubmit} onNew={start} columns={5} />
        )}
      </main>
    </div>
  );
}
