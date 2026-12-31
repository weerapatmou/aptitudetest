import { useState } from 'react';
import { TestHeader } from '@/shared/layout';
import { randomSeed } from '@/shared/seed';
import { useTestScore } from '@/shared/progress';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { McqSheet, SheetIntro, type McqItem, type McqResult } from '@/shared/mcq/McqSheet';
import { ChipRow, HelpButton, HelpModal, ScorePill } from '@/med1/ui';
import { FRAMES, QUESTION_COUNT, generateSheet, type Level, type Pic, type SeriesItem, type Shape } from './generate';

const LEVEL_OPTIONS: { value: Level; label: string }[] = [
  { value: 'easy', label: 'ง่าย · กฎเดียว' },
  { value: 'medium', label: 'กลาง · 2 ชั้น + Latin' },
  { value: 'hard', label: 'ยาก · หลายกฎ + XOR' },
];

// ---------- drawing (our own glyphs) ----------

function Glyph({ shape, fill, rot, x, y, s }: { shape: Shape; fill: Pic['fill']; rot: number; x: number; y: number; s: number }) {
  const paint = fill === 'solid' ? { fill: 'currentColor' } : { fill: 'none' };
  const k = s / 10;
  let el;
  if (shape === 'circle') el = <circle r={8.5} />;
  else if (shape === 'square') el = <rect x={-7.5} y={-7.5} width={15} height={15} />;
  else if (shape === 'diamond') el = <polygon points="0,-10 9,0 0,10 -9,0" />;
  else if (shape === 'triangle') el = <polygon points="0,-9.5 8.5,7 -8.5,7" />;
  else if (shape === 'crescent') el = <path d="M 1 -9 A 9 9 0 1 0 1 9 A 6 7.5 0 1 1 1 -9 Z" />;
  else el = <polygon points="0,-10 8,-1 3,-1 3,9.5 -3,9.5 -3,-1 -8,-1" />;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`} stroke="currentColor" strokeWidth={1.6 / k} strokeLinejoin="round" {...paint}>
      {el}
    </g>
  );
}

/** Pips in a die pattern around (cx, cy). */
function Pips({ n, cx, cy, gap }: { n: number; cx: number; cy: number; gap: number }) {
  const at: Record<number, [number, number][]> = {
    0: [],
    1: [[0, 0]],
    2: [[-1, -1], [1, 1]],
    3: [[-1, -1], [0, 0], [1, 1]],
    4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
    6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
  };
  return (
    <g fill="currentColor">
      {(at[n] ?? []).map(([dx, dy], i) => (
        <circle key={i} cx={cx + dx * gap} cy={cy + dy * gap} r={gap * 0.42} />
      ))}
    </g>
  );
}

function Edges({ edges, size }: { edges: number; size: number }) {
  const s = size - 2;
  const lines: [number, number, number, number][] = [
    [2, 2, s, 2],
    [s, 2, s, s],
    [s, s, 2, s],
    [2, s, 2, 2],
  ];
  return (
    <g stroke="var(--color-accent, currentColor)" strokeWidth={4} strokeLinecap="round">
      {lines.map((l, i) => (edges & (1 << i) ? <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} /> : null))}
    </g>
  );
}

const OUTER: [number, number][] = [
  [0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1],
];

/** One picture: a 3×3 grid (sequence) or a plain tile (matrix). */
export function PicSvg({ pic, kind, size = 72 }: { pic: Pic; kind: SeriesItem['kind']; size?: number }) {
  const V = 90;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${V} ${V}`} className="text-text" role="img" aria-label="ภาพ">
      <rect x={2} y={2} width={V - 4} height={V - 4} rx={4} fill="none" stroke="currentColor" strokeOpacity={0.35} />
      {kind === 'sequence' ? (
        <>
          <path d="M 30 2 V 88 M 60 2 V 88 M 2 30 H 88 M 2 60 H 88" stroke="currentColor" strokeOpacity={0.2} />
          <Glyph shape={pic.shape} fill={pic.fill} rot={pic.rot} x={OUTER[pic.cell]![0] * 30 + 15} y={OUTER[pic.cell]![1] * 30 + 15} s={10} />
          <Pips n={pic.count} cx={45} cy={45} gap={7} />
        </>
      ) : (
        <>
          <Glyph shape={pic.shape} fill={pic.fill} rot={pic.rot} x={45} y={pic.count ? 36 : 45} s={pic.count ? 17 : 20} />
          {pic.count > 0 && (
            <g fill="currentColor">
              {Array.from({ length: pic.count }, (_, i) => (
                <circle key={i} cx={45 + (i - (pic.count - 1) / 2) * 11} cy={72} r={3.6} />
              ))}
            </g>
          )}
        </>
      )}
      <Edges edges={pic.edges} size={V} />
    </svg>
  );
}

function Missing({ size, label }: { size: number; label?: string }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative rounded-md border-2 border-dashed border-accent bg-accent/10 flex items-center justify-center font-display text-2xl text-accent"
    >
      ?{label && <span className="absolute top-0.5 left-1 text-[10px] font-mono text-text-dim">{label}</span>}
    </div>
  );
}

function ItemBody({ it }: { it: SeriesItem }) {
  if (it.kind === 'sequence') {
    return (
      <div>
        <p className="text-[11px] font-mono text-text-dim mb-2">อนุกรม {FRAMES} ภาพ</p>
        <div className="flex flex-wrap gap-2">
          {it.pics.map((p, i) =>
            i === it.missing ? (
              <Missing key={i} size={72} label={String(i + 1)} />
            ) : (
              <div key={i} className="relative">
                <span className="absolute top-0.5 left-1 text-[10px] font-mono text-text-dim">{i + 1}</span>
                <PicSvg pic={p} kind="sequence" />
              </div>
            ),
          )}
        </div>
      </div>
    );
  }
  return (
    <div>
      <p className="text-[11px] font-mono text-text-dim mb-2">เมทริกซ์ 3×3</p>
      <div className="inline-grid grid-cols-3 gap-1.5">
        {it.pics.map((p, i) => (i === it.missing ? <Missing key={i} size={64} /> : <PicSvg key={i} pic={p} kind="matrix" size={64} />))}
      </div>
    </div>
  );
}

function toMcq(items: SeriesItem[]): McqItem[] {
  return items.map((it, i) => ({
    key: String(i),
    correct: it.correct,
    options: it.options.map(() => ''),
    art: it.options.map((p, k) => <PicSvg key={k} pic={p} kind={it.kind} size={68} />),
    body: <ItemBody it={it} />,
    review: (
      <ul className="text-xs text-text-dim leading-relaxed list-disc pl-5">
        {it.explain.map((e, k) => (
          <li key={k}>{e}</li>
        ))}
      </ul>
    ),
  }));
}

export function SeriesPictureMixTest({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('series-picture-mix');
  const [level, setLevel] = useLocalStorage<Level>('seriesPictureMix:level', 'medium');
  const [items, setItems] = useState<McqItem[] | null>(null);
  const [round, setRound] = useState(0);
  const [showHelp, setShowHelp] = useState(false);

  const start = () => {
    setItems(toMcq(generateSheet(randomSeed(), level)));
    setRound((r) => r + 1);
  };

  const onSubmit = (r: McqResult) =>
    reportScore(r.right, r.total, {
      round: { right: r.right, wrong: r.wrong, blank: r.blank, total: r.total, elapsedSec: r.elapsedSec, k: 4, level, extra: { score: r.score } },
    });

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && <Help onClose={() => setShowHelp(false)} />}
      <TestHeader
        title="Series Picture · อนุกรมภาพ (แบบผสม)"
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
            title="Series Picture แบบผสม"
            onStart={start}
            lines={[
              `${QUESTION_COUNT} ข้อ ผสมอนุกรม ${FRAMES} ภาพ (ช่อง ? อยู่ตำแหน่งไหนก็ได้) กับเมทริกซ์ 3×3`,
              'ดูกฎ: ตำแหน่ง การหมุน ลำดับรูปทรง การเติมสี จำนวนจุด และเส้นขอบหนาที่ซ้อนอยู่',
              'เลือกภาพที่หายไปจาก 4 ตัวเลือก A–D',
              'เวลานับขึ้น ส่งได้ทุกเมื่อ · ถูก +1 ผิด −2 เว้น 0 (คะแนนไม่ต่ำกว่า 0) · ส่งแล้วมีคำอธิบายกฎทุกข้อ',
            ]}
          >
            <ChipRow label="ระดับ" value={level} options={LEVEL_OPTIONS} onChange={setLevel} />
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
      title="วิธีทำ: Series Picture แบบผสม"
      onClose={onClose}
      steps={[
        <>อนุกรม: ไล่ดูทีละชั้น รูปอยู่ช่องไหน หันทางไหน เป็นรูปอะไร ทึบหรือโปร่ง มีจุดกี่จุด เส้นขอบหนาอยู่ด้านไหน</>,
        <>ชั้นที่ไม่เปลี่ยนเลยต้องเหมือนเดิมในคำตอบด้วย</>,
        <>เมทริกซ์: ดูแถวและคอลัมน์ ระดับกลางใช้ Latin (แต่ละแถว/คอลัมน์มีครบ 3 แบบ) ระดับยากมี XOR ของเส้นขอบ</>,
        <>ตัวเลือกผิดมักต่างจากคำตอบแค่ชั้นเดียว เช็กให้ครบทุกชั้นก่อนตอบ</>,
      ]}
      note={<>ระดับยากมีตำแหน่งแบบเร่ง: เลื่อน 1, 2, 3, 4 ช่อง · โจทย์และภาพสร้างใหม่ทุกครั้ง</>}
    />
  );
}

