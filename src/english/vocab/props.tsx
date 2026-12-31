import type { ReactNode } from 'react';

/**
 * Props and effects for the Picture Vocab drawings, in the chibi's line style
 * (dark brown outline, flat pastel fills). Each one is drawn around (0, 0),
 * about 40 units across, and placed by art.tsx.
 */
const L = '#3b322a';
const S = { stroke: L, strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const T = { ...S, strokeWidth: 1.2 } as const;
export const C = {
  white: '#ffffff',
  paper: '#fbf8f2',
  sky: '#e6f0fb',
  blue: '#bcd3ee',
  navy: '#4f5d75',
  water: '#bcd9f2',
  red: '#f0a8a3',
  pink: '#f6cfd6',
  yellow: '#f8e3a3',
  gold: '#f2c66b',
  orange: '#f6c79a',
  green: '#c9dfc0',
  leaf: '#8fb58a',
  brown: '#c9a27e',
  wood: '#e3c49e',
  coffee: '#8a5a3c',
  gray: '#d9dde4',
  steel: '#a9b1bf',
  dark: '#4a4f5c',
  purple: '#d9cde9',
  cream: '#f3e6cc',
  skin: '#f7dfc8',
};
const P = ({ d, f = 'none', w }: { d: string; f?: string; w?: number }) => <path d={d} fill={f} {...S} strokeWidth={w ?? 1.6} />;

export const PROPS: Record<string, () => ReactNode> = {
  // ---------- home ----------
  clock: () => (
    <g>
      <P d="M-12,-14 L-17,-19 M12,-14 L17,-19" w={2.2} />
      <circle cx={-12} cy={-15} r={5} fill={C.gold} {...S} />
      <circle cx={12} cy={-15} r={5} fill={C.gold} {...S} />
      <P d="M-10,13 L-14,19 M10,13 L14,19" />
      <circle r={15} fill={C.red} {...S} />
      <circle r={11} fill={C.white} {...T} />
      <P d="M0,0 L0,-7 M0,0 L5,3" w={1.8} />
    </g>
  ),
  bed: () => (
    <g>
      <rect x={-56} y={-30} width={9} height={44} rx={3} fill={C.wood} {...S} />
      <rect x={-50} y={-4} width={100} height={14} rx={3} fill={C.wood} {...S} />
      <rect x={-48} y={-8} width={96} height={6} rx={3} fill={C.white} {...T} />
      <P d="M-46,10 L-46,18 M46,10 L46,18" w={2.2} />
      <rect x={-46} y={-16} width={24} height={10} rx={5} fill={C.white} {...S} />
    </g>
  ),
  /** Covers a figure lying in bed, or one sitting up. */
  blanket: () => (
    <g>
      <P d="M-44,-10 Q-44,-14 -38,-14 L40,-14 Q44,-14 44,-8 L44,14 L-44,14 Z" f={C.blue} />
      <P d="M-44,-6 L44,-6" w={1.2} />
      <g fill={C.white} opacity={0.7}>
        <circle cx={-24} cy={4} r={2} />
        <circle cx={0} cy={6} r={2} />
        <circle cx={24} cy={3} r={2} />
      </g>
    </g>
  ),
  headboard: () => (
    <g>
      <rect x={-46} y={-40} width={92} height={50} rx={8} fill={C.wood} {...S} />
      <rect x={-34} y={-18} width={68} height={14} rx={7} fill={C.white} {...S} />
    </g>
  ),
  washer: () => (
    <g>
      <rect x={-20} y={-24} width={40} height={48} rx={4} fill={C.white} {...S} />
      <P d="M-20,-14 L20,-14" w={1.2} />
      <circle cx={10} cy={-19} r={2} fill={C.steel} />
      <circle cx={0} cy={6} r={13} fill={C.steel} {...S} />
      <circle cx={0} cy={6} r={9} fill={C.water} {...T} />
      <P d="M-6,9 Q0,3 6,9" w={1} />
    </g>
  ),
  milk: () => (
    <g>
      <P d="M-9,-10 L0,-18 L9,-10 L9,18 L-9,18 Z" f={C.white} />
      <P d="M-9,-10 L9,-10" w={1.2} />
      <rect x={-6} y={-2} width={12} height={10} rx={2} fill={C.blue} {...T} />
    </g>
  ),
  boarddown: () => (
    <g>
      <P d="M-22,24 L-14,-20 M22,24 L14,-20" />
      <rect x={-26} y={-28} width={52} height={36} rx={2} fill={C.white} {...S} />
      <path d="M-18,-20 L-8,-8 L2,-14 L16,2" stroke="#d9534f" strokeWidth={2} fill="none" strokeLinecap="round" />
      <P d="M12,2 L16,2 L16,-2" w={1.6} />
    </g>
  ),
  coffeepot: () => (
    <g>
      <P d="M-10,-8 L10,-8 L14,16 L-14,16 Z" f="rgba(230,240,251,0.9)" />
      <P d="M-12,6 L12,6 L14,16 L-14,16 Z" f="#5e4636" w={1.2} />
      <P d="M-8,-14 L8,-14 L10,-8 L-10,-8 Z" f={C.dark} />
      <P d="M12,-4 Q22,0 14,10" />
      <P d="M-10,-6 L-16,-10" w={2} />
    </g>
  ),
  /** A departures board with one line in red. */
  fids: () => (
    <g>
      <rect x={-40} y={-24} width={80} height={48} rx={3} fill={C.dark} {...S} />
      <path d="M-34,-12 h26 M-34,0 h26 M-34,12 h26" stroke={C.gold} strokeWidth={3} strokeLinecap="round" />
      <path d="M2,-12 h30 M2,12 h30" stroke="#7cc576" strokeWidth={3} strokeLinecap="round" />
      <text x={17} y={4} textAnchor="middle" fontSize={9} fontWeight={700} fill="#ff6b6b" fontFamily="system-ui, sans-serif">
        DELAYED
      </text>
    </g>
  ),
  suitcaseopen: () => (
    <g>
      <P d="M-30,-2 L-26,-26 L26,-26 L30,-2 Z" f={C.blue} />
      <rect x={-32} y={-2} width={64} height={24} rx={4} fill={C.blue} {...S} />
      <rect x={-28} y={2} width={56} height={16} rx={2} fill={C.sky} {...T} />
      <P d="M-24,8 Q-16,-2 -6,8 Z" f={C.pink} w={1.2} />
      <P d="M-4,10 L6,-4 L16,10 Z" f={C.yellow} w={1.2} />
      <rect x={12} y={4} width={12} height={10} rx={2} fill={C.green} {...T} />
    </g>
  ),
  rowseats: () => (
    <g>
      {[-44, -26, 26, 44].map((x) => (
        <g key={x}>
          <rect x={x - 8} y={-20} width={16} height={22} rx={4} fill={x === 26 ? C.gold : C.navy} {...S} />
          <rect x={x - 9} y={0} width={18} height={8} rx={3} fill={x === 26 ? C.gold : C.navy} {...S} />
        </g>
      ))}
      <path d="M-12,12 L-4,-22 M12,12 L4,-22" stroke={C.steel} strokeWidth={1.2} strokeDasharray="3 3" />
    </g>
  ),
  psign: () => (
    <g>
      <P d="M0,14 L0,36" w={2.4} />
      <rect x={-14} y={-14} width={28} height={28} rx={4} fill="#4f7fc9" {...S} />
      <text x={0} y={8} textAnchor="middle" fontSize={20} fontWeight={800} fill={C.white} fontFamily="system-ui, sans-serif">
        P
      </text>
    </g>
  ),
  metro: () => (
    <g>
      <rect x={-34} y={-24} width={68} height={48} rx={3} fill={C.white} {...S} />
      <path d="M-28,-14 L0,0 L28,14" stroke="#7cc576" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M-28,12 L0,0 L28,-16" stroke="#4f7fc9" strokeWidth={4} fill="none" strokeLinecap="round" />
      <circle r={5} fill={C.white} {...S} />
    </g>
  ),
  ball: () => (
    <g>
      <circle r={11} fill={C.white} {...S} />
      <P d="M0,-4 L4,-1 L2.5,4 L-2.5,4 L-4,-1 Z" f={L} w={1} />
      <P d="M0,-4 L0,-11 M4,-1 L10,-3 M2.5,4 L6,9 M-2.5,4 L-6,9 M-4,-1 L-10,-3" w={1} />
    </g>
  ),
  window: () => (
    <g>
      <rect x={-32} y={-36} width={64} height={72} rx={3} fill={C.sky} {...S} />
      <P d="M0,-36 L0,36 M-32,0 L32,0" w={2.4} />
      <rect x={-36} y={34} width={72} height={6} rx={2} fill={C.wood} {...S} />
    </g>
  ),
  windownight: () => (
    <g>
      <rect x={-32} y={-36} width={64} height={72} rx={3} fill="#3d4a6b" {...S} />
      <P d="M10,-28 A9,9 0 1,0 20,-14 A7,7 0 1,1 10,-28 Z" f={C.yellow} w={1.1} />
      <P d="M0,-36 L0,36 M-32,0 L32,0" w={2.4} />
      <circle cx={-18} cy={-22} r={1.3} fill={C.white} />
      <circle cx={-10} cy={16} r={1.3} fill={C.white} />
    </g>
  ),
  /** A sunburned face: a red wash laid over the head. */
  redface: () => <ellipse rx={30} ry={28} fill="#f06a5a" opacity={0.3} />,
  tray: () => (
    <g>
      <ellipse cx={0} cy={4} rx={20} ry={5} fill={C.steel} {...S} />
      <P d="M-8,2 L8,2 L6,-8 L-6,-8 Z" f={C.white} w={1.2} />
      <P d="M8,-4 Q12,-4 11,0 Q10,2 7,1" w={1.2} />
    </g>
  ),
  /** A thought bubble; its trail points down-left (use a negative scale for down-right). */
  think: () => (
    <g>
      <circle cx={-26} cy={30} r={3} fill={C.white} {...T} />
      <circle cx={-18} cy={22} r={4.5} fill={C.white} {...T} />
      <P d="M-24,6 Q-34,6 -32,-4 Q-34,-16 -20,-16 Q-16,-28 -2,-26 Q8,-34 20,-24 Q34,-24 32,-10 Q38,2 26,8 Q20,18 4,14 Q-6,20 -14,12 Q-26,16 -24,6 Z" f={C.white} />
    </g>
  ),
  /** A speech bubble with its tail at the bottom left. */
  say: () => <P d="M-26,-16 Q-26,-22 -20,-22 L20,-22 Q26,-22 26,-16 L26,6 Q26,12 20,12 L-6,12 L-16,22 L-14,12 L-20,12 Q-26,12 -26,6 Z" f={C.white} />,
  counter: () => (
    <g>
      <rect x={-40} y={-20} width={80} height={40} rx={2} fill={C.wood} {...S} />
      <rect x={-44} y={-24} width={88} height={6} rx={2} fill={C.cream} {...S} />
    </g>
  ),
  booth: () => (
    <g>
      <rect x={-30} y={-6} width={60} height={46} rx={2} fill={C.steel} {...S} />
      <rect x={-34} y={-10} width={68} height={6} rx={2} fill={C.gray} {...S} />
      <rect x={-30} y={-52} width={60} height={42} fill="rgba(230,240,251,0.45)" {...T} />
    </g>
  ),
  books: () => (
    <g>
      <rect x={-16} y={4} width={32} height={8} rx={1} fill={C.red} {...S} />
      <rect x={-14} y={-4} width={28} height={8} rx={1} fill={C.blue} {...S} />
      <rect x={-12} y={-12} width={26} height={8} rx={1} fill={C.green} {...S} />
    </g>
  ),
  sunglasses: () => (
    <g>
      <rect x={-17} y={-5} width={14} height={10} rx={4} fill={L} />
      <rect x={3} y={-5} width={14} height={10} rx={4} fill={L} />
      <P d="M-3,-1 L3,-1" />
    </g>
  ),
  scarfon: () => (
    <g>
      <P d="M-20,-4 Q0,6 20,-4 L20,4 Q0,14 -20,4 Z" f="#e05a5a" />
      <P d="M8,6 L12,22 L4,22 L2,8 Z" f="#e05a5a" />
    </g>
  ),
  cart: () => (
    <g>
      <rect x={-14} y={-20} width={28} height={36} rx={3} fill={C.gray} {...S} />
      <P d="M-14,-6 L14,-6 M-14,6 L14,6" w={1.2} />
      <circle cx={-8} cy={19} r={3} fill={L} />
      <circle cx={8} cy={19} r={3} fill={L} />
    </g>
  ),
  popcorn: () => (
    <g>
      <g fill={C.yellow} stroke={L} strokeWidth={1}>
        <circle cx={-6} cy={-12} r={5} />
        <circle cx={4} cy={-14} r={5} />
        <circle cx={0} cy={-8} r={5} />
      </g>
      <P d="M-11,-8 L11,-8 L8,14 L-8,14 Z" f={C.white} />
      <path d="M-4,-8 L-3,14 M4,-8 L3,14" stroke="#e05a5a" strokeWidth={2.4} />
    </g>
  ),
  /** A yawning mouth, laid over the face's own mouth. */
  omouth: () => <ellipse rx={4.5} ry={5.5} fill="#7a3b33" {...T} />,
  /** Flushed cheeks, placed at the head's centre. */
  cheeks: () => (
    <g fill="#f06a5a" opacity={0.45}>
      <ellipse cx={-20} cy={12} rx={6} ry={3.5} />
      <ellipse cx={20} cy={12} rx={6} ry={3.5} />
    </g>
  ),
  phoneoff: () => (
    <g>
      <rect x={-8} y={-14} width={16} height={28} rx={3} fill={C.dark} {...S} />
      <rect x={-6} y={-11} width={12} height={20} rx={1} fill="#23262e" {...T} />
    </g>
  ),
  stream: () => <path d="M0,0 Q3,10 2,22" stroke="#6f9fd6" strokeWidth={3} fill="none" strokeLinecap="round" />,
  /** An open umbrella on a long shaft: the handle is 96 below the canopy. */
  umbrellatall: () => (
    <g>
      <P d="M0,0 L0,92 Q0,98 -6,96" w={2} />
      <P d="M-30,0 Q-28,-28 0,-30 Q28,-28 30,0 Q23,-5 15,0 Q7,-5 0,0 Q-7,-5 -15,0 Q-23,-5 -30,0 Z" f={C.red} />
    </g>
  ),
  partyhat: () => (
    <g>
      <P d="M-10,10 L0,-16 L10,10 Z" f={C.pink} />
      <circle cx={0} cy={-17} r={3} fill={C.gold} {...T} />
      <P d="M-6,0 L6,0" w={1.2} />
    </g>
  ),
  toothbrush: () => (
    <g transform="rotate(-30)">
      <rect x={-3} y={-4} width={6} height={26} rx={3} fill={C.blue} {...S} />
      <rect x={-4} y={-16} width={8} height={10} rx={2} fill={C.white} {...S} />
      <P d="M-2,-14 L-2,-8 M0,-14 L0,-8 M2,-14 L2,-8" w={1} />
    </g>
  ),
  sandwich: () => (
    <g>
      <P d="M-16,8 L16,8 L0,-14 Z" f={C.cream} />
      <P d="M-14,4 Q0,1 14,4" w={3} />
      <P d="M-14,4 Q0,1 14,4" f="none" />
      <path d="M-12,2 Q0,-2 12,2" stroke={C.leaf} strokeWidth={3} fill="none" />
    </g>
  ),
  shirt: () => (
    <P d="M-8,-16 L-20,-10 L-15,0 L-11,-3 L-11,16 L11,16 L11,-3 L15,0 L20,-10 L8,-16 Q0,-10 -8,-16 Z" f={C.white} />
  ),
  iron: () => (
    <g>
      <P d="M-18,8 Q-16,-6 4,-8 L18,-8 L18,8 Z" f={C.blue} />
      <P d="M-4,-8 Q-2,-18 8,-18 L14,-18 L14,-8" f="none" />
      <P d="M-18,8 L18,8" w={2.4} />
      <path d="M-10,-14 q-2,-4 0,-8 M-4,-16 q-2,-4 0,-8" stroke={C.steel} strokeWidth={1.4} fill="none" strokeLinecap="round" />
    </g>
  ),
  bento: () => (
    <g>
      <rect x={-20} y={-12} width={40} height={24} rx={5} fill={C.red} {...S} />
      <rect x={-16} y={-8} width={32} height={16} rx={3} fill={C.white} {...T} />
      <P d="M0,-8 L0,8" w={1.2} />
      <circle cx={-8} cy={0} r={3} fill={C.pink} {...T} />
      <path d="M4,-3 h8 M4,1 h6 M4,5 h8" stroke={C.leaf} strokeWidth={2.4} strokeLinecap="round" />
    </g>
  ),
  shower: () => (
    <g>
      <P d="M-20,-22 L-4,-22 Q2,-22 2,-16 L2,-12" w={2} />
      <P d="M-8,-12 L12,-12 L8,-6 L-4,-6 Z" f={C.steel} />
      <g stroke="#7f9fc9" strokeWidth={1.6} strokeLinecap="round">
        {[-4, 0, 4, 8].map((x) => (
          <path key={x} d={`M${x},-2 L${x - 2},6 M${x - 3},10 L${x - 4},16`} />
        ))}
      </g>
    </g>
  ),
  key: () => (
    <g transform="rotate(-20)">
      <circle cx={-10} cy={0} r={7} fill={C.gold} {...S} />
      <circle cx={-10} cy={0} r={2.5} fill={C.white} {...T} />
      <P d="M-3,0 L16,0 L16,5 M11,0 L11,4" f="none" w={2.4} />
    </g>
  ),
  door: () => (
    <g>
      <rect x={-16} y={-30} width={32} height={60} rx={2} fill={C.wood} {...S} />
      <rect x={-11} y={-24} width={22} height={18} rx={2} fill="none" {...T} />
      <rect x={-11} y={2} width={22} height={20} rx={2} fill="none" {...T} />
      <circle cx={10} cy={-2} r={2.4} fill={C.gold} {...T} />
    </g>
  ),
  plant: () => (
    <g>
      <P d="M-6,4 C-18,-4 -16,-18 -4,-16 C-2,-10 -2,-4 -6,4 Z" f={C.leaf} />
      <P d="M6,4 C18,-6 16,-20 4,-18 C2,-10 2,-4 6,4 Z" f={C.leaf} />
      <P d="M0,4 C-4,-10 0,-22 2,-24 C6,-16 4,-6 0,4 Z" f={C.green} />
      <P d="M-12,4 L12,4 L9,20 L-9,20 Z" f={C.orange} />
    </g>
  ),
  wateringcan: () => (
    <g>
      <P d="M-12,-8 L10,-8 L12,14 L-14,14 Z" f={C.green} />
      <P d="M10,-2 L24,-14 L26,-10 L12,6" f={C.green} />
      <P d="M-12,-4 Q-24,0 -14,10" />
      <g stroke="#7f9fc9" strokeWidth={1.4} strokeLinecap="round">
        <path d="M28,-6 L30,0 M31,-9 L35,-4 M26,-2 L27,4" />
      </g>
    </g>
  ),
  dishes: () => (
    <g>
      <ellipse cx={0} cy={10} rx={20} ry={5} fill={C.white} {...S} />
      <ellipse cx={0} cy={5} rx={20} ry={5} fill={C.white} {...S} />
      <ellipse cx={0} cy={0} rx={20} ry={5} fill={C.white} {...S} />
      <g fill={C.white} {...T}>
        <circle cx={-8} cy={-10} r={4} />
        <circle cx={2} cy={-14} r={5} />
        <circle cx={11} cy={-9} r={3} />
      </g>
    </g>
  ),
  trashbag: () => (
    <g>
      <P d="M-14,16 Q-20,0 -10,-8 L10,-8 Q20,0 14,16 Z" f={C.dark} />
      <P d="M-6,-8 L-8,-16 L0,-12 L8,-16 L6,-8" f={C.dark} />
      <path d="M-6,0 Q-8,8 -4,12" stroke="#7d8597" strokeWidth={1.4} fill="none" />
    </g>
  ),
  basket: () => (
    <g>
      <P d="M-8,-10 Q0,-22 10,-12 Q4,-6 -8,-10 Z" f={C.pink} />
      <P d="M-14,-8 Q-4,-16 2,-10 L-2,-4 Z" f={C.blue} />
      <P d="M-20,-6 L20,-6 L16,16 L-16,16 Z" f={C.wood} />
      <path d="M-17,2 L17,2 M-16,9 L16,9 M-8,-6 L-6,16 M0,-6 L0,16 M8,-6 L6,16" stroke={L} strokeWidth={1} />
    </g>
  ),
  broom: () => (
    <g transform="rotate(20)">
      <P d="M0,-30 L0,6" w={2.4} />
      <P d="M-8,6 L8,6 L12,24 L-12,24 Z" f={C.gold} />
      <path d="M-6,10 L-8,24 M0,10 L0,24 M6,10 L8,24" stroke={L} strokeWidth={1} />
    </g>
  ),
  sofa: () => (
    <g>
      <rect x={-34} y={-12} width={68} height={18} rx={6} fill={C.blue} {...S} />
      <rect x={-40} y={-4} width={12} height={22} rx={5} fill={C.blue} {...S} />
      <rect x={28} y={-4} width={12} height={22} rx={5} fill={C.blue} {...S} />
      <rect x={-28} y={4} width={56} height={14} rx={4} fill={C.sky} {...S} />
    </g>
  ),
  tv: () => (
    <g>
      <rect x={-22} y={-16} width={44} height={28} rx={3} fill={C.dark} {...S} />
      <rect x={-18} y={-12} width={36} height={20} rx={2} fill={C.sky} {...T} />
      <P d="M-6,12 L-10,18 M6,12 L10,18" />
    </g>
  ),
  pillow: () => <rect x={-16} y={-8} width={32} height={16} rx={7} fill={C.white} {...S} />,

  // ---------- little accidents ----------
  cup: () => (
    <g>
      <P d="M-10,-10 L10,-10 L8,12 Q0,15 -8,12 Z" f={C.white} />
      <P d="M10,-5 Q17,-5 16,2 Q15,7 9,6" />
      <ellipse cx={0} cy={-10} rx={10} ry={2.6} fill={C.coffee} {...T} />
    </g>
  ),
  laptop: () => (
    <g>
      <P d="M-18,-18 L18,-18 L18,6 L-18,6 Z" f={C.gray} />
      <rect x={-15} y={-15} width={30} height={18} fill={C.sky} {...T} />
      <P d="M-24,6 L24,6 L20,12 L-20,12 Z" f={C.steel} />
    </g>
  ),
  phone: () => (
    <g>
      <rect x={-8} y={-14} width={16} height={28} rx={3} fill={C.dark} {...S} />
      <rect x={-6} y={-11} width={12} height={20} rx={1} fill={C.sky} {...T} />
    </g>
  ),
  phonecrack: () => (
    <g>
      <rect x={-8} y={-14} width={16} height={28} rx={3} fill={C.dark} {...S} />
      <rect x={-6} y={-11} width={12} height={20} rx={1} fill={C.sky} {...T} />
      <path d="M-2,-11 L1,-4 L-3,0 L2,5 L0,9 M1,-4 L5,-6" stroke={L} strokeWidth={1.1} fill="none" />
    </g>
  ),
  cable: () => <path d="M-36,4 C-20,-6 -10,10 4,2 S24,-4 36,4" stroke={L} strokeWidth={3} fill="none" strokeLinecap="round" />,
  wetsign: () => (
    <g>
      <P d="M-10,16 L0,-18 L10,16" f={C.gold} />
      <P d="M-3,-4 L0,-10 L3,-4 Q4,1 0,2 Q-4,1 -3,-4 Z" f={C.water} w={1.2} />
      <P d="M-6,6 L6,6" w={1.2} />
    </g>
  ),
  glassesbroken: () => (
    <g>
      <rect x={-18} y={-6} width={14} height={11} rx={4} fill="rgba(188,217,242,0.5)" {...S} />
      <rect x={4} y={-6} width={14} height={11} rx={4} fill="rgba(188,217,242,0.5)" {...S} />
      <P d="M-4,-1 L4,-1" />
      <path d="M8,-6 L10,-1 L7,2 L11,5" stroke={L} strokeWidth={1.1} fill="none" />
    </g>
  ),
  wallet: () => (
    <g>
      <rect x={-16} y={-10} width={32} height={22} rx={3} fill={C.brown} {...S} />
      <P d="M4,-2 L16,-2 L16,8 L4,8 Q0,3 4,-2 Z" f={C.wood} w={1.3} />
      <circle cx={8} cy={3} r={1.6} fill={L} />
    </g>
  ),
  umbrella: () => (
    <g>
      <P d="M-26,0 Q-24,-24 0,-26 Q24,-24 26,0 Q20,-4 13,0 Q6,-4 0,0 Q-6,-4 -13,0 Q-20,-4 -26,0 Z" f={C.red} />
      <P d="M0,-26 L0,22 Q0,28 -6,26" w={2} />
    </g>
  ),
  umbrellaclosed: () => (
    <g transform="rotate(25)">
      <P d="M0,-22 L-5,8 L5,8 Z" f={C.red} />
      <P d="M0,8 L0,20 Q0,25 -5,23" w={2} />
    </g>
  ),
  toast: () => (
    <g>
      <P d="M-14,14 L-14,-4 Q-18,-16 -6,-16 L6,-16 Q18,-16 14,-4 L14,14 Z" f="#5e4636" />
      <P d="M-10,10 L-10,-3 Q-12,-11 -4,-11 L4,-11 Q12,-11 10,-3 L10,10 Z" f="#3d2c22" w={1} />
      <path d="M-4,-20 q-3,-4 0,-8 M4,-22 q-3,-4 0,-8" stroke="#8a8f99" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </g>
  ),
  knife: () => (
    <g transform="rotate(-35)">
      <P d="M-3,-22 Q5,-18 3,4 L-3,4 Z" f={C.white} />
      <rect x={-4} y={4} width={8} height={16} rx={2} fill={C.dark} {...S} />
    </g>
  ),
  stain: () => <P d="M-8,-6 Q-2,-12 4,-8 Q12,-10 10,-2 Q14,4 6,6 Q2,12 -4,7 Q-12,8 -10,0 Q-14,-4 -8,-6 Z" f={C.coffee} w={1} />,
  jeans: () => (
    <g>
      <P d="M-14,-18 L14,-18 L16,20 L4,20 L0,-2 L-4,20 L-16,20 Z" f="#7d9fc7" />
      <P d="M-14,-12 L14,-12" w={1.2} />
      <path d="M8,6 L10,9 L7,10 L10,13" stroke={L} strokeWidth={1.3} fill="none" />
      <P d="M6,7 Q10,5 12,9 Q12,13 8,13" f={C.skin} w={1.1} />
    </g>
  ),
  elevator: () => (
    <g>
      <rect x={-30} y={-40} width={60} height={80} rx={2} fill={C.gray} {...S} />
      <rect x={-24} y={-32} width={23} height={72} fill={C.steel} {...T} />
      <rect x={1} y={-32} width={23} height={72} fill={C.steel} {...T} />
      <P d="M-6,-38 L0,-35 L6,-38" w={1.2} />
    </g>
  ),
  board: () => (
    <g>
      <P d="M-22,24 L-14,-20 M22,24 L14,-20" />
      <rect x={-26} y={-28} width={52} height={36} rx={2} fill={C.white} {...S} />
      <path d="M-18,-2 L-8,-10 L2,-4 L16,-20" stroke="#d9534f" strokeWidth={2} fill="none" strokeLinecap="round" />
      <P d="M12,-20 L16,-20 L16,-16" w={1.6} />
    </g>
  ),
  table: () => (
    <g>
      <rect x={-40} y={-4} width={80} height={8} rx={2} fill={C.wood} {...S} />
      <P d="M-34,4 L-34,26 M34,4 L34,26" w={2.4} />
    </g>
  ),
  seat: () => (
    <g>
      <rect x={-30} y={-26} width={60} height={30} rx={8} fill={C.navy} {...S} />
      <rect x={-34} y={2} width={68} height={12} rx={5} fill={C.navy} {...S} />
    </g>
  ),
  puddle: () => <ellipse rx={30} ry={6} fill={C.water} stroke="#7f9fc9" strokeWidth={1.4} />,
  car: () => (
    <g>
      <P d="M-34,6 L-30,-6 L-18,-8 L-10,-20 L14,-20 L24,-8 L34,-4 L34,8 L-34,8 Z" f={C.red} />
      <P d="M-8,-17 L-2,-17 L-2,-8 L-15,-8 Z M2,-17 L12,-17 L19,-8 L2,-8 Z" f={C.sky} w={1.2} />
      <circle cx={-20} cy={9} r={7} fill={C.dark} {...S} />
      <circle cx={20} cy={9} r={7} fill={C.dark} {...S} />
      <circle cx={-20} cy={9} r={2.5} fill={C.gray} />
      <circle cx={20} cy={9} r={2.5} fill={C.gray} />
    </g>
  ),
  ladder: () => (
    <g>
      <P d="M-10,-24 L-14,24 M10,-24 L14,24 M-11,-12 L11,-12 M-12,0 L12,0 M-13,12 L13,12" w={2} />
    </g>
  ),

  // ---------- food ----------
  teacup: () => (
    <g>
      <ellipse cx={0} cy={10} rx={16} ry={3.5} fill={C.white} {...S} />
      <P d="M-11,-6 L11,-6 Q11,8 0,8 Q-11,8 -11,-6 Z" f={C.white} />
      <P d="M11,-3 Q17,-2 15,3 Q13,6 9,4" />
      <ellipse cx={0} cy={-6} rx={11} ry={2.4} fill={C.green} {...T} />
    </g>
  ),
  bottle: () => (
    <g>
      <rect x={-5} y={-22} width={10} height={5} rx={1} fill={C.navy} {...S} />
      <P d="M-5,-17 L5,-17 L9,-10 L9,20 L-9,20 L-9,-10 Z" f={C.water} />
      <P d="M-9,-2 L9,-2" w={1} />
    </g>
  ),
  cake: () => (
    <g>
      <P d="M-16,12 L16,12 L16,-2 L-16,-2 Z" f={C.cream} />
      <P d="M-16,-2 L16,-2 L8,-12 L-8,-12 Z" f={C.pink} />
      <P d="M-16,5 L16,5" w={1.2} />
      <circle cx={0} cy={-15} r={3.5} fill="#e05a5a" {...T} />
    </g>
  ),
  bowl: () => (
    <g>
      <P d="M-18,-2 L18,-2 Q16,16 0,16 Q-16,16 -18,-2 Z" f={C.red} />
      <ellipse cx={0} cy={-2} rx={18} ry={4} fill={C.cream} {...S} />
      <P d="M4,-18 L-2,0 M10,-18 L4,0" w={1.6} />
    </g>
  ),
  plate: () => (
    <g>
      <ellipse rx={22} ry={7} fill={C.white} {...S} />
      <ellipse rx={14} ry={4} fill="none" {...T} />
    </g>
  ),
  plateempty: () => (
    <g>
      <ellipse rx={22} ry={7} fill={C.white} {...S} />
      <ellipse rx={14} ry={4} fill="none" {...T} />
      <circle cx={6} cy={-1} r={1.5} fill={C.brown} />
    </g>
  ),
  leftovers: () => (
    <g>
      <rect x={-18} y={-6} width={36} height={18} rx={4} fill="rgba(230,240,251,0.9)" {...S} />
      <rect x={-20} y={-12} width={40} height={7} rx={3} fill={C.blue} {...S} />
      <circle cx={-6} cy={4} r={4} fill={C.orange} {...T} />
      <path d="M2,2 h10 M2,7 h8" stroke={C.leaf} strokeWidth={2.4} strokeLinecap="round" />
    </g>
  ),
  takeout: () => (
    <g>
      <P d="M-14,-10 L14,-10 L10,16 L-10,16 Z" f={C.white} />
      <P d="M-14,-10 L-8,-18 L8,-18 L14,-10" f={C.white} />
      <P d="M-4,-24 Q0,-30 4,-24" w={1.4} />
      <circle cx={0} cy={3} r={5} fill={C.red} {...T} />
    </g>
  ),
  pizza: () => (
    <g>
      <P d="M-16,-12 Q0,-18 16,-12 L0,18 Z" f={C.gold} />
      <P d="M-16,-12 Q0,-18 16,-12 L14,-8 Q0,-13 -14,-8 Z" f={C.brown} w={1.2} />
      <circle cx={-3} cy={-3} r={2.6} fill="#d9534f" />
      <circle cx={4} cy={4} r={2.6} fill="#d9534f" />
    </g>
  ),
  chili: () => (
    <g transform="rotate(-20)">
      <P d="M-14,-2 Q0,-8 12,4 Q18,12 10,12 Q0,4 -14,4 Z" f="#e05a5a" />
      <P d="M-14,0 Q-18,-4 -16,-8" w={2} />
    </g>
  ),
  microwave: () => (
    <g>
      <rect x={-26} y={-16} width={52} height={32} rx={3} fill={C.gray} {...S} />
      <rect x={-21} y={-11} width={30} height={22} rx={2} fill={C.gold} {...T} />
      <circle cx={17} cy={-6} r={2.5} fill={C.dark} />
      <rect x={13} y={2} width={8} height={4} rx={1} fill={C.sky} {...T} />
    </g>
  ),
  cookie: () => (
    <g>
      <circle r={13} fill={C.brown} {...S} />
      <g fill={C.coffee}>
        <circle cx={-5} cy={-4} r={2} />
        <circle cx={4} cy={-6} r={1.6} />
        <circle cx={3} cy={4} r={2} />
        <circle cx={-6} cy={5} r={1.5} />
      </g>
    </g>
  ),
  pot: () => (
    <g>
      <P d="M-18,-6 L18,-6 L16,16 L-16,16 Z" f={C.steel} />
      <P d="M-24,-4 L-18,-4 M18,-4 L24,-4" w={2.4} />
      <ellipse cx={0} cy={-6} rx={18} ry={3.5} fill={C.orange} {...T} />
      <P d="M6,-26 L-2,-4" w={2.4} />
    </g>
  ),
  spoon: () => (
    <g transform="rotate(30)">
      <ellipse cx={0} cy={-14} rx={5} ry={7} fill={C.steel} {...S} />
      <P d="M0,-7 L0,18" w={2.6} />
    </g>
  ),
  potato: () => (
    <g>
      <P d="M-14,-2 Q-14,-12 -2,-12 Q14,-14 14,0 Q14,12 0,10 Q-14,10 -14,-2 Z" f={C.wood} />
      <g fill={C.brown}>
        <circle cx={-6} cy={-4} r={1.2} />
        <circle cx={5} cy={-6} r={1.2} />
        <circle cx={4} cy={4} r={1.2} />
      </g>
      <P d="M14,-4 Q24,-12 22,-22" f="none" w={1.4} />
    </g>
  ),
  pitcher: () => (
    <g transform="rotate(-35)">
      <P d="M-10,-14 L8,-14 L12,-20 L10,16 L-10,16 Z" f="rgba(188,217,242,0.8)" />
      <P d="M-10,-8 Q-20,-6 -18,4 Q-16,8 -10,8" />
    </g>
  ),
  glassempty: () => <P d="M-8,-14 L8,-14 L6,14 L-6,14 Z" f="rgba(230,240,251,0.8)" />,
  glasswater: () => (
    <g>
      <P d="M-8,-14 L8,-14 L6,14 L-6,14 Z" f="rgba(230,240,251,0.8)" />
      <P d="M-7.3,-4 L7.3,-4 L6,14 L-6,14 Z" f={C.water} w={1.1} />
    </g>
  ),
  coffeebig: () => (
    <g>
      <P d="M-12,-12 L12,-12 L9,14 L-9,14 Z" f={C.white} />
      <ellipse cx={0} cy={-12} rx={12} ry={3} fill="#3d2c22" {...T} />
      <P d="M12,-6 Q20,-6 18,2 Q16,7 10,6" />
    </g>
  ),

  // ---------- airport / travel ----------
  plane: () => (
    <g>
      <P d="M-30,2 Q-30,-4 -22,-4 L22,-4 Q32,-4 32,0 Q32,4 22,4 L-22,4 Q-30,4 -30,2 Z" f={C.white} />
      <P d="M-4,-4 L-14,-20 L-8,-20 L8,-4 Z M-4,4 L-14,18 L-8,18 L8,4 Z" f={C.blue} />
      <P d="M-26,-4 L-30,-14 L-24,-14 L-18,-4" f={C.blue} />
      <circle cx={24} cy={-1} r={1.6} fill={C.sky} {...T} />
    </g>
  ),
  suitcase: () => (
    <g>
      <P d="M-6,-20 L-6,-26 L6,-26 L6,-20" w={2} />
      <rect x={-14} y={-20} width={28} height={36} rx={4} fill={C.blue} {...S} />
      <P d="M-6,-20 L-6,16 M6,-20 L6,16" w={1.2} />
      <circle cx={-9} cy={19} r={2.5} fill={L} />
      <circle cx={9} cy={19} r={2.5} fill={L} />
    </g>
  ),
  backpack: () => (
    <g>
      <rect x={-13} y={-16} width={26} height={32} rx={8} fill={C.orange} {...S} />
      <rect x={-8} y={2} width={16} height={10} rx={3} fill={C.gold} {...T} />
      <P d="M-6,-16 Q0,-24 6,-16" />
    </g>
  ),
  passport: () => (
    <g>
      <rect x={-11} y={-15} width={22} height={30} rx={2} fill={C.navy} {...S} />
      <circle cx={0} cy={-3} r={5} fill="none" stroke={C.gold} strokeWidth={1.4} />
      <path d="M-5,8 h10" stroke={C.gold} strokeWidth={1.4} />
    </g>
  ),
  ticket: () => (
    <g transform="rotate(-8)">
      <rect x={-20} y={-10} width={40} height={20} rx={3} fill={C.white} {...S} />
      <P d="M8,-10 L8,10" w={1} />
      <path d="M-15,-4 h16 M-15,1 h12 M-15,6 h14" stroke={C.steel} strokeWidth={1.6} strokeLinecap="round" />
      <path d="M12,-5 L16,0 L12,5" stroke={L} strokeWidth={1.2} fill="none" />
    </g>
  ),
  gate: () => (
    <g>
      <P d="M0,14 L0,30" w={2} />
      <rect x={-22} y={-14} width={44} height={28} rx={3} fill={C.navy} {...S} />
      <text x={0} y={6} textAnchor="middle" fontSize={15} fontWeight={700} fill={C.gold} fontFamily="system-ui, sans-serif">
        12
      </text>
    </g>
  ),
  carousel: () => (
    <g>
      <rect x={-40} y={0} width={80} height={12} rx={6} fill={C.steel} {...S} />
      <rect x={-30} y={-14} width={18} height={14} rx={3} fill={C.red} {...S} />
      <rect x={-6} y={-18} width={20} height={18} rx={3} fill={C.blue} {...S} />
      <rect x={20} y={-12} width={16} height={12} rx={3} fill={C.green} {...S} />
    </g>
  ),
  planewindow: () => (
    <g>
      <rect x={-20} y={-28} width={40} height={56} rx={20} fill={C.gray} {...S} />
      <rect x={-13} y={-20} width={26} height={40} rx={13} fill={C.sky} {...T} />
      <P d="M-8,6 Q-2,0 6,4 Q10,0 12,6 Z" f={C.white} w={1} />
    </g>
  ),
  overhead: () => (
    <g>
      <rect x={-34} y={-12} width={68} height={22} rx={4} fill={C.gray} {...S} />
      <P d="M-34,-12 L-38,-24 L30,-24 L34,-12" f={C.white} />
      <rect x={-20} y={-6} width={22} height={14} rx={3} fill={C.blue} {...T} />
    </g>
  ),
  seatbelt: () => (
    <g>
      <rect x={-26} y={-5} width={22} height={10} fill={C.dark} {...S} />
      <rect x={4} y={-5} width={22} height={10} fill={C.dark} {...S} />
      <rect x={-6} y={-8} width={14} height={16} rx={2} fill={C.steel} {...S} />
    </g>
  ),
  shopbag: () => (
    <g>
      <P d="M-6,-12 Q-6,-20 0,-20 Q6,-20 6,-12" />
      <P d="M-14,-12 L14,-12 L16,16 L-16,16 Z" f={C.pink} />
      <path d="M-6,0 h12" stroke={C.white} strokeWidth={2} strokeLinecap="round" />
    </g>
  ),
  scanner: () => (
    <g>
      <P d="M-24,30 L-24,-30 L24,-30 L24,30" f="none" w={4} />
      <P d="M-24,30 L-24,-30 L24,-30 L24,30" f="none" w={1} />
      <circle cx={0} cy={-24} r={2} fill="#7cc576" />
    </g>
  ),
  duty: () => (
    <g>
      <rect x={-18} y={-12} width={36} height={24} rx={3} fill={C.gold} {...S} />
      <P d="M0,-12 L0,12 M-18,-2 L18,-2" w={1.2} />
      <P d="M0,-12 Q-10,-22 -6,-12 M0,-12 Q10,-22 6,-12" w={1.4} />
    </g>
  ),

  // ---------- getting around ----------
  bus: () => (
    <g>
      <rect x={-36} y={-20} width={72} height={34} rx={5} fill={C.gold} {...S} />
      <g fill={C.sky} {...T}>
        <rect x={-30} y={-15} width={14} height={12} rx={2} />
        <rect x={-12} y={-15} width={14} height={12} rx={2} />
        <rect x={6} y={-15} width={14} height={12} rx={2} />
        <rect x={24} y={-15} width={8} height={22} rx={2} />
      </g>
      <circle cx={-20} cy={15} r={6} fill={C.dark} {...S} />
      <circle cx={18} cy={15} r={6} fill={C.dark} {...S} />
    </g>
  ),
  train: () => (
    <g>
      <rect x={-34} y={-22} width={68} height={38} rx={8} fill={C.white} {...S} />
      <rect x={-34} y={4} width={68} height={5} fill={C.leaf} />
      <g fill={C.sky} {...T}>
        <rect x={-28} y={-16} width={16} height={14} rx={2} />
        <rect x={-8} y={-16} width={16} height={14} rx={2} />
        <rect x={12} y={-16} width={16} height={14} rx={2} />
      </g>
      <P d="M-24,16 L-28,22 M24,16 L28,22" />
    </g>
  ),
  traffic: () => (
    <g>
      <rect x={-8} y={-24} width={16} height={40} rx={4} fill={C.dark} {...S} />
      <circle cx={0} cy={-14} r={4.5} fill="#e05a5a" />
      <circle cx={0} cy={-2} r={4.5} fill="#6b6f78" />
      <circle cx={0} cy={10} r={4.5} fill="#6b6f78" />
      <P d="M0,16 L0,34" w={2.4} />
    </g>
  ),
  map: () => (
    <g>
      <P d="M-22,-14 L-8,-18 L8,-14 L22,-18 L22,14 L8,18 L-8,14 L-22,18 Z" f={C.paper} />
      <P d="M-8,-18 L-8,14 M8,-14 L8,18" w={1} />
      <path d="M-16,8 Q-6,-2 2,4 T16,-8" stroke="#d9534f" strokeWidth={1.6} fill="none" strokeDasharray="3 3" />
      <circle cx={16} cy={-8} r={2.6} fill="#d9534f" />
    </g>
  ),
  pump: () => (
    <g>
      <rect x={-12} y={-24} width={24} height={46} rx={3} fill={C.red} {...S} />
      <rect x={-8} y={-19} width={16} height={10} rx={1} fill={C.white} {...T} />
      <P d="M12,-6 Q22,-4 20,10 L20,18" w={2} />
      <rect x={16} y={16} width={8} height={6} rx={1} fill={C.dark} {...T} />
    </g>
  ),
  tireflat: () => (
    <g>
      <P d="M-16,8 Q-18,-14 0,-16 Q18,-14 16,8 Q12,12 0,12 Q-12,12 -16,8 Z" f={C.dark} />
      <ellipse cx={0} cy={-2} rx={7} ry={6} fill={C.gray} {...T} />
      <path d="M20,-10 q4,-2 6,0 M22,-4 q4,0 6,2" stroke={C.steel} strokeWidth={1.4} fill="none" strokeLinecap="round" />
    </g>
  ),
  cone: () => (
    <g>
      <P d="M-6,-18 L6,-18 L14,16 L-14,16 Z" f={C.orange} />
      <P d="M-9,-4 L9,-4 M-11,6 L11,6" w={3} />
      <rect x={-18} y={16} width={36} height={4} rx={1} fill={C.orange} {...S} />
    </g>
  ),
  roadsign: () => (
    <g>
      <P d="M0,10 L0,34" w={2.4} />
      <P d="M-14,10 L0,-16 L14,10 Z" f={C.gold} />
      <P d="M-4,4 L0,-6 L4,4" w={1.6} />
    </g>
  ),
  crosswalk: () => (
    <g>
      <rect x={-70} y={-10} width={140} height={20} fill="#9aa0ab" />
      {[-56, -40, -24, -8, 8, 24, 40, 56].map((x) => (
        <rect key={x} x={x - 4} y={-8} width={8} height={16} rx={1} fill={C.white} />
      ))}
    </g>
  ),
  horn: () => (
    <g>
      <P d="M-14,-4 L-4,-4 L10,-14 L10,14 L-4,4 L-14,4 Z" f={C.gold} />
    </g>
  ),
  card: () => (
    <g>
      <rect x={-16} y={-10} width={32} height={20} rx={3} fill={C.blue} {...S} />
      <rect x={-12} y={-6} width={8} height={6} rx={1} fill={C.gold} {...T} />
      <path d="M-12,5 h18" stroke={L} strokeWidth={1.2} strokeLinecap="round" />
    </g>
  ),
  coins: () => (
    <g>
      <ellipse cx={0} cy={8} rx={10} ry={4} fill={C.gold} {...S} />
      <ellipse cx={0} cy={3} rx={10} ry={4} fill={C.gold} {...S} />
      <ellipse cx={0} cy={-2} rx={10} ry={4} fill={C.gold} {...S} />
    </g>
  ),
  money: () => (
    <g>
      <rect x={-18} y={-9} width={36} height={18} rx={2} fill={C.green} {...S} />
      <circle r={5} fill="none" {...T} />
    </g>
  ),
  building: () => (
    <g>
      <rect x={-18} y={-40} width={36} height={80} fill={C.sky} {...S} />
      <g fill={C.white} {...T}>
        {[-30, -16, -2, 12].map((y) => (
          <g key={y}>
            <rect x={-12} y={y} width={9} height={8} />
            <rect x={3} y={y} width={9} height={8} />
          </g>
        ))}
      </g>
    </g>
  ),
  tree: () => (
    <g>
      <P d="M0,8 L0,30" w={3} />
      <circle cx={0} cy={-6} r={18} fill={C.green} {...S} />
    </g>
  ),

  // ---------- office ----------
  calendar: () => (
    <g>
      <rect x={-16} y={-14} width={32} height={30} rx={3} fill={C.white} {...S} />
      <rect x={-16} y={-14} width={32} height={9} rx={3} fill="#e05a5a" {...S} />
      <P d="M-8,-18 L-8,-10 M8,-18 L8,-10" w={2} />
      <g fill={C.steel}>
        {[-9, -1, 7].map((x) => [0, 7].map((y) => <rect key={`${x}${y}`} x={x} y={y} width={4} height={4} rx={1} />))}
      </g>
      <circle cx={9} cy={9} r={4.5} fill="none" stroke="#e05a5a" strokeWidth={1.6} />
    </g>
  ),
  mail: () => (
    <g>
      <rect x={-18} y={-12} width={36} height={24} rx={2} fill={C.white} {...S} />
      <P d="M-18,-12 L0,2 L18,-12" />
    </g>
  ),
  notepad: () => (
    <g>
      <rect x={-13} y={-16} width={26} height={32} rx={2} fill={C.yellow} {...S} />
      <path d="M-8,-8 h16 M-8,-2 h16 M-8,4 h12 M-8,10 h14" stroke={C.brown} strokeWidth={1.2} strokeLinecap="round" />
      <g transform="translate(14,4) rotate(30)">
        <rect x={-2} y={-14} width={4} height={22} fill={C.navy} {...T} />
      </g>
    </g>
  ),
  bulb: () => (
    <g>
      <P d="M0,-18 Q14,-18 14,-4 Q14,4 6,9 L6,14 L-6,14 L-6,9 Q-14,4 -14,-4 Q-14,-18 0,-18 Z" f={C.yellow} />
      <P d="M-6,14 L6,14 L5,19 L-5,19 Z" f={C.steel} w={1.2} />
      <g stroke={C.gold} strokeWidth={1.8} strokeLinecap="round">
        <path d="M0,-24 L0,-29 M17,-17 L21,-21 M-17,-17 L-21,-21 M20,-4 L25,-4 M-20,-4 L-25,-4" />
      </g>
    </g>
  ),
  printer: () => (
    <g>
      <rect x={-10} y={-22} width={20} height={14} fill={C.white} {...S} />
      <rect x={-22} y={-10} width={44} height={20} rx={4} fill={C.gray} {...S} />
      <rect x={-10} y={6} width={20} height={14} fill={C.white} {...S} />
      <path d="M-6,11 h12 M-6,15 h9" stroke={C.steel} strokeWidth={1.2} />
      <circle cx={15} cy={-3} r={2} fill="#7cc576" />
    </g>
  ),
  chart: () => (
    <g>
      <rect x={-18} y={-20} width={36} height={40} rx={2} fill={C.white} {...S} />
      <rect x={-12} y={2} width={6} height={12} fill={C.blue} {...T} />
      <rect x={-3} y={-6} width={6} height={20} fill={C.green} {...T} />
      <rect x={6} y={-12} width={6} height={26} fill={C.orange} {...T} />
    </g>
  ),
  papers: () => (
    <g>
      <rect x={-14} y={-20} width={28} height={36} fill={C.white} {...S} transform="rotate(-6)" />
      <rect x={-12} y={-18} width={28} height={36} fill={C.white} {...S} />
      <path d="M-7,-10 h18 M-7,-4 h18 M-7,2 h14 M-7,8 h16" stroke={C.steel} strokeWidth={1.4} strokeLinecap="round" />
    </g>
  ),
  stack: () => (
    <g>
      {[12, 4, -4, -12, -20].map((y, i) => (
        <rect key={y} x={-18 + (i % 2) * 2} y={y} width={36} height={8} fill={C.white} {...T} />
      ))}
    </g>
  ),
  trophy: () => (
    <g>
      <P d="M-10,-16 L10,-16 Q10,2 0,4 Q-10,2 -10,-16 Z" f={C.gold} />
      <P d="M-10,-12 Q-18,-12 -16,-4 Q-14,0 -8,-2 M10,-12 Q18,-12 16,-4 Q14,0 8,-2" />
      <P d="M0,4 L0,10 M-8,14 L8,14 L6,10 L-6,10 Z" f={C.gold} />
    </g>
  ),
  desk: () => (
    <g>
      <rect x={-40} y={-4} width={80} height={8} rx={2} fill={C.wood} {...S} />
      <P d="M-34,4 L-34,24 M34,4 L34,24" w={2.4} />
      <rect x={-26} y={-26} width={30} height={20} rx={2} fill={C.dark} {...S} />
      <rect x={-23} y={-23} width={24} height={14} fill={C.sky} {...T} />
    </g>
  ),
  monitor: () => (
    <g>
      <rect x={-24} y={-18} width={48} height={30} rx={3} fill={C.dark} {...S} />
      <rect x={-20} y={-14} width={40} height={22} fill={C.sky} {...T} />
      <P d="M0,12 L0,20 M-10,20 L10,20" w={2.2} />
    </g>
  ),
  keyboard: () => (
    <g>
      <rect x={-26} y={-8} width={52} height={16} rx={3} fill={C.gray} {...S} />
      <g fill={C.white} stroke={L} strokeWidth={0.8}>
        {[-21, -14, -7, 0, 7, 14].map((x) => (
          <rect key={x} x={x} y={-5} width={5} height={4} rx={1} />
        ))}
        <rect x={-14} y={1} width={26} height={4} rx={1} />
      </g>
    </g>
  ),

  // ---------- tech ----------
  battery: () => (
    <g>
      <rect x={-18} y={-9} width={34} height={18} rx={3} fill={C.white} {...S} />
      <rect x={16} y={-4} width={4} height={8} rx={1} fill={L} />
      <rect x={-15} y={-6} width={5} height={12} rx={1} fill="#e05a5a" />
    </g>
  ),
  lock: () => (
    <g>
      <P d="M-8,-4 L-8,-12 Q-8,-20 0,-20 Q8,-20 8,-12 L8,-4" w={2.4} />
      <rect x={-13} y={-4} width={26} height={22} rx={3} fill={C.gold} {...S} />
      <circle cx={0} cy={5} r={2.5} fill={L} />
      <P d="M0,5 L0,11" w={2} />
    </g>
  ),
  bubble: () => (
    <g>
      <P d="M-18,-12 Q-18,-18 -12,-18 L12,-18 Q18,-18 18,-12 L18,4 Q18,10 12,10 L-4,10 L-12,18 L-10,10 L-12,10 Q-18,10 -18,4 Z" f={C.white} />
      <g fill={L}>
        <circle cx={-7} cy={-4} r={1.8} />
        <circle cx={0} cy={-4} r={1.8} />
        <circle cx={7} cy={-4} r={1.8} />
      </g>
    </g>
  ),
  download: () => (
    <g>
      <P d="M-10,-6 Q-20,-6 -20,4 Q-20,12 -10,12 L10,12 Q20,12 20,2 Q20,-8 10,-8 Q8,-18 -2,-18 Q-10,-18 -10,-6 Z" f={C.sky} />
      <P d="M0,-8 L0,8 M-6,2 L0,8 L6,2" w={2.2} />
    </g>
  ),
  refresh: () => (
    <g>
      <P d="M14,-6 A15,15 0 1,0 14,8" w={3} />
      <P d="M14,-16 L14,-5 L4,-6" w={2.6} />
    </g>
  ),
  progress: () => (
    <g>
      <rect x={-22} y={-6} width={44} height={12} rx={6} fill={C.white} {...S} />
      <rect x={-20} y={-4} width={22} height={8} rx={4} fill={C.leaf} />
    </g>
  ),
  camera: () => (
    <g>
      <rect x={-18} y={-10} width={36} height={24} rx={4} fill={C.dark} {...S} />
      <P d="M-8,-10 L-5,-16 L5,-16 L8,-10" f={C.dark} />
      <circle cx={0} cy={2} r={8} fill={C.sky} {...S} />
      <circle cx={0} cy={2} r={3} fill={C.navy} />
    </g>
  ),
  plug: () => (
    <g>
      <P d="M-36,6 Q-20,6 -14,0" w={2.4} />
      <rect x={-14} y={-8} width={14} height={16} rx={3} fill={C.white} {...S} />
      <P d="M0,-4 L6,-4 M0,4 L6,4" w={2} />
      <rect x={10} y={-12} width={16} height={24} rx={3} fill={C.white} {...S} />
      <path d="M15,-4 v3 M21,-4 v3" stroke={L} strokeWidth={1.6} strokeLinecap="round" />
    </g>
  ),
  signal: () => (
    <g>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={-14 + i * 8} y={10 - i * 7} width={6} height={6 + i * 7} rx={1} fill={i < 1 ? C.navy : C.white} stroke={L} strokeWidth={1.2} />
      ))}
      <P d="M-16,-16 L16,14 M16,-16 L-16,14" w={2.2} />
    </g>
  ),
  screenshare: () => (
    <g>
      <rect x={-24} y={-18} width={48} height={30} rx={3} fill={C.dark} {...S} />
      <rect x={-20} y={-14} width={40} height={22} fill={C.sky} {...T} />
      <P d="M-6,2 L0,-8 L6,2 M0,-8 L0,6" w={2} />
      <P d="M0,12 L0,18 M-8,18 L8,18" w={2} />
    </g>
  ),
  selfiestick: () => (
    <g>
      <P d="M0,0 L22,-30" w={2.4} />
      <g transform="translate(26,-36) rotate(30)">
        <rect x={-7} y={-12} width={14} height={24} rx={3} fill={C.dark} {...S} />
      </g>
    </g>
  ),
  videocall: () => (
    <g>
      <rect x={-24} y={-18} width={48} height={34} rx={4} fill={C.dark} {...S} />
      <rect x={-20} y={-14} width={40} height={26} fill={C.sky} {...T} />
      <circle cx={0} cy={-2} r={6} fill={C.skin} {...T} />
      <P d="M-9,12 Q0,2 9,12" f={C.pink} w={1.2} />
    </g>
  ),
  trash: () => (
    <g>
      <P d="M-12,-10 L12,-10 L9,18 L-9,18 Z" f={C.gray} />
      <P d="M-16,-12 L16,-12 M-5,-12 L-5,-16 L5,-16 L5,-12" w={2} />
      <P d="M-4,-4 L-3,12 M4,-4 L3,12" w={1.2} />
    </g>
  ),
  file: () => (
    <g>
      <P d="M-10,-14 L4,-14 L12,-6 L12,14 L-10,14 Z" f={C.white} />
      <P d="M4,-14 L4,-6 L12,-6" w={1.2} />
      <path d="M-5,0 h11 M-5,5 h11" stroke={C.steel} strokeWidth={1.4} />
    </g>
  ),

  // ---------- feelings / social ----------
  heart: () => <P d="M0,12 C-20,0 -14,-16 0,-8 C14,-16 20,0 0,12 Z" f="#f08a8a" />,
  house: () => (
    <g>
      <P d="M-20,0 L0,-18 L20,0" f={C.red} />
      <rect x={-15} y={0} width={30} height={20} fill={C.cream} {...S} />
      <rect x={-4} y={8} width={8} height={12} fill={C.wood} {...T} />
    </g>
  ),
  medal: () => (
    <g>
      <P d="M-6,-20 L0,-6 L6,-20" f="#7d9fc7" />
      <circle cx={0} cy={4} r={10} fill={C.gold} {...S} />
      <P d="M0,-1 L1.5,3 L5,3 L2,5.5 L3,9 L0,7 L-3,9 L-2,5.5 L-5,3 L-1.5,3 Z" f={C.white} w={0.8} />
    </g>
  ),
  car2: () => (
    <g>
      <P d="M-34,6 L-30,-6 L-18,-8 L-10,-20 L14,-20 L24,-8 L34,-4 L34,8 L-34,8 Z" f={C.gold} />
      <P d="M-8,-17 L-2,-17 L-2,-8 L-15,-8 Z M2,-17 L12,-17 L19,-8 L2,-8 Z" f={C.sky} w={1.2} />
      <circle cx={-20} cy={9} r={7} fill={C.dark} {...S} />
      <circle cx={20} cy={9} r={7} fill={C.dark} {...S} />
    </g>
  ),
  height: () => (
    <g>
      <P d="M-30,40 L-10,-30 L10,-10 L30,-40" f="none" w={2} />
      <P d="M-36,40 L36,40" w={2} />
    </g>
  ),
  cliff: () => (
    <g>
      <P d="M-60,-10 L10,-10 L16,4 L10,18 L20,34 L14,52 L22,70 L-60,70 Z" f={C.brown} />
      <path d="M-50,10 L-38,16 M-20,30 L-6,26 M-44,48 L-30,52 M-8,56 L4,60" stroke={L} strokeWidth={1.2} strokeLinecap="round" />
      <P d="M-60,-10 L10,-10 L12,-4 L-60,-4 Z" f={C.leaf} w={1.2} />
    </g>
  ),
  glass: () => (
    <g>
      <P d="M-8,-16 L8,-16 Q8,0 0,2 Q-8,0 -8,-16 Z" f={C.gold} />
      <P d="M0,2 L0,14 M-6,14 L6,14" />
    </g>
  ),
  gift: () => (
    <g>
      <rect x={-14} y={-6} width={28} height={20} fill={C.pink} {...S} />
      <rect x={-16} y={-12} width={32} height={7} fill={C.pink} {...S} />
      <P d="M0,-12 L0,14" w={3} />
      <P d="M0,-12 Q-10,-22 -8,-12 M0,-12 Q10,-22 8,-12" />
    </g>
  ),
  envelope: () => (
    <g>
      <rect x={-18} y={-12} width={36} height={24} rx={2} fill={C.pink} {...S} />
      <P d="M-18,-12 L0,2 L18,-12" />
      <P d="M0,6 C-6,1 -4,-4 0,-1 C4,-4 6,1 0,6 Z" f="#e05a5a" w={1} />
    </g>
  ),
  balloons: () => (
    <g>
      <P d="M-8,-2 Q-6,14 -2,30 M6,0 Q4,14 0,30" w={1.2} />
      <ellipse cx={-8} cy={-14} rx={8} ry={10} fill={C.red} {...S} />
      <ellipse cx={7} cy={-12} rx={8} ry={10} fill={C.blue} {...S} />
    </g>
  ),
  candle: () => (
    <g>
      <P d="M-18,12 L18,12 L18,-4 L-18,-4 Z" f={C.pink} />
      <P d="M-18,4 Q-12,8 -6,4 Q0,8 6,4 Q12,8 18,4" f="none" w={1.2} />
      <rect x={-2} y={-16} width={4} height={12} fill={C.blue} {...T} />
      <P d="M0,-24 Q4,-19 0,-16 Q-4,-19 0,-24 Z" f={C.gold} w={1} />
    </g>
  ),
  mic: () => (
    <g>
      <rect x={-6} y={-18} width={12} height={20} rx={6} fill={C.dark} {...S} />
      <P d="M-10,-4 Q-10,8 0,8 Q10,8 10,-4 M0,8 L0,16 M-6,16 L6,16" />
    </g>
  ),
  dress: () => (
    <g>
      <P d="M-6,-20 L6,-20 L8,-8 L18,20 L-18,20 L-8,-8 Z" f={C.purple} />
      <P d="M-8,-8 L8,-8" w={1.2} />
    </g>
  ),
  tie: () => <P d="M-3,-14 L3,-14 L5,-8 L3,12 L0,16 L-3,12 L-5,-8 Z" f={C.navy} />,

  // ---------- health ----------
  pills: () => (
    <g>
      <g transform="rotate(-30)">
        <rect x={-12} y={-5} width={24} height={10} rx={5} fill={C.white} {...S} />
        <path d="M0,-5 L0,5" stroke={L} strokeWidth={1.2} />
        <path d="M-12,0 a5,5 0 0,1 5,-5 L0,-5 L0,5 L-7,5 a5,5 0 0,1 -5,-5 Z" fill="#e05a5a" />
        <rect x={-12} y={-5} width={24} height={10} rx={5} fill="none" {...S} />
      </g>
      <circle cx={12} cy={10} r={5} fill={C.white} {...S} />
    </g>
  ),
  thermo: () => (
    <g transform="rotate(30)">
      <rect x={-3.5} y={-20} width={7} height={30} rx={3.5} fill={C.white} {...S} />
      <circle cx={0} cy={13} r={6} fill="#e05a5a" {...S} />
      <rect x={-1.2} y={-8} width={2.4} height={18} fill="#e05a5a" />
    </g>
  ),
  bandage: () => (
    <g transform="rotate(-30)">
      <rect x={-18} y={-6} width={36} height={12} rx={6} fill={C.orange} {...S} />
      <rect x={-6} y={-6} width={12} height={12} fill={C.cream} {...T} />
    </g>
  ),
  mosquito: () => (
    <g>
      <ellipse cx={0} cy={0} rx={7} ry={3.5} fill={C.dark} {...T} />
      <ellipse cx={-2} cy={-6} rx={5} ry={3} fill="rgba(230,240,251,0.8)" {...T} />
      <ellipse cx={4} cy={-6} rx={5} ry={3} fill="rgba(230,240,251,0.8)" {...T} />
      <P d="M7,0 L14,2 M-4,3 L-8,9 M0,3 L-2,9 M3,3 L4,9" w={1} />
    </g>
  ),
  dumbbell: () => (
    <g>
      <P d="M-12,0 L12,0" w={3.4} />
      <rect x={-20} y={-10} width={8} height={20} rx={2} fill={C.dark} {...S} />
      <rect x={12} y={-10} width={8} height={20} rx={2} fill={C.dark} {...S} />
    </g>
  ),
  stethoscope: () => (
    <g>
      <P d="M-12,-18 Q-14,4 0,6 Q14,4 12,-18" w={2.2} />
      <P d="M0,6 Q0,18 12,18" w={2.2} />
      <circle cx={14} cy={18} r={5} fill={C.steel} {...S} />
    </g>
  ),
  tissue: () => (
    <g>
      <rect x={-16} y={-4} width={32} height={18} rx={2} fill={C.blue} {...S} />
      <P d="M-6,-4 Q-8,-16 0,-18 Q8,-16 6,-4" f={C.white} />
    </g>
  ),
  sunscreen: () => (
    <g>
      <rect x={-8} y={-14} width={16} height={28} rx={4} fill={C.gold} {...S} />
      <rect x={-5} y={-20} width={10} height={6} rx={1} fill={C.orange} {...S} />
      <circle cx={0} cy={0} r={4} fill={C.white} {...T} />
    </g>
  ),
  clipboard: () => (
    <g>
      <rect x={-14} y={-18} width={28} height={36} rx={3} fill={C.wood} {...S} />
      <rect x={-10} y={-12} width={20} height={26} fill={C.white} {...T} />
      <rect x={-6} y={-21} width={12} height={6} rx={2} fill={C.steel} {...T} />
      <g stroke="#3c9a5f" strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-7,-6 L-5,-4 L-2,-8 M-7,2 L-5,4 L-2,0 M-7,10 L-5,12 L-2,8" />
      </g>
      <path d="M1,-6 h6 M1,2 h6 M1,10 h6" stroke={C.steel} strokeWidth={1.4} />
    </g>
  ),
  dark: () => <rect x={-100} y={-100} width={200} height={200} fill="rgba(40,48,72,0.32)" />,

  // ---------- weather ----------
  sun: () => (
    <g>
      <g stroke={C.gold} strokeWidth={2.4} strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return <path key={i} d={`M${Math.cos(a) * 16},${Math.sin(a) * 16} L${Math.cos(a) * 22},${Math.sin(a) * 22}`} />;
        })}
      </g>
      <circle r={11} fill={C.gold} {...S} />
    </g>
  ),
  moon: () => <P d="M4,-16 A16,16 0 1,0 14,10 A12,12 0 1,1 4,-16 Z" f={C.yellow} />,
  cloud: () => <P d="M-20,8 Q-28,8 -26,0 Q-26,-8 -16,-8 Q-14,-18 -2,-18 Q10,-18 12,-8 Q24,-10 24,0 Q24,8 16,8 Z" f={C.white} />,
  cloudgray: () => <P d="M-20,8 Q-28,8 -26,0 Q-26,-8 -16,-8 Q-14,-18 -2,-18 Q10,-18 12,-8 Q24,-10 24,0 Q24,8 16,8 Z" f={C.steel} />,
  rain: () => (
    <g stroke="#6f9fd6" strokeWidth={2} strokeLinecap="round">
      {[-16, -6, 4, 14, -11, -1, 9, 19].map((x, i) => (
        <path key={i} d={`M${x},${i < 4 ? 0 : 14} L${x - 3},${i < 4 ? 8 : 22}`} />
      ))}
    </g>
  ),
  drizzle: () => (
    <g fill="#6f9fd6">
      {[-14, -2, 10, -8, 4].map((x, i) => (
        <circle key={i} cx={x} cy={i < 3 ? 2 : 12} r={1.4} />
      ))}
    </g>
  ),
  bolt: () => <P d="M2,-18 L-8,2 L0,2 L-4,18 L10,-4 L2,-4 L6,-18 Z" f={C.gold} />,
  snow: () => (
    <g stroke="#7f9fc9" strokeWidth={2} strokeLinecap="round">
      <path d="M0,-12 L0,12 M-10,-6 L10,6 M-10,6 L10,-6" />
    </g>
  ),
  fog: () => (
    <g stroke="#b8c2d2" strokeWidth={5} strokeLinecap="round" opacity={0.9}>
      <path d="M-40,-14 L20,-14 M-20,-2 L40,-2 M-36,10 L28,10" />
    </g>
  ),
  rainbow: () => (
    <g fill="none" strokeWidth={4}>
      {['#f08a8a', '#f6c79a', '#f8e3a3', '#a9d39e', '#9ec3ea', '#c3b1e1'].map((c, i) => (
        <path key={c} d={`M${-34 + i * 4},10 A${34 - i * 4},${30 - i * 4} 0 0,1 ${34 - i * 4},10`} stroke={c} />
      ))}
    </g>
  ),
  wind: () => (
    <g stroke="#8fa7c4" strokeWidth={2.2} fill="none" strokeLinecap="round">
      <path d="M-30,-10 L10,-10 Q18,-10 18,-16 Q18,-22 12,-22" />
      <path d="M-34,0 L24,0 Q32,0 32,6 Q32,12 26,12" />
      <path d="M-26,10 L0,10" />
    </g>
  ),
  waves: () => (
    <g>
      <path d="M-50,0 Q-40,-6 -30,0 T-10,0 T10,0 T30,0 T50,0 L50,30 L-50,30 Z" fill={C.water} stroke="#7f9fc9" strokeWidth={1.4} />
    </g>
  ),
  leaves: () => (
    <g fill={C.leaf} stroke={L} strokeWidth={1}>
      <ellipse cx={-10} cy={-6} rx={5} ry={2.5} transform="rotate(-30 -10 -6)" />
      <ellipse cx={8} cy={4} rx={5} ry={2.5} transform="rotate(20 8 4)" />
    </g>
  ),
  thermohot: () => (
    <g>
      <rect x={-3.5} y={-20} width={7} height={30} rx={3.5} fill={C.white} {...S} />
      <circle cx={0} cy={13} r={6} fill="#e05a5a" {...S} />
      <rect x={-1.2} y={-17} width={2.4} height={28} fill="#e05a5a" />
    </g>
  ),
  scarf: () => <P d="M-14,-4 Q0,4 14,-4 L14,4 Q0,12 -14,4 Z M6,4 L10,20 L4,20 L2,6" f="#e05a5a" />,
  fan: () => (
    <g>
      <P d="M0,0 L-14,-18 Q0,-26 14,-18 Z" f={C.pink} />
      <P d="M0,0 L0,14" w={2} />
    </g>
  ),
  tv_weather: () => (
    <g>
      <rect x={-24} y={-18} width={48} height={32} rx={3} fill={C.dark} {...S} />
      <rect x={-20} y={-14} width={40} height={24} fill={C.sky} {...T} />
      <P d="M-10,2 Q-14,2 -13,-2 Q-13,-6 -8,-6 Q-6,-10 -1,-10 Q4,-10 5,-5 Q10,-6 10,-1 Q10,2 6,2 Z" f={C.white} w={1} />
      <g stroke="#6f9fd6" strokeWidth={1.4} strokeLinecap="round">
        <path d="M-6,5 l-1,3 M0,5 l-1,3 M6,5 l-1,3" />
      </g>
    </g>
  ),

  // ---------- aviation ----------
  runway: () => (
    <g>
      <P d="M-60,20 L-20,-20 L20,-20 L60,20 Z" f={C.dark} />
      <path d="M0,-16 L0,-10 M0,-4 L0,4 M0,10 L0,18" stroke={C.white} strokeWidth={2.4} strokeLinecap="round" />
    </g>
  ),
  tower: () => (
    <g>
      <P d="M-6,40 L-4,-6 L4,-6 L6,40 Z" f={C.white} />
      <P d="M-14,-6 L14,-6 L10,-20 L-10,-20 Z" f={C.sky} />
      <P d="M-12,-20 L12,-20 L8,-26 L-8,-26 Z" f={C.gray} />
      <P d="M0,-26 L0,-34" w={1.6} />
    </g>
  ),
  headset: () => (
    <g>
      <P d="M-16,4 Q-18,-20 0,-20 Q18,-20 16,4" w={3} />
      <rect x={-22} y={-2} width={10} height={14} rx={4} fill={C.dark} {...S} />
      <rect x={12} y={-2} width={10} height={14} rx={4} fill={C.dark} {...S} />
      <P d="M-16,12 Q-14,20 -4,20" w={1.8} />
      <circle cx={-3} cy={20} r={2.4} fill={C.dark} />
    </g>
  ),
  lifevest: () => (
    <g>
      <P d="M-6,-18 L-16,-14 L-16,14 Q-16,18 -10,18 L-2,18 L-2,-6 Z" f={C.gold} />
      <P d="M6,-18 L16,-14 L16,14 Q16,18 10,18 L2,18 L2,-6 Z" f={C.gold} />
      <P d="M-16,4 L16,4" w={1.4} />
    </g>
  ),
  hangar: () => (
    <g>
      <P d="M-44,24 L-44,-4 Q0,-36 44,-4 L44,24 Z" f={C.gray} />
      <rect x={-28} y={0} width={56} height={24} fill={C.dark} {...S} />
      <g transform="translate(0,16) scale(0.6)">
        <P d="M-30,2 Q-30,-4 -22,-4 L22,-4 Q32,-4 32,0 Q32,4 22,4 L-22,4 Q-30,4 -30,2 Z" f={C.white} />
        <P d="M-4,-4 L-12,-14 L-6,-14 L8,-4 Z" f={C.blue} />
      </g>
    </g>
  ),
  panel: () => (
    <g>
      <rect x={-40} y={-16} width={80} height={32} rx={4} fill={C.dark} {...S} />
      {[-26, -8, 10, 28].map((x) => (
        <g key={x}>
          <circle cx={x} cy={-2} r={7} fill={C.navy} stroke={C.steel} strokeWidth={1.2} />
          <path d={`M${x},-2 L${x + 4},-6`} stroke={C.white} strokeWidth={1.2} />
        </g>
      ))}
      <path d="M-34,10 h68" stroke="#7cc576" strokeWidth={1.4} strokeDasharray="3 3" />
    </g>
  ),
  cap: () => (
    <g>
      <P d="M-22,4 Q-22,-14 0,-16 Q22,-14 22,4 Z" f={C.navy} />
      <P d="M-26,4 L26,4 Q20,10 0,10 Q-20,10 -26,4 Z" f={C.dark} />
      <P d="M-6,-6 L0,-10 L6,-6 L0,-2 Z" f={C.gold} w={1} />
    </g>
  ),
  seatsign: () => (
    <g>
      <rect x={-18} y={-12} width={36} height={24} rx={4} fill={C.dark} {...S} />
      <circle cx={-6} cy={-4} r={3} fill={C.gold} />
      <P d="M-6,-1 L-6,7 M-10,2 L-2,2" w={1.6} />
      <rect x={2} y={-2} width={10} height={5} rx={1} fill={C.gold} />
    </g>
  ),
  altimeter: () => (
    <g>
      <circle r={18} fill={C.dark} {...S} />
      <circle r={14} fill={C.navy} stroke={C.steel} strokeWidth={1} />
      <path d="M0,0 L0,-11 M0,0 L8,4" stroke={C.white} strokeWidth={1.8} strokeLinecap="round" />
      <g fill={C.white}>
        {Array.from({ length: 10 }, (_, i) => (
          <circle key={i} cx={Math.sin((i * Math.PI) / 5) * 12} cy={-Math.cos((i * Math.PI) / 5) * 12} r={0.9} />
        ))}
      </g>
    </g>
  ),
  exit: () => (
    <g>
      <rect x={-22} y={-12} width={44} height={24} rx={3} fill="#3c9a5f" {...S} />
      <text x={0} y={5} textAnchor="middle" fontSize={12} fontWeight={700} fill={C.white} fontFamily="system-ui, sans-serif">
        EXIT
      </text>
    </g>
  ),
  simulator: () => (
    <g>
      <P d="M-30,10 L-24,-20 Q0,-30 24,-20 L30,10 Z" f={C.white} />
      <rect x={-18} y={-16} width={36} height={16} rx={3} fill={C.sky} {...T} />
      <P d="M-20,10 L-26,26 M20,10 L26,26 M0,10 L0,26" w={2.4} />
    </g>
  ),
  windsock: () => (
    <g>
      <P d="M-14,30 L-14,-18" w={2.2} />
      <P d="M-14,-18 L18,-14 L18,-4 L-14,-8 Z" f={C.orange} />
      <P d="M-2,-16.5 L-2,-6.5 M8,-15 L8,-5.5" w={2.4} />
    </g>
  ),
  wrench: () => (
    <g transform="rotate(-40)">
      <P d="M-3,-10 L-3,16 L3,16 L3,-10 Q10,-12 8,-20 L4,-16 L-4,-16 L-8,-20 Q-10,-12 -3,-10 Z" f={C.steel} />
    </g>
  ),
};

/** Effects drawn over a scene: motion lines, sparkles, sweat, zzz and so on. */
export const FX: Record<string, () => ReactNode> = {
  sparkle: () => (
    <g fill={C.gold} stroke={L} strokeWidth={1}>
      <path d="M0,-9 L2,-2 L9,0 L2,2 L0,9 L-2,2 L-9,0 L-2,-2 Z" />
    </g>
  ),
  sweat: () => <P d="M0,-8 Q6,0 3,4 Q-3,4 -3,-1 Q-3,-4 0,-8 Z" f="#d6e6fb" w={1.2} />,
  zzz: () => (
    <g fill="var(--color-accent, #1667d9)" fontFamily="system-ui, sans-serif" fontWeight={700}>
      <text x={-6} y={6} fontSize={12}>
        z
      </text>
      <text x={2} y={-4} fontSize={15}>
        z
      </text>
      <text x={11} y={-16} fontSize={18}>
        Z
      </text>
    </g>
  ),
  lines: () => (
    <g stroke="#8fa7c4" strokeWidth={2} strokeLinecap="round">
      <path d="M-16,-10 L4,-10 M-20,0 L6,0 M-14,10 L4,10" />
    </g>
  ),
  drops: () => (
    <g fill={C.water} stroke="#7f9fc9" strokeWidth={1}>
      <path d="M-10,-4 Q-6,2 -8,5 Q-12,5 -12,2 Q-12,0 -10,-4 Z" />
      <path d="M4,-10 Q8,-4 6,-1 Q2,-1 2,-4 Q2,-6 4,-10 Z" />
      <path d="M12,0 Q16,6 14,9 Q10,9 10,6 Q10,4 12,0 Z" />
    </g>
  ),
  coffeesplash: () => (
    <g fill={C.coffee} stroke={L} strokeWidth={1}>
      <path d="M-14,0 Q-4,-8 6,-2 Q14,-6 16,2 Q8,6 0,4 Q-8,8 -14,0 Z" />
      <circle cx={-12} cy={-8} r={2} />
      <circle cx={14} cy={-8} r={1.6} />
    </g>
  ),
  stars: () => (
    <g fill={C.gold} stroke={L} strokeWidth={0.9}>
      {[
        [-14, 0],
        [0, -8],
        [14, 0],
      ].map(([x, y]) => (
        <path key={x} d={`M${x},${y - 5} L${x + 1.4},${y - 1.4} L${x + 5},${y} L${x + 1.4},${y + 1.4} L${x},${y + 5} L${x - 1.4},${y + 1.4} L${x - 5},${y} L${x - 1.4},${y - 1.4} Z`} />
      ))}
    </g>
  ),
  note: () => (
    <g fill={L}>
      <ellipse cx={-4} cy={6} rx={4} ry={3} />
      <path d="M0,6 L0,-10 L8,-12 L8,-6 L0,-4" stroke={L} strokeWidth={1.6} fill="none" />
    </g>
  ),
  anger: () => (
    <g stroke="#e05a5a" strokeWidth={2.2} strokeLinecap="round" fill="none">
      <path d="M-8,-2 Q-2,-2 -2,-8 M2,-8 Q2,-2 8,-2 M-8,2 Q-2,2 -2,8 M2,8 Q2,2 8,2" />
    </g>
  ),
  question: () => (
    <g>
      <path d="M-6,-6 Q-6,-14 0,-14 Q7,-14 7,-7 Q7,-2 1,0 L1,4" stroke="var(--color-accent, #1667d9)" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <circle cx={1} cy={9} r={1.8} fill="var(--color-accent, #1667d9)" />
    </g>
  ),
  exclaim: () => (
    <g>
      <path d="M0,-14 L0,2" stroke="#e05a5a" strokeWidth={3} strokeLinecap="round" />
      <circle cx={0} cy={9} r={2} fill="#e05a5a" />
    </g>
  ),
  steam: () => (
    <g stroke="#a9b1bf" strokeWidth={1.8} fill="none" strokeLinecap="round">
      <path d="M-6,8 q-4,-6 0,-10 q4,-5 0,-10 M4,8 q-4,-6 0,-10 q4,-5 0,-10" />
    </g>
  ),
  hearts: () => (
    <g fill="#f08a8a" stroke={L} strokeWidth={1}>
      <path d="M-8,4 C-16,-2 -12,-10 -8,-6 C-4,-10 0,-2 -8,4 Z" />
      <path d="M8,-4 C2,-9 5,-15 8,-12 C11,-15 14,-9 8,-4 Z" />
    </g>
  ),
  check: () => <path d="M-10,0 L-3,7 L10,-8" stroke="#3c9a5f" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />,
  cross: () => <path d="M-8,-8 L8,8 M8,-8 L-8,8" stroke="#e05a5a" strokeWidth={4} strokeLinecap="round" />,
  bang: () => <P d="M0,-14 L4,-5 L14,-8 L7,0 L14,8 L4,5 L0,14 L-4,5 L-14,8 L-7,0 L-14,-8 L-4,-5 Z" f={C.yellow} w={1.2} />,
  puff: () => (
    <g fill={C.white} stroke="#a9b1bf" strokeWidth={1.2}>
      <circle cx={-8} cy={2} r={6} />
      <circle cx={2} cy={-3} r={7} />
      <circle cx={10} cy={4} r={5} />
    </g>
  ),
  confetti: () => (
    <g strokeWidth={0}>
      {[
        [-20, -10, '#f08a8a'],
        [-6, -18, '#9ec3ea'],
        [10, -12, '#f8e3a3'],
        [22, -4, '#a9d39e'],
        [-14, 4, '#c3b1e1'],
        [16, 8, '#f6c79a'],
      ].map(([x, y, c], i) => (
        <rect key={i} x={x as number} y={y as number} width={5} height={3} rx={1} fill={c as string} transform={`rotate(${i * 37} ${x} ${y})`} />
      ))}
    </g>
  ),
  shine: () => (
    <g stroke={C.gold} strokeWidth={2} strokeLinecap="round">
      <path d="M0,-16 L0,-10 M11,-11 L7,-7 M16,0 L10,0 M-11,-11 L-7,-7 M-16,0 L-10,0" />
    </g>
  ),
  arrowup: () => <path d="M0,14 L0,-12 M-8,-4 L0,-12 L8,-4" stroke="#3c9a5f" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />,
  arrowright: () => <path d="M-14,0 L12,0 M4,-8 L12,0 L4,8" stroke="var(--color-accent, #1667d9)" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />,
  curve: () => <path d="M-16,8 Q0,-16 16,4 M10,-2 L16,4 L9,8" stroke="var(--color-accent, #1667d9)" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />,
  gloom: () => <P d="M-20,8 Q-26,8 -24,2 Q-24,-4 -16,-4 Q-14,-12 -4,-12 Q6,-12 8,-4 Q18,-6 18,2 Q18,8 12,8 Z" f="#b8c2d2" />,
  tear: () => <P d="M0,-6 Q5,1 3,5 Q-3,5 -3,1 Q-3,-2 0,-6 Z" f={C.water} w={1} />,
  dots: () => (
    <g fill={L}>
      <circle cx={-8} r={2} />
      <circle cx={0} r={2} />
      <circle cx={8} r={2} />
    </g>
  ),
  /** Shiver marks either side of a head (place at the head, scale 1). */
  cold: () => (
    <g stroke="#7f9fc9" strokeWidth={1.8} strokeLinecap="round">
      <path d="M-44,-6 l7,0 M-46,4 l8,0 M37,-6 l7,0 M38,4 l8,0" />
    </g>
  ),
  heat: () => (
    <g stroke="#e8875a" strokeWidth={1.8} fill="none" strokeLinecap="round">
      <path d="M-10,8 q-4,-6 0,-10 q4,-5 0,-10 M0,8 q-4,-6 0,-10 q4,-5 0,-10 M10,8 q-4,-6 0,-10 q4,-5 0,-10" />
    </g>
  ),
  zigzag: () => <path d="M-14,0 L-9,-6 L-4,4 L1,-6 L6,4 L11,-6 L14,0" stroke="#e05a5a" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />,
  ouch: () => (
    <g>
      <P d="M0,-6 Q5,1 3,5 Q-3,5 -3,1 Q-3,-2 0,-6 Z" f="#e05a5a" w={1} />
      <path d="M-8,-8 L-5,-5 M8,-8 L5,-5 M0,-12 L0,-9" stroke="#e05a5a" strokeWidth={1.6} strokeLinecap="round" />
    </g>
  ),
  flash: () => (
    <g>
      <circle r={14} fill="#fffbe6" opacity={0.9} />
      <path d="M0,-20 L0,-14 M0,14 L0,20 M-20,0 L-14,0 M14,0 L20,0 M-14,-14 L-10,-10 M14,-14 L10,-10 M-14,14 L-10,10 M14,14 L10,10" stroke={C.gold} strokeWidth={2} strokeLinecap="round" />
    </g>
  ),
  /** Trembling lines either side of a head (place at the head, scale 1). */
  shake: () => (
    <g stroke="#8fa7c4" strokeWidth={2} fill="none" strokeLinecap="round">
      <path d="M-37,-10 Q-41,0 -37,10 M-44,-15 Q-50,0 -44,15 M37,-10 Q41,0 37,10 M44,-15 Q50,0 44,15" />
    </g>
  ),
  noentry: () => (
    <g>
      <circle r={12} fill="none" stroke="#e05a5a" strokeWidth={3} />
      <path d="M-8,8 L8,-8" stroke="#e05a5a" strokeWidth={3} />
    </g>
  ),
};
