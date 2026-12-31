import clsx from 'clsx';
import { useReducedMotion } from 'framer-motion';
import { useEffect, useState, type ReactNode } from 'react';
import type { DesignId, Mood } from './types';

/**
 * The scene characters from the original Picture Grammar site (pure SVG, the
 * user's own designs f1–f5, m1–m5, om, od), ported to React. Same drawings and
 * moods; blinking and mouth movement run here, `talking` comes from the scene.
 */
const LINE = '#3b322a';
const SKIN = { a: '#f7dfc8', b: '#edc7a4', c: '#dcaa82' } as const;
const HAIR = { black: '#2b2521', dark: '#47332a', brown: '#6b4a34', chestnut: '#87573b', gray: '#a39d95', ash: '#6f6862' } as const;

const BACK: Record<string, string> = {
  bob: 'M26,58 C23,26 97,26 94,58 L96,88 Q93,96 84,92 L36,92 Q27,96 24,88 Z',
  long: 'M26,58 C22,24 98,24 94,58 L99,124 Q92,131 82,125 L38,125 Q28,131 21,124 Z',
  pony: 'M28,58 C24,26 96,26 92,58 Z M32,40 C8,44 6,86 18,104 C24,86 26,66 36,52 Z',
  wavy: 'M26,58 C22,24 98,24 94,58 C100,74 92,86 100,100 C96,112 86,108 82,116 L38,116 C34,108 24,112 20,100 C28,86 20,74 26,58 Z',
  bun: 'M28,58 C24,26 96,26 92,58 Z M60,8 a11,11 0 1,0 0.1,0 Z',
  short: 'M28,58 C25,24 95,24 92,58 Z',
};
const TOP = 'M27,62 C24,26 44,15 60,15 C78,15 96,26 93,62';
const FRONT: Record<string, string> = {
  straight: TOP + ' L90,64 L89,46 Q60,39 31,46 L30,64 Z',
  swept: TOP + ' L90,62 L88,44 Q70,29 46,47 Q38,44 31,50 L30,64 Z',
  part: TOP + ' L91,66 Q87,40 62,29 Q60,27 58,29 Q35,40 29,66 Z',
  spiky: TOP + ' L91,54 L86,40 L80,46 L74,35 L68,44 L60,33 L54,44 L46,35 L42,46 L34,41 L29,55 Z',
  messy: TOP + ' L91,55 Q86,44 80,48 Q76,37 68,46 Q62,35 56,46 Q48,37 42,48 Q36,43 29,55 Z',
  volume: 'M28,58 C23,16 46,6 62,8 C81,8 99,21 92,58 L90,48 Q70,35 40,44 L30,58 Z',
  neat: TOP + ' L91,55 L90,44 Q78,31 56,37 Q40,35 30,46 L29,57 Z',
  buzz: TOP + ' L91,54 L90,48 Q60,38 30,48 L29,54 Z',
  pixie: TOP + ' L91,56 Q88,40 70,40 Q60,30 44,40 Q34,42 29,58 Z',
};

type Design = {
  skin: keyof typeof SKIN;
  hair: keyof typeof HAIR;
  back: string;
  front: string;
  outfit: string;
  style: 'blouse' | 'blazer' | 'tee' | 'hoodie' | 'cardigan' | 'shirt';
  trim?: string;
  tie?: string;
  glasses?: boolean;
  older?: boolean;
};
const DESIGNS: Record<DesignId, Design> = {
  f1: { skin: 'a', hair: 'dark', back: 'bob', front: 'straight', outfit: '#9fb3c8', style: 'blouse' },
  f2: { skin: 'a', hair: 'black', back: 'long', front: 'part', outfit: '#d8c4a4', style: 'blazer', trim: '#8a7a62' },
  f3: { skin: 'b', hair: 'brown', back: 'pony', front: 'swept', outfit: '#a9b8a0', style: 'tee' },
  f4: { skin: 'b', hair: 'black', back: 'short', front: 'pixie', outfit: '#c4a5ad', style: 'hoodie' },
  f5: { skin: 'a', hair: 'chestnut', back: 'wavy', front: 'swept', outfit: '#ece3d2', style: 'cardigan', trim: '#b49a7a' },
  m1: { skin: 'b', hair: 'black', back: 'short', front: 'spiky', outfit: '#7d8a99', style: 'hoodie' },
  m2: { skin: 'a', hair: 'dark', back: 'short', front: 'neat', outfit: '#ffffff', style: 'shirt', tie: '#4f5d75' },
  m3: { skin: 'c', hair: 'black', back: 'short', front: 'messy', outfit: '#a3a17a', style: 'tee' },
  m4: { skin: 'b', hair: 'brown', back: 'short', front: 'volume', outfit: '#4f5d75', style: 'blazer', trim: '#2f3a4d' },
  m5: { skin: 'a', hair: 'black', back: 'short', front: 'buzz', outfit: '#c98f74', style: 'shirt', glasses: true },
  om: { skin: 'b', hair: 'ash', back: 'bun', front: 'part', outfit: '#b7a3b8', style: 'cardigan', trim: '#8d7a8e', older: true },
  od: { skin: 'b', hair: 'gray', back: 'short', front: 'neat', outfit: '#d6d0c4', style: 'shirt', tie: '#7a4b3a', glasses: true, older: true },
};

const P = ({ d, fill = 'none', w = 1.6, stroke = LINE, ...rest }: { d: string; fill?: string; w?: number; stroke?: string; opacity?: number }) => (
  <path d={d} fill={fill} stroke={stroke} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" {...rest} />
);

const EX = 48, EY = 60, EX2 = 72;
function Eyes({ mood }: { mood: Mood }) {
  const open = (x: number, r: number, ry: number, sparkle?: boolean) => (
    <g key={x}>
      <ellipse cx={x} cy={EY} rx={r} ry={ry} fill={LINE} />
      <circle cx={x + 1.2} cy={EY - 1.6} r={1.1} fill="#fff" />
      {sparkle && <circle cx={x - 1.2} cy={EY + 1.6} r={0.7} fill="#fff" />}
    </g>
  );
  const arc = (x: number) => <P key={x} d={`M${x - 4},${EY + 1} Q${x},${EY - 4} ${x + 4},${EY + 1}`} w={2} />;
  switch (mood) {
    case 'happy':
      return <>{[arc(EX), arc(EX2)]}</>;
    case 'laugh':
      return (
        <>
          <P d={`M${EX - 4},${EY - 3} L${EX + 2},${EY} L${EX - 4},${EY + 3}`} w={2} />
          <P d={`M${EX2 + 4},${EY - 3} L${EX2 - 2},${EY} L${EX2 + 4},${EY + 3}`} w={2} />
        </>
      );
    case 'surprised':
      return (
        <>
          {[EX, EX2].map((x) => (
            <g key={x}>
              <circle cx={x} cy={EY} r={5} fill="#fff" stroke={LINE} strokeWidth={1.6} />
              <circle cx={x} cy={EY} r={2.2} fill={LINE} />
            </g>
          ))}
        </>
      );
    case 'thinking':
      return (
        <>
          {[EX, EX2].map((x) => (
            <g key={x}>
              <ellipse cx={x + 1.5} cy={EY - 1.5} rx={2.8} ry={3.8} fill={LINE} />
              <circle cx={x + 2.4} cy={EY - 3} r={1} fill="#fff" />
            </g>
          ))}
        </>
      );
    case 'annoyed':
      return (
        <>
          {[EX, EX2].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={EY + 1} rx={3} ry={3} fill={LINE} />
              <P d={`M${x - 4.5},${EY - 1} L${x + 4.5},${EY - 1}`} w={2} />
            </g>
          ))}
        </>
      );
    case 'sorry':
      return <>{[open(EX, 2.6, 3.4), open(EX2, 2.6, 3.4)]}</>;
    case 'excited':
      return <>{[open(EX, 3.4, 4.8, true), open(EX2, 3.4, 4.8, true)]}</>;
    default:
      return <>{[open(EX, 3, 4.2), open(EX2, 3, 4.2)]}</>;
  }
}
/** Extra faces for Picture Vocab drawings, drawn instead of the mood's eyes. */
export type Face = 'sleep' | 'dizzy' | 'cry' | 'wink' | 'gloom';
function FaceEyes({ face, mood }: { face: Face; mood: Mood }) {
  switch (face) {
    case 'sleep':
      return <>{[EX, EX2].map((x) => <P key={x} d={`M${x - 4},${EY} Q${x},${EY + 3.5} ${x + 4},${EY}`} w={2} />)}</>;
    case 'dizzy':
      return (
        <>
          {[EX, EX2].map((x) => (
            <P key={x} d={`M${x},${EY} m-1,0 a1,1 0 1,1 2,0 a2,2 0 1,1 -4,0 a3,3 0 1,1 6,0 a4,4 0 1,1 -8,0`} w={1.4} />
          ))}
        </>
      );
    case 'cry':
      return (
        <>
          {[EX, EX2].map((x) => (
            <g key={x}>
              <P d={`M${x - 4},${EY + 1} Q${x},${EY - 3} ${x + 4},${EY + 1}`} w={2} />
              <P d={`M${x - 1},${EY + 3} Q${x - 3},${EY + 10} ${x - 1},${EY + 16} Q${x + 2},${EY + 10} ${x + 1},${EY + 3} Z`} fill="#bcd9f2" stroke="#7f9fc9" w={1} />
            </g>
          ))}
        </>
      );
    case 'wink':
      return (
        <>
          <P d={`M${EX - 4},${EY + 1} Q${EX},${EY - 4} ${EX + 4},${EY + 1}`} w={2} />
          <ellipse cx={EX2} cy={EY} rx={3} ry={4.2} fill={LINE} />
          <circle cx={EX2 + 1.2} cy={EY - 1.6} r={1.1} fill="#fff" />
        </>
      );
    case 'gloom':
      return (
        <>
          <Eyes mood={mood} />
          <g stroke="#8a9bb8" strokeWidth={1.4} strokeLinecap="round">
            {[44, 52, 60, 68, 76].map((x) => (
              <path key={x} d={`M${x},34 L${x},${44 - Math.abs(60 - x) / 4}`} />
            ))}
          </g>
        </>
      );
  }
}

/** Moods drawn with closed eyes do not blink. */
const EYES_CLOSED: Partial<Record<Mood, true>> = { happy: true, laugh: true };

const BROWS: Record<Mood, number[][]> = {
  neutral: [[-4, -9, 4, -9], [-4, -9, 4, -9]],
  happy: [[-4, -10, 4, -11], [-4, -11, 4, -10]],
  laugh: [[-4, -10, 4, -11], [-4, -11, 4, -10]],
  surprised: [[-4, -13, 4, -14], [-4, -14, 4, -13]],
  curious: [[-4, -9, 4, -9], [-4, -13, 4, -12]],
  thinking: [[-4, -10, 4, -12], [-4, -11, 4, -10]],
  sorry: [[-4, -9, 4, -12], [-4, -12, 4, -9]],
  annoyed: [[-4, -11, 4, -8], [-4, -8, 4, -11]],
  worried: [[-4, -9, 4, -12], [-4, -12, 4, -9]],
  excited: [[-4, -12, 4, -13], [-4, -13, 4, -12]],
};

const MY = 73;
const MOUTH: Record<Mood, string> = {
  neutral: `M56,${MY} Q60,${MY + 2} 64,${MY}`,
  happy: `M54,${MY - 1} Q60,${MY + 5} 66,${MY - 1}`,
  laugh: `M53,${MY - 2} Q60,${MY - 2} 67,${MY - 2} Q66,${MY + 8} 60,${MY + 8} Q54,${MY + 8} 53,${MY - 2} Z`,
  surprised: `M60,${MY - 3} a3,3.6 0 1,0 0.1,0 Z`,
  curious: `M60,${MY - 1.5} a2,2.2 0 1,0 0.1,0 Z`,
  thinking: `M56,${MY + 1} Q59,${MY - 1} 61,${MY + 1} T65,${MY}`,
  sorry: `M55,${MY + 1} Q57,${MY - 1} 59,${MY + 1} T63,${MY + 1} T66,${MY}`,
  annoyed: `M55,${MY + 1} L65,${MY}`,
  worried: `M55,${MY + 2} Q60,${MY - 2} 65,${MY + 2}`,
  excited: `M53,${MY - 2} Q60,${MY - 2} 67,${MY - 2} Q65,${MY + 7} 60,${MY + 7} Q55,${MY + 7} 53,${MY - 2} Z`,
};
const FILLED: Partial<Record<Mood, true>> = { laugh: true, surprised: true, curious: true, excited: true };

function Mouth({ mood, open }: { mood: Mood; open: number }) {
  if (open) {
    const h = 2 + open * 4;
    return <P d={`M55,${MY - 1} Q60,${MY - 2} 65,${MY - 1} Q64,${MY + h} 60,${MY + h} Q56,${MY + h} 55,${MY - 1} Z`} fill="#7a3b33" w={1.4} />;
  }
  return <P d={MOUTH[mood]} fill={FILLED[mood] ? '#7a3b33' : 'none'} />;
}

function Extras({ mood }: { mood: Mood }) {
  const blush = ({ happy: 0.55, laugh: 0.6, excited: 0.6, sorry: 0.45, surprised: 0.3 } as Partial<Record<Mood, number>>)[mood];
  const out: ReactNode[] = [];
  if (blush) [40, 80].forEach((x) => out.push(<ellipse key={`b${x}`} cx={x} cy={68} rx={4.5} ry={2.4} fill="#e9a0a0" opacity={blush} />));
  if (mood === 'worried' || mood === 'sorry') out.push(<P key="sweat" d="M90,38 Q95,46 92,50 Q87,50 87,45 Q87,42 90,38 Z" fill="#d6e6fb" stroke="#7f9fc9" w={1.2} />);
  if (mood === 'curious' || mood === 'thinking')
    out.push(
      <g key="q" transform="translate(96,14)">
        <P d="M0,6 Q0,0 6,0 Q12,0 12,6 Q12,10 7,12 L7,15" stroke="var(--color-accent)" w={2} />
        <circle cx={7} cy={19.5} r={1.3} fill="var(--color-accent)" />
      </g>,
    );
  if (mood === 'annoyed')
    out.push(
      <g key="ann" transform="translate(86,22)" stroke="var(--color-text-dim)" strokeWidth={1.8} strokeLinecap="round" fill="none">
        {['M0,4 Q4,4 4,0', 'M8,0 Q8,4 12,4', 'M0,8 Q4,8 4,12', 'M8,12 Q8,8 12,8'].map((d) => (
          <path key={d} d={d} />
        ))}
      </g>,
    );
  if (mood === 'excited' || mood === 'laugh')
    out.push(
      <g key="ex" stroke="var(--color-accent)" strokeWidth={1.6} strokeLinecap="round">
        {['M98,30 L104,26', 'M100,40 L108,40', 'M98,50 L104,54'].map((d) => (
          <path key={d} d={d} />
        ))}
      </g>,
    );
  if (mood === 'surprised')
    out.push(
      <g key="sur" stroke={LINE} strokeWidth={1.6} strokeLinecap="round">
        {['M24,22 L20,16', 'M60,10 L60,3', 'M96,22 L100,16'].map((d) => (
          <path key={d} d={d} />
        ))}
      </g>,
    );
  return <>{out}</>;
}

/**
 * Arm poses for Picture Vocab drawings. Angles turn each arm around its
 * shoulder (0 = straight down, positive = clockwise on screen); `z` says which
 * layer the arm sits in: 0 behind the body, 1 in front of the body, 2 in front
 * of the face. 'down' is the scenes' original pose.
 */
export const ARMS = {
  down: { l: 10, r: -10 },
  up: { l: 155, r: -155 },
  wave: { l: 10, r: -150 },
  point: { l: 10, r: -95 },
  out: { l: 35, r: -35 },
  shrug: { l: 100, r: -100 },
  hold: { l: -35, r: 35, lz: 1, rz: 1 },
  holdR: { l: 10, r: 35, rz: 1 },
  chest: { l: -70, r: 70, lz: 1, rz: 1 },
  face: { l: 188, r: 172, lz: 2, rz: 2 },
  phone: { l: 10, r: 165, rz: 2 },
} as const satisfies Record<string, { l: number; r: number; lz?: 0 | 1 | 2; rz?: 0 | 1 | 2 }>;
export type Arms = keyof typeof ARMS;
export const SHOULDER = { l: [38, 92], r: [82, 92] } as const;
const ARM_LEN = 27;
/** Where a hand ends up, in the chibi's 120×160 space. */
export function handAt(arms: Arms, side: 'l' | 'r'): [number, number] {
  const a = (ARMS[arms][side] * Math.PI) / 180;
  const [x, y] = SHOULDER[side];
  return [x - ARM_LEN * Math.sin(a), y + ARM_LEN * Math.cos(a)];
}

function Arm({ side, arms, d }: { side: 'l' | 'r'; arms: Arms; d: Design }) {
  const [x, y] = SHOULDER[side];
  const [hx, hy] = handAt(arms, side);
  return (
    <g>
      <rect x={x - 5.5} y={y - 2} width={11} height={ARM_LEN + 1} rx={5.5} fill={d.outfit} stroke={LINE} strokeWidth={1.5} transform={`rotate(${ARMS[arms][side]} ${x} ${y})`} />
      <circle cx={hx} cy={hy} r={4.6} fill={SKIN[d.skin]} stroke={LINE} strokeWidth={1.4} />
    </g>
  );
}
const armZ = (arms: Arms, side: 'l' | 'r'): number => (ARMS[arms] as { lz?: number; rz?: number })[side === 'l' ? 'lz' : 'rz'] ?? 0;
const ArmsAt = ({ arms, d, z }: { arms: Arms; d: Design; z: number }) => (
  <>
    {(['l', 'r'] as const).filter((sd) => armZ(arms, sd) === z).map((sd) => <Arm key={sd} side={sd} arms={arms} d={d} />)}
  </>
);

function Body({ d, arms = 'down' }: { d: Design; arms?: Arms }) {
  const skin = SKIN[d.skin];
  const t = d.trim ?? 'rgba(59,50,42,0.35)';
  let detail: ReactNode = <P d="M53,87 Q60,92 67,87" w={1.3} />;
  switch (d.style) {
    case 'blazer':
      detail = (
        <>
          <P d="M51,87 L60,104 L69,87" fill="#fff" w={1.3} />
          <P d="M51,87 L47,100 L56,98 L60,104" fill={d.outfit} stroke={t} w={1.3} />
          <P d="M69,87 L73,100 L64,98 L60,104" fill={d.outfit} stroke={t} w={1.3} />
        </>
      );
      break;
    case 'shirt':
      detail = (
        <>
          <P d="M52,87 L60,95 L68,87" w={1.3} />
          {d.tie ? <P d="M58,95 L62,95 L63,112 L60,116 L57,112 Z" fill={d.tie} w={1.2} /> : <circle cx={60} cy={104} r={1} fill={LINE} />}
        </>
      );
      break;
    case 'hoodie':
      detail = (
        <>
          <P d="M48,88 Q60,98 72,88" w={1.3} />
          <P d="M55,94 L55,104 M65,94 L65,104" w={1.2} />
          <P d="M48,114 L72,114" stroke={t} w={1.2} />
        </>
      );
      break;
    case 'cardigan':
      detail = (
        <>
          <P d="M53,87 L60,96 L67,87" fill="#ece3d2" w={1.2} />
          <P d="M60,96 L60,128" stroke={t === d.outfit ? LINE : t} w={1.4} />
          {[104, 112, 120].map((y) => (
            <circle key={y} cx={63} cy={y} r={1.2} fill={t} />
          ))}
        </>
      );
      break;
    case 'blouse':
      detail = <P d="M52,87 Q60,94 68,87" fill="#fff" w={1.3} />;
      break;
  }
  return (
    <g>
      <rect x={47} y={126} width={10} height={20} rx={3} fill="#4a4f5c" stroke={LINE} strokeWidth={1.4} />
      <rect x={63} y={126} width={10} height={20} rx={3} fill="#4a4f5c" stroke={LINE} strokeWidth={1.4} />
      <ellipse cx={51} cy={148} rx={7} ry={3.6} fill={LINE} />
      <ellipse cx={69} cy={148} rx={7} ry={3.6} fill={LINE} />
      {arms === 'down' ? (
        <>
          <g>
            <rect x={33} y={90} width={11} height={28} rx={5.5} fill={d.outfit} stroke={LINE} strokeWidth={1.5} transform="rotate(10 38 92)" />
            <circle cx={34} cy={119} r={4.6} fill={skin} stroke={LINE} strokeWidth={1.4} />
          </g>
          <g>
            <rect x={76} y={90} width={11} height={28} rx={5.5} fill={d.outfit} stroke={LINE} strokeWidth={1.5} transform="rotate(-10 82 92)" />
            <circle cx={86} cy={119} r={4.6} fill={skin} stroke={LINE} strokeWidth={1.4} />
          </g>
        </>
      ) : (
        <ArmsAt arms={arms} d={d} z={0} />
      )}
      <rect x={55} y={80} width={10} height={10} fill={skin} stroke={LINE} strokeWidth={1.4} />
      <P d="M42,94 Q42,87 51,87 L69,87 Q78,87 78,94 L80,128 L40,128 Z" fill={d.outfit} />
      {detail}
      {arms !== 'down' && <ArmsAt arms={arms} d={d} z={1} />}
    </g>
  );
}

export type Reaction = { kind: 'nod' | 'lean'; n: number };

function Figure({
  d,
  mood,
  facing,
  blink = false,
  open = 0,
  look = 0,
  headClass = 'chibi-head',
  headKey = 'h',
  arms = 'down',
  face,
}: {
  d: Design;
  mood: Mood;
  facing: 'left' | 'right';
  blink?: boolean;
  open?: number;
  look?: number;
  headClass?: string;
  headKey?: string;
  arms?: Arms;
  face?: Face;
}) {
  return (
    <g transform={facing === 'left' ? 'translate(120,0) scale(-1,1)' : undefined}>
      <g key={`b${headKey}`} className={headClass}>
        {BACK[d.back] && <P d={BACK[d.back]} fill={HAIR[d.hair]} />}
      </g>
      <Body d={d} arms={arms} />
      <g key={headKey} className={headClass}>
        <ellipse cx={60} cy={56} rx={31} ry={29} fill={SKIN[d.skin]} stroke={LINE} strokeWidth={1.6} />
        <g>
          <g>
            {(BROWS[mood] ?? BROWS.neutral).map(([a, b, c, e], i) => {
              const x = i ? EX2 : EX;
              return <P key={i} d={`M${x + a},${EY + b} L${x + c},${EY + e}`} w={1.8} />;
            })}
          </g>
          <g className={clsx('chibi-eyes', blink && !face && !EYES_CLOSED[mood] && 'shut')} transform={look ? `translate(${look * 1.6},0)` : undefined}>
            {face ? <FaceEyes face={face} mood={mood} /> : <Eyes mood={mood} />}
          </g>
          <Mouth mood={mood} open={open} />
          {d.older && <P d="M41,66 Q44,68 47,66 M73,66 Q76,68 79,66" stroke="rgba(59,50,42,0.4)" w={1} />}
          {d.glasses && (
            <g fill="rgba(255,255,255,0.15)" stroke={LINE} strokeWidth={1.4}>
              <rect x={EX - 7} y={EY - 6} width={14} height={11} rx={4} />
              <rect x={EX2 - 7} y={EY - 6} width={14} height={11} rx={4} />
              <path d={`M${EX + 7},${EY - 1} L${EX2 - 7},${EY - 1}`} />
            </g>
          )}
        </g>
        <g key={mood} className="chibi-extras">
          <Extras mood={mood} />
        </g>
        <P d={FRONT[d.front]} fill={HAIR[d.hair]} />
      </g>
      {arms !== 'down' && <ArmsAt arms={arms} d={d} z={2} />}
    </g>
  );
}

/** A still chibi as an SVG group in its 120×160 space, for Picture Vocab drawings. */
export function ChibiFigure({ design, mood = 'neutral', arms = 'down', face, facing = 'right' }: { design: string; mood?: Mood; arms?: Arms; face?: Face; facing?: 'left' | 'right' }) {
  return <Figure d={DESIGNS[design as DesignId] ?? DESIGNS.f1} mood={mood} facing={facing} arms={arms} face={face} />;
}

export function Chibi({
  design,
  mood = 'neutral',
  facing = 'right',
  talking = false,
  look = 0,
  reaction,
  className,
}: {
  design: string;
  mood?: Mood;
  facing?: 'left' | 'right';
  talking?: boolean;
  /** Shift the eyes toward a partner: -1 left, 1 right (character space). */
  look?: number;
  /** Bump `n` to replay a head movement. */
  reaction?: Reaction;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const d = DESIGNS[design as DesignId] ?? DESIGNS.f1;
  const [blink, setBlink] = useState(false);
  const [open, setOpen] = useState(0);

  useEffect(() => {
    if (reduce) return;
    let t: number;
    let t2: number;
    const loop = () => {
      setBlink(true);
      t2 = window.setTimeout(() => setBlink(false), 110);
      t = window.setTimeout(loop, 2200 + Math.random() * 3200);
    };
    t = window.setTimeout(loop, 1200 + Math.random() * 2000);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(t2);
    };
  }, [reduce]);

  useEffect(() => {
    if (!talking || reduce) {
      setOpen(0);
      return;
    }
    let close: number;
    const id = window.setInterval(() => {
      setOpen(0.5 + Math.random() * 0.5);
      window.clearTimeout(close);
      close = window.setTimeout(() => setOpen(0.15), 130);
    }, 220);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(close);
    };
  }, [talking, reduce]);

  const headClass = clsx('chibi-head', !reduce && reaction && reaction.n > 0 && reaction.kind);
  const headKey = reaction ? `${reaction.kind}${reaction.n}` : 'h';
  return (
    <svg viewBox="0 0 120 160" className={clsx('gg-chibi', className)} aria-hidden="true">
      <Figure d={d} mood={mood} facing={facing} blink={blink} open={open} look={look} headClass={headClass} headKey={headKey} />
    </svg>
  );
}
