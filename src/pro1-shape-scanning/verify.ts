// Page invariants. The generator rejects any page with an issue; the tests
// run the same checks over many seeds.

import {
  ATTACH_MARGIN,
  ATTACH_RATIO,
  CHOICES,
  ITEMS_PER_PAGE,
  LET_FS,
  LET_GAP,
  LEVELS,
  MAX_DECOY_CHOICES,
  MIN_LET_PX_PHONE,
  MIN_NUM_PX_PHONE,
  MIN_SHAPE_R_PX_PHONE,
  NUM_FS,
  NUM_MARGIN,
  PHONE_CONTENT_W,
  SHAPE_GAP,
  pageSize,
} from './difficulty';
import { LETTERS } from './generate/letters';
import { bboxGap, boxInsideClearance, boxPoly, polyDist } from './generate/geometry';
import { classify, comboKey } from './generate/numbers';
import { DECOY_CLASSES, type DecoyClass, type Page } from './types';

/** Clear gap a letter needs from every outline other than its own. */
export const attachNeed = (own: number) => Math.max(ATTACH_RATIO * own, own + ATTACH_MARGIN);

export function checkPage(page: Page): string[] {
  const spec = LEVELS[page.level];
  const issues: string[] = [];
  const { cells, items } = page;
  const { width, height } = pageSize(page.level);
  if (page.width !== width || page.height !== height) issues.push('page size');
  if (cells.length !== spec.cols * spec.rows) issues.push('cell count');

  // Content.
  const keys = cells.map(comboKey);
  if (new Set(keys).size !== keys.length) issues.push('duplicate (shape, number)');
  if (cells.some((c) => !Number.isInteger(c.number) || c.number < 1 || c.number > 99)) issues.push('number out of range');
  if (cells.some((c) => !LETTERS.includes(c.letter))) issues.push('bad letter');
  if (items.length !== ITEMS_PER_PAGE) issues.push('item count');
  if (new Set(items.map((t) => t.number)).size !== items.length) issues.push('two targets share a number');

  const classCount: Record<DecoyClass, number> = { otherShape: 0, reversal: 0, lookalike: 0, near: 0 };
  const trapOwner = new Map<number, number>();
  const posCount = Array(CHOICES).fill(0);
  for (const it of items) {
    const tc = cells[it.cellIndex];
    if (!tc || tc.kind !== it.kind || tc.number !== it.number) {
      issues.push(`item ${it.index}: target cell`);
      continue;
    }
    // Exactly one cell is the target.
    if (cells.filter((c) => c.kind === it.kind && c.number === it.number).length !== 1) issues.push(`item ${it.index}: target not unique`);
    // The traps on the page are exactly the recorded decoys, with the right class.
    const onPage = cells.map((c, i) => ({ i, cls: classify(it, c) })).filter((x) => x.cls !== null);
    if (onPage.length !== it.decoys.length || !onPage.every((x) => it.decoys.some((d) => d.cellIndex === x.i && d.cls === x.cls)))
      issues.push(`item ${it.index}: uncontrolled trap`);
    for (const cls of DECOY_CLASSES) if (it.decoys.some((d) => d.cls === cls)) classCount[cls]++;
    for (const d of it.decoys) {
      if (trapOwner.has(d.cellIndex)) issues.push(`cell ${d.cellIndex}: trap of two items`);
      trapOwner.set(d.cellIndex, it.index);
      if (items.some((u) => u.cellIndex === d.cellIndex)) issues.push(`item ${it.index}: a trap is another target`);
    }
    // Trap letters differ from the target's and from each other.
    const tl = [tc.letter, ...it.decoys.map((d) => cells[d.cellIndex]!.letter)];
    if (new Set(tl).size !== tl.length) issues.push(`item ${it.index}: trap shares a letter`);

    // Choices.
    const ch = it.choices;
    if (ch.length !== CHOICES) issues.push(`item ${it.index}: choice count`);
    if (new Set(ch.map((c) => c.letter)).size !== ch.length) issues.push(`item ${it.index}: duplicate choice`);
    if (ch[it.answer]?.role !== 'target' || ch[it.answer]?.letter !== tc.letter) issues.push(`item ${it.index}: answer`);
    if (ch.filter((c) => c.letter === tc.letter).length !== 1) issues.push(`item ${it.index}: answer letter twice`);
    posCount[it.answer]++;
    const dc = ch.filter((c) => c.role !== 'target' && c.role !== 'neighbour' && c.role !== 'random');
    if (dc.length !== Math.min(MAX_DECOY_CHOICES, it.decoys.length)) issues.push(`item ${it.index}: trap choices`);
    for (const c of dc) if (c.cellIndex === null || cells[c.cellIndex]?.letter !== c.letter || !it.decoys.some((d) => d.cellIndex === c.cellIndex && d.cls === c.role)) issues.push(`item ${it.index}: trap choice role`);
    // Every distinct class carried is offered at least once (up to the cap).
    const carried = new Set(it.decoys.map((d) => d.cls));
    const offered = new Set(dc.map((c) => c.role));
    if (offered.size !== Math.min(carried.size, MAX_DECOY_CHOICES)) issues.push(`item ${it.index}: trap classes offered`);
    if (!ch.some((c) => c.role === 'random')) issues.push(`item ${it.index}: no random letter`);
    const trapLetters = new Set(it.decoys.map((d) => cells[d.cellIndex]!.letter));
    for (const c of ch) {
      if (c.role === 'random' && (c.cellIndex !== null || trapLetters.has(c.letter) || c.letter === tc.letter)) issues.push(`item ${it.index}: random letter role`);
      if (c.role === 'neighbour' && (c.cellIndex === null || cells[c.cellIndex]?.letter !== c.letter || trapLetters.has(c.letter))) issues.push(`item ${it.index}: neighbour role`);
    }
  }
  for (const cls of DECOY_CLASSES) if (classCount[cls] !== spec.decoys[cls]) issues.push(`class ${cls}: ${classCount[cls]} ≠ ${spec.decoys[cls]}`);
  if (posCount.some((n) => n !== ITEMS_PER_PAGE / CHOICES)) issues.push('answer positions not balanced');

  // Geometry.
  for (let i = 0; i < cells.length; i++) {
    const c = cells[i]!;
    if (spec.rotation === 'none' && c.rot !== 0) issues.push(`cell ${i}: rotated on a no-rotation level`);
    if (typeof spec.rotation === 'number' && Math.abs(c.rot) > spec.rotation) issues.push(`cell ${i}: rotation`);
    // Number inside its shape with clearance.
    const clear =
      c.kind === 'circle'
        ? c.r - Math.max(...boxPoly(c.numBox).map((p) => Math.hypot(p.x - c.cx, p.y - c.cy)))
        : boxInsideClearance(c.numBox, c.poly);
    if (clear < NUM_MARGIN - 1e-6) issues.push(`cell ${i}: number not inside`);
    // On the page.
    for (const p of [...c.poly, ...boxPoly(c.letBox)]) if (p.x < 0 || p.y < 0 || p.x > width || p.y > height) issues.push(`cell ${i}: off page`);
    // Letter right of its own outline at the fixed gap.
    const own = polyDist(boxPoly(c.letBox), c.poly);
    if (own < LET_GAP - 1e-6 || own > LET_GAP + 0.6) issues.push(`cell ${i}: letter gap ${own.toFixed(2)}`);
    if (c.letBox.cx <= c.numBox.cx) issues.push(`cell ${i}: letter not on the right`);
  }
  for (let i = 0; i < cells.length; i++) {
    const a = cells[i]!;
    const aLet = boxPoly(a.letBox);
    const needA = attachNeed(polyDist(aLet, a.poly));
    for (let j = i + 1; j < cells.length; j++) {
      const b = cells[j]!;
      if (Math.hypot(a.cx - b.cx, a.cy - b.cy) > 130) continue;
      const bLet = boxPoly(b.letBox);
      if (bboxGap(a.poly, b.poly) < SHAPE_GAP && polyDist(a.poly, b.poly) < SHAPE_GAP) issues.push(`cells ${i}/${j}: outlines too close`);
      if (bboxGap(aLet, bLet) < SHAPE_GAP && polyDist(aLet, bLet) < SHAPE_GAP) issues.push(`cells ${i}/${j}: letters too close`);
      if (bboxGap(aLet, b.poly) < needA && polyDist(aLet, b.poly) < needA) issues.push(`cell ${i}: letter ambiguous with ${j}`);
      const needB = attachNeed(polyDist(bLet, b.poly));
      if (bboxGap(bLet, a.poly) < needB && polyDist(bLet, a.poly) < needB) issues.push(`cell ${j}: letter ambiguous with ${i}`);
    }
  }
  return issues;
}

/** Rendered-px readability at a 390 px phone (the page fills the content width). */
export function phoneReadability(page: Pick<Page, 'width' | 'cells'>) {
  const s = PHONE_CONTENT_W / page.width;
  const minR = Math.min(...page.cells.map((c) => c.r));
  return {
    scale: s,
    numPx: NUM_FS * s,
    letPx: LET_FS * s,
    minShapeRPx: minR * s,
    ok: NUM_FS * s >= MIN_NUM_PX_PHONE && LET_FS * s >= MIN_LET_PX_PHONE && minR * s >= MIN_SHAPE_R_PX_PHONE,
  };
}
