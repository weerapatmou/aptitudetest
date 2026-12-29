import { useEffect, useMemo, useRef, useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import type { FigureProps } from '../types';
import { Axes, C, FigureFrame, Label, Readout, Slider, Stage, Toggle, Vec, deg, fmt, useAnim } from './kit';

// Figures for Tang Mechanics II (Schaum's ch. 6–11), ids start with pm2-.
// Every figure uses g = 9.8 m/s², the value used across Tang Physics.

const G = 9.8;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
const linePath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** Zig-zag spring between two points on a horizontal line. */
function springPath(x1: number, x2: number, y: number, coils = 10, amp = 9) {
  const pts: [number, number][] = [[x1, y]];
  const n = coils * 2;
  for (let i = 1; i < n; i++) pts.push([x1 + ((x2 - x1) * i) / n, y + (i % 2 ? -amp : amp)]);
  pts.push([x2, y]);
  return linePath(pts);
}

// ─── Ch. 6 · Work done by a force at an angle ────────────────────────────────

function WorkFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [F, setF] = useState(params?.force ?? 600);
  const [ang, setAng] = useState(params?.angle ?? 25);
  const [s, setS] = useState(params?.s ?? 40);
  const anim = useAnim({ duration: 3.5 });
  const { reset } = anim;
  useEffect(() => reset(), [F, ang, s, reset]);

  const a = deg(ang);
  const cos = Math.abs(Math.cos(a)) < 1e-9 ? 0 : Math.cos(a);
  const Fx = F * cos;
  const W = Fx * s;
  const x0 = 140;
  const travel = (s / 60) * 280;
  const cx = x0 + travel * ease(clamp(anim.t / 3, 0, 1));
  const cy = 186;
  const L = 30 + (F / 1000) * 80;
  const status =
    ang < 90
      ? th
        ? 'งานเป็นบวก: แรงเติมพลังงานให้วัตถุ'
        : 'Positive work: the force adds energy'
      : ang === 90
        ? th
          ? 'งานเป็นศูนย์: แรงตั้งฉากกับการเคลื่อนที่'
          : 'Zero work: the force is perpendicular to the motion'
        : th
          ? 'งานเป็นลบ: แรงดึงพลังงานออกจากวัตถุ'
          : 'Negative work: the force takes energy away';

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'งาน (Work): เฉพาะส่วนของแรงที่อยู่ในทิศการเคลื่อนที่เท่านั้นที่ทำงาน', en: 'Work: only the part of the force along the motion does work' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'แรง F' : 'Force F'} value={F} min={0} max={1000} step={50} unit="N" onChange={setF} />
          <Slider label={th ? 'มุมระหว่างแรงกับการกระจัด θ' : 'Angle between F and s, θ'} value={ang} min={0} max={180} step={5} unit="°" onChange={setAng} />
          <Slider label={th ? 'การกระจัด s' : 'Displacement s'} value={s} min={5} max={60} step={5} unit="m" onChange={setS} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'cosθ', value: fmt(cos, 3) },
            { label: 'F cosθ', value: `${fmt(Fx, 1)} N`, color: C.warm },
            { label: 'W = F·s·cosθ', value: `${fmt(W / 1000, 2)} kJ`, strong: true, color: W > 0 ? C.green : W < 0 ? C.red : C.dim },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'กล่องถูกดึงด้วยแรงทำมุมกับพื้น' : 'A box pulled by a force at an angle'}>
        <line x1={20} y1={206} x2={540} y2={206} stroke={C.dim} strokeWidth={2} />
        <rect x={cx - 30} y={166} width={60} height={40} rx={4} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
        {F > 0 && Math.abs(cos) > 0.05 && <Vec x1={cx} y1={cy} x2={cx + L * cos} y2={cy} color={C.warm} label="F cosθ" dashed labelDx={cos > 0 ? -20 : -40} labelDy={20} />}
        <Vec x1={cx} y1={cy} x2={cx + L * Math.cos(a)} y2={cy - L * Math.sin(a)} color={C.accent} label="F" />
        {ang > 0 && ang < 180 && (
          <path d={`M ${cx + 22} ${cy} A 22 22 0 0 0 ${cx + 22 * Math.cos(a)} ${cy - 22 * Math.sin(a)}`} fill="none" stroke={C.dim} />
        )}
        <Vec x1={x0} y1={234} x2={x0 + travel} y2={234} color={C.dim} width={2} label={`s = ${s} m`} labelDy={4} />
        <Label x={540} y={28} anchor="end" size={13} weight={600} color={W > 0 ? C.green : W < 0 ? C.red : C.dim}>
          {status}
        </Label>
        <Label x={540} y={48} anchor="end" size={12} color={C.dim}>
          {`θ = ${ang}°`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 6 · Power: a cargo winch ────────────────────────────────────────────

function PowerFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [m, setM] = useState(params?.mass ?? 250);
  const [h, setH] = useState(params?.h ?? 12);
  const [time, setTime] = useState(params?.time ?? 20);
  const anim = useAnim({ duration: 4 });
  const { reset } = anim;
  useEffect(() => reset(), [m, h, time, reset]);
  const W = m * G * h;
  const P = W / time;
  const v = h / time;
  const frac = clamp(anim.t / 3.5, 0, 1);
  const rise = 170 * (h / 30);
  const bottom = 270 - rise * frac;
  const target = 270 - rise;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กำลัง (Power) = งาน ÷ เวลา: ยกของชิ้นเดิมให้เร็วขึ้นต้องใช้กำลังมากขึ้น', en: 'Power = work ÷ time: the same lift done faster needs more power' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'มวลสินค้า m' : 'Cargo mass m'} value={m} min={50} max={1000} step={50} unit="kg" onChange={setM} />
          <Slider label={th ? 'ความสูงที่ยก h' : 'Lift height h'} value={h} min={2} max={30} step={1} unit="m" onChange={setH} />
          <Slider label={th ? 'เวลาที่ใช้ t' : 'Time taken t'} value={time} min={5} max={60} step={1} unit="s" onChange={setTime} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'W = mgh', value: `${fmt(W / 1000, 2)} kJ` },
            { label: 'P = W / t', value: `${fmt(P / 1000, 3)} kW`, strong: true, color: C.accent },
            { label: 'P (hp) = P / 746', value: `${fmt(P / 746, 2)} hp` },
            { label: 'v = h / t', value: `${fmt(v, 2)} m/s` },
            { label: 'P = F·v = mg·v', value: `${fmt((m * G * v) / 1000, 3)} kW` },
            { label: 'W (kW·h)', value: fmt(W / 3.6e6, 5) },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'เครนกว้านยกกล่องสินค้า' : 'A winch lifting a cargo crate'}>
        <line x1={20} y1={270} x2={540} y2={270} stroke={C.dim} strokeWidth={2} />
        <line x1={120} y1={270} x2={120} y2={30} stroke={C.ink} strokeWidth={6} />
        <line x1={114} y1={30} x2={330} y2={30} stroke={C.ink} strokeWidth={6} />
        <circle cx={300} cy={38} r={7} fill={C.paper} stroke={C.ink} strokeWidth={2} />
        <circle cx={140} cy={246} r={14} fill={C.paper} stroke={C.ink} strokeWidth={2} />
        <line x1={300} y1={45} x2={300} y2={bottom - 46} stroke={C.dim} strokeWidth={2} />
        <rect x={265} y={bottom - 46} width={70} height={46} rx={4} fill={C.amber} stroke={C.ink} strokeWidth={1.5} />
        <Label x={300} y={bottom - 18} anchor="middle" size={12} weight={600} color={C.paper}>
          {m} kg
        </Label>
        <line x1={345} y1={target} x2={430} y2={target} stroke={C.accent} strokeDasharray="5 4" />
        <Vec x1={440} y1={268} x2={440} y2={target + 2} color={C.accent} width={2} label={`h = ${h} m`} labelDx={6} labelDy={14} />
        <Label x={540} y={24} anchor="end" size={12} color={C.dim}>
          g = 9.8 m/s²
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 7 · Simple machines: lever, ramp, wheel and axle ────────────────────

type MachineKind = 'lever' | 'ramp' | 'wheel';

function MachineFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [kind, setKind] = useState<MachineKind>(params?.kind === 1 ? 'ramp' : params?.kind === 2 ? 'wheel' : 'lever');
  const [load, setLoad] = useState(params?.load ?? 600);
  const [eff, setEff] = useState(params?.eff ?? 80);
  const [a, setA] = useState(params?.a ?? 2);
  const [b, setB] = useState(params?.b ?? 0.5);
  const [L, setL] = useState(params?.L ?? 6);
  const [h, setH] = useState(params?.h ?? 1.5);
  const [R, setR] = useState(params?.R ?? 40);
  const [r, setr] = useState(params?.r ?? 8);
  const anim = useAnim({ duration: 4, loop: true });
  const hh = Math.min(h, 0.9 * L);
  const ima = kind === 'lever' ? a / b : kind === 'ramp' ? L / hh : R / r;
  const ama = (ima * eff) / 100;
  const ideal = load / ima;
  const actual = load / ama;
  const dOut = 0.1;
  const dIn = dOut * ima;
  const phase = (1 - Math.cos((2 * Math.PI * anim.t) / 4)) / 2;

  let drawing: ReactNode;
  if (kind === 'lever') {
    const y0 = 160;
    const scale = 440 / (a + b);
    const fx = 60 + b * scale;
    const phi = deg(5) * phase;
    const lx = fx - b * scale * Math.cos(phi);
    const ly = y0 - b * scale * Math.sin(phi);
    const rx = fx + a * scale * Math.cos(phi);
    const ry = y0 + a * scale * Math.sin(phi);
    drawing = (
      <g>
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <path d={`M ${fx} ${y0 + 3} L ${fx - 14} ${y0 + 30} L ${fx + 14} ${y0 + 30} Z`} fill={C.dim} />
        <rect x={lx - 22} y={ly - 38} width={44} height={34} rx={4} fill={C.amber} stroke={C.ink} />
        <Vec x1={rx} y1={ry - 64} x2={rx} y2={ry - 6} color={C.accent} label="F" labelDx={-24} labelDy={8} />
        <line x1={60} y1={238} x2={fx} y2={238} stroke={C.warm} strokeWidth={2} />
        <line x1={fx} y1={250} x2={500} y2={250} stroke={C.accent} strokeWidth={2} />
        <Label x={(60 + fx) / 2} y={232} anchor="middle" size={11} color={C.warm}>
          {th ? `แขนโหลด b = ${fmt(b, 2)} m` : `load arm b = ${fmt(b, 2)} m`}
        </Label>
        <Label x={(fx + 500) / 2} y={268} anchor="middle" size={11} color={C.accent}>
          {th ? `แขนความพยายาม a = ${fmt(a, 2)} m` : `effort arm a = ${fmt(a, 2)} m`}
        </Label>
      </g>
    );
  } else if (kind === 'ramp') {
    const alpha = Math.asin(hh / L);
    const Lpx = Math.min(400, 190 / Math.sin(alpha));
    const ox = 70;
    const oy = 250;
    const tx = ox + Lpx * Math.cos(alpha);
    const ty = oy - Lpx * Math.sin(alpha);
    const sp = Lpx * (0.2 + 0.6 * phase);
    const bx = ox + sp * Math.cos(alpha) - 16 * Math.sin(alpha);
    const by = oy - sp * Math.sin(alpha) - 16 * Math.cos(alpha);
    const angD = (alpha * 180) / Math.PI;
    drawing = (
      <g>
        <path d={`M ${ox} ${oy} L ${tx} ${oy} L ${tx} ${ty} Z`} fill="#dbe7f8" stroke={C.dim} strokeWidth={1.5} />
        <g transform={`rotate(${-angD} ${bx} ${by})`}>
          <rect x={bx - 18} y={by - 16} width={36} height={32} rx={4} fill={C.amber} stroke={C.ink} />
        </g>
        <Vec x1={bx} y1={by} x2={bx + 60 * Math.cos(alpha)} y2={by - 60 * Math.sin(alpha)} color={C.accent} label="F" />
        <Vec x1={bx} y1={by} x2={bx} y2={by + 50} color={C.ink} label="W" labelDy={14} />
        <Label x={(ox + tx) / 2 - 10} y={(oy + ty) / 2 - 14} anchor="end" size={11} color={C.dim}>
          {`L = ${fmt(L, 1)} m`}
        </Label>
        <Label x={tx + 6} y={(oy + ty) / 2} size={11} color={C.dim}>
          {`h = ${fmt(hh, 2)} m`}
        </Label>
      </g>
    );
  } else {
    const cx = 250;
    const cy = 120;
    const Rpx = 20 + R * 1.3;
    const rpx = 4 + r * 1.6;
    const drop = 40 * phase;
    const lift = drop / ima;
    const turn = drop / Rpx;
    drawing = (
      <g>
        <circle cx={cx} cy={cy} r={Rpx} fill="#dbe7f8" stroke={C.dim} strokeWidth={2} />
        <circle cx={cx} cy={cy} r={rpx} fill={C.paper} stroke={C.ink} strokeWidth={2} />
        {[0, 1, 2, 3].map((i) => {
          const q = turn + (i * Math.PI) / 2;
          return <line key={i} x1={cx + rpx * Math.cos(q)} y1={cy + rpx * Math.sin(q)} x2={cx + Rpx * Math.cos(q)} y2={cy + Rpx * Math.sin(q)} stroke={C.dim} />;
        })}
        <line x1={cx + Rpx} y1={cy} x2={cx + Rpx} y2={cy + 90 + drop} stroke={C.ink} strokeWidth={2} />
        <Vec x1={cx + Rpx} y1={cy + 70 + drop} x2={cx + Rpx} y2={cy + 115 + drop} color={C.accent} label="F" />
        <line x1={cx - rpx} y1={cy} x2={cx - rpx} y2={232 - lift} stroke={C.ink} strokeWidth={2} />
        <rect x={cx - rpx - 22} y={232 - lift} width={44} height={34} rx={4} fill={C.amber} stroke={C.ink} />
        <Label x={cx + Rpx + 10} y={cy - 8} size={11} color={C.dim}>
          {`R = ${R} cm`}
        </Label>
        <Label x={cx - rpx - 30} y={cy - 8} anchor="end" size={11} color={C.dim}>
          {`r = ${r} cm`}
        </Label>
      </g>
    );
  }

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'เครื่องกลแลกแรงกับระยะ: IMA จากระยะ, AMA จากแรง, ประสิทธิภาพ = AMA/IMA', en: 'Machines trade force for distance: IMA from distances, AMA from forces, efficiency = AMA/IMA' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label="machine"
            value={kind}
            onChange={setKind}
            options={[
              { value: 'lever', label: th ? 'คาน' : 'Lever' },
              { value: 'ramp', label: th ? 'พื้นเอียง' : 'Ramp' },
              { value: 'wheel', label: th ? 'ล้อกับเพลา' : 'Wheel and axle' },
            ]}
          />
          <span />
          <Slider label={th ? 'น้ำหนักของ (โหลด) W' : 'Load W'} value={load} min={100} max={2000} step={50} unit="N" onChange={setLoad} />
          <Slider label={th ? 'ประสิทธิภาพ η' : 'Efficiency η'} value={eff} min={30} max={100} step={5} unit="%" onChange={setEff} />
          {kind === 'lever' && (
            <>
              <Slider label={th ? 'แขนความพยายาม a' : 'Effort arm a'} value={a} min={0.5} max={3} step={0.1} unit="m" digits={1} onChange={setA} />
              <Slider label={th ? 'แขนโหลด b' : 'Load arm b'} value={b} min={0.1} max={1.5} step={0.1} unit="m" digits={1} onChange={setB} />
            </>
          )}
          {kind === 'ramp' && (
            <>
              <Slider label={th ? 'ความยาวพื้นเอียง L' : 'Ramp length L'} value={L} min={2} max={10} step={0.5} unit="m" digits={1} onChange={setL} />
              <Slider label={th ? 'ความสูง h' : 'Height h'} value={h} min={0.5} max={3} step={0.1} unit="m" digits={1} onChange={setH} />
            </>
          )}
          {kind === 'wheel' && (
            <>
              <Slider label={th ? 'รัศมีล้อ R' : 'Wheel radius R'} value={R} min={10} max={60} step={2} unit="cm" onChange={setR} />
              <Slider label={th ? 'รัศมีเพลา r' : 'Axle radius r'} value={r} min={2} max={20} step={1} unit="cm" onChange={setr} />
            </>
          )}
        </>
      }
      readout={
        <Readout
          rows={[
            { label: kind === 'lever' ? 'IMA = a / b' : kind === 'ramp' ? 'IMA = L / h' : 'IMA = R / r', value: fmt(ima, 2), strong: true },
            { label: 'AMA = η × IMA', value: fmt(ama, 2) },
            { label: th ? 'แรงในอุดมคติ W/IMA' : 'ideal effort W/IMA', value: `${fmt(ideal, 1)} N` },
            { label: th ? 'แรงจริง W/AMA' : 'actual effort W/AMA', value: `${fmt(actual, 1)} N`, strong: true, color: C.accent },
            { label: th ? `ยกโหลด ${dOut} m: งานออก` : `load up ${dOut} m: work out`, value: `${fmt(load * dOut, 1)} J` },
            { label: th ? `ดึง ${fmt(dIn, 2)} m: งานเข้า` : `pull ${fmt(dIn, 2)} m: work in`, value: `${fmt(actual * dIn, 1)} J`, color: C.red },
          ]}
        />
      }
    >
      <Stage w={560} h={290} label={th ? 'เครื่องกลอย่างง่าย' : 'A simple machine'}>
        {drawing}
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 8 · Collisions with a coefficient of restitution ────────────────────

function RestitutionFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [m1, setM1] = useState(params?.m1 ?? 2);
  const [m2, setM2] = useState(params?.m2 ?? 4);
  const [u1, setU1] = useState(params?.u1 ?? 6);
  const [u2, setU2] = useState(params?.u2 ?? 0);
  const [e, setE] = useState(params?.e ?? 0.5);
  const anim = useAnim({ duration: 5 });
  const { reset } = anim;
  useEffect(() => reset(), [m1, m2, u1, u2, e, reset]);
  const M = m1 + m2;
  const p0 = m1 * u1 + m2 * u2;
  const v1 = (p0 - m2 * e * (u1 - u2)) / M;
  const v2 = (p0 + m1 * e * (u1 - u2)) / M;
  const k0 = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2;
  const k1 = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
  const S = 24;
  const w1 = 30 + m1 * 6;
  const w2 = 30 + m2 * 6;
  const x10 = 2;
  const x20 = 11;
  const gap = x20 - w2 / 2 / S - (x10 + w1 / 2 / S);
  const rel = u1 - u2;
  const tc = rel > 0 ? gap / rel : Infinity;
  const t = anim.t;
  const before = t < tc;
  const x1 = before ? x10 + u1 * t : x10 + u1 * tc + v1 * (t - tc);
  const x2 = before ? x20 + u2 * t : x20 + u2 * tc + v2 * (t - tc);
  const cart = (xm: number, w: number, m: number, color: string, vel: number) => {
    const cx = clamp(20 + xm * S, 10 + w / 2, 550 - w / 2);
    return (
      <g>
        <rect x={cx - w / 2} y={116} width={w} height={28} rx={5} fill={color} />
        <circle cx={cx - w / 2 + 8} cy={150} r={6} fill={C.ink} />
        <circle cx={cx + w / 2 - 8} cy={150} r={6} fill={C.ink} />
        <Label x={cx} y={134} anchor="middle" size={12} color={C.paper} weight={600}>
          {m} kg
        </Label>
        {Math.abs(vel) > 0.05 && <Vec x1={cx} y1={96} x2={cx + clamp(vel * 8, -70, 70)} y2={96} color={color} label={`${fmt(vel, 2)} m/s`} labelDx={vel > 0 ? 4 : -60} />}
      </g>
    );
  };
  const kind = e >= 0.999 ? (th ? 'ยืดหยุ่นสมบูรณ์ (e = 1): KE ไม่หาย' : 'Perfectly elastic (e = 1): no KE lost') : e <= 0.001 ? (th ? 'ติดกันไป (e = 0): เสีย KE มากที่สุด' : 'Stick together (e = 0): most KE lost') : th ? 'ไม่ยืดหยุ่น (0 < e < 1): เสีย KE บางส่วน' : 'Inelastic (0 < e < 1): some KE lost';
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'สัมประสิทธิ์การกระดอนกลับ (e): โมเมนตัมอนุรักษ์เสมอ แต่ KE ขึ้นกับ e', en: 'Coefficient of restitution e: momentum is always conserved, KE depends on e' }}
      anim={anim}
      controls={
        <>
          <Slider label="m₁" value={m1} min={1} max={8} unit="kg" onChange={setM1} />
          <Slider label="m₂" value={m2} min={1} max={8} unit="kg" onChange={setM2} />
          <Slider label="u₁" value={u1} min={1} max={10} unit="m/s" onChange={setU1} />
          <Slider label="u₂" value={u2} min={-5} max={5} unit="m/s" onChange={setU2} />
          <Slider label={th ? 'สัมประสิทธิ์การกระดอน e' : 'Restitution e'} value={e} min={0} max={1} step={0.05} onChange={setE} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'p ก่อน = p หลัง' : 'p before = p after', value: `${fmt(p0, 2)} = ${fmt(m1 * v1 + m2 * v2, 2)} kg·m/s`, strong: true },
            { label: "v₁', v₂'", value: `${fmt(v1, 2)}, ${fmt(v2, 2)} m/s` },
            { label: "e = (v₂' − v₁') / (u₁ − u₂)", value: rel > 0 ? fmt((v2 - v1) / rel, 2) : '—' },
            { label: th ? 'KE ก่อน → หลัง' : 'KE before → after', value: `${fmt(k0, 1)} → ${fmt(rel > 0 ? k1 : k0, 1)} J`, color: e < 1 ? C.red : C.green },
          ]}
        />
      }
    >
      <Stage w={560} h={190} label={th ? 'รถทดลองสองคันชนกัน' : 'Two carts colliding'}>
        <line x1={10} y1={156} x2={550} y2={156} stroke={C.dim} strokeWidth={2} />
        {cart(x1, w1, m1, C.accent, before ? u1 : v1)}
        {cart(x2, w2, m2, C.warm, before ? u2 : v2)}
        <Label x={280} y={40} anchor="middle" size={12} color={rel > 0 ? C.dim : C.red}>
          {rel > 0 ? kind : th ? 'คันหลังช้ากว่า ไม่ชนกัน' : 'The back cart is slower: no collision'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 8 · Center of mass of three masses on a beam ────────────────────────

function CenterOfMassFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [m1, setM1] = useState(params?.m1 ?? 2);
  const [m2, setM2] = useState(params?.m2 ?? 3);
  const [m3, setM3] = useState(params?.m3 ?? 5);
  const [x2, setX2] = useState(params?.x2 ?? 1);
  const [x3, setX3] = useState(params?.x3 ?? 2);
  const anim = useAnim({ duration: 2.5 });
  const { reset } = anim;
  useEffect(() => reset(), [m1, m2, m3, x2, x3, reset]);
  const M = m1 + m2 + m3;
  const mx = m2 * x2 + m3 * x3;
  const xcm = mx / M;
  const pos = xcm * ease(clamp(anim.t / 2, 0, 1));
  const X = (xm: number) => 60 + xm * 110;
  const tilt = clamp((xcm - pos) * 6, -8, 8);
  const fx = X(pos);
  const y0 = 120;
  const ball = (xm: number, m: number, color: string, i: number) => (
    <g key={i}>
      <circle cx={X(xm)} cy={y0 - 10 - (10 + 2 * m)} r={10 + 2 * m} fill={color} stroke={C.ink} />
      <Label x={X(xm)} y={y0 - 10 - (10 + 2 * m) + 4} anchor="middle" size={11} weight={600} color={C.paper}>
        {m}
      </Label>
    </g>
  );
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'จุดศูนย์กลางมวล (Center of mass): จุดที่คานสมดุลพอดี', en: 'Center of mass: the point where the beam balances' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'm₁ (ที่ x = 0)' : 'm₁ ({at} x = 0)'} value={m1} min={1} max={8} unit="kg" onChange={setM1} />
          <Slider label="m₂" value={m2} min={1} max={8} unit="kg" onChange={setM2} />
          <Slider label="m₃" value={m3} min={1} max={8} unit="kg" onChange={setM3} />
          <Slider label={th ? 'ตำแหน่ง x₂' : 'Position x₂'} value={x2} min={0.5} max={2} step={0.1} unit="m" digits={1} onChange={setX2} />
          <Slider label={th ? 'ตำแหน่ง x₃' : 'Position x₃'} value={x3} min={2} max={4} step={0.1} unit="m" digits={1} onChange={setX3} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'Σ mᵢxᵢ', value: `${fmt(mx, 2)} kg·m` },
            { label: 'Σ mᵢ', value: `${M} kg` },
            { label: 'x_cm = Σmᵢxᵢ / Σmᵢ', value: `${fmt(xcm, 3)} m`, strong: true, color: C.accent },
          ]}
        />
      }
    >
      <Stage w={560} h={210} label={th ? 'มวลสามก้อนบนคาน' : 'Three masses on a beam'}>
        <g transform={`rotate(${tilt} ${fx} ${y0})`}>
          <line x1={X(0) - 10} y1={y0} x2={X(4) + 10} y2={y0} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          {ball(0, m1, C.accent, 1)}
          {ball(x2, m2, C.warm, 2)}
          {ball(x3, m3, C.teal, 3)}
        </g>
        <path d={`M ${fx} ${y0 + 4} L ${fx - 12} ${y0 + 28} L ${fx + 12} ${y0 + 28} Z`} fill={C.dim} />
        {[0, 1, 2, 3, 4].map((xm) => (
          <Label key={xm} x={X(xm)} y={186} anchor="middle" size={10} color={C.dim}>
            {xm} m
          </Label>
        ))}
        <line x1={X(xcm)} y1={150} x2={X(xcm)} y2={172} stroke={C.accent} strokeWidth={2} />
        <Label x={X(xcm)} y={204} anchor="middle" size={11} weight={600} color={C.accent}>
          {`x_cm = ${fmt(xcm, 2)} m`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 9 · A point on a spinning disc: v = ωr, a = ω²r ─────────────────────

function DiscFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [rpm, setRpm] = useState(params?.rpm ?? 30);
  const [r, setR] = useState(params?.r ?? 0.8);
  const [m, setM] = useState(params?.mass ?? 1);
  const anim = useAnim({ duration: 120, loop: true });
  const w = (rpm * 2 * Math.PI) / 60;
  const v = w * r;
  const ac = w * w * r;
  const ang = w * anim.t;
  const cx = 170;
  const cy = 150;
  const Rpx = 120;
  const rp = Rpx * r;
  const px = cx + rp * Math.cos(ang);
  const py = cy - rp * Math.sin(ang);
  const vLen = 10 + 6 * v;
  const aLen = Math.min(rp - 4, 12 + 60 * (ac / (ac + 20)));
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'จุดบนจานหมุน: ทุกจุดมี ω เท่ากัน แต่ v = ωr และ a_c = ω²r โตตามรัศมี', en: 'A point on a spinning disc: every point shares ω, but v = ωr and a_c = ω²r grow with radius' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความเร็วรอบ' : 'Rotation rate'} value={rpm} min={0} max={120} step={5} unit="rpm" onChange={setRpm} />
          <Slider label={th ? 'ระยะจากแกน r' : 'Distance from axis r'} value={r} min={0.1} max={1} step={0.05} unit="m" onChange={setR} />
          <Slider label={th ? 'มวลของจุด m' : 'Mass at the point m'} value={m} min={0.1} max={5} step={0.1} unit="kg" digits={1} onChange={setM} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'ω = 2π·rpm/60', value: `${fmt(w, 3)} rad/s`, strong: true },
            { label: 'v = ωr', value: `${fmt(v, 2)} m/s`, color: C.accent },
            { label: 'a_c = ω²r = v²/r', value: `${fmt(ac, 2)} m/s²`, color: C.red },
            { label: 'F_c = m·a_c', value: `${fmt(m * ac, 2)} N`, strong: true },
            { label: th ? 'หมุนไปแล้ว' : 'turned so far', value: `${fmt((ang / (2 * Math.PI)) % 1000, 1)} rev` },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'จานหมุนกับจุดบนจาน' : 'A spinning disc with a marked point'}>
        <circle cx={cx} cy={cy} r={Rpx} fill="#dbe7f8" stroke={C.dim} strokeWidth={2} />
        <circle cx={cx} cy={cy} r={rp} fill="none" stroke={C.faint} strokeDasharray="4 4" />
        <line x1={cx} y1={cy} x2={cx + Rpx * Math.cos(ang + 1.2)} y2={cy - Rpx * Math.sin(ang + 1.2)} stroke={C.faint} strokeWidth={2} />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke={C.dim} strokeDasharray="3 3" />
        <circle cx={cx} cy={cy} r={4} fill={C.ink} />
        {v > 0.01 && <Vec x1={px} y1={py} x2={px - vLen * Math.sin(ang)} y2={py - vLen * Math.cos(ang)} color={C.accent} label="v" />}
        {ac > 0.01 && <Vec x1={px} y1={py} x2={px - aLen * Math.cos(ang)} y2={py + aLen * Math.sin(ang)} color={C.red} label="a_c" labelDx={-28} labelDy={14} />}
        <circle cx={px} cy={py} r={7} fill={C.warm} stroke={C.ink} />
        <Label x={330} y={60} size={13} weight={600} color={C.accent}>
          {th ? 'v สัมผัสวงกลม (Tangential)' : 'v is tangent to the circle'}
        </Label>
        <Label x={330} y={84} size={13} weight={600} color={C.red}>
          {th ? 'a_c ชี้เข้าหาจุดศูนย์กลาง' : 'a_c points to the centre'}
        </Label>
        <Label x={330} y={118} size={12} color={C.dim}>
          {th ? 'ω เท่ากันทุกจุดบนจาน' : 'ω is the same for every point'}
        </Label>
        <Label x={330} y={140} size={12} color={C.dim}>
          {th ? 'จุดที่ไกลแกนกว่า วิ่งเร็วกว่า' : 'points further out move faster'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 9 · Vertical circle: tension at the top and the bottom ──────────────

function LoopFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [r, setR] = useState(params?.r ?? 2.5);
  const [vt, setVt] = useState(params?.vt ?? 6);
  const [m, setM] = useState(params?.mass ?? 1);
  const sim = useMemo(() => {
    const N = 360;
    const ts = [0];
    let t = 0;
    let vPrev = vt;
    for (let i = 1; i <= N; i++) {
      const phi = (2 * Math.PI * i) / N;
      const v = Math.sqrt(vt * vt + 2 * G * r * (1 - Math.cos(phi)));
      t += (r * (2 * Math.PI)) / N / ((v + vPrev) / 2);
      vPrev = v;
      ts.push(t);
    }
    return { ts, period: t };
  }, [r, vt]);
  const anim = useAnim({ duration: sim.period, loop: true });
  let i = 0;
  while (i < sim.ts.length - 1 && sim.ts[i + 1]! <= anim.t) i++;
  const phi = (2 * Math.PI * i) / (sim.ts.length - 1);
  const vNow = Math.sqrt(vt * vt + 2 * G * r * (1 - Math.cos(phi)));
  const tNow = (m * vNow * vNow) / r - m * G * Math.cos(phi);
  const vMin = Math.sqrt(G * r);
  const tTop = (m * vt * vt) / r - m * G;
  const vb = Math.sqrt(vt * vt + 4 * G * r);
  const tBot = (m * vb * vb) / r + m * G;
  const cx = 190;
  const cy = 150;
  const Rp = 105;
  const bx = cx + Rp * Math.sin(phi);
  const by = cy - Rp * Math.cos(phi);
  const tLen = clamp((tNow / (m * G)) * 14, 0, Rp - 10);
  const slack = tTop < 0;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'วงกลมแนวดิ่ง: ที่จุดบนสุดแรงโน้มถ่วงช่วยดึงเข้า ที่จุดล่างสุดเชือกต้องรับทั้งน้ำหนักและแรงเข้าศูนย์กลาง', en: 'Vertical circle: at the top gravity helps pull inward; at the bottom the cord carries weight plus the centripetal force' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'รัศมี r' : 'Radius r'} value={r} min={1} max={5} step={0.5} unit="m" digits={1} onChange={setR} />
          <Slider label={th ? 'อัตราเร็วที่จุดบนสุด v_top' : 'Speed at the top v_top'} value={vt} min={0.5} max={12} step={0.5} unit="m/s" digits={1} onChange={setVt} />
          <Slider label={th ? 'มวล m' : 'Mass m'} value={m} min={0.5} max={5} step={0.5} unit="kg" digits={1} onChange={setM} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'v_min (top) = √(gr)', value: `${fmt(vMin, 2)} m/s` },
            { label: 'F_T,top = m(v²/r − g)', value: `${fmt(tTop, 1)} N`, color: slack ? C.red : C.ink },
            { label: 'v_bottom = √(v_top² + 4gr)', value: `${fmt(vb, 2)} m/s` },
            { label: 'F_T,bottom = m(v²/r + g)', value: `${fmt(tBot, 1)} N`, strong: true },
            { label: th ? 'F_T ตอนนี้' : 'F_T now', value: `${fmt(tNow, 1)} N` },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'มวลแกว่งเป็นวงกลมแนวดิ่ง' : 'A mass swung in a vertical circle'}>
        <circle cx={cx} cy={cy} r={Rp} fill="none" stroke={C.faint} strokeWidth={2} strokeDasharray="5 5" />
        <line x1={cx} y1={cy} x2={bx} y2={by} stroke={slack ? C.red : C.dim} strokeWidth={2} strokeDasharray={slack ? '4 4' : undefined} />
        <circle cx={cx} cy={cy} r={4} fill={C.ink} />
        {tLen > 2 && <Vec x1={bx} y1={by} x2={bx + ((cx - bx) / Rp) * tLen} y2={by + ((cy - by) / Rp) * tLen} color={C.accent} label="F_T" labelDx={8} />}
        <Vec x1={bx} y1={by} x2={bx} y2={by + 30} color={C.ink} label="mg" labelDx={6} labelDy={14} />
        <circle cx={bx} cy={by} r={10} fill={C.warm} stroke={C.ink} />
        <Label x={350} y={60} size={12} color={C.dim}>
          {th ? 'บนสุด: F_T + mg = mv²/r' : 'top: F_T + mg = mv²/r'}
        </Label>
        <Label x={350} y={82} size={12} color={C.dim}>
          {th ? 'ล่างสุด: F_T − mg = mv²/r' : 'bottom: F_T − mg = mv²/r'}
        </Label>
        <Label x={350} y={116} size={12} weight={600} color={slack ? C.red : C.green}>
          {slack ? (th ? 'ช้ากว่า √(gr): เชือกหย่อนที่จุดบนสุด' : 'Slower than √(gr): the cord goes slack at the top') : th ? 'เร็วพอ: เชือกตึงตลอดรอบ' : 'Fast enough: the cord stays tight'}
        </Label>
        <Label x={350} y={150} size={11} color={C.dim}>
          g = 9.8 m/s²
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 10 · Rolling race: hoop, disk, sphere and a frictionless block ──────

const RACERS = [
  { c: 0, en: 'Sliding block (no friction)', th: 'กล่องไถล (ไม่มีแรงเสียดทาน)', color: C.dim, I: '—' },
  { c: 0.4, en: 'Solid sphere', th: 'ทรงกลมตัน', color: C.accent, I: '⅖MR²' },
  { c: 0.5, en: 'Solid disk / cylinder', th: 'จาน / ทรงกระบอกตัน', color: C.teal, I: '½MR²' },
  { c: 1, en: 'Hoop / thin ring', th: 'ห่วง / วงแหวนบาง', color: C.warm, I: 'MR²' },
];

function RollingFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [h, setH] = useState(params?.h ?? 2);
  const [ang, setAng] = useState(params?.angle ?? 20);
  const a0 = G * Math.sin(deg(ang));
  const L = h / Math.sin(deg(ang));
  const tMax = Math.sqrt((2 * L * 2) / a0);
  const anim = useAnim({ duration: tMax + 0.8 });
  const { reset } = anim;
  useEffect(() => reset(), [h, ang, reset]);
  const Lpx = Math.min(400, 58 / Math.sin(deg(ang)));
  const lanes = RACERS.map((rc, i) => {
    const a = a0 / (1 + rc.c);
    const tEnd = Math.sqrt((2 * L) / a);
    const s = Math.min(L, 0.5 * a * anim.t * anim.t);
    const top = 30 + i * 78;
    const ox = 60;
    const oy = top;
    const ex = ox + Lpx * Math.cos(deg(ang));
    const ey = oy + Lpx * Math.sin(deg(ang));
    const f = s / L;
    const px = ox + (ex - ox) * f;
    const py = oy + (ey - oy) * f;
    const rad = 9;
    const nx = Math.sin(deg(ang));
    const ny = -Math.cos(deg(ang));
    const bx = px + nx * rad;
    const by = py + ny * rad;
    const spin = (s / 0.15) % (2 * Math.PI);
    const vEnd = Math.sqrt((2 * G * h) / (1 + rc.c));
    return (
      <g key={i}>
        <line x1={ox} y1={oy} x2={ex} y2={ey} stroke={C.dim} strokeWidth={2} />
        {rc.c === 0 ? (
          <g transform={`rotate(${ang} ${bx} ${by})`}>
            <rect x={bx - 9} y={by - 9} width={18} height={18} rx={2} fill={rc.color} />
          </g>
        ) : (
          <g>
            <circle cx={bx} cy={by} r={rad} fill={rc.c === 1 ? C.paper : rc.color} stroke={rc.color} strokeWidth={rc.c === 1 ? 3 : 1} />
            <line x1={bx} y1={by} x2={bx + rad * Math.cos(spin)} y2={by + rad * Math.sin(spin)} stroke={rc.c === 1 ? rc.color : C.paper} strokeWidth={2} />
          </g>
        )}
        <Label x={548} y={top + 4} anchor="end" size={11} weight={600} color={rc.color}>
          {th ? rc.th : rc.en}
        </Label>
        <Label x={548} y={top + 20} anchor="end" size={10} color={C.dim}>
          {`I = ${rc.I} · v = ${fmt(vEnd, 2)} m/s · t = ${fmt(tEnd, 2)} s`}
        </Label>
      </g>
    );
  });
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'แข่งกลิ้งลงพื้นเอียง: วัตถุที่ I/MR² น้อยกว่า ถึงก่อนเสมอ ไม่ว่ามวลหรือรัศมีเท่าใด', en: 'Rolling race: the smaller I/MR², the sooner it arrives, whatever the mass or radius' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความสูงของพื้นเอียง h' : 'Height of the slope h'} value={h} min={0.5} max={5} step={0.5} unit="m" digits={1} onChange={setH} />
          <Slider label={th ? 'มุมพื้นเอียง θ' : 'Slope angle θ'} value={ang} min={10} max={45} step={1} unit="°" onChange={setAng} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'v = √(2gh / (1 + I/(MR²)))', value: '' },
            { label: th ? 'ไถล (I/MR² = 0)' : 'slide (I/MR² = 0)', value: `${fmt(Math.sqrt(2 * G * h), 2)} m/s` },
            { label: th ? 'ทรงกลม (0.4)' : 'sphere (0.4)', value: `${fmt(Math.sqrt((10 * G * h) / 7), 2)} m/s`, color: C.accent },
            { label: th ? 'จาน (0.5)' : 'disk (0.5)', value: `${fmt(Math.sqrt((4 * G * h) / 3), 2)} m/s`, color: C.teal },
            { label: th ? 'ห่วง (1)' : 'hoop (1)', value: `${fmt(Math.sqrt(G * h), 2)} m/s`, color: C.warm },
          ]}
        />
      }
    >
      <Stage w={560} h={340} label={th ? 'วัตถุสี่แบบกลิ้งลงพื้นเอียงเดียวกัน' : 'Four objects going down the same slope'}>
        {lanes}
        <Label x={60} y={334} size={11} color={C.dim}>
          {th ? `พื้นเอียงยาว ${fmt(L, 2)} m · g = 9.8 m/s²` : `slope length ${fmt(L, 2)} m · g = 9.8 m/s²`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 10 · Conservation of angular momentum: pulling the arms in ──────────

function SpinFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [rArm, setRArm] = useState(params?.r ?? 0.9);
  const [w0, setW0] = useState(params?.w0 ?? 0.5);
  const [m, setM] = useState(params?.mass ?? 3);
  const anim = useAnim();
  const I0 = 1.5;
  const rOut = 0.9;
  const Lmom = (I0 + 2 * m * rOut * rOut) * 2 * Math.PI * w0;
  const I = I0 + 2 * m * rArm * rArm;
  const w = Lmom / I;
  const KE = 0.5 * I * w * w;
  const KE0 = 0.5 * (I0 + 2 * m * rOut * rOut) * (2 * Math.PI * w0) ** 2;
  const acc = useRef({ t: 0, a: 0 });
  const dt = anim.t - acc.current.t;
  if (dt > 0) acc.current.a += w * dt;
  acc.current.t = anim.t;
  const q = acc.current.a;
  const cx = 170;
  const cy = 150;
  const px = 115;
  const ax = Math.cos(q) * rArm * px;
  const ay = Math.sin(q) * rArm * px;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'อนุรักษ์โมเมนตัมเชิงมุม: ดึงมวลเข้าหาแกน I ลด ω เพิ่ม (L = Iω คงที่)', en: 'Angular momentum is conserved: pull the masses in, I drops, ω rises (L = Iω stays fixed)' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ระยะมวลจากแกน r' : 'Mass distance from axis r'} value={rArm} min={0.15} max={0.9} step={0.05} unit="m" onChange={setRArm} />
          <Slider label={th ? 'รอบเริ่มต้น (แขนกาง r = 0.9 m)' : 'Starting spin (arms out, r = 0.9 m)'} value={w0} min={0.2} max={1.5} step={0.1} unit="rev/s" digits={1} onChange={setW0} />
          <Slider label={th ? 'มวลแต่ละก้อน m' : 'Each mass m'} value={m} min={1} max={5} step={0.5} unit="kg" digits={1} onChange={setM} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'I = I₀ + 2mr²', value: `${fmt(I, 3)} kg·m²` },
            { label: 'ω = L / I', value: `${fmt(w / (2 * Math.PI), 2)} rev/s`, strong: true, color: C.accent },
            { label: 'L = Iω', value: `${fmt(Lmom, 2)} kg·m²/s` },
            { label: 'KE = ½Iω²', value: `${fmt(KE, 1)} J`, color: KE > KE0 + 0.05 ? C.red : C.ink },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'แท่นหมุนกับมวลสองก้อน มองจากด้านบน' : 'A turntable with two masses, seen from above'}>
        <circle cx={cx} cy={cy} r={125} fill="#dbe7f8" stroke={C.dim} strokeWidth={2} />
        <line x1={cx - ax} y1={cy - ay} x2={cx + ax} y2={cy + ay} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={20} fill={C.paper} stroke={C.ink} strokeWidth={2} />
        <circle cx={cx + ax} cy={cy + ay} r={8 + m * 2} fill={C.warm} stroke={C.ink} />
        <circle cx={cx - ax} cy={cy - ay} r={8 + m * 2} fill={C.warm} stroke={C.ink} />
        <Label x={330} y={54} size={12} color={C.dim}>
          {th ? 'มองจากด้านบน · I₀ ของคนและแท่น = 1.5 kg·m²' : 'top view · body + platform I₀ = 1.5 kg·m²'}
        </Label>
        <Label x={330} y={84} size={13} weight={600} color={C.accent}>
          {th ? 'ไม่มีทอร์กภายนอก → L คงที่' : 'no external torque → L constant'}
        </Label>
        <Label x={330} y={110} size={12} color={C.dim}>
          {th ? 'KE เพิ่มเมื่อดึงเข้า: แขนทำงาน' : 'KE rises as you pull in: your arms do work'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 11 · Mass on a spring with its reference circle and x–t graph ───────

function ShmFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [m, setM] = useState(params?.mass ?? 0.5);
  const [k, setK] = useState(params?.k ?? 50);
  const [A, setA] = useState(params?.A ?? 0.1);
  const anim = useAnim();
  const { reset } = anim;
  useEffect(() => reset(), [m, k, A, reset]);
  const w = Math.sqrt(k / m);
  const T = (2 * Math.PI) / w;
  const slow = T < 1.5 ? 1.5 / T : 1;
  const ts = anim.t / slow;
  const q = w * ts;
  const x = A * Math.cos(q);
  const v = -A * w * Math.sin(q);
  const acc = -(k / m) * x;
  const cx = 120;
  const cy = 120;
  const R = 80 * (A / 0.2);
  const px = cx + R * Math.cos(q);
  const py = cy - R * Math.sin(q);
  const gx = 260;
  const gw = 280;
  const win = 2 * T;
  const tw = ts % win;
  const GX = (tt: number) => gx + (tt / win) * gw;
  const GY = (xx: number) => cy - (xx / A) * R;
  const curve = (upTo: number) => {
    const pts: [number, number][] = [];
    const n = 120;
    for (let i = 0; i <= n; i++) {
      const tt = (upTo * i) / n;
      pts.push([GX(tt), GY(A * Math.cos(w * tt))]);
    }
    return linePath(pts);
  };
  const by = 262;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'SHM กับวงกลมอ้างอิง (Reference circle): เงาของจุดที่วิ่งเป็นวงกลมคือการสั่นของมวลบนสปริง', en: 'SHM and the reference circle: the shadow of a point going round a circle is the motion of a mass on a spring' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'มวล m' : 'Mass m'} value={m} min={0.1} max={2} step={0.1} unit="kg" digits={1} onChange={setM} />
          <Slider label={th ? 'ค่าคงที่สปริง k' : 'Spring constant k'} value={k} min={10} max={400} step={10} unit="N/m" onChange={setK} />
          <Slider label={th ? 'แอมพลิจูด A' : 'Amplitude A'} value={A} min={0.02} max={0.2} step={0.01} unit="m" onChange={setA} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'T = 2π√(m/k)', value: `${fmt(T, 3)} s`, strong: true, color: C.accent },
            { label: 'f = 1/T', value: `${fmt(1 / T, 3)} Hz` },
            { label: 'v_max = Aω = A√(k/m)', value: `${fmt(A * w, 3)} m/s` },
            { label: 'a_max = Aω² = kA/m', value: `${fmt((k * A) / m, 2)} m/s²` },
            { label: 'x, v, a', value: `${fmt(x, 3)} m · ${fmt(v, 2)} m/s · ${fmt(acc, 1)} m/s²` },
            { label: 'E = ½kA²', value: `${fmt(0.5 * k * A * A, 3)} J` },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'วงกลมอ้างอิง มวลบนสปริง และกราฟ x–t' : 'Reference circle, mass on a spring and the x–t graph'}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.faint} strokeWidth={2} />
        <line x1={cx - 90} y1={cy} x2={cx + 90} y2={cy} stroke={C.grid} />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke={C.dim} />
        <line x1={px} y1={py} x2={px} y2={by - 14} stroke={C.accent} strokeDasharray="3 4" opacity={0.6} />
        <circle cx={px} cy={py} r={6} fill={C.accent} />
        <circle cx={px} cy={cy} r={4} fill={C.warm} />
        <rect x={8} y={by - 22} width={8} height={44} fill={C.faint} />
        <path d={springPath(16, px - 14, by, 9, 7)} fill="none" stroke={C.dim} strokeWidth={2} />
        <rect x={px - 14} y={by - 14} width={28} height={28} rx={4} fill={C.warm} stroke={C.ink} />
        <line x1={cx} y1={by + 18} x2={cx} y2={by + 28} stroke={C.ink} />
        <Label x={cx} y={by + 38} anchor="middle" size={10} color={C.dim}>
          x = 0
        </Label>
        <Axes x={gx} y={cy - 90} w={gw} h={180} xLabel="t" yLabel="x" />
        <line x1={gx} y1={cy} x2={gx + gw} y2={cy} stroke={C.dim} strokeDasharray="3 3" />
        <path d={curve(win)} fill="none" stroke={C.faint} strokeWidth={1.5} />
        <path d={curve(tw)} fill="none" stroke={C.accent} strokeWidth={2.5} />
        <circle cx={GX(tw)} cy={GY(x)} r={5} fill={C.warm} />
        <Label x={gx + gw / 2} y={cy - 98} anchor="middle" size={11} color={C.dim}>
          {th ? `แสดง 2 คาบ (2T = ${fmt(win, 2)} s)` : `two periods shown (2T = ${fmt(win, 2)} s)`}
        </Label>
        {slow > 1 && (
          <Label x={gx + gw} y={292} anchor="end" size={11} color={C.dim}>
            {th ? `ภาพช้าลง ×${fmt(slow, 1)}` : `slow motion ×${fmt(slow, 1)}`}
          </Label>
        )}
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 11 · Simple pendulum ────────────────────────────────────────────────

const PLANETS = { earth: 9.8, moon: 1.6, mars: 3.7 } as const;

function PendulumFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [L, setL] = useState(params?.L ?? 1);
  const [amp, setAmp] = useState(params?.amp ?? 15);
  const [m, setM] = useState(params?.mass ?? 1);
  const [place, setPlace] = useState<keyof typeof PLANETS>('earth');
  const g = PLANETS[place];
  const anim = useAnim();
  const { reset } = anim;
  useEffect(() => reset(), [L, amp, place, reset]);
  const w = Math.sqrt(g / L);
  const T = (2 * Math.PI) / w;
  const q = deg(amp) * Math.cos(w * anim.t);
  const px = 280;
  const py = 26;
  const len = 60 + (L / 3) * 180;
  const bx = px + len * Math.sin(q);
  const by = py + len * Math.cos(q);
  const vmax = Math.sqrt(2 * g * L * (1 - Math.cos(deg(amp))));
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ลูกตุ้มอย่างง่าย (Simple pendulum): คาบขึ้นกับความยาวและ g เท่านั้น', en: 'Simple pendulum: the period depends only on length and g' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label="planet"
            value={place}
            onChange={setPlace}
            options={[
              { value: 'earth', label: th ? 'โลก g = 9.8' : 'Earth g = 9.8' },
              { value: 'mars', label: th ? 'ดาวอังคาร g = 3.7' : 'Mars g = 3.7' },
              { value: 'moon', label: th ? 'ดวงจันทร์ g = 1.6' : 'Moon g = 1.6' },
            ]}
          />
          <span />
          <Slider label={th ? 'ความยาวเชือก L' : 'Length L'} value={L} min={0.25} max={3} step={0.05} unit="m" onChange={setL} />
          <Slider label={th ? 'มุมแกว่งสูงสุด θ₀' : 'Swing angle θ₀'} value={amp} min={5} max={30} step={1} unit="°" onChange={setAmp} />
          <Slider label={th ? 'มวลลูกตุ้ม m' : 'Bob mass m'} value={m} min={0.1} max={5} step={0.1} unit="kg" digits={1} onChange={setM} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'T = 2π√(L/g)', value: `${fmt(T, 3)} s`, strong: true, color: C.accent },
            { label: 'f = 1/T', value: `${fmt(1 / T, 3)} Hz` },
            { label: 'v_max = √(2gL(1 − cosθ₀))', value: `${fmt(vmax, 2)} m/s` },
            { label: th ? 'มวลมีผลต่อ T?' : 'does m change T?', value: th ? 'ไม่มีผล' : 'no' },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'ลูกตุ้มแกว่ง' : 'A swinging pendulum'}>
        <line x1={200} y1={py} x2={360} y2={py} stroke={C.ink} strokeWidth={4} />
        <line x1={px} y1={py} x2={px} y2={py + len + 10} stroke={C.faint} strokeDasharray="4 4" />
        <line x1={px} y1={py} x2={bx} y2={by} stroke={C.dim} strokeWidth={2} />
        <circle cx={bx} cy={by} r={8 + m * 2} fill={C.warm} stroke={C.ink} />
        <Label x={20} y={50} size={12} color={C.dim}>
          {`L = ${fmt(L, 2)} m`}
        </Label>
        <Label x={20} y={72} size={12} color={C.dim}>
          {`g = ${g} m/s²`}
        </Label>
        <Label x={540} y={50} anchor="end" size={12} weight={600} color={C.accent}>
          {`T = ${fmt(T, 2)} s`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

export const phyMech2Figures: Record<string, ComponentType<FigureProps>> = {
  'pm2-work': WorkFigure,
  'pm2-power': PowerFigure,
  'pm2-machine': MachineFigure,
  'pm2-restitution': RestitutionFigure,
  'pm2-com': CenterOfMassFigure,
  'pm2-disc': DiscFigure,
  'pm2-loop': LoopFigure,
  'pm2-rolling': RollingFigure,
  'pm2-spin': SpinFigure,
  'pm2-shm': ShmFigure,
  'pm2-pendulum': PendulumFigure,
};
