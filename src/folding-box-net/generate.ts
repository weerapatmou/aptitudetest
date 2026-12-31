// Folding Box, cube → net: the drawing shows a painted cube (top, front and
// right faces); pick the one net of four that folds into it.
//
// Built on the Box Folding (net → cube) model, read-only:
// 1. Paint a net and fold it into the exact integer cube; choose a pose that
//    shows enough directional faces (the level's readability gate).
// 2. Each wrong option comes from a FAULTED cube: one visible face turned,
//    two visible faces swapped over their shared edge, a visible face
//    exchanged with the face opposite another visible face, or the mirror cube.
// 3. Every option (answer included) is re-painted onto a net shape from a
//    random rotation of its cube, so the four nets never line up cell by cell
//    and comparing them with each other gives the answer away.
// 4. Proof: fold every option net and test it against the drawing under all
//    24 rotations. Exactly one fits.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import type { M3 } from '@/net-folding/geom/vec';
import { LEVELS } from '@/pro1-box-folding/difficulty';
import { answerSlots, blankCount, derive, dirCount, paintLayout } from '@/pro1-box-folding/generate/item';
import {
  MIRROR_X,
  POSITIONS,
  POS_NORMAL,
  ROTATIONS,
  apply,
  faceAt,
  faceKey,
  isDirectional,
  matchingRotations,
  neg,
  pcross,
  peq,
  quarterTurn,
  transformCube,
  transformFace,
  transposeM,
  turnFace,
  turnVisible,
  viewOf,
  type Cube,
  type Face,
  type P3,
  type View,
} from '@/pro1-box-folding/generate/cube';
import {
  NET_SHAPES,
  anchorCount,
  cellNormals,
  cellVertices,
  featureCornerIdx,
  foldToCube,
  landscapeSyms,
  makeFolding,
  shapeCells,
  type NetLayout,
} from '@/pro1-box-folding/generate/net';
import type { Pro1Level } from '@/pro1';

export type Level = Pro1Level;
export const LEVEL_IDS: Level[] = ['easy', 'normal', 'hard'];
export const LEVEL_LABEL: Record<Level, string> = { easy: 'Easy', normal: 'Medium', hard: 'Hard' };
export const ITEM_COUNT = 20;
export const K = 4;

/** What makes a wrong net wrong (in the cube's own frame, faces by normal). */
export type NetFault =
  | { kind: 'turn'; face: P3; quarters: 1 | 2 | 3 }
  | { kind: 'swap'; faces: [P3, P3] }
  | { kind: 'opposite'; face: P3; with: P3 }
  | { kind: 'mirror' };

export type NetOption = { layout: NetLayout; fault: NetFault | null };

export type NetItem = {
  id: string;
  level: Level;
  /** The true cube (frame of the source net). */
  cube: Cube;
  /** Pose of the true cube in the drawing. */
  pose: M3;
  view: View;
  options: NetOption[];
  correctIndex: number;
};

/**
 * Per level:
 * | Level  | Net shapes                       | Wrong nets                                           |
 * |--------|----------------------------------|------------------------------------------------------|
 * | Easy   | one 1-4-1 shape for all options  | faces that should touch end up opposite, a face      |
 * |        |                                  | turned 180°, two faces swapped                       |
 * | Medium | any of the 11, per option        | a face turned 90/180/270°, a swap, the mirror cube   |
 * | Hard   | 4 different shapes               | only a face turned ±90° (3 directional faces shown)  |
 */
const RECIPES: Record<Level, NetFault['kind'][][]> = {
  easy: [['opposite', 'turn', 'swap']],
  normal: [
    ['turn', 'swap', 'mirror'],
    ['turn', 'turn', 'mirror'],
    ['turn', 'turn', 'swap'],
  ],
  hard: [['turn', 'turn', 'turn'], ['turn', 'turn', 'swap']],
};

export const LEVEL_HINT: Record<Level, string> = {
  easy: 'รูปคลี่แบบเดียวกันทั้ง 4 ตัวเลือก · ตัวลวงดูง่าย เช่น สองหน้าที่ควรติดกันไปอยู่ตรงข้ามกัน หรือลายกลับหัว',
  normal: 'รูปคลี่ต่างแบบกันได้ · ตัวลวง: ลายหมุนผิด สองหน้าสลับที่ หรือภาพสะท้อนกระจก',
  hard: 'รูปคลี่ 4 แบบไม่ซ้ำกัน หน้าที่เห็นมีทิศทั้ง 3 หน้า · ตัวลวงต่างกันแค่ลายหมุนผิด 90°',
};

const visibleNormals = (q: M3): P3[] => POSITIONS.map((p) => apply(transposeM(q), POS_NORMAL[p]));

const replaceFaces = (cube: Cube, faces: Face[]): Cube =>
  cube.map((f) => faces.find((g) => peq(g.n, f.n)) ?? f);

// ── faulted cubes ───────────────────────────────────────────────────────────

function faulted(kind: NetFault['kind'], cube: Cube, q: M3, level: Level, rng: Rng): { cube: Cube; fault: NetFault } | null {
  const vis = rng.shuffle(visibleNormals(q));
  if (kind === 'mirror') return { cube: transformCube(cube, MIRROR_X), fault: { kind: 'mirror' } };
  if (kind === 'turn') {
    const quarters = LEVELS[level].turnQuarters;
    const choices: [Face, 1 | 2 | 3][] = [];
    for (const n of vis) {
      const f = faceAt(cube, n);
      if (!isDirectional(f.pattern)) continue;
      for (const k of quarters) if (turnVisible(f, k)) choices.push([f, k]);
    }
    if (!choices.length) return null;
    const [f, k] = rng.pick(choices);
    return { cube: replaceFaces(cube, [turnFace(f, k)]), fault: { kind: 'turn', face: f.n, quarters: k } };
  }
  if (kind === 'swap') {
    for (let i = 0; i < 3; i++)
      for (let j = i + 1; j < 3; j++) {
        const a = faceAt(cube, vis[i]!);
        const b = faceAt(cube, vis[j]!);
        if (a.pattern === b.pattern) continue;
        // Fold each face over the shared edge onto the other's place.
        const R = quarterTurn(pcross(a.n, b.n));
        return {
          cube: replaceFaces(cube, [transformFace(a, R), transformFace(b, transposeM(R))]),
          fault: { kind: 'swap', faces: [a.n, b.n] },
        };
      }
    return null;
  }
  // opposite: visible face x trades places with the face opposite visible face y,
  // so x ends up opposite y although the drawing shows them side by side.
  for (const nx of vis)
    for (const ny of vis) {
      if (peq(nx, ny)) continue;
      const fx = faceAt(cube, nx);
      const h = faceAt(cube, neg(ny));
      if (h.pattern === fx.pattern) continue;
      const R = quarterTurn(pcross(neg(ny), nx));
      return {
        cube: replaceFaces(cube, [transformFace(h, R), transformFace(fx, transposeM(R))]),
        fault: { kind: 'opposite', face: nx, with: ny },
      };
    }
  return null;
}

// ── painting a cube onto a net shape ────────────────────────────────────────

/** Paint `cube` (after rotation R) onto net shape `name` / symmetry `sym`. */
export function paintNet(cube: Cube, name: string, sym: number, R: M3): NetLayout {
  const def = NET_SHAPES.find((n) => n.name === name);
  if (!def) throw new Error(`unknown net ${name}`);
  const grid = shapeCells(name, sym);
  const blank: NetLayout = {
    name,
    family: def.family,
    cols: Math.max(...grid.map((g) => g[0])) + 1,
    rows: Math.max(...grid.map((g) => g[1])) + 1,
    cells: grid.map(([c, r]) => ({ c, r, pattern: 'blank' as const, anchor: 0 })),
  };
  const verts = cellVertices(blank, makeFolding(blank.cells));
  const normals = cellNormals(verts);
  const rc = transformCube(cube, R);
  const cells = blank.cells.map((cell, i) => {
    const face = faceAt(rc, normals[i]!);
    const want = faceKey(face);
    for (let a = 0; a < anchorCount(face.pattern); a++) {
      const feat = featureCornerIdx(face.pattern, a).map((j) => verts[i]![j]!);
      if (faceKey({ n: normals[i]!, pattern: face.pattern, feat }) === want) return { ...cell, pattern: face.pattern, anchor: a };
    }
    throw new Error('no anchor paints this face');
  });
  return { ...blank, cells };
}

export const layoutKey = (l: NetLayout) =>
  l.cells
    .map((c) => `${c.c},${c.r}:${c.pattern}${anchorCount(c.pattern) > 1 ? `@${c.anchor}` : ''}`)
    .sort()
    .join(';');

/** Does this net fold into a cube that the drawing could show? */
export const netFits = (layout: NetLayout, view: View) => matchingRotations(view, foldToCube(layout)).length > 0;

function shapesFor(level: Level, source: NetLayout, rng: Rng): { name: string; sym: number }[] {
  if (level === 'easy') {
    const syms = landscapeSyms(source.name);
    const sym = rng.pick(syms);
    return Array.from({ length: K }, () => ({ name: source.name, sym }));
  }
  const pool = rng.shuffle(NET_SHAPES.slice());
  const pick = (i: number) => (level === 'hard' ? pool[i]! : rng.pick(NET_SHAPES));
  return Array.from({ length: K }, (_, i) => {
    const def = pick(i);
    return { name: def.name, sym: rng.pick(landscapeSyms(def.name)) };
  });
}

// ── the item ────────────────────────────────────────────────────────────────

const MAX_ATTEMPTS = 400;

export function tryItem(level: Level, rng: Rng, correctIndex: number, id: string): NetItem | null {
  const spec = LEVELS[level];
  const source = paintLayout(spec, rng);
  const cube = foldToCube(source, makeFolding(source.cells));

  const pose = rng.shuffle(ROTATIONS.slice()).find((q) => {
    const v = viewOf(cube, q);
    return blankCount(v) <= 1 && dirCount(v) >= spec.minDirVisible;
  });
  if (!pose) return null;
  const view = viewOf(cube, pose);

  const sources: { cube: Cube; fault: NetFault | null }[] = [];
  for (const kind of rng.pick(RECIPES[level])) {
    const d = faulted(kind, cube, pose, level, rng);
    if (!d) return null;
    sources.push(d);
  }
  const wrong = rng.shuffle(sources);
  const ordered: { cube: Cube; fault: NetFault | null }[] = [];
  for (let i = 0, j = 0; i < K; i++) ordered.push(i === correctIndex ? { cube, fault: null } : wrong[j++]!);

  const shapes = shapesFor(level, source, rng);
  const options: NetOption[] = ordered.map((o, i) => ({
    layout: paintNet(o.cube, shapes[i]!.name, shapes[i]!.sym, rng.pick(ROTATIONS)),
    fault: o.fault,
  }));

  // Distinct drawings, and exactly one net folds into the cube in the picture.
  if (new Set(options.map((o) => layoutKey(o.layout))).size !== K) return null;
  const fits = options.map((o) => netFits(o.layout, view));
  if (fits.filter(Boolean).length !== 1 || !fits[correctIndex]) return null;

  return { id, level, cube, pose, view, options, correctIndex };
}

export function generateItem(level: Level, seed: number, correctIndex: number, id = `fbn-${level}-${seed}`): NetItem {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const item = tryItem(level, rng, correctIndex, id);
    if (item) return item;
  }
  throw new Error(`folding box net: no valid ${level} item for seed ${seed}`);
}

export function generateSession(level: Level, seed: number, count = ITEM_COUNT): NetItem[] {
  const slots = answerSlots(count, derive(seed, 4242));
  return Array.from({ length: count }, (_, i) =>
    generateItem(level, (seed + Math.imul(i + 1, 0x2c1b3c6d)) >>> 0, slots[i]!, `fbn-${level}-${seed}-${i}`),
  );
}

/** Pose that turns the folded answer net into the drawing (for the fold replay). */
export function answerNetPose(item: NetItem): M3 {
  const layout = item.options[item.correctIndex]!.layout;
  return matchingRotations(item.view, foldToCube(layout))[0]!;
}

export const faultText = (f: NetFault | null): string => {
  if (!f) return 'ถูก: พับแล้วได้ลูกบาศก์ตามภาพ';
  switch (f.kind) {
    case 'turn':
      return `ลายหน้าหนึ่งหมุนผิด ${f.quarters === 2 ? '180°' : '90°'}`;
    case 'swap':
      return 'สองหน้าที่เห็นสลับที่กัน';
    case 'opposite':
      return 'สองหน้าที่ภาพแสดงว่าติดกัน ในรูปคลี่ไปอยู่ตรงข้ามกัน';
    case 'mirror':
      return 'เป็นภาพสะท้อนกระจกของลูกบาศก์';
  }
};

