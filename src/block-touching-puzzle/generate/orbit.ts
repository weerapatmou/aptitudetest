// Review helpers: the contact list of a target, and the orbit camera of the
// 3D viewer.

import type { Brick, Camera, Puzzle } from '../types';
import { buildOccupancy, contactKind, contactsOf } from './geometry';
import { cameraBasis, deg } from './projection';
import { isHiddenFace } from './index';

export type ContactRow = {
  other: Brick;
  /** Where the other brick is, seen from the target. */
  kind: 'below' | 'above' | 'side';
  /** The shared face is turned away from the question's camera. */
  hidden: boolean;
};

/** Every brick the target touches, one row each, lettered ones first. */
export function contactRows(puzzle: Puzzle, target: Brick): ContactRow[] {
  const occ = buildOccupancy(puzzle.bricks);
  const basis = cameraBasis(puzzle.camera);
  const byId = new Map(puzzle.bricks.map((b) => [b.id, b]));
  const rows: ContactRow[] = [];
  for (const c of contactsOf(target, occ)) {
    if (rows.some((r) => r.other.id === c.other)) continue;
    rows.push({ other: byId.get(c.other)!, kind: contactKind(c.face), hidden: isHiddenFace(c.face, basis) });
  }
  const order = { below: 0, side: 1, above: 2 };
  return rows.sort(
    (a, b) =>
      order[a.kind] - order[b.kind] ||
      Number(b.other.target) - Number(a.other.target) ||
      a.other.label.localeCompare(b.other.label, undefined, { numeric: true }),
  );
}

export const KIND_TH: Record<ContactRow['kind'], string> = {
  below: 'รองอยู่ข้างล่าง',
  above: 'วางทับข้างบน',
  side: 'ชิดด้านข้าง',
};

/** The viewer starts at the question's own camera. */
export function initialOrbit(puzzle: Puzzle): Camera {
  return { ...puzzle.camera };
}

export const ORBIT_EL_MIN = deg(8);
export const ORBIT_EL_MAX = deg(84);

export function clampOrbit(cam: Camera): Camera {
  return { az: cam.az, el: Math.max(ORBIT_EL_MIN, Math.min(ORBIT_EL_MAX, cam.el)) };
}
