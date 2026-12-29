import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { ComponentType } from 'react';
import type { FigureProps } from '../types';
import { C, FigureFrame, Label, Readout, Slider, Stage, Toggle, fmt, useAnim } from './kit';

// Aviation-medicine figures, used by the Interview → เวชศาสตร์การบิน page
// and by any Basic Knowledge lesson on aeromedical topics.

// ── Hypoxia: altitude → pressure, SpO₂, time of useful consciousness ─────────

/** ISA static pressure (hPa) at a pressure altitude in feet. */
export function isaPressure(ft: number): number {
  if (ft <= 36089) return 1013.25 * Math.pow(1 - 6.87559e-6 * ft, 5.25588);
  return 226.32 * Math.exp(-(ft - 36089) / 20806.7);
}

/** Typical SpO₂ for a healthy, resting person breathing air (no supplemental O₂). Approximate. */
const SPO2: [number, number][] = [
  [0, 98],
  [5000, 95],
  [8000, 93],
  [10000, 90],
  [12000, 87],
  [14000, 84],
  [18000, 72],
  [22000, 60],
  [25000, 50],
  [30000, 35],
  [35000, 25],
  [45000, 12],
];

export function spo2At(ft: number): number {
  for (let i = 1; i < SPO2.length; i++) {
    const [a, va] = SPO2[i - 1]!;
    const [b, vb] = SPO2[i]!;
    if (ft <= b) return va + ((vb - va) * (ft - a)) / (b - a);
  }
  return SPO2[SPO2.length - 1]![1];
}

const TUC_TABLE: [number, { th: string; en: string }][] = [
  [45000, { th: '9–15 วินาที', en: '9–15 s' }],
  [40000, { th: '15–20 วินาที', en: '15–20 s' }],
  [35000, { th: '30–60 วินาที', en: '30–60 s' }],
  [30000, { th: '1–2 นาที', en: '1–2 min' }],
  [28000, { th: '2.5–3 นาที', en: '2.5–3 min' }],
  [25000, { th: '3–5 นาที', en: '3–5 min' }],
  [22000, { th: '5–10 นาที', en: '5–10 min' }],
  [18000, { th: '20–30 นาที', en: '20–30 min' }],
];

function tucAt(ft: number, lang: 'th' | 'en') {
  const hit = TUC_TABLE.find(([h]) => ft >= h);
  return hit ? hit[1][lang] : lang === 'th' ? 'ยาวนาน (อาการค่อยเป็นค่อยไป)' : 'long (gradual symptoms)';
}

const STAGES = [
  { to: 10000, th: 'ไม่มีอาการชัด (indifferent)', en: 'Indifferent', fill: '#e8f5ec' },
  { to: 15000, th: 'ร่างกายชดเชย (compensatory)', en: 'Compensatory', fill: '#fdf6e3' },
  { to: 20000, th: 'เริ่มบกพร่อง (disturbance)', en: 'Disturbance', fill: '#fdeee0' },
  { to: 45000, th: 'วิกฤต (critical)', en: 'Critical', fill: '#fbe3e3' },
];

const MARKS: { ft: number; th: string; en: string }[] = [
  { ft: 8000, th: 'cabin altitude สูงสุดปกติ', en: 'max normal cabin altitude' },
  { ft: 12500, th: 'นักบินเริ่มต้องใช้ O₂ (FAA)', en: 'crew O₂ required (FAA)' },
  { ft: 18000, th: 'ความดันเหลือครึ่งหนึ่ง', en: 'half sea-level pressure' },
  { ft: 29032, th: 'ยอดเอเวอเรสต์', en: 'Everest summit' },
  { ft: 37000, th: 'ระดับบินเดินทางทั่วไป', en: 'typical cruise level' },
];

const ease = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);

function HypoxiaFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [target, setTarget] = useState(params?.altitude ?? 25000);
  const climb = useAnim({ duration: 3 });
  const pulse = useAnim({ duration: 1, loop: true });
  const shown = useRef(0);
  const [from, setFrom] = useState(0);
  const { reset } = climb;
  useEffect(() => {
    setFrom(shown.current);
    reset();
  }, [target, reset]);

  const reduced = useReducedMotion();
  // Under reduced motion there is no climb: jump straight to the chosen altitude.
  const alt = reduced ? target : from + (target - from) * ease(climb.t / 3);
  shown.current = alt;
  const p = isaPressure(alt);
  const po2 = 0.2095 * p * 0.750062;
  const sat = spo2At(alt);
  const stage = STAGES.find((s) => alt <= s.to) ?? STAGES[STAGES.length - 1]!;

  // Ladder geometry
  const top = 24;
  const bottom = 316;
  const maxFt = 45000;
  const y = (ft: number) => bottom - ((bottom - top) * ft) / maxFt;
  const lx = 70;

  // Pulse wave in the oximeter
  const beat = pulse.t;
  const wave = Array.from({ length: 41 }, (_, i) => {
    const x = i / 40;
    const ph = (x + beat) % 1;
    const h = ph > 0.18 && ph < 0.3 ? Math.sin(((ph - 0.18) / 0.12) * Math.PI) : ph > 0.34 && ph < 0.46 ? 0.3 * Math.sin(((ph - 0.34) / 0.12) * Math.PI) : 0;
    return `${370 + x * 160},${150 - h * 30 * (sat / 100)}`;
  }).join(' ');
  const satColor = sat >= 90 ? C.green : sat >= 75 ? C.amber : C.red;

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ขึ้นสูงแล้วออกซิเจนในเลือดลดลงแค่ไหน', en: 'How blood oxygen falls with altitude' }}
      anim={climb}
      controls={
        <Slider label={th ? 'ความสูง (ไม่ใช้ออกซิเจนเสริม)' : 'Altitude (no supplemental O₂)'} value={target} min={0} max={45000} step={500} unit="ft" onChange={setTarget} />
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'ความสูง' : 'Altitude', value: `${fmt(alt, 0)} ft` },
            { label: th ? 'ความดันอากาศ' : 'Pressure', value: `${fmt(p, 0)} hPa (${fmt((p / 1013.25) * 100, 0)}%)` },
            { label: 'P_{O₂}', value: `${fmt(po2, 0)} mmHg` },
            { label: 'SpO₂ ≈', value: `${fmt(sat, 0)}%`, strong: true, color: satColor },
            { label: 'TUC', value: tucAt(alt, lang), strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={340} label={th ? 'บันไดความสูงกับระดับออกซิเจนในเลือด' : 'Altitude ladder and blood oxygen'}>
        {/* stage bands */}
        {STAGES.map((s, i) => {
          const lo = i === 0 ? 0 : STAGES[i - 1]!.to;
          return <rect key={s.en} x={lx} y={y(s.to)} width={260} height={y(lo) - y(s.to)} fill={s.fill} />;
        })}
        <line x1={lx} y1={top} x2={lx} y2={bottom} stroke={C.dim} strokeWidth={1.5} />
        {[0, 10000, 20000, 30000, 40000].map((ft) => (
          <g key={ft}>
            <line x1={lx - 5} y1={y(ft)} x2={lx} y2={y(ft)} stroke={C.dim} />
            <Label x={lx - 8} y={y(ft) + 4} anchor="end" size={11} color={C.dim}>
              {ft === 0 ? '0' : `${ft / 1000}k`}
            </Label>
          </g>
        ))}
        {MARKS.map((m) => (
          <g key={m.ft}>
            <line x1={lx} y1={y(m.ft)} x2={lx + 260} y2={y(m.ft)} stroke={C.faint} strokeDasharray="3 4" />
            <Label x={lx + 256} y={y(m.ft) - 3} anchor="end" size={10} color={C.dim}>
              {th ? m.th : m.en}
            </Label>
          </g>
        ))}
        {/* aircraft on the ladder */}
        <g transform={`translate(${lx + 70} ${y(alt)})`}>
          <path d="M -22 0 L 18 -3 Q 26 0 18 3 L -22 3 Z" fill={C.accent} />
          <path d="M -4 -1 L -12 -14 L -6 -14 L 6 -1 Z M -4 2 L -10 12 L -5 12 L 5 2 Z M -22 0 L -26 -9 L -20 -9 L -16 0 Z" fill={C.accent} />
        </g>
        <Label x={lx + 104} y={y(alt) + 4} size={12} weight={600} color={C.ink}>
          {th ? stage.th : stage.en}
        </Label>

        {/* oximeter */}
        <rect x={356} y={40} width={188} height={210} rx={14} fill={C.paper} stroke={C.grid} />
        <Label x={372} y={66} size={12} color={C.dim}>
          SpO₂
        </Label>
        <Label x={372} y={112} size={40} weight={600} color={satColor}>
          {fmt(sat, 0)}%
        </Label>
        <polyline points={wave} fill="none" stroke={satColor} strokeWidth={2} />
        <rect x={372} y={196} width={156} height={10} rx={5} fill={C.grid} />
        <rect x={372} y={196} width={(156 * sat) / 100} height={10} rx={5} fill={satColor} />
        <Label x={372} y={230} size={11} color={C.dim}>
          {th ? 'ค่าประมาณ คนสุขภาพดีขณะพัก' : 'Approximate, healthy and at rest'}
        </Label>
        <Label x={356} y={284} size={12} color={C.ink} weight={600}>
          {th ? 'เวลาที่ยังทำงานได้ (TUC)' : 'Time of useful consciousness'}
        </Label>
        <Label x={356} y={304} size={16} color={alt >= 25000 ? C.red : C.ink} weight={600}>
          {tucAt(alt, lang)}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ── G-force: blood shift, vision, level-turn bank angle ─────────────────────

type GState = 'normal' | 'grey' | 'black' | 'gloc' | 'red';

function gState(g: number, protectedBy: number): { s: GState; eye: number } {
  if (g < 0) return { s: g <= -2 ? 'red' : 'normal', eye: 120 - 22 * g };
  const eff = Math.max(0, g - protectedBy);
  const eye = 120 - 22 * eff; // eye-level systolic falls ~22 mmHg per G
  if (eye < 0) return { s: 'gloc', eye };
  if (eye < 25) return { s: 'black', eye };
  if (eye < 50) return { s: 'grey', eye };
  return { s: 'normal', eye };
}

const G_LABEL: Record<GState, { th: string; en: string; color: string }> = {
  normal: { th: 'มองเห็นปกติ', en: 'Normal vision', color: C.green },
  grey: { th: 'Grey-out: ภาพซีด สีหาย', en: 'Grey-out: colours fade', color: C.amber },
  black: { th: 'Black-out: มองไม่เห็น แต่ยังรู้สึกตัว', en: 'Black-out: no vision, still conscious', color: C.warm },
  gloc: { th: 'G-LOC: หมดสติ', en: 'G-LOC: unconscious', color: C.red },
  red: { th: 'Red-out: เลือดคั่งที่หัว ตาแดงพร่า', en: 'Red-out: blood pools in the head', color: C.red },
};

function GForceFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [g, setG] = useState(params?.g ?? 4);
  const [suit, setSuit] = useState<'off' | 'on'>('off');
  const anim = useAnim({ duration: 6, loop: true });
  const prot = suit === 'on' ? 3 : 0;
  const { s, eye } = gState(g, prot);
  const info = G_LABEL[s];
  const bank = g >= 1 ? (Math.acos(1 / g) * 180) / Math.PI : null;

  // Blood: how much reaches the head (1 = normal) and how much pools low.
  const headFlow = s === 'red' ? 1 : Math.max(0, Math.min(1, eye / 98));
  const pool = g > 1 ? Math.min(1, (g - 1) / 6) : 0;

  // Vision: tunnel shrinks between grey-out and black-out.
  const field = s === 'normal' ? 1 : s === 'grey' ? 0.75 : s === 'black' ? 0.25 : s === 'gloc' ? 0 : 1;
  const desat = s === 'grey' ? 0.55 : s === 'black' || s === 'gloc' ? 0.8 : 0;

  // Aircraft circling (top view) for the level-turn picture.
  const ang = (anim.t / 6) * Math.PI * 2;
  const cx = 488 + Math.cos(ang) * 40;
  const cy = 96 + Math.sin(ang) * 40;
  const heading = (ang * 180) / Math.PI + 90;

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'แรง G ดันเลือดลงขา: สมองและตาได้เลือดน้อยลง', en: 'G pushes blood to the legs: less reaches the eyes and brain' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'แรง G (G_z)' : 'Load factor (G_z)'} value={g} min={-3} max={9} step={0.5} unit="G" onChange={setG} />
          <div className="flex flex-col gap-1">
            <span className="text-xs text-text-dim">{th ? 'ป้องกัน' : 'Protection'}</span>
            <Toggle
              label={th ? 'ป้องกัน' : 'Protection'}
              value={suit}
              onChange={setSuit}
              options={[
                { value: 'off', label: th ? 'ไม่มี' : 'None' },
                { value: 'on', label: 'G-suit + AGSM' },
              ]}
            />
          </div>
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'G', value: `${fmt(g, 1)} G` },
            { label: th ? 'เอียงเลี้ยวระดับ' : 'Level-turn bank', value: bank === null ? '—' : `${fmt(bank, 0)}°` },
            { label: th ? 'น้ำหนักตัว 70 kg รู้สึกเป็น' : '70 kg body feels like', value: `${fmt(70 * Math.abs(g), 0)} kg` },
            { label: th ? 'ความดันที่ระดับตา ≈' : 'Eye-level pressure ≈', value: `${fmt(Math.max(0, eye), 0)} mmHg` },
            { label: th ? 'สถานะ' : 'State', value: th ? info.th : info.en, strong: true, color: info.color },
          ]}
        />
      }
    >
      <Stage w={560} h={340} label={th ? 'ร่างกายกับแรง G' : 'Body under G load'}>
        {/* body */}
        <g>
          <circle cx={130} cy={70} r={26} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
          <circle cx={130} cy={70} r={24} fill={C.red} opacity={s === 'red' ? 0.75 : 0.12 + 0.55 * headFlow} />
          <rect x={102} y={102} width={56} height={100} rx={18} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
          <rect x={104} y={104} width={52} height={96} rx={16} fill={C.red} opacity={0.3} />
          <path d="M 112 200 L 108 300 L 124 300 L 128 210 Z M 148 200 L 152 300 L 136 300 L 132 210 Z" fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
          <path d="M 113 204 L 110 297 L 122 297 L 126 212 Z M 147 204 L 150 297 L 138 297 L 134 212 Z" fill={C.red} opacity={g < 0 ? 0.12 : 0.25 + 0.6 * pool} />
          <circle cx={130} cy={130} r={7} fill={C.red} />
          <Label x={142} y={134} size={10} color={C.dim}>
            {th ? 'หัวใจ' : 'heart'}
          </Label>
          {/* G arrow */}
          {g !== 0 && (
            <g>
              <line x1={206} y1={g > 0 ? 90 : 270} x2={206} y2={g > 0 ? 90 + Math.min(180, 20 * Math.abs(g)) : 270 - Math.min(180, 20 * Math.abs(g))} stroke={g > 0 ? C.accent : C.red} strokeWidth={4} strokeLinecap="round" />
              <Label x={216} y={g > 0 ? 100 : 266} size={12} weight={600} color={g > 0 ? C.accent : C.red}>
                {g > 0 ? '+G_z' : '−G_z'}
              </Label>
            </g>
          )}
        </g>

        {/* vision */}
        <defs>
          <clipPath id="avmed-eye">
            <circle cx={330} cy={210} r={80} />
          </clipPath>
          <radialGradient id="avmed-tunnel">
            <stop offset={`${Math.max(0, field * 100 - 18)}%`} stopColor="#000" stopOpacity={0} />
            <stop offset={`${Math.max(1, field * 100)}%`} stopColor="#000" stopOpacity={s === 'gloc' ? 1 : 0.92} />
          </radialGradient>
        </defs>
        <g clipPath="url(#avmed-eye)">
          <rect x={250} y={130} width={160} height={84} fill="#7fb3f0" />
          <rect x={250} y={214} width={160} height={80} fill="#7aa86a" />
          <path d="M 300 250 L 330 214 L 360 250 Z" fill="#9b8f80" />
          <rect x={250} y={130} width={160} height={164} fill="#888" opacity={desat} />
          {s === 'red' && <rect x={250} y={130} width={160} height={164} fill={C.red} opacity={0.45} />}
          <circle cx={330} cy={210} r={80} fill="url(#avmed-tunnel)" />
        </g>
        <circle cx={330} cy={210} r={80} fill="none" stroke={C.ink} strokeWidth={1.5} />
        <Label x={330} y={312} anchor="middle" size={12} color={C.dim}>
          {th ? 'สิ่งที่นักบินมองเห็น' : 'What the pilot sees'}
        </Label>
        <Label x={330} y={118} anchor="middle" size={13} weight={600} color={info.color}>
          {th ? info.th : info.en}
        </Label>

        {/* level turn, top view */}
        <circle cx={488} cy={96} r={40} fill="none" stroke={C.faint} strokeDasharray="3 4" />
        <g transform={`translate(${cx} ${cy}) rotate(${heading})`}>
          <path d="M 0 -10 L 2 -2 L 10 2 L 2 2 L 1 8 L 4 10 L -4 10 L -1 8 L -2 2 L -10 2 L -2 -2 Z" fill={C.accent} />
        </g>
        <Label x={488} y={160} anchor="middle" size={11} color={C.dim}>
          {bank === null ? (th ? 'ต่ำกว่า 1 G: ไม่ใช่การเลี้ยวระดับ' : 'Below 1 G: not a level turn') : th ? `เลี้ยวระดับ เอียง ${fmt(bank, 0)}°` : `Level turn at ${fmt(bank, 0)}° bank`}
        </Label>
        <Label x={488} y={178} anchor="middle" size={11} color={C.dim}>
          n = 1 / cos φ
        </Label>
      </Stage>
    </FigureFrame>
  );
}

export const avmedFigures: Record<string, ComponentType<FigureProps>> = {
  'avmed-hypoxia': HypoxiaFigure,
  'avmed-gforce': GForceFigure,
};
