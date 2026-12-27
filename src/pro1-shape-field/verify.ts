// Picture invariants. The generator rejects any picture with an issue; the
// tests run the same checks over many seeds. Geometry here is computed from
// scratch (true circles, exact polygons), not taken from the layout's books.

import {
  CHOICES,
  CHROME_H,
  PANEL_GAP,
  PANEL_W,
  PHONE_ZOOM_SCALE,
  REF_H,
  REF_W,
  WIDE_MAX,
  FS,
  ITEMS_PER_PICTURE,
  LABEL_GAP,
  LEVELS,
  MARGIN,
  MAX_TRAP_CHOICES,
  MIN_CLEAR_OUTLINE,
  MIN_OVERLAP,
  OTHER_CLEAR,
  OWN_MARGIN,
  PHONE_SHEET_SCALE,
  PHONE_STRIP_SCALE,
  SHAPE_GAP,
  SHEET_PANEL_W,
  SQUARE_TILT_CAP,
  VERTEX_CLEAR,
  geoSpec,
  typedSpec,
  type GeoSpec,
} from './difficulty';
import { cellOf } from './generate/cells';
import { area, bboxGap, bboxOf, clipConvex } from './generate/geom';
import { clearOutlineShare, lensArea } from './generate/layout';
import { LETTERS } from './generate/letters';
import { MAX_N, MIN_N, classify, comboKey } from './generate/numbers';
import { boxBoxDist, boxInside, boxRegionDist, cornersOf, lineDist, regionDist } from './generate/ops';
import { fitScale, shapeArea } from './generate/shapes';
import type { DecoyClass, Level, Picture, Shape } from './types';

const EPS = 1e-6;

/** Tilt of a shape relative to its upright pose, folded into (−period/2, period/2]. */
export function tiltOf(s: Pick<Shape, 'kind' | 'rot'>, period: number): number {
  let r = ((s.rot % period) + period) % period;
  if (r > period / 2) r -= period;
  return r;
}

/** Overlap area of two shapes (true lens for two circles). */
export function overlapArea(a: Shape, b: Shape): number {
  if (a.kind === 'circle' && b.kind === 'circle') return lensArea(a.s, b.s, Math.hypot(a.cx - b.cx, a.cy - b.cy));
  return area(clipConvex(a.poly, b.poly));
}

/** Every invariant of a picture, by its layout. An empty list means the picture is valid. */
export function checkPicture(pic: Picture): string[] {
  const layout = pic.layout ?? 'choice';
  const issues = layout === 'choice' ? checkChoiceContent(pic) : checkTypedContent(pic);
  return issues.concat(checkGeometry(pic, geoSpec(layout, pic.level)));
}

/** Round-5 content rules of the 5-choice layout. */
function checkChoiceContent(pic: Picture): string[] {
  const spec = LEVELS[pic.level];
  const issues: string[] = [];
  const { shapes, items } = pic;
  if (pic.width !== spec.width || pic.height !== spec.height) issues.push('picture size');
  if (shapes.length !== spec.shapes) issues.push(`shape count ${shapes.length}`);

  // ── content ────────────────────────────────────────────────────────────────
  const keys = shapes.map(comboKey);
  if (new Set(keys).size !== keys.length) issues.push('duplicate (kind, number)');
  for (const [i, s] of shapes.entries()) {
    if (!spec.kinds.includes(s.kind)) issues.push(`shape ${i}: kind ${s.kind} not on this level`);
    if (!Number.isInteger(s.number) || s.number < MIN_N || s.number > MAX_N) issues.push(`shape ${i}: number`);
    if (!LETTERS.includes(s.letter)) issues.push(`shape ${i}: letter`);
  }
  if (items.length !== ITEMS_PER_PICTURE) issues.push('item count');
  if (new Set(items.map((t) => t.number)).size !== items.length) issues.push('two targets share a number');

  let reversal = 0;
  let lookalike = 0;
  const trapOwner = new Map<number, number>();
  const perCell = Array(9).fill(0);
  for (const it of items) {
    const tc = shapes[it.shapeIndex];
    if (!tc || tc.kind !== it.kind || tc.number !== it.number || it.picture !== pic.index) {
      issues.push(`item ${it.index}: target shape`);
      continue;
    }
    // Exactly one shape answers the item.
    if (shapes.filter((c) => c.kind === it.kind && c.number === it.number).length !== 1) issues.push(`item ${it.index}: target not unique`);
    // The traps on the picture are exactly the recorded decoys, with the right class.
    const onPic = shapes.map((c, i) => ({ i, cls: classify(it, c) })).filter((x) => x.cls !== null);
    if (onPic.length !== it.decoys.length || !onPic.every((x) => it.decoys.some((d) => d.shapeIndex === x.i && d.cls === x.cls)))
      issues.push(`item ${it.index}: uncontrolled trap`);
    const count = (cls: DecoyClass) => it.decoys.filter((d) => d.cls === cls).length;
    const ok = count('otherKind');
    if (ok < spec.otherKind[0] || ok > spec.otherKind[1]) issues.push(`item ${it.index}: ${ok} other-kind decoys`);
    if (count('reversal') > 1 || count('lookalike') > 1) issues.push(`item ${it.index}: two same-kind traps of a class`);
    reversal += count('reversal');
    lookalike += count('lookalike');
    for (const d of it.decoys) {
      if (trapOwner.has(d.shapeIndex)) issues.push(`shape ${d.shapeIndex}: trap of two items`);
      trapOwner.set(d.shapeIndex, it.index);
      if (items.some((u) => u.shapeIndex === d.shapeIndex)) issues.push(`item ${it.index}: a trap is another target`);
    }
    const tl = [tc.letter, ...it.decoys.map((d) => shapes[d.shapeIndex]!.letter)];
    if (new Set(tl).size !== tl.length) issues.push(`item ${it.index}: trap shares a letter`);
    perCell[Math.min(2, Math.floor((tc.cy / pic.height) * 3)) * 3 + Math.min(2, Math.floor((tc.cx / pic.width) * 3))]++;

    // Choices.
    const ch = it.choices;
    if (ch.length !== CHOICES) issues.push(`item ${it.index}: choice count`);
    if (new Set(ch.map((c) => c.letter)).size !== ch.length) issues.push(`item ${it.index}: duplicate choice`);
    if (ch[it.answer]?.role !== 'target' || ch[it.answer]?.letter !== tc.letter || ch[it.answer]?.shapeIndex !== it.shapeIndex) issues.push(`item ${it.index}: answer`);
    // Exactly one choice is the letter of the one shape that answers the item.
    if (ch.filter((c) => c.letter === tc.letter).length !== 1) issues.push(`item ${it.index}: answer letter twice`);
    const traps = ch.filter((c) => c.role !== 'target' && c.role !== 'random');
    if (traps.length !== Math.min(MAX_TRAP_CHOICES, it.decoys.length)) issues.push(`item ${it.index}: trap choices`);
    for (const c of traps)
      if (c.shapeIndex === null || shapes[c.shapeIndex]?.letter !== c.letter || !it.decoys.some((d) => d.shapeIndex === c.shapeIndex && d.cls === c.role))
        issues.push(`item ${it.index}: trap choice role`);
    const carried = new Set(it.decoys.map((d) => d.cls));
    const offered = new Set(traps.map((c) => c.role));
    if (offered.size !== Math.min(carried.size, MAX_TRAP_CHOICES)) issues.push(`item ${it.index}: trap classes offered`);
    const decoyLetters = new Set(it.decoys.map((d) => shapes[d.shapeIndex]!.letter));
    for (const c of ch)
      if (c.role === 'random' && (c.shapeIndex !== null || decoyLetters.has(c.letter) || c.letter === tc.letter)) issues.push(`item ${it.index}: random letter`);
  }
  if (reversal !== spec.reversal) issues.push(`reversal traps ${reversal} ≠ ${spec.reversal}`);
  if (lookalike !== spec.lookalike) issues.push(`look-alike traps ${lookalike} ≠ ${spec.lookalike}`);
  if (perCell.some((n) => n > 3)) issues.push('targets bunched in one 3×3 cell');
  return issues;
}

/**
 * Content rules of the typed layouts (strip / sheet), round 5 adapted:
 * (kind, number) unique; each item's traps on the picture are exactly its
 * recorded decoys, every target has group − 1 same-number traps and the
 * picture holds exactly the level's reversed / look-alike traps (never
 * another target); a target and its traps have distinct letters; targets
 * spread over the grid; enough distinct letters on the picture.
 */
function checkTypedContent(pic: Picture): string[] {
  const spec = typedSpec(pic.layout as 'strip' | 'sheet', pic.level);
  const issues: string[] = [];
  const { shapes, items } = pic;
  if (pic.width !== spec.width || pic.height !== spec.height) issues.push('picture size');
  if (shapes.length !== spec.shapes) issues.push(`shape count ${shapes.length}`);
  const keys = shapes.map(comboKey);
  if (new Set(keys).size !== keys.length) issues.push('duplicate (kind, number)');
  for (const [i, s] of shapes.entries()) {
    if (!spec.kinds.includes(s.kind)) issues.push(`shape ${i}: kind ${s.kind} not on this level`);
    if (!Number.isInteger(s.number) || s.number < MIN_N || s.number > MAX_N) issues.push(`shape ${i}: number`);
    if (!LETTERS.includes(s.letter)) issues.push(`shape ${i}: letter`);
  }
  if (items.length !== spec.items) issues.push('item count');
  if (new Set(items.map((t) => t.shapeIndex)).size !== items.length) issues.push('two items share a target');
  const targetSet = new Set(items.map((t) => t.shapeIndex));
  let reversal = 0;
  let lookalike = 0;
  const perCell = Array(spec.cols * spec.rows).fill(0);
  for (const it of items) {
    const tc = shapes[it.shapeIndex];
    if (!tc || tc.kind !== it.kind || tc.number !== it.number || tc.letter !== it.letter || it.picture !== pic.index) {
      issues.push(`item ${it.index}: target shape`);
      continue;
    }
    if (it.choices.length !== 0 || it.answer !== -1) issues.push(`item ${it.index}: typed items carry no choices`);
    if (shapes.filter((c) => c.kind === it.kind && c.number === it.number).length !== 1) issues.push(`item ${it.index}: target not unique`);
    const onPic = shapes.map((c, i) => ({ i, cls: classify(it, c) })).filter((x) => x.cls !== null);
    if (onPic.length !== it.decoys.length || !onPic.every((x) => it.decoys.some((d) => d.shapeIndex === x.i && d.cls === x.cls)))
      issues.push(`item ${it.index}: uncontrolled trap`);
    const count = (cls: DecoyClass) => it.decoys.filter((d) => d.cls === cls).length;
    const ok = count('otherKind');
    if (ok < spec.group[0] - 1 || ok > spec.group[1] - 1) issues.push(`item ${it.index}: ${ok} other-kind traps`);
    if (count('reversal') > 1 || count('lookalike') > 1) issues.push(`item ${it.index}: two same-kind traps of a class`);
    for (const d of it.decoys) if (d.cls !== 'otherKind' && targetSet.has(d.shapeIndex)) issues.push(`item ${it.index}: a digit trap is another target`);
    reversal += count('reversal');
    lookalike += count('lookalike');
    const tl = [tc.letter, ...it.decoys.map((d) => shapes[d.shapeIndex]!.letter)];
    if (new Set(tl).size !== tl.length) issues.push(`item ${it.index}: trap shares a letter`);
    perCell[cellOf(spec, tc.cx, tc.cy)]++;
  }
  if (reversal !== spec.reversal) issues.push(`reversal traps ${reversal} ≠ ${spec.reversal}`);
  if (lookalike !== spec.lookalike) issues.push(`look-alike traps ${lookalike} ≠ ${spec.lookalike}`);
  if (perCell.some((n) => n > spec.maxPerCell)) issues.push('targets bunched in one cell');
  if (new Set(shapes.map((s) => s.letter)).size < spec.minLetters) issues.push('too few distinct letters');
  const roles = new Set([...targetSet, ...items.flatMap((it) => it.decoys.map((d) => d.shapeIndex))]);
  if (shapes.length - roles.size < spec.minFillers) issues.push('too few fillers');
  return issues;
}

/** Geometry of every shape and pair (the same rules at every layout, with its spec). */
export function checkGeometry(pic: Picture, spec: GeoSpec): string[] {
  const issues: string[] = [];
  const { shapes } = pic;
  // ── geometry: each shape ───────────────────────────────────────────────────
  const tilt = spec.tilt;
  for (const [i, s] of shapes.entries()) {
    const bb = bboxOf(s.poly);
    const r = s.kind === 'circle' ? s.s : 0;
    if (Math.min(bb.x0, s.cx - r) < MARGIN - EPS || Math.min(bb.y0, s.cy - r) < MARGIN - EPS || Math.max(bb.x1, s.cx + r) > pic.width - MARGIN + EPS || Math.max(bb.y1, s.cy + r) > pic.height - MARGIN + EPS)
      issues.push(`shape ${i}: off the picture`);
    // Size within the level's band of the fitted size.
    const f = s.s / (fitScale(s.kind, s.rot) * spec.nominal);
    if (f < spec.sizeMin - 1e-6 || f > spec.sizeMax + 1e-6) issues.push(`shape ${i}: size ${f.toFixed(3)}`);
    // Tilt within the level's limit and the per-kind caps.
    if (s.kind !== 'circle') {
      const a = Math.abs(tiltOf(s, 360));
      const sq = Math.abs(tiltOf(s, 90));
      const dm = Math.abs(tiltOf(s, 180));
      if (tilt === 'none' && s.rot !== 0) issues.push(`shape ${i}: tilted on an upright level`);
      if (typeof tilt === 'number' && a > tilt) issues.push(`shape ${i}: tilt ${a}`);
      if (s.kind === 'square' && sq > SQUARE_TILT_CAP) issues.push(`shape ${i}: square on its corner`);
      if (s.kind === 'diamond' && dm > spec.diamondCap) issues.push(`shape ${i}: diamond tilt`);
    }
    // Label: the full-width box inside its own outline, with the margin.
    if (s.label.w < (2 * 0.556 + 0.944) * FS - EPS) issues.push(`shape ${i}: label box too narrow`);
    if (boxInside(s.label, s) < OWN_MARGIN - 0.05) issues.push(`shape ${i}: label not inside`);
  }

  // ── geometry: pairs ────────────────────────────────────────────────────────
  const covered = shapes.map(() => 0);
  const overl: number[][] = shapes.map(() => []);
  const reach = Math.max(OTHER_CLEAR, SHAPE_GAP, LABEL_GAP, VERTEX_CLEAR) + 1;
  for (let i = 0; i < shapes.length; i++) {
    const a = shapes[i]!;
    const ab = bboxOf(a.poly);
    for (let j = i + 1; j < shapes.length; j++) {
      const b = shapes[j]!;
      if (bboxGap(ab, bboxOf(b.poly)) > reach) continue;
      if (boxRegionDist(a.label, b) < OTHER_CLEAR - EPS) issues.push(`label ${i} touches outline ${j}`);
      if (boxRegionDist(b.label, a) < OTHER_CLEAR - EPS) issues.push(`label ${j} touches outline ${i}`);
      if (boxBoxDist(a.label, b.label) < LABEL_GAP - EPS) issues.push(`labels ${i}/${j} too close`);
      const d = regionDist(a, b);
      if (d > 0) {
        if (d < SHAPE_GAP - EPS) issues.push(`outlines ${i}/${j} nearly touch`);
      } else {
        if (spec.maxOverlap <= 0) issues.push(`outlines ${i}/${j} overlap on a no-overlap level`);
        const inter = overlapArea(a, b);
        if (inter < MIN_OVERLAP * Math.min(shapeArea(a.kind, a.s), shapeArea(b.kind, b.s)) * 0.99) issues.push(`outlines ${i}/${j}: sliver overlap`);
        covered[i]! += inter;
        covered[j]! += inter;
        overl[i]!.push(j);
        overl[j]!.push(i);
      }
      if (spec.maxOverlap > 0) {
        if (cornersOf(a).some((p) => lineDist(p, b) < VERTEX_CLEAR - EPS)) issues.push(`corner of ${i} on outline ${j}`);
        if (cornersOf(b).some((p) => lineDist(p, a) < VERTEX_CLEAR - EPS)) issues.push(`corner of ${j} on outline ${i}`);
      }
    }
  }
  for (let i = 0; i < shapes.length; i++) {
    const s = shapes[i]!;
    if (covered[i]! / shapeArea(s.kind, s.s) > spec.maxOverlap + 0.01) issues.push(`shape ${i}: ${Math.round((covered[i]! / shapeArea(s.kind, s.s)) * 100)}% covered`);
    if (overl[i]!.length) {
      const others = overl[i]!.map((j) => ({ ...shapes[j]!, bbox: bboxOf(shapes[j]!.poly) }));
      if (clearOutlineShare(s, others) < MIN_CLEAR_OUTLINE - EPS) issues.push(`shape ${i}: outline mostly covered`);
    }
  }
  return issues;
}
/** Targets per 3×3 cell (for tests and the review). */
export function targetsPerCell(pic: Picture): number[] {
  const n = Array(9).fill(0);
  for (const it of pic.items) {
    const s = pic.shapes[it.shapeIndex]!;
    n[Math.min(2, Math.floor((s.cy / pic.height) * 3)) * 3 + Math.min(2, Math.floor((s.cx / pic.width) * 3))]++;
  }
  return n;
}

/**
 * Label font size in rendered px, mirroring the Runner's CSS: on a desktop
 * window the part is min(width − 48, WIDE_MAX) wide with the panel beside the
 * picture, and every level shares one px-per-unit scale; on a phone the
 * picture is drawn at PHONE_ZOOM_SCALE px per unit (it pans sideways).
 */
export function labelPx(viewW: number, viewH: number): number {
  if (viewW < 768) return FS * PHONE_ZOOM_SCALE;
  const col = Math.min(viewW - 48, WIDE_MAX) - PANEL_W - PANEL_GAP;
  return FS * Math.min(col / REF_W, (viewH - CHROME_H) / REF_H);
}

/** Rendered label px of a strip: on desktop it spans the part's width, min(viewW − 48, WIDE_MAX); on a phone it is drawn at PHONE_STRIP_SCALE and pans. */
export function stripLabelPx(viewW: number, level: Level): number {
  if (viewW < 768) return FS * PHONE_STRIP_SCALE;
  return (FS * Math.min(viewW - 48, WIDE_MAX)) / typedSpec('strip', level).width;
}

/** Vertical room the sheet's sticky picture pane leaves for the header and paddings. */
export const SHEET_CHROME_H = 130;
/** The sheet's px per unit never drops below this (13 px labels); above it, the picture fits the window height when it can. */
export const SHEET_MIN_SCALE = 13 / FS;

/**
 * Sheet px per unit, mirroring the TypedRunner's CSS: as large as the column
 * allows while the whole picture fits the window height, but never below
 * 13 px labels (the pane scrolls then). Phone: PHONE_SHEET_SCALE (pans).
 */
export function sheetScale(viewW: number, viewH: number, level: Level): number {
  if (viewW < 768) return PHONE_SHEET_SCALE;
  const spec = typedSpec('sheet', level);
  const col = Math.min(viewW - 48, WIDE_MAX) - SHEET_PANEL_W - PANEL_GAP;
  return Math.max(SHEET_MIN_SCALE, Math.min(col / spec.width, (viewH - SHEET_CHROME_H) / spec.height));
}

export const sheetLabelPx = (viewW: number, viewH: number, level: Level) => FS * sheetScale(viewW, viewH, level);
