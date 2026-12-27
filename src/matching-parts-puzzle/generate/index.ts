// Matching Parts — two-piece pool generator.
//
// Item: a convex lattice reference R, cut once along a bent lattice line into
// the real pieces A and B. The pool holds A, B and near-misses of them (n = 5
// or 6, shuffled, each turned). The task: pick the two pieces that rebuild R.
//
// Guarantees (all checked here, and again in the tests):
//  - exactly one pair of pool pieces tiles R (exact search, tiling.ts), and it
//    does so in exactly one way;
//  - every pool piece is visibly different from every other (turning allowed);
//  - total area never singles out the answer (some wrong pair is within 4 %);
//  - each real piece has near-miss siblings, built as a pair, a chain or a
//    star, so "the piece most like the others" is right only by chance;
//  - all pieces share one scale and one turn band.

import type { Difficulty, Polygon } from '../types';
import type { MatchItem, NearMissKind, NearMissOp, PoolPiece, Settings } from '../model';
import { GATE, LEVELS, type LevelSpec } from '../difficulty';
import { makeRng, type Rng } from '../../rotation-puzzle/generate/rng';
import { posePolygon } from './layout';
import { area, bbox, visiblyApart } from './poly';
import { piecesOk, sampleCut, sampleReference, splitByCut, type PieceShape } from './shape';
import { applyNearMiss, cutEdges, faultEdges } from './nearMiss';
import { canTile } from './tiling';

type Src = 'A' | 'B';

/** Cell padding around the largest turned piece, units. */
const CELL_PAD = 1.6;
/** Largest real-piece diameter that still fits the cell after a near-miss change. */
const CELL_FIT = GATE.maxCellSpan - CELL_PAD - 0.6;

function diameter(poly: Polygon): number {
  let d = 0;
  for (let i = 0; i < poly.length; i++)
    for (let j = i + 1; j < poly.length; j++) d = Math.max(d, Math.hypot(poly[i]!.x - poly[j]!.x, poly[i]!.y - poly[j]!.y));
  return d;
}
type Structure = 'pair' | 'chain' | 'star';
type FamilyPlan = { source: Src; structure: Structure; kinds: NearMissKind[] };
type Plan = { segments: number; families: FamilyPlan[] };

/** Draw the item's plan once, before any geometry retry, so retries never skew its mix. */
function drawPlan(level: Difficulty, rng: Rng): Plan {
  const spec = LEVELS[level];
  const big: Src = rng.bool() ? 'A' : 'B';
  const sizes: Record<Src, number> =
    spec.poolSize === 6 ? { A: 3, B: 3 } : { A: big === 'A' ? 3 : 2, B: big === 'B' ? 3 : 2 };
  for (let tries = 0; ; tries++) {
    let scaleUsed = false;
    const families: FamilyPlan[] = (['A', 'B'] as const).map((source) => {
      const structure: Structure = sizes[source] === 2 ? 'pair' : rng.bool(1 / 3) ? 'star' : 'chain';
      const kinds: NearMissKind[] = [];
      for (let k = 0; k < sizes[source] - 1; k++) {
        let kind = rng.pick(spec.kinds);
        for (let r = 0; r < 20; r++) {
          const bad =
            (kind === 'scale' && (scaleUsed || (structure === 'chain' && k === 0))) ||
            (kind === 'mirror' && kinds.includes('mirror'));
          if (!bad) break;
          kind = rng.pick(spec.kinds);
        }
        if (kind === 'scale') scaleUsed = true;
        kinds.push(kind);
      }
      return { source, structure, kinds };
    });
    const all = families.flatMap((f) => f.kinds);
    const ok =
      new Set(all).size >= 2 &&
      families.every((f) => !(f.kinds.filter((k) => k === 'mirror').length > 1)) &&
      families.every((f) => !(f.structure === 'chain' && f.kinds[0] === 'scale')) &&
      all.filter((k) => k === 'scale').length <= 1;
    if (ok || tries > 50) return { segments: rng.pick(spec.segments), families };
  }
}

type Draft = { shape: PieceShape; role: PoolPiece['role']; source: Src; ops: NearMissOp[] };

/** Re-index earlier ops after a flip (the flip reverses vertex order). */
function remapAfterMirror(ops: NearMissOp[], N: number): NearMissOp[] {
  return ops.map((o) => ({ ...o, vertices: o.vertices.map((v) => N - 1 - v) }));
}

function buildFamily(real: PieceShape, plan: FamilyPlan, rng: Rng, spec: LevelSpec): Draft[] | null {
  const src = plan.source;
  const out: Draft[] = [];
  const first = applyNearMiss(real, plan.kinds[0]!, rng, spec);
  if (!first) return null;
  out.push({ shape: first.shape, role: 'near-miss', source: src, ops: [first.op] });
  if (plan.structure === 'pair') return out;
  if (plan.structure === 'star') {
    // Prefer a different vertex; a one-bend cut may only offer the same one.
    const second =
      applyNearMiss(real, plan.kinds[1]!, rng, spec, first.op.vertices) ?? applyNearMiss(real, plan.kinds[1]!, rng, spec);
    if (!second) return null;
    out.push({ shape: second.shape, role: 'near-miss', source: src, ops: [second.op] });
    return out;
  }
  const second =
    applyNearMiss(first.shape, plan.kinds[1]!, rng, spec, first.op.vertices) ??
    applyNearMiss(first.shape, plan.kinds[1]!, rng, spec);
  if (!second) return null;
  const prev = second.op.kind === 'mirror' ? remapAfterMirror([first.op], real.poly.length) : [first.op];
  out.push({ shape: second.shape, role: 'near-miss', source: src, ops: [...prev, second.op] });
  return out;
}

function drawTurn(spec: LevelSpec, rng: Rng): number {
  const mag = spec.rotation[0] + (spec.rotation[1] - spec.rotation[0]) * rng.next();
  const sign = rng.bool() ? 1 : -1;
  return Math.round(sign * mag);
}

/** Centre that puts the turned piece's bounding box on (0, 0), and that box. */
function placeInCell(poly: Polygon, rotation: number) {
  const pose = posePolygon({ polygon: poly, displayRotation: rotation, displayCenter: { x: 0, y: 0 } });
  const b = bbox(pose);
  return { center: { x: -(b.minX + b.maxX) / 2, y: -(b.minY + b.maxY) / 2 }, w: b.w, h: b.h };
}

const PCT = (x: number) => `${Math.round(x * 100)}%`;

function clause(op: NearMissOp, spec: LevelSpec): string {
  switch (op.kind) {
    case 'cut-length':
      return op.sign > 0 ? 'รอยตัดช่วงหนึ่งยาวเกินไป' : 'รอยตัดช่วงหนึ่งสั้นเกินไป';
    case 'cut-angle':
      return 'มุมหักของรอยตัดเปลี่ยนไปโดยพื้นที่เท่าเดิม';
    case 'outline':
      return op.sign > 0 ? 'ขอบนอกด้านหนึ่งยาวเกินไป' : 'ขอบนอกด้านหนึ่งสั้นเกินไป';
    case 'mirror':
      return 'กลับด้านเป็นภาพกระจก';
    case 'scale':
      return `${op.sign > 0 ? 'ใหญ่' : 'เล็ก'}กว่าจริง ${PCT(spec.scaleErr)}`;
  }
}

/** Join the change clauses; the same change twice reads "… (2 จุด)". */
function clauses(ops: NearMissOp[], spec: LevelSpec): string {
  const counts = new Map<string, number>();
  for (const o of ops) {
    const c = clause(o, spec);
    counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return [...counts.entries()].map(([c, k]) => (k > 1 ? `${c} (${k} จุด)` : c)).join(' และ ');
}

function consequence(ops: NearMissOp[]): string {
  const kinds = new Set(ops.map((o) => o.kind));
  if (kinds.has('mirror')) return 'หมุนอย่างไรก็ประกบไม่ได้';
  if (kinds.has('scale')) return 'ประกบแล้วรอยตัดยาวไม่เท่ากัน';
  if (kinds.has('cut-length') || kinds.has('cut-angle')) return 'ประกบแล้วมีช่องว่างหรือซ้อนทับ';
  return 'รอยตัดรับกันได้ แต่รวมแล้วไม่ใช่รูปต้นแบบ';
}

function tryGenerate(level: Difficulty, seed: number, rng: Rng, plan: Plan): MatchItem | null {
  const spec = LEVELS[level];
  let R: Polygon | null = null;
  for (let i = 0; i < 60 && !R; i++) R = sampleReference(spec, rng);
  if (!R) return null;
  let pieces: [PieceShape, PieceShape] | null = null;
  let cutPath = null as null | MatchItem['cut'];
  for (let i = 0; i < 150 && !pieces; i++) {
    const cut = sampleCut(R, plan.segments, rng);
    if (!cut) continue;
    const [A, B] = splitByCut(R, cut);
    // Any turn of a piece must fit the shared cell (cheap bound: its diameter).
    if (diameter(A.poly) > CELL_FIT || diameter(B.poly) > CELL_FIT) continue;
    if (!piecesOk(R, A, B)) continue;
    pieces = [A, B];
    cutPath = cut.path;
  }
  if (!pieces || !cutPath) return null;
  const real: Record<Src, PieceShape> = { A: pieces[0], B: pieces[1] };

  const drafts: Draft[] = [
    { shape: real.A, role: 'A', source: 'A', ops: [] },
    { shape: real.B, role: 'B', source: 'B', ops: [] },
  ];
  // Build the planned families; if a change is impossible on one piece (e.g. a
  // flip of a nearly symmetric piece), try the plan with the sources swapped.
  // Both pieces are equally likely to be either source, so this adds no bias.
  let families: Draft[] | null = null;
  let used: FamilyPlan[] = plan.families;
  for (const swap of [false, true]) {
    const out: Draft[] = [];
    const plans = plan.families.map((f) => (swap ? { ...f, source: (f.source === 'A' ? 'B' : 'A') as Src } : f));
    for (const fam of plans) {
      const built = buildFamily(real[fam.source], fam, rng, spec);
      if (!built) break;
      out.push(...built);
    }
    if (out.length === spec.poolSize - 2) {
      families = out;
      used = plans;
      break;
    }
  }
  if (!families) return null;
  drafts.push(...families);

  // Turn every piece within the band; one shared cell size (cheap, so first).
  const turns = drafts.map(() => drawTurn(spec, rng));
  const cells = drafts.map((d, i) => placeInCell(d.shape.poly, turns[i]!));
  const cellSpan = Math.max(...cells.map((c) => Math.max(c.w, c.h))) + CELL_PAD;
  const refBox = bbox(R);
  if (cellSpan > GATE.maxCellSpan || Math.max(refBox.w, refBox.h) + CELL_PAD > GATE.maxCellSpan) return null;

  // Area is never the cue: some wrong pair adds up to within 4 % of the reference.
  const refArea = area(R);
  let decoy = false;
  for (let i = 0; i < drafts.length && !decoy; i++)
    for (let j = i + 1; j < drafts.length && !decoy; j++) {
      if (i === 0 && j === 1) continue;
      const sum = area(drafts[i]!.shape.poly) + area(drafts[j]!.shape.poly);
      if (Math.abs(sum - refArea) <= GATE.areaDecoyShare * refArea) decoy = true;
    }
  if (!decoy) return null;

  // Every piece visibly different from every other (turning allowed, flipping not).
  for (let i = 0; i < drafts.length; i++)
    for (let j = i + 1; j < drafts.length; j++)
      if (!visiblyApart(drafts[i]!.shape.poly, drafts[j]!.shape.poly, spec.minVisible)) return null;

  // Exactly one pair tiles the reference.
  for (let i = 0; i < drafts.length; i++)
    for (let j = i + 1; j < drafts.length; j++) {
      const isAnswer = i === 0 && j === 1;
      if (!isAnswer && canTile(drafts[i]!.shape.poly, drafts[j]!.shape.poly, R)) return null;
    }


  const order = rng.shuffle(drafts.map((_, i) => i));
  const posOf = (draftIdx: number) => order.indexOf(draftIdx);
  const numA = posOf(0) + 1;
  const numB = posOf(1) + 1;
  const pool: PoolPiece[] = order.map((di) => {
    const d = drafts[di]!;
    const isReal = d.role !== 'near-miss';
    const own = d.source === 'A' ? numA : numB;
    const partner = d.source === 'A' ? numB : numA;
    const reason = isReal
      ? `ชิ้นจริง — รอยตัดรับกับชิ้น ${partner} พอดี รวมกันได้รูปต้นแบบ`
      : `เหมือนชิ้น ${own} แต่${clauses(d.ops, spec)} — ${consequence(d.ops)}`;
    return {
      poly: d.shape.poly,
      role: d.role,
      source: d.source,
      ops: d.ops,
      rotation: turns[di]!,
      center: cells[di]!.center,
      highlight: isReal ? cutEdges(d.shape) : faultEdges(d.shape, d.ops),
      reason,
    };
  });
  const answer = [posOf(0), posOf(1)].sort((a, b) => a - b) as [number, number];

  return {
    id: `${level}-${seed}`,
    seed,
    difficulty: level,
    reference: R,
    cut: cutPath,
    pool,
    answer,
    cellSpan,
    families: used.map((f) => ({ source: f.source, size: f.kinds.length + 1, structure: f.structure })),
  };
}

export function generateItem(level: Difficulty, seed: number): MatchItem {
  let plan = drawPlan(level, makeRng(seed));
  for (let attempt = 1; attempt <= 1500; attempt++) {
    if (attempt % 250 === 0) plan = drawPlan(level, makeRng((seed ^ Math.imul(attempt, 0x85ebca6b)) >>> 0));
    const rng = makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const item = tryGenerate(level, seed, rng, plan);
    if (item) return item;
  }
  throw new Error(`matching-parts: could not build a ${level} item for seed ${seed}`);
}

export function generateSession(settings: Pick<Settings, 'count' | 'difficulty'>, seed: number): MatchItem[] {
  return Array.from({ length: settings.count }, (_, i) => generateItem(settings.difficulty, (seed + i * 997) >>> 0));
}

/** Anti-repeat signature: reference corner count, cut segments and the near-miss kinds. */
export function signatureOf(item: MatchItem): string {
  const kinds = item.pool.flatMap((p) => p.ops.map((o) => o.kind)).sort().join('+');
  return `${item.reference.length}:${item.cut.length - 1}:${kinds}`;
}

/** Is `pick` (any order) the answer? */
export function isAnswer(item: MatchItem, pick: readonly number[] | null | undefined): boolean {
  if (!pick || pick.length !== 2) return false;
  const [a, b] = [...pick].sort((x, y) => x - y);
  return a === item.answer[0] && b === item.answer[1];
}
