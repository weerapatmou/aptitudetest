import { useMemo } from 'react';
import clsx from 'clsx';
import type { Quat } from '@/rotated-block-puzzle/generate/vec';
import type { PPiece } from './paint';
import type { PaintItem } from './generate';
import { staticDrawing, type Marks } from './drawing';
import { BLUE, GREY } from './render';
import { LETTERS, faultTag } from './review';

// Layout and readability (checked in screenshots): the given parts and the
// options sit in cells of one width (4 per row on desktop, 2 on a phone), and
// every drawing of an item uses the item's shared box, so one cube is the same
// size everywhere in the item.
//  - desktop (max-w-6xl, 1088 px content): ≈ 263 px cells → ≈ 250 px drawings
//    → ≈ 40–50 px per cube edge, gaps ≈ 6 px;
//  - 390 px phone: ≈ 175 px cells → ≈ 165 px drawings → ≈ 27–33 px per cube
//    edge, gaps ≈ 4 px.
const DRAW = 'block w-full aspect-square mx-auto';

export function PieceSvg({ piece, q, half, marks, className, label }: { piece: PPiece; q: Quat; half: number; marks?: Marks; className?: string; label: string }) {
  const d = useMemo(() => staticDrawing(piece, q, half, marks), [piece, q, half, marks]);
  return (
    <svg viewBox={d.viewBox} className={className} role="img" aria-label={label}>
      {d.polys.map((p) => (
        <polygon key={p.key} points={p.pts} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} strokeLinejoin="round" />
      ))}
      {d.overlay.map((p) => (
        <polygon key={p.key} data-mark points={p.pts} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} strokeLinejoin="round" />
      ))}
    </svg>
  );
}

/** Paint legend: blue = was outside, grey = was inside. */
export function PaintLegend({ className }: { className?: string }) {
  return (
    <div className={clsx('flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-text-dim', className)}>
      <span className="inline-flex items-center gap-1">
        <span className="inline-block h-3 w-3 rounded-sm border border-[#141b26]" style={{ background: BLUE }} />
        น้ำเงิน = ผิวนอกของลูกบาศก์
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="inline-block h-3 w-3 rounded-sm border border-[#141b26]" style={{ background: GREY }} />
        เทา = ด้านใน (รอยตัด)
      </span>
    </div>
  );
}

function GivenCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <figure className="m-0 rounded-2xl border-2 border-accent/40 bg-white p-1.5">
      <figcaption className="px-1 text-[12px] font-medium text-accent">{title}</figcaption>
      {children}
    </figure>
  );
}

export function GivenParts({ item }: { item: PaintItem }) {
  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3 items-stretch">
      <GivenCard title="ชิ้นที่ 1">
        <PieceSvg piece={item.parts[0]} q={item.p1.q} half={item.half} className={DRAW} label="Part 1" />
      </GivenCard>
      <GivenCard title="ชิ้นที่ 2">
        <PieceSvg piece={item.parts[1]} q={item.p2.q} half={item.half} className={DRAW} label="Part 2" />
      </GivenCard>
      <div className="col-span-2 flex flex-col justify-center gap-2 rounded-2xl border border-border bg-bg-card px-3 py-2 text-[12px] text-text-dim">
        <div className="text-text">
          ลูกบาศก์ 3×3×3 ทาสีน้ำเงินที่ผิวนอก แล้วตัดเป็น 3 ชิ้น — ชิ้นที่ 3 คือข้อใด? (ทุกภาพหมุนมาคนละมุม)
        </div>
        <PaintLegend />
      </div>
    </div>
  );
}

export function OptionCard({
  item,
  index,
  selected,
  revealed,
  disabled,
  onSelect,
}: {
  item: PaintItem;
  index: number;
  selected: boolean;
  revealed: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  const o = item.options[index]!;
  const tone = revealed ? (o.correct ? 'correct' : selected ? 'wrong' : 'muted') : selected ? 'selected' : 'idle';
  const letter = LETTERS[index]!;
  const marks = useMemo<Marks | undefined>(
    () => (revealed && !o.correct ? { cubes: o.markCubes, faces: o.markFaces } : undefined),
    [revealed, o],
  );
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={selected}
      aria-label={`Choice ${letter}`}
      className={clsx(
        'relative rounded-2xl border-2 bg-white p-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
        'disabled:cursor-default',
        tone === 'idle' && 'border-border hover:border-accent/50',
        tone === 'selected' && 'border-accent ring-2 ring-accent/30',
        tone === 'correct' && 'border-correct',
        tone === 'wrong' && 'border-wrong',
        tone === 'muted' && 'border-border',
      )}
    >
      <span
        className={clsx(
          'absolute top-1 left-2 z-10 font-mono text-base font-semibold',
          tone === 'correct' ? 'text-correct' : tone === 'wrong' ? 'text-wrong' : selected ? 'text-accent' : 'text-text-dim',
        )}
      >
        {letter}
        {revealed && o.correct && ' ✓'}
        {revealed && !o.correct && selected && ' ✗'}
      </span>
      {revealed && (
        <span
          className={clsx(
            'absolute top-1.5 right-2 z-10 rounded-full px-1.5 text-[10px] leading-4',
            o.correct ? 'bg-correct/10 text-correct' : 'bg-accent-warm/10 text-accent-warm',
          )}
        >
          {faultTag(o)}
        </span>
      )}
      <PieceSvg piece={o.piece} q={o.drawing.q} half={item.half} marks={marks} className={DRAW} label={`Option ${letter}`} />
    </button>
  );
}

/** One item: the two given parts, then options A–D, one cube scale everywhere. */
export function ItemView({
  item,
  selected,
  revealed,
  locked,
  onSelect,
}: {
  item: PaintItem;
  selected: number | null;
  revealed: boolean;
  locked: boolean;
  onSelect: (c: number) => void;
}) {
  return (
    <div className="flex flex-col gap-2 md:gap-3">
      <GivenParts item={item} />
      <div className="text-sm font-medium text-text">เลือกชิ้นที่หายไป (ชิ้นที่ 3):</div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
        {item.options.map((_, c) => (
          <OptionCard key={c} item={item} index={c} selected={selected === c} revealed={revealed} disabled={locked} onSelect={() => onSelect(c)} />
        ))}
      </div>
    </div>
  );
}
