import { describe, expect, it } from 'vitest';
import { seedCount } from '@/shared/testing/seeds';
import type { Pro1Level } from '@/pro1';
import { POSITIONS, POS_NORMAL, faceCorners, isCornerPattern, pkey, type Face } from '../generate/cube';
import { cellVertices, makeFolding } from '../generate/net';
import { K, generateItem } from '../generate/item';
import { makeFoldFrames } from '../render/FoldReplay';
import { inkShapes, localToScreen } from '../render/Ink';
import { anchorOnFace, CUBE_K, CUBE_VIEWBOX } from '../render/CubeDrawing';
import { NET_CELL, netAnchor } from '../render/NetDrawing';
import { project, type Pt } from '../render/camera';
import { netHighlight, optionLine, answerTip } from '../review';

const LEVEL_LIST: Pro1Level[] = ['easy', 'normal', 'hard'];

/** Every point the ink of a pattern passes through (fill vertices and line points), on screen. */
function inkPoints(corners: Pt[], anchor: number, pattern: Face['pattern']): string[] {
  const map = localToScreen(corners, anchor);
  const sh = inkShapes(pattern);
  return [...sh.fill, ...sh.lines]
    .flat()
    .map(([s, t]) => map(s, t).map((x) => x.toFixed(2)).join(','))
    .sort();
}

describe('review: the fold replay ends on the answer drawing', () => {
  it.each(LEVEL_LIST)('%s: same faces, same ink, same place (screen space)', (level) => {
    for (let s = 0; s < seedCount(12); s++) {
      const item = generateItem(level, 500 + s * 613, s % K);
      const ans = item.options[item.correctIndex]!;
      const end = makeFoldFrames(item).frameAt(1);
      POSITIONS.forEach((pos, i) => {
        const f = ans.view[i]!;
        const corners = faceCorners(POS_NORMAL[pos]).map(project);
        const want = inkPoints(corners, anchorOnFace(f), f.pattern);
        // The replay cell whose projected outline is this face.
        const key = (ps: Pt[]) => ps.map((p) => p.map((x) => x.toFixed(2)).join(',')).sort().join(' ');
        const cell = end.find((c) => c.front && key(c.pts) === key(corners));
        expect(cell, `${level} seed ${s} ${pos}`).toBeTruthy();
        const nc = item.layout.cells[cell!.cell]!;
        expect(nc.pattern).toBe(f.pattern);
        expect(inkPoints(cell!.pts, netAnchor(nc.pattern, nc.anchor), nc.pattern)).toEqual(want);
      });
    }
  });
});

describe('review: highlights and lines', () => {
  it.each(LEVEL_LIST)('%s: every option has a one-line Thai reason; deciding edges land on the net', (level) => {
    for (let s = 0; s < seedCount(15); s++) {
      const item = generateItem(level, 900 + s * 31, s % K);
      expect(answerTip(item)).toMatch(/ดูขอบ/);
      item.options.forEach((o, i) => {
        const line = optionLine(item, i);
        expect(line.length).toBeGreaterThan(8);
        expect(line).not.toMatch(/\n/);
        if (o.fault?.kind === 'turn' && isCornerPattern(o.view[o.fault.pos]!.pattern)) expect(line).toMatch(/มุม/);
        const hl = netHighlight(item, i);
        expect(hl.cells).toHaveLength(2);
        if (o.decider.edge) {
          // A cube edge is one fold line (2 sides) or two outline edges.
          expect(hl.segs).toHaveLength(2);
          const verts = cellVertices(item.layout, makeFolding(item.layout.cells));
          const want = o.decider.edge.map(pkey).sort().join('|');
          for (const [c, j] of hl.segs) expect([pkey(verts[c]![j]!), pkey(verts[c]![(j + 1) % 4]!)].sort().join('|')).toBe(want);
        }
      });
    }
  });
});

describe('readability at 390 px and on desktop (rendered px)', () => {
  // Option drawing heights from Board.tsx (phone / desktop) and the net's
  // max height; widths are the 2×2 grid cells at 390 px and 1400 px.
  const SIZES = [
    { name: 'phone', optH: 128, optW: 171, netMaxW: 342, netMaxH: 210 },
    { name: 'desktop', optH: 176, optW: 244, netMaxW: 496, netMaxH: 330 },
  ];

  it.each(SIZES)('$name: faces, corner patterns and net squares are large enough to read', ({ optH, optW, netMaxW, netMaxH }) => {
    const scale = Math.min(optH / CUBE_VIEWBOX.h, optW / CUBE_VIEWBOX.w) * CUBE_K; // px per cube unit
    for (const pos of POSITIONS) {
      const n = POS_NORMAL[pos];
      const cs = faceCorners(n).map((p) => project(p).map((x) => x * scale) as Pt);
      // Shortest projected edge of a visible face.
      for (let k = 0; k < 4; k++) {
        const a = cs[k]!;
        const b = cs[(k + 1) % 4]!;
        expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeGreaterThan(optH > 150 ? 55 : 40);
      }
      // A corner dot in neighbouring corners: centres ≥ 12 px apart, radius ≥ 4 px.
      const dots = [0, 1, 2, 3].map((k) => localToScreen(cs, k)(0.27, 0.27));
      for (let a = 0; a < 4; a++)
        for (let b = a + 1; b < 4; b++)
          expect(Math.hypot(dots[a]![0] - dots[b]![0], dots[a]![1] - dots[b]![1])).toBeGreaterThan(12);
      const m = localToScreen(cs, 0);
      const [x0, y0] = m(0.27, 0.27);
      const [x1, y1] = m(0.27 + 0.135, 0.27);
      const [x2, y2] = m(0.27, 0.27 + 0.135);
      expect(Math.min(Math.hypot(x1 - x0, y1 - y0), Math.hypot(x2 - x0, y2 - y0))).toBeGreaterThan(4);
    }
    // Net squares: the widest/tallest landscape nets are 5×2 and 4×3.
    for (const [cols, rows] of [
      [5, 2],
      [4, 3],
    ] as const) {
      const cell = Math.min(netMaxW / (cols * NET_CELL + 12), netMaxH / (rows * NET_CELL + 12)) * NET_CELL;
      expect(cell).toBeGreaterThan(55);
    }
  });
});
