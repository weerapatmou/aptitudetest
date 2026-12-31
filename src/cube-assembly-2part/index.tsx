import { useState } from 'react';
import { TestHeader } from '@/shared/layout';
import { randomSeed } from '@/shared/seed';
import { useTestScore } from '@/shared/progress';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { McqSheet, SheetIntro, type McqItem, type McqResult } from '@/shared/mcq/McqSheet';
import { ChipRow, HelpButton, HelpModal, ScorePill } from '@/med1/ui';
import { PieceSvg } from '@/mock-cube-assembly/PieceSvg';
import { ITEM_COUNT, OPTION_COUNT, generateSheet, type AsmItem, type AsmLevel, type AsmMode } from './generate';

type Settings = { mode: AsmMode; level: AsmLevel };
const DEFAULTS: Settings = { mode: '2part', level: 'medium' };

const MODE_OPTIONS: { value: AsmMode; label: string }[] = [
  { value: '2part', label: '2 ชิ้น · หาชิ้นที่หายไป' },
  { value: '3part', label: '3 ชิ้น · หาชิ้นที่สาม' },
];
const LEVEL_OPTIONS: { value: AsmLevel; label: string }[] = [
  { value: 'easy', label: 'ง่าย' },
  { value: 'medium', label: 'กลาง' },
  { value: 'hard', label: 'ยาก' },
];

function toMcq(items: AsmItem[]): McqItem[] {
  return items.map((it, i) => ({
    key: String(i),
    correct: it.correct,
    options: Array.from({ length: OPTION_COUNT }, () => ''),
    art: it.options.map((o, oi) => (
      <PieceSvg key={oi} piece={o.piece} rot={o.pose.rot} view={o.pose.view} className="w-full max-w-[150px] aspect-square" label={`ตัวเลือก ${oi + 1}`} />
    )),
    body: (
      <div>
        <div className={it.given.length === 1 ? 'grid grid-cols-1 max-w-xs mx-auto' : 'grid grid-cols-2 gap-3 max-w-lg mx-auto'}>
          {it.given.map((g, gi) => (
            <div key={gi} className="rounded-xl border border-border bg-bg p-2">
              <PieceSvg piece={g.piece} rot={g.pose.rot} view={g.pose.view} className="w-full aspect-square" label={it.mode === '2part' ? 'ลูกบาศก์ที่ยังไม่ครบ' : `ชิ้นที่ ${gi + 1}`} />
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-text-dim">{it.mode === '2part' ? 'เลือกชิ้นที่หายไป:' : 'เลือกชิ้นที่สาม:'}</p>
      </div>
    ),
  }));
}

export function CubeAssembly2PartTest({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('cube-assembly-2part');
  const [settings, setSettings] = useLocalStorage<Settings>('cubeAssembly2Part:settings', DEFAULTS);
  const [items, setItems] = useState<McqItem[] | null>(null);
  const [round, setRound] = useState(0);
  const [showHelp, setShowHelp] = useState(false);

  const start = () => {
    setItems(toMcq(generateSheet(randomSeed(), settings.mode, settings.level)));
    setRound((r) => r + 1);
  };

  const onSubmit = (r: McqResult) =>
    reportScore(r.right, r.total, {
      round: {
        right: r.right,
        wrong: r.wrong,
        blank: r.blank,
        total: r.total,
        elapsedSec: r.elapsedSec,
        k: 4,
        level: settings.level,
        extra: { score: r.score, mode: settings.mode },
      },
    });

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && <Help onClose={() => setShowHelp(false)} />}
      <TestHeader
        title="Cube Assembly · ประกอบลูกบาศก์"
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
            title="Cube Assembly"
            onStart={start}
            lines={[
              `${ITEM_COUNT} ข้อ ลูกบาศก์ 3×3×3 สีเดียวทั้งลูก ดูจากรูปทรงอย่างเดียว`,
              '2 ชิ้น: เห็นลูกบาศก์ที่แหว่งไป หาชิ้นที่เติมแล้วเต็มลูก · 3 ชิ้น: เห็น 2 ชิ้น หาชิ้นที่สาม',
              `ตัวเลือก ${OPTION_COUNT} ตัว ถูกหนึ่งตัวเท่านั้น ตัวเลือกผิดมีจำนวนลูกเต๋าเท่าคำตอบ ชิ้นอาจถูกหมุนมา`,
              'เวลานับขึ้น ส่งได้ทุกเมื่อ · ถูก +1 ผิด −2 เว้น 0 (คะแนนไม่ต่ำกว่า 0)',
            ]}
          >
            <div className="mt-5 space-y-3">
              <ChipRow label="แบบ" value={settings.mode} options={MODE_OPTIONS} onChange={(mode) => setSettings({ ...settings, mode })} />
              <ChipRow label="ระดับ" value={settings.level} options={LEVEL_OPTIONS} onChange={(level) => setSettings({ ...settings, level })} />
            </div>
          </SheetIntro>
        ) : (
          <McqSheet key={round} items={items} onSubmit={onSubmit} onNew={start} columns={4} />
        )}
      </main>
    </div>
  );
}

function Help({ onClose }: { onClose: () => void }) {
  return (
    <HelpModal
      title="วิธีทำ: Cube Assembly"
      onClose={onClose}
      steps={[
        <>นับก่อนว่าขาดกี่ลูก: ลูกบาศก์เต็มมี 27 ลูก</>,
        <>ดูรูปร่างของช่องที่แหว่ง (หรือช่องที่ 2 ชิ้นเหลือไว้) แล้วหมุนตัวเลือกในใจให้ลงพอดี</>,
        <>ตัวเลือกผิดมักต่างแค่ลูกเดียว หรือเป็นภาพกระจกของคำตอบ ดูทิศของส่วนที่ยื่นออกไปให้ดี</>,
      ]}
      note={<>ทุกชิ้นสีเดียวกัน ใช้รูปทรงอย่างเดียว · โจทย์สร้างใหม่ทุกครั้ง</>}
    />
  );
}
