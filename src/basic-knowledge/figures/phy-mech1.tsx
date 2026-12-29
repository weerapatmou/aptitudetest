import { useEffect, useId, useState } from 'react';
import type { ComponentType } from 'react';
import type { FigureProps } from '../types';
import { Axes, C, FigureFrame, Label, Readout, Slider, Stage, Toggle, Vec, deg, fmt, useAnim } from './kit';

// Figures for Tang Mechanics I (Schaum's ch. 1–5), ids start with pm1-.
// g = 9.8 m/s² everywhere in this file (the Tang Physics default).

const G = 9.8;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const ease = (p: number) => 1 - Math.pow(1 - clamp(p, 0, 1), 3);
const path = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
/** Progress of an intro animation; shows the finished state before it starts (or under reduced motion). */
const intro = (t: number, playing: boolean, dur: number) => (playing || t > 0 ? ease(t / dur) : 1);

// ─── 1. Vectors: head-to-tail, parallelogram, subtraction ──────────────────

function VectorAddFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [A, setA] = useState(params?.a ?? 6);
  const [aAng, setAAng] = useState(params?.aAngle ?? 20);
  const [B, setB] = useState(params?.b ?? 5);
  const [bAng, setBAng] = useState(params?.bAngle ?? 110);
  const [mode, setMode] = useState<'tail' | 'para' | 'sub'>('tail');
  const anim = useAnim({ duration: 2 });
  const { reset } = anim;
  useEffect(() => reset(), [A, aAng, B, bAng, mode, reset]);
  const p = intro(anim.t, anim.playing, 1.4);

  const sgn = mode === 'sub' ? -1 : 1;
  const Ax = A * Math.cos(deg(aAng));
  const Ay = A * Math.sin(deg(aAng));
  const Bx = sgn * B * Math.cos(deg(bAng));
  const By = sgn * B * Math.sin(deg(bAng));
  const Rx = Ax + Bx;
  const Ry = Ay + By;
  const R = Math.hypot(Rx, Ry);
  const ang = ((Math.atan2(Ry, Rx) * 180) / Math.PI + 360) % 360;

  const k = 10; // px per unit
  const ox = 280;
  const oy = 175;
  const X = (x: number) => ox + x * k;
  const Y = (y: number) => oy - y * k;
  // B starts at the origin and slides to the tip of A (head-to-tail) or stays (parallelogram).
  const bx0 = mode === 'para' ? 0 : Ax * p;
  const by0 = mode === 'para' ? 0 : Ay * p;
  const lab = (x: number, y: number) => ({ x: clamp(x, 16, 520), y: clamp(y, 18, 332) });
  const la = lab(X(Ax) + 6, Y(Ay) - 6);
  const lb = lab(X(bx0 + Bx) + 6, Y(by0 + By) - 6);
  const lr = lab(X(Rx) + 8, Y(Ry) + 16);
  const bName = mode === 'sub' ? '−B' : 'B';
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'บวกเวกเตอร์: ต่อหัวต่อหาง สี่เหลี่ยมด้านขนาน และการลบ', en: 'Adding vectors: head-to-tail, parallelogram and subtraction' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label="mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'tail', label: th ? 'ต่อหัวต่อหาง A + B' : 'Head-to-tail A + B' },
              { value: 'para', label: th ? 'สี่เหลี่ยมด้านขนาน' : 'Parallelogram' },
              { value: 'sub', label: 'A − B = A + (−B)' },
            ]}
          />
          <span />
          <Slider label={th ? 'ขนาด A' : 'Size of A'} value={A} min={1} max={8} step={0.5} digits={1} onChange={setA} />
          <Slider label={th ? 'มุมของ A (จากแกน +x)' : 'Angle of A (from +x)'} value={aAng} min={0} max={355} step={5} unit="°" onChange={setAAng} />
          <Slider label={th ? 'ขนาด B' : 'Size of B'} value={B} min={1} max={8} step={0.5} digits={1} onChange={setB} />
          <Slider label={th ? 'มุมของ B (จากแกน +x)' : 'Angle of B (from +x)'} value={bAng} min={0} max={355} step={5} unit="°" onChange={setBAng} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'A_x = A cosθ, A_y = A sinθ', value: `${fmt(Ax, 2)}, ${fmt(Ay, 2)}`, color: C.accent },
            { label: `${bName}_x, ${bName}_y`, value: `${fmt(Bx, 2)}, ${fmt(By, 2)}`, color: C.green },
            { label: 'R_x = ΣX, R_y = ΣY', value: `${fmt(Rx, 2)}, ${fmt(Ry, 2)}` },
            { label: 'R = √(R_x² + R_y²)', value: fmt(R, 2), strong: true, color: C.warm },
            { label: th ? 'มุมของ R จาก +x' : 'angle of R from +x', value: `${fmt(ang, 1)}°`, strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={340} label={th ? 'แผนภาพการบวกเวกเตอร์' : 'Vector addition diagram'}>
        {[-24, -16, -8, 8, 16, 24].map((g) => (
          <line key={`v${g}`} x1={X(g)} y1={10} x2={X(g)} y2={330} stroke={C.grid} />
        ))}
        {[-16, -8, 8, 16].map((g) => (
          <line key={`h${g}`} x1={20} y1={Y(g)} x2={540} y2={Y(g)} stroke={C.grid} />
        ))}
        <line x1={20} y1={oy} x2={540} y2={oy} stroke={C.faint} strokeWidth={1.5} />
        <line x1={ox} y1={10} x2={ox} y2={330} stroke={C.faint} strokeWidth={1.5} />
        <Label x={534} y={oy - 6} anchor="end" size={11} color={C.dim}>
          +x
        </Label>
        <Label x={ox + 6} y={22} size={11} color={C.dim}>
          +y
        </Label>
        {mode === 'para' && (
          <g opacity={p}>
            <line x1={X(Ax)} y1={Y(Ay)} x2={X(Rx)} y2={Y(Ry)} stroke={C.faint} strokeDasharray="5 5" strokeWidth={1.5} />
            <line x1={X(Bx)} y1={Y(By)} x2={X(Rx)} y2={Y(Ry)} stroke={C.faint} strokeDasharray="5 5" strokeWidth={1.5} />
          </g>
        )}
        {mode === 'sub' && <Vec x1={X(0)} y1={Y(0)} x2={X(-Bx)} y2={Y(-By)} color={C.faint} width={2} dashed />}
        <Vec x1={X(0)} y1={Y(0)} x2={X(Ax)} y2={Y(Ay)} color={C.accent} />
        <Vec x1={X(bx0)} y1={Y(by0)} x2={X(bx0 + Bx)} y2={Y(by0 + By)} color={C.green} />
        {p >= 0.99 && (
          <g>
            <line x1={X(0)} y1={Y(0)} x2={X(Rx)} y2={Y(0)} stroke={C.warm} strokeWidth={1.5} strokeDasharray="3 4" />
            <line x1={X(Rx)} y1={Y(0)} x2={X(Rx)} y2={Y(Ry)} stroke={C.warm} strokeWidth={1.5} strokeDasharray="3 4" />
            <Vec x1={X(0)} y1={Y(0)} x2={X(Rx)} y2={Y(Ry)} color={C.warm} width={4} />
            <Label x={lr.x} y={lr.y} size={14} weight={700} color={C.warm}>
              R
            </Label>
          </g>
        )}
        <Label x={la.x} y={la.y} size={14} weight={700} color={C.accent}>
          A
        </Label>
        <Label x={lb.x} y={lb.y} size={14} weight={700} color={C.green}>
          {bName}
        </Label>
        <Label x={24} y={326} size={11} color={C.dim}>
          {th ? '1 ช่องตาราง = 8 หน่วย' : '1 grid square = 8 units'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 2. Kinematics: x–t and v–t graphs side by side ─────────────────────────

function MotionGraphsFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const clipId = useId();
  const [u, setU] = useState(params?.u ?? 8);
  const [a, setA] = useState(params?.a ?? -2);
  const T = 8;
  const anim = useAnim({ duration: T });
  const { reset } = anim;
  useEffect(() => reset(), [u, a, reset]);
  const t = anim.playing || anim.t > 0 ? Math.min(anim.t, T) : T / 2;
  const xAt = (tt: number) => u * tt + 0.5 * a * tt * tt;
  const vAt = (tt: number) => u + a * tt;
  const N = 48;
  const ts = Array.from({ length: N + 1 }, (_, i) => (T * i) / N);
  const xs = ts.map(xAt);
  const vs = ts.map(vAt);
  const range = (arr: number[]) => {
    const lo = Math.min(0, ...arr);
    const hi = Math.max(0, ...arr);
    return hi - lo < 1 ? [lo - 1, hi + 1] : [lo, hi];
  };
  const [x0, x1] = range(xs);
  const [v0, v1] = range(vs);
  const gw = 220;
  const gh = 170;
  const gy = 60;
  const LX = 50;
  const RX = 310;
  const px = (base: number, tt: number) => base + (tt / T) * gw;
  const pyX = (x: number) => gy + gh - ((x - x0) / (x1 - x0)) * gh;
  const pyV = (v: number) => gy + gh - ((v - v0) / (v1 - v0)) * gh;
  const xLine = path(ts.map((tt, i) => [px(LX, tt), pyX(xs[i])]));
  const vLine = path(ts.map((tt, i) => [px(RX, tt), pyV(vs[i])]));
  const cur = Math.round((t / T) * N);
  const area = path([[px(RX, 0), pyV(0)], ...ts.slice(0, cur + 1).map((tt, i): [number, number] => [px(RX, tt), pyV(vs[i])]), [px(RX, ts[cur]), pyV(0)]]);
  const x = xAt(t);
  const v = vAt(t);
  // Tangent to x–t at t: slope v. Draw ±1.2 s around t, clipped to the plot box.
  const tan = [t - 1.2, t + 1.2].map((tt): [number, number] => [px(LX, tt), pyX(x + v * (tt - t))]);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กราฟ x–t และ v–t: ความชันของ x–t = ความเร็ว, ความชันของ v–t = ความเร่ง, พื้นที่ใต้ v–t = การกระจัด', en: 'x–t and v–t graphs: slope of x–t = velocity, slope of v–t = acceleration, area under v–t = displacement' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความเร็วต้น u' : 'Initial velocity u'} value={u} min={-10} max={20} unit="m/s" onChange={setU} />
          <Slider label={th ? 'ความเร่ง a' : 'Acceleration a'} value={a} min={-4} max={4} step={0.5} unit="m/s²" digits={1} onChange={setA} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 't', value: `${fmt(t, 1)} s` },
            { label: 'x = ut + ½at²', value: `${fmt(x, 1)} m`, color: C.teal, strong: true },
            { label: th ? 'v = u + at (ความชัน x–t)' : 'v = u + at (x–t slope)', value: `${fmt(v, 1)} m/s`, color: C.accent, strong: true },
            { label: th ? 'a (ความชัน v–t)' : 'a (v–t slope)', value: `${fmt(a, 1)} m/s²` },
            { label: th ? 'ทิศการเคลื่อนที่' : 'moving', value: v > 0.05 ? (th ? 'ไปทาง +x' : 'towards +x') : v < -0.05 ? (th ? 'ไปทาง −x' : 'towards −x') : th ? 'หยุดชั่วขณะ' : 'momentarily at rest' },
          ]}
        />
      }
    >
      <Stage w={560} h={270} label={th ? 'กราฟตำแหน่งและความเร็วกับเวลา' : 'Position and velocity against time'}>
        <defs>
          <clipPath id={clipId}>
            <rect x={LX} y={gy} width={gw} height={gh} />
          </clipPath>
        </defs>
        <Axes x={LX} y={gy} w={gw} h={gh} xLabel="t (s)" yLabel="x (m)" />
        <Axes x={RX} y={gy} w={gw} h={gh} xLabel="t (s)" yLabel="v (m/s)" />
        <line x1={LX} y1={pyX(0)} x2={LX + gw} y2={pyX(0)} stroke={C.dim} strokeDasharray="3 3" />
        <line x1={RX} y1={pyV(0)} x2={RX + gw} y2={pyV(0)} stroke={C.dim} strokeDasharray="3 3" />
        <Label x={LX - 4} y={pyX(x1) + 4} anchor="end" size={10} color={C.dim}>
          {fmt(x1, 0)}
        </Label>
        <Label x={LX - 4} y={pyX(x0) + 4} anchor="end" size={10} color={C.dim}>
          {fmt(x0, 0)}
        </Label>
        <Label x={RX - 4} y={pyV(v1) + 4} anchor="end" size={10} color={C.dim}>
          {fmt(v1, 0)}
        </Label>
        <Label x={RX - 4} y={pyV(v0) + 4} anchor="end" size={10} color={C.dim}>
          {fmt(v0, 0)}
        </Label>
        <path d={area} fill={C.teal} opacity={0.2} />
        <path d={xLine} fill="none" stroke={C.teal} strokeWidth={3} />
        <path d={vLine} fill="none" stroke={C.accent} strokeWidth={3} />
        <g clipPath={`url(#${clipId})`}>
          <line x1={tan[0][0]} y1={tan[0][1]} x2={tan[1][0]} y2={tan[1][1]} stroke={C.warm} strokeWidth={2} />
        </g>
        <circle cx={px(LX, t)} cy={pyX(x)} r={5} fill={C.warm} />
        <circle cx={px(RX, t)} cy={pyV(v)} r={5} fill={C.accent} />
        <Label x={LX + 6} y={gy + 16} size={11} color={C.warm} weight={600}>
          {th ? 'เส้นสัมผัส: ความชัน = v' : 'tangent: slope = v'}
        </Label>
        <Label x={RX + 6} y={gy + 16} size={11} color={C.teal} weight={600}>
          {th ? 'พื้นที่ = การกระจัด' : 'area = displacement'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 3. Projectile with velocity components ────────────────────────────────

function ProjectileFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [u, setU] = useState(params?.u ?? 20);
  const [angle, setAngle] = useState(params?.angle ?? 45);
  const [h, setH] = useState(params?.h ?? 0);
  const ux = u * Math.cos(deg(angle));
  const uy = u * Math.sin(deg(angle));
  const T = (uy + Math.sqrt(uy * uy + 2 * G * h)) / G;
  const range = ux * T;
  const top = h + (uy * uy) / (2 * G);
  const anim = useAnim({ duration: Math.max(T, 0.5) });
  const { reset } = anim;
  useEffect(() => reset(), [u, angle, h, reset]);
  const t = anim.playing || anim.t > 0 ? Math.min(anim.t, T) : T;
  const W = Math.max(range, 10);
  const H = Math.max(top, 10);
  const s = Math.min(400 / W, 200 / H);
  const gx = 60;
  const gy = 250;
  const X = (x: number) => gx + x * s;
  const Y = (y: number) => gy - y * s;
  const N = 60;
  const traj = path(Array.from({ length: N + 1 }, (_, i): [number, number] => {
    const tt = (T * i) / N;
    return [X(ux * tt), Y(h + uy * tt - 0.5 * G * tt * tt)];
  }));
  const bx = X(ux * t);
  const by = Y(h + uy * t - 0.5 * G * t * t);
  const vy = uy - G * t;
  const ks = 60 / Math.sqrt(u * u + 2 * G * h); // px per m/s: the fastest arrow is 60 px
  const tTop = uy / G;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'โพรเจกไทล์: แนวราบความเร็วคงที่ แนวดิ่งมีความเร่ง g ลง', en: 'Projectile: constant horizontal velocity, vertical acceleration g downwards' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'อัตราเร็วต้น u' : 'Launch speed u'} value={u} min={5} max={40} unit="m/s" onChange={setU} />
          <Slider label={th ? 'มุมยิง θ' : 'Launch angle θ'} value={angle} min={0} max={85} step={5} unit="°" onChange={setAngle} />
          <Slider label={th ? 'ความสูงจุดยิง h' : 'Launch height h'} value={h} min={0} max={60} step={5} unit="m" onChange={setH} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'v_x = u cosθ', value: `${fmt(ux, 1)} m/s`, color: C.green },
            { label: 'v_y = u sinθ − gt', value: `${fmt(vy, 1)} m/s`, color: C.red },
            { label: 't', value: `${fmt(t, 2)} s` },
            { label: th ? 'เวลาลอยทั้งหมด' : 'time of flight', value: `${fmt(T, 2)} s`, strong: true },
            { label: th ? 'สูงสุด h + (u sinθ)²/(2g)' : 'peak h + (u sinθ)²/(2g)', value: `${fmt(top, 1)} m`, strong: true },
            { label: th ? 'ระยะแนวราบ v_x·t' : 'range v_x·t', value: `${fmt(range, 1)} m`, strong: true, color: C.accent },
          ]}
        />
      }
    >
      <Stage w={560} h={320} label={th ? 'เส้นทางโพรเจกไทล์' : 'Projectile path'}>
        <line x1={20} y1={gy} x2={545} y2={gy} stroke={C.dim} strokeWidth={2} />
        {h > 0 && <rect x={gx - 40} y={Y(h)} width={40} height={gy - Y(h)} fill="#dbe7f8" stroke={C.dim} />}
        <path d={traj} fill="none" stroke={C.faint} strokeWidth={2} strokeDasharray="5 5" />
        {uy > 0 && <line x1={X(ux * tTop) - 30} y1={Y(top)} x2={X(ux * tTop) + 30} y2={Y(top)} stroke={C.amber} strokeDasharray="3 3" />}
        <circle cx={bx} cy={by} r={8} fill={C.warm} />
        <Vec x1={bx} y1={by} x2={bx + ux * ks} y2={by} color={C.green} label="v_x" width={2.5} labelDy={14} />
        <Vec x1={bx} y1={by} x2={bx} y2={by - vy * ks} color={C.red} label="v_y" width={2.5} labelDx={-22} />
        <Vec x1={bx} y1={by} x2={bx + ux * ks} y2={by - vy * ks} color={C.accent} label="v" />
        <Label x={X(range)} y={gy + 18} anchor="middle" size={11} color={C.accent}>
          {fmt(range, 1)} m
        </Label>
        <Label x={545} y={24} anchor="end" size={12} color={C.dim}>
          g = 9.8 m/s²
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 4. Static vs kinetic friction with an angled pull ─────────────────────

function FrictionFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [m, setM] = useState(params?.mass ?? 20);
  const [F, setF] = useState(params?.force ?? 80);
  const [alpha, setAlpha] = useState(params?.angle ?? 0);
  const [mus, setMus] = useState(params?.mus ?? 0.5);
  const [muk, setMuk] = useState(params?.muk ?? 0.3);
  const mk = Math.min(muk, mus);
  const anim = useAnim({ duration: 3, loop: true });
  const { reset } = anim;
  useEffect(() => reset(), [m, F, alpha, mus, muk, reset]);
  const W = m * G;
  const Fx = F * Math.cos(deg(alpha));
  const Fy = F * Math.sin(deg(alpha));
  const N = Math.max(0, W - Fy);
  const lift = W - Fy <= 0;
  const fsMax = mus * N;
  const sliding = !lift && Fx > fsMax;
  const f = lift ? 0 : sliding ? mk * N : Fx;
  const a = sliding ? (Fx - f) / m : 0;
  const shift = sliding ? Math.min(90, 0.5 * a * anim.t * anim.t * 14) : 0;
  const bw = 70;
  const floor = 200;
  const bx = 110 + shift;
  const cx = bx + bw / 2;
  const cy = floor - 30;
  const k = 55 / Math.max(W, F, 1);
  // Graph: friction against horizontal applied force (starting from rest).
  const gX = 330;
  const gY = 30;
  const gW = 200;
  const gH = 130;
  const fMax = Math.max(Fx, fsMax, 100) * 1.1;
  const gx = (v: number) => gX + (v / fMax) * gW;
  const gy = (v: number) => gY + gH - (v / fMax) * gH;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'แรงเสียดทานสถิตปรับตัวได้ถึง μ_s N จากนั้นเป็นแรงเสียดทานจลน์ μ_k N', en: 'Static friction adjusts up to μ_s N, then kinetic friction μ_k N takes over' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'มวล m' : 'Mass m'} value={m} min={2} max={50} unit="kg" onChange={setM} />
          <Slider label={th ? 'แรงดึง F' : 'Pull F'} value={F} min={0} max={400} step={5} unit="N" onChange={setF} />
          <Slider label={th ? 'มุมดึงเหนือแนวราบ α (ติดลบ = ดันกดลง)' : 'Pull angle above horizontal α (negative = pushing down)'} value={alpha} min={-30} max={60} step={5} unit="°" onChange={setAlpha} />
          <Slider label="μ_s" value={mus} min={0.05} max={1} step={0.05} onChange={setMus} />
          <Slider label={th ? 'μ_k (ไม่เกิน μ_s)' : 'μ_k (at most μ_s)'} value={muk} min={0.05} max={1} step={0.05} onChange={setMuk} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'N = mg − F sinα', value: `${fmt(N, 1)} N`, color: C.green },
            { label: 'F cosα', value: `${fmt(Fx, 1)} N`, color: C.accent },
            { label: 'f_s,max = μ_s N', value: `${fmt(fsMax, 1)} N` },
            { label: sliding ? 'f_k = μ_k N' : th ? 'f_s = F cosα (นิ่ง)' : 'f_s = F cosα {(at rest)}', value: `${fmt(f, 1)} N`, color: C.warm, strong: true },
            { label: 'a = (F cosα − f)/m', value: `${fmt(a, 2)} m/s²`, strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={250} label={th ? 'กล่องถูกดึงบนพื้นที่มีแรงเสียดทาน' : 'A box pulled across a rough floor'}>
        <rect x={20} y={floor} width={300} height={10} fill={C.faint} />
        <rect x={bx} y={floor - 60} width={bw} height={60} rx={4} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
        <Label x={cx} y={floor - 26} anchor="middle" size={12} weight={600}>
          {m} kg
        </Label>
        <Vec x1={cx} y1={cy} x2={cx} y2={cy + W * k} color={C.ink} label="mg" labelDx={-34} labelDy={4} />
        {N > 0 && <Vec x1={cx - 14} y1={floor} x2={cx - 14} y2={floor - N * k} color={C.green} label="N" labelDx={-18} />}
        {F > 0 && <Vec x1={bx + bw} y1={cy} x2={bx + bw + F * k * Math.cos(deg(alpha))} y2={cy - F * k * Math.sin(deg(alpha))} color={C.accent} label="F" />}
        {f > 0.01 && <Vec x1={bx} y1={floor - 4} x2={bx - f * k} y2={floor - 4} color={C.warm} label="f" labelDx={-12} labelDy={-8} />}
        <Label x={20} y={238} size={12} weight={600} color={lift ? C.red : sliding ? C.accent : C.green}>
          {lift
            ? th
              ? 'แรงดึงยกกล่องลอยจากพื้น (N = 0)'
              : 'The pull lifts the box off the floor (N = 0)'
            : sliding
              ? th
                ? `ไถล: a = ${fmt(a, 2)} m/s²`
                : `Sliding: a = ${fmt(a, 2)} m/s²`
              : th
                ? 'ยังนิ่ง: แรงเสียดทานสถิตเท่ากับแรงดึงแนวราบพอดี'
                : 'At rest: static friction exactly matches the horizontal pull'}
        </Label>
        <Axes x={gX} y={gY} w={gW} h={gH} xLabel={th ? 'แรงดึงแนวราบ (N)' : 'horizontal pull (N)'} yLabel={th ? 'แรงเสียดทาน f' : 'friction f'} />
        <path d={path([[gx(0), gy(0)], [gx(fsMax), gy(fsMax)]])} stroke={C.green} strokeWidth={2.5} fill="none" />
        <path d={path([[gx(fsMax), gy(mk * N)], [gx(fMax), gy(mk * N)]])} stroke={C.warm} strokeWidth={2.5} fill="none" />
        <line x1={gx(fsMax)} y1={gy(fsMax)} x2={gx(fsMax)} y2={gy(mk * N)} stroke={C.faint} strokeDasharray="3 3" />
        <circle cx={gx(Fx)} cy={gy(f)} r={5} fill={C.accent} />
        <Label x={gX + 6} y={gY + 14} size={10} color={C.green}>
          {th ? 'สถิต: f = แรงดึง' : 'static: f = pull'}
        </Label>
        <Label x={gX + gW - 4} y={gy(mk * N) - 6} anchor="end" size={10} color={C.warm}>
          {th ? 'จลน์: μ_k N' : 'kinetic: μ_k N'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 5. Connected bodies: table + hanging mass, or Atwood machine ──────────

function ConnectedFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<'table' | 'atwood'>('table');
  const [mA, setMA] = useState(params?.mA ?? 6);
  const [mB, setMB] = useState(params?.mB ?? 4);
  const [mu, setMu] = useState(params?.mu ?? 0.2);
  const table = mode === 'table';
  const drive = table ? mB * G - mu * mA * G : (mB - mA) * G;
  const moving = table ? drive > 0 : Math.abs(drive) > 1e-9;
  const a = moving ? drive / (mA + mB) : 0; // + = B goes down
  const T = table ? (moving ? mB * (G - a) : mB * G) : (2 * mA * mB * G) / (mA + mB);
  const anim = useAnim({ duration: 2.2, loop: true });
  const { reset } = anim;
  useEffect(() => reset(), [mode, mA, mB, mu, reset]);
  const d = clamp(0.5 * a * anim.t * anim.t * 30, -70, 70); // px moved by B (down +)
  const sizeA = 26 + mA * 1.6;
  const sizeB = 26 + mB * 1.6;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'วัตถุผูกเชือกเดียวกัน: แรงตึงเท่ากันตลอดเส้น ความเร่งเท่ากัน', en: 'Bodies on one rope: same tension all along, same acceleration' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label="mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'table', label: th ? 'โต๊ะ + ก้อนห้อย' : 'Table + hanging' },
              { value: 'atwood', label: th ? 'เครื่องแอตวูด' : 'Atwood machine' },
            ]}
          />
          <span />
          <Slider label={table ? (th ? 'มวลบนโต๊ะ m_A' : 'Mass on table m_A') : th ? 'มวลซ้าย m₁' : 'Left mass m₁'} value={mA} min={1} max={20} unit="kg" onChange={setMA} />
          <Slider label={table ? (th ? 'มวลห้อย m_B' : 'Hanging mass m_B') : th ? 'มวลขวา m₂' : 'Right mass m₂'} value={mB} min={1} max={20} unit="kg" onChange={setMB} />
          {table && <Slider label={th ? 'สัมประสิทธิ์แรงเสียดทาน μ (บนโต๊ะ)' : 'Friction coefficient μ (table)'} value={mu} min={0} max={0.8} step={0.05} onChange={setMu} />}
        </>
      }
      readout={
        <Readout
          rows={
            table
              ? [
                  { label: 'm_B·g', value: `${fmt(mB * G, 1)} N` },
                  moving
                    ? { label: 'f = μ·m_A·g', value: `${fmt(mu * mA * G, 1)} N`, color: C.warm }
                    : { label: th ? 'f_s = m_B·g (≤ μ·m_A·g, นิ่ง)' : 'f_s = m_B·g (≤ μ·m_A·g, {at rest})', value: `${fmt(mB * G, 1)} N`, color: C.warm },
                  { label: 'a = (m_B g − μm_A g)/(m_A + m_B)', value: `${fmt(a, 2)} m/s²`, strong: true },
                  { label: 'F_T = m_B(g − a)', value: `${fmt(T, 1)} N`, strong: true, color: C.accent },
                ]
              : [
                  { label: 'a = |m₂ − m₁|g/(m₁ + m₂)', value: `${fmt(Math.abs(a), 2)} m/s²`, strong: true },
                  { label: 'F_T = 2m₁m₂g/(m₁ + m₂)', value: `${fmt(T, 1)} N`, strong: true, color: C.accent },
                  { label: th ? 'ข้างที่ลง' : 'side going down', value: !moving ? (th ? 'สมดุล' : 'balanced') : a > 0 ? 'm₂' : 'm₁' },
                ]
          }
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'ระบบรอกและมวล' : 'Pulley and masses'}>
        {table ? (
          <g>
            <rect x={40} y={120} width={340} height={12} fill={C.faint} />
            <rect x={60} y={132} width={10} height={150} fill={C.faint} />
            <circle cx={392} cy={120} r={14} fill={C.paper} stroke={C.dim} strokeWidth={2} />
            <line x1={150 + d + sizeA} y1={120 - sizeA / 2} x2={392} y2={120 - 14} stroke={C.dim} strokeWidth={2} />
            <line x1={406} y1={120} x2={406} y2={170 + d} stroke={C.dim} strokeWidth={2} />
            <rect x={150 + d} y={120 - sizeA} width={sizeA} height={sizeA} rx={3} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
            <Label x={150 + d + sizeA / 2} y={120 - sizeA / 2 + 4} anchor="middle" size={11} weight={600}>
              {mA} kg
            </Label>
            <rect x={406 - sizeB / 2} y={170 + d} width={sizeB} height={sizeB} rx={3} fill={C.amber} opacity={0.85} />
            <Label x={406} y={170 + d + sizeB / 2 + 4} anchor="middle" size={11} weight={600}>
              {mB} kg
            </Label>
            <Vec x1={150 + d + sizeA} y1={120 - sizeA / 2} x2={150 + d + sizeA + 40} y2={120 - sizeA / 2} color={C.accent} label="F_T" labelDy={-8} width={2.5} />
            {mu > 0 && <Vec x1={150 + d} y1={116} x2={150 + d - 36} y2={116} color={C.warm} label="f" labelDx={-12} width={2.5} />}
            <Vec x1={406 + sizeB / 2 + 8} y1={170 + d} x2={406 + sizeB / 2 + 8} y2={170 + d - 34} color={C.accent} label="F_T" width={2.5} />
          </g>
        ) : (
          <g>
            <rect x={200} y={20} width={160} height={10} fill={C.faint} />
            <line x1={280} y1={30} x2={280} y2={60} stroke={C.dim} strokeWidth={2} />
            <circle cx={280} cy={70} r={30} fill={C.paper} stroke={C.dim} strokeWidth={2} />
            <line x1={250} y1={70} x2={250} y2={150 - d} stroke={C.dim} strokeWidth={2} />
            <line x1={310} y1={70} x2={310} y2={150 + d} stroke={C.dim} strokeWidth={2} />
            <rect x={250 - sizeA / 2} y={150 - d} width={sizeA} height={sizeA} rx={3} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
            <Label x={250} y={150 - d + sizeA / 2 + 4} anchor="middle" size={11} weight={600}>
              {mA} kg
            </Label>
            <rect x={310 - sizeB / 2} y={150 + d} width={sizeB} height={sizeB} rx={3} fill={C.amber} opacity={0.85} />
            <Label x={310} y={150 + d + sizeB / 2 + 4} anchor="middle" size={11} weight={600}>
              {mB} kg
            </Label>
          </g>
        )}
        <Label x={545} y={24} anchor="end" size={12} color={C.dim}>
          g = 9.8 m/s²
        </Label>
        <Label x={20} y={24} size={12} weight={600} color={moving ? C.accent : C.green}>
          {!moving
            ? th
              ? 'ระบบอยู่นิ่ง'
              : 'The system stays at rest'
            : th
              ? `เคลื่อนที่ a = ${fmt(Math.abs(a), 2)} m/s²`
              : `Moving {at} a = ${fmt(Math.abs(a), 2)} m/s²`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 6. Equilibrium of a knot: horizontal cord + slanted cord + weight ─────

function KnotFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [W, setW] = useState(params?.weight ?? 60);
  const [theta, setTheta] = useState(params?.angle ?? 35);
  const anim = useAnim({ duration: 2.6 });
  const { reset } = anim;
  useEffect(() => reset(), [W, theta, reset]);
  const p = intro(anim.t, anim.playing, 2.2);
  const Ts = W / Math.sin(deg(theta));
  const Th = W / Math.tan(deg(theta));
  const kx = 200;
  const ky = 150;
  const ceilY = 30;
  const anchorX = kx - (ky - ceilY) / Math.tan(deg(theta));
  const k = 70 / Math.max(Ts, W, 1);
  // force polygon, head to tail: W down, then Th to the right, then Ts closes back to start.
  const k2 = 120 / Math.max(Ts, W, Th, 1);
  const P0: [number, number] = [430, 50];
  const P1: [number, number] = [P0[0], P0[1] + W * k2];
  const P2: [number, number] = [P1[0] + Th * k2, P1[1]];
  const seg = (j: number, from: [number, number], to: [number, number], color: string, label: string) => {
    const f = clamp(p * 3 - j, 0, 1);
    if (f <= 0) return null;
    return <Vec x1={from[0]} y1={from[1]} x2={from[0] + (to[0] - from[0]) * f} y2={from[1] + (to[1] - from[1]) * f} color={color} label={f === 1 ? label : undefined} />;
  };
  // Keep the polygon inside the stage by shifting it left when Th is long.
  const shift = Math.max(0, P2[0] - 540);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'สมดุลที่ปมเชือก: แตกแรงแล้วตั้ง ΣF_x = 0, ΣF_y = 0', en: 'Equilibrium of a knot: resolve and set ΣF_x = 0, ΣF_y = 0' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'น้ำหนักที่แขวน W' : 'Hanging weight W'} value={W} min={10} max={200} step={5} unit="N" onChange={setW} />
          <Slider label={th ? 'มุมเชือกเอียง θ (จากแนวราบ)' : 'Slanted cord θ (from horizontal)'} value={theta} min={10} max={80} unit="°" onChange={setTheta} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'แนวดิ่ง: T₁ sinθ = W' : 'vertical: T₁ sinθ = W', value: `T₁ = ${fmt(Ts, 1)} N`, color: C.accent, strong: true },
            { label: th ? 'แนวราบ: T₂ = T₁ cosθ' : 'horizontal: T₂ = T₁ cosθ', value: `T₂ = ${fmt(Th, 1)} N`, color: C.green, strong: true },
            { label: th ? 'มุมจากแนวดิ่ง' : 'angle from vertical', value: `${90 - theta}°` },
            { label: 'ΣF_x, ΣF_y', value: `${fmt(Ts * Math.cos(deg(theta)) - Th, 2)}, ${fmt(Ts * Math.sin(deg(theta)) - W, 2)}` },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'ปมเชือกสามเส้นกับสามเหลี่ยมแรง' : 'A three-cord knot and its force triangle'}>
        <rect x={20} y={ceilY - 10} width={330} height={10} fill={C.faint} />
        <rect x={340} y={ceilY} width={10} height={220} fill={C.faint} />
        <line x1={Math.max(24, anchorX)} y1={anchorX < 24 ? ky - (kx - 24) * Math.tan(deg(theta)) : ceilY} x2={kx} y2={ky} stroke={C.dim} strokeWidth={2} />
        <line x1={kx} y1={ky} x2={340} y2={ky} stroke={C.dim} strokeWidth={2} />
        <line x1={kx} y1={ky} x2={kx} y2={ky + 70} stroke={C.dim} strokeWidth={2} />
        <rect x={kx - 22} y={ky + 70} width={44} height={34} rx={4} fill={C.amber} />
        <Label x={kx} y={ky + 92} anchor="middle" size={12} weight={600} color={C.paper}>
          {W} N
        </Label>
        <circle cx={kx} cy={ky} r={5} fill={C.ink} />
        <Vec x1={kx} y1={ky} x2={kx - Ts * k * Math.cos(deg(theta))} y2={ky - Ts * k * Math.sin(deg(theta))} color={C.accent} label="T₁" labelDx={-26} />
        <Vec x1={kx} y1={ky} x2={kx + Th * k} y2={ky} color={C.green} label="T₂" labelDy={-8} />
        <Vec x1={kx} y1={ky} x2={kx} y2={ky + W * k} color={C.ink} label="W" labelDx={8} labelDy={-4} />
        <path d={`M ${kx - 34} ${ky} A 34 34 0 0 1 ${kx - 34 * Math.cos(deg(theta))} ${ky - 34 * Math.sin(deg(theta))}`} fill="none" stroke={C.dim} />
        <Label x={kx - 70} y={ky + 16} size={12} color={C.dim}>
          {`θ = ${theta}°`}
        </Label>
        <g transform={`translate(${-shift} 0)`}>
          <Label x={P0[0]} y={36} anchor="middle" size={12} color={C.dim}>
            {th ? 'สามเหลี่ยมแรงปิด = ΣF = 0' : 'Closed triangle = ΣF = 0'}
          </Label>
          {seg(0, P0, P1, C.ink, 'W')}
          {seg(1, P1, P2, C.green, 'T₂')}
          {seg(2, P2, P0, C.accent, 'T₁')}
        </g>
      </Stage>
    </FigureFrame>
  );
}

// ─── 7. Torque: lever arm r sinθ ───────────────────────────────────────────

function LeverArmFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [r, setR] = useState(params?.r ?? 0.6);
  const [F, setF] = useState(params?.force ?? 100);
  const [theta, setTheta] = useState(params?.angle ?? 60);
  const anim = useAnim({ duration: 4, loop: true });
  // θ is measured counterclockwise from the bar to the force; past 180° the force points down and the torque turns clockwise.
  const { reset } = anim;
  useEffect(() => reset(), [r, F, theta, reset]);
  const tau = r * F * Math.sin(deg(theta)); // + = counterclockwise
  const arm = Math.abs(r * Math.sin(deg(theta)));
  const px = 90;
  const py = 155;
  const L = 300; // px for 1.0 m
  const ax = px + r * L;
  const k = 0.9; // px per N
  const fx = Math.cos(deg(theta));
  const fy = -Math.sin(deg(theta));
  // foot of the perpendicular from the pivot to the line of action
  const tFoot = (px - ax) * fx + (py - py) * fy;
  const footX = ax + fx * tFoot;
  const footY = py + fy * tFoot;
  const spin = (anim.t * Math.min(1, Math.abs(tau) / 60) * 120 * Math.sign(tau)) % 360;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ทอร์ก τ = rF sinθ = แรง × แขนโมเมนต์ (ระยะตั้งฉากจากแกนถึงแนวแรง)', en: 'Torque τ = rF sinθ = force × lever arm (perpendicular distance from axis to the line of the force)' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ระยะจากแกนถึงจุดออกแรง r' : 'Distance from axis r'} value={r} min={0.1} max={1} step={0.05} unit="m" onChange={setR} />
          <Slider label={th ? 'ขนาดแรง F' : 'Force F'} value={F} min={10} max={150} step={5} unit="N" onChange={setF} />
          <Slider label={th ? 'มุมระหว่างคานกับแรง θ' : 'Angle between bar and force θ'} value={theta} min={0} max={355} step={5} unit="°" onChange={setTheta} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'แขนโมเมนต์ r sinθ' : 'lever arm r sinθ', value: `${fmt(arm, 3)} m`, color: C.violet },
            { label: 'τ = rF sinθ', value: `${fmt(Math.abs(tau), 1)} N·m`, strong: true },
            { label: th ? 'ทิศ' : 'sense', value: Math.abs(tau) < 1e-6 ? (th ? 'ไม่หมุน (แรงผ่านแกน)' : 'none (line passes the axis)') : tau > 0 ? (th ? 'ทวนเข็ม (+)' : 'counterclockwise (+)') : th ? 'ตามเข็ม (−)' : 'clockwise (−)', color: C.accent },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'คานกับแรงที่ทำให้เกิดทอร์ก' : 'A bar and a force producing torque'}>
        <line x1={px} y1={py} x2={px + L} y2={py} stroke={C.ink} strokeWidth={8} strokeLinecap="round" opacity={0.85} />
        <circle cx={px} cy={py} r={9} fill={C.paper} stroke={C.ink} strokeWidth={2} />
        <Label x={px} y={py + 28} anchor="middle" size={11} color={C.dim}>
          {th ? 'แกนหมุน' : 'axis'}
        </Label>
        <line x1={ax - (fx * 260)} y1={py - fy * 260} x2={ax + fx * 260} y2={py + fy * 260} stroke={C.faint} strokeDasharray="5 5" />
        {arm > 0.005 && <line x1={px} y1={py} x2={footX} y2={footY} stroke={C.violet} strokeWidth={2.5} strokeDasharray="4 3" />}
        {arm > 0.005 && (
          <Label x={(px + footX) / 2 - 8} y={(py + footY) / 2 - 6} anchor="end" size={11} color={C.violet} weight={600}>
            r sinθ
          </Label>
        )}
        <Vec x1={ax} y1={py} x2={ax + fx * F * k} y2={py + fy * F * k} color={C.red} label="F" />
        <circle cx={ax} cy={py} r={4} fill={C.red} />
        <Label x={(px + ax) / 2} y={py + 22} anchor="middle" size={11} color={C.dim}>
          {`r = ${fmt(r, 2)} m`}
        </Label>
        <g transform={`rotate(${-spin} ${px} ${py})`}>
          {Math.abs(tau) > 1e-6 && <path d={`M ${px + 30} ${py} A 30 30 0 0 0 ${px} ${py - 30}`} fill="none" stroke={C.accent} strokeWidth={2.5} />}
          {Math.abs(tau) > 1e-6 && <circle cx={px} cy={py - 30} r={4} fill={C.accent} />}
        </g>
        <Label x={545} y={24} anchor="end" size={11} color={C.dim}>
          {th ? 'ทวนเข็ม = บวก, ตามเข็ม = ลบ' : 'counterclockwise +, clockwise −'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── 8. Beams: seesaw balance and a beam on two supports ───────────────────

function BeamFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<'seesaw' | 'supports'>(params?.supports ? 'supports' : 'seesaw');
  const [W1, setW1] = useState(params?.w1 ?? 300);
  const [x1, setX1] = useState(params?.x1 ?? 1.6);
  const [W2, setW2] = useState(params?.w2 ?? 400);
  const [x2, setX2] = useState(params?.x2 ?? 1.0);
  const [Wb, setWb] = useState(params?.beam ?? 400);
  const anim = useAnim({ duration: 1.6 });
  const { reset } = anim;
  useEffect(() => reset(), [mode, W1, x1, W2, x2, Wb, reset]);
  const p = intro(anim.t, anim.playing, 1.4);
  const seesaw = mode === 'seesaw';
  // Seesaw: pivot at the middle of a 4 m uniform beam. Left load W1 at x1 left of the pivot, right load W2 at x2 right.
  const tLeft = W1 * x1; // counterclockwise (+)
  const tRight = W2 * x2; // clockwise (−)
  const net = tLeft - tRight;
  const tilt = seesaw ? clamp(net / 60, -12, 12) * p : 0; // degrees, + = left side down
  const xBal = W2 > 0 ? tLeft / W2 : 0;
  // Supports: 6 m beam on supports at both ends, beam weight Wb at 3 m, load W2 at position x2·1.5 (0..6 m from the left).
  const L = 6;
  const xs = clamp(x2 * 3, 0, L);
  const R2 = (Wb * (L / 2) + W2 * xs) / L;
  const R1 = Wb + W2 - R2;
  const cx = 280;
  const cy = 170;
  const pxm = seesaw ? 100 : 400 / L; // px per metre
  const k = 70 / Math.max(W1, W2, Wb, R1, R2, 1);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'สมดุลของคาน: ΣF = 0 และ Στ = 0', en: 'Beam equilibrium: ΣF = 0 and Στ = 0' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label="mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'seesaw', label: th ? 'กระดานหก' : 'Seesaw' },
              { value: 'supports', label: th ? 'คานบนสองจุดรองรับ' : 'Beam on two supports' },
            ]}
          />
          <span />
          {seesaw ? (
            <>
              <Slider label={th ? 'น้ำหนักซ้าย W₁' : 'Left weight W₁'} value={W1} min={100} max={800} step={50} unit="N" onChange={setW1} />
              <Slider label={th ? 'ระยะซ้ายจากจุดหมุน d₁' : 'Left distance d₁'} value={x1} min={0.2} max={2} step={0.1} unit="m" digits={1} onChange={setX1} />
              <Slider label={th ? 'น้ำหนักขวา W₂' : 'Right weight W₂'} value={W2} min={100} max={800} step={50} unit="N" onChange={setW2} />
              <Slider label={th ? 'ระยะขวาจากจุดหมุน d₂' : 'Right distance d₂'} value={x2} min={0.2} max={2} step={0.1} unit="m" digits={1} onChange={setX2} />
            </>
          ) : (
            <>
              <Slider label={th ? 'น้ำหนักคาน (ที่กึ่งกลาง)' : 'Beam weight (at its centre)'} value={Wb} min={0} max={1000} step={50} unit="N" onChange={setWb} />
              <Slider label={th ? 'น้ำหนักของที่วาง W' : 'Load W'} value={W2} min={100} max={800} step={50} unit="N" onChange={setW2} />
              <Slider label={th ? 'ตำแหน่งของจากปลายซ้าย x' : 'Load position from left end x'} value={xs} min={0} max={6} step={0.3} unit="m" digits={1} onChange={(v) => setX2(v / 3)} />
            </>
          )}
        </>
      }
      readout={
        <Readout
          rows={
            seesaw
              ? [
                  { label: 'τ₁ = W₁d₁ {(ccw +)}', value: `${fmt(tLeft, 0)} N·m`, color: C.accent },
                  { label: 'τ₂ = W₂d₂ {(cw −)}', value: `${fmt(tRight, 0)} N·m`, color: C.green },
                  { label: 'Στ', value: `${fmt(net, 0)} N·m`, strong: true },
                  { label: th ? 'สมดุลเมื่อ d₂ = W₁d₁/W₂' : 'balances {at} d₂ = W₁d₁/W₂', value: `${fmt(xBal, 2)} m`, strong: true },
                ]
              : [
                  { label: th ? 'Στ รอบปลายซ้าย → R₂' : 'Στ about left end → R₂', value: `${fmt(R2, 1)} N`, color: C.green, strong: true },
                  { label: 'R₁ = W + W_b − R₂', value: `${fmt(R1, 1)} N`, color: C.accent, strong: true },
                  { label: 'R₂ = (W_b·L/2 + W·x)/L', value: `(${fmt(Wb * 3, 0)} + ${fmt(W2 * xs, 0)})/6` },
                ]
          }
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'คานกับน้ำหนักและแรงรองรับ' : 'A beam with loads and supports'}>
        {seesaw ? (
          <g>
            <path d={`M ${cx} ${cy + 4} L ${cx - 22} ${cy + 44} L ${cx + 22} ${cy + 44} Z`} fill={C.dim} />
            <rect x={cx - 120} y={cy + 44} width={240} height={6} fill={C.faint} />
            <g transform={`rotate(${-tilt} ${cx} ${cy})`}>
              <rect x={cx - 2 * pxm} y={cy - 5} width={4 * pxm} height={10} rx={3} fill="#c9a26b" stroke={C.ink} />
              {[-2, -1, 1, 2].map((m) => (
                <line key={m} x1={cx + m * pxm} y1={cy - 5} x2={cx + m * pxm} y2={cy + 5} stroke={C.ink} opacity={0.4} />
              ))}
              <rect x={cx - x1 * pxm - 16} y={cy - 5 - 30} width={32} height={30} rx={4} fill={C.accent} />
              <Label x={cx - x1 * pxm} y={cy - 15} anchor="middle" size={10} color={C.paper} weight={700}>
                {W1}
              </Label>
              <rect x={cx + x2 * pxm - 16} y={cy - 5 - 30} width={32} height={30} rx={4} fill={C.green} />
              <Label x={cx + x2 * pxm} y={cy - 15} anchor="middle" size={10} color={C.paper} weight={700}>
                {W2}
              </Label>
              <Vec x1={cx - x1 * pxm} y1={cy + 6} x2={cx - x1 * pxm} y2={cy + 6 + W1 * k} color={C.accent} label="W₁" labelDx={-28} />
              <Vec x1={cx + x2 * pxm} y1={cy + 6} x2={cx + x2 * pxm} y2={cy + 6 + W2 * k} color={C.green} label="W₂" />
            </g>
            <Label x={cx} y={40} anchor="middle" size={13} weight={600} color={Math.abs(net) < 1e-6 ? C.green : C.ink}>
              {Math.abs(net) < 1e-6
                ? th
                  ? 'สมดุล: τ ทวนเข็ม = τ ตามเข็ม'
                  : 'Balanced: counterclockwise τ = clockwise τ'
                : net > 0
                  ? th
                    ? 'ด้านซ้ายลง (ทอร์กทวนเข็มมากกว่า)'
                    : 'Left side goes down (more counterclockwise torque)'
                  : th
                    ? 'ด้านขวาลง (ทอร์กตามเข็มมากกว่า)'
                    : 'Right side goes down (more clockwise torque)'}
            </Label>
          </g>
        ) : (
          <g>
            <path d={`M ${cx - 200} ${cy + 6} l -16 34 h 32 Z`} fill={C.dim} />
            <path d={`M ${cx + 200} ${cy + 6} l -16 34 h 32 Z`} fill={C.dim} />
            <rect x={cx - 200} y={cy - 5} width={400} height={10} rx={3} fill="#c9a26b" stroke={C.ink} />
            {[0, 1, 2, 3, 4, 5, 6].map((m) => (
              <Label key={m} x={cx - 200 + m * pxm} y={cy + 56} anchor="middle" size={10} color={C.dim}>
                {m} m
              </Label>
            ))}
            <rect x={cx - 200 + xs * pxm - 16} y={cy - 35} width={32} height={30} rx={4} fill={C.green} />
            <Label x={cx - 200 + xs * pxm} y={cy - 42} anchor="middle" size={11} weight={600} color={C.green}>
              W {W2} N
            </Label>
            {Wb > 0 && <Vec x1={cx} y1={cy + 5} x2={cx} y2={cy + 5 + Wb * k * p} color={C.dim} label="W_b" labelDx={6} labelDy={14} width={2.5} />}
            <Vec x1={cx - 200} y1={cy - 6} x2={cx - 200} y2={cy - 6 - R1 * k * p} color={C.accent} label={`R₁ ${fmt(R1, 0)} N`} labelDx={6} labelDy={4} />
            <Vec x1={cx + 200} y1={cy - 6} x2={cx + 200} y2={cy - 6 - R2 * k * p} color={C.accent} label={`R₂ ${fmt(R2, 0)} N`} labelDx={-80} labelDy={4} />
            <Label x={cx} y={30} anchor="middle" size={12} color={C.dim}>
              {th ? 'คานสม่ำเสมอยาว 6 m: น้ำหนักคานกระทำที่กึ่งกลาง (จุดศูนย์ถ่วง)' : 'Uniform 6 m beam: its weight acts at the centre (centre of gravity)'}
            </Label>
          </g>
        )}
      </Stage>
    </FigureFrame>
  );
}

export const phyMech1Figures: Record<string, ComponentType<FigureProps>> = {
  'pm1-vector-add': VectorAddFigure,
  'pm1-motion-graphs': MotionGraphsFigure,
  'pm1-projectile': ProjectileFigure,
  'pm1-friction': FrictionFigure,
  'pm1-connected': ConnectedFigure,
  'pm1-knot': KnotFigure,
  'pm1-lever-arm': LeverArmFigure,
  'pm1-beam': BeamFigure,
};
