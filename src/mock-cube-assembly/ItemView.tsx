import clsx from 'clsx';
import { PieceSvg } from './PieceSvg';
import type { AsmItem } from './generate';
import { SPECS } from './difficulty';
import { toneSwatch } from './render';
import { LETTERS, TONE_ORDER, LAYER_TH, TONE_TH, faultTag, poseCaption } from './review';

// Layout and readability (checked by eye in screenshots, sizes noted here):
// - desktop (max-w-6xl, 1088 px content): five option cells per row, ≈ 208 px
//   wide → ≈ 196 px drawings → ≈ 37 px per cube edge;
// - 390 px phone: two cells per row (179 px) → ≈ 165 px drawings → ≈ 31 px
//   per cube edge. The given parts use the same cells, so one scale holds.
const DRAW = 'block w-full aspect-square mx-auto';

/** Layer legend: top light, middle grey, bottom dark. */
export function LayerLegend({ className }: { className?: string }) {
  return (
    <div className={clsx('flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-text-dim', className)}>
      {TONE_ORDER.map((t) => (
        <span key={t} className="inline-flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-sm border border-[#1a2332]" style={{ background: toneSwatch(t) }} />
          {LAYER_TH[t]} = {TONE_TH[t]}
        </span>
      ))}
    </div>
  );
}

function GivenCard({ title, caption, children }: { title: string; caption?: string; children: React.ReactNode }) {
  return (
    <figure className="m-0 rounded-2xl border-2 border-accent/40 bg-bg-card p-1.5">
      <figcaption className="px-1 text-[12px] font-medium text-accent">{title}</figcaption>
      {children}
      {caption && <div className="px-1 pb-0.5 text-center text-[11px] leading-tight text-text-dim">{caption}</div>}
    </figure>
  );
}

export function GivenParts({ item }: { item: AsmItem }) {
  const captions = SPECS[item.spec].captions;
  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-5 md:gap-3 items-stretch">
      <GivenCard title="ชิ้นที่ 1" caption={captions ? poseCaption(item.p1.rot) : undefined}>
        <PieceSvg piece={item.parts[0]} rot={item.p1.rot} view={item.p1.view} className={DRAW} label="Part 1" />
      </GivenCard>
      <GivenCard title="ชิ้นที่ 2" caption={captions ? poseCaption(item.p2.rot) : undefined}>
        <PieceSvg piece={item.parts[1]} rot={item.p2.rot} view={item.p2.view} className={DRAW} label="Part 2" />
      </GivenCard>
      <div className="hidden md:flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border text-text-dim">
        <span className="font-display text-4xl">?</span>
        <span className="mt-1 text-[11px]">ชิ้นที่ 3</span>
      </div>
      <div className="col-span-2 flex flex-col justify-center gap-2 rounded-2xl border border-border bg-bg-card px-3 py-2 text-[12px] text-text-dim">
        <div className="text-text">หาชิ้นที่ 3 ที่ประกอบกับชิ้นที่ 1 และ 2 เป็นลูกบาศก์ 3×3×3 ได้ โดยทุกก้อนอยู่ชั้นของสีตัวเอง</div>
        <LayerLegend />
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
  item: AsmItem;
  index: number;
  selected: boolean;
  revealed: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  const o = item.options[index]!;
  const tone = revealed ? (o.correct ? 'correct' : selected ? 'wrong' : 'muted') : selected ? 'selected' : 'idle';
  const letter = LETTERS[index]!;
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={selected}
      aria-label={`Choice ${letter}`}
      className={clsx(
        'relative rounded-2xl border-2 bg-bg-card p-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
        'disabled:cursor-default',
        tone === 'idle' && 'border-border hover:border-accent/50 hover:bg-bg-card-hover',
        tone === 'selected' && 'border-accent bg-accent/5 ring-2 ring-accent/30',
        tone === 'correct' && 'border-correct bg-correct/5',
        tone === 'wrong' && 'border-wrong bg-wrong/5',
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
      <PieceSvg
        piece={o.piece}
        rot={o.drawing.rot}
        view={o.drawing.view}
        marks={revealed && !o.correct ? o.marks : undefined}
        className={DRAW}
        label={`Option ${letter}`}
      />
    </button>
  );
}

/** One item: the two given parts, then options A–E. One cube scale everywhere. */
export function ItemView({
  item,
  selected,
  revealed,
  locked,
  onSelect,
}: {
  item: AsmItem;
  selected: number | null;
  revealed: boolean;
  locked: boolean;
  onSelect: (c: number) => void;
}) {
  return (
    <div className="flex flex-col gap-2 md:gap-3">
      <GivenParts item={item} />
      <div className="grid grid-cols-2 gap-2 md:grid-cols-5 md:gap-3">
        {item.options.map((_, c) => (
          <OptionCard
            key={c}
            item={item}
            index={c}
            selected={selected === c}
            revealed={revealed}
            disabled={locked}
            onSelect={() => onSelect(c)}
          />
        ))}
      </div>
    </div>
  );
}
