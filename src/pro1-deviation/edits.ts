// Applying edits and splitting a row into marked segments for the review.

import type { Edit, EditType } from './types';

/** A run of text on one side; `mark` points at the edit that touched it. */
export type Seg = { text: string; mark?: { type: EditType; idx: number } };

/** Half-open span [a, b) of original characters an edit occupies (ins: empty span at its gap). */
export function footprint(e: Pick<Edit, 'type' | 'pos'>): [number, number] {
  switch (e.type) {
    case 'sub':
    case 'del':
      return [e.pos, e.pos + 1];
    case 'swap':
      return [e.pos, e.pos + 2];
    case 'ins':
      return [e.pos, e.pos];
  }
}

/** Untouched original characters between two edits (≥ 2 keeps the count unambiguous). */
export function gapBetween(a: Pick<Edit, 'type' | 'pos'>, b: Pick<Edit, 'type' | 'pos'>): number {
  const [a0, a1] = footprint(a);
  const [b0, b1] = footprint(b);
  if (a0 < b0 || (a0 === b0 && a1 <= b1)) return b0 - a1;
  return a0 - b1;
}

/**
 * Left and right segments for one field. `edits` are the field's edits with
 * their index in the item. Throws on overlapping edits (never generated).
 */
export function segments(original: string, edits: Array<{ e: Edit; idx: number }>): { left: Seg[]; right: Seg[] } {
  const sorted = edits.slice().sort((x, y) => footprint(x.e)[0] - footprint(y.e)[0] || footprint(x.e)[1] - footprint(y.e)[1]);
  const left: Seg[] = [];
  const right: Seg[] = [];
  let i = 0;
  const plain = (to: number) => {
    if (to > i) {
      const t = original.slice(i, to);
      left.push({ text: t });
      right.push({ text: t });
    }
  };
  for (const { e, idx } of sorted) {
    const [a, b] = footprint(e);
    if (a < i) throw new Error('overlapping edits');
    plain(a);
    const mark = { type: e.type, idx };
    switch (e.type) {
      case 'sub':
        left.push({ text: original[a]!, mark });
        right.push({ text: e.to, mark });
        break;
      case 'del':
        left.push({ text: original[a]!, mark });
        right.push({ text: '', mark });
        break;
      case 'ins':
        left.push({ text: '', mark });
        right.push({ text: e.to, mark });
        break;
      case 'swap':
        left.push({ text: original.slice(a, b), mark });
        right.push({ text: e.to, mark });
        break;
    }
    i = b;
  }
  plain(original.length);
  return { left, right };
}

export function applyEdits(original: string, edits: Edit[]): string {
  return segments(
    original,
    edits.map((e, idx) => ({ e, idx })),
  )
    .right.map((s) => s.text)
    .join('');
}
