import type { ReactNode } from 'react';

// Simple flat scenes for the captain round's "describe this picture in
// English" task. Drawn here (no photos), generic livery, no real airline.

export type Scene = {
  id: string;
  title: string;
  /** A model description that follows the template. */
  model: string;
  draw: () => ReactNode;
};

export const DESCRIBE_TEMPLATE = [
  { line: 'In this picture, I can see…', note: 'สิ่งที่เห็นชัดที่สุด / ภาพรวม' },
  { line: 'In the foreground… / In the background… / On the left/right…', note: 'ไล่ตำแหน่ง' },
  { line: 'It looks like… / It seems that…', note: 'สิ่งที่น่าจะเกิดขึ้น' },
  { line: 'I cannot tell… from this picture.', note: 'ไม่เดาสาเหตุ' },
  { line: 'Overall, this appears to be… I hope everyone is safe.', note: 'สรุป' },
];

export const DESCRIBE_CHECKS = [
  'เริ่มด้วยภาพรวมใน 1 ประโยค',
  'บอกตำแหน่ง: foreground / background / left / right',
  'พูดถึงสภาพอากาศหรือเวลา (กลางวัน/กลางคืน ฝน หมอก)',
  'ใช้ "It looks like…" แทนการฟันธง',
  'บอกสิ่งที่ "บอกไม่ได้" จากภาพ ไม่เดาสาเหตุอุบัติเหตุ',
  'ปิดด้วยการสรุป ภายใน 45–60 วินาที',
];

const SKY = '#dbeafe';
const BODY = '#ffffff';
const LINE = '#94a3b8';
const TAIL = '#1667d9';

/** Side view of an airliner facing right, ~122 units long, origin at the tail end of the body. */
function Plane({ x, y, s = 1, gear = false, tilt = 0, dim = false }: { x: number; y: number; s?: number; gear?: boolean; tilt?: number; dim?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} opacity={dim ? 0.45 : 1}>
      {gear && (
        <g stroke="#475569" strokeWidth={1.5}>
          <line x1={32} y1={8} x2={32} y2={17} />
          <line x1={98} y1={8} x2={98} y2={17} />
          <circle cx={32} cy={19} r={2.6} fill="#334155" />
          <circle cx={98} cy={19} r={2.6} fill="#334155" />
        </g>
      )}
      <path d="M4 -8 L-4 -32 L10 -32 L28 -8 Z" fill={TAIL} />
      <path d="M8 -8 H100 C112 -8 120 -3 122 0 C120 3 112 8 100 8 H8 C2 8 0 4 0 0 C0 -4 2 -8 8 -8 Z" fill={BODY} stroke={LINE} />
      <path d="M50 3 L82 3 L64 20 L50 20 Z" fill="#cbd5e1" stroke={LINE} />
      <rect x={54} y={11} width={18} height={7} rx={3.5} fill="#e2e8f0" stroke={LINE} />
      {Array.from({ length: 13 }, (_, i) => (
        <circle key={i} cx={22 + i * 6} cy={-2} r={1.3} fill="#64748b" />
      ))}
      <path d="M108 -4 L116 -4 L119 -1 L108 -1 Z" fill="#334155" />
    </g>
  );
}

function FireTruck({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <rect x={0} y={-14} width={38} height={14} rx={2} fill="#dc2626" />
      <rect x={28} y={-20} width={12} height={10} rx={2} fill="#dc2626" />
      <rect x={31} y={-18} width={7} height={5} fill="#bfdbfe" />
      <circle cx={8} cy={0} r={3.5} fill="#1f2937" />
      <circle cx={30} cy={0} r={3.5} fill="#1f2937" />
      <rect x={4} y={-17} width={20} height={3} fill="#f8fafc" />
    </g>
  );
}

function Person({ x, y, c = '#1e293b' }: { x: number; y: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y})`} fill={c}>
      <circle cx={0} cy={-9} r={2} />
      <rect x={-1.6} y={-7} width={3.2} height={7} rx={1.2} />
    </g>
  );
}

function Smoke({ x, y, dark = false }: { x: number; y: number; dark?: boolean }) {
  const f = dark ? '#475569' : '#94a3b8';
  return (
    <g fill={f} opacity={0.7}>
      <circle cx={x} cy={y} r={9} />
      <circle cx={x + 8} cy={y - 12} r={12} />
      <circle cx={x + 2} cy={y - 28} r={15} />
      <circle cx={x + 16} cy={y - 42} r={17} />
    </g>
  );
}

function Flames({ x, y, w = 30 }: { x: number; y: number; w?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0 Q${w * 0.15} -${w * 0.9} ${w * 0.3} -${w * 0.4} Q${w * 0.45} -${w * 1.2} ${w * 0.6} -${w * 0.5} Q${w * 0.8} -${w} ${w} 0 Z`} fill="#f97316" />
      <path d={`M${w * 0.2} 0 Q${w * 0.35} -${w * 0.5} ${w * 0.5} -${w * 0.25} Q${w * 0.65} -${w * 0.6} ${w * 0.8} 0 Z`} fill="#fde047" />
    </g>
  );
}

export const SCENES: Scene[] = [
  {
    id: 'taxi',
    title: 'Aircraft taxiing',
    model:
      'In this picture, I can see a passenger aircraft on a taxiway, probably moving towards the runway for departure. In the background there is a control tower and some grass. The weather looks clear and the visibility appears to be good. I cannot see any other traffic. Overall, this looks like a normal operation at an airport.',
    draw: () => (
      <>
        <rect width={320} height={200} fill={SKY} />
        <circle cx={270} cy={36} r={14} fill="#fde68a" />
        <rect y={120} width={320} height={80} fill="#bbf7d0" />
        <rect y={140} width={320} height={30} fill="#94a3b8" />
        <line x1={0} y1={155} x2={320} y2={155} stroke="#facc15" strokeWidth={2} strokeDasharray="10 8" />
        <g transform="translate(30 70)">
          <rect x={0} y={0} width={10} height={50} fill="#cbd5e1" />
          <rect x={-6} y={-12} width={22} height={14} rx={2} fill="#64748b" />
          <rect x={-3} y={-9} width={16} height={6} fill="#bfdbfe" />
        </g>
        <Plane x={110} y={140} s={1} gear />
      </>
    ),
  },
  {
    id: 'landing',
    title: 'Aircraft landing',
    model:
      'In this picture, I can see a passenger aircraft about to land. The landing gear is down and it is very close to the runway. There are a few clouds, but the weather looks good. It looks like a normal approach. Overall, everything seems to be under control.',
    draw: () => (
      <>
        <rect width={320} height={200} fill={SKY} />
        <ellipse cx={70} cy={40} rx={30} ry={10} fill="#fff" />
        <ellipse cx={230} cy={30} rx={36} ry={11} fill="#fff" />
        <rect y={150} width={320} height={50} fill="#bbf7d0" />
        <path d="M120 200 L150 150 L190 150 L240 200 Z" fill="#64748b" />
        <path d="M168 200 L169 150 L171 150 L176 200" fill="none" stroke="#f8fafc" strokeWidth={2} strokeDasharray="6 6" />
        <Plane x={70} y={100} s={1.1} gear tilt={6} />
      </>
    ),
  },
  {
    id: 'fire',
    title: 'Fire trucks at an aircraft',
    model:
      'In this picture, I can see an aircraft stopped on the runway with smoke coming from one of the engines. In the foreground, there are two fire trucks, and the firefighters appear to be spraying water at the engine. I cannot tell what caused the problem from this picture. It looks like the emergency response is already in progress. Overall, this appears to be a serious incident, and I hope everyone on board is safe.',
    draw: () => (
      <>
        <rect width={320} height={200} fill="#cbd5e1" />
        <rect y={130} width={320} height={70} fill="#64748b" />
        <Smoke x={176} y={140} dark />
        <Plane x={110} y={132} s={1.05} gear />
        <Flames x={168} y={150} w={18} />
        <FireTruck x={40} y={180} />
        <FireTruck x={290} y={182} flip />
        <path d="M78 164 Q130 120 172 148" stroke="#93c5fd" strokeWidth={3} fill="none" />
        <path d="M252 166 Q215 130 182 150" stroke="#93c5fd" strokeWidth={3} fill="none" />
      </>
    ),
  },
  {
    id: 'evacuation',
    title: 'Emergency evacuation',
    model:
      'In this picture, I can see an aircraft with its emergency slides deployed. Several passengers are leaving the aircraft and moving away from it. On the right, there is an ambulance. It looks like an evacuation is taking place, but I cannot tell why from this picture. Overall, it seems the evacuation is organised, and I hope everyone gets out safely.',
    draw: () => (
      <>
        <rect width={320} height={200} fill={SKY} />
        <rect y={140} width={320} height={60} fill="#94a3b8" />
        <Plane x={40} y={110} s={1.4} gear />
        <path d="M95 110 L80 160 L92 160 L106 112 Z" fill="#fbbf24" />
        <path d="M170 110 L162 160 L174 160 L180 112 Z" fill="#fbbf24" />
        {[70, 120, 140, 196, 214, 232].map((px, i) => (
          <Person key={px} x={px} y={176 + (i % 2) * 6} c={i % 3 === 0 ? '#1e40af' : '#1e293b'} />
        ))}
        <g transform="translate(250 176)">
          <rect x={0} y={-22} width={50} height={22} rx={3} fill="#fff" stroke={LINE} />
          <rect x={20} y={-16} width={10} height={10} fill="#ef4444" />
          <rect x={23} y={-19} width={4} height={16} fill="#ef4444" />
          <circle cx={10} cy={0} r={4} fill="#1f2937" />
          <circle cx={40} cy={0} r={4} fill="#1f2937" />
        </g>
      </>
    ),
  },
  {
    id: 'fog',
    title: 'Fog at the airport',
    model:
      'In this picture, I can see an airport in very thick fog. I can only see the runway lights and a faint shape of an aircraft. The visibility looks very low. It seems that operations may be delayed because of the weather. Overall, safety is the most important thing, and the pilots will need to follow low-visibility procedures.',
    draw: () => (
      <>
        <rect width={320} height={200} fill="#e2e8f0" />
        <rect y={135} width={320} height={65} fill="#cbd5e1" />
        <Plane x={100} y={125} s={1} gear dim />
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={12 + i * 27} cy={160} r={2.4} fill="#fbbf24" opacity={0.9} />
        ))}
        <rect width={320} height={200} fill="#f8fafc" opacity={0.55} />
        <rect y={60} width={320} height={30} fill="#fff" opacity={0.5} />
      </>
    ),
  },
  {
    id: 'flood',
    title: 'Flood rescue',
    model:
      'In this picture, I can see a flooded street. In the foreground, two rescue workers are guiding an inflatable boat with a woman and a child in it. In the background, the water reaches the windows of the houses and a car is partly under water. I cannot tell how long the flooding has lasted. Overall, it looks like a serious emergency, and the rescue team is helping people reach a safe place.',
    draw: () => (
      <>
        <rect width={320} height={200} fill="#cbd5e1" />
        {[20, 110, 210].map((hx) => (
          <g key={hx}>
            <rect x={hx} y={60} width={70} height={80} fill="#e7e5e4" stroke={LINE} />
            <path d={`M${hx - 6} 62 L${hx + 35} 34 L${hx + 76} 62 Z`} fill="#a8a29e" />
            <rect x={hx + 12} y={80} width={14} height={14} fill="#bfdbfe" />
            <rect x={hx + 44} y={80} width={14} height={14} fill="#bfdbfe" />
          </g>
        ))}
        <rect y={110} width={320} height={90} fill="#7c9cb8" opacity={0.92} />
        <rect x={250} y={112} width={40} height={10} rx={3} fill="#475569" />
        <ellipse cx={150} cy={160} rx={46} ry={10} fill="#f97316" />
        <Person x={140} y={156} c="#be185d" />
        <Person x={154} y={158} c="#7c3aed" />
        <Person x={98} y={168} c="#ca8a04" />
        <Person x={204} y={168} c="#ca8a04" />
      </>
    ),
  },
  {
    id: 'building-fire',
    title: 'Building fire at night',
    model:
      'In this picture, I can see a large building on fire at night. There are flames on the roof and thick smoke rising into the sky. In the foreground, a fire truck with a ladder is parked by the road and firefighters are spraying water onto the building. I cannot tell the cause of the fire from this picture. Overall, it looks like a serious emergency, and I hope everyone has been evacuated.',
    draw: () => (
      <>
        <rect width={320} height={200} fill="#1e293b" />
        <Smoke x={160} y={60} dark />
        <rect x={110} y={60} width={120} height={110} fill="#57534e" />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={122 + (i % 4) * 26} y={74 + Math.floor(i / 4) * 30} width={14} height={14} fill={i % 5 === 0 ? '#f97316' : '#0f172a'} />
        ))}
        <Flames x={120} y={62} w={40} />
        <Flames x={175} y={62} w={46} />
        <rect y={170} width={320} height={30} fill="#334155" />
        <FireTruck x={30} y={188} />
        <line x1={66} y1={170} x2={118} y2={110} stroke="#e2e8f0" strokeWidth={3} />
        <path d="M118 110 Q140 100 150 120" stroke="#93c5fd" strokeWidth={2.5} fill="none" />
        <Person x={250} y={188} c="#facc15" />
      </>
    ),
  },
  {
    id: 'gate',
    title: 'Aircraft at the gate',
    model:
      'In this picture, I can see a passenger aircraft parked at the gate with the jet bridge connected. There is a fuel truck next to the wing and a baggage cart behind the aircraft, and ground staff are working around it. It looks like the aircraft is being prepared for the next flight. Overall, this appears to be a normal turnaround at a busy airport.',
    draw: () => (
      <>
        <rect width={320} height={200} fill={SKY} />
        <rect x={210} y={40} width={110} height={90} fill="#e2e8f0" stroke={LINE} />
        <rect x={218} y={52} width={94} height={20} fill="#bfdbfe" />
        <rect y={130} width={320} height={70} fill="#94a3b8" />
        <Plane x={40} y={128} s={1.15} gear />
        <path d="M210 100 L176 112 L176 124 L210 112 Z" fill="#cbd5e1" stroke={LINE} />
        <g transform="translate(96 178)">
          <rect x={0} y={-14} width={34} height={14} rx={3} fill="#e5e7eb" stroke={LINE} />
          <rect x={30} y={-18} width={12} height={18} rx={2} fill="#16a34a" />
          <circle cx={8} cy={0} r={3.5} fill="#1f2937" />
          <circle cx={34} cy={0} r={3.5} fill="#1f2937" />
        </g>
        <g transform="translate(10 182)">
          <rect x={0} y={-10} width={22} height={10} fill="#64748b" />
          <rect x={26} y={-10} width={22} height={10} fill="#64748b" />
          <circle cx={11} cy={2} r={2.5} fill="#1f2937" />
          <circle cx={37} cy={2} r={2.5} fill="#1f2937" />
        </g>
        <Person x={150} y={188} c="#ea580c" />
        <Person x={190} y={186} c="#ea580c" />
      </>
    ),
  },
  {
    id: 'cockpit',
    title: 'Pilots in the cockpit',
    model:
      'In this picture, I can see two pilots sitting in the cockpit. In front of them there are many instruments and screens, and through the windows I can see the sky. They seem focused and calm, so they are probably monitoring the flight or preparing for departure. Overall, everything appears to be operating normally.',
    draw: () => (
      <>
        <rect width={320} height={200} fill="#0f172a" />
        <path d="M30 20 L150 20 L150 90 L20 90 Z" fill="#93c5fd" />
        <path d="M170 20 L290 20 L300 90 L170 90 Z" fill="#93c5fd" />
        <rect x={20} y={110} width={280} height={90} fill="#1e293b" />
        {[40, 90, 140, 190, 240].map((sx) => (
          <rect key={sx} x={sx} y={122} width={40} height={30} rx={3} fill="#0ea5e9" opacity={0.75} />
        ))}
        <g fill="#334155">
          <circle cx={80} cy={100} r={16} />
          <rect x={58} y={112} width={44} height={60} rx={14} />
          <circle cx={240} cy={100} r={16} />
          <rect x={218} y={112} width={44} height={60} rx={14} />
        </g>
        <rect x={64} y={90} width={32} height={5} fill="#1e293b" />
        <rect x={224} y={90} width={32} height={5} fill="#1e293b" />
      </>
    ),
  },
];

export function SceneSvg({ scene, className }: { scene: Scene; className?: string }) {
  return (
    <svg viewBox="0 0 320 200" className={className} role="img" aria-label="ภาพสำหรับบรรยาย">
      {scene.draw()}
    </svg>
  );
}
