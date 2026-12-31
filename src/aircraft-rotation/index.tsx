import { useState } from 'react';
import { TestHeader } from '@/shared/layout';
import { randomSeed } from '@/shared/seed';
import { useTestScore } from '@/shared/progress';
import { McqSheet, SheetIntro, type McqItem, type McqResult } from '@/shared/mcq/McqSheet';
import { HelpButton, HelpModal, ScorePill } from '@/med1/ui';
import { BADGE_COUNT, QUESTION_COUNT, generateSheet, turnLabel, type ArItem } from './generate';

/** Our own top-view aircraft, nose up at 0°, turned clockwise by `heading`. */
export function Plane({ heading, size = 44 }: { heading: number; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-20 -20 40 40" aria-label={`หัวเครื่อง ${heading}°`} role="img">
      <g transform={`rotate(${heading})`} fill="currentColor">
        <path d="M 0 -17 C 2 -17 2.6 -14 2.6 -11 L 2.6 -3 L 17 4 L 17 7.5 L 2.6 4.5 L 2.2 12 L 7 15.5 L 7 18 L 0 16.5 L -7 18 L -7 15.5 L -2.2 12 L -2.6 4.5 L -17 7.5 L -17 4 L -2.6 -3 L -2.6 -11 C -2.6 -14 -2 -17 0 -17 Z" />
      </g>
    </svg>
  );
}

function toMcq(items: ArItem[]): McqItem[] {
  return items.map((it, i) => ({
    key: String(i),
    correct: it.correct,
    options: [...it.options, 'None'],
    actual: it.correct === 4 ? it.answer : undefined,
    body: (
      <div className="flex flex-wrap items-center justify-around gap-2 text-text">
        <Plane heading={it.start} />
        {it.turns.map((t, k) => (
          <span key={k} className="px-2 py-0.5 rounded-md border border-accent text-accent font-mono text-sm">
            {turnLabel(t)}
          </span>
        ))}
        <Plane heading={it.target} />
      </div>
    ),
  }));
}

export function AircraftRotationTest({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('aircraft-rotation');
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
      {showHelp && <Help onClose={() => setShowHelp(false)} />}
      <TestHeader
        title="Aircraft Rotation · หมุนเครื่องบิน"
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
            title="Aircraft Rotation"
            onStart={start}
            lines={[
              `${QUESTION_COUNT} ข้อ แต่ละข้อมีเครื่องบินทางซ้าย (ทิศเริ่ม) ป้ายหมุน ${BADGE_COUNT} ป้าย และเครื่องบินทางขวา (ทิศเป้า)`,
              'หมุนเครื่องซ้ายตามป้ายทั้งหมดในใจ: R = ตามเข็ม, L = ทวนเข็ม มุมทีละ 45° สูงสุด 720°',
              'แล้วเลือกมุมเลี้ยวที่สั้นที่สุด (0–180°) ที่ทำให้ตรงกับเครื่องขวา ตอบ 0 ถ้าตรงอยู่แล้ว ต่าง 180° เขียนเป็น 180R',
              'ถ้าคำตอบไม่อยู่ใน 4 ตัวเลือก ให้ตอบ None',
              'เวลานับขึ้น ส่งได้ทุกเมื่อ · ถูก +1 ผิด −2 เว้น 0 (คะแนนไม่ต่ำกว่า 0)',
            ]}
          />
        ) : (
          <McqSheet key={round} items={items} onSubmit={onSubmit} onNew={start} />
        )}
      </main>
    </div>
  );
}

function Help({ onClose }: { onClose: () => void }) {
  return (
    <HelpModal
      title="วิธีทำ: Aircraft Rotation"
      onClose={onClose}
      steps={[
        <>รวมป้ายหมุนทั้ง 5 เป็นมุมเดียว: R บวก L ลบ แล้วตัดทีละ 360° ทิ้ง</>,
        <>หมุนเครื่องซ้ายตามมุมที่ได้ เทียบกับเครื่องขวา</>,
        <>ตอบมุมที่สั้นที่สุด เช่น หมุนขวา 270° เท่ากับหมุนซ้าย 90° ให้ตอบ 90L</>,
        <>ไม่มีคำตอบใน 4 ตัวเลือก ให้เลือก None</>,
      ]}
      note={<>เคล็ดลับ: คิดเป็น "จำนวนช่อง 45°" จะเร็วกว่า เช่น 495R = 11 ช่องขวา = 3 ช่องขวา (135R) · โจทย์สร้างใหม่ทุกครั้ง</>}
    />
  );
}
