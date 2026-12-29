import { useEffect, useMemo, useState } from 'react';
import type { ComponentType } from 'react';
import type { FigureProps } from '../types';
import { Axes, C, FigureFrame, Label, Readout, Slider, Stage, Toggle, Vec, deg, fmt, useAnim } from './kit';

// Physics figures (Tang course). Register each one in `physicsFigures` below.

/** Block on an inclined plane: force decomposition, friction, net force and the resulting motion. */
function InclineFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [angle, setAngle] = useState(params?.angle ?? 30);
  const [mass, setMass] = useState(params?.mass ?? 15);
  const [pull, setPull] = useState(params?.pull ?? 50);
  const [fric, setFric] = useState(params?.friction ?? 10);
  const g = 10;
  const anim = useAnim({ duration: 3.5, loop: true });
  const { reset } = anim;
  useEffect(() => reset(), [angle, mass, pull, fric, reset]);

  const a = deg(angle);
  const W = mass * g;
  const along = W * Math.sin(a);
  const normal = W * Math.cos(a);
  // Friction opposes the way the block would move without it.
  const drive = pull - along; // + = up the slope
  const fNet = Math.abs(drive) > fric ? Math.sign(drive) * (Math.abs(drive) - fric) : 0;
  const acc = fNet / mass;
  const fricDir = drive === 0 ? 0 : -Math.sign(drive); // + = up the slope

  // Geometry: slope of fixed length from the bottom-left corner.
  const L = 300;
  const ox = 70;
  const oy = 300;
  const ux = Math.cos(a);
  const uy = -Math.sin(a);
  const nx = -Math.sin(a);
  const ny = -Math.cos(a);
  const half = 22;
  const s0 = L * 0.45;
  const disp = 0.5 * acc * anim.t * anim.t * 12; // 12 px per metre, for a visible slide
  // Keep the block on the middle of the slope so every arrow stays inside the stage.
  const s = Math.max(L * 0.32, Math.min(L * 0.78, s0 + disp));
  const cx = ox + ux * s + nx * half;
  const cy = oy + uy * s + ny * half;
  const k = Math.min(1.1, 80 / Math.max(W, pull, 1)); // px per newton

  const tip = (dx: number, dy: number, len: number) => ({ x2: cx + dx * len * k, y2: cy + dy * len * k });

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'วัตถุบนพื้นเอียง: แตกแรงแล้วหาแรงลัพธ์', en: 'Block on an incline: resolve forces, find the net force' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'มุมพื้นเอียง θ' : 'Angle θ'} value={angle} min={5} max={60} unit="°" onChange={setAngle} />
          <Slider label={th ? 'มวล m' : 'Mass m'} value={mass} min={1} max={30} unit="kg" onChange={setMass} />
          <Slider label={th ? 'แรงดึงขึ้นพื้นเอียง P' : 'Pull up the slope P'} value={pull} min={0} max={300} step={5} unit="N" onChange={setPull} />
          <Slider label={th ? 'แรงเสียดทาน f' : 'Friction f'} value={fric} min={0} max={60} unit="N" onChange={setFric} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'W = mg', value: `${fmt(W, 1)} N` },
            { label: 'mg sinθ', value: `${fmt(along, 1)} N`, color: C.red },
            { label: 'N = mg cosθ', value: `${fmt(normal, 1)} N`, color: C.green },
            { label: 'ΣF', value: `${fmt(Math.abs(fNet), 1)} N ${fNet > 0 ? (th ? 'ขึ้น' : 'up') : fNet < 0 ? (th ? 'ลง' : 'down') : ''}`, strong: true },
            { label: 'a = ΣF / m', value: `${fmt(Math.abs(acc), 2)} m/s²`, strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={380} label={th ? 'พื้นเอียงกับแรงที่กระทำต่อวัตถุ' : 'Incline with the forces on a block'}>
        {/* ground and slope */}
        <line x1={20} y1={oy} x2={540} y2={oy} stroke={C.faint} strokeWidth={2} />
        <path d={`M ${ox} ${oy} L ${ox + L * ux} ${oy} L ${ox + L * ux} ${oy + L * uy} Z`} fill="#dbe7f8" stroke={C.dim} strokeWidth={1.5} />
        <path d={`M ${ox + 46} ${oy} A 46 46 0 0 0 ${ox + 46 * ux} ${oy + 46 * uy}`} fill="none" stroke={C.dim} />
        <Label x={ox + 54} y={oy - 8} size={13} color={C.dim}>
          {`θ = ${angle}°`}
        </Label>

        {/* block */}
        <g transform={`rotate(${-angle} ${cx} ${cy})`}>
          <rect x={cx - half} y={cy - half} width={half * 2} height={half * 2} rx={4} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
          <Label x={cx} y={cy + 4} anchor="middle" size={12} weight={600}>
            {mass} kg
          </Label>
        </g>

        {/* forces */}
        <Vec x1={cx} y1={cy} {...tip(0, 1, W)} color={C.ink} label="mg" />
        <Vec x1={cx} y1={cy} {...tip(-ux, -uy, along)} color={C.red} label="mg sinθ" dashed labelDx={cx - ux * along * k - 66 < 6 ? 6 : -66} labelDy={16} />
        <Vec x1={cx} y1={cy} {...tip(-nx, -ny, normal)} color={C.dim} dashed width={2} />
        <Vec x1={cx} y1={cy} {...tip(nx, ny, normal)} color={C.green} label="N" />
        {pull > 0 && <Vec x1={cx} y1={cy} {...tip(ux, uy, pull)} color={C.accent} label="P" />}
        {fric > 0 && fricDir !== 0 && (
          <Vec x1={cx + nx * -half} y1={cy + ny * -half} x2={cx + nx * -half + ux * fricDir * fric * k} y2={cy + ny * -half + uy * fricDir * fric * k} color={C.warm} label="f" labelDy={16} />
        )}

        <Label x={540} y={28} anchor="end" size={12} color={C.dim}>
          g = 10 m/s²
        </Label>
        <Label x={540} y={48} anchor="end" size={13} weight={600} color={fNet === 0 ? C.green : C.accent}>
          {fNet === 0
            ? th
              ? 'แรงสมดุล: วัตถุอยู่นิ่ง'
              : 'Forces balance: block stays put'
            : th
              ? `ไถล${fNet > 0 ? 'ขึ้น' : 'ลง'} a = ${fmt(Math.abs(acc), 2)} m/s²`
              : `Slides ${fNet > 0 ? 'up' : 'down'} at ${fmt(Math.abs(acc), 2)} m/s²`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── helpers ────────────────────────────────────────────────────────────────

const G = 10;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const linePath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** Point at distance d along a polyline (wraps around its length). */
function along(pts: [number, number][], d: number): [number, number] {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]));
  const total = segs.reduce((a, b) => a + b, 0) || 1;
  let r = ((d % total) + total) % total;
  for (let i = 0; i < segs.length; i++) {
    const L = segs[i]!;
    if (r <= L) {
      const f = L === 0 ? 0 : r / L;
      const a = pts[i]!;
      const b = pts[i + 1]!;
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    r -= L;
  }
  return pts[pts.length - 1]!;
}

/** A small side-view car. */
function Car({ x, y, color = C.accent }: { x: number; y: number; color?: string }) {
  return (
    <g>
      <rect x={x - 26} y={y - 22} width={52} height={14} rx={4} fill={color} />
      <path d={`M ${x - 16} ${y - 22} L ${x - 10} ${y - 32} L ${x + 10} ${y - 32} L ${x + 18} ${y - 22} Z`} fill={color} opacity={0.85} />
      <circle cx={x - 15} cy={y - 6} r={6} fill={C.ink} />
      <circle cx={x + 15} cy={y - 6} r={6} fill={C.ink} />
    </g>
  );
}

// ─── 1. Kinematics: v–t graph drawn live ────────────────────────────────────

const vAt = (u: number, a: number, t: number) => Math.max(0, u + a * t);
function sAt(u: number, a: number, t: number) {
  if (a < 0) {
    const ts = -u / a;
    if (t > ts) return u * ts + 0.5 * a * ts * ts;
  }
  return u * t + 0.5 * a * t * t;
}

function KinematicsFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [u, setU] = useState(params?.u ?? 0);
  const [a, setA] = useState(params?.a ?? 2);
  const T = 8;
  const anim = useAnim({ duration: T });
  const { reset } = anim;
  useEffect(() => reset(), [u, a, reset]);
  const t = Math.min(anim.t, T);
  const v = vAt(u, a, t);
  const s = sAt(u, a, t);
  const vMax = Math.max(u, vAt(u, a, T), 1) * 1.15;
  const sMax = Math.max(sAt(u, a, T), 1);
  const carX = 60 + (s / sMax) * 440;
  const gx = 70;
  const gy = 120;
  const gw = 440;
  const gh = 160;
  const px = (tt: number) => gx + (tt / T) * gw;
  const py = (vv: number) => gy + gh - (vv / vMax) * gh;
  const N = 48;
  const pts: [number, number][] = Array.from({ length: N + 1 }, (_, i) => {
    const tt = (t * i) / N;
    return [px(tt), py(vAt(u, a, tt))];
  });
  const line = linePath(pts);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กราฟความเร็ว–เวลา (v–t): ความชัน = ความเร่ง, พื้นที่ใต้กราฟ = ระยะทาง', en: 'Velocity–time graph: slope = acceleration, area = distance' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความเร็วต้น u' : 'Initial velocity u'} value={u} min={0} max={20} unit="m/s" onChange={setU} />
          <Slider label={th ? 'ความเร่ง a' : 'Acceleration a'} value={a} min={-4} max={4} step={0.5} unit="m/s²" digits={1} onChange={setA} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 't', value: `${fmt(t, 1)} s` },
            { label: 'v = u + at', value: `${fmt(v, 1)} m/s`, color: C.accent, strong: true },
            { label: 's = ut + ½at²', value: `${fmt(s, 1)} m`, color: C.teal, strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={310} label={th ? 'รถวิ่งบนถนนและกราฟ v–t' : 'A car on a road and its v–t graph'}>
        <line x1={30} y1={78} x2={540} y2={78} stroke={C.dim} strokeWidth={2} />
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} x1={60 + f * 440} y1={78} x2={60 + f * 440} y2={86} stroke={C.faint} />
        ))}
        <Car x={carX} y={78} />
        <Label x={540} y={30} anchor="end" size={12} color={C.dim}>
          {th ? `ระยะทาง ${fmt(s, 1)} m` : `distance ${fmt(s, 1)} m`}
        </Label>
        <Axes x={gx} y={gy} w={gw} h={gh} xLabel="t (s)" yLabel="v (m/s)" />
        {[0, 2, 4, 6, 8].map((tt) => (
          <Label key={tt} x={px(tt)} y={gy + gh + 14} anchor="middle" size={10} color={C.dim}>
            {tt}
          </Label>
        ))}
        <Label x={gx - 6} y={gy + 10} anchor="end" size={10} color={C.dim}>
          {fmt(vMax, 0)}
        </Label>
        <path d={`${line} L ${px(t)} ${py(0)} L ${px(0)} ${py(0)} Z`} fill={C.teal} opacity={0.18} />
        <path d={line} fill="none" stroke={C.accent} strokeWidth={3} strokeLinecap="round" />
        <circle cx={px(t)} cy={py(v)} r={5} fill={C.accent} />
        <Label x={gx + 12} y={gy + gh - 10} size={12} color={C.teal} weight={600}>
          {th ? 'พื้นที่ = ระยะทาง' : 'area = distance'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 2. Free fall / throw up with a strobe ─────────────────────────────────

function FreeFallFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<'drop' | 'throw'>(params?.v0 ? 'throw' : 'drop');
  const [h, setH] = useState(params?.h ?? 20);
  const [v0, setV0] = useState(params?.v0 ?? 20);
  const tf = mode === 'drop' ? Math.sqrt((2 * h) / G) : (2 * v0) / G;
  const peak = mode === 'drop' ? h : (v0 * v0) / (2 * G);
  const anim = useAnim({ duration: tf });
  const { reset } = anim;
  useEffect(() => reset(), [mode, h, v0, reset]);
  const t = Math.min(anim.t, tf);
  const yAt = (tt: number) => (mode === 'drop' ? h - 0.5 * G * tt * tt : v0 * tt - 0.5 * G * tt * tt);
  const y = Math.max(0, yAt(t));
  const vel = mode === 'drop' ? -G * t : v0 - G * t;
  const scale = 240 / Math.max(peak, 1);
  const ys = (m: number) => 290 - m * scale;
  const step = peak <= 20 ? 5 : peak <= 50 ? 10 : 20;
  const ticks = Array.from({ length: Math.floor(peak / step) + 1 }, (_, i) => i * step);
  const ghosts = Array.from({ length: Math.floor(t / 0.5) + 1 }, (_, i) => i * 0.5).filter((tt) => tt <= t);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ตกอิสระ (Free fall): ภาพทุก 0.5 วินาที ระยะห่างยิ่งมากขึ้น', en: 'Free fall: a snapshot every 0.5 s, the gaps keep growing' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label="mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'drop', label: th ? 'ปล่อยจากที่สูง' : 'Drop from height' },
              { value: 'throw', label: th ? 'โยนขึ้นจากพื้น' : 'Throw up from ground' },
            ]}
          />
          {mode === 'drop' ? (
            <Slider label={th ? 'ความสูง h' : 'Height h'} value={h} min={5} max={80} step={5} unit="m" onChange={setH} />
          ) : (
            <Slider label={th ? 'ความเร็วต้น u (ขึ้น)' : 'Launch speed u (up)'} value={v0} min={5} max={30} unit="m/s" onChange={setV0} />
          )}
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 't', value: `${fmt(t, 2)} s` },
            { label: th ? 'ความสูง' : 'height', value: `${fmt(y, 1)} m` },
            { label: 'v', value: `${fmt(Math.abs(vel), 1)} m/s ${vel > 0.05 ? '↑' : vel < -0.05 ? '↓' : ''}`, color: C.accent },
            mode === 'drop'
              ? { label: 't = √(2h/g)', value: `${fmt(tf, 2)} s`, strong: true }
              : { label: 'H = u²/(2g)', value: `${fmt(peak, 1)} m`, strong: true },
            mode === 'drop'
              ? { label: 'v = √(2gh)', value: `${fmt(Math.sqrt(2 * G * h), 1)} m/s`, strong: true }
              : { label: th ? 't_up = u/g' : 't_up = u/g', value: `${fmt(v0 / G, 2)} s`, strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={310} label={th ? 'ลูกบอลตกอิสระ' : 'A falling ball'}>
        <line x1={20} y1={290} x2={540} y2={290} stroke={C.dim} strokeWidth={2} />
        {ticks.map((m) => (
          <g key={m}>
            <line x1={60} y1={ys(m)} x2={70} y2={ys(m)} stroke={C.dim} />
            <Label x={54} y={ys(m) + 4} anchor="end" size={10} color={C.dim}>
              {m} m
            </Label>
          </g>
        ))}
        <line x1={70} y1={ys(0)} x2={70} y2={ys(peak)} stroke={C.dim} />
        {mode === 'drop' && <rect x={150} y={ys(h)} width={44} height={290 - ys(h)} fill="#dbe7f8" stroke={C.dim} />}
        <line x1={250} y1={ys(peak)} x2={330} y2={ys(peak)} stroke={C.faint} strokeDasharray="4 4" />
        {ghosts.map((tt) => (
          <circle key={tt} cx={280} cy={ys(Math.max(0, yAt(tt)))} r={9} fill="none" stroke={C.faint} strokeWidth={1.5} />
        ))}
        <circle cx={280} cy={ys(y) - 10} r={10} fill={C.warm} />
        <Vec x1={300} y1={ys(y) - 10} x2={300} y2={ys(y) - 10 - vel * 3} color={C.accent} label="v" />
        <Vec x1={258} y1={ys(y) - 10} x2={258} y2={ys(y) + 20} color={C.red} label="g" labelDx={-18} labelDy={4} width={2} />
        <Label x={540} y={30} anchor="end" size={12} color={C.dim}>
          g = 10 m/s²
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 3. Equilibrium: lamp on two ropes + force triangle ─────────────────────

function TwoRopesFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [W, setW] = useState(params?.weight ?? 50);
  const [a1, setA1] = useState(params?.left ?? 37);
  const [a2, setA2] = useState(params?.right ?? 53);
  const anim = useAnim({ duration: 3 });
  const { reset } = anim;
  useEffect(() => reset(), [W, a1, a2, reset]);
  const s = Math.sin(deg(a1 + a2));
  const T1 = (W * Math.cos(deg(a2))) / s;
  const T2 = (W * Math.cos(deg(a1))) / s;
  const lx = 170;
  const ly = 190;
  const top = 36;
  const leftX = lx - (ly - top) / Math.tan(deg(a1));
  const rightX = lx + (ly - top) / Math.tan(deg(a2));
  const k1 = 80 / W;
  // force triangle, head to tail: W, then T1, then T2 closes it
  const k2 = 150 / W;
  const A: [number, number] = [470, 60];
  const B: [number, number] = [A[0], A[1] + W * k2];
  const Cc: [number, number] = [B[0] - T1 * Math.cos(deg(a1)) * k2, B[1] - T1 * Math.sin(deg(a1)) * k2];
  const p = clamp(anim.t / 2.4, 0, 1);
  const seg = (j: number, from: [number, number], to: [number, number], color: string, label: string) => {
    const f = clamp(p * 3 - j, 0, 1);
    if (f <= 0) return null;
    return <Vec x1={from[0]} y1={from[1]} x2={from[0] + (to[0] - from[0]) * f} y2={from[1] + (to[1] - from[1]) * f} color={color} label={f === 1 ? label : undefined} />;
  };
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'โคมแขวนด้วยเชือก 2 เส้น: แรงทั้งสามต่อหัวต่อหางได้สามเหลี่ยมปิด', en: 'A lamp on two ropes: the three forces close into a triangle' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'น้ำหนักโคม W' : 'Lamp weight W'} value={W} min={10} max={100} step={5} unit="N" onChange={setW} />
          <Slider label={th ? 'มุมเชือกซ้าย θ₁ (จากแนวราบ)' : 'Left rope θ₁ (from horizontal)'} value={a1} min={20} max={75} unit="°" onChange={setA1} />
          <Slider label={th ? 'มุมเชือกขวา θ₂ (จากแนวราบ)' : 'Right rope θ₂ (from horizontal)'} value={a2} min={20} max={75} unit="°" onChange={setA2} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'T₁ = W cosθ₂ / sin(θ₁+θ₂)', value: `${fmt(T1, 1)} N`, color: C.accent, strong: true },
            { label: 'T₂ = W cosθ₁ / sin(θ₁+θ₂)', value: `${fmt(T2, 1)} N`, color: C.green, strong: true },
            { label: 'ΣF_x = T₁cosθ₁ − T₂cosθ₂', value: fmt(T1 * Math.cos(deg(a1)) - T2 * Math.cos(deg(a2)), 2) },
            { label: 'ΣF_y = T₁sinθ₁ + T₂sinθ₂ − W', value: fmt(T1 * Math.sin(deg(a1)) + T2 * Math.sin(deg(a2)) - W, 2) },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'โคมแขวนกับสามเหลี่ยมแรง' : 'Hanging lamp and force triangle'}>
        <rect x={0} y={top - 10} width={360} height={10} fill={C.faint} />
        <line x1={leftX} y1={top} x2={lx} y2={ly} stroke={C.dim} strokeWidth={2} />
        <line x1={rightX} y1={top} x2={lx} y2={ly} stroke={C.dim} strokeWidth={2} />
        <path d={`M ${lx - 20} ${ly + 4} Q ${lx} ${ly - 14} ${lx + 20} ${ly + 4} L ${lx + 14} ${ly + 26} L ${lx - 14} ${ly + 26} Z`} fill={C.amber} />
        <Vec x1={lx} y1={ly} x2={lx - T1 * Math.cos(deg(a1)) * k1} y2={ly - T1 * Math.sin(deg(a1)) * k1} color={C.accent} label="T₁" labelDx={-24} />
        <Vec x1={lx} y1={ly} x2={lx + T2 * Math.cos(deg(a2)) * k1} y2={ly - T2 * Math.sin(deg(a2)) * k1} color={C.green} label="T₂" />
        <Vec x1={lx} y1={ly + 26} x2={lx} y2={ly + 26 + W * k1 * 0.9} color={C.ink} label="W" />
        <Label x={lx - 70} y={ly - 6} size={12} color={C.accent}>
          θ₁ {a1}°
        </Label>
        <Label x={lx + 40} y={ly - 6} size={12} color={C.green}>
          θ₂ {a2}°
        </Label>
        <line x1={380} y1={20} x2={380} y2={290} stroke={C.grid} />
        <Label x={470} y={36} anchor="middle" size={12} color={C.dim}>
          {th ? 'สามเหลี่ยมแรง' : 'Force triangle'}
        </Label>
        {seg(0, A, B, C.ink, 'W')}
        {seg(1, B, Cc, C.accent, 'T₁')}
        {seg(2, Cc, A, C.green, 'T₂')}
      </Stage>
    </FigureFrame>
  );
}

// ─── 4. Energy: roller coaster PE ↔ KE (+ heat) ─────────────────────────────

const TRACK: [number, number][] = [
  [0, 1],
  [0.3, 0.04],
  [0.55, 0.55],
  [0.78, 0.12],
  [1, 0.3],
];
function trackY(x: number) {
  for (let i = 0; i < TRACK.length - 1; i++) {
    const [x0, y0] = TRACK[i]!;
    const [x1, y1] = TRACK[i + 1]!;
    if (x <= x1) {
      const f = (x - x0) / (x1 - x0);
      return y0 + (y1 - y0) * (1 - Math.cos(Math.PI * f)) / 2;
    }
  }
  return TRACK[TRACK.length - 1]![1];
}

function CoasterFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [h, setH] = useState(params?.h ?? 30);
  const [m, setM] = useState(params?.mass ?? 500);
  const [loss, setLoss] = useState(params?.loss ?? 0);
  const anim = useAnim({ duration: 7 });
  const { reset } = anim;
  useEffect(() => reset(), [h, m, loss, reset]);
  const sim = useMemo(() => {
    const N = 300;
    const L = 120; // track length along x, metres
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= N; i++) {
      xs.push((i / N) * L);
      ys.push(trackY(i / N) * h);
    }
    const lens = xs.slice(1).map((x, i) => Math.hypot(x - xs[i]!, ys[i + 1]! - ys[i]!));
    const total = lens.reduce((a, b) => a + b, 0);
    const lossPerM = ((loss / 100) * m * G * h) / total;
    const ts = [0];
    const heats = [0];
    let t = 0;
    let heat = 0;
    let vPrev = 1;
    let stop = N;
    for (let i = 1; i <= N; i++) {
      heat += lossPerM * lens[i - 1]!;
      const ek = m * G * (h - ys[i]!) + 0.5 * m - heat;
      if (ek <= 0) {
        stop = i - 1;
        break;
      }
      const v = Math.sqrt((2 * ek) / m);
      t += lens[i - 1]! / ((v + vPrev) / 2);
      vPrev = v;
      ts.push(t);
      heats.push(heat);
    }
    return { xs, ys, ts, heats, stop, total: t };
  }, [h, m, loss]);
  const simT = (Math.min(anim.t, 6) / 6) * sim.total;
  let i = 0;
  while (i < sim.stop && sim.ts[i + 1]! <= simT) i++;
  const y = sim.ys[i]!;
  const heat = sim.heats[i]!;
  const E0 = m * G * h;
  const PE = m * G * y;
  const KE = Math.max(0, E0 - PE - heat);
  const v = Math.sqrt((2 * KE) / m);
  const X = (xm: number) => 30 + (xm / 120) * 500;
  const Y = (ym: number) => 280 - (ym / h) * 170;
  const track = linePath(sim.xs.map((xm, j) => [X(xm), Y(sim.ys[j]!)]));
  const bar = (label: string, val: number, color: string, row: number) => (
    <g>
      <Label x={360} y={28 + row * 20} size={11} color={C.dim}>
        {label}
      </Label>
      <rect x={400} y={18 + row * 20} width={140} height={12} rx={3} fill={C.paper} stroke={C.grid} />
      <rect x={400} y={18 + row * 20} width={(140 * val) / E0} height={12} rx={3} fill={color} />
    </g>
  );
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'รถไฟเหาะ: พลังงานศักย์ (PE) แลกกับพลังงานจลน์ (KE) ผลรวมคงที่', en: 'Roller coaster: PE trades for KE, the total stays the same' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความสูงจุดปล่อย h' : 'Start height h'} value={h} min={10} max={50} step={5} unit="m" onChange={setH} />
          <Slider label={th ? 'มวลรถ m' : 'Cart mass m'} value={m} min={100} max={1000} step={50} unit="kg" onChange={setM} />
          <Slider label={th ? 'พลังงานที่เสียเป็นความร้อน (แรงเสียดทาน)' : 'Energy lost to friction'} value={loss} min={0} max={60} step={5} unit="%" onChange={setLoss} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'ความสูงตอนนี้' : 'height now', value: `${fmt(y, 1)} m` },
            { label: 'PE = mgh', value: `${fmt(PE / 1000, 1)} kJ`, color: C.accent },
            { label: 'KE = ½mv²', value: `${fmt(KE / 1000, 1)} kJ`, color: C.warm },
            { label: th ? 'ความร้อน' : 'heat', value: `${fmt(heat / 1000, 1)} kJ`, color: C.red },
            { label: 'v', value: `${fmt(v, 1)} m/s`, strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'รถไฟเหาะกับแถบพลังงาน' : 'Roller coaster with energy bars'}>
        <line x1={20} y1={280} x2={540} y2={280} stroke={C.faint} strokeWidth={2} />
        <path d={track} fill="none" stroke={C.dim} strokeWidth={3} />
        <line x1={X(0)} y1={Y(h)} x2={540} y2={Y(h)} stroke={C.faint} strokeDasharray="4 5" />
        <circle cx={X(sim.xs[i]!)} cy={Y(y) - 9} r={9} fill={C.warm} stroke={C.ink} strokeWidth={1.5} />
        {bar('PE', PE, C.accent, 0)}
        {bar('KE', KE, C.warm, 1)}
        {bar(th ? 'ร้อน' : 'heat', heat, C.red, 2)}
        {i >= sim.stop && sim.stop < sim.xs.length - 1 && (
          <Label x={X(sim.xs[i]!)} y={Y(y) - 26} anchor="middle" size={12} weight={600} color={C.red}>
            {th ? 'พลังงานหมด หยุด' : 'out of energy'}
          </Label>
        )}
      </Stage>
    </FigureFrame>
  );
}

// ─── 5. Braking: KE → heat, work = F·d ──────────────────────────────────────

function BrakingFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [m, setM] = useState(params?.mass ?? 1300);
  const [v, setV] = useState(params?.v ?? 20);
  const [F, setF] = useState(params?.force ?? 8000);
  const a = F / m;
  const tStop = v / a;
  const d = (v * v) / (2 * a);
  const anim = useAnim({ duration: 4.5 });
  const { reset } = anim;
  useEffect(() => reset(), [m, v, F, reset]);
  const tau = (Math.min(anim.t, 4) / 4) * tStop;
  const vNow = Math.max(0, v - a * tau);
  const sNow = v * tau - 0.5 * a * tau * tau;
  const KE0 = 0.5 * m * v * v;
  const KE = 0.5 * m * vNow * vNow;
  const x = 70 + (sNow / d) * 380;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'เบรกรถ: งานของแรงเบรกเปลี่ยนพลังงานจลน์เป็นความร้อน', en: 'Braking: the brake force does work that turns KE into heat' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'มวลรถ m' : 'Mass m'} value={m} min={500} max={3000} step={100} unit="kg" onChange={setM} />
          <Slider label={th ? 'ความเร็วตอนเริ่มเบรก v' : 'Speed when braking v'} value={v} min={5} max={40} unit="m/s" onChange={setV} />
          <Slider label={th ? 'แรงเบรก F' : 'Brake force F'} value={F} min={2000} max={20000} step={500} unit="N" onChange={setF} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'a = F/m', value: `${fmt(a, 2)} m/s²` },
            { label: 'KE = ½mv²', value: `${fmt(KE0 / 1000, 1)} kJ`, color: C.warm },
            { label: 'd = KE/F = v²/(2a)', value: `${fmt(d, 1)} m`, strong: true },
            { label: 't = v/a', value: `${fmt(tStop, 2)} s` },
          ]}
        />
      }
    >
      <Stage w={560} h={230} label={th ? 'รถเบรกจนหยุด' : 'A car braking to a stop'}>
        <line x1={30} y1={150} x2={540} y2={150} stroke={C.dim} strokeWidth={2} />
        <line x1={70} y1={150} x2={70} y2={160} stroke={C.dim} />
        <line x1={450} y1={150} x2={450} y2={160} stroke={C.dim} />
        <Label x={260} y={176} anchor="middle" size={12} color={C.dim}>
          {th ? `ระยะเบรก d = ${fmt(d, 1)} m` : `stopping distance d = ${fmt(d, 1)} m`}
        </Label>
        <Car x={x} y={150} />
        {vNow > 0.1 && <Vec x1={x} y1={112} x2={x + 6 + vNow * 2.2} y2={112} color={C.accent} label="v" />}
        {vNow > 0.1 && <Vec x1={x - 6} y1={134} x2={x - 10 - F / 400} y2={134} color={C.red} label="F" labelDx={-18} />}
        <Label x={30} y={34} size={11} color={C.dim}>
          KE
        </Label>
        <rect x={70} y={24} width={200} height={12} rx={3} fill={C.paper} stroke={C.grid} />
        <rect x={70} y={24} width={(200 * KE) / KE0} height={12} rx={3} fill={C.warm} />
        <Label x={30} y={56} size={11} color={C.dim}>
          {th ? 'ร้อน' : 'heat'}
        </Label>
        <rect x={70} y={46} width={200} height={12} rx={3} fill={C.paper} stroke={C.grid} />
        <rect x={70} y={46} width={(200 * (KE0 - KE)) / KE0} height={12} rx={3} fill={C.red} />
        <Label x={290} y={46} size={12} color={C.dim}>
          {th ? 'ไม่อนุรักษ์ (non-conservative)' : 'non-conservative'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 6. Momentum: carts colliding ────────────────────────────────────────────

function CollisionFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [m1, setM1] = useState(params?.m1 ?? 2);
  const [m2, setM2] = useState(params?.m2 ?? 2);
  const [v1, setV1] = useState(params?.v1 ?? 4);
  const [v2, setV2] = useState(params?.v2 ?? 0);
  const [kind, setKind] = useState<'stick' | 'elastic'>(params?.elastic ? 'elastic' : 'stick');
  const anim = useAnim({ duration: 5 });
  const { reset } = anim;
  useEffect(() => reset(), [m1, m2, v1, v2, kind, reset]);
  const M = m1 + m2;
  const vs = (m1 * v1 + m2 * v2) / M;
  const v1a = kind === 'stick' ? vs : ((m1 - m2) * v1 + 2 * m2 * v2) / M;
  const v2a = kind === 'stick' ? vs : ((m2 - m1) * v2 + 2 * m1 * v1) / M;
  const S = 26; // px per metre
  const w1 = 30 + m1 * 8;
  const w2 = 30 + m2 * 8;
  const x10 = 1.5; // metres, centre
  const x20 = 10;
  const gap = x20 - w2 / 2 / S - (x10 + w1 / 2 / S);
  const rel = v1 - v2;
  const tc = rel > 0 ? gap / rel : Infinity;
  const t = anim.t;
  const before = t < tc;
  const x1 = before ? x10 + v1 * t : x10 + v1 * tc + v1a * (t - tc);
  const x2 = before ? x20 + v2 * t : x20 + v2 * tc + v2a * (t - tc);
  const cart = (xm: number, w: number, m: number, color: string, vel: number) => {
    const cx = 20 + xm * S;
    return (
      <g>
        <rect x={cx - w / 2} y={150 - 34} width={w} height={28} rx={5} fill={color} />
        <circle cx={cx - w / 2 + 8} cy={150} r={6} fill={C.ink} />
        <circle cx={cx + w / 2 - 8} cy={150} r={6} fill={C.ink} />
        <Label x={cx} y={150 - 16} anchor="middle" size={12} color={C.paper} weight={600}>
          {m} kg
        </Label>
        {Math.abs(vel) > 0.05 && <Vec x1={cx} y1={96} x2={cx + vel * 9} y2={96} color={color} label={`${fmt(vel, 2)} m/s`} labelDx={vel > 0 ? 4 : -60} />}
      </g>
    );
  };
  const p0 = m1 * v1 + m2 * v2;
  const k0 = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
  const k1 = 0.5 * m1 * v1a * v1a + 0.5 * m2 * v2a * v2a;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'การชน: โมเมนตัมรวมก่อนชน = หลังชนเสมอ', en: 'Collisions: total momentum before = after, always' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label="collision"
            value={kind}
            onChange={setKind}
            options={[
              { value: 'stick', label: th ? 'ชนแล้วติดกัน (ไม่ยืดหยุ่น)' : 'Stick together (inelastic)' },
              { value: 'elastic', label: th ? 'ชนแล้วแยก (ยืดหยุ่น)' : 'Bounce apart (elastic)' },
            ]}
          />
          <span />
          <Slider label="m₁" value={m1} min={1} max={6} unit="kg" onChange={setM1} />
          <Slider label="m₂" value={m2} min={1} max={6} unit="kg" onChange={setM2} />
          <Slider label="v₁" value={v1} min={1} max={8} unit="m/s" onChange={setV1} />
          <Slider label="v₂" value={v2} min={-4} max={4} unit="m/s" onChange={setV2} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'p ก่อน = m₁v₁ + m₂v₂' : 'p before = m₁v₁ + m₂v₂', value: `${fmt(p0, 2)} kg·m/s`, strong: true },
            { label: th ? 'p หลัง' : 'p after', value: `${fmt(m1 * v1a + m2 * v2a, 2)} kg·m/s`, strong: true },
            { label: "v₁', v₂'", value: `${fmt(v1a, 2)}, ${fmt(v2a, 2)} m/s` },
            { label: th ? 'KE ก่อน → หลัง' : 'KE before → after', value: `${fmt(k0, 1)} → ${fmt(k1, 1)} J`, color: kind === 'stick' ? C.red : C.green },
          ]}
        />
      }
    >
      <Stage w={560} h={190} label={th ? 'รถทดลองสองคันชนกัน' : 'Two carts colliding'}>
        <line x1={10} y1={156} x2={550} y2={156} stroke={C.dim} strokeWidth={2} />
        {cart(x1, w1, m1, C.accent, before ? v1 : v1a)}
        {cart(x2, w2, m2, C.warm, before ? v2 : v2a)}
        {!Number.isFinite(tc) && (
          <Label x={280} y={40} anchor="middle" size={12} color={C.red}>
            {th ? 'คันหลังวิ่งช้ากว่า ไม่ชนกัน' : 'The back cart is slower: no collision'}
          </Label>
        )}
        {Number.isFinite(tc) && !before && (
          <Label x={280} y={40} anchor="middle" size={12} color={C.dim}>
            {kind === 'stick' ? (th ? 'ติดกัน: เสีย KE เป็นความร้อน/เสียง' : 'Stuck: some KE becomes heat and sound') : th ? 'ยืดหยุ่นสมบูรณ์: KE ไม่หาย' : 'Perfectly elastic: no KE lost'}
          </Label>
        )}
      </Stage>
    </FigureFrame>
  );
}

// ─── 7. Momentum: a bouncing ball and Δp ─────────────────────────────────────

function BounceFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [m, setM] = useState(params?.mass ?? 0.5);
  const [h1, setH1] = useState(params?.h1 ?? 5);
  const [h2r, setH2] = useState(params?.h2 ?? 4.05);
  const h2 = Math.min(h2r, h1);
  const vd = Math.sqrt(2 * G * h1);
  const vu = Math.sqrt(2 * G * h2);
  const t1 = Math.sqrt((2 * h1) / G);
  const t2 = Math.sqrt((2 * h2) / G);
  const anim = useAnim({ duration: t1 + t2 + 0.6, loop: true });
  const { reset } = anim;
  useEffect(() => reset(), [m, h1, h2, reset]);
  const t = anim.t;
  const falling = t < t1;
  const tt = Math.min(t - t1, t2);
  const y = falling ? h1 - 0.5 * G * t * t : Math.max(0, vu * tt - 0.5 * G * tt * tt);
  const scale = 220 / h1;
  const ys = (mm: number) => 270 - mm * scale;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ลูกบอลกระดอน: ความเร็วเปลี่ยนทิศ Δp = m(v ขึ้น + v ลง)', en: 'A bouncing ball: velocity reverses, so Δp = m(v_up + v_down)' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'มวล m' : 'Mass m'} value={m} min={0.1} max={2} step={0.1} unit="kg" digits={1} onChange={setM} />
          <Slider label={th ? 'ปล่อยจากสูง h₁' : 'Drop height h₁'} value={h1} min={1} max={20} step={0.5} unit="m" digits={1} onChange={setH1} />
          <Slider label={th ? 'กระดอนขึ้นสูง h₂' : 'Rebound height h₂'} value={h2} min={0} max={h1} step={0.05} unit="m" onChange={setH2} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'v↓ = √(2gh₁)', value: `${fmt(vd, 2)} m/s ↓` },
            { label: 'v↑ = √(2gh₂)', value: `${fmt(vu, 2)} m/s ↑` },
            { label: 'Δp = m(v↑ + v↓)', value: `${fmt(m * (vu + vd), 2)} kg·m/s`, strong: true, color: C.accent },
            { label: 'e = v↑ / v↓', value: fmt(vu / vd, 2) },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'ลูกบอลตกแล้วกระดอน' : 'A ball dropping and bouncing'}>
        <line x1={20} y1={270} x2={540} y2={270} stroke={C.dim} strokeWidth={2} />
        <line x1={150} y1={ys(h1)} x2={330} y2={ys(h1)} stroke={C.faint} strokeDasharray="4 4" />
        <line x1={150} y1={ys(h2)} x2={330} y2={ys(h2)} stroke={C.green} strokeDasharray="4 4" opacity={0.6} />
        <Label x={146} y={ys(h1) + 4} anchor="end" size={11} color={C.dim}>
          h₁ {fmt(h1, 1)} m
        </Label>
        <Label x={146} y={ys(h2) + 4} anchor="end" size={11} color={C.green}>
          h₂ {fmt(h2, 2)} m
        </Label>
        <circle cx={240} cy={ys(y) - 12} r={12} fill={C.warm} />
        <Vec x1={420} y1={150} x2={420} y2={150 + vd * 5} color={C.red} label={th ? 'ก่อนกระทบ' : 'before'} />
        <Vec x1={470} y1={150} x2={470} y2={150 - vu * 5} color={C.green} label={th ? 'หลังกระดอน' : 'after'} labelDx={-20} labelDy={-8} />
        <Label x={445} y={290} anchor="middle" size={11} color={C.dim}>
          {th ? 'ทิศกลับ: ความเร็วรวมกัน' : 'opposite: speeds add'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 8. Springs: Hooke's law and the F–x graph ───────────────────────────────

function SpringFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [k, setK] = useState(params?.k ?? 200);
  const [F, setF] = useState(params?.force ?? 60);
  const anim = useAnim({ duration: 3 });
  const { reset } = anim;
  useEffect(() => reset(), [k, F, reset]);
  const x = F / k;
  const t = anim.t;
  const xNow = x * (1 - Math.exp(-2.2 * t) * Math.cos(7 * t));
  const xDraw = clamp(xNow, -0.3, 2);
  const wall = 40;
  const blockX = wall + 150 + xDraw * 100;
  const coils = 12;
  const sy = 78;
  const springPts: [number, number][] = [[wall, sy]];
  for (let i = 1; i < coils * 2; i++) springPts.push([wall + ((blockX - wall) * i) / (coils * 2), sy + (i % 2 ? -12 : 12)]);
  springPts.push([blockX, sy]);
  const gx = 80;
  const gy = 150;
  const gw = 420;
  const gh = 130;
  const X = (m: number) => gx + (m / 2) * gw;
  const Y = (n: number) => gy + gh - (n / 100) * gh;
  const xEnd = Math.min(2, 100 / k);
  const xg = clamp(xNow, 0, 2);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กฎของฮุก (Hooke’s law): F = kx และพลังงานสะสม = พื้นที่ใต้กราฟ', en: "Hooke's law: F = kx, and stored energy = area under the graph" }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ค่าคงที่สปริง k' : 'Spring constant k'} value={k} min={50} max={500} step={10} unit="N/m" onChange={setK} />
          <Slider label={th ? 'แรงดึง F' : 'Pulling force F'} value={F} min={0} max={100} step={5} unit="N" onChange={setF} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'x = F / k', value: `${fmt(x, 3)} m`, strong: true },
            { label: 'F = kx', value: `${fmt(F, 1)} N` },
            { label: 'E = ½kx²', value: `${fmt(0.5 * k * x * x, 2)} J`, color: C.teal, strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'สปริงกับกราฟแรง–ระยะยืด' : 'A spring and its force–extension graph'}>
        <rect x={wall - 12} y={40} width={12} height={76} fill={C.faint} />
        <path d={linePath(springPts)} fill="none" stroke={C.dim} strokeWidth={2.5} strokeLinejoin="round" />
        <rect x={blockX} y={sy - 20} width={40} height={40} rx={4} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
        {F > 0 && <Vec x1={blockX + 40} y1={sy} x2={blockX + 44 + F * 0.8} y2={sy} color={C.accent} label="F" />}
        <line x1={wall + 150} y1={sy + 26} x2={wall + 150} y2={sy + 40} stroke={C.red} />
        <line x1={blockX} y1={sy + 26} x2={blockX} y2={sy + 40} stroke={C.red} />
        <Label x={(wall + 150 + blockX) / 2} y={sy + 52} anchor="middle" size={11} color={C.red}>
          {`x = ${fmt(xNow, 2)} m`}
        </Label>
        <Axes x={gx} y={gy} w={gw} h={gh} xLabel="x (m)" yLabel="F (N)" />
        {[0, 0.5, 1, 1.5, 2].map((m) => (
          <Label key={m} x={X(m)} y={gy + gh + 14} anchor="middle" size={10} color={C.dim}>
            {m}
          </Label>
        ))}
        <line x1={X(0)} y1={Y(0)} x2={X(xEnd)} y2={Y(k * xEnd)} stroke={C.accent} strokeWidth={2} strokeDasharray="5 4" />
        <path d={`M ${X(0)} ${Y(0)} L ${X(xg)} ${Y(0)} L ${X(xg)} ${Y(Math.min(100, k * xg))} Z`} fill={C.teal} opacity={0.25} />
        <circle cx={X(xg)} cy={Y(Math.min(100, k * xg))} r={5} fill={C.accent} />
        <Label x={X(xEnd) - 4} y={Y(k * xEnd) + 16} anchor="end" size={11} color={C.accent}>
          {th ? `ความชัน = k = ${k}` : `slope = k = ${k}`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 9. Waves: v = fλ ────────────────────────────────────────────────────────

function WaveFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [f, setF] = useState(params?.f ?? 2);
  const [lam, setLam] = useState(params?.lambda ?? 2);
  const anim = useAnim({});
  const tau = anim.t * 0.25; // slow motion ×¼
  const S = 60;
  const x0 = 40;
  const A = 40;
  const cy = 120;
  const pts: [number, number][] = [];
  for (let px = 0; px <= 480; px += 4) {
    const xm = px / S;
    pts.push([x0 + px, cy - A * Math.sin(2 * Math.PI * (xm / lam - f * tau))]);
  }
  const n0 = Math.ceil(-0.25 - f * tau);
  const crest = lam * (0.25 + n0 + f * tau);
  const crestX = x0 + crest * S;
  const probe = 2;
  const probeY = cy - A * Math.sin(2 * Math.PI * (probe / lam - f * tau));
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'คลื่น: ความเร็ว = ความถี่ × ความยาวคลื่น (ภาพช้าลง ×¼)', en: 'Waves: speed = frequency × wavelength (slowed ×¼)' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความถี่ f' : 'Frequency f'} value={f} min={0.5} max={4} step={0.5} unit="Hz" digits={1} onChange={setF} />
          <Slider label={th ? 'ความยาวคลื่น λ' : 'Wavelength λ'} value={lam} min={0.5} max={4} step={0.5} unit="m" digits={1} onChange={setLam} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'v = fλ', value: `${fmt(f * lam, 2)} m/s`, strong: true, color: C.accent },
            { label: 'T = 1/f', value: `${fmt(1 / f, 2)} s` },
            { label: 'f = v/λ', value: `${fmt(f, 2)} Hz` },
          ]}
        />
      }
    >
      <Stage w={560} h={230} label={th ? 'คลื่นเคลื่อนที่' : 'A travelling wave'}>
        <line x1={x0} y1={cy} x2={x0 + 480} y2={cy} stroke={C.grid} />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i}>
            <line x1={x0 + i * S} y1={200} x2={x0 + i * S} y2={206} stroke={C.dim} />
            <Label x={x0 + i * S} y={220} anchor="middle" size={10} color={C.dim}>
              {i} m
            </Label>
          </g>
        ))}
        <path d={linePath(pts)} fill="none" stroke={C.accent} strokeWidth={3} />
        {crestX <= x0 + 480 && <circle cx={crestX} cy={cy - A} r={6} fill={C.warm} />}
        {crestX <= x0 + 480 && <Vec x1={crestX + 8} y1={cy - A - 14} x2={crestX + 40} y2={cy - A - 14} color={C.warm} label="v" />}
        <line x1={x0 + probe * S} y1={cy - A - 6} x2={x0 + probe * S} y2={cy + A + 6} stroke={C.red} strokeDasharray="3 4" opacity={0.6} />
        <circle cx={x0 + probe * S} cy={probeY} r={6} fill={C.red} />
        {lam * S <= 470 && (
          <g>
            <line x1={x0 + 0.25 * lam * S} y1={185} x2={x0 + 1.25 * lam * S} y2={185} stroke={C.green} strokeWidth={2} />
            <Label x={x0 + 0.75 * lam * S} y={180} anchor="middle" size={12} color={C.green} weight={600}>
              {`λ = ${lam} m`}
            </Label>
          </g>
        )}
        <Label x={540} y={24} anchor="end" size={11} color={C.dim}>
          {th ? 'จุดแดงขึ้นลง f ครั้งต่อวินาที' : 'the red dot bobs f times a second'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 10. Speed of sound vs temperature ───────────────────────────────────────

function SoundTempFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [T, setT] = useState(params?.temp ?? 15);
  const v = 331 + 0.6 * T;
  const D = 343;
  const travel = D / v;
  const anim = useAnim({ duration: travel * 1.6 + 0.4, loop: true });
  const scale = 400 / D;
  const r = Math.min(v * (anim.t / 1.6) * scale, 420);
  const arrived = r >= 400;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ความเร็วเสียงในอากาศขึ้นกับอุณหภูมิ: v ≈ 331 + 0.6t (t เป็น °C)', en: 'The speed of sound in air depends on temperature: v ≈ 331 + 0.6t (t in °C)' }}
      anim={anim}
      controls={<Slider label={th ? 'อุณหภูมิอากาศ t' : 'Air temperature t'} value={T} min={-40} max={50} unit="°C" onChange={setT} />}
      readout={
        <Readout
          rows={[
            { label: 'v = 331 + 0.6t', value: `${fmt(v, 1)} m/s`, strong: true, color: C.accent },
            { label: th ? 'เวลาเดินทาง 343 m' : 'time over 343 m', value: `${fmt(travel, 3)} s` },
            { label: 'T {(K)} = t + 273', value: `${T + 273} K` },
          ]}
        />
      }
    >
      <Stage w={560} h={200} label={th ? 'คลื่นเสียงเดินทางจากลำโพงถึงผู้ฟัง' : 'Sound travelling from a speaker to a listener'}>
        <path d="M 40 90 h 14 l 16 -16 v 52 l -16 -16 h -14 Z" fill={C.ink} />
        {[0, 14, 28].map((off) =>
          r - off > 0 ? (
            <path key={off} d={`M ${70 + r - off} ${100 - 50} A 60 60 0 0 1 ${70 + r - off} ${100 + 50}`} fill="none" stroke={C.accent} strokeWidth={3 - off / 14} opacity={1 - off / 40} />
          ) : null,
        )}
        <circle cx={480} cy={84} r={10} fill={arrived ? C.green : C.faint} />
        <rect x={472} y={96} width={16} height={34} rx={6} fill={arrived ? C.green : C.faint} />
        <line x1={70} y1={160} x2={470} y2={160} stroke={C.dim} />
        <Label x={270} y={178} anchor="middle" size={11} color={C.dim}>
          343 m
        </Label>
        <rect x={20} y={150} width={10} height={40} rx={5} fill={C.paper} stroke={C.dim} />
        <rect x={22} y={190 - ((T + 40) / 90) * 38} width={6} height={((T + 40) / 90) * 38} rx={3} fill={C.red} />
        <Label x={36} y={196} size={11} color={C.red}>
          {T}°C
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 11. DC circuits: series vs parallel ─────────────────────────────────────

function CircuitFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<'series' | 'parallel'>(params?.parallel ? 'parallel' : 'series');
  const [V, setV] = useState(params?.V ?? 12);
  const [R1, setR1] = useState(params?.R1 ?? 6);
  const [R2, setR2] = useState(params?.R2 ?? 3);
  const anim = useAnim({});
  const series = mode === 'series';
  const Req = series ? R1 + R2 : (R1 * R2) / (R1 + R2);
  const I = V / Req;
  const I1 = series ? I : V / R1;
  const I2 = series ? I : V / R2;
  const P1 = I1 * I1 * R1;
  const P2 = I2 * I2 * R2;
  const t = anim.t;
  const L = 80;
  const R = 480;
  const T0 = 70;
  const B = 240;
  const loop: [number, number][] = [
    [L, B],
    [L, T0],
    [R, T0],
    [R, B],
    [L, B],
  ];
  const b1: [number, number][] = [
    [L, B],
    [L, T0],
    [290, T0],
    [290, B],
    [L, B],
  ];
  const b2: [number, number][] = [
    [L, B],
    [L, T0],
    [420, T0],
    [420, B],
    [L, B],
  ];
  const dots = (path: [number, number][], cur: number, n: number, color: string) =>
    Array.from({ length: n }, (_, i) => {
      const [x, y] = along(path, i * 46 + t * Math.min(220, cur * 30));
      return <circle key={i} cx={x} cy={y} r={3.5} fill={color} />;
    });
  const bulb = (x: number, y: number, P: number, label: string) => (
    <g>
      <circle cx={x} cy={y} r={26} fill={C.amber} opacity={clamp(P / 40, 0.06, 0.85)} />
      <circle cx={x} cy={y} r={14} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
      <path d={`M ${x - 7} ${y + 4} q 3.5 -12 7 0 q 3.5 -12 7 0`} fill="none" stroke={C.warm} strokeWidth={1.5} />
      <Label x={x + 20} y={y - 18} size={12} weight={600}>
        {label}
      </Label>
    </g>
  );
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'วงจรไฟฟ้ากระแสตรง: อนุกรม vs ขนาน (จุดวิ่งเร็ว = กระแสมาก)', en: 'DC circuits: series vs parallel (faster dots = more current)' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label="circuit"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'series', label: th ? 'อนุกรม' : 'Series' },
              { value: 'parallel', label: th ? 'ขนาน' : 'Parallel' },
            ]}
          />
          <Slider label={th ? 'แรงดันแบตเตอรี่ V' : 'Battery V'} value={V} min={3} max={24} unit="V" onChange={setV} />
          <Slider label="R₁" value={R1} min={1} max={24} unit="Ω" onChange={setR1} />
          <Slider label="R₂" value={R2} min={1} max={24} unit="Ω" onChange={setR2} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: series ? 'R = R₁ + R₂' : '1/R = 1/R₁ + 1/R₂', value: `${fmt(Req, 2)} Ω`, strong: true },
            { label: 'I = V / R', value: `${fmt(I, 2)} A`, strong: true, color: C.accent },
            { label: 'I₁, I₂', value: `${fmt(I1, 2)} A, ${fmt(I2, 2)} A` },
            { label: series ? 'V₁ = IR₁, V₂ = IR₂' : 'V₁ = V₂ = V', value: series ? `${fmt(I * R1, 1)} V, ${fmt(I * R2, 1)} V` : `${V} V` },
            { label: 'P = VI = I²R', value: `${fmt(P1, 1)} W, ${fmt(P2, 1)} W`, color: C.warm },
          ]}
        />
      }
    >
      <Stage w={560} h={290} label={th ? 'วงจรหลอดไฟ' : 'Bulb circuit'}>
        {series ? (
          <>
            <path d={linePath(loop)} fill="none" stroke={C.dim} strokeWidth={2.5} />
            {dots(loop, I, 22, C.accent)}
            {bulb(280, T0, P1, 'R₁')}
            {bulb(R, 155, P2, 'R₂')}
          </>
        ) : (
          <>
            <path d={`M ${L} ${B} L ${L} ${T0} L 420 ${T0} L 420 ${B} Z M 290 ${T0} L 290 ${B}`} fill="none" stroke={C.dim} strokeWidth={2.5} />
            {dots(b1, I1, 16, C.accent)}
            {dots(b2, I2, 18, C.teal)}
            {bulb(290, 155, P1, 'R₁')}
            {bulb(420, 155, P2, 'R₂')}
          </>
        )}
        <rect x={L - 22} y={140} width={44} height={30} fill={C.sky} />
        <line x1={L - 20} y1={146} x2={L + 20} y2={146} stroke={C.ink} strokeWidth={3} />
        <line x1={L - 11} y1={160} x2={L + 11} y2={160} stroke={C.ink} strokeWidth={5} />
        <Label x={L + 26} y={150} size={12} color={C.red} weight={600}>
          +
        </Label>
        <Label x={L - 28} y={190} anchor="end" size={12} weight={600}>
          {V} V
        </Label>
        <Label x={540} y={280} anchor="end" size={11} color={C.dim}>
          {th ? 'หลอดสว่าง = กำลังไฟฟ้ามาก' : 'brighter bulb = more power'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 12. Bernoulli and lift on an airfoil ────────────────────────────────────

function airfoilPath() {
  const m = 0.04;
  const p = 0.4;
  const tk = 0.12;
  const up: [number, number][] = [];
  const lo: [number, number][] = [];
  for (let i = 0; i <= 30; i++) {
    const x = (1 - Math.cos((Math.PI * i) / 30)) / 2;
    const yc = x < p ? (m / (p * p)) * (2 * p * x - x * x) : (m / ((1 - p) * (1 - p))) * (1 - 2 * p + 2 * p * x - x * x);
    const yt = 5 * tk * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4);
    up.push([160 + x * 240, 160 - (yc + yt) * 240]);
    lo.push([160 + x * 240, 160 - (yc - yt) * 240]);
  }
  return `${linePath(up)} ${linePath(lo.reverse()).replace(/^M/, 'L')} Z`;
}
const AIRFOIL = airfoilPath();

function AirfoilFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [aoa, setAoa] = useState(params?.aoa ?? 5);
  const [V, setV] = useState(params?.speed ?? 150);
  const anim = useAnim({});
  const t = anim.t;
  const stall = aoa > 15;
  const CL = aoa <= 15 ? 0.11 * (aoa + 2) : 0.11 * 17 - 0.25 * (aoa - 15);
  const rel = (CL * (V / 100) ** 2) / (0.11 * 6);
  const lines = [-95, -65, -38, 38, 65, 95];
  const yOf = (dy: number, x: number) => {
    const g = Math.exp(-(((x - 280) / 110) ** 2));
    const near = 38 / Math.abs(dy);
    const bump = dy < 0 ? -(16 + Math.max(0, aoa) * 1.5) * near * g : (5 - aoa * 0.3) * near * g;
    const down = aoa * 1.6 * (1 / (1 + Math.exp(-(x - 330) / 30))) * (0.4 + near);
    return 160 + dy + bump + down;
  };
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'แบร์นูลลี (Bernoulli): อากาศด้านบนไหลเร็วกว่า ความดันต่ำกว่า เกิดแรงยก (Lift)', en: "Bernoulli: faster air over the top means lower pressure, which gives lift" }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'มุมปะทะ (Angle of attack) α' : 'Angle of attack α'} value={aoa} min={-4} max={18} unit="°" onChange={setAoa} />
          <Slider label={th ? 'ความเร็วอากาศ V' : 'Airspeed V'} value={V} min={50} max={250} step={10} unit="kt" onChange={setV} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'L = ½ρV²SC_L', value: th ? 'แรงยก' : 'lift' },
            { label: 'C_L', value: fmt(CL, 2), color: stall ? C.red : C.ink },
            { label: th ? 'แรงยกเทียบ (150 kt, 4°)' : 'lift vs 150 kt, 4°', value: `×${fmt(rel / 2.25, 2)}`, strong: true, color: C.accent },
            { label: 'V ×2 →', value: th ? 'แรงยก ×4' : 'lift ×4' },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'ปีกเครื่องบินกับเส้นกระแสอากาศ' : 'An airfoil with streamlines'}>
        {lines.map((dy) => {
          const pts: [number, number][] = [];
          for (let x = 20; x <= 540; x += 10) pts.push([x, yOf(dy, x)]);
          const near = 38 / Math.abs(dy);
          const speed = 120 * (V / 150) * (dy < 0 ? 1 + 0.03 * (aoa + 4) * near : 1 - 0.012 * (aoa + 4) * near);
          return (
            <g key={dy}>
              <path d={linePath(pts)} fill="none" stroke={C.faint} strokeWidth={1.5} />
              {Array.from({ length: 6 }, (_, i) => {
                const x = 20 + ((((i * 87 + t * speed) % 520) + 520) % 520);
                return <circle key={i} cx={x} cy={yOf(dy, x)} r={3} fill={dy < 0 ? C.accent : C.teal} opacity={stall && dy < 0 && x > 300 ? 0.3 : 1} />;
              })}
            </g>
          );
        })}
        <g transform={`rotate(${aoa} 280 160)`}>
          <path d={AIRFOIL} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
          <Label x={280} y={146} anchor="middle" size={12} color={C.accent} weight={600}>
            {th ? 'ความดันต่ำ' : 'low pressure'}
          </Label>
          <Label x={280} y={190} anchor="middle" size={12} color={C.red} weight={600}>
            {th ? 'ความดันสูงกว่า' : 'higher pressure'}
          </Label>
        </g>
        <Vec x1={280} y1={150} x2={280} y2={150 - clamp(rel * 26, 0, 130)} color={C.green} label={th ? 'แรงยก' : 'Lift'} width={4} />
        {stall && (
          <Label x={540} y={28} anchor="end" size={13} weight={600} color={C.red}>
            {th ? 'เกินมุมวิกฤต: อากาศแยกตัว (Stall)' : 'Past the critical angle: stall'}
          </Label>
        )}
        <Label x={20} y={290} size={11} color={C.dim}>
          {th ? 'จุดบนเส้นบนวิ่งเร็วกว่าเส้นล่าง' : 'dots above move faster than dots below'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 13. G-force in a level turn ─────────────────────────────────────────────

function TurnGFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [bank, setBank] = useState(params?.bank ?? 60);
  const anim = useAnim({ duration: 1.6 });
  const { reset } = anim;
  useEffect(() => reset(), [bank, reset]);
  const e = clamp(anim.t / 1.5, 0, 1);
  const phi = bank * (1 - (1 - e) ** 3);
  const n = 1 / Math.cos(deg(bank));
  const nNow = 1 / Math.cos(deg(phi));
  const cx = 280;
  const cy = 180;
  const W = 60;
  const lx = cx + Math.sin(deg(phi)) * W * nNow;
  const ly = cy - Math.cos(deg(phi)) * W * nNow;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'เลี้ยวระดับ (Level turn): ยิ่งเอียงมาก แรงยกต้องมาก G ยิ่งสูง', en: 'Level turn: the steeper the bank, the more lift is needed, the higher the G' }}
      anim={anim}
      controls={<Slider label={th ? 'มุมเอียง (Bank) φ' : 'Bank angle φ'} value={bank} min={0} max={75} step={5} unit="°" onChange={setBank} />}
      readout={
        <Readout
          rows={[
            { label: 'n = 1 / cosφ', value: `${fmt(n, 2)} G`, strong: true, color: C.accent },
            { label: th ? 'ความเร็วสตอลล์ ×√n' : 'stall speed ×√n', value: `×${fmt(Math.sqrt(n), 2)}` },
            { label: th ? 'นักบิน 70 kg รู้สึกหนัก' : 'a 70 kg pilot feels', value: `${fmt(70 * n, 0)} kg` },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'เครื่องบินเอียงเลี้ยว มองจากด้านหลัง' : 'A banked aircraft seen from behind'}>
        <Label x={20} y={24} size={11} color={C.dim}>
          {th ? 'มองจากด้านหลัง' : 'rear view'}
        </Label>
        <g transform={`rotate(${phi} ${cx} ${cy})`}>
          <line x1={cx - 150} y1={cy} x2={cx + 150} y2={cy} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <circle cx={cx} cy={cy} r={18} fill={C.paper} stroke={C.ink} strokeWidth={2} />
          <path d={`M ${cx} ${cy - 18} L ${cx} ${cy - 50}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <line x1={cx - 40} y1={cy - 30} x2={cx + 40} y2={cy - 30} stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
        </g>
        <line x1={cx} y1={cy} x2={cx} y2={cy - W} stroke={C.dim} strokeDasharray="5 4" strokeWidth={2} />
        <line x1={cx} y1={cy - W} x2={lx} y2={ly} stroke={C.dim} strokeDasharray="5 4" strokeWidth={2} />
        <Vec x1={cx} y1={cy} x2={lx} y2={ly} color={C.green} label={th ? `แรงยก ${fmt(nNow, 2)}W` : `Lift ${fmt(nNow, 2)}W`} width={4} />
        <Vec x1={cx} y1={cy} x2={cx} y2={cy + W} color={C.ink} label="W" />
        {phi > 3 && (
          <Label x={(cx + lx) / 2 + 8} y={cy - W - 8} size={11} color={C.dim}>
            {th ? 'แรงเข้าศูนย์กลาง' : 'turning force'}
          </Label>
        )}
      </Stage>
    </FigureFrame>
  );
}

// ─── 14. Pulleys: mechanical advantage ──────────────────────────────────────

function PulleyFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [n, setN] = useState(params?.segments ?? 4);
  const [m, setM] = useState(params?.mass ?? 500);
  const anim = useAnim({ duration: 3, loop: true });
  const lift = 30 * (1 - Math.cos((2 * Math.PI * anim.t) / 3)) * 0.5;
  const pull = Math.min(lift * n, 110);
  const topY = 50;
  const blockY = 200 - lift;
  const xs = Array.from({ length: n }, (_, i) => (n === 1 ? 240 : 205 + (i * 90) / (n - 1)));
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'รอก: นับเส้นเชือกที่รับน้ำหนักรอกเคลื่อนที่ แรงที่ใช้ = น้ำหนัก ÷ จำนวนเส้น', en: 'Pulleys: count the rope segments holding the moving block; effort = load ÷ segments' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'จำนวนเส้นเชือกที่รับน้ำหนัก n' : 'Supporting segments n'} value={n} min={1} max={4} onChange={setN} />
          <Slider label={th ? 'มวลของหนัก' : 'Load mass'} value={m} min={50} max={500} step={10} unit="kg" onChange={setM} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'W = mg', value: `${fmt(m * G, 0)} N` },
            { label: 'F = W / n', value: `${fmt((m * G) / n, 0)} N`, strong: true, color: C.accent },
            { label: th ? 'เทียบเป็นมวล' : 'as a mass', value: `${fmt(m / n, 1)} kg` },
            { label: th ? 'ดึงเชือกยาวขึ้น' : 'rope pulled', value: `×${n}` },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'ระบบรอก' : 'A pulley system'}>
        <rect x={150} y={14} width={260} height={10} fill={C.faint} />
        <line x1={250} y1={24} x2={250} y2={topY - 12} stroke={C.dim} strokeWidth={2} />
        <rect x={n === 1 ? 225 : 190} y={topY - 12} width={n === 1 ? 50 : 120} height={24} rx={12} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
        {xs.map((x, i) => (
          <line key={i} x1={x} y1={topY + 10} x2={x} y2={n === 1 ? blockY + 14 : blockY - 10} stroke={C.accent} strokeWidth={2.5} />
        ))}
        {n > 1 && <rect x={190} y={blockY - 12} width={120} height={24} rx={12} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />}
        <line x1={250} y1={blockY + 12} x2={250} y2={blockY + 22} stroke={C.dim} strokeWidth={2} />
        <rect x={210} y={blockY + 22} width={80} height={50} rx={4} fill={C.dim} />
        <Label x={250} y={blockY + 52} anchor="middle" size={13} color={C.paper} weight={600}>
          {m} kg
        </Label>
        <line x1={n === 1 ? 262 : 310} y1={topY} x2={360} y2={topY} stroke={C.warm} strokeWidth={2.5} />
        <line x1={360} y1={topY} x2={360} y2={150 + pull} stroke={C.warm} strokeWidth={2.5} />
        <Vec x1={380} y1={130 + pull} x2={380} y2={170 + pull} color={C.warm} label={`F = ${fmt(m / n, 0)} kg`} />
        <Label x={160} y={290} size={11} color={C.dim}>
          {th ? `เส้นสีน้ำเงิน ${n} เส้นแบ่งกันรับน้ำหนัก` : `${n} blue segments share the load`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 15. Gears: direction and speed ──────────────────────────────────────────

function gearPath(cx: number, cy: number, r: number, teeth: number) {
  const pts: [number, number][] = [];
  for (let i = 0; i < teeth; i++) {
    const a0 = (2 * Math.PI * i) / teeth;
    const da = (2 * Math.PI) / teeth;
    for (const [f, rr] of [
      [0, r - 4],
      [0.15, r + 4],
      [0.5, r + 4],
      [0.65, r - 4],
    ] as const)
      pts.push([cx + rr * Math.cos(a0 + f * da), cy + rr * Math.sin(a0 + f * da)]);
  }
  return `${linePath(pts)} Z`;
}

function GearsFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [count, setCount] = useState(params?.count ?? 4);
  const [t1, setT1] = useState(params?.first ?? 12);
  const [tn, setTn] = useState(params?.last ?? 24);
  const [rpm, setRpm] = useState(params?.rpm ?? 10);
  const anim = useAnim({});
  const teeth = Array.from({ length: count }, (_, i) => (i === 0 ? t1 : i === count - 1 ? tn : 18));
  const radii = teeth.map((z) => z * 2.2);
  const cxs: number[] = [];
  radii.forEach((r, i) => cxs.push(i === 0 ? 30 + r : cxs[i - 1]! + radii[i - 1]! + r + 1));
  const lastRpm = (rpm * t1) / tn;
  const lastCw = count % 2 === 1;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'เฟือง: เฟืองที่ติดกันหมุนสวนทาง เฟืองใหญ่หมุนช้ากว่า', en: 'Gears: meshing gears turn opposite ways; the bigger gear turns slower' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'จำนวนเฟือง' : 'Number of gears'} value={count} min={2} max={4} onChange={setCount} />
          <Slider label={th ? 'เฟืองแรกหมุน (ตามเข็ม)' : 'First gear (clockwise)'} value={rpm} min={5} max={30} unit="rpm" onChange={setRpm} />
          <Slider label={th ? 'ฟันเฟืองแรก' : 'Teeth, first gear'} value={t1} min={10} max={30} onChange={setT1} />
          <Slider label={th ? 'ฟันเฟืองสุดท้าย' : 'Teeth, last gear'} value={tn} min={10} max={40} onChange={setTn} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'rpm สุดท้าย = rpm₁ × T₁/Tₙ' : 'last rpm = rpm₁ × T₁/Tₙ', value: `${fmt(lastRpm, 1)} rpm`, strong: true, color: C.accent },
            { label: th ? 'ทิศเฟืองสุดท้าย' : 'last gear turns', value: lastCw ? (th ? 'ตามเข็ม' : 'clockwise') : th ? 'ทวนเข็ม' : 'counterclockwise', strong: true },
            { label: th ? 'เฟืองตรงกลาง' : 'middle gears', value: th ? 'เปลี่ยนแค่ทิศ' : 'change direction only' },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'ชุดเฟือง' : 'A gear train'}>
        {teeth.map((z, i) => {
          const dir = i % 2 === 0 ? 1 : -1;
          const w = (rpm * t1) / z;
          const ang = dir * w * 6 * anim.t + (i % 2 ? 180 / z : 0);
          const cx = cxs[i]!;
          return (
            <g key={i} transform={`rotate(${ang} ${cx} 130)`}>
              <path d={gearPath(cx, 130, radii[i]!, z)} fill={i === 0 ? '#dbe7f8' : i === count - 1 ? '#fde7d4' : C.paper} stroke={C.ink} strokeWidth={1.5} />
              <circle cx={cx} cy={130} r={5} fill={C.ink} />
              <line x1={cx} y1={130} x2={cx + radii[i]! - 8} y2={130} stroke={C.red} strokeWidth={2.5} />
            </g>
          );
        })}
        {teeth.map((z, i) => (
          <Label key={i} x={cxs[i]!} y={250} anchor="middle" size={11} color={C.dim}>
            {z} {th ? 'ฟัน' : 'teeth'} · {i % 2 === 0 ? '↻' : '↺'}
          </Label>
        ))}
      </Stage>
    </FigureFrame>
  );
}

// ─── 16. Wingtip vortices and winglets ──────────────────────────────────────

function WingtipFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [winglet, setWinglet] = useState<'off' | 'on'>(params?.winglet ? 'on' : 'off');
  const anim = useAnim({});
  const on = winglet === 'on';
  const t = anim.t;
  const vortex = (cx: number, cy: number, dir: number) => {
    const R = on ? 20 : 36;
    return Array.from({ length: on ? 8 : 14 }, (_, i) => {
      const r = 6 + ((i * 7) % (R - 4));
      const a = (i * 137 * Math.PI) / 180 + dir * t * (on ? 2.2 : 3.2);
      return <circle key={i} cx={cx + r * Math.cos(a)} cy={cy + r * Math.sin(a)} r={2.6} fill={C.accent} opacity={0.35 + (0.6 * (R - r)) / R} />;
    });
  };
  const tipY = on ? 120 : 155;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'วอร์เท็กซ์ปลายปีก (Wingtip vortex) กับแรงต้านเหนี่ยวนำ (Induced drag)', en: 'Wingtip vortices and induced drag' }}
      anim={anim}
      controls={
        <Toggle
          label="winglet"
          value={winglet}
          onChange={setWinglet}
          options={[
            { value: 'off', label: th ? 'ไม่มีวิงเล็ต' : 'No winglets' },
            { value: 'on', label: th ? 'มีวิงเล็ต (Winglet)' : 'Winglets' },
          ]}
        />
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'วอร์เท็กซ์' : 'vortex', value: on ? (th ? 'เล็กลง' : 'weaker') : th ? 'แรง' : 'strong', color: on ? C.green : C.red },
            { label: 'induced drag', value: on ? (th ? 'ลดลง' : 'lower') : th ? 'สูงกว่า' : 'higher' },
            { label: th ? 'น้ำมัน' : 'fuel burn', value: on ? (th ? 'ประหยัดขึ้น' : 'lower') : '—' },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'ปีกเครื่องบินมองจากด้านหลัง' : 'A wing seen from behind'}>
        <Label x={20} y={24} size={11} color={C.dim}>
          {th ? 'มองจากด้านหลัง: อากาศใต้ปีก (ความดันสูง) ม้วนขึ้นไปด้านบน (ความดันต่ำ)' : 'Rear view: high-pressure air under the wing curls up to the low-pressure top'}
        </Label>
        <path d="M 60 150 L 270 160 L 290 160 L 500 150" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <circle cx={280} cy={160} r={22} fill={C.paper} stroke={C.ink} strokeWidth={2} />
        {on && (
          <>
            <line x1={60} y1={150} x2={56} y2={118} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
            <line x1={500} y1={150} x2={504} y2={118} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          </>
        )}
        {vortex(on ? 56 : 50, tipY, 1)}
        {vortex(on ? 504 : 510, tipY, -1)}
        {[150, 210, 350, 410].map((x) => (
          <Vec key={x} x1={x} y1={182} x2={x} y2={182 + (on ? 18 : 30)} color={C.teal} width={2} />
        ))}
        <Label x={280} y={240} anchor="middle" size={11} color={C.teal}>
          {th ? 'กระแสลมลง (Downwash) เอียงแรงยกไปข้างหลัง = induced drag' : 'Downwash tilts lift backwards: that is induced drag'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

export const physicsFigures: Record<string, ComponentType<FigureProps>> = {
  incline: InclineFigure,
  'phy-vt-graph': KinematicsFigure,
  'phy-free-fall': FreeFallFigure,
  'phy-two-ropes': TwoRopesFigure,
  'phy-coaster': CoasterFigure,
  'phy-braking': BrakingFigure,
  'phy-collision': CollisionFigure,
  'phy-bounce': BounceFigure,
  'phy-spring': SpringFigure,
  'phy-wave': WaveFigure,
  'phy-sound-temp': SoundTempFigure,
  'phy-circuit': CircuitFigure,
  'phy-airfoil': AirfoilFigure,
  'phy-turn-g': TurnGFigure,
  'phy-pulley': PulleyFigure,
  'phy-gears': GearsFigure,
  'phy-wingtip': WingtipFigure,
};
