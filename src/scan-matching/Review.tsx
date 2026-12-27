// The review of one board: both grids with every true pair in a matching
// colour (and the partner's caption in the corner), the user's wrong pairs
// in red, missed pairs listed, and each lure beside its near twin with the
// difference ringed in orange and a Thai reason.

import { useMemo } from 'react';
import { pairKey } from './parse';
import { diffRing } from './shapes/raster';
import { family } from './shapes/families';
import { GroupGrid, ShapeSvg, Tile } from './Tile';
import { labelsOf, lureReason, wrongReason } from './explain';
import { boardRasters } from './verify';
import type { Board, Entry } from './types';

/** 20 pair colours: hues spaced by the golden angle, dark enough for white captions. */
export function pairColour(k: number): string {
  const h = Math.round((k * 137.508 + 200) % 360);
  return `hsl(${h} 70% ${k % 2 ? 34 : 40}%)`;
}

export function ReviewBoard({ board, entries, title }: { board: Board; entries: Entry[]; title?: string }) {
  const rasters = boardRasters(board);
  const rings = useMemo(() => new Map(board.lures.map((l) => [l.shape, diffRing(rasters[l.shape]!, rasters[l.twin]!)])), [board, rasters]);
  const colourOf = new Map(board.pairs.map((p, k) => [p.shape, pairColour(k)]));
  const found = new Set(entries.filter((e) => e.correct).map((e) => pairKey(e.num, e.letter)));
  const wrong = entries.filter((e) => !e.correct);
  const wrongNums = new Set(wrong.map((e) => String(e.num)));
  const wrongLetters = new Set(wrong.map((e) => e.letter));
  const missed = board.pairs.filter((p) => !found.has(pairKey(p.num, p.letter)));
  const lureShapes = new Set(board.lures.map((l) => l.shape));

  const tile = (group: 1 | 2, label: string, shape: number) => {
    const lure = lureShapes.has(shape);
    const partner = lure ? undefined : labelsOf(board, shape)[group === 1 ? 'g2' : 'g1'];
    const isWrong = group === 1 ? wrongNums.has(label) : wrongLetters.has(label);
    const p = board.pairs.find((x) => x.shape === shape);
    const got = p ? found.has(pairKey(p.num, p.letter)) : false;
    return (
      <Tile
        key={label}
        label={label}
        spec={board.shapes[shape]!}
        look={isWrong ? 'wrong' : 'plain'}
        border={lure || isWrong ? undefined : colourOf.get(shape)}
        dashed={lure}
        badge={lure ? <span className="text-text-dim">หลอก</span> : <span style={{ color: colourOf.get(shape) }}>{got ? '✓' : ''}{partner}</span>}
      />
    );
  };

  return (
    <section className="mt-6" data-review-board>
      {title && <h3 className="mb-2 font-display text-lg">{title}</h3>}
      <p className="mb-3 text-xs text-text-dim">
        สีเดียวกัน = คู่เดียวกัน (มุมขวาบนบอกคู่ของมัน, ✓ = คุณใส่ถูก) · กรอบประ = ตัวหลอกไม่มีคู่ · กรอบแดง = อยู่ในคู่ที่คุณใส่ผิด
      </p>
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:justify-center sm:gap-8">
        <GroupGrid title="Group 1" sub="กลุ่ม 1 · 1–25" testId="r1">
          {board.g1.map((t) => tile(1, t.label, t.shape))}
        </GroupGrid>
        <GroupGrid title="Group 2" sub="กลุ่ม 2 · A–Y" testId="r2">
          {board.g2.map((t) => tile(2, t.label, t.shape))}
        </GroupGrid>
      </div>

      <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
        <div className="rounded-xl border border-border bg-bg-card p-3" data-wrong-list>
          <div className="font-medium text-wrong">คู่ที่ใส่ผิด ({wrong.length})</div>
          {wrong.length === 0 ? (
            <p className="mt-1 text-text-dim">ไม่มี</p>
          ) : (
            <ul className="mt-1 space-y-0.5">
              {wrong.map((e) => (
                <li key={pairKey(e.num, e.letter)}>
                  <b className="font-mono">{pairKey(e.num, e.letter)}</b> — {wrongReason(board, e)}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-xl border border-border bg-bg-card p-3" data-missed-list>
          <div className="font-medium">คู่ที่ยังไม่ได้ใส่ ({missed.length})</div>
          {missed.length === 0 ? (
            <p className="mt-1 text-text-dim">ครบทุกคู่</p>
          ) : (
            <p className="mt-1 font-mono">{missed.map((p) => pairKey(p.num, p.letter)).join('  ')}</p>
          )}
        </div>
      </div>

      <h4 className="mt-5 font-medium">ตัวหลอก 10 ตัว — ต่างจากรูปจริงตรงวงสีส้ม</h4>
      <ul className="mt-2 grid gap-2 md:grid-cols-2" data-lure-list>
        {board.lures.map((l) => {
          const me = labelsOf(board, l.shape)[l.group === 1 ? 'g1' : 'g2']!;
          const cross = labelsOf(board, l.twin)[l.group === 1 ? 'g2' : 'g1']!;
          const ring = rings.get(l.shape) ?? null;
          return (
            <li key={l.shape} className="flex items-center gap-3 rounded-xl border border-border bg-bg-card p-2" data-lure={me}>
              <figure className="text-center">
                <div className="h-[64px] w-[64px] rounded border border-dashed border-text/40 bg-white p-[2px]">
                  <ShapeSvg spec={board.shapes[l.shape]!} ring={ring} />
                </div>
                <figcaption className="font-mono text-xs font-semibold">{me}</figcaption>
              </figure>
              <span className="text-text-dim">≠</span>
              <figure className="text-center">
                <div className="h-[64px] w-[64px] rounded border border-text/25 bg-white p-[2px]">
                  <ShapeSvg spec={board.shapes[l.twin]!} ring={ring} />
                </div>
                <figcaption className="font-mono text-xs font-semibold">{cross}</figcaption>
              </figure>
              <p className="min-w-0 flex-1 text-xs leading-relaxed">
                <span className="text-text-dim">{family(board.shapes[l.twin]!.fam).th} · </span>
                {lureReason(board, l)}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
