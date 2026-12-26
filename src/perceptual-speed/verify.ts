// Page invariants. The generator rejects any page with an issue; the tests
// run the same checks over many seeds.

import { LEVELS, NEAREST_MARGIN, NEAREST_RATIO } from './difficulty';
import { lookalikes } from './lookalikes';
import type { Box, Page } from './types';

const dist = (a: Box, b: Box) => Math.hypot(a.cx - b.cx, a.cy - b.cy);

function boxGap(a: Box, b: Box): number {
  const dx = Math.abs(a.cx - b.cx) - (a.w + b.w) / 2;
  const dy = Math.abs(a.cy - b.cy) - (a.h + b.h) / 2;
  return Math.max(dx, dy);
}

/** Per cell: own number→letter distance, and the nearest other letter. */
export function nearestLetterStats(page: Page): Array<{ own: number; other: number; ownLetterNearestNumber: boolean }> {
  return page.cells.map((c, i) => {
    let other = Infinity;
    for (let j = 0; j < page.cells.length; j++) if (j !== i) other = Math.min(other, dist(c.numBox, page.cells[j]!.letBox));
    // Reverse view: this letter's nearest number is its own.
    let nearestNum = -1;
    let best = Infinity;
    page.cells.forEach((d, j) => {
      const v = dist(c.letBox, d.numBox);
      if (v < best) {
        best = v;
        nearestNum = j;
      }
    });
    return { own: dist(c.numBox, c.letBox), other, ownLetterNearestNumber: nearestNum === i };
  });
}

export function checkPage(page: Page): string[] {
  const spec = LEVELS[page.difficulty];
  const issues: string[] = [];
  const nums = page.cells.map((c) => c.number);
  const onPage = new Set(nums);

  if (page.cells.length !== spec.cols * spec.rows) issues.push('cell count');
  if (onPage.size !== nums.length) issues.push('duplicate number');
  if (nums.some((n) => n < 1 || n > 99)) issues.push('number out of range');
  if (page.targets.length !== spec.targets) issues.push('target count');
  if (new Set(page.targets.map((t) => t.number)).size !== page.targets.length) issues.push('duplicate target');

  let withDecoy = 0;
  for (const t of page.targets) {
    if (nums.filter((n) => n === t.number).length !== 1) issues.push(`target ${t.number} not exactly once`);
    if (page.cells[t.cellIndex]?.number !== t.number) issues.push(`target ${t.number} index`);
    const present = lookalikes(t.number).filter((x) => onPage.has(x.number));
    // The recorded decoys are exactly the look-alikes on the page, all of an allowed kind.
    if (present.length !== t.decoys.length || !present.every((x) => t.decoys.some((d) => d.number === x.number)))
      issues.push(`target ${t.number}: uncontrolled look-alike`);
    if (!t.decoys.every((d) => spec.decoyTypes.includes(d.type))) issues.push(`target ${t.number}: decoy kind not in level`);
    if (t.decoys.length) withDecoy++;
    const letter = page.cells[t.cellIndex]!.letter;
    const dl = t.decoys.map((d) => page.cells[d.cellIndex]!.letter);
    if (dl.includes(letter) || new Set(dl).size !== dl.length) issues.push(`target ${t.number}: decoy shares a letter`);
    for (const d of t.decoys) if (page.cells[d.cellIndex]?.number !== d.number) issues.push('decoy index');
    if (page.targets.some((u) => u !== t && t.decoys.some((d) => d.number === u.number))) issues.push('decoy is a target');
  }
  if (withDecoy !== Math.round(spec.decoyRate * spec.targets)) issues.push(`decoy rate ${withDecoy}`);

  // The letter next to each number is unambiguous.
  nearestLetterStats(page).forEach((s, i) => {
    if (s.other < NEAREST_RATIO * s.own || s.other - s.own < NEAREST_MARGIN) issues.push(`cell ${i}: letter gap`);
    if (!s.ownLetterNearestNumber) issues.push(`cell ${i}: letter nearer another number`);
  });
  // Text of different cells never overlaps, and stays on the page.
  for (let i = 0; i < page.cells.length; i++) {
    const a = page.cells[i]!;
    for (const box of [a.numBox, a.letBox])
      if (box.cx - box.w / 2 < 2 || box.cx + box.w / 2 > page.width - 2 || box.cy - box.h / 2 < 2 || box.cy + box.h / 2 > page.height - 2)
        issues.push(`cell ${i}: off page`);
    for (let j = i + 1; j < page.cells.length; j++) {
      const b = page.cells[j]!;
      for (const x of [a.numBox, a.letBox]) for (const y of [b.numBox, b.letBox]) if (boxGap(x, y) < 6) issues.push(`cells ${i}/${j}: text too close`);
    }
  }
  return issues;
}
