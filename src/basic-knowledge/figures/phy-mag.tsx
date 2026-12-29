import { useEffect, useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import type { FigureProps } from '../types';
import { Axes, C, FigureFrame, Label, Readout, Slider, Stage, Toggle, Vec, deg, fmt, useAnim } from './kit';

// Figures for Tang Magnetism & AC (Schaum's ch. 30–35); ids start with pmg-.
// Constants: e = 1.60×10⁻¹⁹ C, m_p = 1.67×10⁻²⁷ kg, m_e = 9.11×10⁻³¹ kg,
// μ0 = 4π×10⁻⁷ T·m/A — the values the lessons use.

const E = 1.6e-19;
const MU0 = 4 * Math.PI * 1e-7;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const linePath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** "3.77 × 10⁻²" style for small and large numbers. */
const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
function sci(n: number, digits = 3): string {
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  const ex = Math.floor(Math.log10(Math.abs(n)));
  if (ex >= -2 && ex <= 3) return fmt(n, Math.max(0, digits - 1 - ex));
  const m = n / 10 ** ex;
  const s = String(ex)
    .split('')
    .map((ch) => SUP[ch] ?? ch)
    .join('');
  return `${m.toFixed(digits - 1)} × 10${s}`;
}

/** Field symbol grid: dots (out of the page) or crosses (into the page). */
function FieldGrid({ x, y, w, h, out, step = 40, color = C.faint }: { x: number; y: number; w: number; h: number; out: boolean; step?: number; color?: string }) {
  const marks: ReactNode[] = [];
  for (let gx = x + step / 2; gx < x + w; gx += step)
    for (let gy = y + step / 2; gy < y + h; gy += step)
      marks.push(
        out ? (
          <circle key={`${gx}-${gy}`} cx={gx} cy={gy} r={2.6} fill={color} />
        ) : (
          <g key={`${gx}-${gy}`} stroke={color} strokeWidth={1.6}>
            <line x1={gx - 4} y1={gy - 4} x2={gx + 4} y2={gy + 4} />
            <line x1={gx - 4} y1={gy + 4} x2={gx + 4} y2={gy - 4} />
          </g>
        ),
      );
  return <g>{marks}</g>;
}

/** A wire seen end-on: ⊙ current out of the page, ⊗ into it. */
function EndOn({ x, y, out, r = 9, color = C.warm }: { x: number; y: number; out: boolean; r?: number; color?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={C.paper} stroke={color} strokeWidth={2} />
      {out ? (
        <circle cx={x} cy={y} r={2.8} fill={color} />
      ) : (
        <g stroke={color} strokeWidth={2}>
          <line x1={x - r * 0.6} y1={y - r * 0.6} x2={x + r * 0.6} y2={y + r * 0.6} />
          <line x1={x - r * 0.6} y1={y + r * 0.6} x2={x + r * 0.6} y2={y - r * 0.6} />
        </g>
      )}
    </g>
  );
}

// ─── Ch. 30 · A charged particle circling in a uniform B field ───────────────

type Particle = 'proton' | 'electron' | 'alpha';
const PARTICLES: Record<Particle, { m: number; q: number; bUnit: number; bLabel: string; bMin: number; bMax: number; bStep: number }> = {
  proton: { m: 1.67e-27, q: E, bUnit: 1, bLabel: 'T', bMin: 0.2, bMax: 1, bStep: 0.05 },
  alpha: { m: 6.64e-27, q: 2 * E, bUnit: 1, bLabel: 'T', bMin: 0.2, bMax: 1, bStep: 0.05 },
  electron: { m: 9.11e-31, q: -E, bUnit: 1e-3, bLabel: 'mT', bMin: 1, bMax: 5, bStep: 0.25 },
};

function CircleFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [kind, setKind] = useState<Particle>(params?.particle === 1 ? 'electron' : params?.particle === 2 ? 'alpha' : 'proton');
  const P = PARTICLES[kind];
  const [v6, setV6] = useState(params?.v ?? 4);
  const [bRaw, setB] = useState(params?.B ?? 0.5);
  const [out, setOut] = useState((params?.out ?? 1) === 1);
  const b = clamp(bRaw, P.bMin, P.bMax);
  useEffect(() => setB((x) => clamp(x, P.bMin, P.bMax)), [P.bMin, P.bMax]);
  const anim = useAnim({ duration: 8, loop: true });

  const v = v6 * 1e6;
  const B = b * P.bUnit;
  const qa = Math.abs(P.q);
  const r = (P.m * v) / (qa * B);
  const T = (2 * Math.PI * P.m) / (qa * B);
  const F = qa * v * B;
  // Largest radius over the slider range for this particle sets the drawing scale.
  const rMax = (P.m * 8e6) / (qa * P.bMin * P.bUnit);
  const R = 8 + 112 * (r / rMax);
  const cx = 200;
  const cy = 150;
  // + charge with B out of the page goes clockwise; flip for − charge or B into the page.
  const cw = (P.q > 0) === out;
  const phi = Math.PI + (cw ? 1 : -1) * ((2 * Math.PI * anim.t) / 4);
  const px = cx + R * Math.cos(phi);
  const py = cy + R * Math.sin(phi);
  const tx = (cw ? -1 : 1) * Math.sin(phi);
  const ty = (cw ? 1 : -1) * Math.cos(phi);
  const name = { proton: th ? 'โปรตอน' : 'proton', electron: th ? 'อิเล็กตรอน' : 'electron', alpha: th ? 'อนุภาคแอลฟา' : 'alpha' }[kind];

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'อนุภาคมีประจุในสนามแม่เหล็กสม่ำเสมอ: แรง qvB ชี้เข้าศูนย์กลางตลอด จึงวิ่งเป็นวงกลม', en: 'A charge in a uniform B field: the force qvB always points to the centre, so the path is a circle' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'อนุภาค' : 'Particle'}
            value={kind}
            onChange={setKind}
            options={[
              { value: 'proton', label: th ? 'โปรตอน' : 'Proton' },
              { value: 'alpha', label: th ? 'แอลฟา (+2e)' : 'Alpha (+2e)' },
              { value: 'electron', label: th ? 'อิเล็กตรอน' : 'Electron' },
            ]}
          />
          <Toggle
            label={th ? 'ทิศสนาม' : 'Field direction'}
            value={out ? 'out' : 'in'}
            onChange={(x) => setOut(x === 'out')}
            options={[
              { value: 'out', label: th ? 'B พุ่งออกจากกระดาษ •' : 'B out of page •' },
              { value: 'in', label: th ? 'B พุ่งเข้ากระดาษ ×' : 'B into page ×' },
            ]}
          />
          <Slider label={th ? 'อัตราเร็ว v (×10⁶ m/s)' : 'Speed v (×10⁶ m/s)'} value={v6} min={1} max={8} step={0.5} onChange={setV6} />
          <Slider label={th ? `สนาม B (${P.bLabel})` : `Field B (${P.bLabel})`} value={b} min={P.bMin} max={P.bMax} step={P.bStep} onChange={setB} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'F = |q|vB', value: `${sci(F)} N`, color: C.warm },
            { label: 'r = mv/(|q|B)', value: `${sci(r)} m`, strong: true, color: C.accent },
            { label: 'T = 2πm/(|q|B)', value: `${sci(T)} s` },
            { label: 'f = 1 / T', value: `${sci(1 / T)} Hz` },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'อนุภาควิ่งเป็นวงกลมในสนามแม่เหล็ก' : 'A particle circling in a magnetic field'}>
        <FieldGrid x={20} y={10} w={360} h={280} out={out} />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.accent} strokeWidth={1.5} strokeDasharray="5 4" />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke={C.faint} strokeDasharray="3 3" />
        <circle cx={cx} cy={cy} r={2.5} fill={C.dim} />
        <Vec x1={px} y1={py} x2={px + 46 * tx} y2={py + 46 * ty} color={C.green} label="v" />
        {R > 24 && <Vec x1={px} y1={py} x2={px + ((cx - px) / R) * Math.min(40, R - 6)} y2={py + ((cy - py) / R) * Math.min(40, R - 6)} color={C.warm} label="F" labelDx={-4} labelDy={16} />}
        <circle cx={px} cy={py} r={7} fill={P.q > 0 ? C.red : C.accent} stroke={C.ink} />
        <Label x={px} y={py + 4} anchor="middle" size={10} color={C.paper} weight={700}>
          {P.q > 0 ? '+' : '−'}
        </Label>
        <Label x={400} y={40} size={13} weight={600} color={C.ink}>
          {name}
        </Label>
        <Label x={400} y={62} size={12} color={C.dim}>
          {cw ? (th ? 'หมุนตามเข็มนาฬิกา' : 'turns clockwise') : th ? 'หมุนทวนเข็มนาฬิกา' : 'turns counter-clockwise'}
        </Label>
        <Label x={400} y={92} size={12} color={C.dim}>
          {th ? 'F ตั้งฉากกับ v เสมอ' : 'F is always ⟂ v'}
        </Label>
        <Label x={400} y={110} size={12} color={C.dim}>
          {th ? '→ ไม่ทำงาน อัตราเร็วคงที่' : '→ no work: speed fixed'}
        </Label>
        <Label x={400} y={140} size={12} color={C.dim}>
          {th ? 'คาบ T ไม่ขึ้นกับ v' : 'T does not depend on v'}
        </Label>
        <Label x={400} y={270} size={11} color={C.dim}>
          {th ? '(วงกลมยิ่งใหญ่ = r ยิ่งมาก)' : '(bigger circle = larger r)'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 30 · Force on a current-carrying wire (right-hand rule) ─────────────

type FieldMode = 'in' | 'out' | 'right';

function WireForceFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<FieldMode>(params?.mode === 1 ? 'out' : params?.mode === 2 ? 'right' : 'in');
  const [rightward, setRightward] = useState((params?.dir ?? 1) === 1);
  const [I, setI] = useState(params?.I ?? 20);
  const [L, setL] = useState(params?.L ?? 0.5);
  const [B, setB] = useState(params?.B ?? 0.4);
  const [ang, setAng] = useState(params?.angle ?? 90);
  const anim = useAnim({ duration: 2, loop: true });

  const theta = mode === 'right' ? ang : 90;
  const s = Math.abs(Math.sin(deg(theta))) < 1e-9 ? 0 : Math.sin(deg(theta));
  const F = I * L * B * s;
  const cx = 230;
  const cy = 150;
  // Wire direction on screen (unit vector, y down). In 'right' mode the wire makes θ with B (B points right).
  const a = mode === 'right' ? deg(ang) : 0;
  const ux = Math.cos(a) * (rightward ? 1 : -1);
  const uy = -Math.sin(a) * (rightward ? 1 : -1);
  const half = 135;
  // Unit normal to the wire on screen, used to keep the I arrow and the ⊙/⊗ force marker off the wire.
  const wnx = uy;
  const wny = -ux;
  // Force direction: F = I L × B. Screen coords (x right, y up, z out of page).
  // B into page = −z, out = +z, right = +x. Current I = (ux, −uy, 0) in y-up coords.
  const Iy = -uy;
  let fx = 0;
  let fy = 0; // y-up
  let fz = 0;
  if (mode === 'in') {
    fx = -Iy; // (Ix,Iy,0) × (0,0,−1) = (−Iy, Ix, 0)
    fy = ux;
  } else if (mode === 'out') {
    fx = Iy; // (Ix,Iy,0) × (0,0,1) = (Iy, −Ix, 0)
    fy = -ux;
  } else {
    fz = -Iy; // (Ix,Iy,0) × (1,0,0) = (0, 0, −Iy)
  }
  const arrowLen = 25 + 70 * clamp(F / (50 * 1 * 1), 0, 1);
  const dotsPhase = (anim.t / 2) % 1;
  const forceWord =
    F < 1e-9
      ? th
        ? 'F = 0 (ลวดขนานกับ B)'
        : 'F = 0 (wire along B)'
      : mode === 'right'
        ? fz > 0
          ? th
            ? 'F พุ่งออกจากกระดาษ ⊙'
            : 'F out of page ⊙'
          : th
            ? 'F พุ่งเข้ากระดาษ ⊗'
            : 'F into page ⊗'
        : fy > 0
          ? th
            ? 'F ชี้ขึ้น (ไปทางบนกระดาษ)'
            : 'F up the page'
          : th
            ? 'F ชี้ลง (ไปทางล่างกระดาษ)'
            : 'F down the page';

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'แรงบนลวดที่มีกระแสในสนามแม่เหล็ก F = ILB sinθ และกฎมือขวาแบบแบมือ', en: 'Force on a current in a field, F = ILB sinθ, and the flat right-hand rule' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'ทิศสนาม B' : 'Field B'}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'in', label: th ? 'เข้ากระดาษ ×' : 'Into page ×' },
              { value: 'out', label: th ? 'ออกจากกระดาษ •' : 'Out of page •' },
              { value: 'right', label: th ? 'ไปทางขวา →' : 'To the right →' },
            ]}
          />
          <Toggle
            label={th ? 'ทิศกระแส' : 'Current direction'}
            value={rightward ? 'r' : 'l'}
            onChange={(x) => setRightward(x === 'r')}
            options={[
              { value: 'r', label: th ? 'กระแสไปขวา' : 'Current to the right' },
              { value: 'l', label: th ? 'กระแสไปซ้าย' : 'Current to the left' },
            ]}
          />
          <Slider label={th ? 'กระแส I' : 'Current I'} value={I} min={0} max={50} step={1} unit="A" onChange={setI} />
          <Slider label={th ? 'ความยาวลวดในสนาม L' : 'Length in field L'} value={L} min={0.1} max={1} step={0.05} unit="m" onChange={setL} />
          <Slider label={th ? 'สนาม B' : 'Field B'} value={B} min={0.05} max={1} step={0.05} unit="T" onChange={setB} />
          {mode === 'right' && <Slider label={th ? 'มุมระหว่างลวดกับ B, θ' : 'Angle between wire and B, θ'} value={ang} min={0} max={90} step={5} unit="°" onChange={setAng} />}
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'θ', value: `${theta}°` },
            { label: 'sinθ', value: fmt(s, 3) },
            { label: 'F = ILB sinθ', value: `${fmt(F, 3)} N`, strong: true, color: C.warm },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'ลวดที่มีกระแสในสนามแม่เหล็ก' : 'A current-carrying wire in a magnetic field'}>
        {mode === 'right' ? (
          [50, 100, 150, 200, 250].map((y) => <Vec key={y} x1={30} y1={y} x2={430} y2={y} color={C.faint} width={1.5} />)
        ) : (
          <FieldGrid x={30} y={20} w={400} h={260} out={mode === 'out'} />
        )}
        <line x1={cx - half * ux} y1={cy - half * uy} x2={cx + half * ux} y2={cy + half * uy} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        {I > 0 &&
          [0, 0.2, 0.4, 0.6, 0.8].map((k) => {
            const f = ((k + dotsPhase) % 1) * 2 - 1;
            return <circle key={k} cx={cx + half * 0.95 * f * ux} cy={cy + half * 0.95 * f * uy} r={3} fill={C.amber} />;
          })}
        <Vec x1={cx + 60 * ux + 16 * wnx} y1={cy + 60 * uy + 16 * wny} x2={cx + 110 * ux + 16 * wnx} y2={cy + 110 * uy + 16 * wny} color={C.amber} width={2} label="I" labelDy={-4} />
        {F > 1e-9 && mode !== 'right' && <Vec x1={cx} y1={cy} x2={cx + arrowLen * fx} y2={cy - arrowLen * fy} color={C.warm} width={4} label="F" />}
        {F > 1e-9 && mode === 'right' && <EndOn x={cx + 40 * wnx} y={cy + 40 * wny} out={fz > 0} r={8 + 8 * clamp(F / 50, 0, 1)} color={C.warm} />}
        <Label x={445} y={40} size={13} weight={600} color={C.warm}>
          {forceWord.split(' (')[0]}
        </Label>
        <Label x={445} y={80} size={11} color={C.dim}>
          {th ? 'มือขวาแบน:' : 'Flat right hand:'}
        </Label>
        <Label x={445} y={98} size={11} color={C.dim}>
          {th ? 'นิ้วทั้งสี่ → ทิศ B' : 'fingers → B'}
        </Label>
        <Label x={445} y={116} size={11} color={C.dim}>
          {th ? 'นิ้วโป้ง → ทิศ I' : 'thumb → I'}
        </Label>
        <Label x={445} y={134} size={11} color={C.dim}>
          {th ? 'ฝ่ามือดัน → ทิศ F' : 'palm pushes → F'}
        </Label>
        <Label x={445} y={170} size={11} color={C.dim}>
          {mode === 'in' ? (th ? '× = B เข้ากระดาษ' : '× = B into page') : mode === 'out' ? (th ? '• = B ออกจากกระดาษ' : '• = B out of page') : th ? 'B ขนานกระดาษ' : 'B in the page'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 31 · Field of a straight wire, a loop and a solenoid ────────────────

type Source = 'wire' | 'loop' | 'solenoid';

function FieldSourceFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [src, setSrc] = useState<Source>(params?.src === 1 ? 'loop' : params?.src === 2 ? 'solenoid' : 'wire');
  const [I, setI] = useState(params?.I ?? 10);
  const [rcm, setR] = useState(params?.r ?? 4);
  const [N, setN] = useState(params?.N ?? 50);
  const [n, setNn] = useState(params?.n ?? 2000);
  const [out, setOut] = useState((params?.out ?? 1) === 1);
  const anim = useAnim({ duration: 4, loop: true });
  const dash = -(anim.t * 20);

  const r = rcm / 100;
  const Bwire = (MU0 * I) / (2 * Math.PI * r);
  const Bloop = (MU0 * N * I) / (2 * r);
  const Bsol = MU0 * n * I;
  const B = src === 'wire' ? Bwire : src === 'loop' ? Bloop : Bsol;
  const cx = 220;
  const cy = 150;

  let drawing: ReactNode;
  if (src === 'wire') {
    // Current out of the page → field counter-clockwise (screen); into → clockwise.
    const rings = [30, 60, 95, 130];
    const pr = 20 + 110 * ((rcm - 1) / 9);
    drawing = (
      <g>
        {rings.map((rr) => (
          <circle key={rr} cx={cx} cy={cy} r={rr} fill="none" stroke={C.accent} strokeWidth={1.4} strokeDasharray="10 8" strokeDashoffset={out ? -dash : dash} opacity={0.4 + 0.6 * (30 / rr)} />
        ))}
        {rings.map((rr) => (
          // Arrowhead at the top of each ring: ccw (out) moves left there, cw (into) moves right.
          <Vec key={`a${rr}`} x1={cx + (out ? 6 : -6)} y1={cy - rr} x2={cx + (out ? -6 : 6)} y2={cy - rr} color={C.accent} width={2} />
        ))}
        <EndOn x={cx} y={cy} out={out} r={11} />
        <circle cx={cx + pr} cy={cy} r={4} fill={C.green} />
        <line x1={cx} y1={cy} x2={cx + pr} y2={cy} stroke={C.green} strokeDasharray="3 3" />
        <Label x={cx + pr / 2} y={cy + 16} anchor="middle" size={11} color={C.green}>
          r
        </Label>
        <Vec x1={cx + pr} y1={cy} x2={cx + pr} y2={cy + (out ? -34 : 34)} color={C.green} width={2.5} label="B" />
      </g>
    );
  } else if (src === 'loop') {
    // Loop seen edge-on: left side current out (⊙), right side into (⊗) → field up through the centre.
    const a = 90;
    const up = out;
    drawing = (
      <g>
        {[22, 40].map((rr) => (
          <g key={rr}>
            <circle cx={cx - a} cy={cy} r={rr} fill="none" stroke={C.accent} strokeWidth={1.3} strokeDasharray="8 6" strokeDashoffset={up ? -dash : dash} />
            <circle cx={cx + a} cy={cy} r={rr} fill="none" stroke={C.accent} strokeWidth={1.3} strokeDasharray="8 6" strokeDashoffset={up ? dash : -dash} />
          </g>
        ))}
        <path d={`M ${cx - 30} ${cy + 130} C ${cx - 40} ${cy + 40}, ${cx - 40} ${cy - 40}, ${cx - 30} ${cy - 130}`} fill="none" stroke={C.accent} strokeWidth={1.3} strokeDasharray="8 6" strokeDashoffset={up ? dash : -dash} />
        <path d={`M ${cx + 30} ${cy + 130} C ${cx + 40} ${cy + 40}, ${cx + 40} ${cy - 40}, ${cx + 30} ${cy - 130}`} fill="none" stroke={C.accent} strokeWidth={1.3} strokeDasharray="8 6" strokeDashoffset={up ? dash : -dash} />
        <line x1={cx} y1={cy + 130} x2={cx} y2={cy - 130} stroke={C.accent} strokeWidth={1.3} strokeDasharray="8 6" strokeDashoffset={up ? dash : -dash} />
        <Vec x1={cx} y1={cy + (up ? 30 : -30)} x2={cx} y2={cy + (up ? -40 : 40)} color={C.green} width={3} label="B" />
        <ellipse cx={cx} cy={cy} rx={a} ry={14} fill="none" stroke={C.warm} strokeWidth={1.5} strokeDasharray="4 4" />
        <EndOn x={cx - a} y={cy} out={out} r={10} />
        <EndOn x={cx + a} y={cy} out={!out} r={10} />
        <Label x={cx} y={cy + 30} anchor="middle" size={11} color={C.dim}>
          {th ? 'จุดศูนย์กลาง' : 'centre'}
        </Label>
      </g>
    );
  } else {
    // Solenoid cross-section: top wires into the page, bottom out → field inside points left (N at left). Toggle flips.
    const left = out;
    const xs = [-150, -110, -70, -30, 10, 50, 90, 130].map((d) => cx + d + 10);
    drawing = (
      <g>
        <rect x={cx - 150} y={cy - 55} width={300} height={110} rx={8} fill={C.paper} opacity={0.6} />
        {[-30, 0, 30].map((dy) => (
          <line key={dy} x1={cx - 170} y1={cy + dy} x2={cx + 170} y2={cy + dy} stroke={C.accent} strokeWidth={1.4} strokeDasharray="10 7" strokeDashoffset={left ? -dash : dash} />
        ))}
        <path d={`M ${cx - 170} ${cy - 30} C ${cx - 230} ${cy - 120}, ${cx + 230} ${cy - 120}, ${cx + 170} ${cy - 30}`} fill="none" stroke={C.accent} strokeWidth={1.2} strokeDasharray="10 7" strokeDashoffset={left ? dash : -dash} opacity={0.6} />
        <path d={`M ${cx - 170} ${cy + 30} C ${cx - 230} ${cy + 120}, ${cx + 230} ${cy + 120}, ${cx + 170} ${cy + 30}`} fill="none" stroke={C.accent} strokeWidth={1.2} strokeDasharray="10 7" strokeDashoffset={left ? dash : -dash} opacity={0.6} />
        {xs.map((x) => (
          <g key={x}>
            <EndOn x={x} y={cy - 55} out={!left} r={8} />
            <EndOn x={x} y={cy + 55} out={left} r={8} />
          </g>
        ))}
        <Vec x1={cx + (left ? 40 : -40)} y1={cy} x2={cx + (left ? -40 : 40)} y2={cy} color={C.green} width={3} label="B" labelDy={-8} />
        <Label x={cx - 185} y={cy + 5} anchor="end" size={16} weight={700} color={left ? C.red : C.accent}>
          {left ? 'N' : 'S'}
        </Label>
        <Label x={cx + 185} y={cy + 5} size={16} weight={700} color={left ? C.accent : C.red}>
          {left ? 'S' : 'N'}
        </Label>
      </g>
    );
  }

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'สนามแม่เหล็กจากกระแส: กำมือขวา นิ้วโป้งตามกระแส นิ้วที่งอคือทิศ B', en: 'Fields from currents: grip with the right hand, thumb along I, curled fingers give B' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'แหล่งกำเนิด' : 'Source'}
            value={src}
            onChange={setSrc}
            options={[
              { value: 'wire', label: th ? 'ลวดตรงยาว' : 'Long straight wire' },
              { value: 'loop', label: th ? 'ขดลวดวงกลม' : 'Circular coil' },
              { value: 'solenoid', label: th ? 'โซลีนอยด์' : 'Solenoid' },
            ]}
          />
          <Toggle
            label={th ? 'ทิศกระแส' : 'Current direction'}
            value={out ? 'a' : 'b'}
            onChange={(x) => setOut(x === 'a')}
            options={[
              { value: 'a', label: th ? 'ทิศ ก' : 'Way A' },
              { value: 'b', label: th ? 'กลับทิศ' : 'Reversed' },
            ]}
          />
          <Slider label={th ? 'กระแส I' : 'Current I'} value={I} min={1} max={50} step={1} unit="A" onChange={setI} />
          {src === 'wire' && <Slider label={th ? 'ระยะจากลวด r' : 'Distance r'} value={rcm} min={1} max={10} step={0.5} unit="cm" onChange={setR} />}
          {src === 'loop' && <Slider label={th ? 'จำนวนรอบ N' : 'Turns N'} value={N} min={1} max={200} step={1} onChange={setN} />}
          {src === 'loop' && <Slider label={th ? 'รัศมีขด a' : 'Coil radius a'} value={rcm} min={1} max={10} step={0.5} unit="cm" onChange={setR} />}
          {src === 'solenoid' && <Slider label={th ? 'จำนวนรอบต่อเมตร n' : 'Turns per metre n'} value={n} min={200} max={10000} step={100} unit="/m" onChange={setNn} />}
        </>
      }
      readout={
        <Readout
          rows={[
            {
              label: src === 'wire' ? 'B = μ₀I/(2πr)' : src === 'loop' ? 'B = μ₀NI/(2a)' : 'B = μ₀ n I',
              value: `${sci(B)} T`,
              strong: true,
              color: C.green,
            },
            { label: 'B (gauss)', value: `${sci(B * 1e4)} G` },
            { label: 'μ₀', value: '4π × 10⁻⁷ T·m/A' },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'เส้นสนามแม่เหล็กรอบกระแส' : 'Magnetic field lines around a current'}>
        {drawing}
        <Label x={548} y={24} anchor="end" size={11} color={C.dim}>
          ⊙ {th ? 'กระแสพุ่งออก' : 'current out'} · ⊗ {th ? 'กระแสพุ่งเข้า' : 'current in'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 32 · Motional emf: a rod sliding on rails ───────────────────────────

function MotionalFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [B, setB] = useState(params?.B ?? 0.5);
  const [L, setL] = useState(params?.L ?? 0.4);
  const [v, setV] = useState(params?.v ?? 3);
  const [R, setR] = useState(params?.R ?? 2);
  const [out, setOut] = useState((params?.out ?? 0) === 1);
  const anim = useAnim({ duration: 5, loop: true });
  const emf = B * L * v;
  const I = emf / R;
  const F = I * L * B;
  const P = F * v;
  const top = 60;
  const gap = 50 + 120 * ((L - 0.1) / 0.9);
  const bot = top + gap;
  const x0 = 150;
  const rx = x0 + 40 + 300 * ((anim.t / 5) % 1);
  // B into page + rod moving right → current up the rod → counter-clockwise loop.
  const ccw = !out;
  const flow = (anim.t * 1.2) % 1;
  const loopPts: [number, number][] = ccw
    ? [
        [rx, bot],
        [rx, top],
        [x0, top],
        [x0, bot],
        [rx, bot],
      ]
    : [
        [rx, top],
        [rx, bot],
        [x0, bot],
        [x0, top],
        [rx, top],
      ];
  const per = [0, 1, 2, 3].map((i) => Math.hypot(loopPts[i + 1]![0] - loopPts[i]![0], loopPts[i + 1]![1] - loopPts[i]![1]));
  const total = per.reduce((s, x) => s + x, 0);
  const at = (d: number): [number, number] => {
    let rest = d;
    for (let i = 0; i < 4; i++) {
      const seg = per[i]!;
      if (rest <= seg) {
        const [ax, ay] = loopPts[i]!;
        const [bx, by] = loopPts[i + 1]!;
        return [ax + ((bx - ax) * rest) / seg, ay + ((by - ay) * rest) / seg];
      }
      rest -= seg;
    }
    return loopPts[0]!;
  };
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'แรงเคลื่อนไฟฟ้าจากการเคลื่อนที่ (Motional emf): แท่งโลหะตัดเส้นสนาม emf = BLv', en: 'Motional emf: a rod cutting field lines, emf = BLv' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'ทิศสนาม' : 'Field'}
            value={out ? 'out' : 'in'}
            onChange={(x) => setOut(x === 'out')}
            options={[
              { value: 'in', label: th ? 'B เข้ากระดาษ ×' : 'B into page ×' },
              { value: 'out', label: th ? 'B ออกจากกระดาษ •' : 'B out of page •' },
            ]}
          />
          <Slider label={th ? 'สนาม B' : 'Field B'} value={B} min={0.1} max={1.5} step={0.05} unit="T" onChange={setB} />
          <Slider label={th ? 'ความยาวแท่ง L' : 'Rod length L'} value={L} min={0.1} max={1} step={0.05} unit="m" onChange={setL} />
          <Slider label={th ? 'อัตราเร็ว v' : 'Speed v'} value={v} min={0.5} max={10} step={0.5} unit="m/s" onChange={setV} />
          <Slider label={th ? 'ความต้านทาน R' : 'Resistance R'} value={R} min={0.5} max={10} step={0.5} unit="Ω" onChange={setR} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'emf = BLv', value: `${fmt(emf, 3)} V`, strong: true, color: C.accent },
            { label: 'I = emf / R', value: `${fmt(I, 3)} A`, color: C.amber },
            { label: th ? 'แรงต้าน F = ILB' : 'Drag F = ILB', value: `${fmt(F, 4)} N`, color: C.warm },
            { label: 'P = Fv = I²R', value: `${fmt(P, 3)} W` },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'แท่งโลหะเลื่อนบนรางในสนามแม่เหล็ก' : 'A rod sliding on rails in a magnetic field'}>
        <FieldGrid x={20} y={20} w={520} h={270} out={out} />
        <line x1={x0} y1={top} x2={530} y2={top} stroke={C.dim} strokeWidth={4} />
        <line x1={x0} y1={bot} x2={530} y2={bot} stroke={C.dim} strokeWidth={4} />
        <path d={linePath([[x0, top], [x0, top + gap * 0.3], [x0 - 10, top + gap * 0.36], [x0 + 10, top + gap * 0.44], [x0 - 10, top + gap * 0.52], [x0 + 10, top + gap * 0.6], [x0, top + gap * 0.66], [x0, bot]])} fill="none" stroke={C.ink} strokeWidth={2.5} />
        <Label x={x0 - 18} y={top + gap / 2 + 4} anchor="end" size={13} color={C.ink}>
          R
        </Label>
        <line x1={rx} y1={top - 10} x2={rx} y2={bot + 10} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        {I > 0 &&
          [0, 0.25, 0.5, 0.75].map((k) => {
            const [px, py] = at(((k + flow) % 1) * total);
            return <circle key={k} cx={px} cy={py} r={4} fill={C.amber} />;
          })}
        <Vec x1={rx + 12} y1={top - 22} x2={rx + 62} y2={top - 22} color={C.green} label="v" />
        <Vec x1={rx - 12} y1={bot + 22} x2={rx - 12 - (20 + 40 * clamp(F / 1, 0, 1))} y2={bot + 22} color={C.warm} label="F" labelDx={-16} labelDy={16} />
        <Label x={300} y={292} anchor="middle" size={11} color={C.dim}>
          {ccw ? (th ? 'กระแสวนทวนเข็มนาฬิกา (เลนซ์: ต้านฟลักซ์ที่เพิ่มขึ้น)' : 'current runs counter-clockwise (Lenz: opposes the rising flux)') : th ? 'กระแสวนตามเข็มนาฬิกา (เลนซ์: ต้านฟลักซ์ที่เพิ่มขึ้น)' : 'current runs clockwise (Lenz: opposes the rising flux)'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 32–33 · Rotating coil: flux and emf (AC generator / DC with commutator) ─

function GeneratorFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [N, setN] = useState(params?.N ?? 100);
  const [B, setB] = useState(params?.B ?? 0.3);
  const [Acm, setA] = useState(params?.A ?? 200);
  const [f, setF] = useState(params?.f ?? 50);
  const [dc, setDc] = useState((params?.dc ?? 0) === 1);
  const anim = useAnim({ duration: 8, loop: true });
  const A = Acm * 1e-4;
  const w = 2 * Math.PI * f;
  const phiMax = B * A;
  const emf0 = N * B * A * w;
  // Shown slowed down: one turn every 4 s of animation.
  const ang = ((2 * Math.PI * anim.t) / 4) % (2 * Math.PI);
  const cx = 130;
  const cy = 150;
  const half = 70;
  // Coil seen end-on; its normal makes angle `ang` with B (B points right).
  const nx = Math.cos(ang);
  const ny = -Math.sin(ang);
  // Coil plane is perpendicular to the normal.
  const ex = -ny;
  const ey = nx;
  const gx = 290;
  const gw = 250;
  const gTop = 40;
  const gH = 100;
  const eTop = 170;
  const curve = (fn: (a: number) => number, top: number) =>
    linePath(
      Array.from({ length: 121 }, (_, i): [number, number] => {
        const a = (i / 120) * 4 * Math.PI;
        return [gx + (gw * i) / 120, top + gH / 2 - (gH / 2 - 6) * fn(a)];
      }),
    );
  const emfFn = (a: number) => (dc ? Math.abs(Math.sin(a)) : Math.sin(a));
  const cursorX = gx + (gw * ang) / (4 * Math.PI);
  const cursor2 = cursorX + gw / 2;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ขดลวดหมุนในสนามแม่เหล็ก: ฟลักซ์ Φ = BA cos ωt และ emf = NBAω sin ωt', en: 'A coil turning in a field: flux Φ = BA cos ωt and emf = NBAω sin ωt' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'ตัวเก็บกระแส' : 'Output'}
            value={dc ? 'dc' : 'ac'}
            onChange={(x) => setDc(x === 'dc')}
            options={[
              { value: 'ac', label: th ? 'วงแหวนลื่น → AC' : 'Slip rings → AC' },
              { value: 'dc', label: th ? 'คอมมิวเทเตอร์ → DC' : 'Commutator → DC' },
            ]}
          />
          <Slider label={th ? 'จำนวนรอบ N' : 'Turns N'} value={N} min={10} max={500} step={10} onChange={setN} />
          <Slider label={th ? 'สนาม B' : 'Field B'} value={B} min={0.05} max={1} step={0.05} unit="T" onChange={setB} />
          <Slider label={th ? 'พื้นที่ขด A' : 'Coil area A'} value={Acm} min={10} max={500} step={10} unit="cm²" onChange={setA} />
          <Slider label={th ? 'ความถี่การหมุน f' : 'Rotation rate f'} value={f} min={1} max={400} step={1} unit="Hz" onChange={setF} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'ω = 2πf', value: `${fmt(w, 1)} rad/s` },
            { label: 'Φ_max = BA', value: `${sci(phiMax)} Wb` },
            { label: 'emf₀ = NBAω', value: `${fmt(emf0, 1)} V`, strong: true, color: C.accent },
            { label: dc ? (th ? 'ค่าเฉลี่ย = 0.637 emf₀' : 'average = 0.637 emf₀') : 'emf_rms = 0.707 emf₀', value: `${fmt(dc ? (2 / Math.PI) * emf0 : emf0 / Math.SQRT2, 1)} V` },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'ขดลวดหมุนและกราฟ emf' : 'A rotating coil and its emf graph'}>
        <rect x={20} y={40} width={26} height={220} rx={4} fill={C.red} opacity={0.85} />
        <rect x={214} y={40} width={26} height={220} rx={4} fill={C.accent} opacity={0.85} />
        <Label x={33} y={155} anchor="middle" size={14} weight={700} color={C.paper}>
          N
        </Label>
        <Label x={227} y={155} anchor="middle" size={14} weight={700} color={C.paper}>
          S
        </Label>
        {[80, 120, 180, 220].map((y) => (
          <Vec key={y} x1={50} y1={y} x2={210} y2={y} color={C.faint} width={1.4} />
        ))}
        <line x1={cx - half * ex} y1={cy - half * ey} x2={cx + half * ex} y2={cy + half * ey} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <Vec x1={cx} y1={cy} x2={cx + 50 * nx} y2={cy + 50 * ny} color={C.violet} width={2} label="n̂" />
        <Label x={130} y={285} anchor="middle" size={11} color={C.dim}>
          {th ? `มุม θ = ${fmt((ang * 180) / Math.PI, 0)}°` : `angle θ = ${fmt((ang * 180) / Math.PI, 0)}°`}
        </Label>
        <Axes x={gx} y={gTop} w={gw} h={gH} yLabel="Φ" xLabel="t" />
        <path d={curve((a) => Math.cos(a), gTop)} fill="none" stroke={C.violet} strokeWidth={2} />
        <Axes x={gx} y={eTop} w={gw} h={gH} yLabel="emf" xLabel="t" />
        <line x1={gx} y1={eTop + gH / 2} x2={gx + gw} y2={eTop + gH / 2} stroke={C.dim} strokeDasharray="3 3" />
        <path d={curve(emfFn, eTop)} fill="none" stroke={C.accent} strokeWidth={2} />
        {[cursorX, cursor2].map((x, i) => (
          <g key={i}>
            <line x1={x} y1={gTop} x2={x} y2={eTop + gH} stroke={C.warm} strokeWidth={1} opacity={0.7} />
            <circle cx={x} cy={gTop + gH / 2 - (gH / 2 - 6) * Math.cos(ang)} r={4} fill={C.violet} />
            <circle cx={x} cy={eTop + gH / 2 - (gH / 2 - 6) * emfFn(ang)} r={4} fill={C.accent} />
          </g>
        ))}
        <Label x={gx + gw} y={eTop + gH + 26} anchor="end" size={11} color={C.dim}>
          {th ? 'Φ สูงสุดเมื่อ emf = 0 และกลับกัน' : 'Φ is largest when emf = 0, and vice versa'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 33 · DC motor: back emf sets the current ─────────────────────────────

function MotorFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [V, setV] = useState(params?.V ?? 120);
  const [Ra, setRa] = useState(params?.Ra ?? 0.5);
  const [Eb, setEb] = useState(params?.Eb ?? 110);
  const eb = Math.min(Eb, V);
  const anim = useAnim({ duration: 6, loop: true });
  const I = (V - eb) / Ra;
  const Pin = V * I;
  const Pmech = eb * I;
  const Ploss = I * I * Ra;
  const eff = V > 0 ? eb / V : 0;
  const speed = V > 0 ? eb / V : 0;
  const rot = 2 * Math.PI * anim.t * 0.6 * speed;
  const cx = 120;
  const cy = 150;
  const bars = [
    { label: th ? 'กำลังเข้า VI' : 'Input VI', val: Pin, color: C.accent },
    { label: th ? 'กำลังกล E_b·I' : 'Mechanical E_b·I', val: Pmech, color: C.green },
    { label: th ? 'ความร้อน I²R_a' : 'Heat I²R_a', val: Ploss, color: C.red },
  ];
  const pMaxScale = (V * V) / Ra;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'มอเตอร์ไฟฟ้ากระแสตรง: แรงเคลื่อนไฟฟ้าต้านกลับ (back emf) คุมกระแส I = (V − E_b)/R_a', en: 'DC motor: the back emf sets the current, I = (V − E_b)/R_a' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'แรงดันจ่าย V' : 'Line voltage V'} value={V} min={12} max={240} step={4} unit="V" onChange={setV} />
          <Slider label={th ? 'ความต้านทานอาร์เมเจอร์ R_a' : 'Armature resistance R_a'} value={Ra} min={0.1} max={5} step={0.1} unit="Ω" onChange={setRa} />
          <Slider label={th ? 'back emf E_b (โตตามความเร็วรอบ)' : 'Back emf E_b (grows with speed)'} value={eb} min={0} max={V} step={1} unit="V" onChange={setEb} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'I = (V − E_b)/R_a', value: `${fmt(I, 2)} A`, strong: true, color: C.amber },
            { label: 'P_in = VI', value: `${fmt(Pin, 0)} W` },
            { label: 'P_mech = E_b I', value: `${fmt(Pmech, 0)} W`, color: C.green },
            { label: 'I²R_a', value: `${fmt(Ploss, 0)} W`, color: C.red },
            { label: th ? 'ประสิทธิภาพ = E_b/V' : 'efficiency = E_b/V', value: `${fmt(eff * 100, 1)} %` },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'มอเตอร์และแผนภูมิกำลัง' : 'A motor and its power bars'}>
        <circle cx={cx} cy={cy} r={80} fill={C.paper} stroke={C.ink} strokeWidth={2} />
        {[0, 1, 2].map((k) => {
          const a = rot + (k * 2 * Math.PI) / 3;
          return <line key={k} x1={cx} y1={cy} x2={cx + 70 * Math.cos(a)} y2={cy + 70 * Math.sin(a)} stroke={C.accent} strokeWidth={8} strokeLinecap="round" />;
        })}
        <circle cx={cx} cy={cy} r={14} fill={C.ink} />
        <Label x={cx} y={258} anchor="middle" size={12} color={C.dim}>
          {eb < 0.5 ? (th ? 'ตอนเริ่มหมุน: ไม่มี back emf กระแสพุ่งสูง' : 'At start: no back emf, huge current') : th ? `ความเร็ว ≈ ${fmt(speed * 100, 0)}% ของรอบไร้โหลด` : `speed ≈ ${fmt(speed * 100, 0)}% of no-load speed`}
        </Label>
        {bars.map((b, i) => {
          const y = 60 + i * 70;
          const wBar = 300 * clamp(b.val / pMaxScale, 0, 1);
          return (
            <g key={i}>
              <Label x={240} y={y - 8} size={12} color={C.ink}>
                {b.label}
              </Label>
              <rect x={240} y={y} width={300} height={22} rx={4} fill={C.paper} stroke={C.grid} />
              <rect x={240} y={y} width={Math.max(1, wBar)} height={22} rx={4} fill={b.color} opacity={0.85} />
              <Label x={536} y={y + 16} anchor="end" size={11} color={C.ink}>
                {fmt(b.val, 0)} W
              </Label>
            </g>
          );
        })}
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 34 · RC charging / discharging and RL current build-up ──────────────

type TcMode = 'rc-charge' | 'rc-discharge' | 'rl';

function TimeConstantFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<TcMode>(params?.mode === 1 ? 'rc-discharge' : params?.mode === 2 ? 'rl' : 'rc-charge');
  const [emf, setEmf] = useState(params?.E ?? 12);
  const [Rk, setRk] = useState(params?.R ?? 200); // kΩ for RC, Ω for RL
  const [Cu, setCu] = useState(params?.C ?? 50); // μF
  const [Lh, setLh] = useState(params?.L ?? 0.5); // H
  const [Rl, setRl] = useState(params?.Rl ?? 10); // Ω
  const anim = useAnim({ duration: 6 });
  const { reset } = anim;
  useEffect(() => reset(), [mode, emf, Rk, Cu, Lh, Rl, reset]);

  const rc = mode !== 'rl';
  const tau = rc ? Rk * 1e3 * Cu * 1e-6 : Lh / Rl;
  const tNow = (clamp(anim.t, 0, 5) / 5) * 5 * tau;
  const x = tNow / tau;
  const ex = Math.exp(-x);
  // Plotted quantity (0..1 of its scale) and the current, both normalised.
  const curveFn = (u: number) => (mode === 'rc-charge' ? 1 - Math.exp(-u) : mode === 'rc-discharge' ? Math.exp(-u) : 1 - Math.exp(-u));
  const curFn = (u: number) => (mode === 'rl' ? 1 - Math.exp(-u) : Math.exp(-u));
  const gx = 60;
  const gy = 40;
  const gw = 460;
  const gh = 200;
  const px = (u: number) => gx + (gw * u) / 5;
  const py = (y: number) => gy + gh - gh * y;
  const path = (fn: (u: number) => number) => linePath(Array.from({ length: 101 }, (_, i): [number, number] => [px((i / 100) * 5), py(fn((i / 100) * 5))]));
  const q0 = rc ? Cu * 1e-6 * emf : 0;
  const i0 = rc ? emf / (Rk * 1e3) : emf / Rl;
  const mainLabel = mode === 'rl' ? 'i' : 'q';
  const markY = mode === 'rc-discharge' ? 0.368 : 0.632;

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ค่าคงตัวเวลา (time constant): RC และ L/R บอกว่าวงจร "ช้า" แค่ไหน', en: 'Time constants: RC and L/R say how slowly a circuit settles' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'วงจร' : 'Circuit'}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'rc-charge', label: th ? 'RC อัดประจุ' : 'RC charging' },
              { value: 'rc-discharge', label: th ? 'RC คายประจุ' : 'RC discharging' },
              { value: 'rl', label: th ? 'RL กระแสเพิ่ม' : 'RL build-up' },
            ]}
          />
          <Slider label={th ? 'แรงเคลื่อน ℰ (หรือแรงดันเริ่ม)' : 'emf ℰ (or starting voltage)'} value={emf} min={1} max={24} step={1} unit="V" onChange={setEmf} />
          {rc && <Slider label="R" value={Rk} min={10} max={500} step={10} unit="kΩ" onChange={setRk} />}
          {rc && <Slider label="C" value={Cu} min={5} max={200} step={5} unit="μF" onChange={setCu} />}
          {!rc && <Slider label="L" value={Lh} min={0.05} max={2} step={0.05} unit="H" onChange={setLh} />}
          {!rc && <Slider label="R" value={Rl} min={1} max={50} step={1} unit="Ω" onChange={setRl} />}
        </>
      }
      readout={
        <Readout
          rows={[
            { label: rc ? 'τ = RC' : 'τ = L/R', value: `${sci(tau)} s`, strong: true, color: C.accent },
            { label: 't', value: `${sci(tNow)} s (= ${fmt(x, 2)}τ)` },
            ...(rc
              ? [
                  { label: mode === 'rc-charge' ? 'q = Cℰ(1 − e^(−t/τ))' : 'q = q₀e^(−t/τ)', value: `${sci((mode === 'rc-charge' ? 1 - ex : ex) * q0)} C`, color: C.violet },
                  { label: 'i = i₀e^(−t/τ)', value: `${sci(i0 * ex)} A`, color: C.warm },
                ]
              : [{ label: 'i = (ℰ/R)(1 − e^(−t/τ))', value: `${sci(i0 * (1 - ex))} A`, color: C.warm }]),
          ]}
        />
      }
    >
      <Stage w={560} h={290} label={th ? 'กราฟเอกซ์โพเนนเชียลของวงจร RC/RL' : 'Exponential curves of an RC or RL circuit'}>
        <Axes x={gx} y={gy} w={gw} h={gh} xLabel={th ? 'เวลา (หน่วย τ)' : 'time (in τ)'} yLabel={rc ? (th ? 'q (ม่วง), i (ส้ม)' : 'q (violet), i (orange)') : th ? 'กระแส i' : 'current i'} />
        {[1, 2, 3, 4, 5].map((k) => (
          <Label key={k} x={px(k)} y={gy + gh + 16} anchor="middle" size={11} color={C.dim}>
            {k}τ
          </Label>
        ))}
        <line x1={px(1)} y1={gy} x2={px(1)} y2={gy + gh} stroke={C.accent} strokeDasharray="4 4" />
        <line x1={gx} y1={py(markY)} x2={px(1)} y2={py(markY)} stroke={C.accent} strokeDasharray="4 4" />
        <Label x={gx - 6} y={py(markY) + 4} anchor="end" size={11} color={C.accent}>
          {markY === 0.632 ? '63%' : '37%'}
        </Label>
        {rc && <path d={path(curFn)} fill="none" stroke={C.warm} strokeWidth={2} strokeDasharray={mode === 'rc-charge' ? undefined : '6 4'} />}
        <path d={path(curveFn)} fill="none" stroke={rc ? C.violet : C.warm} strokeWidth={2.5} />
        <circle cx={px(x)} cy={py(curveFn(x))} r={5} fill={rc ? C.violet : C.warm} />
        {rc && <circle cx={px(x)} cy={py(curFn(x))} r={4} fill={C.warm} />}
        <Label x={px(5)} y={gy - 8} anchor="end" size={11} color={C.dim}>
          {mainLabel === 'q' ? (mode === 'rc-charge' ? (th ? 'q → Cℰ เมื่อ t ยาว' : 'q → Cℰ after a long time') : th ? 'q และ i ลดลง 37% ทุก τ' : 'q and i drop to 37% each τ') : th ? 'i → ℰ/R เมื่อ t ยาว' : 'i → ℰ/R after a long time'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 35 · Series RLC: impedance triangle, phase and resonance ────────────

function RlcFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [R, setR] = useState(params?.R ?? 30);
  const [Lm, setLm] = useState(params?.L ?? 50); // mH
  const [Cu, setCu] = useState(params?.C ?? 20); // μF
  const [f, setF] = useState(params?.f ?? 200);
  const [V, setV] = useState(params?.V ?? 100);
  const anim = useAnim({ duration: 6, loop: true });
  const L = Lm * 1e-3;
  const C_ = Cu * 1e-6;
  const XL = 2 * Math.PI * f * L;
  const XC = 1 / (2 * Math.PI * f * C_);
  const X = XL - XC;
  const Z = Math.hypot(R, X);
  const I = V / Z;
  const phi = Math.atan2(X, R);
  const pf = R / Z;
  const P = V * I * pf;
  const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C_));

  // Impedance triangle (left panel).
  const ox = 40;
  const oy = 150;
  const sc = 110 / Math.max(R, Math.abs(X), 1);
  const rx = ox + R * sc;
  const ty = oy - clamp(X * sc, -120, 120);
  // Resonance curve (right top) over 0..fMax.
  const fMax = 1000;
  const gx = 300;
  const gy = 30;
  const gw = 240;
  const gh = 110;
  const Iof = (ff: number) => V / Math.hypot(R, 2 * Math.PI * ff * L - 1 / (2 * Math.PI * ff * C_));
  const Imax = V / R;
  const res = linePath(Array.from({ length: 161 }, (_, i): [number, number] => {
    const ff = 5 + (i / 160) * (fMax - 5);
    return [gx + (gw * ff) / fMax, gy + gh - gh * (Iof(ff) / Imax)];
  }));
  // Waves (right bottom): v leads i by φ. The x axis is read as time, so the
  // traces scroll left (newest at the right) and i, drawn shifted right by φ,
  // peaks later than v both in the still picture and while it moves.
  const wy = 230;
  const wh = 40;
  const t0 = anim.t * 1.5;
  const wave = (shift: number, amp: number) =>
    linePath(Array.from({ length: 121 }, (_, i): [number, number] => [gx + (gw * i) / 120, wy - amp * wh * Math.sin((i / 120) * 4 * Math.PI + t0 * 2 + shift)]));
  const ampI = clamp(I / Imax, 0.15, 1);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'วงจร RLC อนุกรม: Z = √(R² + (X_L − X_C)²) และเรโซแนนซ์เมื่อ X_L = X_C', en: 'Series RLC: Z = √(R² + (X_L − X_C)²), resonance when X_L = X_C' }}
      anim={anim}
      controls={
        <>
          <Slider label="R" value={R} min={5} max={100} step={1} unit="Ω" onChange={setR} />
          <Slider label="L" value={Lm} min={5} max={200} step={5} unit="mH" onChange={setLm} />
          <Slider label="C" value={Cu} min={1} max={100} step={1} unit="μF" onChange={setCu} />
          <Slider label={th ? 'ความถี่ f' : 'Frequency f'} value={f} min={20} max={1000} step={5} unit="Hz" onChange={setF} />
          <Slider label={th ? 'แรงดัน rms V' : 'rms voltage V'} value={V} min={10} max={230} step={5} unit="V" onChange={setV} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'X_L = 2πfL', value: `${fmt(XL, 1)} Ω`, color: C.green },
            { label: 'X_C = 1/(2πfC)', value: `${fmt(XC, 1)} Ω`, color: C.violet },
            { label: 'Z', value: `${fmt(Z, 1)} Ω`, strong: true },
            { label: 'I = V/Z', value: `${fmt(I, 3)} A`, color: C.warm },
            { label: 'φ', value: `${fmt((phi * 180) / Math.PI, 1)}° ${X > 0.05 ? (th ? '(V นำ I)' : '(V leads)') : X < -0.05 ? (th ? '(V ตาม I)' : '(V lags)') : ''}` },
            { label: 'cosφ', value: fmt(pf, 3) },
            { label: 'P = VI cosφ', value: `${fmt(P, 1)} W` },
            { label: 'f₀ = 1/(2π√(LC))', value: `${fmt(f0, 1)} Hz`, color: C.accent },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'สามเหลี่ยมอิมพีแดนซ์และกราฟเรโซแนนซ์' : 'Impedance triangle and resonance curve'}>
        <line x1={ox} y1={oy} x2={260} y2={oy} stroke={C.grid} />
        <Vec x1={ox} y1={oy} x2={rx} y2={oy} color={C.ink} label="R" labelDy={18} />
        {Math.abs(X * sc) > 2 && <Vec x1={rx} y1={oy} x2={rx} y2={ty} color={X > 0 ? C.green : C.violet} label="X_L − X_C" labelDx={6} labelDy={X > 0 ? 4 : 14} />}
        <Vec x1={ox} y1={oy} x2={rx} y2={ty} color={C.warm} label="Z" labelDx={-24} labelDy={X > 0 ? -6 : 18} />
        <Label x={ox + 30} y={oy + (X > 0 ? -8 : 18)} size={12} color={C.dim}>
          φ
        </Label>
        <Label x={ox} y={276} size={11} color={C.dim}>
          {Math.abs(X) < 0.05 * R ? (th ? 'เรโซแนนซ์: Z = R, I สูงสุด' : 'Resonance: Z = R, I largest') : X > 0 ? (th ? 'X_L > X_C: วงจรเชิงเหนี่ยวนำ' : 'X_L > X_C: inductive') : th ? 'X_C > X_L: วงจรเชิงความจุ' : 'X_C > X_L: capacitive'}
        </Label>
        <Axes x={gx} y={gy} w={gw} h={gh} xLabel="f" yLabel={th ? 'I เทียบ I สูงสุด' : 'I / I_max'} />
        <path d={res} fill="none" stroke={C.accent} strokeWidth={2} />
        {f0 <= fMax && <line x1={gx + (gw * f0) / fMax} y1={gy} x2={gx + (gw * f0) / fMax} y2={gy + gh} stroke={C.accent} strokeDasharray="4 4" />}
        <circle cx={gx + (gw * f) / fMax} cy={gy + gh - gh * (I / Imax)} r={5} fill={C.warm} />
        <line x1={gx} y1={wy} x2={gx + gw} y2={wy} stroke={C.grid} />
        <path d={wave(0, 1)} fill="none" stroke={C.ink} strokeWidth={2} />
        <path d={wave(-phi, ampI)} fill="none" stroke={C.warm} strokeWidth={2} />
        <Label x={gx} y={wy - wh - 8} size={11} color={C.dim}>
          {th ? 'v (ดำ) และ i (ส้ม): ห่างเฟสกัน φ' : 'v (black) and i (orange), φ apart'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 35 · Ideal transformer ───────────────────────────────────────────────

function TransformerFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [N1, setN1] = useState(params?.N1 ?? 400);
  const [N2, setN2] = useState(params?.N2 ?? 100);
  const [V1, setV1] = useState(params?.V1 ?? 115);
  const [RL, setRL] = useState(params?.R ?? 10);
  const anim = useAnim({ duration: 4, loop: true });
  const V2 = (V1 * N2) / N1;
  const I2 = V2 / RL;
  const I1 = (I2 * N2) / N1;
  const P = V2 * I2;
  const s = Math.sin((2 * Math.PI * anim.t) / 2);
  const turns = (n: number) => clamp(Math.round(n / 60), 2, 14);
  const coil = (x: number, n: number, color: string) => {
    const k = turns(n);
    const pts: ReactNode[] = [];
    for (let i = 0; i < k; i++) {
      const y = 75 + ((i + 0.5) * 150) / k;
      pts.push(<ellipse key={i} cx={x} cy={y} rx={26} ry={5} fill="none" stroke={color} strokeWidth={2} />);
    }
    return pts;
  };
  const up = N2 > N1;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'หม้อแปลงไฟฟ้าอุดมคติ: V₁/V₂ = N₁/N₂ และ V₁I₁ = V₂I₂', en: 'An ideal transformer: V₁/V₂ = N₁/N₂ and V₁I₁ = V₂I₂' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'รอบขดปฐมภูมิ N₁' : 'Primary turns N₁'} value={N1} min={50} max={1000} step={10} onChange={setN1} />
          <Slider label={th ? 'รอบขดทุติยภูมิ N₂' : 'Secondary turns N₂'} value={N2} min={10} max={1000} step={10} onChange={setN2} />
          <Slider label={th ? 'แรงดันเข้า V₁ (rms)' : 'Input voltage V₁ (rms)'} value={V1} min={10} max={240} step={5} unit="V" onChange={setV1} />
          <Slider label={th ? 'โหลด R' : 'Load R'} value={RL} min={1} max={100} step={1} unit="Ω" onChange={setRL} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'V₂ = V₁ N₂/N₁', value: `${fmt(V2, 1)} V`, strong: true, color: C.green },
            { label: 'I₂ = V₂/R', value: `${fmt(I2, 3)} A` },
            { label: 'I₁ = I₂ N₂/N₁', value: `${fmt(I1, 3)} A`, color: C.accent },
            { label: 'P = V₁I₁ = V₂I₂', value: `${fmt(P, 1)} W` },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'หม้อแปลงไฟฟ้า' : 'A transformer'}>
        <rect x={150} y={50} width={260} height={200} rx={8} fill="none" stroke={C.dim} strokeWidth={26} opacity={0.35} />
        <rect x={150} y={50} width={260} height={200} rx={8} fill="none" stroke={C.violet} strokeWidth={2} strokeDasharray="12 10" strokeDashoffset={anim.t * 40} opacity={Math.abs(s)} />
        <Label x={280} y={150} anchor="middle" size={12} color={C.violet}>
          {th ? 'ฟลักซ์สลับในแกนเหล็ก' : 'alternating flux in the iron core'}
        </Label>
        {coil(150, N1, C.accent)}
        {coil(410, N2, C.green)}
        <Label x={100} y={40} anchor="middle" size={12} weight={600} color={C.accent}>
          {th ? 'ปฐมภูมิ' : 'Primary'}
        </Label>
        <Label x={100} y={150} anchor="middle" size={13} color={C.accent}>
          {fmt(V1, 0)} V
        </Label>
        <Label x={100} y={170} anchor="middle" size={11} color={C.dim}>
          {`N₁ = ${N1}`}
        </Label>
        <Label x={470} y={40} anchor="middle" size={12} weight={600} color={C.green}>
          {th ? 'ทุติยภูมิ' : 'Secondary'}
        </Label>
        <Label x={480} y={150} anchor="middle" size={13} color={C.green}>
          {fmt(V2, 1)} V
        </Label>
        <Label x={480} y={170} anchor="middle" size={11} color={C.dim}>
          {`N₂ = ${N2}`}
        </Label>
        <Label x={280} y={285} anchor="middle" size={12} weight={600} color={C.ink}>
          {N1 === N2 ? (th ? 'อัตราส่วน 1:1 แรงดันเท่าเดิม' : '1:1, voltage unchanged') : up ? (th ? 'แปลงขึ้น (step-up): V เพิ่ม I ลด' : 'Step-up: V rises, I falls') : th ? 'แปลงลง (step-down): V ลด I เพิ่ม' : 'Step-down: V falls, I rises'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

export const phyMagFigures: Record<string, ComponentType<FigureProps>> = {
  'pmg-circle': CircleFigure,
  'pmg-wire-force': WireForceFigure,
  'pmg-field': FieldSourceFigure,
  'pmg-motional': MotionalFigure,
  'pmg-generator': GeneratorFigure,
  'pmg-motor': MotorFigure,
  'pmg-time-constant': TimeConstantFigure,
  'pmg-rlc': RlcFigure,
  'pmg-transformer': TransformerFigure,
};
