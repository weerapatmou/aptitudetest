import type { ReactNode } from 'react';
import { C } from './props';

/**
 * More props for Picture Vocab, in the same line style as props.tsx: animals,
 * food, clothes, buildings and places, music and sport, school and home.
 * Each is drawn around (0, 0), about 40 units across.
 */
const L = '#3b322a';
const S = { stroke: L, strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const T = { ...S, strokeWidth: 1.2 } as const;
const P = ({ d, f = 'none', w }: { d: string; f?: string; w?: number }) => <path d={d} fill={f} {...S} strokeWidth={w ?? 1.6} />;
const eye = (x: number, y: number, r = 1.6) => <circle cx={x} cy={y} r={r} fill={L} />;

export const MORE: Record<string, () => ReactNode> = {
  // ---------- animals ----------
  cat: () => (
    <g>
      <P d="M14,10 Q26,6 22,-6" w={2.4} />
      <ellipse cx={4} cy={8} rx={14} ry={9} fill={C.orange} {...S} />
      <P d="M-18,-6 L-16,-18 L-9,-11 L-3,-18 L-1,-6 Q-1,4 -9,4 Q-18,4 -18,-6 Z" f={C.orange} />
      {eye(-12, -6)}
      {eye(-5, -6)}
      <P d="M-10,-2 L-8,-1 L-7,-2" w={1} />
    </g>
  ),
  dog: () => (
    <g>
      <P d="M16,2 Q24,-6 22,-12" w={2.4} />
      <ellipse cx={4} cy={6} rx={15} ry={9} fill={C.wood} {...S} />
      <P d="M-6,14 L-6,20 M12,14 L12,20" w={2.4} />
      <circle cx={-12} cy={-6} r={10} fill={C.wood} {...S} />
      <P d="M-20,-12 Q-26,-4 -20,2 Q-17,-4 -18,-10 Z M-6,-14 Q0,-8 -3,-2 Q-6,-6 -8,-12 Z" f={C.brown} w={1.2} />
      {eye(-15, -7)}
      {eye(-9, -7)}
      <ellipse cx={-12} cy={-2} rx={2.4} ry={1.6} fill={L} />
    </g>
  ),
  bird: () => (
    <g>
      <ellipse cx={0} cy={0} rx={13} ry={10} fill="#9ec3ea" {...S} />
      <P d="M-2,2 Q6,-2 10,6 Q2,8 -2,2 Z" f="#7fa9d9" w={1.2} />
      <P d="M-13,-2 L-19,0 L-13,2" f={C.gold} w={1.2} />
      {eye(-7, -3)}
      <P d="M12,-2 L20,-6 L18,2 Z" f="#7fa9d9" w={1.2} />
      <P d="M-2,10 L-2,15 M3,10 L3,15" w={1.2} />
    </g>
  ),
  horse: () => (
    <g>
      <ellipse cx={4} cy={2} rx={18} ry={10} fill={C.brown} {...S} />
      <P d="M-6,14 L-6,24 M14,10 L14,24 M-10,10 L-10,24 M18,8 L18,24" w={2.6} />
      <P d="M-12,-2 L-18,-20 Q-22,-26 -28,-22 L-30,-14 Q-26,-12 -22,-14 L-14,0 Z" f={C.brown} />
      <P d="M-16,-22 Q-10,-18 -8,-6" f="none" w={3} />
      {eye(-24, -18)}
      <P d="M22,-2 Q30,4 26,14" w={2.6} />
    </g>
  ),
  cow: () => (
    <g>
      <rect x={-14} y={-6} width={32} height={18} rx={8} fill={C.white} {...S} />
      <P d="M0,-4 Q6,0 2,6 Q-4,4 0,-4 Z M10,2 Q16,4 12,10 Q8,8 10,2 Z" f={L} w={0.6} />
      <P d="M-10,12 L-10,20 M14,12 L14,20" w={2.6} />
      <rect x={-28} y={-14} width={16} height={16} rx={6} fill={C.white} {...S} />
      <ellipse cx={-20} cy={0} rx={8} ry={4.5} fill={C.pink} {...T} />
      {eye(-24, -8)}
      {eye(-16, -8)}
      <P d="M-28,-14 L-32,-20 M-12,-14 L-8,-20" w={2} />
    </g>
  ),
  pig: () => (
    <g>
      <ellipse cx={4} cy={4} rx={17} ry={11} fill={C.pink} {...S} />
      <P d="M-6,14 L-6,20 M14,14 L14,20" w={2.6} />
      <circle cx={-12} cy={-4} r={10} fill={C.pink} {...S} />
      <ellipse cx={-17} cy={-1} rx={4.5} ry={3.5} fill="#f2aab8" {...T} />
      {eye(-14, -8)}
      {eye(-8, -8)}
      <P d="M-18,-12 L-20,-18 L-14,-14 M-6,-13 L-4,-19 L-2,-12" w={1.2} />
      <P d="M21,2 q4,-4 2,-6" w={1.4} />
    </g>
  ),
  sheep: () => (
    <g>
      <P d="M-12,8 Q-20,8 -18,0 Q-20,-8 -10,-8 Q-6,-14 2,-10 Q10,-14 14,-6 Q22,-4 18,4 Q22,12 12,12 L-8,12 Q-14,14 -12,8 Z" f={C.white} />
      <P d="M-6,12 L-6,20 M10,12 L10,20" w={2.6} />
      <ellipse cx={-18} cy={-2} rx={7} ry={8} fill={C.dark} {...S} />
      <circle cx={-20} cy={-4} r={1.3} fill={C.white} />
    </g>
  ),
  lion: () => (
    <g>
      <circle r={20} fill={C.brown} {...S} />
      <circle r={13} fill={C.gold} {...S} />
      {eye(-5, -3)}
      {eye(5, -3)}
      <P d="M-3,3 L3,3 L0,6 Z" f={L} w={0.8} />
      <P d="M0,6 Q-3,9 -6,8 M0,6 Q3,9 6,8" w={1.1} />
    </g>
  ),
  elephant: () => (
    <g>
      <ellipse cx={6} cy={2} rx={20} ry={13} fill={C.steel} {...S} />
      <P d="M-6,14 L-6,22 M16,14 L16,22" w={3} />
      <circle cx={-12} cy={-6} r={11} fill={C.steel} {...S} />
      <P d="M-6,-14 Q6,-18 6,-4 Q2,4 -4,2" f="#c3c9d4" />
      <P d="M-20,-2 Q-26,10 -20,20 Q-18,22 -16,20 Q-20,10 -16,2" f={C.steel} />
      {eye(-14, -9)}
    </g>
  ),
  snake: () => (
    <g>
      <path d="M-24,10 Q-14,-6 -4,8 T16,4" stroke="#7cb36f" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M-24,10 Q-14,-6 -4,8 T16,4" stroke={L} strokeWidth={1} fill="none" strokeLinecap="round" opacity={0.4} />
      <ellipse cx={20} cy={2} rx={7} ry={5} fill="#7cb36f" {...S} />
      {eye(22, 0, 1.2)}
      <P d="M27,2 L31,1 M27,2 L31,4" w={1} />
    </g>
  ),
  fishy: () => (
    <g>
      <P d="M-18,0 Q-4,-14 12,0 Q-4,14 -18,0 Z" f={C.orange} />
      <P d="M12,0 L22,-8 L22,8 Z" f={C.orange} />
      {eye(-10, -2)}
      <P d="M-2,-6 Q2,0 -2,6" w={1} />
    </g>
  ),
  mousey: () => (
    <g>
      <P d="M14,6 Q26,10 24,-2" w={1.4} />
      <P d="M-16,8 Q-16,-8 0,-8 Q16,-8 16,8 Z" f={C.gray} />
      <circle cx={-10} cy={-8} r={5} fill={C.gray} {...S} />
      <circle cx={-10} cy={-8} r={2.4} fill={C.pink} />
      {eye(-12, 0)}
      <circle cx={-17} cy={4} r={1.6} fill={C.pink} />
    </g>
  ),
  // ---------- food ----------
  apple: () => (
    <g>
      <P d="M0,-8 Q-14,-14 -14,2 Q-12,16 0,12 Q12,16 14,2 Q14,-14 0,-8 Z" f="#e05a5a" />
      <P d="M0,-8 L1,-15" w={1.6} />
      <P d="M2,-13 Q8,-18 10,-12 Q6,-10 2,-13 Z" f={C.leaf} w={1} />
      <path d="M-8,-4 q-2,4 0,8" stroke="#fff" strokeWidth={1.6} opacity={0.7} fill="none" strokeLinecap="round" />
    </g>
  ),
  banana: () => (
    <g>
      <P d="M-18,-8 Q-14,14 14,10 Q20,8 18,4 Q-4,6 -12,-12 Z" f={C.yellow} />
      <P d="M-18,-8 L-20,-12 L-14,-13 Z" f={C.brown} w={1} />
    </g>
  ),
  orange: () => (
    <g>
      <circle r={13} fill="#f5a142" {...S} />
      <P d="M0,-13 Q4,-18 8,-16" w={1.4} />
      <circle cx={-4} cy={-4} r={1} fill="#fff" />
    </g>
  ),
  bread: () => (
    <g>
      <P d="M-20,10 L-20,-2 Q-20,-14 0,-14 Q20,-14 20,-2 L20,10 Z" f={C.wood} />
      <P d="M-10,-10 L-6,-4 M0,-12 L4,-6 M10,-10 L14,-4" w={1.2} />
    </g>
  ),
  egg: () => (
    <g>
      <ellipse rx={20} ry={14} fill={C.white} {...S} />
      <circle cx={2} cy={0} r={7} fill={C.gold} {...S} />
    </g>
  ),
  eggwhole: () => <ellipse rx={9} ry={12} fill={C.cream} {...S} />,
  cheese: () => (
    <g>
      <P d="M-18,10 L-18,-2 L16,-12 L18,10 Z" f={C.yellow} />
      <P d="M-18,-2 L18,-2 L18,10" w={1.2} />
      <circle cx={-8} cy={4} r={2.4} fill={C.gold} />
      <circle cx={6} cy={2} r={1.8} fill={C.gold} />
    </g>
  ),
  carrot: () => (
    <g transform="rotate(-30)">
      <P d="M-4,-10 L4,-10 L0,18 Z" f="#f5a142" />
      <P d="M0,-10 L-6,-20 M0,-10 L0,-22 M0,-10 L6,-20" w={2} />
    </g>
  ),
  onion: () => (
    <g>
      <P d="M0,-16 Q-16,-2 -12,8 Q-8,14 0,14 Q8,14 12,8 Q16,-2 0,-16 Z" f="#d9b98f" />
      <P d="M0,-16 Q-4,0 0,14 M0,-16 Q4,0 0,14" w={1} />
      <P d="M-3,14 L-4,18 M3,14 L4,18" w={1} />
    </g>
  ),
  tomato: () => (
    <g>
      <circle r={13} fill="#e05a5a" {...S} />
      <P d="M0,-13 L-6,-16 M0,-13 L6,-16 M0,-13 L0,-18 M0,-13 L-4,-10 M0,-13 L4,-10" w={1.6} />
    </g>
  ),
  drumstick: () => (
    <g transform="rotate(-30)">
      <ellipse cx={0} cy={-6} rx={10} ry={12} fill={C.brown} {...S} />
      <P d="M-2,6 L-2,16 M2,6 L2,16" w={3} />
      <circle cx={-3} cy={18} r={3} fill={C.white} {...T} />
      <circle cx={3} cy={18} r={3} fill={C.white} {...T} />
    </g>
  ),
  steak: () => (
    <g>
      <ellipse rx={22} ry={7} fill={C.white} {...S} />
      <P d="M-14,-2 Q-14,-10 -2,-10 Q14,-12 14,-2 Q10,4 -2,4 Q-14,4 -14,-2 Z" f="#b5634a" />
      <path d="M-8,-6 L6,-6" stroke="#fff" strokeWidth={1.4} opacity={0.7} />
    </g>
  ),
  ricebowl: () => (
    <g>
      <P d="M-14,-6 Q-12,-16 0,-16 Q12,-16 14,-6 Z" f={C.white} />
      <P d="M-18,-4 L18,-4 Q16,14 0,14 Q-16,14 -18,-4 Z" f="#7fa9d9" />
      <P d="M6,-24 L-4,-6 M12,-22 L2,-6" w={1.6} />
    </g>
  ),
  salad: () => (
    <g>
      <P d="M-14,-6 Q-12,-16 -4,-12 Q0,-18 6,-12 Q14,-16 14,-6 Z" f={C.leaf} />
      <circle cx={-4} cy={-8} r={2.6} fill="#e05a5a" />
      <circle cx={6} cy={-9} r={2.2} fill={C.gold} />
      <P d="M-18,-4 L18,-4 Q16,14 0,14 Q-16,14 -18,-4 Z" f={C.white} />
    </g>
  ),
  soup: () => (
    <g>
      <P d="M-18,-4 L18,-4 Q16,14 0,14 Q-16,14 -18,-4 Z" f={C.white} />
      <ellipse cx={0} cy={-4} rx={18} ry={4} fill="#f5a142" {...S} />
      <path d="M-6,-12 q-3,-4 0,-8 M4,-12 q-3,-4 0,-8" stroke={C.steel} strokeWidth={1.4} fill="none" strokeLinecap="round" />
    </g>
  ),
  icecream: () => (
    <g>
      <P d="M-8,0 L8,0 L0,22 Z" f={C.wood} />
      <P d="M-8,0 L4,10 M8,0 L-3,12" w={1} />
      <circle cx={0} cy={-6} r={9} fill={C.pink} {...S} />
      <circle cx={0} cy={-16} r={7} fill={C.cream} {...S} />
    </g>
  ),
  chocolate: () => (
    <g>
      <rect x={-12} y={-16} width={24} height={32} rx={2} fill="#6b4532" {...S} />
      <P d="M-12,-5 L12,-5 M-12,6 L12,6 M0,-16 L0,16" w={1} />
      <P d="M-12,4 L12,4 L12,16 L-12,16 Z" f="#e05a5a" w={1.2} />
    </g>
  ),
  butter: () => (
    <g>
      <rect x={-18} y={2} width={36} height={8} rx={2} fill={C.white} {...S} />
      <P d="M-12,2 L-10,-8 L12,-8 L12,2 Z" f={C.yellow} />
    </g>
  ),
  juice: () => (
    <g>
      <P d="M-8,-14 L8,-14 L6,14 L-6,14 Z" f="rgba(255,255,255,0.8)" />
      <P d="M-7.4,-6 L7.4,-6 L6,14 L-6,14 Z" f="#f5a142" w={1.1} />
      <P d="M3,-14 L8,-22" w={2} />
    </g>
  ),
  beer: () => (
    <g>
      <rect x={-10} y={-10} width={20} height={24} rx={2} fill={C.gold} {...S} />
      <P d="M-12,-10 Q-12,-18 -4,-16 Q0,-20 4,-16 Q12,-18 12,-10 Z" f={C.white} />
      <P d="M10,-4 Q18,-4 18,4 Q18,10 10,10" w={2} />
    </g>
  ),
  wine: () => (
    <g>
      <P d="M-8,-16 L8,-16 Q8,0 0,2 Q-8,0 -8,-16 Z" f="rgba(255,255,255,0.8)" />
      <P d="M-7.5,-8 L7.5,-8 Q7,0 0,2 Q-7,0 -7.5,-8 Z" f="#a33a4a" w={1.1} />
      <P d="M0,2 L0,14 M-6,14 L6,14" />
    </g>
  ),
  shaker: () => (
    <g>
      <P d="M-6,-12 L6,-12 L8,14 L-8,14 Z" f={C.white} />
      <P d="M-6,-12 Q0,-20 6,-12" f={C.steel} />
      <circle cx={-2} cy={-15} r={0.8} fill={L} />
      <circle cx={2} cy={-15} r={0.8} fill={L} />
    </g>
  ),
  peppershaker: () => (
    <g>
      <P d="M-6,-12 L6,-12 L8,14 L-8,14 Z" f={C.dark} />
      <P d="M-6,-12 Q0,-20 6,-12" f={C.steel} />
    </g>
  ),
  sugar: () => (
    <g>
      <rect x={-14} y={-2} width={12} height={12} rx={1} fill={C.white} {...S} />
      <rect x={2} y={-2} width={12} height={12} rx={1} fill={C.white} {...S} />
      <rect x={-6} y={-14} width={12} height={12} rx={1} fill={C.white} {...S} />
    </g>
  ),
  fruitbowl: () => (
    <g>
      <circle cx={-8} cy={-8} r={7} fill="#e05a5a" {...T} />
      <circle cx={7} cy={-9} r={7} fill="#f5a142" {...T} />
      <P d="M-6,-14 Q4,-22 14,-12 Q8,-8 -2,-10 Z" f={C.yellow} w={1.2} />
      <P d="M-18,-4 L18,-4 Q16,14 0,14 Q-16,14 -18,-4 Z" f={C.wood} />
    </g>
  ),
  vegbasket: () => (
    <g>
      <P d="M-10,-8 L-4,-8 L-7,-24 Z" f="#f5a142" w={1.2} />
      <circle cx={6} cy={-10} r={7} fill="#e05a5a" {...T} />
      <P d="M-14,-12 Q-20,-20 -12,-20 Q-10,-14 -14,-12 Z" f={C.leaf} w={1} />
      <P d="M-20,-6 L20,-6 L16,14 L-16,14 Z" f={C.wood} />
      <path d="M-17,2 L17,2" stroke={L} strokeWidth={1} />
    </g>
  ),
  meal: () => (
    <g>
      <ellipse rx={24} ry={8} fill={C.white} {...S} />
      <P d="M-14,-2 Q-14,-8 -6,-8 Q2,-8 2,-2 Z" f={C.white} />
      <P d="M2,-2 Q4,-10 12,-8 Q18,-6 14,-2 Z" f="#b5634a" />
      <circle cx={-2} cy={2} r={2.4} fill={C.leaf} />
      <P d="M-30,-6 L-30,8 M30,-6 L30,8" w={1.6} />
    </g>
  ),
  // ---------- clothes ----------
  coat: () => (
    <g>
      <P d="M-8,-20 L-20,-14 L-22,20 L22,20 L20,-14 L8,-20 L0,-10 Z" f={C.brown} />
      <P d="M0,-10 L0,20" w={1.2} />
      <circle cx={-3} cy={-2} r={1.4} fill={L} />
      <circle cx={-3} cy={8} r={1.4} fill={L} />
    </g>
  ),
  jacket: () => (
    <g>
      <P d="M-8,-18 L-20,-12 L-18,14 L18,14 L20,-12 L8,-18 L0,-8 Z" f="#7d9fc7" />
      <P d="M0,-8 L0,14" w={1.2} />
      <P d="M-12,4 L-4,4 M4,4 L12,4" w={1.2} />
    </g>
  ),
  hat: () => (
    <g>
      <ellipse cx={0} cy={6} rx={22} ry={5} fill={C.wood} {...S} />
      <P d="M-12,6 L-10,-10 Q0,-16 10,-10 L12,6 Z" f={C.wood} />
      <P d="M-11,0 L11,0" w={3} />
    </g>
  ),
  boot: () => (
    <g>
      <P d="M-8,-18 L4,-18 L4,6 L16,10 Q18,16 14,16 L-8,16 Z" f={C.brown} />
      <P d="M-8,10 L16,12" w={1.2} />
    </g>
  ),
  shoe: () => (
    <g>
      <P d="M-18,6 L-16,-4 Q-10,-6 -4,-4 L4,2 L16,4 Q20,8 18,10 L-18,10 Z" f="#e05a5a" />
      <P d="M-18,8 L18,8" w={2.4} />
      <P d="M-6,-3 L-2,-1 M-4,-5 L0,-2" w={1} />
    </g>
  ),
  skirt: () => <P d="M-10,-14 L10,-14 L18,14 Q0,18 -18,14 Z" f={C.pink} />,
  sweater: () => (
    <g>
      <P d="M-8,-16 L-20,-10 L-22,14 L-14,14 L-12,-2 L-12,16 L12,16 L12,-2 L14,14 L22,14 L20,-10 L8,-16 Q0,-10 -8,-16 Z" f="#a9d39e" />
      <path d="M-12,12 L12,12 M-22,10 L-14,10 M14,10 L22,10" stroke={L} strokeWidth={1} />
    </g>
  ),
  pants: () => (
    <g>
      <P d="M-14,-18 L14,-18 L16,20 L4,20 L0,-2 L-4,20 L-16,20 Z" f={C.dark} />
      <P d="M-14,-12 L14,-12" w={1.2} />
    </g>
  ),
  handbag: () => (
    <g>
      <P d="M-8,-6 Q-8,-16 0,-16 Q8,-16 8,-6" w={2} />
      <P d="M-16,-6 L16,-6 L14,14 L-14,14 Z" f={C.red} />
      <rect x={-3} y={-2} width={6} height={4} rx={1} fill={C.gold} {...T} />
    </g>
  ),
  // ---------- buildings and places ----------
  hospital: () => (
    <g>
      <rect x={-28} y={-24} width={56} height={48} fill={C.white} {...S} />
      <rect x={-8} y={-34} width={16} height={12} fill={C.white} {...S} />
      <P d="M0,-32 L0,-24 M-4,-28 L4,-28" w={2.6} />
      <rect x={-6} y={8} width={12} height={16} fill={C.sky} {...T} />
      <g fill={C.sky} {...T}>
        <rect x={-22} y={-14} width={10} height={8} />
        <rect x={12} y={-14} width={10} height={8} />
        <rect x={-22} y={2} width={10} height={8} />
        <rect x={12} y={2} width={10} height={8} />
      </g>
      <path d="M-4,-17 L4,-17 M0,-21 L0,-13" stroke="#e05a5a" strokeWidth={2.6} strokeLinecap="round" />
    </g>
  ),
  school: () => (
    <g>
      <rect x={-30} y={-10} width={60} height={34} fill={C.cream} {...S} />
      <P d="M-12,-10 L0,-26 L12,-10 Z" f={C.red} />
      <circle cx={0} cy={-15} r={4} fill={C.white} {...T} />
      <rect x={-6} y={8} width={12} height={16} fill={C.wood} {...T} />
      <g fill={C.sky} {...T}>
        <rect x={-24} y={-2} width={10} height={8} />
        <rect x={14} y={-2} width={10} height={8} />
      </g>
      <P d="M0,-26 L0,-36 L8,-33 L0,-30" f={C.gold} w={1.2} />
    </g>
  ),
  museum: () => (
    <g>
      <P d="M-30,-12 L0,-28 L30,-12 Z" f={C.cream} />
      <rect x={-30} y={-12} width={60} height={4} fill={C.cream} {...S} />
      {[-22, -11, 0, 11, 22].map((x) => (
        <rect key={x} x={x - 2.5} y={-8} width={5} height={26} fill={C.white} {...T} />
      ))}
      <rect x={-32} y={18} width={64} height={6} fill={C.cream} {...S} />
    </g>
  ),
  bank: () => (
    <g>
      <P d="M-30,-12 L0,-28 L30,-12 Z" f={C.gray} />
      <rect x={-30} y={-12} width={60} height={4} fill={C.gray} {...S} />
      {[-22, -11, 11, 22].map((x) => (
        <rect key={x} x={x - 2.5} y={-8} width={5} height={26} fill={C.white} {...T} />
      ))}
      <circle cx={0} cy={4} r={7} fill={C.gold} {...S} />
      <text x={0} y={8} textAnchor="middle" fontSize={10} fontWeight={700} fill={L} fontFamily="system-ui, sans-serif">
        $
      </text>
      <rect x={-32} y={18} width={64} height={6} fill={C.gray} {...S} />
    </g>
  ),
  hotel: () => (
    <g>
      <rect x={-22} y={-36} width={44} height={72} fill="#e9d9f2" {...S} />
      <rect x={-12} y={-46} width={24} height={12} rx={2} fill={C.navy} {...S} />
      <text x={0} y={-36.5} textAnchor="middle" fontSize={10} fontWeight={800} fill={C.gold} fontFamily="system-ui, sans-serif">
        H
      </text>
      <g fill={C.sky} {...T}>
        {[-28, -14, 0].map((y) => (
          <g key={y}>
            <rect x={-16} y={y} width={10} height={8} />
            <rect x={6} y={y} width={10} height={8} />
          </g>
        ))}
      </g>
      <rect x={-7} y={18} width={14} height={18} fill={C.wood} {...T} />
    </g>
  ),
  shopfront: () => (
    <g>
      <rect x={-30} y={-10} width={60} height={36} fill={C.cream} {...S} />
      <P d="M-34,-10 L34,-10 L30,-24 L-30,-24 Z" f={C.red} />
      <path d="M-20,-24 L-22,-10 M-8,-24 L-8,-10 M4,-24 L6,-10 M16,-24 L20,-10" stroke="#fff" strokeWidth={4} opacity={0.7} />
      <rect x={-24} y={-2} width={26} height={18} fill={C.sky} {...T} />
      <rect x={8} y={-2} width={14} height={28} fill={C.wood} {...T} />
    </g>
  ),
  station: () => (
    <g>
      <P d="M-36,-14 L0,-30 L36,-14 Z" f={C.navy} />
      <rect x={-32} y={-14} width={64} height={38} fill={C.cream} {...S} />
      <circle cx={0} cy={-18} r={5} fill={C.white} {...T} />
      <P d="M0,-18 L0,-21 M0,-18 L2,-17" w={1} />
      <rect x={-24} y={0} width={14} height={24} fill={C.wood} {...T} />
      <rect x={-4} y={0} width={14} height={24} fill={C.wood} {...T} />
      <rect x={16} y={0} width={10} height={10} fill={C.sky} {...T} />
    </g>
  ),
  library: () => (
    <g>
      <P d="M-30,-12 L0,-28 L30,-12 Z" f="#d9cde9" />
      <rect x={-30} y={-12} width={60} height={36} fill="#efe7f6" {...S} />
      <g {...T}>
        <rect x={-24} y={-4} width={6} height={20} fill={C.red} />
        <rect x={-17} y={-2} width={6} height={18} fill={C.blue} />
        <rect x={-10} y={-5} width={6} height={21} fill={C.green} />
        <rect x={10} y={-2} width={6} height={18} fill={C.gold} />
        <rect x={17} y={-4} width={6} height={20} fill={C.pink} />
      </g>
      <rect x={-4} y={4} width={10} height={20} fill={C.wood} {...T} />
    </g>
  ),
  mountain: () => (
    <g>
      <P d="M-50,30 L-14,-30 L6,0 L18,-14 L50,30 Z" f="#a9c3a0" />
      <P d="M-24,-14 L-14,-30 L-4,-14 L-10,-10 L-14,-14 L-18,-10 Z" f={C.white} w={1.2} />
    </g>
  ),
  river: () => (
    <g>
      <path d="M-50,-6 Q-20,-14 0,-4 T50,-6 L50,14 Q20,6 0,14 T-50,14 Z" fill={C.water} stroke="#7f9fc9" strokeWidth={1.4} />
      <path d="M-30,2 q6,-3 12,0 M8,6 q6,-3 12,0" stroke="#fff" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </g>
  ),
  island: () => (
    <g>
      <ellipse cx={0} cy={18} rx={50} ry={8} fill={C.water} stroke="#7f9fc9" strokeWidth={1.4} />
      <P d="M-26,18 Q0,2 26,18 Z" f={C.cream} />
      <P d="M2,12 Q4,-6 0,-22" w={3} />
      <P d="M0,-22 Q-14,-28 -20,-18 Q-10,-22 0,-22 Q14,-30 20,-20 Q10,-24 0,-22 Q-6,-34 4,-36 Q2,-28 0,-22 Z" f={C.leaf} w={1.2} />
    </g>
  ),
  beachset: () => (
    <g>
      <path d="M-60,14 L60,14 L60,40 L-60,40 Z" fill={C.cream} />
      <path d="M-60,4 Q-45,-2 -30,4 T0,4 T30,4 T60,4 L60,14 L-60,14 Z" fill={C.water} stroke="#7f9fc9" strokeWidth={1.2} />
      <P d="M20,30 L28,-10" w={2} />
      <P d="M6,-8 Q26,-26 46,-12 Q36,-12 28,-10 Q18,-12 6,-8 Z" f={C.red} />
    </g>
  ),
  barn: () => (
    <g>
      <P d="M-28,-6 L0,-26 L28,-6 Z" f="#b5634a" />
      <rect x={-24} y={-6} width={48} height={30} fill="#d9765f" {...S} />
      <rect x={-9} y={4} width={18} height={20} fill={C.white} {...T} />
      <P d="M-9,4 L9,24 M9,4 L-9,24" w={1.2} />
      <circle cx={0} cy={-12} r={3.4} fill={C.white} {...T} />
    </g>
  ),
  city: () => (
    <g>
      <rect x={-48} y={-10} width={22} height={40} fill={C.sky} {...S} />
      <rect x={-26} y={-30} width={22} height={60} fill="#d9dff0" {...S} />
      <rect x={-4} y={-18} width={24} height={48} fill={C.cream} {...S} />
      <rect x={20} y={-38} width={26} height={68} fill={C.blue} {...S} />
      <g fill={C.white}>
        {[-24, -12, 0, 12].map((y) => (
          <g key={y}>
            <rect x={-21} y={y} width={5} height={5} />
            <rect x={-13} y={y} width={5} height={5} />
            <rect x={26} y={y - 8} width={5} height={5} />
            <rect x={35} y={y - 8} width={5} height={5} />
          </g>
        ))}
      </g>
    </g>
  ),
  park: () => (
    <g>
      <P d="M20,10 L20,26" w={3} />
      <circle cx={20} cy={-4} r={16} fill={C.green} {...S} />
      <rect x={-34} y={10} width={40} height={5} rx={1} fill={C.wood} {...S} />
      <rect x={-34} y={2} width={40} height={4} rx={1} fill={C.wood} {...S} />
      <P d="M-30,15 L-30,24 M2,15 L2,24" w={2} />
    </g>
  ),
  bridge: () => (
    <g>
      <path d="M-50,14 Q-20,4 0,14 T50,14 L50,30 L-50,30 Z" fill={C.water} />
      <P d="M-50,0 Q0,-30 50,0" f="none" w={3} />
      <rect x={-50} y={0} width={100} height={6} fill={C.brown} {...S} />
      <P d="M-30,-12 L-30,0 M-10,-17 L-10,0 M10,-17 L10,0 M30,-12 L30,0" w={1.4} />
    </g>
  ),
  globe: () => (
    <g>
      <P d="M0,18 L0,26 M-10,26 L10,26" w={2.4} />
      <P d="M-20,-2 A20,20 0 0,0 18,8" w={2} />
      <circle cx={0} cy={-2} r={16} fill="#9ec3ea" {...S} />
      <P d="M-10,-12 Q-4,-14 -2,-8 Q-8,-4 -6,2 Q-12,0 -12,-6 Z M4,-6 Q12,-10 12,0 Q8,8 2,6 Q6,0 4,-6 Z" f={C.leaf} w={1} />
    </g>
  ),
  flagpole: () => (
    <g>
      <P d="M-12,30 L-12,-28" w={2} />
      <P d="M-12,-28 L18,-24 L18,-6 L-12,-10 Z" f="#7d9fc7" />
      <circle cx={2} cy={-17} r={4} fill={C.white} />
    </g>
  ),
  // ---------- music, sport, hobbies ----------
  guitar: () => (
    <g transform="rotate(-35)">
      <rect x={-2.5} y={-34} width={5} height={24} fill={C.brown} {...S} />
      <rect x={-4} y={-40} width={8} height={7} rx={1} fill={C.brown} {...S} />
      <P d="M0,-12 Q-12,-12 -11,-2 Q-14,4 -12,10 Q-10,20 0,20 Q10,20 12,10 Q14,4 11,-2 Q12,-12 0,-12 Z" f={C.orange} />
      <circle cx={0} cy={2} r={4} fill={L} />
    </g>
  ),
  piano: () => (
    <g>
      <rect x={-30} y={-24} width={60} height={30} rx={2} fill={L} {...S} />
      <rect x={-28} y={0} width={56} height={10} fill={C.white} {...T} />
      {[-21, -14, -7, 0, 7, 14, 21].map((x) => (
        <path key={x} d={`M${x},0 L${x},10`} stroke={L} strokeWidth={0.8} />
      ))}
      {[-24, -17, -3, 4, 11, 25].map((x) => (
        <rect key={x} x={x - 1.5} y={0} width={3} height={6} fill={L} />
      ))}
      <P d="M-26,10 L-26,24 M26,10 L26,24" w={2.4} />
    </g>
  ),
  basketball: () => (
    <g>
      <circle r={12} fill="#f5a142" {...S} />
      <P d="M-12,0 L12,0 M0,-12 L0,12 M-8,-9 Q-2,0 -8,9 M8,-9 Q2,0 8,9" w={1.1} />
    </g>
  ),
  hoop: () => (
    <g>
      <rect x={-18} y={-30} width={36} height={24} fill={C.white} {...S} />
      <rect x={-7} y={-20} width={14} height={10} fill="none" {...T} />
      <ellipse cx={0} cy={-6} rx={10} ry={2.6} fill="none" stroke="#e05a5a" strokeWidth={2} />
      <P d="M-9,-5 L-6,8 L6,8 L9,-5 M-4,-4 L-2,8 M4,-4 L2,8" w={0.9} />
    </g>
  ),
  baseballset: () => (
    <g>
      <g transform="rotate(35)">
        <P d="M-2,-24 L2,-24 L4,10 L-4,10 Z" f={C.wood} />
        <rect x={-3} y={10} width={6} height={10} rx={2} fill={C.brown} {...S} />
      </g>
      <circle cx={-14} cy={10} r={6} fill={C.white} {...S} />
      <P d="M-18,6 Q-14,10 -18,14 M-10,6 Q-14,10 -10,14" f="none" w={0.8} />
    </g>
  ),
  racket: () => (
    <g transform="rotate(-30)">
      <ellipse cx={0} cy={-10} rx={11} ry={14} fill="rgba(255,255,255,0.6)" stroke={C.red} strokeWidth={2.6} />
      <path d="M-6,-20 L-6,0 M0,-23 L0,4 M6,-20 L6,0 M-10,-14 L10,-14 M-11,-8 L11,-8 M-9,-2 L9,-2" stroke={L} strokeWidth={0.6} />
      <rect x={-2} y={4} width={4} height={18} rx={2} fill={C.dark} {...S} />
      <circle cx={18} cy={6} r={4.5} fill="#d6e36a" {...T} />
    </g>
  ),
  pool: () => (
    <g>
      <rect x={-50} y={-10} width={100} height={36} rx={4} fill="#9fd3ea" stroke="#7f9fc9" strokeWidth={1.6} />
      <path d="M-50,4 L50,4 M-50,16 L50,16" stroke="#fff" strokeWidth={1.4} strokeDasharray="4 4" />
      <P d="M36,-10 L36,-26 M44,-10 L44,-26 M36,-20 L44,-20 M36,-14 L44,-14" w={1.6} />
    </g>
  ),
  bicycle: () => (
    <g>
      <circle cx={-18} cy={8} r={12} fill="none" {...S} strokeWidth={2.2} />
      <circle cx={18} cy={8} r={12} fill="none" {...S} strokeWidth={2.2} />
      <P d="M-18,8 L-4,-10 L12,-10 L18,8 M-4,-10 L2,8 L12,-10 M2,8 L-18,8" w={2} />
      <P d="M-8,-14 L0,-14 M12,-10 L10,-18 L16,-20" w={2} />
    </g>
  ),
  boat: () => (
    <g>
      <P d="M-28,4 L28,4 L20,16 L-20,16 Z" f={C.red} />
      <P d="M0,4 L0,-30" w={2} />
      <P d="M2,-28 L22,0 L2,0 Z" f={C.white} />
      <P d="M-2,-24 L-18,0 L-2,0 Z" f={C.cream} />
      <path d="M-40,20 Q-30,16 -20,20 T0,20 T20,20 T40,20" stroke="#7f9fc9" strokeWidth={1.6} fill="none" />
    </g>
  ),
  truck: () => (
    <g>
      <rect x={-36} y={-20} width={44} height={28} rx={2} fill={C.white} {...S} />
      <P d="M8,-12 L22,-12 L32,0 L32,8 L8,8 Z" f="#7d9fc7" />
      <P d="M12,-8 L20,-8 L26,0 L12,0 Z" f={C.sky} w={1.2} />
      <circle cx={-22} cy={10} r={6} fill={C.dark} {...S} />
      <circle cx={20} cy={10} r={6} fill={C.dark} {...S} />
    </g>
  ),
  taxi: () => (
    <g>
      <P d="M-34,6 L-30,-6 L-18,-8 L-10,-20 L14,-20 L24,-8 L34,-4 L34,8 L-34,8 Z" f={C.gold} />
      <rect x={-6} y={-27} width={14} height={7} rx={1} fill={C.white} {...T} />
      <P d="M-8,-17 L-2,-17 L-2,-8 L-15,-8 Z M2,-17 L12,-17 L19,-8 L2,-8 Z" f={C.sky} w={1.2} />
      <circle cx={-20} cy={9} r={7} fill={C.dark} {...S} />
      <circle cx={20} cy={9} r={7} fill={C.dark} {...S} />
    </g>
  ),
  easel: () => (
    <g>
      <P d="M-14,26 L-4,-24 M14,26 L4,-24 M0,-24 L0,26" w={2} />
      <rect x={-18} y={-22} width={36} height={30} fill={C.white} {...S} />
      <P d="M-12,2 L-4,-8 L2,-2 L8,-12 L14,2 Z" f={C.green} w={1} />
      <circle cx={8} cy={-14} r={3} fill={C.gold} />
    </g>
  ),
  brush: () => (
    <g transform="rotate(35)">
      <rect x={-2} y={-6} width={4} height={24} rx={2} fill={C.wood} {...S} />
      <P d="M-3,-6 L3,-6 L2,-16 Q0,-20 -2,-16 Z" f="#e05a5a" w={1.2} />
    </g>
  ),
  frame: () => (
    <g>
      <rect x={-22} y={-18} width={44} height={36} fill={C.wood} {...S} />
      <rect x={-17} y={-13} width={34} height={26} fill={C.sky} {...T} />
      <P d="M-17,13 L-6,0 L2,8 L8,2 L17,13 Z" f={C.green} w={1} />
      <circle cx={8} cy={-5} r={3} fill={C.gold} />
    </g>
  ),
  radio: () => (
    <g>
      <P d="M-14,-14 L14,-24" w={1.6} />
      <rect x={-22} y={-14} width={44} height={28} rx={4} fill={C.red} {...S} />
      <circle cx={-8} cy={0} r={8} fill={C.dark} {...S} />
      <rect x={4} y={-6} width={14} height={6} rx={1} fill={C.cream} {...T} />
      <circle cx={8} cy={6} r={2} fill={C.dark} />
      <circle cx={14} cy={6} r={2} fill={C.dark} />
    </g>
  ),
  headphones: () => (
    <g>
      <P d="M-16,4 Q-18,-20 0,-20 Q18,-20 16,4" w={3} />
      <rect x={-22} y={-2} width={10} height={14} rx={4} fill={C.red} {...S} />
      <rect x={12} y={-2} width={10} height={14} rx={4} fill={C.red} {...S} />
    </g>
  ),
  // ---------- school and paper ----------
  pen: () => (
    <g transform="rotate(-40)">
      <rect x={-2.5} y={-16} width={5} height={26} rx={1.5} fill={C.navy} {...S} />
      <P d="M-2.5,10 L2.5,10 L0,16 Z" f={C.steel} w={1} />
      <P d="M2.5,-14 L4,-14 L4,-4" w={1} />
    </g>
  ),
  pencil: () => (
    <g transform="rotate(-40)">
      <rect x={-3} y={-16} width={6} height={24} fill={C.gold} {...S} />
      <rect x={-3} y={-20} width={6} height={4} fill={C.pink} {...T} />
      <P d="M-3,8 L3,8 L0,16 Z" f={C.wood} w={1} />
      <circle cx={0} cy={15} r={1} fill={L} />
    </g>
  ),
  book: () => (
    <g>
      <rect x={-14} y={-18} width={28} height={36} rx={2} fill="#7d9fc7" {...S} />
      <P d="M-10,-18 L-10,18" w={1.2} />
      <rect x={-5} y={-10} width={15} height={6} rx={1} fill={C.white} {...T} />
    </g>
  ),
  bookopen: () => (
    <g>
      <P d="M0,-10 Q-12,-16 -26,-12 L-26,14 Q-12,10 0,16 Q12,10 26,14 L26,-12 Q12,-16 0,-10 Z" f={C.white} />
      <P d="M0,-10 L0,16" w={1.2} />
      <path d="M-20,-4 h14 M-20,2 h14 M-20,8 h10 M6,-4 h14 M6,2 h14 M6,8 h10" stroke={C.steel} strokeWidth={1.2} strokeLinecap="round" />
    </g>
  ),
  dictionary: () => (
    <g>
      <rect x={-16} y={-20} width={32} height={40} rx={2} fill="#b5634a" {...S} />
      <rect x={-16} y={14} width={32} height={6} fill={C.cream} {...T} />
      <text x={0} y={-2} textAnchor="middle" fontSize={8} fontWeight={700} fill={C.gold} fontFamily="system-ui, sans-serif">
        A–Z
      </text>
    </g>
  ),
  newspaper: () => (
    <g>
      <rect x={-20} y={-16} width={40} height={32} rx={1} fill={C.paper} {...S} />
      <rect x={-16} y={-12} width={32} height={6} fill={L} />
      <rect x={-16} y={-3} width={14} height={14} fill={C.gray} {...T} />
      <path d="M2,-2 h14 M2,3 h14 M2,8 h14" stroke={C.steel} strokeWidth={1.2} />
    </g>
  ),
  magazine: () => (
    <g>
      <rect x={-14} y={-18} width={28} height={36} rx={1} fill={C.pink} {...S} />
      <circle cx={0} cy={-2} r={7} fill={C.skin} {...T} />
      <P d="M-8,12 Q0,4 8,12" f={C.purple} w={1} />
      <rect x={-10} y={-15} width={20} height={4} fill={C.white} />
    </g>
  ),
  chair: () => (
    <g>
      <rect x={-14} y={-24} width={28} height={22} rx={3} fill={C.wood} {...S} />
      <rect x={-16} y={-2} width={32} height={6} rx={2} fill={C.wood} {...S} />
      <P d="M-12,4 L-12,22 M12,4 L12,22" w={2.4} />
    </g>
  ),
  flask: () => (
    <g>
      <P d="M-5,-18 L5,-18 M-4,-18 L-4,-6 L-14,14 Q-14,18 -10,18 L10,18 Q14,18 14,14 L4,-6 L4,-18" f="rgba(255,255,255,0.7)" />
      <P d="M-10,6 L10,6 L14,14 Q14,18 10,18 L-10,18 Q-14,18 -14,14 Z" f="#a9d39e" w={1.2} />
      <circle cx={-3} cy={11} r={1.6} fill="#fff" />
      <circle cx={4} cy={13} r={1.1} fill="#fff" />
    </g>
  ),
  // ---------- home ----------
  lamp: () => (
    <g>
      <P d="M-12,-20 L12,-20 L16,-4 L-16,-4 Z" f={C.yellow} />
      <P d="M0,-4 L0,18 M-10,18 L10,18" w={2.4} />
    </g>
  ),
  toilet: () => (
    <g>
      <rect x={-10} y={-26} width={22} height={14} rx={2} fill={C.white} {...S} />
      <P d="M-14,-10 L18,-10 Q18,6 4,8 L6,18 L-6,18 L-4,8 Q-14,4 -14,-10 Z" f={C.white} />
    </g>
  ),
  bathtub: () => (
    <g>
      <P d="M-30,-4 L30,-4 L26,14 Q24,18 18,18 L-18,18 Q-24,18 -26,14 Z" f={C.white} />
      <path d="M-26,-4 Q-18,-12 -10,-4 Q-2,-12 6,-4 Q14,-12 22,-4" fill={C.white} stroke="#a9b1bf" strokeWidth={1.2} />
      <P d="M22,-4 L22,-22 Q22,-26 16,-26 L12,-26" w={2} />
      <P d="M-20,18 L-22,24 M20,18 L22,24" w={2} />
    </g>
  ),
  stove: () => (
    <g>
      <rect x={-22} y={-14} width={44} height={36} rx={2} fill={C.white} {...S} />
      <rect x={-22} y={-14} width={44} height={8} fill={C.gray} {...T} />
      <ellipse cx={-10} cy={-14} rx={7} ry={2} fill={C.dark} />
      <ellipse cx={10} cy={-14} rx={7} ry={2} fill={C.dark} />
      <rect x={-16} y={0} width={32} height={16} rx={2} fill={C.dark} {...T} />
    </g>
  ),
  fridge: () => (
    <g>
      <rect x={-16} y={-34} width={32} height={68} rx={4} fill={C.white} {...S} />
      <P d="M-16,-8 L16,-8" w={1.4} />
      <P d="M10,-28 L10,-16 M10,-2 L10,12" w={2.4} />
    </g>
  ),
  stairs: () => (
    <g>
      <P d="M-30,30 L-30,18 L-16,18 L-16,6 L-2,6 L-2,-6 L12,-6 L12,-18 L26,-18 L26,-30 L40,-30 L40,30 Z" f={C.wood} />
    </g>
  ),
  fence: () => (
    <g>
      {[-36, -24, -12, 0, 12, 24, 36].map((x) => (
        <P key={x} d={`M${x - 4},16 L${x - 4},-8 L${x},-14 L${x + 4},-8 L${x + 4},16 Z`} f={C.white} w={1.2} />
      ))}
      <P d="M-42,-2 L42,-2 M-42,8 L42,8" w={1.4} />
    </g>
  ),
  flower: () => (
    <g>
      <P d="M0,0 L0,22" w={2} />
      <P d="M0,14 Q-8,8 -10,14 Q-4,18 0,14 Z" f={C.leaf} w={1} />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={0} cy={-7} rx={4.5} ry={7} fill={C.pink} {...T} transform={`rotate(${a})`} />
      ))}
      <circle r={4} fill={C.gold} {...T} />
    </g>
  ),
  box: () => (
    <g>
      <P d="M-18,-6 L18,-6 L18,18 L-18,18 Z" f={C.wood} />
      <P d="M-18,-6 L-12,-16 L24,-16 L18,-6 M18,18 L24,8 L24,-16" f={C.wood} />
      <P d="M-4,-6 L2,-16" w={1.2} />
    </g>
  ),
  bench: () => (
    <g>
      <rect x={-30} y={-6} width={60} height={5} rx={1} fill={C.wood} {...S} />
      <rect x={-30} y={-16} width={60} height={5} rx={1} fill={C.wood} {...S} />
      <P d="M-24,-1 L-24,12 M24,-1 L24,12" w={2.4} />
    </g>
  ),
  bus_stop: () => (
    <g>
      <P d="M0,-20 L0,36" w={2.4} />
      <circle cx={0} cy={-24} r={9} fill="#4f7fc9" {...S} />
      <rect x={-5} y={-28} width={10} height={7} rx={1} fill={C.white} />
    </g>
  ),
  spider: () => (
    <g>
      <P d="M0,-30 L0,-8" w={1} />
      <P d="M-6,0 L-16,-8 L-20,-2 M-6,3 L-18,2 L-22,8 M-6,6 L-16,12 L-18,18 M6,0 L16,-8 L20,-2 M6,3 L18,2 L22,8 M6,6 L16,12 L18,18" w={1.4} />
      <ellipse cx={0} cy={4} rx={8} ry={9} fill={C.dark} {...S} />
      <circle cx={0} cy={-6} r={5} fill={C.dark} {...S} />
      <circle cx={-2} cy={-7} r={1.2} fill="#fff" />
      <circle cx={2} cy={-7} r={1.2} fill="#fff" />
    </g>
  ),
  soap: () => (
    <g>
      <rect x={-16} y={-8} width={32} height={18} rx={7} fill={C.pink} {...S} />
      <path d="M-8,-2 q4,-3 8,0" stroke="#fff" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <circle cx={10} cy={-16} r={5} fill="rgba(255,255,255,0.7)" stroke="#9ec3ea" strokeWidth={1.2} />
      <circle cx={18} cy={-24} r={3} fill="rgba(255,255,255,0.7)" stroke="#9ec3ea" strokeWidth={1.2} />
      <circle cx={2} cy={-20} r={2.4} fill="rgba(255,255,255,0.7)" stroke="#9ec3ea" strokeWidth={1.2} />
    </g>
  ),
  sock: () => (
    <g>
      <P d="M-6,-20 L8,-20 L8,4 L16,8 Q22,12 18,18 L0,18 Q-6,18 -6,10 Z" f="#9ec3ea" />
      <P d="M-6,-14 L8,-14 M-6,-9 L8,-9" w={1} />
      <P d="M10,18 Q16,10 20,14" f={C.white} w={1} />
    </g>
  ),
  towel: () => (
    <g>
      <P d="M-24,-20 L24,-20" w={2.4} />
      <rect x={-16} y={-20} width={32} height={40} rx={2} fill="#a9d39e" {...S} />
      <P d="M-16,10 L16,10 M-16,14 L16,14" w={1} />
      <P d="M-6,-20 L-6,20" w={0.8} />
    </g>
  ),
  ship: () => (
    <g>
      <P d="M-44,0 L44,0 L34,18 L-36,18 Z" f={C.navy} />
      <rect x={-30} y={-12} width={50} height={12} fill={C.white} {...S} />
      <g fill={C.sky} {...T}>
        {[-24, -14, -4, 6].map((x) => (
          <circle key={x} cx={x} cy={-6} r={2.4} />
        ))}
      </g>
      <rect x={-12} y={-26} width={14} height={14} fill={C.red} {...S} />
      <path d="M-5,-28 q-4,-6 2,-10" stroke={C.steel} strokeWidth={2} fill="none" strokeLinecap="round" />
      <path d="M-54,22 Q-44,18 -34,22 T-14,22 T6,22 T26,22 T46,22" stroke="#7f9fc9" strokeWidth={1.6} fill="none" />
    </g>
  ),
  fork: () => (
    <g transform="rotate(-20)">
      <rect x={-1.6} y={-2} width={3.2} height={24} rx={1.5} fill={C.steel} {...T} />
      <P d="M-6,-20 L-6,-6 Q-6,0 0,0 Q6,0 6,-6 L6,-20 M-2,-20 L-2,-6 M2,-20 L2,-6" f="none" w={1.4} />
    </g>
  ),
  frog: () => (
    <g>
      <ellipse cx={0} cy={6} rx={16} ry={11} fill="#8fc77f" {...S} />
      <circle cx={-8} cy={-6} r={6} fill="#8fc77f" {...S} />
      <circle cx={8} cy={-6} r={6} fill="#8fc77f" {...S} />
      <circle cx={-8} cy={-6} r={2.4} fill={L} />
      <circle cx={8} cy={-6} r={2.4} fill={L} />
      <P d="M-8,6 Q0,12 8,6" w={1.2} />
      <P d="M-14,14 L-20,18 M14,14 L20,18" w={2} />
    </g>
  ),
  grass: () => (
    <g>
      <path d="M-40,14 L40,14 L40,20 L-40,20 Z" fill="#a9d39e" />
      <P d="M-36,14 L-34,0 L-30,14 M-24,14 L-20,-4 L-18,14 M-10,14 L-8,2 L-4,14 M4,14 L8,-6 L10,14 M18,14 L20,0 L24,14 M30,14 L34,-2 L36,14" f="#8fb58a" w={1.2} />
    </g>
  ),
  jamjar: () => (
    <g>
      <rect x={-12} y={-12} width={24} height={26} rx={4} fill="#d9534f" {...S} />
      <rect x={-13} y={-18} width={26} height={7} rx={2} fill={C.wood} {...S} />
      <rect x={-8} y={-4} width={16} height={10} rx={1} fill={C.white} {...T} />
    </g>
  ),
  hockeystick: () => (
    <g transform="rotate(20)">
      <P d="M0,-30 L0,14 Q0,20 8,20 L18,20 L18,14 L6,14 L6,-30 Z" f={C.wood} />
      <rect x={0} y={-30} width={6} height={10} fill={C.dark} {...T} />
      <circle cx={-14} cy={18} r={4} fill={C.dark} {...T} />
    </g>
  ),
  golfclub: () => (
    <g>
      <P d="M-10,-30 L6,14" w={2.4} />
      <P d="M4,12 L16,12 L16,18 L2,18 Z" f={C.steel} w={1.4} />
      <circle cx={24} cy={16} r={3.4} fill={C.white} {...T} />
      <P d="M30,20 L30,-6 L40,-2 L30,2" f="#e05a5a" w={1.2} />
    </g>
  ),
  monkey: () => (
    <g>
      <P d="M10,12 Q26,14 22,-2" w={2.4} />
      <ellipse cx={0} cy={10} rx={11} ry={12} fill={C.brown} {...S} />
      <circle cx={-14} cy={-12} r={5} fill={C.brown} {...S} />
      <circle cx={14} cy={-12} r={5} fill={C.brown} {...S} />
      <circle cx={0} cy={-10} r={12} fill={C.brown} {...S} />
      <ellipse cx={0} cy={-7} rx={8} ry={7} fill={C.skin} {...T} />
      <circle cx={-3} cy={-10} r={1.4} fill={L} />
      <circle cx={3} cy={-10} r={1.4} fill={L} />
      <P d="M-3,-4 Q0,-2 3,-4" w={1} />
    </g>
  ),
  motorbike: () => (
    <g>
      <circle cx={-20} cy={10} r={10} fill={C.dark} {...S} />
      <circle cx={20} cy={10} r={10} fill={C.dark} {...S} />
      <circle cx={-20} cy={10} r={3} fill={C.steel} />
      <circle cx={20} cy={10} r={3} fill={C.steel} />
      <P d="M-24,0 L-8,-8 L10,-8 L20,10 M-8,-8 L-2,6 L10,-8" w={2} />
      <P d="M-14,-6 Q0,-14 12,-6 L8,0 L-12,0 Z" f="#e05a5a" />
      <P d="M12,-8 L16,-18 L22,-18" w={2} />
    </g>
  ),
  mirror: () => (
    <g>
      <ellipse cx={0} cy={-4} rx={16} ry={22} fill={C.wood} {...S} />
      <ellipse cx={0} cy={-4} rx={12} ry={18} fill="#d6ecfb" {...T} />
      <path d="M-6,-14 L4,-20 M-6,-6 L6,-14" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
      <P d="M-8,18 L8,18 M0,18 L0,26 M-10,26 L10,26" w={2} />
    </g>
  ),
  lemon: () => (
    <g>
      <ellipse rx={14} ry={10} fill={C.yellow} {...S} />
      <P d="M-14,0 L-18,-1 M14,0 L18,1" w={1.6} />
      <P d="M4,-10 Q10,-16 14,-12 Q10,-8 4,-10 Z" f={C.leaf} w={1} />
    </g>
  ),
  nuts: () => (
    <g>
      {[[-10, 2], [0, -4], [10, 2], [-4, 8], [6, 8]].map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={6} ry={5} fill={C.brown} {...T} />
          <path d={`M${x - 3},${y} q3,-2 6,0`} stroke={L} strokeWidth={0.8} fill="none" />
        </g>
      ))}
    </g>
  ),
  jewelring: () => (
    <g>
      <circle cx={0} cy={6} r={11} fill="none" stroke={C.gold} strokeWidth={3.4} />
      <circle cx={0} cy={6} r={11} fill="none" stroke={L} strokeWidth={0.8} opacity={0.5} />
      <P d="M-6,-6 L6,-6 L9,-11 L0,-18 L-9,-11 Z" f="#bfe3f5" w={1.2} />
      <path d="M-3,-12 l2,-2" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" />
    </g>
  ),
  courthouse: () => (
    <g>
      <P d="M-32,-12 L0,-30 L32,-12 Z" f={C.white} />
      <rect x={-32} y={-12} width={64} height={4} fill={C.white} {...S} />
      {[-24, -12, 12, 24].map((x) => (
        <rect key={x} x={x - 2.5} y={-8} width={5} height={26} fill={C.white} {...T} />
      ))}
      <P d="M0,-26 L0,-16 M-6,-20 L6,-20 M-6,-20 L-8,-16 L-4,-16 Z M6,-20 L4,-16 L8,-16 Z" w={1} />
      <rect x={-6} y={2} width={12} height={16} fill={C.wood} {...T} />
      <rect x={-34} y={18} width={68} height={6} fill={C.gray} {...S} />
    </g>
  ),
  scales: () => (
    <g>
      <P d="M0,-22 L0,18 M-10,18 L10,18 M-22,-14 L22,-14" w={2} />
      <circle cx={0} cy={-24} r={2.4} fill={C.gold} {...T} />
      <P d="M-22,-14 L-30,4 M-22,-14 L-14,4 M22,-14 L14,4 M22,-14 L30,4" w={1} />
      <P d="M-32,4 L-12,4 Q-14,12 -22,12 Q-30,12 -32,4 Z" f={C.gold} w={1.2} />
      <P d="M12,4 L32,4 Q30,12 22,12 Q14,12 12,4 Z" f={C.gold} w={1.2} />
    </g>
  ),
  gavel: () => (
    <g>
      <g transform="rotate(-30)">
        <rect x={-14} y={-20} width={28} height={12} rx={3} fill={C.brown} {...S} />
        <rect x={-2} y={-8} width={4} height={26} rx={2} fill={C.wood} {...S} />
      </g>
      <ellipse cx={8} cy={20} rx={14} ry={4} fill={C.brown} {...S} />
    </g>
  ),
  bear: () => (
    <g>
      <ellipse cx={0} cy={12} rx={16} ry={14} fill="#9a6b4f" {...S} />
      <circle cx={-12} cy={-16} r={5} fill="#9a6b4f" {...S} />
      <circle cx={12} cy={-16} r={5} fill="#9a6b4f" {...S} />
      <circle cx={0} cy={-8} r={13} fill="#9a6b4f" {...S} />
      <ellipse cx={0} cy={-3} rx={6} ry={4.5} fill={C.wood} {...T} />
      <circle cx={0} cy={-5} r={1.8} fill={L} />
      <circle cx={-5} cy={-11} r={1.5} fill={L} />
      <circle cx={5} cy={-11} r={1.5} fill={L} />
    </g>
  ),
  church: () => (
    <g>
      <rect x={-24} y={-6} width={48} height={30} fill={C.cream} {...S} />
      <P d="M-28,-6 L0,-22 L28,-6 Z" f="#b5634a" />
      <rect x={-8} y={-38} width={16} height={22} fill={C.cream} {...S} />
      <P d="M-10,-38 L0,-48 L10,-38 Z" f="#b5634a" />
      <P d="M0,-58 L0,-48 M-4,-54 L4,-54" w={1.6} />
      <P d="M-6,24 L-6,10 Q0,4 6,10 L6,24" f={C.wood} w={1.2} />
      <circle cx={0} cy={-28} r={3} fill={C.sky} {...T} />
    </g>
  ),
  temple: () => (
    <g>
      <rect x={-26} y={0} width={52} height={24} fill={C.white} {...S} />
      <P d="M-32,0 L-20,-14 L20,-14 L32,0 Z" f="#e05a5a" />
      <P d="M-24,-14 L-14,-26 L14,-26 L24,-14 Z" f="#e05a5a" />
      <P d="M-32,0 L-36,-6 M32,0 L36,-6 M-24,-14 L-28,-20 M24,-14 L28,-20" w={1.6} />
      <P d="M0,-26 L0,-40" w={2} />
      <rect x={-6} y={8} width={12} height={16} fill={C.gold} {...T} />
    </g>
  ),
  mosque: () => (
    <g>
      <rect x={-24} y={-2} width={48} height={26} fill={C.white} {...S} />
      <P d="M-16,-2 Q-16,-24 0,-26 Q16,-24 16,-2 Z" f="#9fd3c7" />
      <P d="M0,-26 L0,-34" w={1.4} />
      <P d="M-1,-38 a3,3 0 1,0 3,3" w={1.2} />
      <rect x={30} y={-30} width={7} height={54} fill={C.white} {...S} />
      <P d="M30,-30 L33.5,-38 L37,-30" f="#9fd3c7" w={1.2} />
      <P d="M-6,24 L-6,10 Q0,4 6,10 L6,24" f={C.wood} w={1.2} />
    </g>
  ),
  monument: () => (
    <g>
      <P d="M-6,-40 L6,-40 L10,16 L-10,16 Z" f={C.gray} />
      <P d="M-6,-40 L0,-48 L6,-40" f={C.gray} />
      <rect x={-20} y={16} width={40} height={6} fill={C.gray} {...S} />
      <rect x={-26} y={22} width={52} height={5} fill={C.gray} {...S} />
    </g>
  ),
  castle: () => (
    <g>
      <rect x={-28} y={-6} width={56} height={30} fill={C.gray} {...S} />
      <rect x={-36} y={-20} width={14} height={44} fill={C.gray} {...S} />
      <rect x={22} y={-20} width={14} height={44} fill={C.gray} {...S} />
      <P d="M-36,-20 L-36,-26 L-32,-26 L-32,-22 L-28,-22 L-28,-26 L-24,-26 L-24,-22 L-22,-22 L-22,-26 M22,-26 L24,-26 L24,-22 L28,-22 L28,-26 L32,-26 L32,-22 L36,-22 L36,-26" w={1.4} />
      <P d="M-8,24 L-8,8 Q0,0 8,8 L8,24 Z" f={C.wood} w={1.2} />
      <P d="M-29,-20 L-29,-36 L-20,-32 L-29,-28" f="#e05a5a" w={1} />
      <path d="M-20,2 L-12,2 L-12,-2 L-20,-2 Z M12,2 L20,2 L20,-2 L12,-2 Z" fill={L} />
    </g>
  ),
  dragon: () => (
    <g>
      <path d="M-30,14 Q-20,-6 -6,8 T22,2" stroke="#8fc77f" strokeWidth={9} fill="none" strokeLinecap="round" />
      <P d="M-22,2 L-20,-6 L-16,2 M-8,6 L-4,-2 L0,6 M8,4 L12,-4 L14,4" f="#e05a5a" w={1} />
      <ellipse cx={26} cy={-2} rx={9} ry={7} fill="#8fc77f" {...S} />
      <circle cx={28} cy={-5} r={1.6} fill={L} />
      <P d="M22,-8 L18,-16 M28,-9 L28,-17" w={1.4} />
      <P d="M34,0 Q40,-2 44,2 Q40,4 34,2" f="#f5a142" w={1} />
    </g>
  ),
  jail: () => (
    <g>
      <rect x={-24} y={-24} width={48} height={48} rx={2} fill={C.gray} {...S} />
      {[-14, -5, 4, 13].map((x) => (
        <rect key={x} x={x - 1.5} y={-24} width={3} height={48} fill={C.dark} />
      ))}
      <rect x={-24} y={-4} width={48} height={3} fill={C.dark} />
    </g>
  ),
  bee: () => (
    <g>
      <ellipse cx={-4} cy={-12} rx={7} ry={9} fill="rgba(255,255,255,0.8)" {...T} transform="rotate(-20 -4 -12)" />
      <ellipse cx={6} cy={-12} rx={7} ry={9} fill="rgba(255,255,255,0.8)" {...T} transform="rotate(20 6 -12)" />
      <ellipse cx={0} cy={0} rx={14} ry={10} fill={C.gold} {...S} />
      <path d="M-4,-9 L-4,9 M4,-9 L4,9" stroke={L} strokeWidth={3} />
      <circle cx={-10} cy={-2} r={1.6} fill={L} />
      <P d="M14,0 L19,0" w={1.4} />
    </g>
  ),
  bell: () => (
    <g>
      <P d="M-16,12 Q-14,-4 -10,-10 Q0,-22 10,-10 Q14,-4 16,12 Z" f={C.gold} />
      <P d="M-20,12 L20,12" w={2.4} />
      <circle cx={0} cy={16} r={3.4} fill={C.gold} {...S} />
      <P d="M0,-18 L0,-24" w={2} />
      <path d="M-26,-6 q-4,6 0,12 M26,-6 q4,6 0,12" stroke={L} strokeWidth={1.2} fill="none" strokeLinecap="round" />
    </g>
  ),
  drum: () => (
    <g>
      <rect x={-18} y={-6} width={36} height={22} fill="#e05a5a" {...S} />
      <ellipse cx={0} cy={-6} rx={18} ry={5} fill={C.white} {...S} />
      <ellipse cx={0} cy={16} rx={18} ry={5} fill="#e05a5a" {...S} />
      <P d="M-18,0 L-6,14 L6,0 L18,14" w={1} />
      <P d="M-10,-26 L-2,-8 M14,-26 L4,-8" w={2} />
    </g>
  ),
  bubbles: () => (
    <g fill="rgba(255,255,255,0.6)" stroke="#7fa9d9" strokeWidth={1.4}>
      <circle cx={-8} cy={6} r={10} />
      <circle cx={10} cy={-4} r={7} />
      <circle cx={2} cy={-18} r={4.5} />
      <path d="M-12,2 q2,-4 6,-4" stroke="#fff" strokeWidth={2} fill="none" />
    </g>
  ),
  cupboard: () => (
    <g>
      <rect x={-22} y={-26} width={44} height={52} rx={2} fill={C.wood} {...S} />
      <P d="M0,-26 L0,26 M-22,6 L22,6" w={1.4} />
      <circle cx={-4} cy={-10} r={1.6} fill={L} />
      <circle cx={4} cy={-10} r={1.6} fill={L} />
      <P d="M-10,16 L10,16" w={1.6} />
    </g>
  ),
  curtain: () => (
    <g>
      <rect x={-22} y={-24} width={44} height={44} fill="#e6f0fb" {...S} />
      <P d="M-28,-26 L28,-26" w={2.4} />
      <P d="M-26,-26 Q-18,-4 -26,22 L-12,22 Q-16,0 -8,-26 Z" f="#e9a6b6" />
      <P d="M26,-26 Q18,-4 26,22 L12,22 Q16,0 8,-26 Z" f="#e9a6b6" />
    </g>
  ),
  exitdoor: () => (
    <g>
      <rect x={-16} y={-26} width={32} height={52} rx={2} fill={C.wood} {...S} />
      <circle cx={10} cy={2} r={2} fill={L} />
      <rect x={-12} y={-38} width={24} height={9} rx={1} fill="#5fa86b" {...T} />
      <path d="M-6,-33.5 L6,-33.5 M2,-36.5 L6,-33.5 L2,-30.5" stroke="#fff" strokeWidth={1.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  helicopter: () => (
    <g>
      <P d="M-30,-18 L30,-18 M0,-18 L0,-12" w={2} />
      <P d="M-18,-12 L8,-12 Q20,-12 20,2 Q20,12 6,12 L-12,12 Q-20,12 -20,0 Z" f="#e05a5a" />
      <P d="M6,-10 Q16,-10 17,0 L6,0 Z" f={C.sky} w={1.2} />
      <P d="M-18,0 L-40,-4 L-40,4 Z" f="#e05a5a" w={1.4} />
      <P d="M-44,-10 L-36,2" w={1.6} />
      <P d="M-12,12 L-14,20 M8,12 L10,20 M-20,20 L18,20" w={1.6} />
    </g>
  ),
  pan: () => (
    <g>
      <ellipse cx={-6} cy={0} rx={18} ry={6} fill={C.dark} {...S} />
      <ellipse cx={-6} cy={-1} rx={14} ry={4} fill="#6b7080" />
      <P d="M12,0 L32,-4" w={4} />
      <circle cx={-6} cy={-2} r={4} fill={C.white} stroke={L} strokeWidth={0.8} />
      <circle cx={-6} cy={-2} r={1.8} fill={C.gold} />
    </g>
  ),
  glove: () => (
    <g>
      <P d="M-10,20 L-10,4 L-16,-4 Q-18,-8 -14,-8 L-8,-2 L-8,-16 Q-8,-20 -4,-20 L-4,-6 L-2,-20 Q2,-22 3,-18 L3,-6 L6,-18 Q10,-18 10,-14 L8,-4 L12,-12 Q16,-12 14,-6 L10,8 L10,20 Z" f="#e05a5a" />
      <rect x={-12} y={14} width={24} height={8} rx={2} fill={C.white} {...T} />
    </g>
  ),
  hammernail: () => (
    <g>
      <g transform="rotate(-35 0 0)">
        <rect x={-14} y={-24} width={28} height={9} rx={2} fill={C.steel} {...S} />
        <rect x={-2.5} y={-15} width={5} height={30} rx={2} fill={C.wood} {...S} />
      </g>
      <P d="M18,2 L18,22 M14,2 L22,2" w={2} />
      <path d="M8,-6 l-4,-4 M12,-8 l0,-6 M16,-6 l4,-4" stroke={L} strokeWidth={1.2} strokeLinecap="round" />
    </g>
  ),
  needle: () => (
    <g>
      <P d="M-16,16 L14,-14" w={2} />
      <ellipse cx={13} cy={-13} rx={2.4} ry={1.2} fill="#fff" stroke={L} strokeWidth={1} transform="rotate(-45 13 -13)" />
      <path d="M13,-13 Q24,-6 16,6 Q8,18 22,22" stroke="#e05a5a" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </g>
  ),
  pipe: () => (
    <g>
      <rect x={-40} y={-14} width={44} height={10} fill={C.steel} {...S} />
      <rect x={-4} y={-14} width={10} height={36} fill={C.steel} {...S} />
      <rect x={-6} y={-17} width={6} height={16} rx={1} fill="#c3c9d4" {...T} />
      <rect x={-7} y={16} width={16} height={6} rx={1} fill="#c3c9d4" {...T} />
      <path d="M2,26 q-2,4 0,6 q2,-2 0,-6" fill="#7fa9d9" />
    </g>
  ),
  cave: () => (
    <g>
      <P d="M-50,30 Q-48,-10 -20,-28 Q10,-40 34,-20 Q50,-6 50,30 Z" f="#b9a58f" />
      <P d="M-20,30 Q-20,-4 0,-6 Q20,-4 20,30 Z" f="#4a3f36" />
      <P d="M-36,0 l8,-4 M30,-6 l8,4" w={1.2} />
    </g>
  ),
  bricks: () => (
    <g>
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2].map((c) => (
          <rect key={`${r}-${c}`} x={-30 + c * 20 + (r % 2 ? 10 : 0) - (r % 2 && c === 2 ? 0 : 0)} y={-20 + r * 10} width={20} height={10} fill="#d9765f" {...T} />
        )),
      )}
    </g>
  ),
  ambulance: () => (
    <g>
      <rect x={-36} y={-22} width={46} height={30} rx={3} fill={C.white} {...S} />
      <P d="M10,-12 L24,-12 L34,0 L34,8 L10,8 Z" f={C.white} />
      <P d="M14,-8 L22,-8 L28,0 L14,0 Z" f={C.sky} w={1.2} />
      <path d="M-18,-7 L-6,-7 M-12,-13 L-12,-1" stroke="#e05a5a" strokeWidth={3.4} strokeLinecap="round" />
      <path d="M-36,2 L34,2" stroke="#e05a5a" strokeWidth={2} />
      <rect x={-6} y={-28} width={10} height={6} rx={2} fill="#7fa9d9" {...T} />
      <circle cx={-22} cy={10} r={6} fill={C.dark} {...S} />
      <circle cx={22} cy={10} r={6} fill={C.dark} {...S} />
    </g>
  ),
  tent: () => (
    <g>
      <P d="M-34,20 L0,-26 L34,20 Z" f="#f5a142" />
      <P d="M0,-26 L-10,20 L10,20 Z" f="#c97a2e" w={1.2} />
      <P d="M0,-26 L0,-32 M-40,20 L40,20" w={1.6} />
    </g>
  ),
  robot: () => (
    <g>
      <P d="M0,-26 L0,-20" w={1.6} />
      <circle cx={0} cy={-28} r={2.4} fill="#e05a5a" {...T} />
      <rect x={-12} y={-20} width={24} height={16} rx={3} fill={C.steel} {...S} />
      <circle cx={-5} cy={-12} r={2.4} fill="#7fd3f5" {...T} />
      <circle cx={5} cy={-12} r={2.4} fill="#7fd3f5" {...T} />
      <rect x={-14} y={-2} width={28} height={20} rx={3} fill={C.gray} {...S} />
      <rect x={-6} y={3} width={12} height={8} rx={1} fill={C.sky} {...T} />
      <P d="M-14,2 L-20,12 M14,2 L20,12 M-6,18 L-6,26 M6,18 L6,26" w={2.4} />
    </g>
  ),
  statue: () => (
    <g>
      <rect x={-14} y={10} width={28} height={16} fill={C.gray} {...S} />
      <circle cx={0} cy={-22} r={6} fill="#c3c9d4" {...S} />
      <P d="M-6,-14 L6,-14 L8,10 L-8,10 Z" f="#c3c9d4" />
      <P d="M6,-12 L14,-26" w={3} />
      <P d="M14,-26 L10,-34 L18,-34 Z" f="#c3c9d4" w={1} />
    </g>
  ),
  rocket: () => (
    <g>
      <P d="M0,-34 Q12,-20 10,8 L-10,8 Q-12,-20 0,-34 Z" f={C.white} />
      <P d="M0,-34 Q6,-28 8,-20 L-8,-20 Q-6,-28 0,-34 Z" f="#e05a5a" w={1.2} />
      <circle cx={0} cy={-8} r={4} fill={C.sky} {...T} />
      <P d="M-10,0 L-18,12 L-10,10 Z M10,0 L18,12 L10,10 Z" f="#e05a5a" w={1.2} />
      <P d="M-6,8 Q0,28 6,8 Z" f="#f5a142" w={1.2} />
    </g>
  ),
  satellite: () => (
    <g transform="rotate(-20)">
      <rect x={-8} y={-8} width={16} height={16} rx={2} fill={C.gold} {...S} />
      <rect x={-36} y={-6} width={24} height={12} fill="#4f7fc9" {...T} />
      <rect x={12} y={-6} width={24} height={12} fill="#4f7fc9" {...T} />
      <path d="M-28,-6 L-28,6 M-20,-6 L-20,6 M20,-6 L20,6 M28,-6 L28,6" stroke="#fff" strokeWidth={0.8} />
      <P d="M-12,0 L-8,0 M8,0 L12,0 M0,8 L0,14" w={1.4} />
      <circle cx={0} cy={16} r={2.4} fill={C.white} {...T} />
    </g>
  ),
  solarpanel: () => (
    <g>
      <P d="M-30,8 L-18,-16 L30,-16 L18,8 Z" f="#4f7fc9" />
      <path d="M-24,-4 L24,-4 M-6,-16 L-18,8 M6,-16 L-6,8 M18,-16 L6,8" stroke="#fff" strokeWidth={1} />
      <P d="M0,8 L0,20 M-10,20 L10,20" w={2} />
      <circle cx={26} cy={-28} r={6} fill={C.gold} {...T} />
    </g>
  ),
  fossil: () => (
    <g>
      <rect x={-30} y={14} width={60} height={8} fill={C.wood} {...S} />
      <P d="M-24,-6 Q-24,-20 -6,-20 Q12,-20 16,-8 L26,-6 L26,2 L14,2 L14,8 L-4,8 L-4,4 L-18,4 Q-24,2 -24,-6 Z" f={C.cream} />
      <circle cx={-4} cy={-10} r={4} fill={L} />
      <path d="M16,2 L16,6 M20,2 L20,6 M24,2 L24,6" stroke={L} strokeWidth={1.2} />
    </g>
  ),
  deskphone: () => (
    <g>
      <P d="M-20,16 L-16,-2 L16,-2 L20,16 Z" f="#e05a5a" />
      <rect x={-8} y={2} width={16} height={10} rx={2} fill={C.white} {...T} />
      <P d="M-22,-8 Q-22,-16 -14,-14 L14,-14 Q22,-16 22,-8 L14,-6 L12,-10 L-12,-10 L-14,-6 Z" f="#e05a5a" />
      <path d="M-20,-4 q-8,6 -2,10 q6,4 -2,10" stroke={L} strokeWidth={1.2} fill="none" />
    </g>
  ),
  shadow: () => <ellipse cx={0} cy={0} rx={40} ry={7} fill="#3b322a" opacity={0.25} />,
  hardhat: () => (
    <g>
      <P d="M-16,4 Q-16,-14 0,-14 Q16,-14 16,4 Z" f={C.gold} />
      <rect x={-22} y={2} width={44} height={5} rx={2} fill={C.gold} {...S} />
      <P d="M0,-14 L0,2" w={1.2} />
    </g>
  ),
  whistle: () => (
    <g>
      <P d="M-14,-4 L8,-4 L8,4 Q8,12 0,12 Q-8,12 -8,4 L-14,4 Z" f={C.steel} />
      <circle cx={0} cy={4} r={3} fill={C.dark} />
      <P d="M-14,0 Q-24,0 -22,-14" w={1} />
      <rect x={14} y={-20} width={12} height={18} rx={1.5} fill="#e05a5a" {...T} transform="rotate(10 20 -11)" />
    </g>
  ),
  sled: () => (
    <g>
      <rect x={-24} y={-8} width={44} height={6} rx={2} fill="#e05a5a" {...S} />
      <P d="M-20,-2 L-20,6 M14,-2 L14,6 M-26,6 L22,6 Q30,6 28,-4" w={2} />
      <path d="M-40,14 Q0,4 40,14" stroke="#c9dbea" strokeWidth={3} fill="none" />
    </g>
  ),
  pitch: () => (
    <g>
      <rect x={-50} y={-20} width={100} height={44} fill="#9fd38f" stroke="#7fb36f" strokeWidth={1.4} />
      <g stroke="#fff" strokeWidth={1.6} fill="none">
        <rect x={-46} y={-16} width={92} height={36} />
        <path d="M0,-16 L0,20" />
        <circle cx={0} cy={2} r={8} />
        <rect x={-46} y={-6} width={12} height={16} />
        <rect x={34} y={-6} width={12} height={16} />
      </g>
    </g>
  ),
  wolf: () => (
    <g>
      <P d="M8,20 Q22,20 24,8 Q20,14 14,14" f={C.gray} />
      <P d="M-12,20 L-10,0 Q-8,-10 -2,-12 L10,-12 Q16,0 14,20 Z" f={C.gray} />
      <P d="M-6,-10 L-12,-30 L-4,-26 L2,-34 L4,-20 Q12,-22 8,-12 Z" f={C.gray} />
      <P d="M-12,-30 L-16,-36 L-14,-30" w={1.2} />
      <circle cx={-6} cy={-24} r={1.4} fill={L} />
      <P d="M-12,-30 L-18,-34" w={1.2} />
    </g>
  ),
  wheat: () => (
    <g>
      {[-8, 0, 8].map((x, i) => (
        <g key={x} transform={`rotate(${(i - 1) * 14} 0 24)`}>
          <P d={`M0,24 L0,-12`} w={1.4} />
          {[-24, -18, -12, -6].map((y) => (
            <g key={y}>
              <ellipse cx={-3} cy={y} rx={2.4} ry={4} fill={C.gold} {...T} transform={`rotate(-25 -3 ${y})`} />
              <ellipse cx={3} cy={y} rx={2.4} ry={4} fill={C.gold} {...T} transform={`rotate(25 3 ${y})`} />
            </g>
          ))}
        </g>
      ))}
      <rect x={-6} y={10} width={12} height={4} fill="#e05a5a" {...T} />
    </g>
  ),
  tunnel: () => (
    <g>
      <P d="M-50,30 Q-40,-20 0,-26 Q40,-20 50,30 Z" f="#a9c3a0" />
      <P d="M-18,30 L-18,6 Q0,-14 18,6 L18,30 Z" f="#4a3f36" />
      <P d="M-22,30 L-22,6 Q0,-20 22,6 L22,30" w={2.4} />
      <path d="M-14,30 L-6,14 M14,30 L6,14" stroke={C.steel} strokeWidth={1.4} />
    </g>
  ),
  syringe: () => (
    <g transform="rotate(-40)">
      <rect x={-5} y={-16} width={10} height={24} rx={1} fill="rgba(255,255,255,0.8)" {...S} />
      <rect x={-5} y={-4} width={10} height={12} fill="#9fd3ea" />
      <rect x={-5} y={-16} width={10} height={24} rx={1} fill="none" {...S} />
      <P d="M0,-16 L0,-24 M-6,-24 L6,-24 M0,8 L0,22" w={1.6} />
    </g>
  ),
  windingroad: () => (
    <g>
      <path d="M-40,30 C-40,10 30,14 20,-4 C10,-20 -30,-10 -10,-28" stroke={C.dark} strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d="M-40,30 C-40,10 30,14 20,-4 C10,-20 -30,-10 -10,-28" stroke="#fff" strokeWidth={1.4} strokeDasharray="4 4" fill="none" />
    </g>
  ),
  windturbine: () => (
    <g>
      <P d="M-2,-14 L-4,34 L4,34 L2,-14 Z" f={C.white} />
      {[0, 120, 240].map((a) => (
        <path key={a} d="M0,-16 Q4,-30 0,-44 Q-4,-30 0,-16 Z" fill={C.white} {...T} transform={`rotate(${a} 0 -16)`} />
      ))}
      <circle cx={0} cy={-16} r={3} fill={C.steel} {...T} />
    </g>
  ),
  puzzle: () => (
    <P d="M-16,-16 L-4,-16 Q-6,-24 0,-24 Q6,-24 4,-16 L16,-16 L16,-4 Q24,-6 24,0 Q24,6 16,4 L16,16 L-16,16 L-16,4 Q-8,6 -8,0 Q-8,-6 -16,-4 Z" f="#7fc4b8" />
  ),
  banner: () => (
    <g>
      <P d="M-34,-20 L-34,24 M34,-20 L34,24" w={2} />
      <P d="M-34,-16 Q0,-10 34,-16 L34,4 Q0,10 -34,4 Z" f={C.yellow} />
      <path d="M-22,-4 h44 M-16,2 h32" stroke="#e05a5a" strokeWidth={2.4} strokeLinecap="round" />
    </g>
  ),
  anchor: () => (
    <g>
      <circle cx={0} cy={-20} r={4.5} fill="none" {...S} strokeWidth={2.4} />
      <P d="M0,-15 L0,20 M-10,-8 L10,-8" w={2.6} />
      <P d="M-20,4 Q-18,20 0,20 Q18,20 20,4" w={2.6} />
      <P d="M-24,8 L-20,2 L-16,8 M24,8 L20,2 L16,8" w={2} />
    </g>
  ),
  wheelchair: () => (
    <g>
      <circle cx={-4} cy={10} r={14} fill="none" stroke={L} strokeWidth={2.4} />
      <circle cx={-4} cy={10} r={2} fill={L} />
      <circle cx={18} cy={20} r={4} fill="none" stroke={L} strokeWidth={2} />
      <P d="M-12,-24 L-12,-4 L12,-4 L16,16" w={2.4} />
      <P d="M-12,-24 L-18,-26" w={2.4} />
      <rect x={-14} y={-8} width={24} height={5} rx={1} fill="#4f7fc9" {...T} />
    </g>
  ),
  barrel: () => (
    <g>
      <rect x={-14} y={-20} width={28} height={40} rx={4} fill="#4a6fa5" {...S} />
      <P d="M-14,-8 L14,-8 M-14,8 L14,8" w={1.6} />
      <ellipse cx={0} cy={-20} rx={14} ry={3.5} fill="#5d82b8" {...S} />
      <path d="M-4,14 q-2,6 0,8 q2,-2 0,-8" fill={L} />
    </g>
  ),
  halo: () => (
    <g>
      <ellipse cx={0} cy={0} rx={18} ry={5} fill="none" stroke={C.gold} strokeWidth={3.6} />
      <ellipse cx={0} cy={0} rx={18} ry={5} fill="none" stroke={L} strokeWidth={0.8} opacity={0.5} />
    </g>
  ),
  candlelit: () => (
    <g>
      <rect x={-6} y={-6} width={12} height={28} rx={2} fill={C.white} {...S} />
      <P d="M0,-6 L0,-10" w={1.2} />
      <P d="M0,-24 Q6,-16 3,-11 Q0,-8 -3,-11 Q-6,-16 0,-24 Z" f="#f5a142" w={1.2} />
      <circle cx={0} cy={-15} r={12} fill={C.gold} opacity={0.2} />
      <ellipse cx={0} cy={22} rx={12} ry={3} fill={C.wood} {...T} />
    </g>
  ),
  facemask: () => (
    <g>
      <P d="M-14,-8 Q0,-12 14,-8 L14,6 Q0,14 -14,6 Z" f={C.white} />
      <P d="M-12,-2 Q0,-4 12,-2 M-12,3 Q0,5 12,3" w={0.8} />
      <P d="M-14,-6 L-20,-10 M-14,4 L-20,2 M14,-6 L20,-10 M14,4 L20,2" w={1} />
    </g>
  ),
  nest: () => (
    <g>
      <ellipse cx={-6} cy={-4} rx={5} ry={6} fill="#bfe3f5" {...T} />
      <ellipse cx={5} cy={-5} rx={5} ry={6} fill="#bfe3f5" {...T} />
      <P d="M-22,-4 Q-20,14 0,14 Q20,14 22,-4 Q0,4 -22,-4 Z" f={C.brown} />
      <P d="M-18,0 L18,6 M-16,6 L16,0 M-10,10 L12,4" w={0.9} />
    </g>
  ),
  windmill: () => (
    <g>
      <P d="M-12,30 L-6,-14 L6,-14 L12,30 Z" f={C.cream} />
      <P d="M-8,-14 L0,-22 L8,-14 Z" f="#b5634a" />
      {[45, 135, 225, 315].map((a) => (
        <g key={a} transform={`rotate(${a} 0 -14)`}>
          <rect x={-3} y={-44} width={6} height={30} fill={C.white} {...T} />
        </g>
      ))}
      <circle cx={0} cy={-14} r={2.4} fill={L} />
      <rect x={-4} y={18} width={8} height={12} fill={C.wood} {...T} />
    </g>
  ),
  ballotbox: () => (
    <g>
      <rect x={-18} y={-6} width={36} height={28} rx={2} fill="#4f7fc9" {...S} />
      <rect x={-8} y={-6} width={16} height={3} fill={L} />
      <rect x={-6} y={-24} width={12} height={16} fill={C.white} {...T} transform="rotate(-8 0 -16)" />
      <path d="M-3,-18 l3,3 l5,-6" stroke="#5fa86b" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <path d="M-10,8 h20" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
    </g>
  ),
  oilrig: () => (
    <g>
      <path d="M-50,16 Q-40,12 -30,16 T-10,16 T10,16 T30,16 T50,16 L50,30 L-50,30 Z" fill={C.water} />
      <P d="M-24,24 L-20,-2 M24,24 L20,-2 M-22,12 L22,12 M-20,-2 L22,12 M20,-2 L-22,12" w={1.6} />
      <rect x={-28} y={-8} width={56} height={6} fill={C.gold} {...S} />
      <P d="M8,-8 L14,-40 L20,-8 M10,-20 L18,-20 M9,-30 L17,-30" w={1.4} />
      <rect x={-22} y={-18} width={18} height={10} fill={C.white} {...T} />
    </g>
  ),
  clocktower: () => (
    <g>
      <rect x={-10} y={-24} width={20} height={58} fill={C.cream} {...S} />
      <P d="M-12,-24 L0,-42 L12,-24 Z" f={C.navy} />
      <circle cx={0} cy={-12} r={7} fill={C.white} {...S} />
      <P d="M0,-12 L0,-17 M0,-12 L3,-10" w={1.2} />
      <rect x={-4} y={20} width={8} height={14} fill={C.wood} {...T} />
    </g>
  ),
  drone: () => (
    <g>
      <P d="M-24,-10 L-8,-2 M24,-10 L8,-2" w={2} />
      <ellipse cx={-24} cy={-12} rx={10} ry={2.4} fill={C.steel} {...T} />
      <ellipse cx={24} cy={-12} rx={10} ry={2.4} fill={C.steel} {...T} />
      <rect x={-10} y={-6} width={20} height={10} rx={4} fill={C.white} {...S} />
      <circle cx={0} cy={8} r={4} fill={C.dark} {...T} />
      <circle cx={0} cy={8} r={1.4} fill="#7fd3f5" />
    </g>
  ),
  dam: () => (
    <g>
      <path d="M-50,-6 L-10,-6 L-10,30 L-50,30 Z" fill={C.water} />
      <P d="M-12,-14 L8,-14 L16,30 L-12,30 Z" f={C.gray} />
      <path d="M-8,-6 h18 M-8,4 h20 M-8,14 h22" stroke={C.steel} strokeWidth={1} />
      <path d="M16,24 Q30,20 50,26" stroke="#7fa9d9" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  ),
  handshake: () => (
    <g>
      <P d="M-36,6 L-14,-2 L4,-6 Q10,-6 8,0 L-2,4" f={C.skin} />
      <P d="M36,6 L14,-2 L-2,4 Q-8,8 -2,10 L8,10 Q14,10 18,6" f="#d9a77f" />
      <P d="M-36,0 L-36,12 M36,0 L36,12" w={4} />
      <path d="M-4,10 l2,-3 M2,10 l2,-3" stroke={L} strokeWidth={1} />
    </g>
  ),
  podium: () => (
    <g>
      <P d="M-16,-8 L16,-8 L12,30 L-12,30 Z" f={C.wood} />
      <rect x={-20} y={-12} width={40} height={6} rx={1} fill={C.brown} {...S} />
      <circle cx={0} cy={10} r={5} fill={C.gold} {...T} />
      <P d="M6,-12 Q10,-20 4,-26" w={1.4} />
      <rect x={1} y={-30} width={6} height={6} rx={3} fill={C.dark} {...T} />
    </g>
  ),
  sword: () => (
    <g transform="rotate(-35)">
      <P d="M-3,-34 L0,-40 L3,-34 L3,6 L-3,6 Z" f="#e3e8ef" />
      <rect x={-12} y={6} width={24} height={4} rx={2} fill={C.gold} {...S} />
      <rect x={-2.5} y={10} width={5} height={12} fill={C.brown} {...T} />
      <circle cx={0} cy={24} r={3} fill={C.gold} {...T} />
    </g>
  ),
  waterwell: () => (
    <g>
      <P d="M-24,-26 L0,-38 L24,-26 Z" f="#b5634a" />
      <P d="M-18,-26 L-18,4 M18,-26 L18,4 M-18,-18 L18,-18" w={2} />
      <P d="M2,-18 L2,-6" w={1} />
      <P d="M-4,-6 L8,-6 L6,2 L-2,2 Z" f={C.wood} w={1.2} />
      <rect x={-22} y={4} width={44} height={22} rx={3} fill={C.gray} {...S} />
      <path d="M-22,12 h44 M-8,4 v8 M8,12 v14" stroke={L} strokeWidth={1} />
    </g>
  ),
  linechart: () => (
    <g>
      <rect x={-30} y={-22} width={60} height={44} rx={2} fill={C.white} {...S} />
      <path d="M-24,16 L-24,-16 M-24,16 L24,16" stroke={L} strokeWidth={1.2} />
      <path d="M-22,4 L-16,-12 L-10,10 L-4,-8 L2,2 L8,-2 L14,0 L22,0" stroke="#4f7fc9" strokeWidth={2} fill="none" strokeLinejoin="round" />
    </g>
  ),
  steeringwheel: () => (
    <g>
      <circle r={18} fill="none" stroke={C.dark} strokeWidth={5} />
      <circle r={5} fill={C.dark} />
      <P d="M-17,2 L-5,2 M17,2 L5,2 M0,5 L0,17" w={3.4} />
    </g>
  ),
  cigarette: () => (
    <g>
      <rect x={-20} y={-3} width={30} height={6} fill={C.white} {...T} />
      <rect x={-20} y={-3} width={10} height={6} fill={C.orange} {...T} />
      <rect x={10} y={-3} width={4} height={6} fill="#e05a5a" />
      <path d="M16,-6 q4,-6 0,-12 q-4,-6 2,-12" stroke={C.steel} strokeWidth={1.4} fill="none" strokeLinecap="round" />
    </g>
  ),
  gravestone: () => (
    <g>
      <path d="M-30,22 L30,22 L30,28 L-30,28 Z" fill="#a9d39e" />
      <P d="M-14,22 L-14,-10 Q-14,-24 0,-24 Q14,-24 14,-10 L14,22 Z" f={C.gray} />
      <path d="M-6,-8 h12 M-6,-2 h12 M-4,4 h8" stroke={C.steel} strokeWidth={1.4} strokeLinecap="round" />
      <circle cx={-20} cy={18} r={3} fill={C.pink} {...T} />
      <circle cx={20} cy={18} r={3} fill={C.yellow} {...T} />
    </g>
  ),
  flashlight: () => (
    <g>
      <path d="M8,-4 L48,-18 L48,18 L8,4 Z" fill={C.yellow} opacity={0.55} />
      <rect x={-24} y={-5} width={24} height={10} rx={2} fill={C.dark} {...S} />
      <P d="M0,-8 L8,-8 L8,8 L0,8 Z" f={C.steel} />
      <rect x={-16} y={-2} width={5} height={4} rx={1} fill="#e05a5a" />
    </g>
  ),
  pit: () => (
    <g>
      <ellipse cx={0} cy={10} rx={34} ry={11} fill="#b08a64" {...S} />
      <ellipse cx={0} cy={11} rx={26} ry={7} fill="#4a3f36" />
      <g transform="rotate(25 30 -10)">
        <rect x={28} y={-34} width={4} height={30} rx={1} fill={C.wood} {...T} />
        <P d="M24,-4 L36,-4 L34,10 Q30,14 26,10 Z" f={C.steel} w={1.2} />
      </g>
    </g>
  ),
  magnifier: () => (
    <g>
      <P d="M8,8 L22,22" w={5} />
      <circle cx={-2} cy={-2} r={14} fill="rgba(214,236,251,0.7)" stroke={C.dark} strokeWidth={3.4} />
      <path d="M-10,-8 q4,-5 9,-5" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" />
    </g>
  ),
  piechart: () => (
    <g>
      <path d="M0,0 L0,-18 A18,18 0 1,0 17,6 Z" fill="#7d9fc7" {...S} />
      <path d="M0,0 L17,6 A18,18 0 0,0 9,-15.6 Z" fill={C.gold} {...S} />
      <path d="M5,-3 L5,-21 A18,18 0 0,1 22,3 Z" fill="#e05a5a" {...S} />
    </g>
  ),
  megaphone: () => (
    <g>
      <P d="M-14,-6 L10,-18 L10,18 L-14,6 Z" f={C.white} />
      <rect x={-22} y={-7} width={9} height={14} rx={2} fill="#e05a5a" {...S} />
      <P d="M-10,6 L-12,18 L-6,18 L-4,8" f={C.dark} w={1.2} />
      <path d="M16,-10 q6,10 0,20 M22,-16 q10,16 0,32" stroke={L} strokeWidth={1.4} fill="none" strokeLinecap="round" />
    </g>
  ),
  powerpole: () => (
    <g>
      <P d="M0,-36 L0,36" w={3.4} />
      <P d="M-18,-28 L18,-28 M-12,-18 L12,-18" w={2.4} />
      <path d="M-18,-28 Q-40,-20 -60,-26 M18,-28 Q40,-20 60,-26 M-12,-18 Q-36,-10 -60,-16 M12,-18 Q36,-10 60,-16" stroke={L} strokeWidth={1} fill="none" />
    </g>
  ),
  // ---------- misc ----------
  star: () => <P d="M0,-16 L4.7,-5 L16,-5 L7,2 L10,14 L0,7 L-10,14 L-7,2 L-16,-5 L-4.7,-5 Z" f={C.gold} />,
  flame: () => (
    <g>
      <P d="M0,-22 Q14,-6 10,8 Q6,18 0,18 Q-6,18 -10,8 Q-14,-6 0,-22 Z" f="#f5a142" />
      <P d="M0,-6 Q6,2 4,10 Q2,14 0,14 Q-2,14 -4,10 Q-6,2 0,-6 Z" f={C.yellow} w={1} />
    </g>
  ),
  icecube: () => (
    <g>
      <rect x={-12} y={-12} width={24} height={24} rx={4} fill="#d6ecfb" {...S} />
      <path d="M-6,-6 L0,-6" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
    </g>
  ),
  pizzaslice: () => (
    <g>
      <P d="M-12,-14 L12,-14 L0,16 Z" f={C.gold} />
      <circle cx={-3} cy={-6} r={2.4} fill="#d9534f" />
      <circle cx={3} cy={2} r={2.4} fill="#d9534f" />
    </g>
  ),
  ring: () => <circle r={12} fill="none" stroke="#e05a5a" strokeWidth={2.4} strokeDasharray="4 3" />,
  pointer: () => <path d="M18,-4 L4,0 L18,4 M4,0 L30,0" stroke="#e05a5a" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />,
  doctorbag: () => (
    <g>
      <P d="M-8,-8 Q-8,-16 0,-16 Q8,-16 8,-8" w={2} />
      <rect x={-18} y={-8} width={36} height={24} rx={4} fill={C.dark} {...S} />
      <path d="M-4,4 L4,4 M0,0 L0,8" stroke={C.white} strokeWidth={2.4} strokeLinecap="round" />
    </g>
  ),
  police: () => (
    <g>
      <P d="M-14,-6 Q0,-20 14,-6 L12,2 L-12,2 Z" f={C.navy} />
      <rect x={-16} y={2} width={32} height={5} rx={2} fill={C.dark} {...S} />
      <P d="M0,-12 L3,-8 L0,-4 L-3,-8 Z" f={C.gold} w={0.8} />
    </g>
  ),
  nurse: () => (
    <g>
      <P d="M-14,4 L-12,-8 L12,-8 L14,4 Z" f={C.white} />
      <path d="M-3,-2 L3,-2 M0,-5 L0,1" stroke="#e05a5a" strokeWidth={2} strokeLinecap="round" />
    </g>
  ),
  chef: () => (
    <g>
      <P d="M-12,6 L-12,-4 Q-20,-8 -16,-16 Q-12,-22 -4,-18 Q0,-26 6,-18 Q14,-22 16,-14 Q20,-6 12,-4 L12,6 Z" f={C.white} />
      <P d="M-12,2 L12,2" w={1} />
    </g>
  ),
  crown: () => <P d="M-16,8 L-18,-10 L-8,-2 L0,-14 L8,-2 L18,-10 L16,8 Z" f={C.gold} />,
  baby: () => (
    <g>
      <ellipse cx={0} cy={8} rx={14} ry={10} fill={C.blue} {...S} />
      <circle cx={0} cy={-8} r={10} fill={C.skin} {...S} />
      <P d="M-4,-9 Q-3,-7 -2,-9 M2,-9 Q3,-7 4,-9" w={1.2} />
      <P d="M-2,-4 Q0,-2 2,-4" w={1} />
      <P d="M0,-18 Q3,-21 1,-24" w={1.2} />
    </g>
  ),
  ruler: () => (
    <g>
      <rect x={-28} y={-6} width={56} height={12} rx={1} fill={C.yellow} {...S} />
      {[-22, -16, -10, -4, 2, 8, 14, 20].map((x, i) => (
        <path key={x} d={`M${x},-6 L${x},${i % 2 ? -2 : 0}`} stroke={L} strokeWidth={1} />
      ))}
    </g>
  ),
  arrowleft: () => <path d="M14,0 L-12,0 M-4,-8 L-12,0 L-4,8" stroke="var(--color-accent, #1667d9)" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />,
  arrowdown: () => <path d="M0,-14 L0,12 M-8,4 L0,12 L8,4" stroke="#e05a5a" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />,
  compass: () => (
    <g>
      <circle r={18} fill={C.white} {...S} />
      <P d="M0,-14 L4,0 L0,14 L-4,0 Z" f="#e05a5a" w={1} />
      <P d="M0,0 L4,0 L0,14 L-4,0 Z" f={C.gray} w={1} />
      <text x={0} y={-20} textAnchor="middle" fontSize={8} fontWeight={700} fill={L} fontFamily="system-ui, sans-serif">
        N
      </text>
    </g>
  ),
  question_mark: () => (
    <g>
      <circle r={16} fill={C.yellow} {...S} />
      <text x={0} y={7} textAnchor="middle" fontSize={20} fontWeight={800} fill={L} fontFamily="system-ui, sans-serif">
        ?
      </text>
    </g>
  ),
};

/**
 * Props drawn in any colour: name-rrggbb, e.g. swatch-e05a5a or tshirt-9ec3ea.
 */
export const COLORED: Record<string, (c: string) => ReactNode> = {
  swatch: (c) => <path d="M-14,-10 Q-4,-18 8,-12 Q18,-8 14,4 Q12,14 0,13 Q-12,14 -15,4 Q-18,-4 -14,-10 Z" fill={c} {...S} />,
  tshirt: (c) => <path d="M-8,-16 L-20,-10 L-15,0 L-11,-3 L-11,16 L11,16 L11,-3 L15,0 L20,-10 L8,-16 Q0,-10 -8,-16 Z" fill={c} {...S} />,
  balloon: (c) => (
    <g>
      <path d="M0,12 Q-2,22 2,32" stroke={L} strokeWidth={1.2} fill="none" />
      <ellipse cx={0} cy={-2} rx={10} ry={13} fill={c} {...S} />
      <path d="M-2,11 L2,11 L0,14 Z" fill={c} {...T} />
    </g>
  ),
  paintcan: (c) => (
    <g>
      <rect x={-12} y={-8} width={24} height={22} rx={2} fill={C.steel} {...S} />
      <ellipse cx={0} cy={-8} rx={12} ry={3.5} fill={c} {...S} />
      <path d="M-12,-2 Q-6,4 -4,-2 Q-2,8 2,-2" fill={c} stroke="none" />
    </g>
  ),
  carc: (c) => (
    <g>
      <path d="M-34,6 L-30,-6 L-18,-8 L-10,-20 L14,-20 L24,-8 L34,-4 L34,8 L-34,8 Z" fill={c} {...S} />
      <path d="M-8,-17 L-2,-17 L-2,-8 L-15,-8 Z M2,-17 L12,-17 L19,-8 L2,-8 Z" fill={C.sky} {...T} />
      <circle cx={-20} cy={9} r={7} fill={C.dark} {...S} />
      <circle cx={20} cy={9} r={7} fill={C.dark} {...S} />
    </g>
  ),
  flowerc: (c) => (
    <g>
      <path d="M0,0 L0,22" stroke={L} strokeWidth={2} />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={0} cy={-7} rx={4.5} ry={7} fill={c} {...T} transform={`rotate(${a})`} />
      ))}
      <circle r={4} fill={C.gold} {...T} />
    </g>
  ),
};
export const coloredPart = (name: string): (() => ReactNode) | null => {
  const m = /^([a-z]+)-([0-9a-f]{6})$/.exec(name);
  const draw = m && COLORED[m[1]];
  return draw ? () => draw(`#${m[2]}`) : null;
};
