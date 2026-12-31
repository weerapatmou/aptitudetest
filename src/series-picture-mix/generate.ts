// Series Picture, mixed sheet: 20 items, a mix of 5-frame sequences (the
// missing frame can be any of the 5) and 3×3 matrices. Each picture is one
// glyph (shape, fill, turn) plus a pip count and bold frame edges; in a
// sequence the glyph also sits on one of the 8 outer cells of a 3×3 grid.
// Every rule, picture and explanation here is our own.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';

export type Level = 'easy' | 'medium' | 'hard';
export const LEVELS: readonly Level[] = ['easy', 'medium', 'hard'];
export const QUESTION_COUNT = 20;
export const SEQ_COUNT = 12;
export const FRAMES = 5;
export const OPTION_COUNT = 4;

export type Shape = 'circle' | 'square' | 'diamond' | 'triangle' | 'crescent' | 'arrow';
export const SYMMETRIC: readonly Shape[] = ['circle', 'square', 'diamond'];
export const ASYMMETRIC: readonly Shape[] = ['triangle', 'crescent', 'arrow'];
export const SHAPES: readonly Shape[] = [...SYMMETRIC, ...ASYMMETRIC];
export type Fill = 'outline' | 'solid';

export type Pic = {
  /** Outer cell 0–7 clockwise from top-left (sequence pictures only; matrix tiles ignore it). */
  cell: number;
  shape: Shape;
  fill: Fill;
  /** Clockwise turn in degrees: 0, 90, 180 or 270. */
  rot: number;
  /** Pips, 0–6. */
  count: number;
  /** Bold edges as a bitmask: 1 top, 2 right, 4 bottom, 8 left. */
  edges: number;
};

export type Rule = 'position' | 'accel' | 'rotation' | 'shape' | 'fill' | 'count' | 'edges' | 'latin' | 'xor' | 'col-count' | 'col-rot';

export type SeriesItem = {
  kind: 'sequence' | 'matrix';
  /** 5 pictures (sequence) or 9 (matrix, row by row). The one at `missing` is hidden. */
  pics: Pic[];
  missing: number;
  options: Pic[];
  correct: number;
  rules: Rule[];
  /** Thai, one line per rule. */
  explain: string[];
};

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** What the picture looks like: turns a symmetric shape can't show are dropped. */
export function picKey(p: Pic, kind: 'sequence' | 'matrix'): string {
  const rot = p.shape === 'circle' ? 0 : p.shape === 'square' || p.shape === 'diamond' ? 0 : mod(p.rot, 360);
  return [kind === 'sequence' ? p.cell : '-', p.shape, p.fill, rot, p.count, p.edges].join('|');
}

const rotEdges = (e: number, k: number) => {
  let x = e;
  for (let i = 0; i < mod(k, 4); i++) x = ((x << 1) | (x >> 3)) & 15;
  return x;
};
const popcount = (e: number) => [1, 2, 4, 8].filter((b) => e & b).length;

const SHAPE_TH: Record<Shape, string> = {
  circle: 'วงกลม',
  square: 'สี่เหลี่ยม',
  diamond: 'ข้าวหลามตัด',
  triangle: 'สามเหลี่ยม',
  crescent: 'เสี้ยวพระจันทร์',
  arrow: 'ลูกศร',
};

// ---------- distractors ----------

/** One-attribute changes of the answer, active rules first, every one a different picture. */
function distractors(rng: Rng, ans: Pic, kind: 'sequence' | 'matrix', focus: (keyof Pic)[], seen: Pic[]): Pic[] {
  const all: (keyof Pic)[] = kind === 'sequence' ? ['cell', 'shape', 'fill', 'rot', 'count', 'edges'] : ['shape', 'fill', 'rot', 'count', 'edges'];
  const order = [...rng.shuffle([...focus]), ...rng.shuffle(all.filter((a) => !focus.includes(a)))];
  const keys = new Set([picKey(ans, kind)]);
  const out: Pic[] = [];
  const seenShapes = [...new Set(seen.map((p) => p.shape))];
  const tryAdd = (p: Pic) => {
    const k = picKey(p, kind);
    if (keys.has(k)) return false;
    keys.add(k);
    out.push(p);
    return true;
  };
  for (let pass = 0; pass < 6 && out.length < OPTION_COUNT - 1; pass++) {
    for (const a of order) {
      if (out.length >= OPTION_COUNT - 1) break;
      const p = { ...ans };
      if (a === 'cell') p.cell = mod(ans.cell + rng.pick([1, -1, 2, -2, 4]), 8);
      else if (a === 'shape') p.shape = rng.pick(seenShapes.length > 1 && pass < 2 ? seenShapes.filter((s) => s !== ans.shape) : SHAPES.filter((s) => s !== ans.shape));
      else if (a === 'fill') p.fill = ans.fill === 'solid' ? 'outline' : 'solid';
      else if (a === 'rot') p.rot = mod(ans.rot + rng.pick([90, 180, 270]), 360);
      else if (a === 'count') p.count = ans.count === 0 ? 1 : ans.count >= 6 ? 5 : ans.count + rng.pick([1, -1]);
      else if (a === 'edges') p.edges = ans.edges ^ rng.pick([1, 2, 4, 8]);
      tryAdd(p);
    }
  }
  return out;
}

function finish(rng: Rng, item: Omit<SeriesItem, 'options' | 'correct'>, focus: (keyof Pic)[], correctAt: number): SeriesItem {
  const ans = item.pics[item.missing]!;
  const seen = item.pics.filter((_, i) => i !== item.missing);
  const wrong = distractors(rng, ans, item.kind, focus, seen);
  const options = [...wrong];
  options.splice(correctAt, 0, ans);
  return { ...item, options, correct: correctAt };
}

// ---------- sequences ----------

type SeqLayer = 'position' | 'accel' | 'rotation' | 'shape' | 'fill' | 'count' | 'edges';

const SEQ_LAYERS: Record<Level, SeqLayer[][]> = {
  easy: [['position'], ['rotation'], ['shape'], ['count'], ['edges']],
  medium: [
    ['position', 'rotation'],
    ['position', 'fill'],
    ['position', 'count'],
    ['shape', 'count'],
    ['rotation', 'edges'],
    ['position', 'edges'],
    ['shape', 'fill'],
  ],
  hard: [
    ['accel', 'rotation', 'count'],
    ['accel', 'shape', 'edges'],
    ['position', 'rotation', 'fill'],
    ['position', 'shape', 'count'],
    ['accel', 'fill', 'edges'],
    ['rotation', 'count', 'edges'],
  ],
};

function sequence(rng: Rng, level: Level, missing: number, correctAt: number): SeriesItem {
  // A 3-shape cycle over 5 frames shows its middle frame's shape only once
  // (a b c a b), so hiding frame 3 would leave "a b ? a b" open to two answers.
  const layers = rng.pick(SEQ_LAYERS[level].filter((ls) => !(missing === 2 && ls.includes('shape'))));
  const has = (l: SeqLayer) => layers.includes(l);
  const explain: string[] = [];

  // position
  const cell0 = rng.int(0, 8);
  const dir = rng.bool() ? 1 : -1;
  const step = level === 'easy' ? 1 : rng.pick([1, 2]);
  const cellAt = (i: number) =>
    has('accel') ? mod(cell0 + dir * ((i * (i + 1)) / 2), 8) : has('position') ? mod(cell0 + dir * step * i, 8) : cell0;
  if (has('position')) explain.push(`ตำแหน่ง: รูปเลื่อน${dir > 0 ? 'ตามเข็ม' : 'ทวนเข็ม'}ไปตามขอบ ${step} ช่องต่อภาพ`);
  if (has('accel')) explain.push(`ตำแหน่งแบบเร่ง: รูปเลื่อน${dir > 0 ? 'ตามเข็ม' : 'ทวนเข็ม'} 1, 2, 3, 4 ช่อง ไกลขึ้นทุกภาพ`);

  // shape: a cycle of 3
  const cycle = rng.shuffle([...(has('rotation') ? ASYMMETRIC : SHAPES)]).slice(0, 3) as Shape[];
  const phase = rng.int(0, 3);
  const fixedShape = has('rotation') ? rng.pick(ASYMMETRIC) : rng.pick(SHAPES);
  const shapeAt = (i: number) => (has('shape') ? cycle[mod(i + phase, 3)]! : fixedShape);
  if (has('shape')) explain.push(`ลำดับรูปทรง: วน ${cycle.map((s) => SHAPE_TH[s]).join(' → ')}`);

  // rotation
  const rot0 = rng.int(0, 4) * 90;
  const rdir = rng.bool() ? 90 : -90;
  const rotAt = (i: number) => (has('rotation') ? mod(rot0 + rdir * i, 360) : rot0);
  if (has('rotation')) explain.push(`การหมุน: หมุน${rdir > 0 ? 'ตามเข็ม' : 'ทวนเข็ม'} 90° ต่อภาพ`);

  // fill
  const fill0: Fill = rng.bool() ? 'solid' : 'outline';
  const fillAt = (i: number): Fill => (has('fill') ? ((i % 2 === 0) === (fill0 === 'solid') ? 'solid' : 'outline') : fill0);
  if (has('fill')) explain.push('การเติมสี: ทึบกับโปร่งสลับกันทีละภาพ');

  // count
  const up = rng.bool();
  const c0 = up ? rng.int(0, 3) : rng.int(4, 7);
  const countAt = (i: number) => (has('count') ? (up ? Math.min(6, c0 + i) : Math.max(0, c0 - i)) : 0);
  if (has('count')) explain.push(`จำนวน: จุดตรงกลาง${up ? 'เพิ่ม' : 'ลด'}ทีละ 1`);

  // edges: a 1- or 2-edge pattern turning one side per picture
  const base = rng.pick([1, 3, 5]);
  const edir = rng.bool() ? 1 : -1;
  const edgesAt = (i: number) => (has('edges') ? rotEdges(base, edir * i) : 0);
  if (has('edges')) explain.push(`เส้นซ้อน: เส้นขอบหนาหมุน${edir > 0 ? 'ตามเข็ม' : 'ทวนเข็ม'}ทีละด้าน`);

  const pics: Pic[] = Array.from({ length: FRAMES }, (_, i) => ({
    cell: cellAt(i),
    shape: shapeAt(i),
    fill: fillAt(i),
    rot: rotAt(i),
    count: countAt(i),
    edges: edgesAt(i),
  }));
  const focusMap: Record<SeqLayer, keyof Pic> = { position: 'cell', accel: 'cell', rotation: 'rot', shape: 'shape', fill: 'fill', count: 'count', edges: 'edges' };
  return finish(rng, { kind: 'sequence', pics, missing, rules: layers, explain }, layers.map((l) => focusMap[l]), correctAt);
}

// ---------- matrices ----------

function latinSquare(rng: Rng): number[][] {
  const shift = rng.bool() ? 1 : 2;
  const rows = [0, 1, 2].map((r) => [0, 1, 2].map((c) => mod(c + shift * r, 3)));
  return rng.shuffle(rows);
}

function matrix(rng: Rng, level: Level, missing: number, correctAt: number): SeriesItem {
  const pics: Pic[] = [];
  const explain: string[] = [];
  let rules: Rule[];
  let focus: (keyof Pic)[];
  const blank = (): Pic => ({ cell: 0, shape: 'circle', fill: 'outline', rot: 0, count: 0, edges: 0 });

  if (level === 'easy') {
    const kind = rng.pick(['col-count', 'col-rot'] as const);
    const rowShapes = rng.shuffle([...(kind === 'col-rot' ? ASYMMETRIC : SHAPES)]).slice(0, 3) as Shape[];
    const fill: Fill = rng.bool() ? 'solid' : 'outline';
    const start = rng.int(1, 3);
    const rdir = rng.bool() ? 90 : -90;
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++)
        pics.push({ ...blank(), shape: rowShapes[r]!, fill, count: kind === 'col-count' ? start + c : 0, rot: kind === 'col-rot' ? mod(rdir * c, 360) : 0 });
    rules = [kind];
    focus = kind === 'col-count' ? ['count', 'shape'] : ['rot', 'shape'];
    explain.push('แต่ละแถวใช้รูปเดียวกัน');
    explain.push(kind === 'col-count' ? 'จำนวนจุดเพิ่มทีละ 1 จากซ้ายไปขวา' : `หมุน${rdir > 0 ? 'ตามเข็ม' : 'ทวนเข็ม'} 90° ทีละคอลัมน์`);
  } else if (level === 'medium') {
    const shapes = rng.shuffle([...SHAPES]).slice(0, 3) as Shape[];
    const L = latinSquare(rng);
    const second = rng.pick(['fill', 'count'] as const);
    const F = latinSquare(rng);
    const counts = rng.shuffle([1, 2, 3]);
    const fills: Fill[] = ['solid', 'outline', 'outline'];
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++)
        pics.push({
          ...blank(),
          shape: shapes[L[r]![c]!]!,
          fill: second === 'fill' ? fills[F[r]![c]!]! : 'outline',
          count: second === 'count' ? counts[c]! : 0,
        });
    rules = ['latin', second === 'fill' ? 'fill' : 'col-count'];
    focus = ['shape', second === 'fill' ? 'fill' : 'count'];
    explain.push(`Latin: ทุกแถวและทุกคอลัมน์มี ${shapes.map((s) => SHAPE_TH[s]).join(', ')} อย่างละ 1`);
    explain.push(second === 'fill' ? 'การเติมสี: ทุกแถวและคอลัมน์มีรูปทึบ 1 รูป' : 'จำนวน: คอลัมน์เดียวกันมีจุดเท่ากัน');
  } else {
    const shapes = rng.shuffle([...ASYMMETRIC]) as Shape[];
    const L = latinSquare(rng);
    const rdir = rng.bool() ? 90 : -90;
    for (let r = 0; r < 3; r++) {
      const a = rng.int(1, 16);
      let b = rng.int(1, 16);
      while (b === a) b = rng.int(1, 16);
      const row = [a, b, a ^ b];
      for (let c = 0; c < 3; c++)
        pics.push({ ...blank(), shape: shapes[L[r]![c]!]!, rot: mod(rdir * (r + c), 360), fill: 'outline', edges: row[c]! });
    }
    rules = ['latin', 'xor', 'rotation'];
    focus = ['edges', 'shape', 'rot'];
    explain.push('Latin: ทุกแถวและทุกคอลัมน์มีรูปทรงครบ 3 แบบ');
    explain.push('XOR: เส้นขอบในคอลัมน์ 3 = เส้นที่มีในคอลัมน์ 1 หรือ 2 อย่างใดอย่างหนึ่ง (มีทั้งคู่ให้ตัดทิ้ง)');
    explain.push(`การหมุน: หมุน${rdir > 0 ? 'ตามเข็ม' : 'ทวนเข็ม'} 90° ทุกครั้งที่ไปขวาหรือลง 1 ช่อง`);
  }
  return finish(rng, { kind: 'matrix', pics, missing, rules, explain }, focus, correctAt);
}

// ---------- sheet ----------

export function generateSheet(seed: number, level: Level, count = QUESTION_COUNT): SeriesItem[] {
  const rng = makeRng(seed);
  const seqN = Math.round((count * SEQ_COUNT) / QUESTION_COUNT);
  const kinds = rng.shuffle([...Array(seqN).fill('sequence'), ...Array(count - seqN).fill('matrix')] as ('sequence' | 'matrix')[]);
  // Answer letters balanced; missing frames spread over all 5 positions.
  const letters = rng.shuffle(Array.from({ length: count }, (_, i) => i % OPTION_COUNT));
  const seqMissing = rng.shuffle(Array.from({ length: seqN }, (_, i) => i % FRAMES));
  let s = 0;
  return kinds.map((k, i) => {
    if (k === 'sequence') return sequence(rng, level, seqMissing[s++]!, letters[i]!);
    // Matrices: usually the bottom-right tile, sometimes another one on Hard.
    const missing = level === 'hard' && rng.next() < 0.3 ? rng.int(0, 9) : 8;
    return matrix(rng, level, missing, letters[i]!);
  });
}

// ---------- independent checks (used by the tests) ----------

/** True when `p` fits the sequence's rules at position i, judged from the other frames only. */
export function fitsSequence(item: SeriesItem, p: Pic): boolean {
  const pics = item.pics.map((x, i) => (i === item.missing ? p : x));
  const r = item.rules;
  const cells = pics.map((x) => x.cell);
  const diffs = cells.slice(1).map((c, i) => mod(c - cells[i]!, 8));
  const okCell = r.includes('accel')
    ? diffs.every((d, i) => d === i + 1) || diffs.every((d, i) => d === mod(-(i + 1), 8))
    : r.includes('position')
      ? diffs.every((d) => d === diffs[0] && d !== 0)
      : cells.every((c) => c === cells[0]);
  const rots = pics.map((x) => x.rot);
  const rd = rots.slice(1).map((v, i) => mod(v - rots[i]!, 360));
  const okRot = r.includes('rotation') ? rd.every((d) => d === rd[0] && d !== 0 && d !== 180) : rots.every((v) => v === rots[0]);
  const shapes = pics.map((x) => x.shape);
  const okShape = r.includes('shape')
    ? new Set(shapes.slice(0, 3)).size === 3 && shapes.every((v, i) => i < 3 || v === shapes[i - 3])
    : shapes.every((v) => v === shapes[0]);
  const fills = pics.map((x) => x.fill);
  const okFill = r.includes('fill') ? fills.every((v, i) => i === 0 || v !== fills[i - 1]) : fills.every((v) => v === fills[0]);
  const counts = pics.map((x) => x.count);
  const cd = counts.slice(1).map((v, i) => v - counts[i]!);
  const okCount = r.includes('count') ? cd.every((d) => d === cd[0] && Math.abs(d) === 1) : counts.every((v) => v === counts[0]);
  const edges = pics.map((x) => x.edges);
  const okEdges = r.includes('edges')
    ? [1, -1].some((k) => edges.every((e, i) => i === 0 || e === rotEdges(edges[i - 1]!, k))) && popcount(edges[0]!) > 0
    : edges.every((v) => v === edges[0]);
  return okCell && okRot && okShape && okFill && okCount && okEdges;
}

/** True when `p` fits the matrix's rules in the missing tile. */
export function fitsMatrix(item: SeriesItem, p: Pic): boolean {
  const g = item.pics.map((x, i) => (i === item.missing ? p : x));
  const at = (r: number, c: number) => g[r * 3 + c]!;
  const rowsCols = [0, 1, 2].flatMap((i) => [[0, 1, 2].map((c) => at(i, c)), [0, 1, 2].map((r) => at(r, i))]);
  const r = item.rules;
  if (r.includes('col-count') && r.length === 1) {
    return [0, 1, 2].every((i) => {
      const row = [0, 1, 2].map((c) => at(i, c));
      return row.every((x) => x.shape === row[0]!.shape && x.fill === row[0]!.fill && x.rot === 0 && x.edges === 0) && row[1]!.count - row[0]!.count === 1 && row[2]!.count - row[1]!.count === 1;
    });
  }
  if (r.includes('col-rot')) {
    return [0, 1, 2].every((i) => {
      const row = [0, 1, 2].map((c) => at(i, c));
      const d1 = mod(row[1]!.rot - row[0]!.rot, 360);
      const d2 = mod(row[2]!.rot - row[1]!.rot, 360);
      return row.every((x) => x.shape === row[0]!.shape && x.fill === row[0]!.fill && x.count === 0 && x.edges === 0) && d1 === d2 && (d1 === 90 || d1 === 270);
    });
  }
  const latin = rowsCols.every((line) => new Set(line.map((x) => x.shape)).size === 3);
  if (!latin) return false;
  if (r.includes('fill')) return rowsCols.every((line) => line.filter((x) => x.fill === 'solid').length === 1) && g.every((x) => x.count === 0 && x.edges === 0 && x.rot === 0);
  if (r.includes('col-count'))
    return [0, 1, 2].every((c) => [0, 1, 2].every((rr) => at(rr, c).count === at(0, c).count)) && g.every((x) => x.fill === 'outline' && x.edges === 0 && x.rot === 0);
  // hard: xor + rotation
  const xor = [0, 1, 2].every((i) => (at(i, 0).edges ^ at(i, 1).edges) === at(i, 2).edges);
  const rd = mod(at(0, 1).rot - at(0, 0).rot, 360);
  const rot = (rd === 90 || rd === 270) && [0, 1, 2].every((rr) => [0, 1, 2].every((c) => at(rr, c).rot === mod(at(0, 0).rot + rd * (rr + c), 360)));
  return xor && rot && g.every((x) => x.fill === 'outline' && x.count === 0);
}
