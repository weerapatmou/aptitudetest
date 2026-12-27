// The one-detail changes a distractor may carry. Each generator lists
// candidate glyphs that differ from the model in exactly one recorded way,
// with a Thai sentence for the review. Whether a candidate is usable (its
// size in the level's band, readable, distinct) is decided by the caller on
// the verification raster.

import type { Rng } from '@/rotation-puzzle/generate/rng';
import type { ChangeKind, El, Glyph } from '../types';
import { elBox, insideEl } from './shapes';
import { MARGIN, inBounds, snap } from './model';

/** `text` is built only for the candidates that are kept (it is the costly part). */
export type Candidate = {
  glyph: Glyph;
  kind: ChangeKind;
  target: number;
  text: () => string;
  /** Which way the change goes: 'x+' / 'x-' / 'y+' / 'y-' (shift), '+' / '-' (size, count), 'cw' / 'ccw' (turn). */
  sense?: string;
};

// ── Thai names for the review ────────────────────────────────────────────────

function isSquare(e: El): boolean {
  return Math.abs(e.w - e.h) < 1e-9;
}

/** Notch when the hole reaches past the body's edge, hole when it sits inside. */
export function isNotch(hole: El, body: El): boolean {
  const b = elBox(hole);
  const pts: [number, number][] = [
    [b[0], b[1]],
    [b[2], b[1]],
    [b[0], b[3]],
    [b[2], b[3]],
    [(b[0] + b[2]) / 2, b[1]],
    [(b[0] + b[2]) / 2, b[3]],
    [b[0], (b[1] + b[3]) / 2],
    [b[2], (b[1] + b[3]) / 2],
  ];
  return pts.some(([x, y]) => !insideEl(body, x, y));
}

export function nameOf(e: El, body?: El): string {
  if (e.role === 'body') return 'ตัวรูปหลัก';
  if (!e.ink) {
    const notch = body ? isNotch(e, body) : false;
    const base = notch ? 'รอยบาก' : 'รู';
    switch (e.kind) {
      case 'disc':
        return `${base}วงกลม`;
      case 'rect':
        return isSquare(e) ? `${base}สี่เหลี่ยม` : notch ? 'ร่องบาก' : 'ช่องยาว';
      case 'tri':
      case 'rtri':
        return `${base}สามเหลี่ยม`;
      case 'group':
        return e.sub === 'disc' ? 'แถวรูกลม' : 'แถวช่องสี่เหลี่ยม';
      default:
        return base;
    }
  }
  switch (e.kind) {
    case 'disc':
      return 'จุดกลมทึบ';
    case 'rect':
      return isSquare(e) ? 'สี่เหลี่ยมเล็กทึบ' : 'แท่ง';
    case 'tri':
      return 'สามเหลี่ยม';
    case 'rtri':
      return 'สามเหลี่ยมมุมฉาก';
    case 'ring':
      return 'วงแหวน';
    case 'arc':
      return 'ส่วนโค้ง';
    case 'half':
      return 'ครึ่งวงกลม';
    case 'trap':
      return 'คางหมู';
    case 'group':
      return e.sub === 'disc' ? 'แถวจุด' : 'แถวขีด';
    default:
      return 'ส่วนประกอบ';
  }
}

const centre = (e: El): [number, number] => {
  const b = elBox(e);
  return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
};

/** " ด้านขวาบน" etc., relative to the body's centre. */
export function whereOf(e: El, body: El): string {
  if (e.role === 'body') return '';
  const [x, y] = centre(e);
  const dx = x - body.cx;
  const dy = y - body.cy;
  const h = Math.abs(dx) >= 0.75 ? (dx < 0 ? 'ซ้าย' : 'ขวา') : '';
  const v = Math.abs(dy) >= 0.75 ? (dy < 0 ? 'บน' : 'ล่าง') : '';
  if (h && v) {
    const r = Math.abs(dx) / Math.abs(dy);
    if (r > 2.2) return ` ด้าน${h}`;
    if (r < 0.45) return ` ด้าน${v}`;
    return ` มุม${h}${v}`;
  }
  if (h) return ` ด้าน${h}`;
  if (v) return ` ด้าน${v}`;
  return ' ตรงกลาง';
}

// ── helpers ──────────────────────────────────────────────────────────────────

const bodyOf = (g: Glyph): El => g.els.find((e) => e.role === 'body')!;

function replace(g: Glyph, i: number, e: El | null): Glyph {
  const els = g.els.slice();
  if (e) els[i] = e;
  else els.splice(i, 1);
  return { ...g, els };
}

/** Insert a new ink part before the holes, so holes stay holes. */
function insertPart(g: Glyph, e: El): Glyph {
  const firstHole = g.els.findIndex((x) => !x.ink);
  const els = g.els.slice();
  els.splice(firstHole < 0 ? els.length : firstHole, 0, e);
  return { ...g, els };
}

const nextId = (g: Glyph) => Math.max(...g.els.map((e) => e.id)) + 1;

function boxGap(a: El, b: El, gap: number): boolean {
  const p = elBox(a);
  const q = elBox(b);
  return !(p[0] < q[2] + gap && q[0] < p[2] + gap && p[1] < q[3] + gap && q[1] < p[3] + gap);
}

const DIRS: { dx: number; dy: number; word: string }[] = [
  { dx: -1, dy: 0, word: 'ไปทางซ้าย' },
  { dx: 1, dy: 0, word: 'ไปทางขวา' },
  { dx: 0, dy: -1, word: 'ขึ้น' },
  { dx: 0, dy: 1, word: 'ลง' },
];

// ── the changes ──────────────────────────────────────────────────────────────

function mirror(g: Glyph): Candidate[] {
  const body = bodyOf(g);
  const out: Candidate[] = [{ glyph: { ...g, mirror: true }, kind: 'mirror', target: -1, text: () => 'ทั้งรูปกลับซ้าย–ขวา (เป็นภาพสะท้อนในกระจก)' }];
  g.els.forEach((e, i) => {
    if (e.kind === 'rtri')
      out.push({
        glyph: replace(g, i, { ...e, flip: !e.flip }),
        kind: 'mirror',
        target: e.id,
        text: () => `${nameOf(e, body)}${whereOf(e, body)} กลับด้าน (ภาพสะท้อน)`,
      });
  });
  return out;
}

function remove(g: Glyph): Candidate[] {
  const body = bodyOf(g);
  return g.els.flatMap((e, i) =>
    e.role === 'part' ? [{ glyph: replace(g, i, null), kind: 'remove' as const, target: e.id, text: () => `${nameOf(e, body)}${whereOf(e, body)} หายไป` }] : [],
  );
}

function add(g: Glyph, rng: Rng): Candidate[] {
  const body = bodyOf(g);
  const out: Candidate[] = [];
  for (let k = 0; k < 10; k++) {
    const kind = rng.pick(['disc', 'disc', 'rect', 'tri'] as const);
    const w = rng.pick([1.5, 2, 2.5, 3]);
    const a = rng.range(0, Math.PI * 2);
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    let t = 0;
    while (t < 9 && insideEl(body, body.cx + ux * t, body.cy + uy * t)) t += 0.1;
    const cx = snap(body.cx + ux * (t + rng.range(0, w * 0.4)));
    const cy = snap(body.cy + uy * (t + rng.range(0, w * 0.4)));
    const rot = Math.abs(ux) > Math.abs(uy) ? (ux > 0 ? 1 : 3) : uy > 0 ? 2 : 0;
    const e: El = { id: nextId(g), role: 'part', kind, cx, cy, w, h: w, rot: kind === 'tri' ? rot : 0, ink: true };
    if (!inBounds(e, MARGIN)) continue;
    if (!g.els.every((x) => x.role === 'body' || boxGap(e, x, 0.5))) continue;
    const glyph = insertPart(g, e);
    out.push({ glyph, kind: 'add', target: e.id, text: () => `มี${nameOf(e, body)}เกินมา${whereOf(e, body)}` });
  }
  return out;
}

function fill(g: Glyph): Candidate[] {
  const body = bodyOf(g);
  return g.els.flatMap((e, i) =>
    e.role === 'hole' ? [{ glyph: replace(g, i, null), kind: 'fill' as const, target: e.id, text: () => `${nameOf(e, body)}${whereOf(e, body)} ถูกถมจนทึบ` }] : [],
  );
}

function hollow(g: Glyph, rng: Rng): Candidate[] {
  const body = bodyOf(g);
  const out: Candidate[] = [];
  g.els.forEach((e, i) => {
    if (e.role === 'part' && e.kind === 'disc' && e.w >= 2.5)
      out.push({
        glyph: replace(g, i, { ...e, kind: 'ring', t: e.w >= 3 ? 1 : 0.75 }),
        kind: 'hollow',
        target: e.id,
        text: () => `${nameOf(e, body)}${whereOf(e, body)} กลายเป็นวงกลวง`,
      });
  });
  // A new hole punched into the body.
  const b = elBox(body);
  for (let k = 0; k < 8; k++) {
    const w = rng.pick([1.5, 2, 2.5]);
    const kind = rng.pick(['disc', 'rect'] as const);
    const e: El = {
      id: nextId(g),
      role: 'hole',
      kind,
      cx: snap(rng.range(b[0] + 1.5, b[2] - 1.5)),
      cy: snap(rng.range(b[1] + 1.5, b[3] - 1.5)),
      w,
      h: w,
      rot: 0,
      ink: false,
    };
    if (!g.els.every((x) => x.role === 'body' || boxGap(e, x, 0.75))) continue;
    if (isNotch(e, body)) continue;
    out.push({ glyph: { ...g, els: [...g.els, e] }, kind: 'hollow', target: e.id, text: () => `มี${nameOf(e, body)}เพิ่มขึ้น${whereOf(e, body)}` });
  }
  return out;
}

function shift(g: Glyph): Candidate[] {
  const body = bodyOf(g);
  const out: Candidate[] = [];
  g.els.forEach((e, i) => {
    if (e.role === 'body') return;
    for (const d of DIRS) {
      const m = { ...e, cx: e.cx + d.dx, cy: e.cy + d.dy };
      if (!inBounds(m, MARGIN)) continue;
      out.push({
        glyph: replace(g, i, m),
        kind: 'shift',
        target: e.id,
        sense: d.dx ? (d.dx > 0 ? 'x+' : 'x-') : d.dy > 0 ? 'y+' : 'y-',
        text: () => `${nameOf(e, body)}${whereOf(e, body)} เลื่อน${d.word} 1 ช่อง`,
      });
    }
  });
  return out;
}

function swap(g: Glyph): Candidate[] {
  const body = bodyOf(g);
  const out: Candidate[] = [];
  g.els.forEach((e, i) => {
    if (e.role === 'body') return;
    let m: El | null = null;
    if (e.kind === 'disc') m = { ...e, kind: 'rect' };
    else if (e.kind === 'rect' && isSquare(e)) m = { ...e, kind: 'disc' };
    else if (e.kind === 'tri') m = { ...e, kind: 'rtri' };
    else if (e.kind === 'rtri') m = { ...e, kind: 'tri', flip: false };
    else if (e.kind === 'group') m = { ...e, sub: e.sub === 'disc' ? 'rect' : 'disc', sh: e.sub === 'disc' ? e.sh : e.sw };
    if (!m) return;
    out.push({
      glyph: replace(g, i, m),
      kind: 'swap',
      target: e.id,
      text: () => `${nameOf(e, body)}${whereOf(e, body)} เปลี่ยนเป็น${nameOf(m, body)}`,
    });
  });
  return out;
}

function resize(g: Glyph): Candidate[] {
  const body = bodyOf(g);
  const out: Candidate[] = [];
  g.els.forEach((e, i) => {
    const variants: { m: El; bigger: boolean }[] = [];
    if (e.role === 'body') {
      if (e.kind === 'disc') for (const d of [-1, 1]) variants.push({ m: { ...e, w: e.w + d, h: e.h + d }, bigger: d > 0 });
      else if (e.kind === 'half') for (const d of [-1, 1]) variants.push({ m: { ...e, w: e.w + d, h: (e.w + d) / 2 }, bigger: d > 0 });
      else for (const d of [-1, 1]) {
        variants.push({ m: { ...e, w: e.w + d }, bigger: d > 0 });
        variants.push({ m: { ...e, h: e.h + d }, bigger: d > 0 });
      }
    } else if (e.kind === 'group') {
      for (const d of [-0.25, 0.25, 0.5]) {
        const sw = (e.sw ?? 1) + d;
        if (sw < 0.75 || sw >= (e.gap ?? 2) - 0.5) continue;
        variants.push({ m: { ...e, sw, sh: e.sub === 'disc' ? sw : e.sh }, bigger: d > 0 });
      }
    } else if (e.kind === 'rect' && !isSquare(e)) {
      // A bar or slot: longer or shorter.
      const longW = e.w > e.h;
      for (const d of [-1, 1]) variants.push({ m: longW ? { ...e, w: e.w + d } : { ...e, h: e.h + d }, bigger: d > 0 });
    } else if (e.kind === 'arc' || e.kind === 'half') {
      for (const d of [-1, 1]) variants.push({ m: { ...e, w: e.w + d, h: (e.w + d) / 2 }, bigger: d > 0 });
    } else {
      for (const d of [-0.5, 0.5, 1]) variants.push({ m: { ...e, w: e.w + d, h: e.h + d }, bigger: d > 0 });
    }
    for (const { m, bigger } of variants) {
      if (m.w < 1 || m.h < 1 || !inBounds(m, MARGIN)) continue;
      if (m.kind === 'ring' && m.w / 2 - (m.t ?? 1) < 0.5) continue;
      if (m.kind === 'arc' && m.w / 2 - (m.t ?? 1) < 0.5) continue;
      let what: string;
      if (e.role === 'body' && e.kind !== 'disc' && e.kind !== 'half') {
        const wide = m.w !== e.w;
        const turned = e.rot % 2 === 1;
        const horiz = wide !== turned;
        what = horiz ? (bigger ? 'กว้างขึ้น' : 'แคบลง') : bigger ? 'สูงขึ้น' : 'เตี้ยลง';
      } else what = bigger ? 'ใหญ่ขึ้น' : 'เล็กลง';
      if (e.kind === 'rect' && !isSquare(e) && e.role !== 'body') what = bigger ? 'ยาวขึ้น' : 'สั้นลง';
      out.push({ glyph: replace(g, i, m), kind: 'resize', target: e.id, sense: bigger ? '+' : '-', text: () => `${nameOf(e, body)}${whereOf(e, body)} ${what}` });
    }
  });
  return out;
}

function rotate(g: Glyph): Candidate[] {
  const body = bodyOf(g);
  const out: Candidate[] = [];
  g.els.forEach((e, i) => {
    if (e.role === 'body' || e.kind === 'group' || e.kind === 'disc' || e.kind === 'ring') return;
    if (e.kind === 'rect' && isSquare(e)) return;
    for (const d of [1, 3]) {
      const m = { ...e, rot: (e.rot + d) % 4 };
      if (!inBounds(m, MARGIN)) continue;
      const dir = d === 1 ? 'ตามเข็ม' : 'ทวนเข็ม';
      const text = () => e.kind === 'rect' ? `${nameOf(e, body)}${whereOf(e, body)} หมุน 90° (ตั้ง ↔ นอน)` : `${nameOf(e, body)}${whereOf(e, body)} หมุน 90° ${dir}`;
      out.push({ glyph: replace(g, i, m), kind: 'rotate', target: e.id, sense: d === 1 ? 'cw' : 'ccw', text });
    }
  });
  return out;
}

function count(g: Glyph): Candidate[] {
  const body = bodyOf(g);
  const out: Candidate[] = [];
  g.els.forEach((e, i) => {
    if (e.kind !== 'group') return;
    const n = e.n ?? 1;
    for (const d of [-1, 1]) {
      const m = { ...e, n: n + d };
      if (m.n < 2 || m.n > 6 || !inBounds(m, MARGIN)) continue;
      const unit = e.ink ? (e.sub === 'disc' ? 'จุด' : 'ขีด') : 'ช่อง';
      out.push({
        glyph: replace(g, i, m),
        kind: 'count',
        target: e.id,
        sense: d > 0 ? '+' : '-',
        text: () => `${nameOf(e, body)}${whereOf(e, body)} มี ${m.n} ${unit} (ต้นแบบมี ${n})`,
      });
    }
  });
  return out;
}

/** Every candidate of one change kind (random ones are drawn from `rng`). */
export function candidates(kind: ChangeKind, g: Glyph, rng: Rng): Candidate[] {
  switch (kind) {
    case 'mirror':
      return mirror(g);
    case 'remove':
      return remove(g);
    case 'add':
      return add(g, rng);
    case 'fill':
      return fill(g);
    case 'hollow':
      return hollow(g, rng);
    case 'shift':
      return shift(g);
    case 'swap':
      return swap(g);
    case 'resize':
      return resize(g);
    case 'rotate':
      return rotate(g);
    case 'count':
      return count(g);
  }
}
