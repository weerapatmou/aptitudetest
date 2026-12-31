import { useState } from 'react';
import { TestHeader } from '@/shared/layout';
import { randomSeed } from '@/shared/seed';
import { useTestScore } from '@/shared/progress';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { McqSheet, SheetIntro, type McqItem, type McqResult } from '@/shared/mcq/McqSheet';
import { ChipRow, HelpButton, HelpModal, ScorePill } from '@/med1/ui';
import { CubeDrawing } from '@/pro1-box-folding/render/CubeDrawing';
import { NetDrawing } from '@/pro1-box-folding/render/NetDrawing';
import { FoldReplay } from '@/pro1-box-folding/render/FoldReplay';
import { foldToCube } from '@/pro1-box-folding/generate/net';
import type { BoxItem } from '@/pro1-box-folding/types';
import {
  ITEM_COUNT,
  LEVEL_HINT,
  LEVEL_IDS,
  LEVEL_LABEL,
  answerNetPose,
  faultText,
  generateSession,
  type Level,
  type NetItem,
} from './generate';

const LEVEL_OPTIONS = LEVEL_IDS.map((value) => ({ value, label: LEVEL_LABEL[value] }));
const LETTERS = 'abcd';

/** The fold replay of the Box Folding module wants a BoxItem: the answer net, posed as in the drawing. */
function replayItem(item: NetItem): BoxItem {
  const layout = item.options[item.correctIndex]!.layout;
  return {
    id: item.id,
    level: item.level,
    layout,
    cube: foldToCube(layout),
    options: [
      { view: item.view, pose: answerNetPose(item), mirrored: false, fault: null, decider: { faces: [], edge: null }, viewEdge: null },
    ],
    correctIndex: 0,
  };
}

function Review({ item }: { item: NetItem }) {
  const [show3d, setShow3d] = useState(false);
  return (
    <div className="rounded-xl border border-border bg-bg/40 p-3 text-sm">
      <ul className="space-y-1">
        {item.options.map((o, i) => (
          <li key={i}>
            <b className={i === item.correctIndex ? 'text-correct' : 'text-wrong'}>{LETTERS[i]})</b>{' '}
            <span className="text-text-dim">{faultText(o.fault)}</span>
          </li>
        ))}
      </ul>
      {show3d ? (
        <div className="mt-3 max-w-sm">
          <FoldReplay item={replayItem(item)} autoPlay />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShow3d(true)}
          className="mt-3 rounded-lg border border-border px-3 py-1.5 text-xs text-text-dim hover:bg-bg-card-hover hover:text-text"
        >
          ดูแบบ 3 มิติ: พับรูปคลี่ที่ถูกเป็นลูกบาศก์
        </button>
      )}
    </div>
  );
}

function toMcq(items: NetItem[]): McqItem[] {
  return items.map((it, i) => ({
    key: it.id || String(i),
    correct: it.correctIndex,
    options: it.options.map(() => ''),
    art: it.options.map((o, oi) => (
      <NetDrawing key={oi} layout={o.layout} className="w-full max-h-40" title={`รูปคลี่ ${LETTERS[oi]}`} />
    )),
    body: (
      <div className="flex flex-col items-center gap-2">
        <CubeDrawing view={it.view} className="w-40 md:w-48" title="ลูกบาศก์" />
        <p className="text-xs text-text-dim">เลือกรูปคลี่ที่พับแล้วได้ลูกบาศก์นี้ (ดูทิศของลายด้วย)</p>
      </div>
    ),
    review: <Review item={it} />,
  }));
}

export function FoldingBoxNetTest({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('folding-box-net');
  const [level, setLevel] = useLocalStorage<Level>('foldingBoxNet:level', 'normal');
  const [items, setItems] = useState<McqItem[] | null>(null);
  const [round, setRound] = useState(0);
  const [showHelp, setShowHelp] = useState(false);

  const start = () => {
    setItems(toMcq(generateSession(level, randomSeed())));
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
        level,
        extra: { score: r.score },
      },
    });

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && <Help onClose={() => setShowHelp(false)} />}
      <TestHeader
        title="Folding Box · กล่องไปหารูปคลี่"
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
            title="Folding Box"
            onStart={start}
            lines={[
              `${ITEM_COUNT} ข้อ แต่ละข้อมีลูกบาศก์ที่เห็น 3 หน้า (บน หน้า ขวา) แต่ละหน้ามีลาย`,
              'เลือกรูปคลี่ 1 ใน 4 ที่พับแล้วได้ลูกบาศก์นี้ ลายต้องอยู่ถูกหน้าและหันถูกทิศ',
              'เวลานับขึ้น ส่งได้ทุกเมื่อ · ถูก +1 ผิด −2 เว้น 0 (คะแนนไม่ต่ำกว่า 0)',
              'หลังส่ง ดูเหตุผลของแต่ละตัวเลือก และกดดูรูปคลี่ที่ถูกพับเป็นลูกบาศก์แบบ 3 มิติได้',
            ]}
          >
            <ChipRow label="ระดับ" value={level} options={LEVEL_OPTIONS} onChange={setLevel} hint={LEVEL_HINT[level]} />
          </SheetIntro>
        ) : (
          <McqSheet key={round} items={items} onSubmit={onSubmit} onNew={start} columns={2} />
        )}
      </main>
    </div>
  );
}

function Help({ onClose }: { onClose: () => void }) {
  return (
    <HelpModal
      title="วิธีทำ: Folding Box"
      onClose={onClose}
      steps={[
        <>ดูสามหน้าที่เห็นบนลูกบาศก์ จำว่าหน้าไหนติดกับหน้าไหน และลายแต่ละหน้าชี้ไปทางขอบไหน</>,
        <>ตัดตัวเลือกที่สองหน้าในภาพไปอยู่ตรงข้ามกันก่อน (ในรูปคลี่ หน้าตรงข้ามคือช่องที่ห่างกันหนึ่งช่องในแนวเดียวกัน)</>,
        <>ที่เหลือ พับในใจทีละขอบ: เลือกหน้าหนึ่งเป็นฐาน แล้วดูว่าขอบที่ลายชี้ไปไปชนกับหน้าไหน</>,
        <>ระวังภาพสะท้อนกระจก: ลำดับหน้ารอบมุมเดียวกันต้องวนทางเดียวกับในภาพ</>,
      ]}
      note={<>ระดับ Easy ใช้รูปคลี่แบบเดียวกันทุกตัวเลือก · Hard ใช้รูปคลี่ต่างแบบกันและต่างกันแค่ลายหมุน 90° · โจทย์สร้างใหม่ทุกครั้ง</>}
    />
  );
}
