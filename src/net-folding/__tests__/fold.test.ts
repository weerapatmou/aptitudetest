import { describe, expect, it } from 'vitest';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import {
  CUBE_NETS,
  cellsOf,
  congruences,
  develop,
  foldFaces,
  foldNet,
  netFromCells,
  paintNet,
  polyominoKey,
  randomTree,
  transformCells,
} from '../geom/fold';
import { faceCenter, faceNormal, mirrorSolid, referenceSolid, rotateSolid } from '../geom/solids';
import { CUBE_ROTATIONS, dot, near } from '../geom/vec';
import { consistent, goodPose } from '../geom/view';
import { GLYPHS, rasterGlyph } from '../glyphs';
import { LEVELS } from '../difficulty';
import { paintedSolid } from '../generate';
import type { Net } from '../types';

const normalOf = (net: Net, i: number) => {
  const f = foldFaces(net, 1)[i]!;
  return faceNormal({ verts: f.verts });
};

describe('fold simulation', () => {
  it('the 11 cube nets are 11 different hexominoes and each folds into a closed cube', () => {
    const keys = new Set(CUBE_NETS.map((n) => polyominoKey(cellsOf(n.rows))));
    expect(keys.size).toBe(11);
    for (const def of CUBE_NETS) {
      for (let k = 0; k < 8; k++) {
        const cells = transformCells(cellsOf(def.rows), k);
        for (let root = 0; root < 6; root++) {
          const s = foldNet(netFromCells(cells, root, def.name));
          // six faces, six different outward directions, all axis-aligned unit squares
          const ns = s.faces.map((f) => faceNormal(f));
          for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) expect(near(ns[i]!, ns[j]!)).toBe(false);
          for (const f of s.faces) expect(Math.max(...faceCenter(f).map(Math.abs))).toBeCloseTo(0.5, 5);
        }
      }
    }
  });

  it('a known net gives the known adjacency (cross net)', () => {
    //  .#..      cells: 0=(1,0) 1=(0,1) 2=(1,1) 3=(2,1) 4=(3,1) 5=(1,2)
    //  ####
    //  .#..
    const net = netFromCells(cellsOf(['.#..', '####', '.#..']), 2, 'cross');
    // BFS from cell 2 — map back to cell positions through the polygons.
    const cellOf = (i: number) => {
      const p = net.faces[i]!.poly;
      const x = Math.min(...p.map((v) => v[0]));
      const y = -Math.max(...p.map((v) => v[1]));
      return `${x},${y}`;
    };
    const idx = (c: string) => net.faces.findIndex((_, i) => cellOf(i) === c);
    const opp = (a: string, b: string) => dot(normalOf(net, idx(a)), normalOf(net, idx(b)));
    expect(opp('1,0', '1,2')).toBeCloseTo(-1, 6); // top flap ↔ bottom flap
    expect(opp('0,1', '2,1')).toBeCloseTo(-1, 6); // left of centre ↔ right of centre
    expect(opp('1,1', '3,1')).toBeCloseTo(-1, 6); // centre ↔ far end
    expect(opp('1,0', '0,1')).toBeCloseTo(0, 6); // neighbours meet at 90°
    // the root stays flat, outside up
    expect(normalOf(net, idx('1,1'))).toEqual([0, 0, 1]);
  });

  it('a hexomino that is not a cube net does not close', () => {
    expect(() => foldNet(netFromCells(cellsOf(['######']), 0, 'line')), 'line').toThrow();
    expect(() => foldNet(netFromCells(cellsOf(['###', '#..', '#..', '#..']), 0, 'big-L')), 'L').toThrow();
  });

  it('half-folded faces stay rigid (fold is a rigid motion per face)', () => {
    const net = netFromCells(cellsOf(['#...', '####', '..#.']), 1, 'x');
    for (const f of [0.25, 0.5, 0.8]) {
      for (const face of foldFaces(net, f)) {
        const v = face.verts;
        for (let i = 0; i < 4; i++) {
          const a = v[i]!;
          const b = v[(i + 1) % 4]!;
          expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])).toBeCloseTo(1, 6);
        }
      }
    }
  });

  it('painting a net then folding it gives back the same solid, glyphs and directions included', () => {
    for (const kind of ['cube', 'box', 'prism'] as const) {
      for (let seed = 1; seed <= 12; seed++) {
        const rng = makeRng(seed * 31 + kind.length);
        const truth = paintedSolid(kind, LEVELS.hard, rng);
        let net: Net | null;
        if (kind === 'cube') {
          const def = CUBE_NETS[seed % 11]!;
          net = paintNet(netFromCells(transformCells(cellsOf(def.rows), seed % 8), seed % 6, def.name), truth, rng);
        } else {
          net = null;
          for (let t = 0; t < 40 && !net; t++) net = develop(truth, randomTree(truth, rng), 'tree');
        }
        expect(net).not.toBeNull();
        const folded = foldNet(net!);
        expect(congruences(folded, truth).length).toBeGreaterThan(0);
        // every readable pose of the truth is consistent with the folded net
        for (const R of CUBE_ROTATIONS) {
          if (!goodPose(rotateSolid(truth, R), 2)) continue;
          expect(consistent({ solid: truth, pose: R }, folded)).toBe(true);
        }
        // the mirrored arrangement is not
        const anyMirrorMatch = CUBE_ROTATIONS.filter((R) => goodPose(rotateSolid(truth, R), 3)).some((R) =>
          consistent({ solid: mirrorSolid(truth), pose: R }, folded),
        );
        expect(anyMirrorMatch).toBe(false);
      }
    }
  });

  it('box and prism geometry: symmetry counts', () => {
    expect(congruences(referenceSolid('cube'), referenceSolid('cube'))).toHaveLength(24);
    expect(congruences(referenceSolid('box'), referenceSolid('box'))).toHaveLength(8);
    expect(congruences(referenceSolid('prism'), referenceSolid('prism'))).toHaveLength(6);
  });
});

describe('glyphs', () => {
  const diff = (a: boolean[], b: boolean[]) => a.reduce((s, x, i) => s + (x !== b[i] ? 1 : 0), 0);
  it('no glyph looks the same after a quarter, half or three-quarter turn', () => {
    GLYPHS.forEach((_, i) => {
      const base = rasterGlyph(i, 0);
      const area = base.filter(Boolean).length;
      for (const q of [1, 2, 3]) expect(diff(base, rasterGlyph(i, q)) / area, `${GLYPHS[i]!.name} q${q}`).toBeGreaterThan(0.3);
    });
  });
  it('no two glyphs look alike in any turn', () => {
    for (let i = 0; i < GLYPHS.length; i++) {
      for (let j = i + 1; j < GLYPHS.length; j++) {
        const a = rasterGlyph(i, 0);
        const area = a.filter(Boolean).length;
        for (const q of [0, 1, 2, 3]) {
          expect(diff(a, rasterGlyph(j, q)) / area, `${GLYPHS[i]!.name} vs ${GLYPHS[j]!.name} q${q}`).toBeGreaterThan(0.25);
        }
      }
    }
  });
});
