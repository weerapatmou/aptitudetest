import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import type { FigureProps } from '../types';
import { Axes, C, FigureFrame, Label, Readout, Slider, Stage, Toggle, Vec, fmt, useAnim, type Anim } from './kit';

// Figures for Tang Matter & fluids (Schaum's ch. 12–14); ids start with pfl-.
// g = 9.8 m/s² and water = 1000 kg/m³, as in the lessons.

const G = 9.8;
const RHO_W = 1000;
const P_ATM = 101_325;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
const linePath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
/** 0 → 1 while an ease-in animation runs; 1 when idle (also under reduced motion). */
const prog = (a: Anim, d: number) => (a.playing || (a.t > 0 && a.t < d) ? ease(clamp(a.t / d, 0, 1)) : 1);

const WATER = '#bfdbfe';
const WATER_EDGE = '#60a5fa';
const MERCURY = '#94a3b8';

// ─── Ch. 12 · Three kinds of deformation ─────────────────────────────────────

type Mode = 'tension' | 'bulk' | 'shear';

function DeformFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<Mode>('tension');
  const [F, setF] = useState(10); // kN on a steel rod, A = 1.0 cm², L₀ = 1.0 m
  const [dP, setDP] = useState(50); // MPa on water, B = 2.2 GPa
  const [Fs, setFs] = useState(250); // N on a rubber pad, A = 25 cm², L₀ = 2.0 cm, S = 0.80 MPa
  const anim = useAnim({ duration: 1.4 });
  const { reset } = anim;
  useEffect(() => reset(), [mode, F, dP, Fs, reset]);
  const p = prog(anim, 1.2);

  // tension
  const A = 1.0e-4;
  const Y = 200e9;
  const sigma = (F * 1000) / A;
  const eps = sigma / Y;
  // bulk
  const B = 2.2e9;
  const volStrain = (dP * 1e6) / B;
  // shear
  const As = 25e-4;
  const S = 0.8e6;
  const tau = Fs / As;
  const gamma = tau / S;

  let rows: { label: string; value: string; strong?: boolean; color?: string }[];
  if (mode === 'tension')
    rows = [
      { label: 'σ = F/A', value: `${fmt(sigma / 1e6, 1)} MPa` },
      { label: 'ε = σ/Y', value: fmt(eps * 1000, 3) + ' × 10⁻³' },
      { label: 'ΔL = εL₀', value: `${fmt(eps * 1000, 3)} mm`, strong: true, color: C.accent },
    ];
  else if (mode === 'bulk')
    rows = [
      { label: 'ΔP', value: `${fmt(dP, 0)} MPa` },
      { label: '−ΔV/V₀ = ΔP/B', value: `${fmt(volStrain * 100, 2)} %`, strong: true, color: C.accent },
      { label: 'K = 1/B', value: '4.5 × 10⁻¹⁰ Pa⁻¹' },
    ];
  else
    rows = [
      { label: 'F/A', value: `${fmt(tau / 1000, 1)} kPa` },
      { label: 'γ = (F/A)/S', value: `${fmt(gamma, 3)} rad` },
      { label: 'Δx = γL₀', value: `${fmt(gamma * 20, 2)} mm`, strong: true, color: C.accent },
    ];

  const cx = 280;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'การเปลี่ยนรูปสามแบบ: ดึง (Y) บีบทุกด้าน (B) และเฉือน (S)', en: 'Three kinds of deformation: stretch (Y), squeeze (B) and shear (S)' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label="mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'tension', label: th ? 'ดึง' : 'Tension' },
              { value: 'bulk', label: th ? 'บีบทุกด้าน' : 'Bulk' },
              { value: 'shear', label: th ? 'เฉือน' : 'Shear' },
            ]}
          />
          {mode === 'tension' && <Slider label={th ? 'แรงดึง F (แท่งเหล็ก A = 1 cm², L₀ = 1 m)' : 'Tension F (steel rod, A = 1 cm², L₀ = 1 m)'} value={F} min={0} max={20} step={1} unit="kN" onChange={setF} />}
          {mode === 'bulk' && <Slider label={th ? 'ความดันเพิ่ม ΔP (น้ำ B = 2.2 GPa)' : 'Extra pressure ΔP (water, B = 2.2 GPa)'} value={dP} min={0} max={100} step={5} unit="MPa" onChange={setDP} />}
          {mode === 'shear' && <Slider label={th ? 'แรงเฉือน F (ยาง A = 25 cm², หนา 2 cm)' : 'Shear force F (rubber, A = 25 cm², 2 cm thick)'} value={Fs} min={0} max={500} step={25} unit="N" onChange={setFs} />}
        </>
      }
      readout={<Readout rows={rows} />}
    >
      <Stage w={560} h={260} label={th ? 'การเปลี่ยนรูปของวัตถุ' : 'A deforming body'}>
        {mode === 'tension' &&
          (() => {
            const ext = 40 * (F / 20) * p; // exaggerated
            return (
              <g>
                <rect x={cx - 60} y={20} width={120} height={10} fill={C.dim} />
                <rect x={cx - 15} y={30} width={30} height={120} fill={C.faint} stroke={C.dim} strokeDasharray="4 4" />
                <rect x={cx - 15} y={30} width={30} height={120 + ext} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
                {F > 0 && <Vec x1={cx} y1={150 + ext} x2={cx} y2={150 + ext + 15 + F} color={C.warm} label="F" />}
                <line x1={cx + 40} y1={150} x2={cx + 40} y2={150 + ext} stroke={C.accent} strokeWidth={2} />
                <Label x={cx + 48} y={155 + ext / 2} size={12} color={C.accent}>
                  ΔL
                </Label>
                <Label x={cx - 30} y={95} anchor="end" size={12} color={C.dim}>
                  L₀
                </Label>
                <Label x={540} y={30} anchor="end" size={12} color={C.dim}>
                  {th ? 'ภาพขยายการยืดให้เห็นชัด' : 'stretch exaggerated'}
                </Label>
              </g>
            );
          })()}
        {mode === 'bulk' &&
          (() => {
            const s = 120 * Math.cbrt(1 - 4 * volStrain * p); // shrink exaggerated × 4
            const arrows = [-1, 1];
            return (
              <g>
                <rect x={110} y={20} width={340} height={225} rx={10} fill={WATER} stroke={WATER_EDGE} />
                <rect x={cx - 60} y={132 - 60} width={120} height={120} fill="none" stroke={C.dim} strokeDasharray="4 4" />
                <rect x={cx - s / 2} y={132 - s / 2} width={s} height={s} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
                {dP > 0 &&
                  arrows.map((d) => (
                    <g key={d}>
                      <Vec x1={cx + d * (s / 2 + 45)} y1={132} x2={cx + d * (s / 2 + 4)} y2={132} color={C.warm} />
                      <Vec x1={cx} y1={132 + d * (s / 2 + 45)} x2={cx} y2={132 + d * (s / 2 + 4)} color={C.warm} />
                    </g>
                  ))}
                <Label x={120} y={40} size={12} color={C.dim}>
                  {th ? 'ความดันกระทำตั้งฉากทุกด้าน' : 'pressure acts normal to every face'}
                </Label>
              </g>
            );
          })()}
        {mode === 'shear' &&
          (() => {
            const h = 100;
            const shift = h * gamma * p;
            const x0 = cx - 70;
            const yb = 200;
            return (
              <g>
                <rect x={x0 - 30} y={yb} width={200} height={10} fill={C.dim} />
                <rect x={x0} y={yb - h} width={140} height={h} fill="none" stroke={C.dim} strokeDasharray="4 4" />
                <path d={`M ${x0} ${yb} L ${x0 + 140} ${yb} L ${x0 + 140 + shift} ${yb - h} L ${x0 + shift} ${yb - h} Z`} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
                {Fs > 0 && <Vec x1={x0 + 40 + shift} y1={yb - h - 14} x2={x0 + 100 + shift + Fs / 10} y2={yb - h - 14} color={C.warm} label="F" />}
                {Fs > 0 && <Vec x1={x0 + 100} y1={yb + 22} x2={x0 + 40 - Fs / 10} y2={yb + 22} color={C.warm} label="F" labelDx={-16} labelDy={16} />}
                {shift > 2 && (
                  <path d={`M ${x0} ${yb - 40} A 40 40 0 0 1 ${x0 + 40 * Math.sin(Math.atan(shift / h))} ${yb - 40 * Math.cos(Math.atan(shift / h))}`} fill="none" stroke={C.accent} />
                )}
                <Label x={x0 + 8} y={yb - 46} size={12} color={C.accent}>
                  γ
                </Label>
                <Label x={540} y={30} anchor="end" size={12} color={C.dim}>
                  {th ? 'ปริมาตรคงที่ รูปทรงเปลี่ยน' : 'volume unchanged, shape changes'}
                </Label>
              </g>
            );
          })()}
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 12 · Stress–strain graph of a loaded wire ───────────────────────────

const MATERIALS = [
  { th: 'เหล็กกล้า', en: 'Steel', Y: 200e9, limit: 250e6, ult: 400e6 },
  { th: 'อะลูมิเนียมผสม', en: 'Aluminium alloy', Y: 70e9, limit: 200e6, ult: 300e6 },
  { th: 'ทองแดง', en: 'Copper', Y: 120e9, limit: 70e6, ult: 220e6 },
];

function StressStrainFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [m, setM] = useState(params?.load ?? 60);
  const [d, setD] = useState(params?.diameter ?? 2.0);
  const [L, setL] = useState(params?.length ?? 2.0);
  const [mat, setMat] = useState(String(clamp(Math.round(params?.mat ?? 0), 0, 2)));
  const anim = useAnim({ duration: 1.4 });
  const { reset } = anim;
  useEffect(() => reset(), [m, d, L, mat, reset]);
  const p = prog(anim, 1.2);

  const M = MATERIALS[Number(mat)] ?? MATERIALS[0]!;
  const A = (Math.PI * (d / 1000) ** 2) / 4;
  const sigmaFull = (m * G) / A;
  const sigma = sigmaFull * p;
  const sL = M.limit;
  const sU = M.ult;
  const eL = sL / M.Y;
  const k = 0.0008;
  const broken = sigmaFull >= sU * 0.999;
  const strainAt = (s: number) => (s <= sL ? s / M.Y : eL - k * Math.log(1 - clamp((s - sL) / (sU - sL), 0, 0.999)));
  const eps = strainAt(Math.min(sigma, sU * 0.999));
  const permanent = sigma > sL ? eps - sigma / M.Y : 0;
  const dL = eps * L * 1000; // mm

  // graph
  const gx = 250;
  const gy = 30;
  const gw = 280;
  const gh = 190;
  const xMax = 0.006;
  const yMax = 1.1 * sU;
  const X = (e: number) => gx + (clamp(e, 0, xMax) / xMax) * gw;
  const Yp = (s: number) => gy + gh - (clamp(s, 0, yMax) / yMax) * gh;
  const curve: [number, number][] = [];
  for (let i = 0; i <= 60; i++) {
    const s = (sU * 0.995 * i) / 60;
    const e = strainAt(s);
    if (e > xMax) break;
    curve.push([X(e), Yp(s)]);
  }
  const status = broken
    ? th
      ? 'เกินความเค้นสูงสุด: ลวดขาด!'
      : 'Past the ultimate stress: the wire breaks!'
    : sigmaFull > sL
      ? th
        ? 'เกินขีดจำกัดสภาพยืดหยุ่น: ยืดค้างถาวร'
        : 'Past the elastic limit: permanent stretch'
      : th
        ? 'ในช่วงยืดหยุ่น: ปล่อยแล้วกลับที่เดิม'
        : 'Elastic: springs back when unloaded';
  const col = broken ? C.red : sigmaFull > sL ? C.amber : C.green;
  const wireLen = 120 + Math.min(40, dL * 4);

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กราฟความเค้น–ความเครียดของลวดที่แขวนมวล', en: 'Stress–strain graph of a loaded wire' }}
      anim={anim}
      controls={
        <>
          <Toggle label="material" value={mat} onChange={setMat} options={MATERIALS.map((x, i) => ({ value: String(i), label: th ? x.th : x.en }))} />
          <Slider label={th ? 'มวลที่แขวน m' : 'Hanging mass m'} value={m} min={0} max={200} step={5} unit="kg" onChange={setM} />
          <Slider label={th ? 'เส้นผ่านศูนย์กลางลวด d' : 'Wire diameter d'} value={d} min={1} max={3} step={0.1} unit="mm" onChange={setD} digits={1} />
          <Slider label={th ? 'ความยาวลวด L₀' : 'Wire length L₀'} value={L} min={0.5} max={5} step={0.5} unit="m" onChange={setL} digits={1} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'σ = mg/A', value: `${fmt(sigmaFull / 1e6, 1)} MPa` },
            { label: th ? 'ขีดจำกัด' : 'elastic limit', value: `${fmt(sL / 1e6, 0)} MPa` },
            { label: 'ε', value: broken ? '—' : `${fmt(eps * 1000, 3)} × 10⁻³` },
            { label: 'ΔL = εL₀', value: broken ? '—' : `${fmt(dL, 2)} mm`, strong: true, color: col },
            { label: th ? 'ยืดค้าง' : 'permanent set', value: broken ? '—' : `${fmt(permanent * L * 1000, 2)} mm` },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'ลวดแขวนมวลกับกราฟความเค้น–ความเครียด' : 'Loaded wire and its stress–strain graph'}>
        <rect x={40} y={20} width={140} height={10} fill={C.dim} />
        <line x1={110} y1={30} x2={110} y2={30 + (broken ? 70 : wireLen)} stroke={C.ink} strokeWidth={Math.max(1.5, d * 1.5)} />
        {!broken && m > 0 && <rect x={90} y={30 + wireLen} width={40} height={30} rx={3} fill={C.warm} />}
        {!broken && m > 0 && (
          <Label x={110} y={50 + wireLen} anchor="middle" size={11} color={C.paper} weight={700}>
            {m} kg
          </Label>
        )}
        {broken && (
          <Label x={110} y={150} anchor="middle" size={13} color={C.red} weight={700}>
            ✕
          </Label>
        )}
        <Axes x={gx} y={gy} w={gw} h={gh} xLabel={th ? 'ความเครียด ε' : 'strain ε'} yLabel={th ? 'ความเค้น σ' : 'stress σ'} />
        <path d={linePath(curve)} fill="none" stroke={C.accent} strokeWidth={2.5} />
        <line x1={gx} y1={Yp(sL)} x2={gx + gw} y2={Yp(sL)} stroke={C.red} strokeDasharray="5 4" />
        <Label x={gx + gw - 4} y={Yp(sL) - 5} anchor="end" size={11} color={C.red}>
          {th ? 'ขีดจำกัดสภาพยืดหยุ่น' : 'elastic limit'}
        </Label>
        {permanent > 0 && !broken && <line x1={X(eps)} y1={Yp(sigma)} x2={X(permanent)} y2={Yp(0)} stroke={C.amber} strokeDasharray="4 3" strokeWidth={2} />}
        {!broken && <circle cx={X(eps)} cy={Yp(sigma)} r={6} fill={col} stroke={C.ink} />}
        <Label x={gx + 6} y={gy + gh - 8} size={11} color={C.dim}>
          {th ? 'ความชัน = Y' : 'slope = Y'}
        </Label>
        <Label x={gx + gw} y={gy - 6} anchor="end" size={10} color={C.dim}>
          {th ? 'ช่วงหลังขีดจำกัด: วาดย่อแบบแผนภาพ' : 'beyond the limit: schematic'}
        </Label>
        <Label x={20} y={250} size={12} weight={600} color={col}>
          {status}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 13 · Barometer and altimeter ────────────────────────────────────────

const isaP = (h: number) => P_ATM * (1 - 2.25577e-5 * h) ** 5.25588;

function BarometerFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [alt, setAlt] = useState(params?.alt ?? 0);
  const anim = useAnim({ duration: 6, loop: true });
  const P = isaP(alt);
  const hHg = P / (13600 * G); // m
  const tubeTop = 30;
  const base = 230;
  const pxPerM = 230; // 0.8 m → 184 px
  const colTop = base - hHg * pxPerM;
  const planeY = 220 - (alt / 12000) * 180;
  const planeX = 300 + ((anim.t / 6) * 220) % 220; // nose (+24 px) stays inside the 560 px stage
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'บารอมิเตอร์ปรอท: ความดันอากาศลดลงเมื่อสูงขึ้น', en: 'Mercury barometer: air pressure falls with height' }}
      anim={anim}
      controls={<Slider label={th ? 'ความสูง' : 'Altitude'} value={alt} min={0} max={11000} step={250} unit="m" onChange={setAlt} />}
      readout={
        <Readout
          rows={[
            { label: th ? 'ความสูง (ft)' : 'altitude (ft)', value: fmt(alt / 0.3048, 0) },
            { label: 'P (ISA)', value: `${fmt(P / 100, 1)} hPa`, strong: true, color: C.accent },
            { label: 'P / P₀', value: fmt(P / P_ATM, 3) },
            { label: 'h = P/(ρ_Hg g)', value: `${fmt(hHg * 1000, 0)} mm Hg` },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'บารอมิเตอร์และเครื่องบินที่ความสูงต่าง ๆ' : 'A barometer and an aircraft at altitude'}>
        <rect x={60} y={base - 10} width={120} height={22} rx={4} fill={MERCURY} stroke={C.dim} />
        <rect x={106} y={tubeTop} width={28} height={base - tubeTop + 5} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
        <rect x={108} y={colTop} width={24} height={base - colTop + 5} fill={MERCURY} />
        <Label x={120} y={tubeTop + 16} anchor="middle" size={10} color={C.dim}>
          {th ? 'สุญญากาศ' : 'vacuum'}
        </Label>
        {[0, 20, 40, 60, 80].map((cm) => (
          <g key={cm}>
            <line x1={136} y1={base - (cm / 100) * pxPerM} x2={144} y2={base - (cm / 100) * pxPerM} stroke={C.dim} />
            <Label x={148} y={base - (cm / 100) * pxPerM + 4} size={10} color={C.dim}>
              {cm} cm
            </Label>
          </g>
        ))}
        <Vec x1={84} y1={base - 50} x2={84} y2={base - 14} color={C.warm} label="P_atm" labelDx={-30} labelDy={-42} />
        <line x1={250} y1={230} x2={550} y2={230} stroke={C.dim} strokeWidth={2} />
        <line x1={260} y1={40} x2={260} y2={230} stroke={C.faint} />
        {[0, 4000, 8000, 12000].map((a) => (
          <Label key={a} x={266} y={224 - (a / 12000) * 180} size={10} color={C.dim}>
            {a / 1000} km
          </Label>
        ))}
        <g transform={`translate(${planeX.toFixed(1)} ${planeY.toFixed(1)})`}>
          <path d="M -22 0 L 18 0 L 24 -3 L 18 -5 L -14 -5 L -22 -12 L -26 -12 L -22 -3 Z" fill={C.accent} />
          <path d="M -4 -3 L -12 8 L -6 8 L 6 -3 Z" fill={C.ink} />
        </g>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 13 · Pressure versus depth ──────────────────────────────────────────

const LIQUIDS = [
  { th: 'น้ำจืด', en: 'Water', rho: 1000, color: WATER },
  { th: 'น้ำทะเล', en: 'Seawater', rho: 1030, color: '#a5c8f0' },
  { th: 'น้ำมัน', en: 'Oil', rho: 800, color: '#fde68a' },
  { th: 'ปรอท', en: 'Mercury', rho: 13600, color: '#cbd5e1' },
];

function DepthFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [h, setH] = useState(params?.depth ?? 10);
  const [fl, setFl] = useState(String(clamp(Math.round(params?.fluid ?? 0), 0, 3)));
  const anim = useAnim({ duration: 4, loop: true });
  const L = LIQUIDS[Number(fl)] ?? LIQUIDS[0]!;
  const gauge = L.rho * G * h;
  const abs = P_ATM + gauge;
  const top = 40;
  const depthPx = 180 / 20;
  const gy = top + h * depthPx;
  // graph: x = absolute pressure, y = depth
  const gx = 270;
  const gw = 260;
  const pMax = P_ATM + L.rho * G * 20;
  const PX = (pp: number) => gx + (pp / pMax) * gw;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ความดันเพิ่มเป็นเส้นตรงตามความลึก: P = P_atm + ρgh', en: 'Pressure rises linearly with depth: P = P_atm + ρgh' }}
      anim={anim}
      controls={
        <>
          <Toggle label="fluid" value={fl} onChange={setFl} options={LIQUIDS.map((x, i) => ({ value: String(i), label: th ? x.th : x.en }))} />
          <Slider label={th ? 'ความลึก h' : 'Depth h'} value={h} min={0} max={20} step={0.25} unit="m" onChange={setH} digits={2} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'ρ', value: `${fmt(L.rho, 0)} kg/m³` },
            { label: 'P_gauge = ρgh', value: `${fmt(gauge / 1000, 1)} kPa`, strong: true, color: C.accent },
            { label: 'P_abs = P_atm + ρgh', value: `${fmt(abs / 1000, 1)} kPa` },
            { label: 'P_abs (atm)', value: fmt(abs / P_ATM, 2) },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'ถังของเหลวกับเกจที่ความลึกต่าง ๆ' : 'A tank with a gauge at depth'}>
        <rect x={40} y={top} width={180} height={180} fill={L.color} stroke={C.dim} />
        <line x1={40} y1={top} x2={220} y2={top} stroke={WATER_EDGE} strokeWidth={2} />
        {[0, 5, 10, 15, 20].map((d) => (
          <Label key={d} x={34} y={top + d * depthPx + 4} anchor="end" size={10} color={C.dim}>
            {d} m
          </Label>
        ))}
        {[0, 1, 2, 3, 4].map((i) => {
          const ph = ((anim.t / 4 + i / 5) % 1) * 170;
          return <circle key={i} cx={70 + i * 32} cy={top + 178 - ph} r={2.5} fill={C.paper} opacity={0.8} />;
        })}
        <line x1={130} y1={top} x2={130} y2={gy} stroke={C.accent} strokeDasharray="4 3" />
        <circle cx={130} cy={gy} r={9} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
        <line x1={130} y1={gy} x2={130 + 6 * Math.cos(-1 + (gauge / (L.rho * G * 20)) * 4)} y2={gy + 6 * Math.sin(-1 + (gauge / (L.rho * G * 20)) * 4)} stroke={C.red} strokeWidth={2} />
        <Label x={146} y={gy + 4} size={11} color={C.ink}>
          {`h = ${fmt(h, 2)} m`}
        </Label>
        <Axes x={gx} y={top} w={gw} h={180} xLabel={th ? 'ความดันสัมบูรณ์' : 'absolute pressure'} />
        <Label x={gx + 4} y={top - 8} size={11} color={C.dim}>
          {th ? 'ความลึก ↓' : 'depth ↓'}
        </Label>
        <line x1={PX(P_ATM)} y1={top} x2={PX(pMax)} y2={top + 180} stroke={C.accent} strokeWidth={2.5} />
        <line x1={PX(P_ATM)} y1={top} x2={PX(P_ATM)} y2={top + 180} stroke={C.faint} strokeDasharray="4 4" />
        <Label x={PX(P_ATM) + 4} y={top + 174} size={10} color={C.dim}>
          P_atm
        </Label>
        <circle cx={PX(abs)} cy={gy} r={5} fill={C.warm} stroke={C.ink} />
        <Label x={gx + gw} y={top + 196} anchor="end" size={10} color={C.dim}>
          {fmt(pMax / 1000, 0)} kPa
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 13 · Hydraulic press ────────────────────────────────────────────────

function HydraulicFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [F1, setF1] = useState(params?.f1 ?? 120);
  const [d1, setD1] = useState(params?.d1 ?? 1.0);
  const [d2, setD2] = useState(params?.d2 ?? 4.0);
  const anim = useAnim({ duration: 3.5 });
  const { reset } = anim;
  useEffect(() => reset(), [F1, d1, d2, reset]);
  const p = prog(anim, 3);
  const ratio = (d2 / d1) ** 2;
  const A1 = (Math.PI * (d1 / 100) ** 2) / 4;
  const P = F1 / A1;
  const F2 = F1 * ratio;
  const travel = 60 * p; // small piston px
  const rise = Math.min(travel / ratio, 70);
  const w1 = Math.max(8, d1 * 14);
  const w2 = d2 * 14;
  const x1 = 120;
  const x2 = 360;
  const base = 230;
  const top1 = 70 + travel;
  const top2 = 150 - rise;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'หลักของปาสกาล: ความดันเท่ากัน แรงขยายตามพื้นที่', en: "Pascal's principle: same pressure, force multiplied by area" }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'แรงที่ลูกสูบเล็ก F₁' : 'Force on small piston F₁'} value={F1} min={20} max={300} step={10} unit="N" onChange={setF1} />
          <Slider label={th ? 'เส้นผ่านศูนย์กลางลูกสูบเล็ก d₁' : 'Small piston diameter d₁'} value={d1} min={0.5} max={2} step={0.5} unit="cm" onChange={setD1} digits={1} />
          <Slider label={th ? 'เส้นผ่านศูนย์กลางลูกสูบใหญ่ d₂' : 'Large piston diameter d₂'} value={d2} min={2} max={10} step={0.5} unit="cm" onChange={setD2} digits={1} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'A₂/A₁ = (d₂/d₁)²', value: fmt(ratio, 2) },
            { label: 'P = F₁/A₁', value: `${fmt(P / 1000, 0)} kPa` },
            { label: 'F₂ = F₁·A₂/A₁', value: F2 >= 1000 ? `${fmt(F2 / 1000, 2)} kN` : `${fmt(F2, 1)} N`, strong: true, color: C.accent },
            { label: th ? 'ลูกสูบเล็กลง 10 cm → ใหญ่ขึ้น' : 'small down 10 cm → large up', value: `${fmt(10 / ratio, 2)} cm` },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'เครื่องอัดไฮดรอลิก' : 'A hydraulic press'}>
        <path
          d={`M ${x1 - w1 / 2} 60 L ${x1 - w1 / 2} ${base} L ${x2 + w2 / 2} ${base} L ${x2 + w2 / 2} 60`}
          fill="none"
          stroke={C.ink}
          strokeWidth={2}
        />
        <path
          d={`M ${x1 + w1 / 2} 60 L ${x1 + w1 / 2} ${base - 30} L ${x2 - w2 / 2} ${base - 30} L ${x2 - w2 / 2} 60`}
          fill="none"
          stroke={C.ink}
          strokeWidth={2}
        />
        <path
          d={`M ${x1 - w1 / 2 + 1} ${top1 + 8} L ${x1 + w1 / 2 - 1} ${top1 + 8} L ${x1 + w1 / 2 - 1} ${base - 31} L ${x2 - w2 / 2 + 1} ${base - 31} L ${x2 - w2 / 2 + 1} ${top2 + 8} L ${x2 + w2 / 2 - 1} ${top2 + 8} L ${x2 + w2 / 2 - 1} ${base - 1} L ${x1 - w1 / 2 + 1} ${base - 1} Z`}
          fill={WATER}
        />
        <rect x={x1 - w1 / 2} y={top1} width={w1} height={8} fill={C.dim} />
        <rect x={x2 - w2 / 2} y={top2} width={w2} height={8} fill={C.dim} />
        <Vec x1={x1} y1={top1 - 45} x2={x1} y2={top1 - 2} color={C.warm} label="F₁" labelDx={8} labelDy={-20} />
        <Vec x1={x2} y1={top2 - 2} x2={x2} y2={top2 - 2 - clamp(20 + Math.log10(ratio + 1) * 30, 20, 60)} color={C.green} label="F₂" />
        {[160, 220, 280].map((x) => (
          <Label key={x} x={x} y={base - 12} anchor="middle" size={11} color={C.accent}>
            P
          </Label>
        ))}
        <Label x={x1} y={252} anchor="middle" size={11} color={C.dim}>
          A₁
        </Label>
        <Label x={x2} y={252} anchor="middle" size={11} color={C.dim}>
          A₂
        </Label>
        <Label x={540} y={30} anchor="end" size={12} color={C.dim}>
          {th ? 'งาน F₁d₁ = F₂d₂' : 'work F₁d₁ = F₂d₂'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 13 · Archimedes: float or sink ──────────────────────────────────────

function BuoyancyFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [ro, setRo] = useState(params?.rhoObj ?? 650);
  const [rf, setRf] = useState(params?.rhoFluid ?? 1000);
  const anim = useAnim({ duration: 2.5 });
  const { reset } = anim;
  useEffect(() => reset(), [ro, rf, reset]);
  const p = prog(anim, 2.2);
  const V = 1.0e-3; // 1.0 L block, 10 cm cube
  const W = ro * V * G;
  const floats = ro < rf;
  const frac = floats ? ro / rf : 1;
  const FB = rf * V * frac * G;
  const T = floats ? 0 : W - FB;
  const side = 70;
  const surf = 110;
  const restTop = floats ? surf - side * (1 - frac) : surf + 50;
  const startTop = 20;
  const blockTop = startTop + (restTop - startTop) * p;
  const cx = 200;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'หลักของอาร์คิมิดีส: แรงลอยตัว = น้ำหนักของไหลที่ถูกแทนที่', en: "Archimedes: buoyant force = weight of fluid displaced" }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความหนาแน่นวัตถุ ρ_o' : 'Object density ρ_o'} value={ro} min={100} max={3000} step={50} unit="kg/m³" onChange={setRo} />
          <Slider label={th ? 'ความหนาแน่นของไหล ρ_f' : 'Fluid density ρ_f'} value={rf} min={600} max={2000} step={25} unit="kg/m³" onChange={setRf} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'W = ρ_o V g (V = 1 L)' : 'W = ρ_o V g (V = 1 L)', value: `${fmt(W, 2)} N` },
            { label: 'F_B = ρ_f V_sub g', value: `${fmt(FB, 2)} N`, color: C.green },
            { label: 'V_sub / V', value: `${fmt(frac * 100, 1)} %`, strong: true, color: C.accent },
            { label: th ? 'ตาชั่งอ่าน T = W − F_B' : 'scale T = W − F_B', value: `${fmt(T, 2)} N` },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'ก้อนวัตถุในของไหล' : 'A block in a fluid'}>
        <rect x={80} y={surf} width={240} height={135} fill={WATER} stroke={C.dim} />
        <line x1={80} y1={surf} x2={320} y2={surf} stroke={WATER_EDGE} strokeWidth={2} />
        {!floats && (
          <g>
            <line x1={cx} y1={8} x2={cx} y2={blockTop} stroke={C.dim} strokeWidth={1.5} />
            <rect x={cx - 16} y={4} width={32} height={14} rx={3} fill={C.paper} stroke={C.ink} />
            <Label x={cx + 24} y={16} size={11} color={C.ink}>
              {fmt(T * p + W * (1 - p), 2)} N
            </Label>
          </g>
        )}
        <rect x={cx - side / 2} y={blockTop} width={side} height={side} fill={ro > 2000 ? '#94a3b8' : '#d6a86b'} stroke={C.ink} strokeWidth={1.5} />
        <Vec x1={cx - 14} y1={blockTop + side / 2} x2={cx - 14} y2={blockTop + side / 2 + clamp(W * 2.2, 8, 60)} color={C.red} label="W" labelDx={-22} labelDy={4} />
        {p > 0.5 && <Vec x1={cx + 14} y1={blockTop + side / 2} x2={cx + 14} y2={blockTop + side / 2 - clamp(FB * 2.2, 8, 60)} color={C.green} label="F_B" labelDx={6} labelDy={8} />}
        <Label x={340} y={60} size={13} weight={600} color={floats ? C.green : C.red}>
          {floats ? (th ? 'ลอย: ρ_o < ρ_f' : 'Floats: ρ_o < ρ_f') : ro === rf ? (th ? 'ลอยนิ่งกลางของไหล' : 'Neutral: ρ_o = ρ_f') : th ? 'จม: ρ_o > ρ_f' : 'Sinks: ρ_o > ρ_f'}
        </Label>
        <Label x={340} y={84} size={12} color={C.dim}>
          {floats ? (th ? 'ส่วนที่จม = ρ_o/ρ_f' : 'fraction under = ρ_o/ρ_f') : th ? 'แขวนไว้ด้วยตาชั่งสปริง' : 'held up by a spring scale'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 14 · Poiseuille flow profile ────────────────────────────────────────

function PoiseuilleFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [r, setR] = useState(params?.r ?? 1.0);
  const [dp, setDp] = useState(params?.dp ?? 1.0);
  const [eta, setEta] = useState(params?.eta ?? 1.0);
  const anim = useAnim({ duration: 1000, loop: true });
  const J = (r ** 4 * dp) / eta;
  const vMaxRel = (r ** 2 * dp) / eta; // centre speed ∝ ΔP R²/(4ηL)
  const R = 80 * r * 0.6; // px, r 0.5–1.5 → 24–72
  const cy = 130;
  const x0 = 40;
  const x1 = 400;
  const layers = [-0.8, -0.5, -0.2, 0.2, 0.5, 0.8];
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กฎของปัวซอย: J ∝ R⁴ ΔP / (ηL)', en: "Poiseuille's law: J ∝ R⁴ ΔP / (ηL)" }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'รัศมีท่อ R (เท่าของเดิม)' : 'Pipe radius R (× original)'} value={r} min={0.5} max={1.5} step={0.1} onChange={setR} digits={1} />
          <Slider label={th ? 'ผลต่างความดัน ΔP (เท่า)' : 'Pressure difference ΔP (×)'} value={dp} min={0.5} max={2} step={0.1} onChange={setDp} digits={1} />
          <Slider label={th ? 'ความหนืด η (เท่า)' : 'Viscosity η (×)'} value={eta} min={0.5} max={2} step={0.1} onChange={setEta} digits={1} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'R⁴', value: fmt(r ** 4, 3) },
            { label: 'J / J₀ = R⁴·ΔP/η', value: fmt(J, 3), strong: true, color: C.accent },
            { label: th ? 'ความเร็วกลางท่อ' : 'centre speed', value: `${fmt(vMaxRel, 2)} ×` },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'โปรไฟล์ความเร็วในท่อ' : 'Velocity profile in a pipe'}>
        <rect x={x0} y={cy - R} width={x1 - x0} height={2 * R} fill={WATER} />
        <line x1={x0} y1={cy - R} x2={x1} y2={cy - R} stroke={C.ink} strokeWidth={3} />
        <line x1={x0} y1={cy + R} x2={x1} y2={cy + R} stroke={C.ink} strokeWidth={3} />
        {layers.map((f) => {
          const v = 1 - f * f;
          const speed = v * vMaxRel * 40;
          const x = x0 + ((anim.t * speed + (f + 1) * 57) % (x1 - x0));
          return <circle key={f} cx={x} cy={cy + f * R} r={3} fill={C.accent} />;
        })}
        {[-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map((f) => {
          const len = (1 - f * f) * clamp(vMaxRel, 0, 4.5) * 28;
          return <Vec key={f} x1={430} y1={cy + f * R} x2={430 + len} y2={cy + f * R} color={C.warm} width={2} />;
        })}
        <line x1={430} y1={cy - R} x2={430} y2={cy + R} stroke={C.dim} />
        <Label x={430} y={cy - R - 8} size={11} color={C.dim}>
          v(r)
        </Label>
        <Label x={x0} y={24} size={12} color={C.dim}>
          {th ? 'ติดผนัง v = 0 · กลางท่อเร็วที่สุด' : 'v = 0 at the wall · fastest in the centre'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 14 · Continuity + Bernoulli in a venturi ────────────────────────────

function VenturiFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [v1, setV1] = useState(params?.v1 ?? 2.0);
  const [d1, setD1] = useState(params?.d1 ?? 8);
  const [d2raw, setD2] = useState(params?.d2 ?? 4);
  const anim = useAnim({ duration: 1000, loop: true });
  const d2 = Math.min(d2raw, d1);
  const P1 = 50_000; // gauge, Pa
  const v2 = v1 * (d1 / d2) ** 2;
  const P2raw = P1 + 0.5 * RHO_W * (v1 ** 2 - v2 ** 2);
  const P2 = Math.max(P2raw, -P_ATM);
  const J = (Math.PI * (d1 / 100) ** 2 * v1) / 4;
  const cav = P2raw + P_ATM < 2300;
  const cy = 170;
  const s = 5; // px per cm of diameter
  const h1 = (d1 * s) / 2;
  const h2 = (d2 * s) / 2;
  // pipe outline: wide 40–170, cone 170–230, throat 230–330, cone 330–390, wide 390–520
  const xs = [40, 170, 230, 330, 390, 520];
  const half = (x: number) => {
    if (x <= xs[1]!) return h1;
    if (x <= xs[2]!) return h1 + ((h2 - h1) * (x - xs[1]!)) / (xs[2]! - xs[1]!);
    if (x <= xs[3]!) return h2;
    if (x <= xs[4]!) return h2 + ((h1 - h2) * (x - xs[3]!)) / (xs[4]! - xs[3]!);
    return h1;
  };
  const top = (x: number) => cy - half(x);
  const outline: [number, number][] = xs.map((x) => [x, top(x)]);
  const bottomLine: [number, number][] = xs.map((x) => [x, cy + half(x)]);
  // particles: time to cross each segment with speed ∝ local v (cones use the average)
  const seg = [
    { a: xs[0]!, b: xs[1]!, v: v1 },
    { a: xs[1]!, b: xs[2]!, v: (v1 + v2) / 2 },
    { a: xs[2]!, b: xs[3]!, v: v2 },
    { a: xs[3]!, b: xs[4]!, v: (v1 + v2) / 2 },
    { a: xs[4]!, b: xs[5]!, v: v1 },
  ];
  const k = 30; // px per (m/s) per s
  const times = seg.map((q) => (q.b - q.a) / (q.v * k));
  const total = times.reduce((a, b) => a + b, 0);
  const posAt = (phase: number) => {
    let tt = phase * total;
    for (let i = 0; i < seg.length; i++) {
      const q = seg[i]!;
      const ti = times[i]!;
      if (tt <= ti) return q.a + (q.b - q.a) * (tt / ti);
      tt -= ti;
    }
    return xs[5]!;
  };
  const colH = (P: number) => clamp((P / 50_000) * 70, 0, 110);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ท่อคอคอด: เร็วขึ้นตามความต่อเนื่อง ความดันลดตามแบร์นูลลี', en: 'A venturi: faster by continuity, lower pressure by Bernoulli' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'อัตราเร็วในท่อกว้าง v₁' : 'Speed in the wide pipe v₁'} value={v1} min={0.5} max={4} step={0.1} unit="m/s" onChange={setV1} digits={1} />
          <Slider label={th ? 'เส้นผ่านศูนย์กลางท่อกว้าง d₁' : 'Wide diameter d₁'} value={d1} min={6} max={12} step={1} unit="cm" onChange={setD1} />
          <Slider label={th ? 'เส้นผ่านศูนย์กลางคอคอด d₂' : 'Throat diameter d₂'} value={d2} min={2} max={d1} step={0.5} unit="cm" onChange={setD2} digits={1} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'v₂ = v₁(d₁/d₂)²', value: `${fmt(v2, 2)} m/s` },
            { label: 'J = A₁v₁', value: `${fmt(J * 1000, 2)} L/s` },
            { label: 'P₁ (gauge)', value: `${fmt(P1 / 1000, 1)} kPa` },
            { label: 'P₂ = P₁ + ½ρ(v₁² − v₂²)', value: `${fmt(P2 / 1000, 1)} kPa`, strong: true, color: P2 < 0 ? C.red : C.accent },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'ท่อคอคอดกับหลอดวัดความดัน' : 'A venturi tube with pressure standpipes'}>
        <path d={`${linePath(outline)} L ${xs[5]} ${cy + h1} ${linePath([...bottomLine].reverse()).replace('M', 'L')} Z`} fill={WATER} />
        <path d={linePath(outline)} fill="none" stroke={C.ink} strokeWidth={2.5} />
        <path d={linePath(bottomLine)} fill="none" stroke={C.ink} strokeWidth={2.5} />
        {[
          { x: 105, P: P1, lab: 'P₁' },
          { x: 280, P: P2, lab: 'P₂' },
        ].map((t) => (
          <g key={t.lab}>
            <rect x={t.x - 6} y={top(t.x) - 120} width={12} height={120} fill={C.paper} stroke={C.dim} />
            <rect x={t.x - 5} y={top(t.x) - colH(t.P)} width={10} height={colH(t.P)} fill={WATER_EDGE} />
            <Label x={t.x + 12} y={top(t.x) - 108} size={11} color={C.ink}>
              {t.lab}
            </Label>
          </g>
        ))}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const phase = (anim.t / total + i / 8) % 1;
          const x = posAt(phase);
          return [-0.5, 0, 0.5].map((f) => <circle key={`${i}${f}`} cx={x} cy={cy + f * half(x)} r={2.5} fill={C.accent} />);
        })}
        <Label x={40} y={250} size={12} color={cav ? C.red : C.dim} weight={cav ? 600 : 500}>
          {cav
            ? th
              ? 'ความดันสัมบูรณ์ที่คอคอดเกือบเป็นศูนย์: เกิดโพรงไอ (Cavitation)'
              : 'Throat absolute pressure near zero: cavitation'
            : P2 < 0
              ? th
                ? 'P₂ ต่ำกว่าบรรยากาศ (เกจติดลบ)'
                : 'P₂ is below atmospheric (negative gauge)'
              : th
                ? 'น้ำ ρ = 1000 kg/m³ · ท่อแนวราบ'
                : 'water ρ = 1000 kg/m³ · horizontal pipe'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 14 · Torricelli jet ─────────────────────────────────────────────────

function TorricelliFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [h, setH] = useState(params?.h ?? 1.8);
  const [extra, setExtra] = useState(params?.extra ?? 0);
  const anim = useAnim({ duration: 1000, loop: true });
  const surfaceM = 3.7; // water surface above the ground (m)
  const yHole = surfaceM - h;
  const v = Math.sqrt(2 * G * h + (2 * extra * 1000) / RHO_W);
  const tFall = Math.sqrt((2 * yHole) / G);
  const range = v * tFall;
  const Ahole = 2.0e-4;
  const J = Ahole * v;
  const sc = 42; // px per m
  const ground = 240;
  const tankR = 140;
  const Y = (m: number) => ground - m * sc;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 40; i++) {
    const t = (tFall * i) / 40;
    const x = tankR + v * t * sc;
    if (x > 555) break;
    pts.push([x, Y(yHole - 0.5 * G * t * t)]);
  }
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ทฤษฎีบทของทอร์ริเชลลี: v = √(2gh)', en: "Torricelli's theorem: v = √(2gh)" }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความลึกของรู h' : 'Hole depth h'} value={h} min={0.2} max={3} step={0.1} unit="m" onChange={setH} digits={1} />
          <Slider label={th ? 'ความดันเพิ่มเหนือผิวน้ำ ΔP' : 'Extra pressure on the surface ΔP'} value={extra} min={0} max={50} step={5} unit="kPa" onChange={setExtra} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'v = √(2gh + 2ΔP/ρ)', value: `${fmt(v, 2)} m/s`, strong: true, color: C.accent },
            { label: 'J = A·v (A = 2.0 cm²)', value: `${fmt(J * 1000, 2)} L/s` },
            { label: th ? 'ระยะตกถึงพื้น' : 'range to the ground', value: `${fmt(range, 2)} m` },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'ถังน้ำมีรูพุ่งน้ำออก' : 'A tank with a jet from a hole'}>
        <line x1={10} y1={ground} x2={550} y2={ground} stroke={C.dim} strokeWidth={2} />
        <rect x={40} y={Y(0.5)} width={6} height={0.5 * sc} fill={C.dim} />
        <rect x={tankR - 6} y={Y(0.5)} width={6} height={0.5 * sc} fill={C.dim} />
        <rect x={36} y={Y(surfaceM) - 10} width={tankR - 36} height={(surfaceM - 0.5) * sc + 10} fill="none" stroke={C.ink} strokeWidth={2} />
        <rect x={37} y={Y(surfaceM)} width={tankR - 38} height={(surfaceM - 0.5) * sc} fill={WATER} />
        {extra > 0 && (
          <g>
            <rect x={36} y={Y(surfaceM) - 12} width={tankR - 36} height={4} fill={C.ink} />
            <Label x={88} y={Y(surfaceM) - 18} anchor="middle" size={11} color={C.warm}>
              +{extra} kPa
            </Label>
          </g>
        )}
        <line x1={tankR + 6} y1={Y(surfaceM)} x2={tankR + 6} y2={Y(yHole)} stroke={C.accent} />
        <Label x={tankR + 10} y={(Y(surfaceM) + Y(yHole)) / 2} size={11} color={C.accent}>
          {`h = ${fmt(h, 1)} m`}
        </Label>
        <circle cx={tankR - 1} cy={Y(yHole)} r={3} fill={C.ink} />
        <path d={linePath(pts)} fill="none" stroke={WATER_EDGE} strokeWidth={4} opacity={0.6} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const t = ((anim.t * 0.6 + i / 6) % 1) * tFall;
          const x = tankR + v * t * sc;
          if (x > 555) return null;
          return <circle key={i} cx={x} cy={Y(yHole - 0.5 * G * t * t)} r={3} fill={C.accent} />;
        })}
      </Stage>
    </FigureFrame>
  );
}

export const phyFluidsFigures: Record<string, ComponentType<FigureProps>> = {
  'pfl-deform': DeformFigure,
  'pfl-stress-strain': StressStrainFigure,
  'pfl-barometer': BarometerFigure,
  'pfl-depth': DepthFigure,
  'pfl-hydraulic': HydraulicFigure,
  'pfl-buoyancy': BuoyancyFigure,
  'pfl-poiseuille': PoiseuilleFigure,
  'pfl-venturi': VenturiFigure,
  'pfl-torricelli': TorricelliFigure,
};
