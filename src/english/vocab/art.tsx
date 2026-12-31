import { ChibiFigure, handAt, type Arms, type Face } from '../chibi';
import type { DesignId, Mood } from '../types';
import { FX, PROPS } from './props';

/**
 * Picture Vocab drawings, made for this site: the Picture Grammar chibi plus
 * props and effects on a 200×200 canvas, one scene per card id.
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
    if (!name.startsWith('t:') && !PROPS[name] && !FX[name]) out.push(`unknown part ${name}`);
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
  const draw = PROPS[name] ?? FX[name];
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
// Scenes, by pack. Shared set pieces first.
const inBed = (f: Fig, more: Item[] = []): Scene => ({
  b: [['headboard', [100, 118], 1.5]],
  f,
  i: [['blanket', [100, 166], 1.6], ...more],
});
const lying = (d: DesignId, m: Mood = 'neutral', more: Partial<Fig> = {}): Fig => ({ d, m, f: 'sleep', at: [40, 50, 0.8], r: -90, ...more });
const asleepInBed = (f: Fig, back: Item[] = [], more: Item[] = []): Scene => ({
  b: [['bed', [102, 148], 1.25], ...back],
  f,
  i: [['blanket', [122, 124], 1], ...more],
});
const thought = (x: number, y: number, prop: string, s = 0.7, flip = false): Item[] => [
  ['think', [x, y], flip ? -1 : 1],
  [prop, [x, y - 2], s],
];

const HOME: Record<string, Scene> = {
  oversleep: { ...inBed({ d: 'f1', m: 'surprised', a: 'up' }, [['clock', [166, 64], 0.9, 10], ['exclaim', [166, 30], 1.2]]), b: [['headboard', [100, 118], 1.5], ['sun', [30, 32], 0.7]] },
  'hit-snooze': inBed({ d: 'm1', f: 'sleep', a: 'point' }, [['bang', [164, 116], 1.3], ['clock', [166, 116], 0.8], ['zzz', [50, 60]]]),
  'make-the-bed': { f: { d: 'f3', m: 'happy', a: 'hold', at: 'l' }, i: [['bed', [138, 170], 1.25], ['blanket', [150, 154], 1.0], ['pillow', 'hC', 0.9], ['sparkle', [178, 112]]] },
  'brush-teeth': { bg: '#e6f0fb', f: { d: 'f4', m: 'happy', a: 'phone' }, i: [['toothbrush', [110, 103], 1.1, -60], ['puff', [80, 114], 0.5], ['sparkle', [160, 60], 0.8]] },
  grab: { b: [['lines', [30, 124], 1.2], ['table', [40, 178], 0.6]], f: { d: 'm3', m: 'happy', a: 'holdR', r: 6 }, i: [['sandwich', ['hR', 2, -2], 0.8]] },
  'running-late': { b: [['lines', [26, 132], 1.3]], f: { d: 'm2', m: 'worried', a: 'out', r: 8 }, i: [['clock', [162, 50], 0.9, -10], ['exclaim', [184, 28]]] },
  rush: { b: [['train', [168, 130], 1.0]], f: { d: 'f2', m: 'worried', a: 'out', at: 'l', r: 10 }, i: [['lines', [12, 140], 1]] },
  'get-dressed': { f: { d: 'm5', m: 'happy', a: 'hold' }, i: [['shirt', ['hC', 0, -4], 1.0], ['clock', [166, 56], 0.7], ['sparkle', [40, 70]]] },
  iron: { f: { d: 'f5', a: 'holdR' }, i: [['table', [100, 168], 1.2], ['shirt', [80, 156], 0.8, 90], ['iron', ['hR', 6, 8], 1.0]] },
  'pack-a-lunch': { f: { d: 'f1', m: 'happy', a: 'hold' }, i: [['bento', ['hC', 0, -2], 0.9], ['coins', [164, 166], 0.8], ['sparkle', [154, 110]]] },
  yawn: { b: [['board', [50, 96], 1.0]], f: { d: 'm1', f: 'sleep', at: 'r' }, i: [['omouth', 'mouth'], ['tear', ['eyes', -18, 4]], ['zzz', ['side', 4, -6], 0.8]] },
  stretch: { b: [['window', [164, 78], 0.7], ['sun', [164, 70], 0.4]], f: { d: 'f3', m: 'happy', a: 'up' }, i: [['sparkle', [44, 90]], ['sparkle', [158, 140], 0.7]] },
  'take-a-shower': { bg: '#e6f0fb', f: { d: 'm4', m: 'happy', a: 'face' }, i: [['shower', [118, 34], 1.4], ['puff', ['top', -12, 4], 0.9], ['puff', ['top', 14, 0], 0.7]] },
  'lock-the-door': { b: [['door', [134, 108], 2.2]], f: { d: 'f2', a: 'point', at: 'l' }, i: [['key', ['hR', 8, 0], 0.8]] },
  'water-the-plants': { f: { d: 'om', m: 'happy', a: 'holdR', at: 'l' }, i: [['wateringcan', ['hR', 8, -4], 0.9], ['plant', [116, 160], 1.1]] },
  'do-the-dishes': { f: { d: 'f5', m: 'happy', a: 'hold' }, i: [['counter', [100, 176], 1.3], ['plate', ['hC', 0, -4], 0.8, -20], ['puff', ['hC', -16, -10], 0.5], ['puff', ['hC', 16, -14], 0.4], ['dishes', [158, 136], 0.6]] },
  'take-out-the-trash': { f: { d: 'm3', a: 'holdR', at: 'l' }, i: [['trashbag', ['hR', 6, 10], 0.9], ['trash', [160, 156], 1.2]] },
  'do-the-laundry': { b: [['washer', [160, 140], 1.2]], f: { d: 'f4', a: 'hold', at: 'l' }, i: [['basket', ['hC', 0, 4], 0.9]] },
  'tidy-up': { f: { d: 'm2', m: 'happy', a: 'holdR' }, i: [['broom', ['hR', 2, -4], 1.0], ['sparkle', [40, 90]], ['sparkle', [170, 150], 0.7], ['books', [44, 172], 0.9]] },
  'sleep-in': asleepInBed(lying('f1', 'happy'), [['sun', [166, 36], 0.8]], [['zzz', [62, 72]]]),
};

const ACCIDENTS: Record<string, Scene> = {
  spill: { f: { d: 'm5', m: 'surprised', a: 'up', at: 'l' }, i: [['table', [146, 168], 1.0], ['laptop', [156, 150], 1.0], ['cup', [116, 154], 0.9, 85], ['coffeesplash', [138, 156], 1.0]] },
  drop: { f: { d: 'f1', m: 'surprised', a: 'out' }, i: [['bang', [152, 174], 1.2], ['phonecrack', [152, 174], 1.1, 25], ['lines', [152, 140], 0.7, 90]] },
  'trip-over': { f: { d: 'm1', m: 'surprised', a: 'up', r: 30 }, i: [['cable', [100, 184], 1], ['exclaim', [166, 48]]] },
  'bump-into': { bg: '#d9dceb', b: [['door', [128, 108], 2.2]], f: { d: 'm3', f: 'dizzy', at: 'l', r: -6 }, i: [['bang', [90, 84], 1.1], ['stars', ['top', 0, 6], 1]] },
  slip: { f: { d: 'f3', m: 'surprised', a: 'up', r: -28 }, i: [['puddle', [96, 186], 0.9], ['wetsign', [168, 150], 1.2]] },
  break: { f: { d: 'm2', m: 'sorry', a: 'hold' }, i: [['glassesbroken', ['hC', 0, -8], 1.3]] },
  'lock-yourself-out': { b: [['door', [156, 108], 2.2]], f: { d: 'f4', m: 'worried', a: 'shrug', at: 'l' }, i: [...thought(150, 38, 'key', 0.6), ['cross', [152, 36], 0.8]] },
  'run-out-of': { f: { d: 'm4', m: 'sorry', a: 'holdR' }, i: [['milk', ['hR', 6, -14], 1.3, 180], ['tear', ['hR', 6, 14], 1]] },
  lose: { f: { d: 'm3', m: 'worried', a: 'shrug' }, i: [...thought(160, 40, 'wallet', 0.6), ['question', [182, 18], 0.8]] },
  forget: { b: [['cloudgray', [100, 26], 1.5], ['rain', [90, 52], 1.4]], f: { d: 'f2', m: 'surprised', a: 'face' }, i: thought(166, 100, 'umbrellaclosed', 0.5) },
  burn: { f: { d: 'm1', m: 'sorry', a: 'face', at: 'l' }, i: [['table', [150, 178], 0.7], ['toast', [150, 154], 1.1], ['puff', [150, 106], 0.8]] },
  'cut-yourself': { f: { d: 'f5', m: 'worried', a: 'wave', at: 'r', flip: true }, i: [['ouch', ['hR', 0, -14], 1.2], ['table', [46, 176], 0.9], ['knife', [48, 152], 1.2]] },
  stain: { f: { d: 'm2', m: 'annoyed', a: 'holdR' }, i: [['cup', ['hR', 4, -2], 0.6], ['stain', ['belly', -8, -8], 0.7], ['exclaim', [160, 60]]] },
  rip: { f: { d: 'f3', m: 'surprised', at: 'l' }, i: [['jeans', [152, 122], 1.6]] },
  'get-stuck': { bg: '#e4e6ec', b: [['elevator', [100, 104], 2.0]], f: { d: 'm5', m: 'worried', at: 'sc' }, i: [['t:1h', [176, 30], 1.1]] },
  'mess-up': { b: [['boarddown', [50, 98], 1.3]], f: { d: 'f2', m: 'sorry', a: 'face', at: 'r' }, i: [['papers', [150, 182], 0.7, 30]] },
  bang: { f: { d: 'm4', m: 'sorry', f: 'cry', at: 'r' }, i: [['table', [96, 150], 0.7], ['bang', ['knee', -8, 0], 0.9]] },
  'fall-asleep': { bg: '#eef1f7', b: [['window', [154, 60], 0.7], ['seat', [100, 150], 1.6]], f: { d: 'f1', f: 'sleep', r: 12 }, i: [['zzz', ['side', 4, -4]]] },
  splash: { f: { d: 'm2', m: 'surprised', a: 'up', at: 'l' }, i: [['puddle', [136, 186], 1.0], ['car', [158, 158], 1.2], ['drops', [106, 128], 2.4]] },
};

const FOOD: Record<string, Scene> = {
  sip: { f: { d: 'f2', m: 'happy', a: 'phone' }, i: [['teacup', [110, 106], 0.95], ['steam', [108, 82], 0.7]] },
  gulp: { f: { d: 'm1', f: 'sleep', a: 'phone' }, i: [['bottle', [114, 86], 0.85, -130], ['sweat', ['side', 0, 0]]] },
  crave: { f: { d: 'f4', m: 'thinking', at: 'l' }, i: [...thought(150, 54, 'cake', 0.9), ['hearts', [178, 24], 0.6]] },
  starving: { f: { d: 'm3', m: 'sorry', a: 'chest' }, i: [['zigzag', ['belly', 0, 14], 0.7], ...thought(162, 44, 'bowl', 0.6)] },
  full: { f: { d: 'm4', m: 'happy', a: 'chest' }, i: [['plateempty', [40, 172], 0.7], ['plateempty', [40, 164], 0.7], ['plateempty', [40, 156], 0.7], ['sparkle', [160, 80]]] },
  leftovers: { f: { d: 'f1', a: 'hold' }, i: [['leftovers', ['hC', 0, -4], 0.9]] },
  refill: { f: { d: 'm2', m: 'happy', a: 'point' }, i: [['cup', ['hR', 6, -4], 0.7], ['stream', [152, 96], 0.8], ['coffeepot', [168, 90], 0.8, -45]] },
  takeout: { f: { d: 'f3', m: 'happy', a: 'hold' }, i: [['takeout', ['hC', 0, -6], 0.9]] },
  'order-in': { b: [['sofa', [100, 166], 1.3]], f: { d: 'm1', m: 'happy', a: 'phone', at: 'sc' }, i: [['phone', ['hR', 0, 2], 0.7], ...thought(164, 44, 'pizza', 0.7)] },
  spicy: { f: { d: 'm5', m: 'surprised', a: 'holdR' }, i: [['chili', ['hR', 4, -4], 0.8], ['cheeks', 'head'], ['heat', ['top', 0, -6], 1.2]] },
  chew: { f: { d: 'f5', m: 'happy', a: 'holdR' }, i: [['sandwich', ['hR', 2, -4], 0.7], ['dots', ['mouth', 30, -6], 0.6]] },
  'heat-up': { f: { d: 'f1', a: 'point', at: 'l' }, i: [['table', [150, 184], 0.7], ['microwave', [150, 166], 0.9], ['steam', [150, 136], 0.8]] },
  taste: { f: { d: 'm3', m: 'excited', a: 'phone' }, i: [['spoon', [110, 100], 0.7, 40], ['sparkle', [40, 72]], ['hearts', [156, 40], 0.8]] },
  snack: { f: { d: 'f4', m: 'happy', a: 'holdR' }, i: [['desk', [100, 178], 1.0], ['cookie', ['hR', 2, -6], 0.6]] },
  'skip-a-meal': { f: { d: 'm2', m: 'worried', a: 'out', r: 6 }, i: [['plate', [160, 168], 0.8], ['cross', [160, 152], 0.9], ['clock', [44, 52], 0.7]] },
  stir: { f: { d: 'om', a: 'holdR' }, i: [['pot', [100, 170], 1.0], ['steam', [96, 140], 0.7]] },
  peel: { f: { d: 'f2', a: 'hold' }, i: [['potato', ['hC', 0, -4], 0.8]] },
  pour: { f: { d: 'm4', a: 'holdR', at: 'l' }, i: [['pitcher', ['hR', 10, -8], 0.9, 80], ['stream', [92, 136], 0.8], ['table', [100, 184], 0.6], ['glasswater', [96, 166], 0.8]] },
  bitter: { f: { d: 'f3', m: 'sorry', a: 'holdR' }, i: [['coffeebig', ['hR', 4, -4], 0.6], ['gloom', ['side', 4, -14], 0.6]] },
};

const AIRPORT: Record<string, Scene> = {
  'check-in': { f: [{ d: 'f2', m: 'happy', at: 'r', flip: true }, { d: 'm1', a: 'point', at: 'l' }], i: [['counter', [148, 178], 1.0], ['passport', ['hR1', 6, 0], 0.6], ['suitcase', [22, 166], 0.8]] },
  board: { b: [['gate', [156, 52], 0.9]], f: { d: 'f1', m: 'happy', a: 'holdR', at: 'l' }, i: [['ticket', ['hR', 6, -4], 0.7], ['arrowright', [140, 150]]] },
  'carry-on': { f: { d: 'm2', m: 'happy', a: 'holdR', at: 'l' }, i: [['suitcase', ['hR', 10, 14], 0.8], ['overhead', [148, 46], 0.9], ['check', [176, 18]]] },
  layover: { f: { d: 'm5', at: 'l' }, i: [['suitcase', [104, 162], 0.8], ['clock', [160, 60], 0.9], ['t:3h', [160, 100], 1.2], ['plane', [156, 150], 0.6]] },
  'jet-lag': { f: { d: 'f4', f: 'dizzy', m: 'sorry' }, i: [['sun', [34, 40], 0.6], ['moon', [166, 40], 0.8], ['zzz', ['side', 0, 10], 0.8]] },
  turbulence: { b: [['seat', [100, 150], 1.6], ['planewindow', [170, 72], 0.7]], f: { d: 'm3', m: 'worried', a: 'chest' }, i: [['seatsign', [38, 36], 0.8], ['shake', 'head']] },
  delayed: { b: [['fids', [100, 48], 1.3]], f: { d: 'f5', m: 'annoyed', at: 'sc' }, i: [['suitcase', [40, 166], 0.8]] },
  'baggage-claim': { f: { d: 'm4', m: 'happy', a: 'hold', at: [55, 40, 0.75] }, i: [['carousel', [100, 170], 1.3]] },
  'passport-control': { f: [{ d: 'od', at: [100, 40, 0.8], flip: true }, { d: 'f3', a: 'point', at: 'l' }], i: [['booth', [146, 150], 1.0], ['passport', ['hR1', 6, 0], 0.6]] },
  'boarding-pass': { f: { d: 'f1', m: 'happy', a: 'wave' }, i: [['ticket', ['hR', 4, -12], 1.0, -10]] },
  'window-seat': { b: [['planewindow', [156, 92], 1.4]], f: { d: 'm1', m: 'happy', at: 'l' }, i: [['sparkle', [176, 40], 0.7]] },
  aisle: { f: { d: 'f5', m: 'happy', a: 'point', at: 'sc' }, i: [['rowseats', [100, 172], 1.6]] },
  'overhead-bin': { b: [['overhead', [104, 40], 1.5]], f: { d: 'm4', m: 'happy', a: 'up', at: [40, 50, 0.9] }, i: [['suitcase', [104, 34], 0.6, 90]] },
  fasten: { b: [['seat', [100, 150], 1.6]], f: { d: 'f2', a: 'hold' }, i: [['seatbelt', ['hC', 0, 4], 0.9], ['seatsign', [40, 36], 0.7]] },
  'duty-free': { f: { d: 'f4', m: 'happy', a: 'holdR' }, i: [['shopbag', ['hR', 4, 12], 0.9], ['duty', [46, 162], 0.9], ['sparkle', [160, 70]]] },
  gate: { b: [['gate', [152, 54], 1.1]], f: { d: 'm3', m: 'happy', a: 'wave', at: 'l' }, i: [['suitcase', [112, 166], 0.7]] },
  security: { b: [['scanner', [100, 112], 1.9]], f: { d: 'm2', a: 'up' } },
  pack: { f: { d: 'f3', m: 'worried', a: 'hold', at: 'l' }, i: [['suitcaseopen', [140, 168], 1.0], ['shirt', 'hC', 0.6], ['exclaim', [150, 70]]] },
  unpack: { f: { d: 'm1', m: 'sorry', f: 'sleep', at: [40, 70, 0.8], r: -90 }, i: [['suitcase', [164, 148], 0.9], ['zzz', [60, 100]]] },
  'miss-a-flight': { f: { d: 'f2', m: 'worried', a: 'out', r: 10, at: 'l' }, i: [['plane', [156, 46], 0.9, -15], ['lines', [10, 140]], ['suitcase', ['hL', -4, 8], 0.6]] },
};

const crowd = (people: [DesignId, number, number, Mood][], s: number): Fig[] => people.map(([d, x, y, m], n) => ({ d, m, at: [x, y, s], flip: n % 2 === 1 }));

const AROUND: Record<string, Scene> = {
  commute: { b: [['train', [100, 112], 1.6]], f: { d: 'm2', a: 'phone', at: 'sc' }, i: [['phone', 'hR', 0.7]] },
  'traffic-jam': { b: [['car', [34, 118], 0.6], ['car', [166, 118], 0.6]], f: { d: 'm1', m: 'annoyed', at: [55, 40, 0.75] }, i: [['car', [100, 165], 1.6]] },
  'miss-the-bus': { b: [['bus', [158, 128], 1.0], ['lines', [110, 124], 1]], f: { d: 'f1', m: 'worried', a: 'out', at: 'l', r: 8 } },
  'give-a-ride': { f: [{ d: 'm4', m: 'happy', at: [20, 40, 0.7] }, { d: 'f3', m: 'happy', at: [94, 40, 0.7] }], i: [['car2', [100, 168], 1.9]] },
  'pick-up': { f: { d: 'f5', m: 'happy', a: 'wave', at: 'l' }, i: [['car', [150, 166], 1.0], ['clock', [160, 52], 0.7]] },
  'drop-off': { b: [['roadsign', [26, 120], 0.8]], f: { d: 'm3', m: 'happy', a: 'wave', at: 'r', flip: true }, i: [['car', [70, 166], 1.0]] },
  'get-off': { b: [['bus', [56, 120], 1.2]], f: { d: 'f4', m: 'happy', at: 'r' }, i: [['arrowright', [124, 180], 1]] },
  crowded: {
    bg: '#eef1f7',
    f: crowd([['m1', 10, 30, 'worried'], ['f2', 70, 22, 'annoyed'], ['m3', 130, 30, 'sorry'], ['f4', 38, 66, 'worried'], ['m5', 100, 64, 'annoyed']], 0.62),
    i: [['sweat', [60, 90]], ['sweat', [168, 96]]],
  },
  transfer: { b: [['metro', [140, 66], 1.3]], f: { d: 'm5', a: 'point', at: 'l', m: 'curious' } },
  'pull-over': { f: { d: 'm4', a: 'wave', at: 'r', flip: true }, i: [['cap', ['top', 0, 10], 0.95], ['car', [56, 164], 1.0]] },
  park: { b: [['psign', [160, 86], 1.0], ['t:FULL', [160, 54], 0.9]], f: { d: 'f2', m: 'annoyed', at: 'l' }, i: [['car', [150, 172], 0.8]] },
  'fill-up': { b: [['pump', [168, 130], 1.3]], f: { d: 'm3', a: 'holdR', at: 'l' }, i: [['car', [116, 172], 0.8]] },
  honk: { f: { d: 'f1', m: 'annoyed', a: 'face', at: 'l' }, i: [['car', [150, 162], 1.0], ['bang', [168, 118], 0.9], ['horn', [168, 118], 0.6, 180]] },
  'cross-the-street': { b: [['crosswalk', [100, 182], 1.4], ['traffic', [172, 106], 0.9]], f: { d: 'f3', m: 'happy', at: [30, 24, 0.95] } },
  'get-lost': { f: { d: 'm1', m: 'curious', a: 'hold' }, i: [['map', ['hC', 0, -6], 1.0]] },
  walk: { b: [['tree', [162, 122], 1.2], ['t:10 min', [150, 40], 1]], f: { d: 'f5', m: 'happy', at: 'l', r: 4 }, i: [['lines', [4, 120], 0.8]] },
  'rush-hour': {
    b: [['clock', [100, 30], 0.8]],
    f: crowd([['m2', 0, 70, 'worried'], ['f1', 36, 62, 'neutral'], ['m4', 72, 70, 'annoyed'], ['f5', 108, 62, 'worried'], ['m1', 144, 70, 'neutral']], 0.56),
  },
  fare: { f: { d: 'm2', a: 'holdR', m: 'curious', at: 'l' }, i: [['coins', ['hR', 4, -2], 0.7], ['plane', [150, 60], 0.7], ['ticket', [150, 130], 0.9]] },
  'flat-tire': { f: { d: 'f4', m: 'worried', a: 'face', at: 'r', flip: true }, i: [['car', [56, 150], 1.1, 6], ['tireflat', [36, 166], 0.55]] },
  detour: { b: [['cone', [40, 168], 0.8], ['cone', [84, 168], 0.8], ['roadsign', [154, 118], 1.1]], i: [['curve', [100, 104], 2], ['car', [150, 176], 0.6]] },
};

const OFFICE: Record<string, Scene> = {
  deadline: { b: [['calendar', [52, 74], 1.4], ['clock', [50, 150], 0.8]], f: { d: 'm2', m: 'worried', at: 'r', flip: true } },
  'catch-up': { f: [{ d: 'f2', m: 'happy', a: 'holdR', at: 'l' }, { d: 'm4', m: 'laugh', a: 'holdR', at: 'r', flip: true }], i: [['coffeebig', ['hR', 4, -2], 0.5], ['coffeebig', ['hR1', 4, -2], -0.5], ['bubble', [100, 40], 0.9]] },
  'follow-up': { f: { d: 'f1', a: 'holdR', at: 'l' }, i: [['desk', [112, 178], 1.1], ['mail', [150, 60], 1.0], ['arrowright', [116, 62], 0.9]] },
  'wrap-up': {
    f: [{ d: 'm4', m: 'happy', at: [0, 50, 0.75] }, { d: 'f2', m: 'happy', at: [56, 46, 0.75] }, { d: 'm1', m: 'happy', at: [112, 50, 0.75], flip: true }],
    i: [['table', [100, 178], 1.2], ['papers', [70, 166], 0.5], ['check', [170, 38], 1.2]],
  },
  'run-behind': { b: [['progress', [150, 58], 1.2], ['calendar', [164, 124], 1.0]], f: { d: 'm3', m: 'worried', a: 'out', r: 8, at: 'l' } },
  brainstorm: { f: [{ d: 'f3', m: 'excited', at: 'l' }, { d: 'm5', m: 'happy', at: 'r', flip: true }], i: [['bulb', ['top', 0, -16], 0.8], ['bulb', ['top1', 0, -16], 0.6]] },
  'take-notes': { f: { d: 'f5', a: 'hold' }, i: [['notepad', ['hC', 0, -6], 0.9]] },
  present: { b: [['board', [56, 92], 1.4]], f: { d: 'm4', a: 'point', at: 'r', flip: true, m: 'happy' } },
  overtime: { bg: '#e1e5f0', b: [['windownight', [44, 70], 0.9]], f: { d: 'm2', m: 'sorry', f: 'sleep', at: 'sc' }, i: [['desk', [100, 182], 1.2], ['clock', [166, 48], 0.6]] },
  'day-off': { b: [['calendar', [50, 78], 1.3], ['sun', [172, 34], 0.6]], f: { d: 'f4', m: 'happy', a: 'up', at: 'r' }, i: [['heart', [58, 86], 0.4]] },
  colleague: { f: [{ d: 'm1', m: 'happy', a: 'holdR', at: 'l' }, { d: 'f2', m: 'happy', a: 'point', at: 'r', flip: true }], i: [['papers', ['hR', 10, -2], 0.6]] },
  boss: { f: [{ d: 'm4', m: 'annoyed', a: 'chest', at: [70, 26, 0.95], flip: true }, { d: 'm1', m: 'worried', at: 'sl' }] },
  print: { b: [['printer', [146, 150], 1.2]], f: { d: 'f1', at: 'l' }, i: [['table', [146, 186], 0.6]] },
  schedule: { b: [['calendar', [150, 74], 1.4]], f: { d: 'm5', a: 'holdR', m: 'thinking', at: 'l' }, i: [['phone', ['hR', 4, -4], 0.6]] },
  postpone: { b: [['calendar', [56, 74], 1.0], ['calendar', [150, 74], 1.0]], f: { d: 'f2', m: 'sorry', at: [58, 82, 0.7] }, i: [['curve', [104, 40], 1.6], ['cross', [56, 80], 0.8]] },
  multitask: { f: { d: 'f3', m: 'worried', a: 'phone' }, i: [['phone', ['hR', 2, 0], 0.6], ['laptop', [42, 164], 0.8], ['coffeebig', [166, 164], 0.6], ['mail', [162, 54], 0.6]] },
  'on-a-break': { f: { d: 'f5', m: 'happy', a: 'holdR' }, i: [['coffeebig', ['hR', 4, -4], 0.6], ['steam', ['hR', 4, -24], 0.6], ['note', [160, 60]]] },
  'burned-out': { f: { d: 'm2', m: 'sorry', f: 'gloom', at: 'sc' }, i: [['stack', [36, 168], 1.0], ['stack', [164, 162], 1.2], ['puff', ['top', 0, -8], 0.9]] },
  promotion: { f: { d: 'f2', m: 'excited', a: 'up' }, i: [['arrowup', [168, 70], 1.2], ['confetti', [60, 40], 1.2], ['confetti', [150, 36], 1]] },
  report: { f: { d: 'm1', m: 'thinking', a: 'hold' }, i: [['chart', ['hC', 0, -8], 0.9]] },
};

const TECH: Record<string, Scene> = {
  charge: { f: { d: 'f1', a: 'holdR', at: 'l' }, i: [['phone', ['hR', 4, -4], 0.7], ['plug', [150, 168], 0.9], ['battery', [150, 60], 1.0]] },
  die: { f: { d: 'm3', m: 'surprised', a: 'phone' }, i: [['phoneoff', 'hR', 0.6], ['battery', [160, 56], 0.9], ['cross', [180, 38], 0.6]] },
  scroll: { f: { d: 'f4', a: 'hold' }, i: [['phone', ['hC', 0, -8], 0.8], ['arrowup', ['hC', 20, -10], 0.5], ['clock', [160, 52], 0.7]] },
  mute: { b: [['videocall', [150, 70], 1.2]], f: { d: 'm2', a: 'point', at: 'l' }, i: [['mic', [150, 150], 0.8], ['noentry', [150, 148], 1.2]] },
  freeze: { f: { d: 'f2', m: 'annoyed', at: 'l' }, i: [['laptop', [148, 158], 1.2], ['snow', [148, 142], 0.7]] },
  'back-up': { f: { d: 'm5', m: 'happy', at: 'l' }, i: [['laptop', [150, 162], 1.0], ['cloud', [150, 62], 1.2], ['arrowup', [150, 114], 1]] },
  'log-in': { f: { d: 'f3', m: 'curious', at: 'l' }, i: [['laptop', [150, 162], 1.1], ['lock', [150, 144], 0.55], ['cross', [180, 116], 0.6]] },
  password: { f: { d: 'm1', m: 'thinking', at: 'l' }, i: [['think', [150, 52], 0.9], ['t:****', [150, 56], 1.4], ['lock', [160, 154], 1.0]] },
  text: { f: { d: 'f5', m: 'happy', a: 'hold' }, i: [['phone', ['hC', 0, -8], 0.8], ['bubble', [158, 60], 0.9]] },
  download: { f: { d: 'm4', at: 'l' }, i: [['download', [150, 66], 1.3], ['progress', [150, 124], 1.1], ['dots', [150, 150], 1]] },
  update: { f: { d: 'f1', m: 'worried', a: 'hold' }, i: [['phone', ['hC', 0, -8], 0.9], ['refresh', ['hC', 0, -10], 0.35]] },
  restart: { f: { d: 'm2', a: 'point', at: 'l', m: 'curious' }, i: [['monitor', [150, 120], 1.2], ['refresh', [150, 114], 0.6]] },
  screenshot: { f: { d: 'f4', m: 'happy', a: 'hold' }, i: [['phone', ['hC', 0, -8], 0.9], ['flash', ['hC', 0, -10], 0.9], ['camera', [160, 52], 0.6]] },
  'plug-in': { f: { d: 'm3', a: 'point', at: 'l' }, i: [['plug', [150, 120], 1.1]] },
  signal: { f: { d: 'f2', m: 'worried', a: 'wave' }, i: [['phone', ['hR', 0, -6], 0.6], ['signal', [46, 56], 1.0]] },
  'share-screen': { f: { d: 'm5', a: 'point', at: 'l', m: 'happy' }, i: [['screenshare', [150, 118], 1.3]] },
  type: { f: { d: 'f3', a: 'hold', at: 'sc' }, i: [['keyboard', [100, 154], 1.2], ['lines', [38, 148], 0.7], ['lines', [162, 148], -0.7]] },
  selfie: { f: [{ d: 'm1', m: 'laugh', at: [4, 52, 0.75] }, { d: 'f1', m: 'happy', a: 'wave', at: [56, 36, 0.92] }], i: [['phone', ['hR1', 0, -8], 0.65, 15], ['sparkle', [30, 50], 0.8]] },
  'video-call': { f: { d: 'm4', a: 'wave', m: 'happy', at: 'l' }, i: [['videocall', [150, 120], 1.3]] },
  delete: { f: { d: 'f5', m: 'surprised', a: 'face', at: 'l' }, i: [['trash', [150, 162], 1.1], ['lines', [150, 132], 0.5, 90], ['file', [150, 110], 0.8, 20]] },
};

const FEELINGS: Record<string, Scene> = {
  relieved: { f: { d: 'm1', m: 'happy' }, i: [['sweat', ['side', -6, 6], 1.2], ['clipboard', [40, 154], 0.9], ['sparkle', [160, 60]]] },
  exhausted: { f: { d: 'f2', m: 'sorry', f: 'dizzy', r: 6 }, i: [['suitcase', [166, 160], 0.9], ['gloom', ['top', 0, -16], 0.8]] },
  overwhelmed: { f: { d: 'm3', m: 'worried', a: 'face' }, i: [['stack', [34, 166], 1.2], ['stack', [166, 166], 1.3], ['stack', [164, 130], 1.0], ['papers', [36, 96], 0.6, -20], ['mail', [168, 60], 0.6, 10]] },
  embarrassed: { f: { d: 'f4', m: 'sorry', a: 'face' }, i: [['cheeks', 'head'], ['sweat', ['side', -60, 0]], ['sweat', ['side', 4, 14]]] },
  homesick: { f: { d: 'f1', m: 'sorry', f: 'cry', at: 'l' }, i: [...thought(150, 54, 'house', 0.9), ['heart', [170, 36], 0.4]] },
  nervous: { f: { d: 'm2', m: 'worried', a: 'chest' }, i: [['sweat', ['side', -10, 16]], ['shake', 'head']] },
  thrilled: { f: { d: 'f3', m: 'excited', a: 'hold' }, i: [['phone', ['hC', 0, -8], 0.8], ['confetti', [50, 50], 1.2], ['confetti', [154, 44], 1.2], ['hearts', [162, 110]]] },
  annoyed: { f: [{ d: 'f2', m: 'annoyed', a: 'chest', at: 'l' }, { d: 'm1', at: 'sr', flip: true }], i: [['anger', ['side', 4, -4], 1.2]] },
  confused: { f: { d: 'm5', m: 'curious', a: 'shrug' }, i: [['question', [40, 50], 1.2], ['question', [168, 64], 0.9]] },
  proud: { f: [{ d: 'om', m: 'happy', a: 'chest', at: 'l' }, { d: 'f3', m: 'excited', a: 'hold', at: 'r', flip: true }], i: [['medal', ['hC1', 0, -6], 0.8], ['sparkle', [100, 40]]] },
  jealous: { f: { d: 'm1', m: 'annoyed', at: [0, 50, 0.78] }, i: [['car2', [150, 162], 1.0], ['sparkle', [172, 128], 0.7], ['sparkle', [124, 134], 0.5]] },
  scared: { b: [['cliff', [64, 138], 1.0]], f: { d: 'f5', m: 'worried', a: 'chest', at: [2, 8, 0.8] }, i: [['shake', 'head'], ['cloud', [164, 150], 0.8], ['cloud', [140, 184], 0.6]] },
  bored: { f: { d: 'm3', a: 'face' }, i: [['dots', [160, 60], 1.2], ['clock', [40, 52], 0.7]] },
  excited: { f: { d: 'm1', m: 'excited', a: 'up' }, i: [['suitcase', [166, 160], 0.8], ['plane', [48, 40], 0.6, -15], ['sparkle', [160, 92]]] },
  disappointed: { f: { d: 'f2', m: 'sorry', f: 'gloom' }, i: [['papers', [162, 152], 0.8], ['cross', [168, 144], 0.6]] },
  grateful: { f: [{ d: 'f4', m: 'happy', a: 'chest', at: 'l' }, { d: 'od', m: 'happy', a: 'hold', at: 'r', flip: true }], i: [['gift', ['hC1', 0, -4], 0.6], ['hearts', [96, 50], 0.9]] },
  'stressed-out': { f: { d: 'm2', m: 'worried', f: 'gloom', a: 'face' }, i: [['clipboard', [38, 160], 0.8], ['stack', [166, 166], 1.1], ['zigzag', [160, 56], 0.8]] },
  upset: { f: [{ d: 'f1', m: 'sorry', f: 'cry', at: 'l' }, { d: 'm1', m: 'worried', at: 'r', flip: true }], i: [['calendar', [100, 36], 0.7], ['heart', [104, 41], 0.25]] },
  'calm-down': { f: { d: 'f5', m: 'happy', a: 'out', f: 'sleep' }, i: [['puff', ['mouth', 28, 0], 0.5], ['leaves', [160, 70]], ['sparkle', [40, 70], 0.7]] },
  lonely: { bg: '#e1e5f0', b: [['building', [28, 116], 1.1], ['building', [172, 104], 1.2], ['moon', [100, 34], 0.7]], f: { d: 'm3', f: 'gloom', at: [64, 92, 0.6] } },
};

const HEALTH: Record<string, Scene> = {
  sore: { f: { d: 'm4', m: 'sorry', a: 'hold' }, i: [['zigzag', ['knee', 0, 0], 0.6], ['zigzag', ['knee', 16, 0], 0.6], ['dumbbell', [166, 172], 0.8]] },
  sneeze: { f: { d: 'f3', m: 'surprised', f: 'sleep' }, i: [['puff', ['mouth', 24, 6], 1.1], ['drops', ['mouth', 42, 0], 0.8], ['tissue', [42, 166], 0.9]] },
  cough: { f: { d: 'm1', m: 'sorry', f: 'sleep', a: 'phone' }, i: [['puff', ['mouth', -26, 6], 0.7], ['puff', ['mouth', -38, -2], 0.4]] },
  'runny-nose': { f: { d: 'f2', m: 'sorry', a: 'phone' }, i: [['puff', ['hR', -2, 0], 0.5], ['tissue', [162, 166], 0.8]] },
  sprain: { f: { d: 'm3', m: 'worried', f: 'cry', at: 'l' }, i: [['bandage', ['feet', 10, -4], 0.6, 30], ['zigzag', ['feet', 10, -16], 0.6], ['ball', [150, 170], 1.0]] },
  dizzy: { f: { d: 'f1', f: 'dizzy', m: 'worried', r: 8 }, i: [['stars', ['top', 0, 0], 1.2]] },
  'take-a-nap': { b: [['sofa', [100, 150], 1.3]], f: { d: 'm2', m: 'happy', f: 'sleep', at: [38, 67, 0.8], r: -90 }, i: [['zzz', [60, 98]]] },
  'work-out': { f: { d: 'm1', m: 'excited', a: 'up' }, i: [['dumbbell', 'hL', 0.6, 90], ['dumbbell', 'hR', 0.6, 90], ['sweat', ['side', -2, 6]]] },
  headache: { f: { d: 'f5', m: 'sorry', a: 'face' }, i: [['zigzag', ['top', -26, 8], 0.7, -30], ['zigzag', ['top', 26, 8], 0.7, 30], ['bolt', ['top', 34, -8], 0.5]] },
  fever: { f: { d: 'm3', m: 'sorry', f: 'sleep' }, i: [['thermo', ['mouth', 14, 2], 0.6, 60], ['cheeks', 'head'], ['heat', ['top', 0, -6], 1]] },
  stomachache: { f: { d: 'f4', m: 'sorry', a: 'chest', f: 'cry' }, i: [['zigzag', ['belly', 0, 8], 0.8]] },
  recover: { ...inBed({ d: 'm5' }, [['scarfon', ['mouth', 0, 14], 0.9], ['teacup', [166, 150], 0.6], ['tissue', [34, 150], 0.6]]) },
  pill: { f: { d: 'f1', a: 'holdR' }, i: [['pills', ['hR', 6, -4], 0.6], ['glasswater', [44, 164], 0.8]] },
  bandage: { f: { d: 'm2', a: 'wave' }, i: [['bandage', ['hR', 0, -6], 0.5]] },
  itchy: { f: { d: 'f3', m: 'annoyed', a: 'chest' }, i: [['mosquito', [156, 52], 1.2], ['zigzag', ['hR', 6, 4], 0.5]] },
  'throw-up': { f: { d: 'm4', m: 'sorry', f: 'dizzy', a: 'phone' }, i: [['gloom', ['top', 0, -14], 0.8], ['zigzag', ['belly', 0, 0], 0.7]] },
  'check-up': { f: [{ d: 'od', m: 'happy', a: 'holdR', at: 'r', flip: true }, { d: 'f2', at: 'l' }], i: [['stethoscope', ['mouth', 0, 26], 0.8], ['clipboard', ['hR', -4, -6], 0.6]] },
  sunburn: { b: [['sun', [164, 36], 1.0], ['waves', [100, 186], 2]], f: { d: 'm1', m: 'sorry' }, i: [['redface', 'head'], ['heat', ['side', 6, 10], 0.8]] },
  'stay-up-late': { bg: '#dfe3f0', b: [['windownight', [44, 64], 0.8], ['tv', [162, 152], 1.1]], f: { d: 'f4', a: 'hold', at: 'sc' }, i: [['popcorn', ['hC', 0, -4], 0.7], ['clock', [164, 40], 0.6]] },
  'get-some-rest': { f: [{ d: 'm2', m: 'sorry', f: 'sleep', at: 'l' }, { d: 'om', m: 'worried', a: 'out', at: 'r', flip: true }], i: thought(60, 30, 'bed', 0.4) },
};

const SOCIAL: Record<string, Scene> = {
  'hang-out': { f: [{ d: 'f1', m: 'happy', a: 'holdR', at: 'l' }, { d: 'f3', m: 'laugh', a: 'holdR', at: 'r', flip: true }], i: [['shopbag', ['hR', 4, 12], 0.6], ['coffeebig', ['hR1', 4, -2], -0.5], ['note', [100, 46], 1.2]] },
  'show-up': { b: [['balloons', [164, 84], 1.2]], f: { d: 'f2', m: 'worried', a: 'hold', at: 'l' }, i: [['gift', ['hC', 0, -2], 0.6], ['clock', [160, 150], 0.6], ['question', [116, 50], 1]] },
  bail: { b: [['balloons', [36, 80], 1.0]], f: { d: 'm1', m: 'sorry', a: 'wave', at: 'r', r: 8 }, i: [['lines', [86, 140], 1]] },
  'rain-check': { f: [{ d: 'f4', m: 'sorry', a: 'chest', at: 'l' }, { d: 'm2', m: 'happy', at: 'r', flip: true }], i: [['calendar', [100, 46], 0.8], ['curve', [100, 18], 0.7]] },
  invite: { f: { d: 'f3', m: 'excited', a: 'hold' }, i: [['envelope', ['hC', 0, -6], 1.0], ['sparkle', [40, 70]], ['hearts', [160, 60]]] },
  host: { b: [['door', [150, 110], 2.2], ['balloons', [44, 60], 0.9]], f: { d: 'om', m: 'happy', a: 'out', at: [62, 40, 0.85] } },
  toast: { f: [{ d: 'm4', m: 'happy', a: 'wave', at: 'l' }, { d: 'f2', m: 'laugh', a: 'wave', at: 'r', flip: true }], i: [['glass', ['hR', 4, -6], 0.7], ['glass', ['hR1', 4, -6], 0.7], ['sparkle', [100, 64], 1.2]] },
  'cheer-up': { f: [{ d: 'f1', m: 'sorry', f: 'cry', at: 'l' }, { d: 'm3', m: 'happy', a: 'hold', at: 'r', flip: true }], i: [['cake', ['hC1', 0, -6], 0.7], ['hearts', [150, 40], 0.8]] },
  'get-along': { f: [{ d: 'm1', m: 'laugh', at: [18, 40, 0.85] }, { d: 'm5', m: 'laugh', at: [80, 40, 0.85], flip: true }], i: [['hearts', [100, 40], 1], ['note', [176, 60]]] },
  'make-friends': { f: [{ d: 'f3', m: 'happy', a: 'wave', at: 'l' }, { d: 'f5', m: 'happy', a: 'wave', at: 'r', flip: true }], i: [['say', [50, 30], 0.8], ['t:Hi!', [50, 26], 1], ['heart', [100, 76], 0.6]] },
  introduce: { f: [{ d: 'm2', m: 'happy', at: [0, 56, 0.7] }, { d: 'f2', m: 'happy', a: 'point', at: [62, 46, 0.75] }, { d: 'm3', m: 'curious', at: [124, 56, 0.7], flip: true }] },
  celebrate: { f: { d: 'f4', m: 'excited', a: 'up', at: 'r' }, i: [['candle', [56, 160], 1.4], ['confetti', [40, 50], 1.2], ['confetti', [150, 30], 1], ['partyhat', ['top', 0, -6], 0.9]] },
  gossip: { f: [{ d: 'm1', at: [150, 86, 0.5], flip: true }, { d: 'f1', m: 'curious', a: 'phone', at: 'l' }, { d: 'f5', m: 'surprised', at: [72, 44, 0.85] }] },
  'small-talk': { f: [{ d: 'm2', at: 'l' }, { d: 'f2', m: 'happy', at: 'r', flip: true }], i: [['say', [56, 30], 0.8], ['cloud', [56, 26], 0.4], ['say', [148, 32], -0.8], ['sun', [148, 28], 0.45], ['sweat', ['side', -6, 6]]] },
  'keep-in-touch': { f: [{ d: 'f3', m: 'happy', a: 'phone', at: 'sl' }, { d: 'm1', m: 'happy', a: 'phone', at: 'sr', flip: true }], i: [['bubble', [100, 46], 0.8], ['heart', [100, 96], 0.5]] },
  'run-into': { f: [{ d: 'f2', m: 'surprised', at: 'l' }, { d: 'od', m: 'surprised', at: 'r', flip: true }], i: [['exclaim', ['top', 0, -10]], ['exclaim', ['top1', 0, -10]], ['shopbag', [22, 164], 0.8]] },
  treat: { f: [{ d: 'm4', m: 'happy', a: 'holdR', at: 'l' }, { d: 'f4', m: 'excited', at: 'r', flip: true }], i: [['card', ['hR', 8, -4], 0.9], ['money', [108, 66], 0.8, -10], ['hearts', [150, 40], 0.7]] },
  'dress-up': { f: [{ d: 'm2', m: 'happy', at: 'l' }, { d: 'f5', m: 'happy', at: 'r', flip: true }], i: [['dress', ['belly1', 0, 4], 1.2], ['sparkle', [100, 40]], ['sparkle', [30, 60], 0.7], ['sparkle', [172, 60], 0.7]] },
  wave: { b: [['crosswalk', [100, 182], 1.4]], f: [{ d: 'f1', m: 'happy', a: 'wave', at: 'sl' }, { d: 'm3', m: 'happy', a: 'wave', at: 'sr', flip: true }] },
  hug: { f: [{ d: 'f3', m: 'happy', a: 'hold', at: [24, 40, 0.85] }, { d: 'm1', m: 'happy', a: 'hold', at: [74, 40, 0.85], flip: true }], i: [['hearts', [100, 40], 1], ['suitcase', [178, 160], 0.7]] },
};

const WEATHER: Record<string, Scene> = {
  pouring: { b: [['window', [100, 82], 1.4], ['cloudgray', [100, 50], 1.0], ['rain', [80, 76], 1.3], ['rain', [112, 100], 1.3]], f: { d: 'f1', m: 'worried', at: [60, 100, 0.55] } },
  drizzle: { b: [['cloud', [100, 26], 1.3]], f: { d: 'm1', m: 'happy', a: 'out' }, i: [['drizzle', [100, 50], 1.6], ['drizzle', [56, 76], 1.2], ['drizzle', [150, 80], 1.2]] },
  chilly: { f: { d: 'f2', m: 'worried', a: 'chest' }, i: [['scarfon', ['mouth', 0, 14], 0.9], ['wind', [36, 60], 0.8], ['cold', 'head']] },
  humid: { b: [['sun', [166, 36], 0.9]], f: { d: 'm3', m: 'sorry', a: 'holdR' }, i: [['fan', ['hR', 0, -6], 0.8], ['sweat', ['side', -34, -6]], ['sweat', ['side', 0, 22]], ['drops', [38, 104], 0.8]] },
  freezing: { bg: '#dde9f6', f: { d: 'f4', m: 'worried', a: 'chest' }, i: [['snow', [40, 50], 0.8], ['snow', [162, 40], 1], ['snow', [156, 124], 0.6], ['snow', [36, 130], 0.6], ['shake', 'head'], ['scarfon', ['mouth', 0, 14], 0.9]] },
  boiling: { bg: '#fdf0dc', b: [['sun', [100, 30], 1.2]], f: { d: 'm2', m: 'sorry', at: [40, 44, 0.9] }, i: [['heat', ['top', -36, 8], 1], ['heat', ['top', 36, 8], 1], ['thermohot', [172, 140], 1.2]] },
  breeze: { b: [['waves', [100, 178], 2]], f: { d: 'f5', m: 'happy', f: 'sleep', at: [40, 20, 1] }, i: [['wind', [162, 80], 0.8], ['leaves', [172, 56]]] },
  storm: { bg: '#d6dbe6', b: [['cloudgray', [56, 34], 1.3], ['cloudgray', [150, 30], 1.2], ['rain', [56, 62], 1.2], ['bolt', [110, 62], 1.2]], f: { d: 'm4', m: 'worried', at: [40, 44, 0.9] } },
  thunder: { b: [['cloudgray', [100, 26], 1.3]], f: { d: 'f3', m: 'surprised', a: 'face' }, i: [['bolt', [162, 56], 0.9], ['bang', [38, 64], 1.0], ['bang', [168, 96], 0.7]] },
  lightning: { b: [['cloudgray', [124, 24], 1.3], ['tree', [140, 138], 1.3], ['bang', [138, 104], 1.1], ['bolt', [132, 62], 1.3]], f: { d: 'm1', m: 'surprised', at: 'sl' } },
  foggy: { b: [['car', [100, 154], 1.4], ['roadsign', [168, 120], 0.8]], i: [['fog', [100, 72], 1.6], ['fog', [100, 146], 1.6]] },
  sunny: { b: [['sun', [162, 40], 1.1]], f: { d: 'f1', m: 'happy', a: 'wave' }, i: [['sunglasses', 'eyes', 1.1]] },
  cloudy: { b: [['cloud', [56, 40], 1.2], ['cloudgray', [150, 34], 1.3], ['cloud', [110, 62], 0.9]], f: { d: 'm5', at: [40, 44, 0.9] } },
  soaked: { b: [['rain', [100, 22], 1.4]], f: { d: 'm2', m: 'sorry' }, i: [['drops', ['top', -28, 10], 1], ['drops', ['belly', 22, 0], 1], ['drops', ['knee', -12, 0], 0.8], ['puddle', [100, 186], 0.9]] },
  umbrella: { b: [['rain', [30, 60], 1.2], ['rain', [170, 70], 1.2]], f: { d: 'f4', m: 'happy', a: 'wave' }, i: [['umbrella', ['hR', -14, -38], 1.7, -14]] },
  forecast: { f: { d: 'f2', a: 'point', at: 'l', m: 'happy' }, i: [['tv_weather', [150, 100], 1.4]] },
  'heat-wave': { bg: '#fdf0dc', b: [['sun', [162, 36], 1.2]], f: { d: 'm3', m: 'sorry', f: 'dizzy' }, i: [['thermohot', [38, 122], 1.3], ['heat', ['top', 0, -8], 1.2]] },
  rainbow: { b: [['rainbow', [100, 82], 1.6], ['cloud', [42, 88], 0.7], ['cloud', [160, 88], 0.7]], f: { d: 'f3', m: 'excited', a: 'point', at: [30, 54, 0.8] } },
  windy: { f: { d: 'm1', m: 'worried', r: -10, a: 'holdR' }, i: [['umbrella', ['hR', 10, -10], 0.9, 150], ['wind', [36, 70], 1], ['leaves', [160, 80], 1.2], ['leaves', [40, 146]]] },
  flood: { f: { d: 'm5', m: 'worried' }, i: [['waves', [100, 166], 2.2], ['car', [40, 160], 0.6, -10]] },
};

const AVIATION: Record<string, Scene> = {
  runway: { b: [['runway', [100, 150], 1.7], ['tower', [178, 100], 0.9]], i: [['plane', [100, 110], 0.5]] },
  'take-off': { b: [['runway', [100, 178], 1.7], ['cloud', [160, 40], 0.7]], i: [['lines', [40, 134], 1.0, -20], ['plane', [104, 100], 1.3, -20]] },
  land: { bg: '#d6dbe6', b: [['cloudgray', [50, 30], 1.1], ['rain', [50, 56], 1.0], ['rain', [150, 60], 1.0], ['runway', [100, 180], 1.7]], i: [['plane', [110, 110], 1.2, 12]] },
  cockpit: { f: [{ d: 'm4', m: 'happy', at: [4, 40, 0.8] }, { d: 'm1', at: [100, 40, 0.8], flip: true }], i: [['cap', ['top', 0, 10], 0.85], ['cap', ['top1', 0, 10], 0.85], ['panel', [100, 172], 2.4]] },
  'cabin-crew': { b: [['seat', [154, 150], 1.2]], f: { d: 'f2', m: 'happy', a: 'hold', at: 'l' }, i: [['tray', ['hC', 0, -4], 1.0]] },
  captain: { f: { d: 'm4', m: 'happy', a: 'phone' }, i: [['cap', ['top', 0, 10], 1.0], ['mic', ['hR', -2, 2], 0.5], ['say', [166, 40], 0.7]] },
  'first-officer': { f: { d: 'm1', a: 'hold' }, i: [['cap', ['top', 0, 10], 1.0], ['panel', [100, 186], 2]] },
  uniform: { f: { d: 'm4', m: 'happy' }, i: [['cap', ['top', 0, 10], 1.0], ['sparkle', [40, 80]], ['sparkle', [162, 70], 0.8]] },
  'air-traffic-control': { b: [['tower', [44, 110], 1.6], ['plane', [150, 46], 0.7, -10]], f: { d: 'f3', at: 'r', flip: true }, i: [['headset', ['eyes', 0, -6], 1.4]] },
  'seat-belt-sign': { b: [['seatsign', [100, 66], 2.2]], f: { d: 'f1', a: 'hold', at: [55, 92, 0.62] }, i: [['seatbelt', 'hC', 0.6], ['note', [164, 36], 1.2]] },
  altitude: { b: [['cloud', [50, 152], 1.0], ['cloud', [150, 172], 1.2]], i: [['plane', [110, 86], 1.2], ['altimeter', [40, 40], 0.9]] },
  taxi: { b: [['runway', [100, 180], 1.7], ['tower', [172, 100], 0.9]], i: [['plane', [90, 132], 1.0], ['arrowright', [140, 160], 0.9]] },
  'emergency-exit': { b: [['exit', [100, 36], 1.6]], f: { d: 'f2', a: 'point', at: 'l' }, i: [['planewindow', [160, 124], 0.9]] },
  'life-jacket': { f: { d: 'm2' }, i: [['lifevest', ['belly', 0, -6], 1.4]] },
  simulator: { b: [['simulator', [138, 122], 1.6]], f: { d: 'f4', m: 'excited', at: 'l' } },
  checklist: { f: { d: 'm4', a: 'hold' }, i: [['cap', ['top', 0, 10], 1.0], ['clipboard', ['hC', 0, -10], 1.0]] },
  crosswind: { b: [['windsock', [40, 120], 1.3], ['runway', [100, 186], 1.7]], i: [['wind', [62, 50], 1.0], ['plane', [124, 92], 1.1, -8]] },
  headset: { f: { d: 'f3', m: 'happy', a: 'face' }, i: [['headset', ['eyes', 0, -6], 1.4]] },
  briefing: { b: [['board', [40, 90], 1.0]], f: [{ d: 'm4', a: 'point', at: [60, 52, 0.75], flip: true }, { d: 'f2', at: [124, 60, 0.7], flip: true }], i: [['cap', ['top', 0, 10], 0.95]] },
  hangar: { b: [['hangar', [100, 120], 1.9]], f: { d: 'm3', m: 'happy', a: 'holdR', at: [146, 100, 0.55] }, i: [['wrench', ['hR', 4, -4], 0.8]] },
};

const PACKS: [string, string, Record<string, Scene>][] = [
  ['home', '#fdf3e7', HOME],
  ['accidents', '#fdeeee', ACCIDENTS],
  ['food', '#fff4e0', FOOD],
  ['airport', '#e9f2fc', AIRPORT],
  ['around', '#eef5ea', AROUND],
  ['office', '#eef1f7', OFFICE],
  ['tech', '#ecf3fb', TECH],
  ['feelings', '#fbeff4', FEELINGS],
  ['health', '#eaf6f1', HEALTH],
  ['social', '#f8f0fb', SOCIAL],
  ['weather', '#e8f3fb', WEATHER],
  ['aviation', '#e6eef9', AVIATION],
];

/** Every drawing, by card id, with its pack's background colour. */
export const ART: Record<string, { scene: Scene; bg: string; pack: string }> = Object.fromEntries(
  PACKS.flatMap(([pack, bg, scenes]) => Object.entries(scenes).map(([id, scene]) => [id, { scene, bg, pack }])),
);

/** The card's drawing, or null when it has none. */
export function VocabArt({ id, className }: { id: string; className?: string }) {
  const a = ART[id];
  return a ? <SceneArt scene={a.scene} bg={a.bg} className={className} /> : null;
}
