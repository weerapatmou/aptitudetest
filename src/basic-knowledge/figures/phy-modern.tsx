import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import type { FigureProps } from '../types';
import { htmlText } from '../math';
import { Axes, C, FigureFrame, Label, Readout, Slider, Stage, Toggle, Vec, fmt, useAnim } from './kit';

// Figures for Tang Modern physics (Schaum's ch. 41–46, App. A–H); ids start with pmd-.
// Constants used throughout: hc = 1240 eV·nm, h = 6.63 × 10⁻³⁴ J·s,
// mₑ = 9.11 × 10⁻³¹ kg, e = 1.60 × 10⁻¹⁹ C.

const HC = 1240; // eV·nm
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const frac = (x: number) => x - Math.floor(x);
/** Deterministic pseudo-random number in [0, 1) for index i. */
const rnd = (i: number) => frac(Math.abs(Math.sin(i * 12.9898 + 78.233) * 43758.5453));
const linePath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const sup = (n: number | string) => String(n).split('').map((ch) => SUP[ch] ?? ch).join('');

/** Rough colour of light of wavelength λ (nm); UV and IR drawn as violet / dark red. */
function lambdaColor(nm: number) {
  if (nm < 380) return C.violet;
  if (nm < 450) return '#7c3aed';
  if (nm < 495) return '#2563eb';
  if (nm < 570) return '#16a34a';
  if (nm < 590) return '#ca8a04';
  if (nm < 620) return '#ea580c';
  if (nm <= 750) return '#dc2626';
  return '#7f1d1d';
}
function region(nm: number, th: boolean) {
  if (nm < 10) return th ? 'รังสีเอกซ์ (X-ray)' : 'X-ray';
  if (nm < 380) return th ? 'อัลตราไวโอเลต (UV)' : 'ultraviolet (UV)';
  if (nm <= 750) return th ? 'แสงที่ตามองเห็น (visible)' : 'visible';
  return th ? 'อินฟราเรด (IR)' : 'infrared (IR)';
}

// ─── Ch. 41 · Light clock: time dilation and length contraction ─────────────

function LightClockFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [beta, setBeta] = useState(params?.beta ?? 0.6);
  const anim = useAnim({ duration: 3600, loop: true });
  const { reset } = anim;
  useEffect(() => reset(), [beta, reset]);

  const gamma = 1 / Math.sqrt(1 - beta * beta);
  const CP = 150; // photon speed on screen, px/s
  const H = 110; // mirror gap, px
  const top = 78;
  const bot = top + H;
  const T0 = (2 * H) / CP;
  const T = gamma * T0;
  const t = anim.t;
  const tri = (p: number) => {
    const f = frac(p);
    return f < 0.5 ? 2 * f : 2 - 2 * f;
  };
  const restY = bot - H * tri(t / T0);

  const xMin = 250;
  const span = 190; // keeps the clock and its "v = …c" label inside the 560-wide stage
  const v = beta * CP;
  const travel = v * t;
  const laps = v > 0 ? Math.floor(travel / span) : 0;
  const tLap = v > 0 ? (laps * span) / v : 0;
  const cx = xMin + v * (t - tLap);
  const movY = bot - H * tri(t / T);
  const pts: [number, number][] = [];
  for (let i = 0; i <= 60; i++) {
    const tt = tLap + ((t - tLap) * i) / 60;
    pts.push([xMin + v * (tt - tLap), bot - H * tri(tt / T)]);
  }
  const bodyW = 40 / gamma;

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'นาฬิกาแสง (light clock): นาฬิกาที่เคลื่อนที่เดินช้าลง γ เท่า และสั้นลงในทิศการเคลื่อนที่', en: 'Light clock: a moving clock ticks γ times slower and is shorter along its motion' }}
      anim={anim}
      controls={<Slider label={th ? 'อัตราเร็ว v/c' : 'Speed v/c'} value={beta} min={0} max={0.99} step={0.01} onChange={setBeta} />}
      readout={
        <Readout
          rows={[
            { label: 'γ = 1/√(1 − v²/c²)', value: fmt(gamma, 3), strong: true, color: C.accent },
            { label: th ? 'Δt₀ = 1 s (บนยาน)' : 'Δt₀ = 1 s (on board)', value: `Δt = ${fmt(gamma, 3)} s` },
            { label: th ? 'L₀ = 100 m → L = L₀/γ' : 'L₀ = 100 m → L = L₀/γ', value: `${fmt(100 / gamma, 1)} m` },
            { label: 'KE/(mc²) = γ − 1', value: fmt(gamma - 1, 3) },
            { label: th ? 'ติ๊ก: นิ่ง / เคลื่อนที่' : 'ticks: rest / moving', value: `${Math.floor(t / T0)} / ${Math.floor(t / T)}` },
          ]}
        />
      }
    >
      <Stage w={560} h={250} label={th ? 'นาฬิกาแสงสองเรือน เรือนหนึ่งนิ่ง อีกเรือนเคลื่อนที่' : 'Two light clocks, one at rest and one moving'}>
        <Label x={95} y={30} anchor="middle" size={12} weight={600}>
          {th ? 'นาฬิกานิ่ง (เวลาแท้ Δt₀)' : 'Clock at rest (proper time Δt₀)'}
        </Label>
        <line x1={70} y1={top - 6} x2={120} y2={top - 6} stroke={C.ink} strokeWidth={4} />
        <line x1={70} y1={bot + 6} x2={120} y2={bot + 6} stroke={C.ink} strokeWidth={4} />
        <line x1={95} y1={top} x2={95} y2={bot} stroke={C.faint} strokeDasharray="4 4" />
        <circle cx={95} cy={restY} r={6} fill={C.amber} />

        <Label x={380} y={30} anchor="middle" size={12} weight={600}>
          {th ? 'นาฬิกาที่เคลื่อนที่ เมื่อมองจากพื้น' : 'Moving clock, seen from the ground'}
        </Label>
        <path d={linePath(pts)} fill="none" stroke={C.amber} strokeWidth={1.5} strokeDasharray="5 4" />
        <line x1={cx - bodyW / 2} y1={top - 6} x2={cx + bodyW / 2} y2={top - 6} stroke={C.ink} strokeWidth={4} />
        <line x1={cx - bodyW / 2} y1={bot + 6} x2={cx + bodyW / 2} y2={bot + 6} stroke={C.ink} strokeWidth={4} />
        <circle cx={cx} cy={movY} r={6} fill={C.amber} />
        {beta > 0 && <Vec x1={cx - 20} y1={bot + 26} x2={cx + 24} y2={bot + 26} color={C.accent} width={2} label={`v = ${fmt(beta, 2)}c`} labelDy={4} />}
        <Label x={20} y={238} size={11} color={C.dim}>
          {th
            ? 'แสงในนาฬิกาที่เคลื่อนที่ต้องวิ่งเส้นทแยงที่ยาวกว่า ด้วยอัตราเร็ว c เท่าเดิม หนึ่งติ๊กจึงนานขึ้น'
            : 'In the moving clock the light runs a longer diagonal at the same speed c, so each tick takes longer'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 42 · Photoelectric effect ───────────────────────────────────────────

const METALS = [
  { th: 'โซเดียม (Na) φ = 2.3 eV', en: 'Sodium (Na) φ = 2.3 eV', phi: 2.3 },
  { th: 'ทองแดง (Cu) φ = 4.4 eV', en: 'Copper (Cu) φ = 4.4 eV', phi: 4.4 },
  { th: 'นิกเกิล (Ni) φ = 5.0 eV', en: 'Nickel (Ni) φ = 5.0 eV', phi: 5.0 },
];

function PhotoelectricFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [lam, setLam] = useState(params?.lambda ?? 400);
  const [inten, setInten] = useState(params?.intensity ?? 5);
  const [metal, setMetal] = useState(String(params?.metal ?? 0));
  const anim = useAnim({ duration: 3600, loop: true });
  const m = METALS[Number(metal)];
  const E = HC / lam;
  const KE = E - m.phi;
  const emits = KE > 0;
  const lam0 = HC / m.phi;
  const col = lambdaColor(lam);
  const t = anim.t;
  const nPh = inten * 2;
  const plateX = 330;

  const photons = Array.from({ length: nPh }, (_, i) => {
    const p = frac(t * 0.9 + i / nPh);
    const y1 = 110 + 80 * rnd(i + 3);
    return { x: 70 + (plateX - 70) * p, y: 60 + (y1 - 60) * p };
  });
  const electrons = emits
    ? Array.from({ length: nPh }, (_, i) => {
        const p = frac(t * 0.7 + i / nPh + 0.13);
        const a = ((rnd(i + 40) - 0.5) * 50 * Math.PI) / 180;
        const y0 = 110 + 80 * rnd(i + 3);
        const reach = 190 * clamp(Math.sqrt(KE / 3.5), 0.15, 1) * p;
        return { x: plateX + 8 + reach * Math.cos(a), y: y0 + reach * Math.sin(a) };
      })
    : [];

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ปรากฏการณ์โฟโตอิเล็กทริก: ความถี่ (สี) กำหนดพลังงานอิเล็กตรอน ความเข้มกำหนดจำนวน', en: 'Photoelectric effect: frequency (colour) sets the electron energy, intensity sets the number' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความยาวคลื่นแสง λ' : 'Wavelength λ'} value={lam} min={150} max={700} step={5} unit="nm" onChange={setLam} />
          <Slider label={th ? 'ความเข้มแสง (จำนวนโฟตอน)' : 'Intensity (photons per second)'} value={inten} min={1} max={10} step={1} onChange={setInten} />
          <Toggle label={th ? 'โลหะ' : 'Metal'} value={metal} options={METALS.map((x, i) => ({ value: String(i), label: th ? x.th : x.en }))} onChange={setMetal} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'E = hc/λ = 1240/λ', value: `${fmt(E, 2)} eV` },
            { label: 'φ', value: `${fmt(m.phi, 1)} eV` },
            { label: 'KE_max = E − φ', value: emits ? `${fmt(KE, 2)} eV` : th ? 'ไม่หลุด (E < φ)' : 'none (E < φ)', strong: true, color: emits ? C.green : C.red },
            { label: 'V_s = KE_max/e', value: emits ? `${fmt(KE, 2)} V` : '—' },
            { label: 'λ₀ = 1240/φ', value: `${fmt(lam0, 0)} nm` },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label={th ? 'แสงตกกระทบแผ่นโลหะ อิเล็กตรอนหลุดออกมา' : 'Light falls on a metal plate and electrons fly out'}>
        <circle cx={60} cy={55} r={20} fill={col} opacity={0.85} />
        <Label x={60} y={92} anchor="middle" size={11} color={C.dim}>
          {region(lam, th)}
        </Label>
        {photons.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={4} fill={col} />
        ))}
        <rect x={plateX} y={95} width={10} height={110} fill={C.dim} />
        <Label x={plateX + 5} y={225} anchor="middle" size={11} color={C.dim}>
          {th ? 'โลหะ' : 'metal'}
        </Label>
        {electrons.map((e, i) => (
          <g key={i}>
            <circle cx={e.x} cy={e.y} r={4.5} fill={C.accent} />
            <text x={e.x} y={e.y + 3} fontSize={8} textAnchor="middle" fill={C.paper}>
              −
            </text>
          </g>
        ))}
        <Label x={540} y={30} anchor="end" size={12} weight={600} color={emits ? C.green : C.red}>
          {emits ? (th ? 'มีอิเล็กตรอนหลุด' : 'Electrons emitted') : th ? 'λ ยาวเกิน λ₀ ไม่มีอิเล็กตรอนหลุด แม้แสงจ้าแค่ไหน' : 'λ longer than λ₀: no electrons, however bright'}
        </Label>
        <Label x={540} y={262} anchor="end" size={11} color={C.dim}>
          {th ? 'ระยะที่อิเล็กตรอนพุ่ง ∝ อัตราเร็ว (∝ √KE)' : 'how far electrons fly ∝ their speed (∝ √KE)'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 42 · de Broglie standing waves in a box ─────────────────────────────

function BoxFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [n, setN] = useState(params?.n ?? 2);
  const [L, setL] = useState(params?.L ?? 0.5);
  const anim = useAnim({ duration: 3600, loop: true });
  const x0 = 80;
  const x1 = 480;
  const yc = 140;
  const A = 70;
  const phase = Math.cos(2 * Math.PI * anim.t * 0.35 * Math.min(n, 3));
  const wave: [number, number][] = [];
  const prob: [number, number][] = [];
  for (let i = 0; i <= 160; i++) {
    const s = i / 160;
    const x = x0 + (x1 - x0) * s;
    const psi = Math.sin(n * Math.PI * s);
    wave.push([x, yc - A * psi * phase]);
    prob.push([x, yc - A * psi * psi]);
  }
  const E1 = (6.63e-34) ** 2 / (8 * 9.11e-31 * (L * 1e-9) ** 2) / 1.6e-19;
  const lamN = (2 * L) / n;
  const nodes = Array.from({ length: n + 1 }, (_, k) => x0 + ((x1 - x0) * k) / n);

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'คลื่นเดอบรอยล์นิ่งในกล่อง: พอดีกล่องได้เฉพาะ L = n(λ/2) พลังงานจึงเป็นขั้น', en: 'de Broglie standing waves in a box: only L = n(λ/2) fits, so energy comes in steps' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'เลขควอนตัม n' : 'Quantum number n'} value={n} min={1} max={6} step={1} onChange={setN} />
          <Slider label={th ? 'ความยาวกล่อง L (อิเล็กตรอน)' : 'Box length L (electron)'} value={L} min={0.2} max={1} step={0.05} unit="nm" onChange={setL} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'λₙ = 2L/n', value: `${fmt(lamN, 3)} nm` },
            { label: 'pₙ = h/λₙ', value: `${fmt(6.63e-34 / (lamN * 1e-9) / 1e-24, 2)} × 10⁻²⁴ kg·m/s` },
            { label: 'E₁ = h²/(8mL²)', value: `${fmt(E1, 2)} eV` },
            { label: 'Eₙ = n²E₁', value: `${fmt(n * n * E1, 2)} eV`, strong: true, color: C.accent },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'คลื่นนิ่งในกล่อง' : 'A standing wave in a box'}>
        <rect x={x0 - 12} y={50} width={12} height={180} fill={C.dim} />
        <rect x={x1} y={50} width={12} height={180} fill={C.dim} />
        <line x1={x0} y1={yc} x2={x1} y2={yc} stroke={C.faint} />
        <path d={`${linePath(prob)} L ${x1} ${yc} L ${x0} ${yc} Z`} fill={C.accent} opacity={0.12} />
        <path d={linePath(wave)} fill="none" stroke={C.accent} strokeWidth={2.5} />
        {nodes.map((x, k) => (
          <circle key={k} cx={x} cy={yc} r={4} fill={C.red} />
        ))}
        <Label x={280} y={34} anchor="middle" size={12} color={C.dim}>
          {th ? 'จุดแดง = บัพ (node) ไม่พบอนุภาค · แถบฟ้า = โอกาสพบ (มากสุดที่ปฏิบัพ)' : 'red dots = nodes (never found there) · shading = where it is likely (most at antinodes)'}
        </Label>
        <Label x={280} y={250} anchor="middle" size={12}>
          {`L = ${fmt(L, 2)} nm = ${n} × λ/2`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 43 · Bohr energy levels and photon emission ─────────────────────────

const SERIES = ['', 'Lyman', 'Balmer', 'Paschen', 'Brackett', 'Pfund', 'Humphreys'];

function BohrFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [nu, setNu] = useState(params?.upper ?? 3);
  const [nl, setNl] = useState(params?.lower ?? 2);
  const [Z, setZ] = useState(String(params?.Z ?? 1));
  const anim = useAnim({ duration: 2.6, loop: true });
  const lower = Math.min(nl, nu - 1);
  const z = Number(Z);
  const E1 = 13.6 * z * z;
  const En = (n: number) => -E1 / (n * n);
  const dE = En(nu) - En(lower);
  const lam = HC / dE;
  const col = lambdaColor(lam);
  const y = (n: number) => 32 + 200 / (n * n);
  const p = clamp(anim.t / 0.8, 0, 1);
  const ey = y(nu) + (y(lower) - y(nu)) * p;
  const q = clamp((anim.t - 0.8) / 1.6, 0, 1);
  const wave: [number, number][] = [];
  const wx0 = 230 + 260 * q;
  const k = (2 * Math.PI) / clamp(lam / 12, 8, 40);
  for (let i = 0; i <= 40; i++) {
    const x = wx0 - 60 + (60 * i) / 40;
    wave.push([x, (y(nu) + y(lower)) / 2 + 7 * Math.sin(k * x)]);
  }

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'แผนภาพระดับพลังงาน: อิเล็กตรอนตกลงระดับล่าง ปล่อยโฟตอน hf = ΔE', en: 'Energy-level diagram: the electron drops a level and emits a photon hf = ΔE' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ระดับเริ่ม nᵢ' : 'Start level nᵢ'} value={nu} min={2} max={7} step={1} onChange={setNu} />
          <Slider label={th ? 'ระดับปลาย n_f' : 'Final level n_f'} value={lower} min={1} max={nu - 1} step={1} onChange={setNl} />
          <Toggle
            label="Z"
            value={Z}
            options={[
              { value: '1', label: 'H (Z = 1)' },
              { value: '2', label: 'He⁺ (Z = 2)' },
              { value: '3', label: 'Li²⁺ (Z = 3)' },
            ]}
            onChange={setZ}
          />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'Eₙ = −13.6Z²/n²', value: `${fmt(En(nu), 2)} → ${fmt(En(lower), 2)} eV` },
            { label: 'ΔE', value: `${fmt(dE, 2)} eV` },
            { label: 'λ = 1240/ΔE', value: `${fmt(lam, 1)} nm`, strong: true, color: col },
            { label: th ? 'ช่วงคลื่น' : 'region', value: region(lam, th) },
            { label: th ? 'อนุกรม' : 'series', value: z === 1 ? SERIES[lower] : htmlText(`n_f = ${lower}`) },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'แผนภาพระดับพลังงานของอะตอม' : 'Atomic energy-level diagram'}>
        <line x1={70} y1={32} x2={200} y2={32} stroke={C.dim} strokeDasharray="5 4" />
        <Label x={205} y={36} size={11} color={C.dim}>
          n = ∞, E = 0
        </Label>
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <g key={n}>
            <line x1={70} y1={y(n)} x2={200} y2={y(n)} stroke={n === nu || n === lower ? C.ink : C.faint} strokeWidth={n === nu || n === lower ? 2.5 : 1.5} />
            {n <= 4 && (
              <Label x={62} y={y(n) + 4} anchor="end" size={11} color={C.dim}>
                {`n = ${n}`}
              </Label>
            )}
            {n <= 3 && (
              <Label x={205} y={y(n) + 4} size={11} color={C.dim}>
                {fmt(En(n), 2)} eV
              </Label>
            )}
          </g>
        ))}
        <Vec x1={150} y1={y(nu)} x2={150} y2={y(lower) - 2} color={C.warm} width={2} />
        <circle cx={120} cy={ey} r={6} fill={C.accent} />
        {anim.t > 0.8 && <path d={linePath(wave)} fill="none" stroke={col} strokeWidth={2.5} />}
        <Label x={540} y={250} anchor="end" size={11} color={C.dim}>
          {th ? 'ΔE มาก → λ สั้น (1240 nm ↔ 1 eV)' : 'bigger ΔE → shorter λ (1240 nm ↔ 1 eV)'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 44 · Filling shells with the Pauli exclusion principle ──────────────

const ELEMENTS = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'];
type QState = { n: number; l: number; ml: number; ms: number };
const STATES: QState[] = (() => {
  const out: QState[] = [];
  for (let n = 1; n <= 3; n++)
    for (let l = 0; l <= Math.min(n - 1, 1); l++)
      for (const ml of l === 0 ? [0] : [0, 1, -1]) for (const ms of [0.5, -0.5]) out.push({ n, l, ml, ms });
  return out;
})();
const LETTER = ['s', 'p', 'd', 'f'];

function ShellsFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [Z, setZ] = useState(params?.Z ?? 11);
  const anim = useAnim({ duration: 3600, loop: true });
  const filled = STATES.slice(0, Z);
  const last = filled[filled.length - 1];
  const R = [0, 42, 78, 112];
  const counts = [0, 0, 0, 0];
  for (const s of filled) counts[s.n]++;
  const config: string[] = [];
  for (let n = 1; n <= 3; n++)
    for (let l = 0; l <= 1; l++) {
      const c = filled.filter((s) => s.n === n && s.l === l).length;
      if (c) config.push(`${n}${LETTER[l]}${sup(c)}`);
    }
  const outerN = last.n;
  const outer = counts[outerN];
  const closed = Z === 2 || Z === 10 || Z === 18;
  const note = closed
    ? th
      ? 'ชั้นย่อยนอกสุดเต็ม: ไม่ว่องไว (แก๊สเฉื่อย)'
      : 'Outer subshells full: unreactive (noble gas)'
    : outer === 1
      ? th
        ? 'อิเล็กตรอนนอกสุดตัวเดียว: หลุดง่าย (วาเลนซ์ 1)'
        : 'One outer electron: easily lost (univalent)'
      : th
        ? `อิเล็กตรอนเปลือกนอก ${outer} ตัว`
        : `${outer} electrons in the outer shell`;

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'หลักการกีดกันของเพาลี: ไม่มีอิเล็กตรอนสองตัวมีเลขควอนตัมชุดเดียวกัน เปลือก n รับได้ 2n² ตัว', en: 'Pauli exclusion: no two electrons share all four quantum numbers, so shell n holds 2n²' }}
      anim={anim}
      controls={<Slider label={th ? 'เลขอะตอม Z' : 'Atomic number Z'} value={Z} min={1} max={18} step={1} onChange={setZ} />}
      readout={
        <Readout
          rows={[
            { label: th ? 'ธาตุ' : 'element', value: `${ELEMENTS[Z - 1]} (Z = ${Z})`, strong: true },
            { label: th ? 'การจัดเรียง' : 'configuration', value: config.join(' ') },
            { label: th ? 'ตัวล่าสุด (n, ℓ, m_{ℓ}, m_s)' : 'last electron (n, ℓ, m_{ℓ}, m_s)', value: `${last.n}, ${last.l}, ${last.ml}, ${last.ms > 0 ? '+½' : '−½'}`, color: C.accent },
            { label: th ? 'ต่อเปลือก n=1/2/3' : 'per shell n=1/2/3', value: `${counts[1]}/${counts[2]}/${counts[3]}` },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'อิเล็กตรอนบรรจุในเปลือก' : 'Electrons filling shells'}>
        {[1, 2, 3].map((n) => (
          <circle key={n} cx={140} cy={130} r={R[n]} fill="none" stroke={C.faint} strokeDasharray={n === outerN ? undefined : '4 4'} strokeWidth={n === outerN ? 2 : 1.2} />
        ))}
        <circle cx={140} cy={130} r={16} fill={C.warm} />
        <Label x={140} y={134} anchor="middle" size={11} weight={700} color={C.paper}>
          +{Z}
        </Label>
        {filled.map((s, i) => {
          const k = filled.filter((q, j) => j < i && q.n === s.n).length;
          const a = (2 * Math.PI * k) / counts[s.n] + (anim.t * 0.6) / s.n;
          const x = 140 + R[s.n] * Math.cos(a);
          const yy = 130 + R[s.n] * Math.sin(a);
          return (
            <g key={i}>
              <circle cx={x} cy={yy} r={6} fill={s.ms > 0 ? C.accent : C.teal} />
              <text x={x} y={yy + 3.5} fontSize={9} textAnchor="middle" fill={C.paper}>
                {s.ms > 0 ? '↑' : '↓'}
              </text>
            </g>
          );
        })}
        <Label x={290} y={60} size={13} weight={600}>
          {th ? 'ความจุ' : 'Capacity'}
        </Label>
        <Label x={290} y={82} size={12} color={C.dim}>
          {th ? 'เปลือก n: 2n² → 2, 8, 18' : 'shell n: 2n² → 2, 8, 18'}
        </Label>
        <Label x={290} y={102} size={12} color={C.dim}>
          {th ? 'ชั้นย่อย ℓ: 2(2ℓ+1) → s 2, p 6, d 10' : 'subshell ℓ: 2(2ℓ+1) → s 2, p 6, d 10'}
        </Label>
        <Label x={280} y={140} size={11} weight={600} color={closed ? C.green : outer === 1 ? C.warm : C.ink}>
          {note}
        </Label>
        <Label x={290} y={170} size={11} color={C.dim}>
          {th ? '↑ m_s = +½   ↓ m_s = −½' : '↑ m_s = +½   ↓ m_s = −½'}
        </Label>
        <Label x={290} y={240} size={11} color={C.dim}>
          {th ? 'แบบจำลองนี้ถึง Z = 18 (Ar) เท่านั้น' : '{This model runs to} Z = 18 {(Ar) only}'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 45 · Radioactive decay and half-life ────────────────────────────────

function DecayFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [half, setHalf] = useState(params?.half ?? 5);
  const anim = useAnim({ duration: 10 });
  const { reset } = anim;
  useEffect(() => reset(), [half, reset]);
  const tH = anim.t / 2; // elapsed half-lives, 0 → 5
  const remain = 0.5 ** tH;
  const alive = Array.from({ length: 100 }, (_, i) => rnd(i + 7) < remain);
  const count = alive.filter(Boolean).length;
  const px = 300;
  const py = 40;
  const pw = 230;
  const ph = 170;
  const curve: [number, number][] = [];
  for (let i = 0; i <= 100; i++) {
    const s = (5 * i) / 100;
    curve.push([px + (pw * s) / 5, py + ph * (1 - 0.5 ** s)]);
  }
  const lam = 0.693 / half;

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'การสลายกัมมันตรังสี: ทุกครึ่งชีวิต นิวเคลียสที่เหลือลดลงครึ่งหนึ่ง', en: 'Radioactive decay: every half-life, half the remaining nuclei decay' }}
      anim={anim}
      controls={<Slider label={th ? 'ครึ่งชีวิต t½' : 'Half-life t½'} value={half} min={1} max={20} step={1} unit={th ? 'ปี' : 'y'} onChange={setHalf} />}
      readout={
        <Readout
          rows={[
            { label: 't', value: `${fmt(tH * half, 1)} ${th ? 'ปี' : 'y'} = ${fmt(tH, 2)} t½` },
            { label: 'N/N₀ = (½)^(t/t½)', value: fmt(remain, 3), strong: true, color: C.accent },
            { label: 'λ = 0.693/t½', value: `${fmt(lam, 3)} ${th ? 'ต่อปี' : 'per y'}` },
            { label: 'A/A₀ = N/N₀', value: fmt(remain, 3) },
            { label: th ? 'ที่เหลือในตาราง' : 'left in the grid', value: `${count} / 100` },
          ]}
        />
      }
    >
      <Stage w={560} h={250} label={th ? 'นิวเคลียส 100 ตัวสลายตัวแบบสุ่ม และกราฟการสลาย' : '100 nuclei decaying at random, and the decay curve'}>
        {alive.map((a, i) => (
          <circle key={i} cx={40 + (i % 10) * 22} cy={45 + Math.floor(i / 10) * 18} r={7} fill={a ? C.warm : C.faint} />
        ))}
        <Label x={139} y={235} anchor="middle" size={11} color={C.dim}>
          {th ? 'ส้ม = ยังไม่สลาย · เทา = สลายแล้ว' : 'orange = not yet decayed · grey = decayed'}
        </Label>
        <Axes x={px} y={py} w={pw} h={ph} xLabel={th ? 'เวลา (t½)' : 'time (t½)'} yLabel="N/N₀" />
        {[1, 2, 3, 4, 5].map((k) => (
          <Label key={k} x={px + (pw * k) / 5} y={py + ph + 14} anchor="middle" size={10} color={C.dim}>
            {k}
          </Label>
        ))}
        {[0.5, 0.25, 0.125].map((f) => (
          <line key={f} x1={px} y1={py + ph * (1 - f)} x2={px + pw} y2={py + ph * (1 - f)} stroke={C.faint} strokeDasharray="3 3" />
        ))}
        <path d={linePath(curve)} fill="none" stroke={C.accent} strokeWidth={2.5} />
        <circle cx={px + (pw * tH) / 5} cy={py + ph * (1 - remain)} r={6} fill={C.warm} />
        <Label x={px - 4} y={py + ph * 0.5 + 4} anchor="end" size={10} color={C.dim}>
          ½
        </Label>
        <Label x={px - 4} y={py + ph * 0.75 + 4} anchor="end" size={10} color={C.dim}>
          ¼
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 46 · Binding energy per nucleon ─────────────────────────────────────

/** (A, B/A in MeV) for the most stable nuclei: measured values, smoothed between points. */
const BE: [number, number][] = [
  [1, 0], [2, 1.11], [3, 2.83], [4, 7.07], [6, 5.33], [7, 5.61], [9, 6.46], [11, 6.93], [12, 7.68], [14, 7.48], [16, 7.98], [20, 8.03], [24, 8.26],
  [28, 8.45], [32, 8.49], [40, 8.55], [48, 8.67], [56, 8.79], [62, 8.79], [80, 8.71], [100, 8.6], [120, 8.51], [140, 8.38], [160, 8.23], [180, 8.08],
  [200, 7.92], [208, 7.87], [220, 7.71], [235, 7.59], [238, 7.57], [240, 7.56],
];
function beAt(A: number) {
  for (let i = 1; i < BE.length; i++) {
    const [a1, b1] = BE[i];
    const [a0, b0] = BE[i - 1];
    if (A <= a1) return b0 + ((b1 - b0) * (A - a0)) / (a1 - a0);
  }
  return BE[BE.length - 1][1];
}

function BindingFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [A, setA] = useState(params?.A ?? 56);
  const [mode, setMode] = useState<'fission' | 'fusion'>(params?.mode === 1 ? 'fusion' : 'fission');
  const anim = useAnim({ duration: 3, loop: true });
  const px = 60;
  const py = 30;
  const pw = 460;
  const ph = 180;
  const X = (a: number) => px + (pw * a) / 240;
  const Y = (b: number) => py + ph * (1 - b / 9);
  const ba = beAt(A);
  const split = clamp(anim.t / 2, 0, 1);
  const demo =
    mode === 'fission'
      ? { th: 'U-235 → ชิ้นส่วน A ≈ 117: ≈ 235 × (8.5 − 7.6) ≈ 210 MeV', en: 'U-235 → fragments A ≈ 117: ≈ 235 × (8.5 − 7.6) ≈ 210 MeV' }
      : { th: '²H + ³H → ⁴He + n: 28.3 − 2.2 − 8.5 ≈ 17.6 MeV', en: '²H + ³H → ⁴He + n: 28.3 − 2.2 − 8.5 ≈ 17.6 MeV' };

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'พลังงานยึดเหนี่ยวต่อนิวคลีออน: สูงสุดแถวเหล็ก ทั้งฟิชชันและฟิวชันจึงปล่อยพลังงาน', en: 'Binding energy per nucleon peaks near iron, so both fission and fusion release energy' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'เลขมวล A' : 'Mass number A'} value={A} min={1} max={240} step={1} onChange={setA} />
          <Toggle
            label={th ? 'ตัวอย่าง' : 'Demo'}
            value={mode}
            options={[
              { value: 'fission', label: th ? 'ฟิชชัน' : 'Fission' },
              { value: 'fusion', label: th ? 'ฟิวชัน' : 'Fusion' },
            ]}
            onChange={setMode}
          />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'B/A', value: `≈ ${fmt(ba, 2)} MeV`, strong: true, color: C.accent },
            { label: 'B ≈ A × (B/A)', value: `≈ ${fmt(A * ba, 0)} MeV` },
            { label: th ? 'ฝั่ง' : 'side', value: A < 56 ? (th ? 'เบา: ปล่อยพลังงานเมื่อรวม (fusion)' : 'light: fusion releases energy') : A > 62 ? (th ? 'หนัก: ปล่อยพลังงานเมื่อแตก (fission)' : 'heavy: fission releases energy') : th ? 'ยอดกราฟ (เสถียรที่สุด)' : 'the peak (most stable)' },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'กราฟพลังงานยึดเหนี่ยวต่อนิวคลีออน' : 'Binding energy per nucleon curve'}>
        <rect x={X(1)} y={py} width={X(56) - X(1)} height={ph} fill={C.green} opacity={0.07} />
        <rect x={X(62)} y={py} width={X(240) - X(62)} height={ph} fill={C.amber} opacity={0.08} />
        <Axes x={px} y={py} w={pw} h={ph} xLabel={th ? 'เลขมวล A' : 'mass number A'} yLabel="B/A (MeV)" />
        {[3, 6, 9].map((b) => (
          <Label key={b} x={px - 6} y={Y(b) + 4} anchor="end" size={10} color={C.dim}>
            {b}
          </Label>
        ))}
        {[60, 120, 180, 240].map((a) => (
          <Label key={a} x={X(a)} y={py + ph + 14} anchor="middle" size={10} color={C.dim}>
            {a}
          </Label>
        ))}
        <path d={linePath(BE.map(([a, b]) => [X(a), Y(b)]))} fill="none" stroke={C.accent} strokeWidth={2.5} />
        {[
          [4, 7.07, '⁴He'],
          [56, 8.79, '⁵⁶Fe'],
          [235, 7.59, '²³⁵U'],
        ].map(([a, b, s]) => (
          <Label key={String(s)} x={X(Number(a)) + 4} y={Y(Number(b)) - 8} size={11} color={C.dim}>
            {s}
          </Label>
        ))}
        <line x1={X(A)} y1={py} x2={X(A)} y2={py + ph} stroke={C.warm} strokeDasharray="4 3" />
        <circle cx={X(A)} cy={Y(ba)} r={6} fill={C.warm} />
        {mode === 'fission' ? (
          <g>
            <circle cx={X(235)} cy={Y(7.59)} r={7} fill={C.violet} />
            <circle cx={X(235) - (X(235) - X(117)) * split} cy={Y(7.59) - (Y(7.59) - Y(8.51)) * split} r={5.5} fill={C.violet} opacity={0.8} />
            <circle cx={X(235) - (X(235) - X(118)) * split} cy={Y(7.59) - (Y(7.59) - Y(8.51)) * split + 12 * split} r={5.5} fill={C.violet} opacity={0.8} />
          </g>
        ) : (
          <g>
            <circle cx={X(2) + (X(4) - X(2)) * split} cy={Y(1.11) - (Y(1.11) - Y(7.07)) * split} r={5} fill={C.green} />
            <circle cx={X(3) + (X(4) - X(3)) * split} cy={Y(2.83) - (Y(2.83) - Y(7.07)) * split} r={5} fill={C.green} />
          </g>
        )}
        <Label x={540} y={250} anchor="end" size={11} color={C.dim}>
          {th ? demo.th : demo.en}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Appendix E · SI prefixes on a log ruler ─────────────────────────────────

const PREFIXES: [number, string, string][] = [
  [12, 'T', 'tera'], [9, 'G', 'giga'], [6, 'M', 'mega'], [3, 'k', 'kilo'], [2, 'h', 'hecto'], [1, 'da', 'deka'], [0, '', ''],
  [-1, 'd', 'deci'], [-2, 'c', 'centi'], [-3, 'm', 'milli'], [-6, 'μ', 'micro'], [-9, 'n', 'nano'], [-12, 'p', 'pico'], [-15, 'f', 'femto'], [-18, 'a', 'atto'],
];
const SCALE: [number, { th: string; en: string }][] = [
  [-15, { th: 'นิวเคลียส', en: 'nucleus' }],
  [-10, { th: 'อะตอม', en: 'atom' }],
  [-6, { th: 'แบคทีเรีย', en: 'bacterium' }],
  [-3, { th: 'เม็ดทราย', en: 'sand grain' }],
  [0, { th: 'คน', en: 'person' }],
  [4, { th: 'ระดับบินเดินทาง ~11 km', en: 'cruise altitude ~11 km' }],
  [7, { th: 'โลก', en: 'Earth' }],
  [9, { th: 'โลก–ดวงจันทร์', en: 'Earth–Moon' }],
];

function PrefixFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [ex, setEx] = useState(params?.exp ?? 3);
  const X = (e: number) => 30 + ((e + 18) * 500) / 30;
  // largest named prefix not above the exponent
  const pre = PREFIXES.filter(([e]) => e <= ex && (e % 3 === 0 || Math.abs(e) <= 2)).sort((a, b) => b[0] - a[0])[0];
  const mant = 10 ** (ex - pre[0]);
  const near = SCALE.reduce((best, s) => (Math.abs(s[0] - ex) < Math.abs(best[0] - ex) ? s : best), SCALE[0]);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'คำอุปสรรค SI บนไม้บรรทัดลอการิทึม: แต่ละขีดคือ ×10', en: 'SI prefixes on a log ruler: each tick is ×10' }}
      controls={<Slider label={th ? 'เลขชี้กำลัง n ใน 10ⁿ m' : 'Exponent n in 10ⁿ m'} value={ex} min={-18} max={12} step={1} onChange={setEx} />}
      readout={
        <Readout
          rows={[
            { label: '10ⁿ m', value: `10${sup(ex)} m`, strong: true, color: C.accent },
            { label: th ? 'เขียนด้วยคำอุปสรรค' : 'with a prefix', value: `${fmt(mant, 0)} ${pre[1]}m${pre[2] ? ` (${pre[2]}metre)` : ''}` },
            { label: th ? 'ใกล้เคียงกับ' : 'about the size of', value: th ? near[1].th : near[1].en },
          ]}
        />
      }
    >
      <Stage w={560} h={200} label={th ? 'ไม้บรรทัดคำอุปสรรค SI' : 'SI prefix ruler'}>
        <line x1={30} y1={110} x2={530} y2={110} stroke={C.ink} strokeWidth={2} />
        {Array.from({ length: 31 }, (_, i) => i - 18).map((e) => (
          <line key={e} x1={X(e)} y1={e % 3 === 0 ? 100 : 105} x2={X(e)} y2={e % 3 === 0 ? 120 : 115} stroke={C.dim} />
        ))}
        {PREFIXES.filter(([e]) => e !== 0).map(([e, s], i) => (
          <Label key={e} x={X(e)} y={Math.abs(e) <= 2 ? (i % 2 ? 72 : 86) : 90} anchor="middle" size={12} weight={600} color={e === pre[0] ? C.accent : C.ink}>
            {s}
          </Label>
        ))}
        {[-18, -12, -6, 0, 6, 12].map((e) => (
          <Label key={e} x={X(e)} y={138} anchor="middle" size={10} color={C.dim}>
            10{sup(e)}
          </Label>
        ))}
        {SCALE.map(([e, n]) => (
          <circle key={e} cx={X(e)} cy={160} r={3} fill={C.faint}>
            <title>{th ? n.th : n.en}</title>
          </circle>
        ))}
        <Vec x1={X(ex)} y1={40} x2={X(ex)} y2={100} color={C.warm} width={2.5} />
        <Label x={clamp(X(ex), 80, 480)} y={30} anchor="middle" size={12} weight={600} color={C.warm}>
          10{sup(ex)} m
        </Label>
        <Label x={clamp(X(near[0]), 60, 500)} y={182} anchor="middle" size={11} color={C.dim}>
          {th ? near[1].th : near[1].en}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Appendix F · Aviation unit converter (dual scales, like an E6B) ─────────

type Cat = 'speed' | 'alt' | 'press' | 'temp';
const CATS: Record<Cat, { label: { th: string; en: string }; min: number; max: number; step: number; a: string; b: string; to: (x: number) => number; from: (y: number) => number; aTick: number; bTick: number; extra: (x: number) => string[] }> = {
  speed: { label: { th: 'ความเร็ว', en: 'Speed' }, min: 0, max: 600, step: 5, a: 'kt', b: 'km/h', to: (x) => x * 1.852, from: (y) => y / 1.852, aTick: 100, bTick: 200, extra: (x) => [`${fmt(x * 0.5144, 1)} m/s`, `${fmt(x * 1.1508, 0)} mph`] },
  alt: { label: { th: 'ความสูง', en: 'Altitude' }, min: 0, max: 45000, step: 500, a: 'ft', b: 'm', to: (x) => x * 0.3048, from: (y) => y / 0.3048, aTick: 10000, bTick: 2000, extra: (x) => [`FL${fmt(Math.round(x / 100), 0)}`, `${fmt((x * 0.3048) / 1852, 2)} NM`] },
  press: { label: { th: 'ความดัน', en: 'Pressure' }, min: 900, max: 1050, step: 1, a: 'hPa', b: 'inHg', to: (x) => x / 33.864, from: (y) => y * 33.864, aTick: 50, bTick: 1, extra: (x) => [`${fmt(x / 68.948, 2)} psi`, `${fmt(x * 100, 0)} Pa`] },
  temp: { label: { th: 'อุณหภูมิ', en: 'Temperature' }, min: -60, max: 50, step: 1, a: '°C', b: '°F', to: (x) => (9 / 5) * x + 32, from: (y) => ((y - 32) * 5) / 9, aTick: 20, bTick: 40, extra: (x) => [`${fmt(x + 273.15, 2)} K`] },
};

function UnitsFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [cat, setCat] = useState<Cat>((['speed', 'alt', 'press', 'temp'] as Cat[])[params?.cat ?? 0] ?? 'speed');
  const cfg = CATS[cat];
  const [vals, setVals] = useState<Record<Cat, number>>({ speed: 250, alt: 35000, press: 1013, temp: 15 });
  const x = vals[cat];
  const X = (a: number) => 40 + ((a - cfg.min) * 480) / (cfg.max - cfg.min);
  const aTicks: number[] = [];
  for (let a = Math.ceil(cfg.min / cfg.aTick) * cfg.aTick; a <= cfg.max; a += cfg.aTick) aTicks.push(a);
  const bLo = cfg.to(cfg.min);
  const bHi = cfg.to(cfg.max);
  const bTicks: number[] = [];
  for (let b = Math.ceil(bLo / cfg.bTick) * cfg.bTick; b <= bHi + 1e-9; b += cfg.bTick) bTicks.push(b);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ตัวแปลงหน่วยการบิน: สเกลคู่แบบ E6B', en: 'Aviation unit converter: paired scales like an E6B' }}
      controls={
        <>
          <Toggle label={th ? 'ปริมาณ' : 'Quantity'} value={cat} options={(Object.keys(CATS) as Cat[]).map((k) => ({ value: k, label: th ? CATS[k].label.th : CATS[k].label.en }))} onChange={setCat} />
          <Slider label={`${th ? cfg.label.th : cfg.label.en} (${cfg.a})`} value={x} min={cfg.min} max={cfg.max} step={cfg.step} unit={cfg.a} onChange={(v) => setVals((s) => ({ ...s, [cat]: v }))} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: cfg.a, value: fmt(x, 0), strong: true },
            { label: cfg.b, value: fmt(cfg.to(x), cat === 'press' ? 2 : 0), strong: true, color: C.accent },
            ...cfg.extra(x).map((e) => ({ label: '=', value: e })),
          ]}
        />
      }
    >
      <Stage w={560} h={170} label={th ? 'สเกลคู่สำหรับแปลงหน่วย' : 'Paired conversion scales'}>
        <line x1={40} y1={85} x2={520} y2={85} stroke={C.ink} strokeWidth={2} />
        {aTicks.map((a) => (
          <g key={a}>
            <line x1={X(a)} y1={70} x2={X(a)} y2={85} stroke={C.ink} />
            <Label x={X(a)} y={62} anchor="middle" size={11}>
              {fmt(a, 0)}
            </Label>
          </g>
        ))}
        {bTicks.map((b) => (
          <g key={b}>
            <line x1={X(cfg.from(b))} y1={85} x2={X(cfg.from(b))} y2={100} stroke={C.accent} />
            <Label x={X(cfg.from(b))} y={115} anchor="middle" size={11} color={C.accent}>
              {fmt(b, 0)}
            </Label>
          </g>
        ))}
        <Label x={22} y={66} anchor="middle" size={11} weight={600}>
          {cfg.a}
        </Label>
        <Label x={22} y={115} anchor="middle" size={11} weight={600} color={C.accent}>
          {cfg.b}
        </Label>
        <line x1={X(x)} y1={40} x2={X(x)} y2={130} stroke={C.warm} strokeWidth={2.5} />
        <Label x={clamp(X(x), 80, 480)} y={150} anchor="middle" size={12} weight={600} color={C.warm}>
          {fmt(x, 0)} {cfg.a} = {fmt(cfg.to(x), cat === 'press' ? 2 : 0)} {cfg.b}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

export const phyModernFigures: Record<string, ComponentType<FigureProps>> = {
  'pmd-light-clock': LightClockFigure,
  'pmd-photoelectric': PhotoelectricFigure,
  'pmd-box': BoxFigure,
  'pmd-bohr': BohrFigure,
  'pmd-shells': ShellsFigure,
  'pmd-decay': DecayFigure,
  'pmd-binding': BindingFigure,
  'pmd-prefix': PrefixFigure,
  'pmd-units': UnitsFigure,
};
