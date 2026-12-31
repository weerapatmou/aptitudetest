import { ChibiFigure, handAt, type Arms, type Face } from '../chibi';
import type { DesignId, Mood } from '../types';
import { FX, PROPS } from './props';
import { MORE, coloredPart } from './props2';

/** The drawing for a part name, from any prop table, or null. */
export const drawOf = (name: string) => PROPS[name] ?? MORE[name] ?? FX[name] ?? coloredPart(name);

/**
 * Picture Vocab drawings, made for this site: the Picture Grammar chibi plus
 * props and effects on a 200×200 canvas. Each card stores its scene as one
 * line of text (see parseScene below).
 *
 * A figure is the chibi's 120×160 drawing placed with `at` (a preset or
 * [x, y, scale]), turned `r` degrees around its middle and mirrored by `flip`.
 * An item is [name, where, scale?, turn?]: a prop or effect from props.tsx, or
 * 't:' and some text. `where` is a canvas point, or a point on a figure:
 * hR / hL / hC (right hand, left hand, between the hands), top, side, eyes,
 * mouth, head, belly, knee or feet, followed by the figure's index for any
 * figure after the first (hR1), optionally with an offset in the figure's own
 * units: ['mouth', 12, 4]. Items on a figure scale and turn with it.
 */
type At = keyof typeof AT | [number, number, number];
type Fig = { d: DesignId; m?: Mood; a?: Arms; f?: Face; at?: At; r?: number; flip?: boolean };
type Where = [number, number] | string | [string, number, number];
type Item = [string, Where, number?, number?];
export type Scene = { f?: Fig | Fig[]; b?: Item[]; i?: Item[]; bg?: string };

const AT = {
  c: [40, 30, 1],
  l: [6, 44, 0.85],
  r: [92, 44, 0.85],
  sc: [55, 62, 0.75],
  sl: [4, 66, 0.72],
  sr: [110, 66, 0.72],
} as const;
const PT: Record<string, [number, number]> = {
  top: [60, 24],
  side: [100, 34],
  eyes: [60, 60],
  mouth: [60, 74],
  head: [60, 56],
  belly: [60, 110],
  knee: [52, 136],
  feet: [60, 150],
};
const LINE = '#3b322a';

const place = (f: Fig) => {
  const [x, y, s] = typeof f.at === 'object' ? f.at : AT[f.at ?? 'c'];
  return { x, y, s };
};
/** A point in a figure's own space, on the canvas. */
function onCanvas(f: Fig, lx: number, ly: number): [number, number] {
  const { x, y, s } = place(f);
  let px = f.flip ? 120 - lx : lx;
  let py = ly;
  if (f.r) {
    const a = (f.r * Math.PI) / 180;
    const dx = px - 60;
    const dy = py - 90;
    px = 60 + dx * Math.cos(a) - dy * Math.sin(a);
    py = 90 + dx * Math.sin(a) + dy * Math.cos(a);
  }
  return [x + px * s, y + py * s];
}
function local(f: Fig, name: string): [number, number] | undefined {
  const arms = f.a ?? 'down';
  if (name === 'hR') return handAt(arms, 'r');
  if (name === 'hL') return handAt(arms, 'l');
  if (name === 'hC') {
    const [a, b] = handAt(arms, 'l');
    const [c, d] = handAt(arms, 'r');
    return [(a + c) / 2, (b + d) / 2];
  }
  return PT[name];
}

type Placed = { x: number; y: number; s: number; r: number };
function resolve(w: Where, figs: Fig[]): Placed | null {
  if (typeof w === 'object' && typeof w[0] === 'number') return { x: w[0], y: w[1] as number, s: 1, r: 0 };
  const [name, dx, dy] = typeof w === 'string' ? [w, 0, 0] : (w as [string, number, number]);
  const m = /^([a-zA-Z]+)(\d?)$/.exec(name);
  const f = m && figs[Number(m[2] || 0)];
  const p = m && f && local(f, m[1]);
  if (!f || !p) return null;
  const [x, y] = onCanvas(f, p[0] + (dx ?? 0), p[1] + (dy ?? 0));
  return { x, y, s: place(f).s, r: f.r ?? 0 };
}

/** Is every part this scene names drawn by props.tsx, and every point known? */
export function sceneProblems(scene: Scene): string[] {
  const figs = scene.f ? ([] as Fig[]).concat(scene.f) : [];
  const out: string[] = [];
  for (const [name, w] of [...(scene.b ?? []), ...(scene.i ?? [])]) {
    if (!name.startsWith('t:') && !drawOf(name)) out.push(`unknown part ${name}`);
    if (!resolve(w, figs)) out.push(`unknown point ${JSON.stringify(w)}`);
  }
  return out;
}

function Part({ item, figs }: { item: Item; figs: Fig[] }) {
  const [name, w, s0 = 1, r0 = 0] = item;
  const at = resolve(w, figs);
  if (!at) return null;
  const s = s0 * at.s;
  const r = r0 + at.r;
  const tr = `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})${r ? ` rotate(${r})` : ''} scale(${s < 0 ? `${s} ${-s}` : s})`;
  if (name.startsWith('t:'))
    return (
      <g transform={tr}>
        <text textAnchor="middle" y={5} fontSize={14} fontWeight={700} fill={LINE} stroke="#fff" strokeWidth={3} paintOrder="stroke" fontFamily="system-ui, sans-serif">
          {name.slice(2)}
        </text>
      </g>
    );
  const draw = drawOf(name);
  return draw ? <g transform={tr}>{draw()}</g> : null;
}

function Person({ f }: { f: Fig }) {
  const { x, y, s } = place(f);
  const lying = Math.abs(f.r ?? 0) > 30;
  return (
    <g>
      {!lying && <ellipse cx={x + 60 * s} cy={y + 150 * s} rx={30 * s} ry={4.5 * s} fill={LINE} opacity={0.08} />}
      <g transform={`translate(${x} ${y}) scale(${s})${f.r ? ` rotate(${f.r} 60 90)` : ''}`}>
        <ChibiFigure design={f.d} mood={f.m} arms={f.a} face={f.f} facing={f.flip ? 'left' : 'right'} />
      </g>
    </g>
  );
}

export function SceneArt({ scene, bg, className }: { scene: Scene; bg: string; className?: string }) {
  const figs = scene.f ? ([] as Fig[]).concat(scene.f) : [];
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" focusable="false">
      <rect width={200} height={200} fill={scene.bg ?? bg} />
      <ellipse cx={100} cy={192} rx={130} ry={26} fill="#fff" opacity={0.5} />
      {(scene.b ?? []).map((it, n) => (
        <Part key={`b${n}`} item={it} figs={figs} />
      ))}
      {figs.map((f, n) => (
        <Person key={`f${n}`} f={f} />
      ))}
      {(scene.i ?? []).map((it, n) => (
        <Part key={`i${n}`} item={it} figs={figs} />
      ))}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Scenes as one line of text, as the pack files store them:
//   figures | items
// A figure is a design id followed by any of :mood :arms :face @at ~turn !
// (! = mirrored); @at is a preset (c l r sc sl sr) or x/y/scale. Figures are
// separated by commas. An item is name@where with optional *scale and ~turn;
// a leading ^ draws it behind the figures; where is x/y, a point name (hR, top,
// hC1 …) or point/dx/dy. Text is t:Some_words (underscores become spaces), and
// a token #rrggbb replaces the pack's background. Example:
//   f3:happy:hold@l | ^bed@138/170*1.25 pillow@hC*0.9 sparkle@178/112
const MOOD_SET = new Set<string>(['neutral', 'happy', 'laugh', 'surprised', 'curious', 'thinking', 'sorry', 'annoyed', 'worried', 'excited']);
const FACE_SET = new Set<string>(['sleep', 'dizzy', 'cry', 'wink', 'gloom']);
const num = (s: string) => {
  const n = Number(s);
  if (!Number.isFinite(n)) throw new Error(`not a number: ${s}`);
  return n;
};

function parseFig(t: string): Fig {
  const flip = t.endsWith('!');
  const body = flip ? t.slice(0, -1) : t;
  const [head, turn] = body.split('~');
  const [kinds, at] = head.split('@');
  const [d, ...rest] = kinds.split(':');
  const f: Fig = { d: d as DesignId };
  for (const k of rest) {
    // neutral and down are the defaults: left out, as sceneLine leaves them out.
    if (MOOD_SET.has(k)) {
      if (k !== 'neutral') f.m = k as Mood;
    } else if (FACE_SET.has(k)) f.f = k as Face;
    else if (k in ARMS_SET) {
      if (k !== 'down') f.a = k as Arms;
    }
    else throw new Error(`unknown figure part: ${k}`);
  }
  if (at) f.at = at.includes('/') ? (at.split('/').map(num) as [number, number, number]) : (at as keyof typeof AT);
  if (turn) f.r = num(turn);
  if (flip) f.flip = true;
  return f;
}
const ARMS_SET: Record<string, true> = { down: true, up: true, wave: true, point: true, out: true, shrug: true, hold: true, holdR: true, chest: true, face: true, phone: true };

function parseItem(t: string): Item {
  const m = /^([^@]+)@([^*~]+)(?:\*(-?[\d.]+))?(?:~(-?[\d.]+))?$/.exec(t);
  if (!m) throw new Error(`bad item: ${t}`);
  const name = m[1].startsWith('t:') ? m[1].replace(/_/g, ' ') : m[1];
  const parts = m[2].split('/');
  const where: Where = /^-?[\d.]+$/.test(parts[0]) ? [num(parts[0]), num(parts[1])] : parts.length === 3 ? [parts[0], num(parts[1]), num(parts[2])] : parts[0];
  const item: Item = [name, where];
  const scale = m[3] !== undefined ? num(m[3]) : 1;
  const turn = m[4] !== undefined ? num(m[4]) : 0;
  // Scale 1 and turn 0 are the defaults: leave them out, as sceneLine does.
  if (scale !== 1 || turn) item.push(scale);
  if (turn) item.push(turn);
  return item;
}

/** Reads a scene line; throws on anything it does not understand. */
export function parseScene(line: string): Scene {
  const bar = line.indexOf('|');
  const figs = (bar < 0 ? line : line.slice(0, bar)).trim();
  const items = bar < 0 ? '' : line.slice(bar + 1).trim();
  const scene: Scene = {};
  const f = figs ? figs.split(',').map((s) => parseFig(s.trim())) : [];
  if (f.length) scene.f = f.length === 1 ? f[0] : f;
  for (const tok of items.split(/\s+/).filter(Boolean)) {
    if (/^#[0-9a-fA-F]{6}$/.test(tok)) scene.bg = tok;
    else if (tok.startsWith('^')) (scene.b ??= []).push(parseItem(tok.slice(1)));
    else (scene.i ??= []).push(parseItem(tok));
  }
  return scene;
}

/** Writes a scene as a line (the inverse of parseScene). */
export function sceneLine(s: Scene): string {
  const n = (x: number) => String(Math.round(x * 1000) / 1000);
  const fig = (f: Fig) =>
    f.d +
    (f.m && f.m !== 'neutral' ? `:${f.m}` : '') +
    (f.a && f.a !== 'down' ? `:${f.a}` : '') +
    (f.f ? `:${f.f}` : '') +
    (f.at ? `@${typeof f.at === 'object' ? f.at.map(n).join('/') : f.at}` : '') +
    (f.r ? `~${n(f.r)}` : '') +
    (f.flip ? '!' : '');
  const item = ([name, w, sc, r]: Item, back: boolean) => {
    const where = typeof w === 'string' ? w : typeof w[0] === 'number' ? `${n(w[0])}/${n(w[1] as number)}` : `${w[0]}/${n(w[1] as number)}/${n(w[2] as number)}`;
    return `${back ? '^' : ''}${name.replace(/ /g, '_')}@${where}${sc !== undefined && (sc !== 1 || r) ? `*${n(sc)}` : ''}${r ? `~${n(r)}` : ''}`;
  };
  const figs = s.f ? ([] as Fig[]).concat(s.f).map(fig).join(',') : '';
  const items = [...(s.bg ? [s.bg] : []), ...(s.b ?? []).map((it) => item(it, true)), ...(s.i ?? []).map((it) => item(it, false))];
  return `${figs} | ${items.join(' ')}`.trim();
}

const parsed = new Map<string, Scene | null>();
/** A scene line, parsed once; null if it cannot be read. */
export function sceneOf(line: string): Scene | null {
  if (!parsed.has(line)) {
    try {
      parsed.set(line, parseScene(line));
    } catch {
      parsed.set(line, null);
    }
  }
  return parsed.get(line) ?? null;
}

/** A card's drawing from its scene line, on the pack's background. */
export function CardArt({ art, bg, className }: { art: string; bg?: string; className?: string }) {
  const scene = sceneOf(art);
  return scene ? <SceneArt scene={scene} bg={bg ?? '#eef2f7'} className={className} /> : null;
}
