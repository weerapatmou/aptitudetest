import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import type { FigureProps } from '../types';
import { Axes, C, FigureFrame, Label, Readout, Slider, Stage, Toggle, Vec, fmt, useAnim } from './kit';

// Figures for Tang Heat & thermodynamics (Schaum's ch. 15–21); ids start with pht-
// Constants used in every figure: R = 8.314 J/(mol·K), kB = 1.38×10⁻²³ J/K,
// NA = 6.022×10²³ /mol, σ = 5.67×10⁻⁸ W/(m²·K⁴), K = °C + 273.15.

const R = 8.314;
const KB = 1.381e-23;
const NA = 6.022e23;
const SIGMA = 5.67e-8;
const K0 = 273.15;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
const linePath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
/** "1.23×10⁻⁵" style for very small or very large numbers. */
const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const sci = (n: number, digits = 2) => {
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(n)));
  if (e >= -2 && e <= 4) return fmt(n, Math.max(0, digits - e));
  const m = n / 10 ** e;
  return `${m.toFixed(digits)}×10${String(e)
    .split('')
    .map((ch) => SUP[ch] ?? ch)
    .join('')}`;
};
/** Cold blue → hot red for a 0..1 heat level. */
const heatColor = (f: number) => {
  const x = clamp(f, 0, 1);
  const r = Math.round(lerp(37, 220, x));
  const g = Math.round(lerp(99, 38, x));
  const b = Math.round(lerp(235, 38, x));
  return `rgb(${r},${g},${b})`;
};
/** Repeating 32-bit hash → [0, 1). Deterministic so jsdom renders the same picture. */
const rand = (seed: number) => {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** Bounce inside [0, L]: a triangle wave. */
const tri = (u: number, L: number) => {
  const p = ((u % (2 * L)) + 2 * L) % (2 * L);
  return p <= L ? p : 2 * L - p;
};

// ─── Ch. 15 · Thermal expansion of a rod and a plate with a hole ─────────────

const MATERIALS = {
  steel: { a: 1.2e-5, th: 'เหล็กกล้า', en: 'Steel' },
  al: { a: 2.3e-5, th: 'อะลูมิเนียม', en: 'Aluminium' },
  cu: { a: 1.7e-5, th: 'ทองแดง', en: 'Copper' },
  glass: { a: 9e-6, th: 'แก้ว', en: 'Glass' },
} as const;
type MatKey = keyof typeof MATERIALS;

function ExpansionFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [mat, setMat] = useState<MatKey>(params?.mat === 1 ? 'al' : params?.mat === 2 ? 'cu' : params?.mat === 3 ? 'glass' : 'steel');
  const [view, setView] = useState<'rod' | 'plate'>(params?.plate ? 'plate' : 'rod');
  const [L0, setL0] = useState(params?.L0 ?? 2);
  const [dT, setDT] = useState(params?.dT ?? 150);
  const anim = useAnim({ duration: 3 });
  const { reset } = anim;
  useEffect(() => reset(), [mat, view, L0, dT, reset]);

  const a = MATERIALS[mat].a;
  const f = clamp(anim.t / 2.5, 0, 1);
  const dTnow = dT * f;
  const strain = a * dTnow;
  const EXAG = 25;
  const dL = a * L0 * dT;
  const col = heatColor(0.35 + (dTnow / 300) * 0.65);

  const rodX = 70;
  const rodLen = 300;
  const drawn = rodLen * (1 + strain * EXAG);
  const side = 150 * (1 + strain * EXAG);
  const hole = 56 * (1 + strain * EXAG);
  const pcx = 220;
  const pcy = 135;

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'การขยายตัวเชิงเส้น ΔL = αL₀ΔT · พื้นที่ ≈ 2α · ปริมาตร ≈ 3α', en: 'Linear expansion ΔL = αL₀ΔT · area ≈ 2α · volume ≈ 3α' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label="material"
            value={mat}
            onChange={setMat}
            options={(Object.keys(MATERIALS) as MatKey[]).map((k) => ({ value: k, label: th ? MATERIALS[k].th : MATERIALS[k].en }))}
          />
          <Toggle
            label="view"
            value={view}
            onChange={setView}
            options={[
              { value: 'rod', label: th ? 'แท่ง' : 'Rod' },
              { value: 'plate', label: th ? 'แผ่นมีรู' : 'Plate with hole' },
            ]}
          />
          <Slider label={th ? 'ความยาวเริ่มต้น L₀' : 'Initial length L₀'} value={L0} min={0.5} max={5} step={0.5} unit="m" onChange={setL0} digits={1} />
          <Slider label={th ? 'อุณหภูมิที่เปลี่ยน ΔT' : 'Temperature change ΔT'} value={dT} min={-100} max={300} step={10} unit="°C" onChange={setDT} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'α', value: `${sci(a, 1)} /°C` },
            { label: 'ΔL = αL₀ΔT', value: `${fmt(dL * 1000, 2)} mm`, strong: true, color: dL >= 0 ? C.warm : C.accent },
            { label: 'L = L₀(1 + αΔT)', value: `${fmt(L0 + dL, 5)} m` },
            { label: 'ΔA/A₀ ≈ 2αΔT', value: `${fmt(2 * a * dT * 100, 3)} %` },
            { label: 'ΔV/V₀ ≈ 3αΔT', value: `${fmt(3 * a * dT * 100, 3)} %` },
          ]}
        />
      }
    >
      <Stage w={560} h={270} label={th ? 'แท่งโลหะหรือแผ่นโลหะที่มีรูขยายตัวเมื่อร้อน' : 'A rod or a plate with a hole expanding when heated'}>
        {view === 'rod' ? (
          <g>
            <rect x={rodX - 16} y={90} width={16} height={70} fill={C.dim} />
            <rect x={rodX} y={112} width={drawn} height={26} rx={4} fill={col} stroke={C.ink} strokeWidth={1.5} />
            <line x1={rodX + rodLen} y1={90} x2={rodX + rodLen} y2={170} stroke={C.ink} strokeDasharray="4 4" />
            <Label x={rodX + rodLen} y={84} anchor="middle" size={11} color={C.dim}>
              L₀
            </Label>
            {Math.abs(drawn - rodLen) > 2 && (
              <Vec x1={rodX + rodLen} y1={155} x2={rodX + drawn} y2={155} color={dTnow >= 0 ? C.warm : C.accent} width={2} label="ΔL" labelDx={dTnow >= 0 ? 4 : -26} labelDy={16} />
            )}
            <Label x={rodX} y={200} size={12} color={C.dim}>
              {th ? `วาดขยายการยืด ×${EXAG} ให้มองเห็น` : `Stretch drawn ×${EXAG} so it can be seen`}
            </Label>
          </g>
        ) : (
          <g>
            <rect x={pcx - side / 2} y={pcy - side / 2} width={side} height={side} rx={6} fill={col} stroke={C.ink} strokeWidth={1.5} />
            <circle cx={pcx} cy={pcy} r={hole / 2} fill={C.sky} stroke={C.ink} strokeWidth={1.5} />
            <circle cx={pcx} cy={pcy} r={28} fill="none" stroke={C.ink} strokeDasharray="4 4" />
            <Label x={pcx} y={pcy + 4} anchor="middle" size={11} color={C.ink}>
              {th ? 'รู' : 'hole'}
            </Label>
            <Label x={322} y={100} size={12} color={C.ink} weight={600}>
              {th ? 'รูโตขึ้น' : 'The hole grows,'}
            </Label>
            <Label x={322} y={118} size={12} color={C.ink} weight={600}>
              {th ? 'ไม่ได้เล็กลง' : 'not shrinks'}
            </Label>
            <Label x={322} y={140} size={11} color={C.dim}>
              {th ? 'ขยายเหมือนมี' : 'as if filled with'}
            </Label>
            <Label x={322} y={156} size={11} color={C.dim}>
              {th ? 'เนื้อวัสดุเต็มรู' : 'the same material'}
            </Label>
            <Label x={322} y={178} size={11} color={C.dim}>
              {th ? `วาดขยาย ×${EXAG}` : `drawn ×${EXAG}`}
            </Label>
          </g>
        )}
        <rect x={500} y={40} width={16} height={190} rx={8} fill={C.paper} stroke={C.ink} />
        <rect x={503} y={40 + 187 * (1 - clamp((dTnow + 100) / 400, 0, 1))} width={10} height={187 * clamp((dTnow + 100) / 400, 0, 1)} rx={5} fill={col} />
        <Label x={490} y={30} anchor="middle" size={12} color={C.ink} weight={600}>
          {`ΔT = ${fmt(dTnow, 0)} °C`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 16 · Gas laws in a piston: Boyle, Charles, Gay-Lussac ───────────────

type GasMode = 'boyle' | 'charles' | 'gay';
const N_MOL = 0.0802; // ≈ 2.00 L at 100 kPa and 300 K

function GasLawFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<GasMode>(params?.mode === 1 ? 'charles' : params?.mode === 2 ? 'gay' : 'boyle');
  const [V, setV] = useState(params?.V ?? 2);
  const [Tc, setTc] = useState(params?.Tc ?? 27);
  const anim = useAnim({ loop: true, duration: 1000 });

  const TB = 27; // Boyle: fixed temperature (°C)
  const PC = 100; // Charles: fixed pressure (kPa)
  const VG = 2; // Gay-Lussac: fixed volume (L)
  const TK = (mode === 'boyle' ? TB : Tc) + K0;
  const vol = mode === 'boyle' ? V : mode === 'charles' ? (N_MOL * R * TK) / (PC * 1000) * 1000 : VG;
  const P = mode === 'charles' ? PC : (N_MOL * R * TK) / (vol / 1000) / 1000;

  // cylinder
  const cx = 40;
  const cw = 130;
  const base = 240;
  const hPx = (vol / 4.2) * 190;
  const top = base - hPx;
  const speed = Math.sqrt(TK / 300);
  const dots = Array.from({ length: 18 }, (_, i) => {
    const vx = (rand(i * 7 + 1) - 0.5) * 120 * speed;
    const vy = (rand(i * 7 + 2) - 0.5) * 120 * speed;
    return {
      x: cx + 6 + tri(rand(i * 7 + 3) * 200 + vx * anim.t, cw - 12),
      y: top + 6 + tri(rand(i * 7 + 4) * 200 + vy * anim.t, Math.max(4, hPx - 12)),
    };
  });

  // graph
  const gx = 270;
  const gy = 40;
  const gw = 260;
  const gh = 190;
  let curve: [number, number][] = [];
  let dashed: [number, number][] = [];
  let pt: [number, number] = [0, 0];
  let xLab = '';
  let yLab = '';
  if (mode === 'boyle') {
    const vx = (v: number) => gx + (v / 4.2) * gw;
    const py = (p: number) => gy + gh - (p / 420) * gh;
    const Pof = (v: number) => (N_MOL * R * (TB + K0)) / (v / 1000) / 1000;
    for (let v = 0.5; v <= 4.01; v += 0.05) curve.push([vx(v), py(Pof(v))]);
    pt = [vx(vol), py(P)];
    xLab = 'V (L)';
    yLab = 'P (kPa)';
  } else {
    const tx = (t: number) => gx + ((t + 300) / 600) * gw;
    const yMax = mode === 'charles' ? 4.2 : 210;
    const yy = (q: number) => gy + gh - (q / yMax) * gh;
    const Q = (t: number) => (mode === 'charles' ? (N_MOL * R * (t + K0)) / (PC * 1000) * 1000 : (N_MOL * R * (t + K0)) / (VG / 1000) / 1000);
    for (let t = -100; t <= 300; t += 10) curve.push([tx(t), yy(Q(t))]);
    dashed = [
      [tx(-K0), yy(0)],
      [tx(-100), yy(Q(-100))],
    ];
    pt = [tx(Tc), yy(mode === 'charles' ? vol : P)];
    xLab = 'T (°C)';
    yLab = mode === 'charles' ? 'V (L)' : 'P (kPa)';
  }
  const law =
    mode === 'boyle'
      ? th
        ? 'บอยล์: T คงที่ → PV คงที่'
        : 'Boyle: T constant → PV constant'
      : mode === 'charles'
        ? th
          ? 'ชาร์ลส์: P คงที่ → V/T คงที่'
          : 'Charles: P constant → V/T constant'
        : th
          ? 'เกย์-ลูสแซก: V คงที่ → P/T คงที่'
          : 'Gay-Lussac: V constant → P/T constant';

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กฎของแก๊ส: ใช้อุณหภูมิเคลวินเสมอ (K = °C + 273.15)', en: 'Gas laws: always use kelvin (K = °C + 273.15)' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label="law"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'boyle', label: th ? 'บอยล์' : 'Boyle' },
              { value: 'charles', label: th ? 'ชาร์ลส์' : 'Charles' },
              { value: 'gay', label: th ? 'เกย์-ลูสแซก' : 'Gay-Lussac' },
            ]}
          />
          <span />
          {mode === 'boyle' ? (
            <Slider label={th ? 'ปริมาตร V (T = 27 °C คงที่)' : 'Volume V (T fixed at 27 °C)'} value={V} min={0.5} max={4} step={0.1} unit="L" onChange={setV} digits={1} />
          ) : (
            <Slider label={th ? 'อุณหภูมิ T' : 'Temperature T'} value={Tc} min={-100} max={300} step={5} unit="°C" onChange={setTc} />
          )}
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'T', value: `${fmt(TK - K0, 0)} °C = ${fmt(TK, 2)} K` },
            { label: 'P', value: `${fmt(P, 1)} kPa`, strong: mode !== 'charles', color: mode !== 'charles' ? C.warm : undefined },
            { label: 'V', value: `${fmt(vol, 2)} L`, strong: mode === 'charles', color: mode === 'charles' ? C.accent : undefined },
            { label: 'PV/T', value: `${fmt((P * vol) / TK, 3)} kPa·L/K` },
            { label: 'n = PV/(RT)', value: `${fmt(N_MOL, 4)} mol` },
          ]}
        />
      }
    >
      <Stage w={560} h={270} label={th ? 'แก๊สในกระบอกสูบพร้อมกราฟ' : 'Gas in a piston cylinder with its graph'}>
        <rect x={cx - 4} y={40} width={cw + 8} height={base - 40 + 4} fill="none" stroke={C.ink} strokeWidth={3} />
        <rect x={cx} y={top} width={cw} height={hPx} fill={heatColor((TK - 173) / 400)} opacity={0.18} />
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={3.5} fill={C.accent} />
        ))}
        <rect x={cx} y={top - 12} width={cw} height={12} fill={C.dim} />
        <line x1={cx + cw / 2} y1={top - 12} x2={cx + cw / 2} y2={20} stroke={C.dim} strokeWidth={5} />
        <Label x={8} y={262} size={11} color={C.ink} weight={600}>
          {law}
        </Label>
        <Axes x={gx} y={gy} w={gw} h={gh} xLabel={xLab} yLabel={yLab} />
        {mode !== 'boyle' && (
          <g>
            <path d={linePath(dashed)} fill="none" stroke={C.red} strokeWidth={2} strokeDasharray="5 4" />
            <circle cx={dashed[0][0]} cy={dashed[0][1]} r={4} fill={C.red} />
            <Label x={dashed[0][0] + 6} y={dashed[0][1] - 8} size={10} color={C.red}>
              −273 °C
            </Label>
          </g>
        )}
        <path d={linePath(curve)} fill="none" stroke={C.accent} strokeWidth={2.5} />
        <circle cx={pt[0]} cy={pt[1]} r={6} fill={C.warm} stroke={C.ink} />
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 17 · Molecules in a box: v_rms = √(3RT/M) ───────────────────────────

const GASES = {
  h2: { M: 2.016, label: 'H₂' },
  he: { M: 4.003, label: 'He' },
  n2: { M: 28.0, label: 'N₂' },
  o2: { M: 32.0, label: 'O₂' },
  co2: { M: 44.0, label: 'CO₂' },
} as const;
type GasKey = keyof typeof GASES;

function MoleculesFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [gas, setGas] = useState<GasKey>(params?.gas === 0 ? 'h2' : params?.gas === 1 ? 'he' : params?.gas === 3 ? 'o2' : params?.gas === 4 ? 'co2' : 'n2');
  const [T, setT] = useState(params?.T ?? 300);
  const anim = useAnim({ loop: true, duration: 1000 });
  const M = GASES[gas].M / 1000;
  const m0 = M / NA;
  const ke = 1.5 * KB * T;
  const vrms = Math.sqrt((3 * R * T) / M);
  const scale = 0.09; // px per (m/s) per second of animation
  const bx = 30;
  const by = 30;
  const bw = 330;
  const bh = 210;
  const r0 = gas === 'h2' || gas === 'he' ? 4 : gas === 'co2' ? 7 : 6;
  const mols = Array.from({ length: 22 }, (_, i) => {
    const ang = rand(i * 11 + 5) * 2 * Math.PI;
    const s = 0.4 + rand(i * 11 + 6) * 1.1;
    const v = vrms * s * scale;
    return {
      x: bx + r0 + tri(rand(i * 11 + 7) * 900 + Math.cos(ang) * v * anim.t, bw - 2 * r0),
      y: by + r0 + tri(rand(i * 11 + 8) * 900 + Math.sin(ang) * v * anim.t, bh - 2 * r0),
    };
  });
  const barMax = 3600;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ทฤษฎีจลน์: อุณหภูมิสัมบูรณ์บอกพลังงานจลน์เฉลี่ยของโมเลกุล', en: 'Kinetic theory: absolute temperature measures the average molecular KE' }}
      anim={anim}
      controls={
        <>
          <Toggle label="gas" value={gas} onChange={setGas} options={(Object.keys(GASES) as GasKey[]).map((k) => ({ value: k, label: GASES[k].label }))} />
          <span />
          <Slider label={th ? 'อุณหภูมิสัมบูรณ์ T' : 'Absolute temperature T'} value={T} min={50} max={1000} step={10} unit="K" onChange={setT} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'm₀ = M/N_A', value: `${sci(m0, 2)} kg` },
            { label: 'KE = (3/2)k_B T', value: `${sci(ke, 2)} J`, color: C.warm },
            { label: 'v_rms = √(3RT/M)', value: `${fmt(vrms, 0)} m/s`, strong: true, color: C.accent },
            { label: 'T', value: `${fmt(T, 0)} K = ${fmt(T - K0, 0)} °C` },
          ]}
        />
      }
    >
      <Stage w={560} h={270} label={th ? 'โมเลกุลแก๊สวิ่งชนผนังกล่อง' : 'Gas molecules bouncing in a box'}>
        <rect x={bx} y={by} width={bw} height={bh} fill={C.paper} stroke={C.ink} strokeWidth={2} />
        {mols.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={r0} fill={heatColor((T - 50) / 950)} stroke={C.ink} strokeWidth={0.8} />
        ))}
        <Label x={390} y={50} size={12} color={C.ink} weight={600}>
          v_rms
        </Label>
        <rect x={390} y={60} width={140} height={16} rx={4} fill={C.grid} />
        <rect x={390} y={60} width={140 * clamp(vrms / barMax, 0, 1)} height={16} rx={4} fill={C.accent} />
        <Label x={390} y={100} size={12} color={C.ink} weight={600}>
          KE {th ? 'เฉลี่ย' : 'avg'}
        </Label>
        <rect x={390} y={110} width={140} height={16} rx={4} fill={C.grid} />
        <rect x={390} y={110} width={140 * (T / 1000)} height={16} rx={4} fill={C.warm} />
        <Label x={390} y={150} size={11} color={C.dim}>
          {th ? 'KE ขึ้นกับ T อย่างเดียว' : 'KE depends on T only'}
        </Label>
        <Label x={390} y={168} size={11} color={C.dim}>
          {th ? 'แก๊สเบาวิ่งเร็วกว่า:' : 'Light gases move faster:'}
        </Label>
        <Label x={390} y={186} size={11} color={C.dim}>
          v ∝ 1/√M
        </Label>
        <Label x={390} y={204} size={11} color={C.dim}>
          {th ? 'T × 4 → v_rms × 2' : 'T × 4 → v_rms × 2'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 18 · Heating curve: ice → water → steam ─────────────────────────────

const C_ICE = 2100;
const C_WATER = 4180;
const C_STEAM = 2010;
const LF = 3.35e5;
const LV = 2.26e6;

function HeatingCurveFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [m, setM] = useState(params?.m ?? 0.5);
  const [Pk, setPk] = useState(params?.P ?? 2);
  const anim = useAnim({ duration: 9 });
  const { reset } = anim;
  useEffect(() => reset(), [m, Pk, reset]);

  const stages = [
    { q: m * C_ICE * 20, t0: -20, t1: 0, th: 'อุ่นน้ำแข็ง mc_iceΔT', en: 'warm ice mc_iceΔT' },
    { q: m * LF, t0: 0, t1: 0, th: 'หลอมเหลว mL_f', en: 'melt mL_f' },
    { q: m * C_WATER * 100, t0: 0, t1: 100, th: 'อุ่นน้ำ mc_wΔT', en: 'warm water mc_wΔT' },
    { q: m * LV, t0: 100, t1: 100, th: 'เดือดกลายเป็นไอ mL_v', en: 'boil mL_v' },
    { q: m * C_STEAM * 20, t0: 100, t1: 120, th: 'อุ่นไอน้ำ mc_sΔT', en: 'warm steam mc_sΔT' },
  ];
  const total = stages.reduce((s, x) => s + x.q, 0);
  const qNow = total * clamp(anim.t / 8, 0, 1);
  const gx = 50;
  const gy = 30;
  const gw = 340;
  const gh = 200;
  const X = (q: number) => gx + (q / total) * gw;
  const Y = (T: number) => gy + gh - ((T + 30) / 160) * gh;
  const pts: [number, number][] = [[X(0), Y(-20)]];
  let acc = 0;
  let Tnow = -20;
  let stageNow = 0;
  stages.forEach((s, i) => {
    const a0 = acc;
    acc += s.q;
    pts.push([X(acc), Y(s.t1)]);
    if (qNow >= a0 && qNow <= acc) {
      stageNow = i;
      Tnow = lerp(s.t0, s.t1, s.q > 0 ? (qNow - a0) / s.q : 1);
    }
  });
  const sNow = stages[stageNow];
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กราฟการให้ความร้อน: ช่วงเปลี่ยนสถานะ อุณหภูมิคงที่ (ความร้อนแฝง)', en: 'Heating curve: during a change of phase the temperature stays flat (latent heat)' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'มวลน้ำแข็ง m' : 'Mass of ice m'} value={m} min={0.1} max={2} step={0.1} unit="kg" onChange={setM} digits={1} />
          <Slider label={th ? 'กำลังเครื่องทำความร้อน P' : 'Heater power P'} value={Pk} min={0.5} max={5} step={0.5} unit="kW" onChange={setPk} digits={1} />
        </>
      }
      readout={
        <Readout
          rows={[
            ...stages.map((s, i) => ({ label: th ? s.th : s.en, value: `${fmt(s.q / 1000, 1)} kJ`, strong: i === stageNow, color: i === stageNow ? C.warm : undefined })),
            { label: 'Q total', value: `${fmt(total / 1000, 0)} kJ`, strong: true },
            { label: 't = Q/P', value: `${fmt(total / (Pk * 1000) / 60, 1)} min` },
          ]}
        />
      }
    >
      <Stage w={560} h={270} label={th ? 'กราฟอุณหภูมิกับความร้อนที่ให้' : 'Temperature against heat added'}>
        <Axes x={gx} y={gy} w={gw} h={gh} xLabel={th ? 'ความร้อนที่ให้ Q →' : 'heat added Q →'} yLabel="T (°C)" />
        {[0, 100].map((T) => (
          <g key={T}>
            <line x1={gx} y1={Y(T)} x2={gx + gw} y2={Y(T)} stroke={C.faint} strokeDasharray="4 4" />
            <Label x={gx - 6} y={Y(T) + 4} anchor="end" size={10} color={C.dim}>
              {T}
            </Label>
          </g>
        ))}
        <path d={linePath(pts)} fill="none" stroke={C.accent} strokeWidth={2.5} />
        <circle cx={X(qNow)} cy={Y(Tnow)} r={6} fill={C.warm} stroke={C.ink} />
        <Label x={X(stages[0].q + stages[1].q / 2)} y={Y(0) - 8} anchor="middle" size={10} color={C.dim}>
          L_f
        </Label>
        <Label x={X(stages[0].q + stages[1].q + stages[2].q + stages[3].q / 2)} y={Y(100) - 8} anchor="middle" size={10} color={C.dim}>
          {th ? 'L_v (ยาวที่สุด)' : 'L_v (the longest)'}
        </Label>
        <rect x={430} y={40} width={90} height={150} rx={8} fill={C.paper} stroke={C.ink} />
        <rect x={440} y={50 + 130 * (1 - (Tnow + 30) / 160)} width={70} height={130 * ((Tnow + 30) / 160)} rx={4} fill={heatColor((Tnow + 20) / 140)} opacity={0.8} />
        <Label x={475} y={212} anchor="middle" size={13} weight={700} color={C.ink}>
          {`${fmt(Tnow, 0)} °C`}
        </Label>
        <Label x={475} y={232} anchor="middle" size={11} color={C.dim}>
          {th ? sNow.th.split(' ')[0] : sNow.en.split(' ').slice(0, 2).join(' ')}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 19 · Conduction through a slab (single or two layers) ───────────────

const CONDUCTORS = {
  cu: { k: 400, th: 'ทองแดง', en: 'Copper' },
  al: { k: 205, th: 'อะลูมิเนียม', en: 'Aluminium' },
  glass: { k: 0.84, th: 'แก้ว', en: 'Glass' },
  wood: { k: 0.12, th: 'ไม้', en: 'Wood' },
} as const;
type CondKey = keyof typeof CONDUCTORS;

function ConductionFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<'one' | 'two'>(params?.two ? 'two' : 'one');
  const [mat, setMat] = useState<CondKey>(params?.mat === 0 ? 'cu' : params?.mat === 1 ? 'al' : params?.mat === 3 ? 'wood' : 'glass');
  const [A, setA] = useState(params?.A ?? 1.5);
  const [Lmm, setLmm] = useState(params?.L ?? 5);
  const [dT, setDT] = useState(params?.dT ?? 20);
  const [k1, setK1] = useState(params?.k1 ?? 0.8);
  const [k2, setK2] = useState(params?.k2 ?? 0.04);
  const anim = useAnim({ loop: true, duration: 1000 });

  const L = Lmm / 1000;
  const kOne = CONDUCTORS[mat].k;
  // two layers: each Lmm thick
  const R1 = L / k1;
  const R2 = L / k2;
  const H = mode === 'one' ? (kOne * A * dT) / L : (A * dT) / (R1 + R2);
  const Tj = dT - (H * R1) / A;
  const sx = 170;
  const sw = 200;
  const sy = 50;
  const sh = 170;
  const flow = clamp(Math.log10(Math.max(H, 1)) / 7, 0.05, 1);
  const pkts = Array.from({ length: 10 }, (_, i) => ({
    x: sx + ((i / 10 + anim.t * (0.08 + 0.5 * flow)) % 1) * sw,
    y: sy + 20 + ((i * 37) % (sh - 40)),
  }));
  const Th = dT;
  const yT = (T: number) => sy + sh - 10 - (T / Math.max(dT, 1)) * (sh - 40);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'การนำความร้อน H = kAΔT/L · ความต้านทานความร้อน R = L/k ต่ออนุกรมบวกกัน', en: 'Conduction H = kAΔT/L · thermal resistance R = L/k adds in series' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label="layers"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'one', label: th ? 'ชั้นเดียว' : 'One slab' },
              { value: 'two', label: th ? 'สองชั้นอนุกรม' : 'Two layers in series' },
            ]}
          />
          {mode === 'one' ? (
            <Toggle label="material" value={mat} onChange={setMat} options={(Object.keys(CONDUCTORS) as CondKey[]).map((x) => ({ value: x, label: th ? CONDUCTORS[x].th : CONDUCTORS[x].en }))} />
          ) : (
            <span />
          )}
          <Slider label={th ? 'พื้นที่ A' : 'Area A'} value={A} min={0.1} max={3} step={0.1} unit="m²" onChange={setA} digits={1} />
          <Slider label={th ? (mode === 'one' ? 'ความหนา L' : 'ความหนาแต่ละชั้น L') : mode === 'one' ? 'Thickness L' : 'Each layer thickness L'} value={Lmm} min={1} max={50} step={1} unit="mm" onChange={setLmm} />
          <Slider label={th ? 'ผลต่างอุณหภูมิ ΔT' : 'Temperature difference ΔT'} value={dT} min={1} max={60} step={1} unit="°C" onChange={setDT} />
          {mode === 'two' && (
            <>
              <Slider label={th ? 'k ชั้นร้อน (k₁)' : 'k of hot-side layer (k₁)'} value={k1} min={0.02} max={2} step={0.02} unit="W/(m·K)" onChange={setK1} />
              <Slider label={th ? 'k ชั้นเย็น (k₂)' : 'k of cold-side layer (k₂)'} value={k2} min={0.02} max={2} step={0.02} unit="W/(m·K)" onChange={setK2} />
            </>
          )}
        </>
      }
      readout={
        <Readout
          rows={
            mode === 'one'
              ? [
                  { label: 'k', value: `${fmt(kOne, 2)} W/(m·K)` },
                  { label: 'ΔT/L', value: `${fmt(dT / L, 0)} K/m` },
                  { label: 'R = L/k', value: `${sci(L / kOne, 2)} m²·K/W` },
                  { label: 'H = kAΔT/L', value: `${sci(H, 3)} W`, strong: true, color: C.warm },
                ]
              : [
                  { label: 'R₁ = L/k₁', value: `${sci(R1, 3)} m²·K/W` },
                  { label: 'R₂ = L/k₂', value: `${sci(R2, 3)} m²·K/W` },
                  { label: 'R = R₁ + R₂', value: `${sci(R1 + R2, 3)} m²·K/W` },
                  { label: 'H = AΔT/R', value: `${sci(H, 3)} W`, strong: true, color: C.warm },
                  { label: th ? 'T รอยต่อ (ด้านเย็น = 0)' : 'T junction (cold face = 0)', value: `${fmt(Tj, 1)} °C` },
                ]
          }
        />
      }
    >
      <Stage w={560} h={270} label={th ? 'ความร้อนไหลผ่านแผ่นวัสดุจากด้านร้อนไปด้านเย็น' : 'Heat flowing through a slab from the hot face to the cold face'}>
        <rect x={40} y={sy} width={120} height={sh} fill={heatColor(0.9)} opacity={0.18} />
        <rect x={380} y={sy} width={130} height={sh} fill={heatColor(0.05)} opacity={0.18} />
        <Label x={100} y={sy - 10} anchor="middle" size={12} weight={600} color={C.red}>
          {th ? `ร้อน ${fmt(Th, 0)} °C` : `hot ${fmt(Th, 0)} °C`}
        </Label>
        <Label x={445} y={sy - 10} anchor="middle" size={12} weight={600} color={C.accent}>
          {th ? 'เย็น 0 °C' : 'cold 0 °C'}
        </Label>
        {mode === 'one' ? (
          <rect x={sx} y={sy} width={sw} height={sh} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
        ) : (
          <g>
            <rect x={sx} y={sy} width={sw / 2} height={sh} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
            <rect x={sx + sw / 2} y={sy} width={sw / 2} height={sh} fill={C.grid} stroke={C.ink} strokeWidth={1.5} />
            <Label x={sx + sw / 4} y={sy + sh + 16} anchor="middle" size={11} color={C.dim}>
              k₁
            </Label>
            <Label x={sx + (3 * sw) / 4} y={sy + sh + 16} anchor="middle" size={11} color={C.dim}>
              k₂
            </Label>
          </g>
        )}
        {pkts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={4} fill={C.warm} opacity={0.85} />
        ))}
        <path
          d={linePath(mode === 'one' ? [[sx, yT(Th)], [sx + sw, yT(0)]] : [[sx, yT(Th)], [sx + sw / 2, yT(Tj)], [sx + sw, yT(0)]])}
          fill="none"
          stroke={C.red}
          strokeWidth={2.5}
        />
        <Label x={sx + sw / 2} y={sy + sh + 34} anchor="middle" size={11} color={C.red}>
          {th ? 'เส้นแดง = อุณหภูมิในเนื้อวัสดุ (ชันที่ k ต่ำ)' : 'red line = temperature inside (steep where k is low)'}
        </Label>
        <Vec x1={395} y1={135} x2={500} y2={135} color={C.warm} width={4} label="H" labelDy={-8} />
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 19 · Radiation: P = eσAT⁴ ───────────────────────────────────────────

function RadiationFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [Tc, setTc] = useState(params?.T ?? 327);
  const [Te, setTe] = useState(params?.Te ?? 27);
  const [e, setE] = useState(params?.e ?? 1);
  const [A, setA] = useState(params?.A ?? 0.5);
  const anim = useAnim({ loop: true, duration: 1000 });
  const T = Tc + K0;
  const TeK = Te + K0;
  const Pout = e * SIGMA * A * T ** 4;
  const Pin = e * SIGMA * A * TeK ** 4;
  const net = Pout - Pin;
  const glow = clamp((T - 700) / 1100, 0, 1);
  const body = glow > 0 ? `rgb(${Math.round(lerp(150, 255, glow))},${Math.round(lerp(30, 240, glow))},${Math.round(lerp(20, 200, glow))})` : '#5b6577';
  const len = 15 + 55 * clamp(Math.log10(Math.max(Pout, 1)) / 6, 0, 1);
  const waves = Array.from({ length: 8 }, (_, i) => {
    const ang = (i / 8) * 2 * Math.PI;
    const ph = (anim.t * 30) % 20;
    const pts: [number, number][] = [];
    for (let s = 0; s <= len; s += 3) {
      const rr = 58 + s;
      const off = 4 * Math.sin((s - ph) / 3);
      pts.push([150 + rr * Math.cos(ang) - off * Math.sin(ang), 135 + rr * Math.sin(ang) + off * Math.cos(ang)]);
    }
    return pts;
  });
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'การแผ่รังสี (สเตฟาน–โบลต์ซมันน์): กำลังแปรตาม T⁴ ของอุณหภูมิเคลวิน', en: 'Radiation (Stefan–Boltzmann): power goes as T⁴ in kelvin' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'อุณหภูมิวัตถุ T' : 'Object temperature T'} value={Tc} min={-50} max={1500} step={10} unit="°C" onChange={setTc} />
          <Slider label={th ? 'อุณหภูมิสิ่งแวดล้อม Tₑ' : 'Surroundings Tₑ'} value={Te} min={-50} max={60} step={1} unit="°C" onChange={setTe} />
          <Slider label={th ? 'สภาพเปล่งรังสี e' : 'Emissivity e'} value={e} min={0.05} max={1} step={0.05} onChange={setE} />
          <Slider label={th ? 'พื้นที่ผิว A' : 'Surface area A'} value={A} min={0.1} max={2} step={0.1} unit="m²" onChange={setA} digits={1} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'T', value: `${fmt(T, 2)} K` },
            { label: 'P = eσAT⁴', value: `${sci(Pout, 3)} W`, color: C.warm },
            { label: th ? 'eσATₑ⁴ (ดูดกลืน)' : 'eσATₑ⁴ (absorbed)', value: `${sci(Pin, 3)} W`, color: C.accent },
            { label: 'P_net = eσA(T⁴ − Tₑ⁴)', value: `${sci(net, 3)} W`, strong: true, color: net >= 0 ? C.warm : C.accent },
          ]}
        />
      }
    >
      <Stage w={560} h={270} label={th ? 'วัตถุร้อนแผ่รังสีออกทุกทิศ' : 'A hot object radiating in all directions'}>
        {waves.map((w, i) => (
          <path key={i} d={linePath(w)} fill="none" stroke={C.warm} strokeWidth={2} opacity={0.8} />
        ))}
        <circle cx={150} cy={135} r={52} fill={body} stroke={C.ink} strokeWidth={1.5} />
        <Label x={150} y={140} anchor="middle" size={13} weight={700} color={glow > 0.5 ? C.ink : C.paper}>
          {`${fmt(Tc, 0)} °C`}
        </Label>
        <Label x={330} y={50} size={12} weight={600} color={C.ink}>
          {th ? 'T⁴ เทียบกับที่ 300 K' : 'T⁴ compared with 300 K'}
        </Label>
        {[300, 600, 900, 1200].map((Tk, i) => {
          const ratio = (Tk / 300) ** 4;
          const w = clamp((Math.log10(ratio) / Math.log10(256)) * 130, 3, 130);
          return (
            <g key={Tk}>
              <Label x={330} y={78 + i * 30} size={11} color={C.dim}>
                {`${Tk} K`}
              </Label>
              <rect x={380} y={67 + i * 30} width={w} height={14} rx={3} fill={C.amber} />
              <Label x={385 + w} y={78 + i * 30} size={11} color={C.ink}>
                {`×${fmt(ratio, 0)}`}
              </Label>
            </g>
          );
        })}
        <Label x={330} y={210} size={11} color={C.dim}>
          {th ? 'T เป็น 2 เท่า → กำลัง 16 เท่า (แถบสเกล log)' : 'Double T → 16 times the power (log-scale bars)'}
        </Label>
        <Label x={330} y={230} size={11} color={C.dim}>
          {th ? 'ตัวดูดกลืนที่ดี = ตัวแผ่รังสีที่ดี' : 'A good absorber is a good emitter'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 20 · P–V diagram: four processes, work = area ───────────────────────

type Proc = 'isobaric' | 'isochoric' | 'isothermal' | 'adiabatic';

function PVFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const procs: Proc[] = ['isobaric', 'isochoric', 'isothermal', 'adiabatic'];
  const [proc, setProc] = useState<Proc>(procs[params?.proc ?? 0] ?? 'isobaric');
  const [mono, setMono] = useState<'mono' | 'di'>(params?.di ? 'di' : 'mono');
  const [r, setR] = useState(params?.r ?? 2);
  const anim = useAnim({ duration: 3 });
  const { reset } = anim;
  useEffect(() => reset(), [proc, mono, r, reset]);

  const n = 1;
  const T1 = 300;
  const V1 = 0.01; // m³ = 10 L
  const P1 = (n * R * T1) / V1;
  const gam = mono === 'mono' ? 5 / 3 : 7 / 5;
  const Cv = R / (gam - 1);
  const Pof = (V: number) => (proc === 'isobaric' ? P1 : proc === 'isothermal' ? (P1 * V1) / V : P1 * (V1 / V) ** gam);
  let V2 = V1 * r;
  let P2 = Pof(V2);
  if (proc === 'isochoric') {
    V2 = V1;
    P2 = P1 * r;
  }
  const T2 = (P2 * V2) / (n * R);
  const W = proc === 'isobaric' ? P1 * (V2 - V1) : proc === 'isochoric' ? 0 : proc === 'isothermal' ? n * R * T1 * Math.log(V2 / V1) : (P1 * V1 - P2 * V2) / (gam - 1);
  // exact zeros where the first law says so (avoids "−0.00 kJ" from rounding)
  const dU = proc === 'isothermal' ? 0 : n * Cv * (T2 - T1);
  const Q = proc === 'adiabatic' ? 0 : dU + W;

  const gx = 60;
  const gy = 25;
  const gw = 300;
  const gh = 210;
  const VX = (V: number) => gx + (V / 0.032) * gw;
  const PY = (P: number) => gy + gh - (P / 820000) * gh;
  const path: [number, number][] = [];
  const N = 60;
  for (let i = 0; i <= N; i++) {
    if (proc === 'isochoric') path.push([VX(V1), PY(P1 + ((P2 - P1) * i) / N)]);
    else {
      const V = V1 + ((V2 - V1) * i) / N;
      path.push([VX(V), PY(Pof(V))]);
    }
  }
  const area = proc === 'isochoric' ? '' : `${linePath(path)} L ${VX(V2).toFixed(1)} ${PY(0).toFixed(1)} L ${VX(V1).toFixed(1)} ${PY(0).toFixed(1)} Z`;
  const iso: [number, number][] = [];
  for (let V = 0.004; V <= 0.032; V += 0.0005) iso.push([VX(V), PY((P1 * V1) / V)]);
  const k = Math.round(clamp(anim.t / 2.5, 0, 1) * N);
  const dot = path[k];
  const names: Record<Proc, { th: string; en: string }> = {
    isobaric: { th: 'ความดันคงที่', en: 'Isobaric' },
    isochoric: { th: 'ปริมาตรคงที่', en: 'Isochoric' },
    isothermal: { th: 'อุณหภูมิคงที่', en: 'Isothermal' },
    adiabatic: { th: 'อะเดียแบติก', en: 'Adiabatic' },
  };
  const kj = (x: number) => `${fmt(x / 1000, 2)} kJ`;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กฎข้อที่หนึ่ง Q = ΔU + W · งานที่แก๊สทำ = พื้นที่ใต้เส้นบนกราฟ P–V', en: 'First law Q = ΔU + W · work by the gas = area under the P–V path' }}
      anim={anim}
      controls={
        <>
          <Toggle label="process" value={proc} onChange={setProc} options={procs.map((p) => ({ value: p, label: th ? names[p].th : names[p].en }))} />
          <Toggle
            label="gas"
            value={mono}
            onChange={setMono}
            options={[
              { value: 'mono', label: th ? 'อะตอมเดี่ยว γ = 1.67' : 'Monatomic γ = 1.67' },
              { value: 'di', label: th ? 'อะตอมคู่ γ = 1.40' : 'Diatomic γ = 1.40' },
            ]}
          />
          <Slider
            label={proc === 'isochoric' ? (th ? 'P₂/P₁ (= T₂/T₁)' : 'P₂/P₁ (= T₂/T₁)') : th ? 'V₂/V₁ (>1 ขยาย, <1 อัด)' : 'V₂/V₁ (>1 expand, <1 compress)'}
            value={r}
            min={0.5}
            max={3}
            step={0.1}
            onChange={setR}
            digits={1}
          />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'เริ่ม (1 mol)' : 'start (1 mol)', value: `${fmt(P1 / 1000, 0)} kPa, 10 L, 300 K` },
            { label: th ? 'จบ' : 'end', value: `${fmt(P2 / 1000, 0)} kPa, ${fmt(V2 * 1000, 1)} L, ${fmt(T2, 0)} K` },
            { label: th ? 'W (งานที่แก๊สทำ)' : 'W (by gas)', value: kj(W), color: C.accent },
            { label: 'ΔU = nC_vΔT', value: kj(dU), color: C.violet },
            { label: 'Q = ΔU + W', value: kj(Q), strong: true, color: C.warm },
          ]}
        />
      }
    >
      <Stage w={560} h={270} label={th ? 'กราฟความดันกับปริมาตร' : 'Pressure–volume diagram'}>
        <Axes x={gx} y={gy} w={gw} h={gh} xLabel="V" yLabel="P" />
        <path d={linePath(iso)} fill="none" stroke={C.faint} strokeWidth={1.5} strokeDasharray="5 4" />
        {area && <path d={area} fill={W >= 0 ? C.accent : C.red} opacity={0.15} />}
        <path d={linePath(path)} fill="none" stroke={C.accent} strokeWidth={3} />
        <circle cx={VX(V1)} cy={PY(P1)} r={5} fill={C.ink} />
        <Label x={VX(V1) - 8} y={PY(P1) - 8} anchor="end" size={12} weight={700}>
          1
        </Label>
        <circle cx={path[N][0]} cy={path[N][1]} r={5} fill={C.ink} />
        <Label x={path[N][0] + 8} y={path[N][1] - 8} size={12} weight={700}>
          2
        </Label>
        {dot && <circle cx={dot[0]} cy={dot[1]} r={7} fill={C.warm} stroke={C.ink} />}
        <Label x={380} y={50} size={13} weight={700} color={C.ink}>
          {th ? names[proc].th : names[proc].en}
        </Label>
        <Label x={380} y={72} size={11} color={C.dim}>
          {proc === 'isobaric' ? 'W = PΔV' : proc === 'isochoric' ? 'W = 0 → Q = ΔU' : proc === 'isothermal' ? 'ΔU = 0 → Q = W' : 'Q = 0 → ΔU = −W'}
        </Label>
        <Label x={380} y={90} size={11} color={C.dim}>
          {proc === 'isobaric' ? 'Q = ΔU + PΔV' : proc === 'isochoric' ? '' : proc === 'isothermal' ? 'W = nRT ln(V₂/V₁)' : 'TV^(γ−1) = const'}
        </Label>
        <Label x={380} y={108} size={11} color={C.dim}>
          {proc === 'adiabatic' ? 'PV^γ = const' : proc === 'isothermal' ? 'PV = const' : proc === 'isobaric' ? 'V/T = const' : 'P/T = const'}
        </Label>
        <Label x={380} y={136} size={11} color={C.dim}>
          {th ? 'เส้นประ = ไอโซเทอร์ม 300 K' : 'dashed = 300 K isotherm'}
        </Label>
        <Label x={380} y={156} size={11} color={C.dim}>
          {th ? 'พื้นที่แรเงา = |W|' : 'shaded area = |W|'}
        </Label>
        <Label x={380} y={176} size={11} color={C.dim}>
          {th ? 'สีแดง = แก๊สถูกอัด (W < 0)' : 'red = gas compressed (W < 0)'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 20–21 · Heat engine energy flow and the Carnot limit ───────────────

function EngineFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [Th, setTh] = useState(params?.Th ?? 527);
  const [Tc, setTc] = useState(params?.Tc ?? 27);
  const [frac, setFrac] = useState(params?.frac ?? 60);
  const anim = useAnim({ loop: true, duration: 1000 });
  const ThK = Th + K0;
  const TcK = Tc + K0;
  const eC = 1 - TcK / ThK;
  const e = (eC * frac) / 100;
  const Qh = 100; // kJ per cycle
  const W = e * Qh;
  const Qc = Qh - W;
  const dS = (-Qh / ThK + Qc / TcK) * 1000; // J/K per cycle
  const wQh = 30;
  const wW = Math.max(2, (W / Qh) * wQh);
  const wQc = Math.max(2, (Qc / Qh) * wQh);
  const flowDots = (x1: number, y1: number, x2: number, y2: number, nDots: number, key: string) =>
    Array.from({ length: nDots }, (_, i) => {
      const f = (i / nDots + anim.t * 0.4) % 1;
      return <circle key={`${key}${i}`} cx={lerp(x1, x2, f)} cy={lerp(y1, y2, f)} r={3} fill={C.paper} />;
    });
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'เครื่องยนต์ความร้อน: Q_h = W + Q_c · ประสิทธิภาพไม่เกินคาร์โนต์ 1 − T_c/T_h', en: 'Heat engine: Q_h = W + Q_c · efficiency can never beat Carnot, 1 − T_c/T_h' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'แหล่งร้อน T_h' : 'Hot reservoir T_h'} value={Th} min={100} max={1500} step={10} unit="°C" onChange={setTh} />
          <Slider label={th ? 'แหล่งเย็น T_c' : 'Cold reservoir T_c'} value={Tc} min={-50} max={90} step={1} unit="°C" onChange={setTc} />
          <Slider label={th ? 'เครื่องจริงได้กี่ % ของคาร์โนต์' : 'Real engine as % of Carnot'} value={frac} min={10} max={100} step={5} unit="%" onChange={setFrac} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'e_Carnot = 1 − T_c/T_h', value: `${fmt(eC * 100, 1)} %` },
            { label: 'e = W/Q_h', value: `${fmt(e * 100, 1)} %`, strong: true, color: C.green },
            { label: 'Q_h / W / Q_c', value: `${fmt(Qh, 0)} / ${fmt(W, 1)} / ${fmt(Qc, 1)} kJ` },
            { label: 'ΔS = −Q_h/T_h + Q_c/T_c', value: `${fmt(dS, 1)} J/K`, color: dS > 0.05 ? C.warm : C.dim },
          ]}
        />
      }
    >
      <Stage w={560} h={270} label={th ? 'แผนภาพการไหลของพลังงานในเครื่องยนต์ความร้อน' : 'Energy flow through a heat engine'}>
        <rect x={110} y={14} width={220} height={40} rx={8} fill={C.red} opacity={0.85} />
        <Label x={220} y={39} anchor="middle" size={13} weight={700} color={C.paper}>
          {th ? `แหล่งร้อน ${fmt(Th, 0)} °C (${fmt(ThK, 0)} K)` : `hot ${fmt(Th, 0)} °C (${fmt(ThK, 0)} K)`}
        </Label>
        <rect x={110} y={216} width={220} height={40} rx={8} fill={C.accent} opacity={0.85} />
        <Label x={220} y={241} anchor="middle" size={13} weight={700} color={C.paper}>
          {th ? `แหล่งเย็น ${fmt(Tc, 0)} °C (${fmt(TcK, 0)} K)` : `cold ${fmt(Tc, 0)} °C (${fmt(TcK, 0)} K)`}
        </Label>
        <line x1={220} y1={54} x2={220} y2={110} stroke={C.red} strokeWidth={wQh} />
        <line x1={220} y1={160} x2={220} y2={216} stroke={C.accent} strokeWidth={wQc} />
        <line x1={250} y1={135} x2={420} y2={135} stroke={C.green} strokeWidth={wW} />
        <path d={`M 420 ${135 - wW / 2 - 8} L 445 135 L 420 ${135 + wW / 2 + 8} Z`} fill={C.green} />
        {flowDots(220, 56, 220, 108, 4, 'h')}
        {flowDots(220, 162, 220, 214, 4, 'c')}
        {W > 1 && flowDots(252, 135, 418, 135, 6, 'w')}
        <circle cx={220} cy={135} r={30} fill={C.paper} stroke={C.ink} strokeWidth={2} />
        <Label x={220} y={140} anchor="middle" size={12} weight={700}>
          {th ? 'เครื่องยนต์' : 'engine'}
        </Label>
        <Label x={236} y={88} size={12} weight={600} color={C.red}>
          {`Q_h = ${fmt(Qh, 0)} kJ`}
        </Label>
        <Label x={236 + wQc / 2} y={196} size={12} weight={600} color={C.accent}>
          {`Q_c = ${fmt(Qc, 1)} kJ`}
        </Label>
        <Label x={455} y={140} size={12} weight={600} color={C.green}>
          {`W = ${fmt(W, 1)} kJ`}
        </Label>
        <Label x={20} y={130} size={11} color={C.dim}>
          {th ? 'ใช้เคลวินเสมอ' : 'kelvin only'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 21 · Microstates of coins: S = k_B ln Ω ─────────────────────────────

const choose = (n: number, k: number) => {
  let c = 1;
  for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
  return Math.round(c);
};

function MicrostatesFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [N, setN] = useState(params?.N ?? 6);
  const anim = useAnim({ loop: true, duration: 1000 });
  const { reset } = anim;
  useEffect(() => reset(), [N, reset]);
  const step = Math.floor(anim.t / 0.7);
  const coinsAt = (s: number) => Array.from({ length: N }, (_, i) => (s === 0 ? true : rand(s * 131 + i * 17 + N) < 0.5));
  const coins = coinsAt(step);
  const heads = coins.filter(Boolean).length;
  const counts = Array.from({ length: N + 1 }, () => 0);
  const shown = Math.min(step, 400);
  for (let s = 1; s <= shown; s++) counts[coinsAt(s).filter(Boolean).length] += 1;
  const omega = choose(N, heads);
  const S = KB * Math.log(omega);
  const maxOmega = choose(N, Math.floor(N / 2));
  const total = 2 ** N;
  const hx = 50;
  const hy = 95;
  const hw = 460;
  const hh = 140;
  const bw = hw / (N + 1);
  const maxCount = Math.max(1, ...counts);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'เอนโทรปี S = k_B ln Ω: สถานะที่เกิดได้หลายวิธีที่สุดคือสถานะที่น่าจะเป็นที่สุด', en: 'Entropy S = k_B ln Ω: the state with the most ways is the most probable' }}
      anim={anim}
      controls={<Slider label={th ? 'จำนวนเหรียญ N' : 'Number of coins N'} value={N} min={2} max={12} step={1} onChange={setN} />}
      readout={
        <Readout
          rows={[
            { label: th ? 'หัวตอนนี้' : 'heads now', value: `${heads} / ${N}` },
            { label: 'Ω = C(N, heads)', value: `${omega}`, color: C.accent },
            { label: 'S = k_B ln Ω', value: `${sci(S, 2)} J/K`, strong: true },
            { label: th ? 'Ω สูงสุด (ครึ่งหัว)' : 'Ω max (half heads)', value: `${maxOmega} / ${total}` },
            { label: th ? 'P(หัวทั้งหมด) = 1/2ᴺ' : 'P(all heads) = 1/2ᴺ', value: fmt(1 / total, 4) },
          ]}
        />
      }
    >
      <Stage w={560} h={270} label={th ? 'เหรียญที่ถูกเขย่าและกราฟจำนวนวิธี' : 'Shaken coins and the number of ways'}>
        {coins.map((h, i) => {
          const cxp = 280 + (i - (N - 1) / 2) * 38;
          return (
            <g key={i}>
              <circle cx={cxp} cy={42} r={16} fill={h ? C.amber : C.faint} stroke={C.ink} />
              <Label x={cxp} y={47} anchor="middle" size={13} weight={700}>
                {h ? (th ? 'ห' : 'H') : th ? 'ก' : 'T'}
              </Label>
            </g>
          );
        })}
        <line x1={hx} y1={hy + hh} x2={hx + hw} y2={hy + hh} stroke={C.dim} />
        {counts.map((_, k) => {
          const om = choose(N, k);
          const hOm = (om / maxOmega) * hh;
          const hObs = (counts[k] / maxCount) * hh * 0.95;
          const x = hx + k * bw;
          return (
            <g key={k}>
              <rect x={x + bw * 0.12} y={hy + hh - hOm} width={bw * 0.36} height={hOm} fill={k === heads ? C.warm : C.accent} opacity={0.85} />
              <rect x={x + bw * 0.52} y={hy + hh - hObs} width={bw * 0.36} height={hObs} fill={C.green} opacity={0.6} />
              <Label x={x + bw / 2} y={hy + hh + 14} anchor="middle" size={10} color={C.dim}>
                {k}
              </Label>
            </g>
          );
        })}
        <Label x={hx} y={hy - 8} size={11} color={C.accent}>
          {th ? 'น้ำเงิน: Ω (จำนวนวิธี)' : 'blue: Ω (number of ways)'}
        </Label>
        <Label x={hx + 200} y={hy - 8} size={11} color={C.green}>
          {th ? `เขียว: ผลที่ได้จากการเขย่า ${shown} ครั้ง` : `green: results of ${shown} shakes`}
        </Label>
        <Label x={hx + hw} y={hy + hh + 28} anchor="end" size={10} color={C.dim}>
          {th ? 'จำนวนหัว' : 'number of heads'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

export const phyHeatFigures: Record<string, ComponentType<FigureProps>> = {
  'pht-expansion': ExpansionFigure,
  'pht-gas': GasLawFigure,
  'pht-molecules': MoleculesFigure,
  'pht-heating': HeatingCurveFigure,
  'pht-conduction': ConductionFigure,
  'pht-radiation': RadiationFigure,
  'pht-pv': PVFigure,
  'pht-engine': EngineFigure,
  'pht-microstates': MicrostatesFigure,
};
