import { useMemo } from 'react';
import clsx from 'clsx';
import { CubeSvg } from './CubeSvg';
import { CAM1, CAM2, cubeFaces, displayFaces, slotKey } from './render';
import { faultSlots } from './geom';
import { I3 } from '@/net-folding/geom/vec';
import type { CubeItem } from './generate';
import { LETTERS, faultTag } from './review';

/**
 * Reference: the same cube from opposite corners. Each view sits in a cell
 * the size of an option card, so reference and options share one scale.
 */
export function ReferenceViews({ item }: { item: CubeItem }) {
  const faces = useMemo(() => cubeFaces(item.cube, I3), [item.cube]);
  const views = [
    { cam: CAM1, label: 'Reference view 1', cap: 'มุมมอง 1 · บน หน้า ขวา' },
    { cam: CAM2, label: 'Reference view 2', cap: 'มุมมอง 2 · มองจากใต้: ล่าง หลัง ซ้าย' },
  ];
  return (
    <div className="md:mx-auto md:w-1/2">
      <div className="mb-1 text-[12px] font-medium text-accent">ลูกบาศก์ต้นแบบ (มุมมอง 1 และ 2)</div>
      <div className="grid grid-cols-2 gap-2 md:gap-3">
        {views.map((v) => (
          <figure key={v.label} className="m-0 rounded-2xl border-2 border-accent/50 bg-bg-card p-1.5">
            <CubeSvg faces={faces} cam={v.cam} className="block w-full aspect-square max-w-[230px] mx-auto" label={v.label} />
            <figcaption className="text-center text-[11px] leading-tight text-text-dim">{v.cap}</figcaption>
          </figure>
        ))}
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
  item: CubeItem;
  index: number;
  selected: boolean;
  revealed: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  const o = item.options[index]!;
  const faces = useMemo(() => displayFaces(o.display), [o.display]);
  const tone = revealed ? (o.correct ? 'correct' : selected ? 'wrong' : 'muted') : selected ? 'selected' : 'idle';
  const marks = revealed && o.fault ? faultSlots(o.fault).map(slotKey) : undefined;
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
      <CubeSvg faces={faces} cam={CAM1} marks={marks} className="block w-full aspect-square max-w-[230px] mx-auto" label={`Option ${letter}`} />
    </button>
  );
}

/** One item: the reference views, then options A–D. Same cube scale everywhere. */
export function ItemView({
  item,
  selected,
  revealed,
  locked,
  onSelect,
}: {
  item: CubeItem;
  selected: number | null;
  revealed: boolean;
  locked: boolean;
  onSelect: (c: number) => void;
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
      <div className="col-span-2 md:col-span-4">
        <ReferenceViews item={item} />
      </div>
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
  );
}
