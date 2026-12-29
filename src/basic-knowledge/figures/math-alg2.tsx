import { useEffect, useId, useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import type { FigureProps } from '../types';
import { C, FigureFrame, Label, Readout, Slider, Stage, Toggle, fmt, useAnim } from './kit';

// Figures for Tang Algebra II (College Panda ch. 10–14); ids start with ma2-.
// Every figure: sliders change the inputs, the readout shows the rule with the
// live numbers, and the animation replays when an input changes.

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const ease = (p: number) => 1 - Math.pow(1 - clamp(p, 0, 1), 3);

/** Replays the animation whenever one of the inputs changes. */
function useReplay(reset: () => void, deps: unknown[]) {
  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** A number with a real minus sign. */
const num = (v: number, d = 2) => fmt(Math.abs(v) < 1e-9 ? 0 : v, d).replace('-', '−');
/** Signed term: "+ 3", "− 4". */
const signed = (v: number, d = 2) => (v < 0 ? `− ${num(-v, d)}` : `+ ${num(v, d)}`);
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
/** p/q reduced, sign on top: "3/4", "−2", "−1/2". */
const frac = (p: number, q: number) => {
  if (q === 0) return '—';
  const s = Math.sign(p) * Math.sign(q);
  const g = gcd(Math.round(Math.abs(p)), Math.round(Math.abs(q))) || 1;
  const a = Math.round(Math.abs(p)) / g;
  const b = Math.round(Math.abs(q)) / g;
  return `${s < 0 ? '−' : ''}${b === 1 ? a : `${a}/${b}`}`;
};
/** "3x", "−x", "0.5x", "" for 0. */
const coefX = (m: number, d = 2) => (m === 0 ? '' : m === 1 ? 'x' : m === -1 ? '−x' : `${num(m, d)}x`);
/** "y = 2x − 3", "y = 4", "y = −x". */
const lineEq = (m: number, b: number, d = 2) => {
  if (m === 0) return `y = ${num(b, d)}`;
  return `y = ${coefX(m, d)}${b === 0 ? '' : ` ${signed(b, d)}`}`;
};

/** A square xy-plot: data window [−R, R]², drawn in a box of side S at (X, Y). */
function usePlot(X: number, Y: number, S: number, R: number) {
  const px = (x: number) => X + S / 2 + (x / R) * (S / 2);
  const py = (y: number) => Y + S / 2 - (y / R) * (S / 2);
  return { px, py };
}

function Grid({ X, Y, S, R, step, clipId }: { X: number; Y: number; S: number; R: number; step: number; clipId: string }) {
  const { px, py } = usePlot(X, Y, S, R);
  const ticks: number[] = [];
  for (let v = -R + step; v < R; v += step) if (Math.abs(v) > 1e-9) ticks.push(Math.round(v * 100) / 100);
  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={X} y={Y} width={S} height={S} />
        </clipPath>
      </defs>
      <rect x={X} y={Y} width={S} height={S} fill={C.paper} stroke={C.grid} />
      {ticks.map((t) => (
        <g key={t}>
          <line x1={px(t)} y1={Y} x2={px(t)} y2={Y + S} stroke={C.grid} />
          <line x1={X} y1={py(t)} x2={X + S} y2={py(t)} stroke={C.grid} />
        </g>
      ))}
      <line x1={X} y1={py(0)} x2={X + S} y2={py(0)} stroke={C.dim} strokeWidth={1.3} />
      <line x1={px(0)} y1={Y} x2={px(0)} y2={Y + S} stroke={C.dim} strokeWidth={1.3} />
      <Label x={X + S - 4} y={py(0) - 5} anchor="end" size={11} color={C.dim}>x</Label>
      <Label x={px(0) + 5} y={Y + 12} size={11} color={C.dim}>y</Label>
      {ticks
        .filter((t) => Math.abs(t) % (step * 2) < 1e-9 || step >= 2)
        .map((t) => (
          <g key={`l${t}`}>
            <Label x={px(t)} y={py(0) + 13} anchor="middle" size={9} color={C.dim}>{num(t, 1)}</Label>
            <Label x={px(0) - 4} y={py(t) + 3} anchor="end" size={9} color={C.dim}>{num(t, 1)}</Label>
          </g>
        ))}
    </g>
  );
}

const Panel = ({ x, y, lines }: { x: number; y: number; lines: { text: ReactNode; color?: string; size?: number; weight?: number }[] }) => (
  <g>
    {lines.map((l, i) => (
      <Label key={i} x={x} y={y + i * 22} size={l.size ?? 13} weight={l.weight ?? 600} color={l.color ?? C.ink}>
        {l.text}
      </Label>
    ))}
  </g>
);

type Op = '<' | '≤' | '>' | '≥';
const flipOp = (o: Op): Op => (o === '<' ? '>' : o === '>' ? '<' : o === '≤' ? '≥' : '≤');
const isStrict = (o: Op) => o === '<' || o === '>';
const isGreater = (o: Op) => o === '>' || o === '≥';

// ── 1. Solving a linear inequality: the flip ───────────────────────────────

function FlipFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [a, setA] = useState(params?.a ?? -3);
  const [b, setB] = useState(params?.b ?? 5);
  const [c, setC] = useState(params?.c ?? -7);
  const [op, setOp] = useState<Op>('≤');
  const anim = useAnim({ duration: 4.2 });
  useReplay(anim.reset, [a, b, c, op]);
  const t = anim.t;
  const rhs1 = c - b;
  const zero = a === 0;
  const bound = zero ? NaN : rhs1 / a;
  const op2 = a < 0 ? flipOp(op) : op;
  const lhs0 = `${coefX(a, 0) || '0x'}${b === 0 ? '' : ` ${signed(b, 0)}`}`;
  const line0 = `${lhs0} ${op} ${num(c, 0)}`;
  const line1 = `${coefX(a, 0) || '0x'} ${op} ${num(rhs1, 0)}`;
  const line2 = zero ? (th ? 'ไม่มี x เหลือ: ตรวจว่าจริงหรือเท็จ' : 'no x left: just true or false') : `x ${op2} ${frac(rhs1, a)}`;
  const s1 = clamp((t - 0.9) / 0.6, 0, 1);
  const s2 = clamp((t - 2.0) / 0.6, 0, 1);
  const s3 = ease((t - 3.0) / 1.0);
  const LO = -20;
  const HI = 20;
  const nx = (v: number) => 40 + ((v - LO) / (HI - LO)) * 480;
  const inRange = Number.isFinite(bound) && bound >= LO && bound <= HI;
  const bx = nx(clamp(Number.isFinite(bound) ? bound : 0, LO, HI));
  const right = isGreater(op2);
  const endX = right ? nx(HI) + 10 : nx(LO) - 10;
  const rayX = bx + (endX - bx) * s3;
  const flipNote =
    a < 0
      ? th
        ? `หารด้วย ${num(a, 0)} (จำนวนลบ) → กลับเครื่องหมาย ${op} เป็น ${op2}`
        : `Divide by ${num(a, 0)} (negative) → flip ${op} to ${op2}`
      : a > 0
        ? th
          ? `หารด้วย ${num(a, 0)} (จำนวนบวก) → เครื่องหมายเดิม`
          : `Divide by ${num(a, 0)} (positive) → sign stays`
        : '';
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'แก้อสมการเหมือนสมการ ยกเว้นคูณหรือหารด้วยจำนวนลบต้องกลับเครื่องหมาย', en: 'Solve like an equation, but multiplying or dividing by a negative flips the sign' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'เครื่องหมาย' : 'Sign'}
            value={op}
            onChange={setOp}
            options={(['<', '≤', '>', '≥'] as Op[]).map((o) => ({ value: o, label: o }))}
          />
          <Slider label={th ? 'สัมประสิทธิ์ของ x (a)' : 'Coefficient of x (a)'} value={a} min={-5} max={5} onChange={setA} />
          <Slider label={th ? 'ค่าคงที่ข้างซ้าย (b)' : 'Constant on the left (b)'} value={b} min={-10} max={10} onChange={setB} />
          <Slider label={th ? 'ข้างขวา (c)' : 'Right side (c)'} value={c} min={-10} max={10} onChange={setC} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'โจทย์' : 'start', value: line0 },
            { label: th ? `ลบ ${num(b, 0)}` : `subtract ${num(b, 0)}`, value: line1 },
            { label: zero ? '—' : th ? `หาร ${num(a, 0)}` : `divide by ${num(a, 0)}`, value: line2, strong: true, color: a < 0 ? C.red : C.accent },
            { label: th ? 'กลับเครื่องหมาย?' : 'flipped?', value: a < 0 ? (th ? 'กลับ' : 'yes') : th ? 'ไม่กลับ' : 'no', color: a < 0 ? C.red : C.green },
          ]}
        />
      }
    >
      <Stage w={560} h={250} label={th ? 'ขั้นตอนแก้อสมการและเส้นจำนวน' : 'Solving steps and the number line'}>
        <Label x={280} y={36} anchor="middle" size={18} weight={700}>{line0}</Label>
        <g opacity={s1}>
          <Label x={280} y={70} anchor="middle" size={18} weight={700} color={C.dim}>{line1}</Label>
        </g>
        <g opacity={s2}>
          <Label x={280} y={106} anchor="middle" size={20} weight={800} color={a < 0 ? C.red : C.accent}>{line2}</Label>
          <Label x={280} y={130} anchor="middle" size={12} color={a < 0 ? C.red : C.dim}>{flipNote}</Label>
        </g>
        <line x1={nx(LO) - 10} y1={190} x2={nx(HI) + 10} y2={190} stroke={C.dim} strokeWidth={1.5} />
        {Array.from({ length: 9 }, (_, i) => LO + i * 5).map((v) => (
          <g key={v}>
            <line x1={nx(v)} y1={184} x2={nx(v)} y2={196} stroke={C.dim} />
            <Label x={nx(v)} y={214} anchor="middle" size={11} color={C.dim}>{num(v, 0)}</Label>
          </g>
        ))}
        {!zero && s3 > 0 && (
          <g>
            <line x1={bx} y1={190} x2={rayX} y2={190} stroke={C.accent} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
            {s3 >= 1 && <path d={right ? `M ${endX + 6} 190 L ${endX - 6} 182 L ${endX - 6} 198 Z` : `M ${endX - 6} 190 L ${endX + 6} 182 L ${endX + 6} 198 Z`} fill={C.accent} />}
            {inRange && <circle cx={bx} cy={190} r={7} fill={isStrict(op2) ? C.paper : C.accent} stroke={C.accent} strokeWidth={3} />}
            {inRange && (
              <Label x={bx} y={172} anchor="middle" size={12} weight={700} color={C.accent}>
                {num(bound, 2)}
              </Label>
            )}
          </g>
        )}
        <Label x={280} y={240} anchor="middle" size={11} color={C.dim}>
          {th ? 'วงกลมโปร่ง = ไม่รวมจุดนั้น (<, >)   วงกลมทึบ = รวม (≤, ≥)' : 'open circle = not included (<, >)   filled = included (≤, ≥)'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 2. Graphing linear inequalities and systems ───────────────────────────

function HalfPlaneFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const uid = useId().replace(/:/g, '');
  const [m1, setM1] = useState(params?.m1 ?? -2);
  const [b1, setB1] = useState(params?.b1 ?? 4);
  const [op1, setOp1] = useState<Op>('≤');
  const [sys, setSys] = useState<'one' | 'two'>(params?.two ? 'two' : 'one');
  const [m2, setM2] = useState(params?.m2 ?? 0.5);
  const [b2, setB2] = useState(params?.b2 ?? -1);
  const [op2, setOp2] = useState<Op>('≥');
  const anim = useAnim({ duration: 12, loop: true });
  useReplay(anim.reset, [m1, b1, op1, sys, m2, b2, op2]);
  const R = 8;
  const X = 20;
  const Y = 10;
  const S = 260;
  const { px, py } = usePlot(X, Y, S, R);
  const two = sys === 'two';
  const fade = ease(anim.t / 1.2);
  const region = (m: number, b: number, o: Op) => {
    const far = isGreater(o) ? 400 : -400;
    return [
      [px(-R), py(m * -R + b)],
      [px(R), py(m * R + b)],
      [px(R), py(far)],
      [px(-R), py(far)],
    ]
      .map((p) => p.join(','))
      .join(' ');
  };
  const inside = (x: number, y: number, m: number, b: number, o: Op) => {
    const d = y - (m * x + b);
    return o === '>' ? d > 1e-9 : o === '≥' ? d >= -1e-9 : o === '<' ? d < -1e-9 : d <= 1e-9;
  };
  const th0 = anim.t * 0.7;
  const tx = 5 * Math.cos(th0);
  const ty = 5 * Math.sin(th0);
  const ok = inside(tx, ty, m1, b1, op1) && (!two || inside(tx, ty, m2, b2, op2));
  const meet = two && m1 !== m2 ? (b2 - b1) / (m1 - m2) : NaN;
  const ineq = (m: number, b: number, o: Op) => `y ${o} ${m === 0 ? num(b, 1) : `${coefX(m, 1)}${b === 0 ? '' : ` ${signed(b, 1)}`}`}`;
  const describe = (o: Op) =>
    `${isGreater(o) ? (th ? 'เหนือเส้น' : 'above') : th ? 'ใต้เส้น' : 'below'}, ${isStrict(o) ? (th ? 'เส้นประ' : 'dashed') : th ? 'เส้นทึบ' : 'solid'}`;
  const opOptions = (['<', '≤', '>', '≥'] as Op[]).map((o) => ({ value: o, label: o }));
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'อสมการบนกราฟ: แรเงาเหนือหรือใต้เส้น ระบบอสมการคือส่วนที่ซ้อนกัน', en: 'Inequalities on a graph: shade above or below; a system is the overlap' }}
      anim={anim}
      controls={
        <>
          <Toggle label={th ? 'จำนวนอสมการ' : 'How many'} value={sys} onChange={setSys} options={[{ value: 'one', label: th ? '1 อสมการ' : '1 inequality' }, { value: 'two', label: th ? 'ระบบ 2 อสมการ' : 'system of 2' }]} />
          <Toggle label={th ? 'เครื่องหมาย 1' : 'Sign 1'} value={op1} onChange={setOp1} options={opOptions} />
          <Slider label={th ? 'ความชัน 1 (m₁)' : 'Slope 1 (m₁)'} value={m1} min={-3} max={3} step={0.5} onChange={setM1} digits={1} />
          <Slider label={th ? 'จุดตัดแกน y 1 (b₁)' : 'y-intercept 1 (b₁)'} value={b1} min={-6} max={6} onChange={setB1} />
          {two && (
            <>
              <Toggle label={th ? 'เครื่องหมาย 2' : 'Sign 2'} value={op2} onChange={setOp2} options={opOptions} />
              <Slider label={th ? 'ความชัน 2 (m₂)' : 'Slope 2 (m₂)'} value={m2} min={-3} max={3} step={0.5} onChange={setM2} digits={1} />
              <Slider label={th ? 'จุดตัดแกน y 2 (b₂)' : 'y-intercept 2 (b₂)'} value={b2} min={-6} max={6} onChange={setB2} />
            </>
          )}
        </>
      }
      readout={
        <Readout
          rows={[
            { label: '1', value: ineq(m1, b1, op1), color: C.accent },
            ...(two ? [{ label: '2', value: ineq(m2, b2, op2), color: C.warm }] : []),
            ...(two ? [{ label: th ? 'มุม (เส้นตัดกัน)' : 'corner', value: Number.isFinite(meet) ? `(${num(meet, 2)}, ${num(m1 * meet + b1, 2)})` : th ? 'ขนาน' : 'parallel' }] : []),
            { label: th ? 'จุดทดสอบ' : 'test point', value: `(${num(tx, 1)}, ${num(ty, 1)})` },
            { label: th ? 'เป็นคำตอบ?' : 'a solution?', value: ok ? (th ? 'ใช่' : 'yes') : th ? 'ไม่ใช่' : 'no', strong: true, color: ok ? C.green : C.red },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label={th ? 'กราฟอสมการ' : 'Inequality graph'}>
        <Grid X={X} Y={Y} S={S} R={R} step={2} clipId={`${uid}box`} />
        <defs>
          <clipPath id={`${uid}r1`}>
            <polygon points={region(m1, b1, op1)} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${uid}box)`}>
          {!two && <polygon points={region(m1, b1, op1)} fill={C.accent} opacity={0.22 * fade} />}
          {two && (
            <>
              <polygon points={region(m1, b1, op1)} fill={C.accent} opacity={0.1 * fade} />
              <polygon points={region(m2, b2, op2)} fill={C.warm} opacity={0.1 * fade} />
              <g clipPath={`url(#${uid}r1)`}>
                <polygon points={region(m2, b2, op2)} fill={C.green} opacity={0.35 * fade} />
              </g>
            </>
          )}
          <line x1={px(-R)} y1={py(m1 * -R + b1)} x2={px(R)} y2={py(m1 * R + b1)} stroke={C.accent} strokeWidth={3} strokeDasharray={isStrict(op1) ? '8 6' : undefined} />
          {two && <line x1={px(-R)} y1={py(m2 * -R + b2)} x2={px(R)} y2={py(m2 * R + b2)} stroke={C.warm} strokeWidth={3} strokeDasharray={isStrict(op2) ? '8 6' : undefined} />}
          {two && Number.isFinite(meet) && <circle cx={px(meet)} cy={py(m1 * meet + b1)} r={5} fill={C.ink} />}
          <circle cx={px(tx)} cy={py(ty)} r={7} fill={ok ? C.green : C.red} stroke={C.paper} strokeWidth={2} />
        </g>
        <Panel
          x={300}
          y={40}
          lines={[
            { text: ineq(m1, b1, op1), color: C.accent, size: 15, weight: 700 },
            { text: `→ ${describe(op1)}`, color: C.accent, size: 12 },
            ...(two
              ? [
                  { text: ineq(m2, b2, op2), color: C.warm, size: 15, weight: 700 },
                  { text: `→ ${describe(op2)}`, color: C.warm, size: 12 },
                  { text: th ? 'สีเขียว = ส่วนซ้อน = คำตอบของระบบ' : 'green = overlap = solutions', color: C.green, size: 12 },
                ]
              : []),
            { text: th ? '> หรือ ≥ : แรเงาเหนือเส้น' : '> or ≥ : shade above', color: C.dim, size: 12, weight: 500 },
            { text: th ? '< หรือ ≤ : แรเงาใต้เส้น' : '< or ≤ : shade below', color: C.dim, size: 12, weight: 500 },
            { text: th ? 'มี "=" (≤, ≥) → เส้นทึบ รวมเส้น' : 'with "=" (≤, ≥) → solid, line included', color: C.dim, size: 12, weight: 500 },
          ]}
        />
      </Stage>
    </FigureFrame>
  );
}

// ── 3. Slope triangle, intercepts and the two forms of a line ──────────────

function SlopeFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const uid = useId().replace(/:/g, '');
  const [x1, setX1] = useState(params?.x1 ?? -2);
  const [y1, setY1] = useState(params?.y1 ?? -1);
  const [x2, setX2] = useState(params?.x2 ?? 4);
  const [y2, setY2] = useState(params?.y2 ?? 3);
  const anim = useAnim({ duration: 3.6 });
  useReplay(anim.reset, [x1, y1, x2, y2]);
  const R = 8;
  const X = 20;
  const Y = 10;
  const S = 260;
  const { px, py } = usePlot(X, Y, S, R);
  const rise = y2 - y1;
  const run = x2 - x1;
  const vertical = run === 0;
  const same = vertical && rise === 0;
  const m = vertical ? NaN : rise / run;
  const b = vertical ? NaN : y1 - m * x1;
  const xInt = vertical ? x1 : m === 0 ? NaN : -b / m;
  const pRun = ease(anim.t / 0.9);
  const pRise = ease((anim.t - 0.9) / 0.9);
  const pLine = ease((anim.t - 1.8) / 0.9);
  const pInt = clamp((anim.t - 2.7) / 0.5, 0, 1);
  const bFrac = vertical ? '—' : frac(y1 * run - rise * x1, run);
  const mFrac = vertical ? (th ? 'ไม่นิยาม' : 'undefined') : frac(rise, run);
  const mPart = mFrac === '1' ? '' : mFrac === '−1' ? '−' : mFrac.includes('/') ? `(${mFrac})` : mFrac;
  const bPart = bFrac === '0' ? '' : bFrac.startsWith('−') ? ` − ${bFrac.slice(1)}` : ` + ${bFrac}`;
  const eqSI = same ? '—' : vertical ? `x = ${x1}` : m === 0 ? `y = ${y1}` : `y = ${mPart}x${bPart}`;
  const eqPS = same || vertical ? '—' : `y ${signed(-y1, 0)} = ${mFrac.includes('/') ? `(${mFrac})` : mFrac}(x ${signed(-x1, 0)})`;
  // line drawn across the window
  const L = vertical
    ? { ax: px(x1), ay: py(-R), bx: px(x1), by: py(R) }
    : { ax: px(-R), ay: py(m * -R + b), bx: px(R), by: py(m * R + b) };
  const lx = L.ax + (L.bx - L.ax) * pLine;
  const ly = L.ay + (L.by - L.ay) * pLine;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ความชัน = ระยะขึ้น / ระยะไปทางขวา (rise / run)', en: 'Slope = rise / {run}' }}
      anim={anim}
      controls={
        <>
          <Slider label="x₁" value={x1} min={-6} max={6} onChange={setX1} />
          <Slider label="y₁" value={y1} min={-6} max={6} onChange={setY1} />
          <Slider label="x₂" value={x2} min={-6} max={6} onChange={setX2} />
          <Slider label="y₂" value={y2} min={-6} max={6} onChange={setY2} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'rise = y₂ − y₁', value: num(rise, 0), color: C.green },
            { label: '{run} = x₂ − x₁', value: num(run, 0), color: C.warm },
            { label: 'm', value: same ? '—' : mFrac, strong: true, color: C.accent },
            { label: th ? 'จุดตัดแกน y (b)' : 'y-intercept b', value: vertical ? '—' : bFrac },
            { label: th ? 'จุดตัดแกน x' : 'x-intercept', value: same ? '—' : Number.isFinite(xInt) ? num(xInt, 2) : th ? 'ไม่มี' : 'none' },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label={th ? 'สามเหลี่ยมความชัน' : 'Slope triangle'}>
        <Grid X={X} Y={Y} S={S} R={R} step={2} clipId={`${uid}box`} />
        <g clipPath={`url(#${uid}box)`}>
          {!same && <line x1={L.ax} y1={L.ay} x2={lx} y2={ly} stroke={C.accent} strokeWidth={3} />}
          <line x1={px(x1)} y1={py(y1)} x2={px(x1 + run * pRun)} y2={py(y1)} stroke={C.warm} strokeWidth={3} strokeDasharray="6 4" />
          <line x1={px(x2)} y1={py(y1)} x2={px(x2)} y2={py(y1 + rise * pRise)} stroke={C.green} strokeWidth={3} strokeDasharray="6 4" opacity={pRise > 0 ? 1 : 0} />
          {pInt > 0 && !vertical && <circle cx={px(0)} cy={py(b)} r={6} fill={C.violet} opacity={pInt} />}
          {pInt > 0 && Number.isFinite(xInt) && !same && <circle cx={px(xInt)} cy={py(0)} r={6} fill={C.teal} opacity={pInt} />}
          <circle cx={px(x1)} cy={py(y1)} r={6} fill={C.ink} />
          <circle cx={px(x2)} cy={py(y2)} r={6} fill={C.ink} />
        </g>
        <Label x={clamp(px((x1 + x2) / 2), 30, 270)} y={clamp(py(y1) + (rise >= 0 ? 16 : -8), 22, 266)} anchor="middle" size={12} weight={700} color={C.warm}>
          {`run ${num(run, 0)}`}
        </Label>
        <Label x={clamp(px(x2) + 6, 30, 240)} y={clamp(py((y1 + y2) / 2), 22, 266)} size={12} weight={700} color={C.green}>
          {`rise ${num(rise, 0)}`}
        </Label>
        <Panel
          x={300}
          y={36}
          lines={[
            { text: `P₁ (${x1}, ${y1})   P₂ (${x2}, ${y2})`, color: C.dim, size: 12 },
            { text: same ? (th ? 'จุดซ้อนกัน: ลากเส้นไม่ได้' : 'Same point: no single line') : `m = ${num(rise, 0)} / ${num(run, 0)} = ${mFrac}`, color: C.accent, size: 15, weight: 700 },
            { text: th ? 'รูปความชัน-จุดตัด (slope-intercept):' : 'Slope-intercept form:', color: C.dim, size: 12, weight: 500 },
            { text: eqSI, color: C.ink, size: 15, weight: 700 },
            { text: th ? 'รูปจุด-ความชัน (point-slope):' : 'Point-slope form:', color: C.dim, size: 12, weight: 500 },
            { text: eqPS, color: C.ink, size: 15, weight: 700 },
            {
              text: same
                ? ''
                : vertical
                  ? th ? 'run = 0 → เส้นตั้ง ความชันไม่นิยาม' : '{run} = 0 → vertical, slope undefined'
                  : m === 0
                    ? th ? 'rise = 0 → เส้นนอน ความชัน 0' : 'rise = 0 → horizontal, slope 0'
                    : m > 0
                      ? th ? 'm > 0: ขึ้นไปทางขวา' : 'm > 0: rises to the right'
                      : th ? 'm < 0: ลงไปทางขวา' : 'm < 0: falls to the right',
              color: C.dim,
              size: 12,
            },
            { text: th ? '● ม่วง = จุดตัดแกน y   ● เขียวน้ำทะเล = จุดตัดแกน x' : '● violet = y-intercept   ● teal = x-intercept', color: C.dim, size: 11, weight: 500 },
          ]}
        />
      </Stage>
    </FigureFrame>
  );
}

// ── 4. Parallel and perpendicular lines through a point ────────────────────

function PerpFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const uid = useId().replace(/:/g, '');
  const [m, setM] = useState(params?.m ?? 2);
  const [b, setB] = useState(params?.b ?? -1);
  const [x0, setX0] = useState(params?.x0 ?? -3);
  const [y0, setY0] = useState(params?.y0 ?? 3);
  const anim = useAnim({ duration: 3.4 });
  useReplay(anim.reset, [m, b, x0, y0]);
  const R = 8;
  const X = 20;
  const Y = 10;
  const S = 260;
  const { px, py } = usePlot(X, Y, S, R);
  const p1 = ease(anim.t / 0.9);
  const p2 = ease((anim.t - 0.9) / 0.9);
  const p3 = ease((anim.t - 1.8) / 0.9);
  const bPar = y0 - m * x0;
  const perpVertical = m === 0;
  const mPerp = perpVertical ? NaN : -1 / m;
  const bPerp = perpVertical ? NaN : y0 - mPerp * x0;
  const fx = perpVertical ? x0 : (y0 + x0 / m - b) / (m + 1 / m);
  const fy = m * fx + b;
  const onLine = Math.abs(y0 - (m * x0 + b)) < 1e-9;
  const seg = (mm: number, bb: number, p: number) => {
    const xe = -R + 2 * R * p;
    return { x1: px(-R), y1: py(mm * -R + bb), x2: px(xe), y2: py(mm * xe + bb) };
  };
  const g = seg(m, b, p1);
  const par = seg(m, bPar, p2);
  const perp = perpVertical ? { x1: px(x0), y1: py(-R), x2: px(x0), y2: py(-R + 2 * R * p3) } : seg(mPerp, bPerp, p3);
  const len = Math.sqrt(1 + m * m);
  const u = { x: 1 / len, y: m / len };
  const v = { x: -m / len, y: 1 / len };
  const sq = 0.6;
  const corner = [
    [fx + sq * u.x, fy + sq * u.y],
    [fx + sq * u.x + sq * v.x, fy + sq * u.y + sq * v.y],
    [fx + sq * v.x, fy + sq * v.y],
  ]
    .map(([a, c]) => `${px(a!)},${py(c!)}`)
    .join(' ');
  const mPerpText = perpVertical ? (th ? 'ไม่นิยาม' : 'undefined') : num(mPerp, 2);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ขนาน = ความชันเท่ากัน · ตั้งฉาก = ความชันคูณกันได้ −1', en: 'Parallel: equal slopes · Perpendicular: slopes multiply to −1' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความชันเส้นที่ให้ (m)' : 'Given slope (m)'} value={m} min={-3} max={3} step={0.5} onChange={setM} digits={1} />
          <Slider label={th ? 'จุดตัดแกน y ของเส้นที่ให้ (b)' : 'Given y-intercept (b)'} value={b} min={-5} max={5} onChange={setB} />
          <Slider label={th ? 'จุด P: x₀' : 'Point P: x₀'} value={x0} min={-6} max={6} onChange={setX0} />
          <Slider label={th ? 'จุด P: y₀' : 'Point P: y₀'} value={y0} min={-6} max={6} onChange={setY0} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'เส้นที่ให้' : 'given', value: lineEq(m, b, 1), color: C.accent },
            { label: th ? 'ขนาน ผ่าน P' : 'parallel via P', value: lineEq(m, bPar, 2), color: C.green },
            { label: th ? 'ตั้งฉาก ผ่าน P' : 'perpendicular via P', value: perpVertical ? `x = ${x0}` : lineEq(mPerp, bPerp, 2), color: C.warm },
            { label: 'm · m⊥', value: perpVertical ? (th ? '0 กับเส้นตั้ง' : '0 with a vertical') : num(m * mPerp, 2), strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label={th ? 'เส้นขนานและเส้นตั้งฉาก' : 'Parallel and perpendicular lines'}>
        <Grid X={X} Y={Y} S={S} R={R} step={2} clipId={`${uid}box`} />
        <g clipPath={`url(#${uid}box)`}>
          <line {...g} stroke={C.accent} strokeWidth={3} />
          {p2 > 0 && <line {...par} stroke={C.green} strokeWidth={3} strokeDasharray={onLine ? '4 6' : undefined} />}
          {p3 > 0 && <line {...perp} stroke={C.warm} strokeWidth={3} />}
          {p3 >= 1 && <polygon points={corner} fill="none" stroke={C.ink} strokeWidth={1.5} />}
          <circle cx={px(x0)} cy={py(y0)} r={6} fill={C.ink} />
        </g>
        <Label x={clamp(px(x0) + 8, 26, 262)} y={clamp(py(y0) - 8, 22, 266)} size={12} weight={700}>P</Label>
        <Panel
          x={300}
          y={36}
          lines={[
            { text: `${th ? 'เส้นที่ให้' : 'given'}: m = ${num(m, 1)}`, color: C.accent, size: 14, weight: 700 },
            { text: `${th ? 'ขนาน' : 'parallel'}: m = ${num(m, 1)}`, color: C.green, size: 14, weight: 700 },
            { text: `${th ? 'ตั้งฉาก' : 'perpendicular'}: m = ${mPerpText}`, color: C.warm, size: 14, weight: 700 },
            {
              text: perpVertical
                ? th ? `m = 0: เส้นตั้งฉากคือเส้นตั้ง x = ${x0}` : `m = 0: perpendicular is x = ${x0}`
                : th ? `ส่วนกลับแล้วเปลี่ยนเครื่องหมาย: ${num(m, 1)} → ${num(mPerp, 2)}` : `flip and change sign: ${num(m, 1)} → ${num(mPerp, 2)}`,
              color: C.dim,
              size: 12,
            },
            { text: onLine ? (th ? 'P อยู่บนเส้น: เส้นขนาน = เส้นเดิม' : 'P on the line: parallel = same line') : '', color: C.red, size: 12 },
            { text: th ? 'ขั้นตอน: หาความชัน → แทนจุด P' : 'Method: find the slope → use point P', color: C.dim, size: 12, weight: 500 },
            { text: 'y − y₀ = m(x − x₀)', color: C.ink, size: 14, weight: 700 },
          ]}
        />
      </Stage>
    </FigureFrame>
  );
}

// ── 5. Reading a linear model: start value and rate ───────────────────────

type Ctx = 'fuel' | 'fare';
const CTX: Record<Ctx, { b: [number, number, number, number]; m: [number, number, number, number]; xMax: number; yMax: number; xStep: number }> = {
  // [default, min, max, step]
  fuel: { b: [18000, 8000, 20000, 500], m: [-2400, -3500, -1000, 100], xMax: 10, yMax: 20000, xStep: 0.5 },
  fare: { b: [35, 0, 100, 5], m: [8, 2, 15, 1], xMax: 20, yMax: 400, xStep: 1 },
};

function ModelFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [ctx, setCtx] = useState<Ctx>('fuel');
  const spec = CTX[ctx];
  const [bv, setBv] = useState<Record<Ctx, number>>({ fuel: params?.b ?? CTX.fuel.b[0], fare: CTX.fare.b[0] });
  const [mv, setMv] = useState<Record<Ctx, number>>({ fuel: params?.m ?? CTX.fuel.m[0], fare: CTX.fare.m[0] });
  const [xv, setXv] = useState<Record<Ctx, number>>({ fuel: 3, fare: 6 });
  const b = bv[ctx];
  const m = mv[ctx];
  const x = xv[ctx];
  const anim = useAnim({ duration: 3.4 });
  useReplay(anim.reset, [ctx, b, m, x]);
  // fuel cannot go below zero: the model stops at the t-intercept
  const y = ctx === 'fuel' ? Math.max(0, b + m * x) : b + m * x;
  const X0 = 60;
  const Y0 = 240;
  const W = 300;
  const H = 210;
  const gx = (v: number) => X0 + (v / spec.xMax) * W;
  const gy = (v: number) => Y0 - (clamp(v, 0, spec.yMax) / spec.yMax) * H;
  const xEnd = ctx === 'fuel' ? Math.min(spec.xMax, -b / m) : spec.xMax;
  const pLine = ease(anim.t / 1.2);
  const xDot = x * ease((anim.t - 1.2) / 1.2);
  const showStep = anim.t > 2.4;
  const xInt = ctx === 'fuel' ? -b / m : NaN;
  const L = ctx === 'fuel'
    ? { y: th ? 'เชื้อเพลิงเหลือ F (kg)' : 'fuel left F (kg)', x: th ? 'เวลา t (ชม.)' : 'time t (h)', eq: `F = ${num(b, 0)} ${signed(m, 0)}t`, bMean: th ? 'เชื้อเพลิงตอนขึ้นบิน (t = 0)' : 'fuel {at} take-off (t = 0)', mMean: th ? `ทุก 1 ชม.: ${num(m, 0)} kg` : `per 1 h: ${num(m, 0)} kg`, unitX: th ? 'ชม.' : 'h', unitY: 'kg' }
    : { y: th ? 'ค่าโดยสาร C (บาท)' : 'fare C (baht)', x: th ? 'ระยะทาง d (km)' : 'distance d (km)', eq: `C = ${num(b, 0)} ${signed(m, 0)}d`, bMean: th ? 'ค่าเริ่มต้น (d = 0)' : 'starting charge (d = 0)', mMean: th ? `ทุก 1 km: +${num(m, 0)} บาท` : `per 1 km: +${num(m, 0)} baht`, unitX: 'km', unitY: th ? 'บาท' : 'baht' };
  const stepX = Math.min(x, spec.xMax - 1);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'แบบจำลองเชิงเส้น y = b + mx: b คือค่าเริ่มต้น m คืออัตราต่อ 1 หน่วย', en: 'Linear model y = b + mx: b is the starting value, m the rate per unit' }}
      anim={anim}
      controls={
        <>
          <Toggle label={th ? 'สถานการณ์' : 'Context'} value={ctx} onChange={setCtx} options={[{ value: 'fuel', label: th ? 'เชื้อเพลิงเครื่องบิน' : 'Aircraft fuel' }, { value: 'fare', label: th ? 'ค่าแท็กซี่' : 'Taxi fare' }]} />
          <Slider label={th ? 'ค่าเริ่มต้น b' : 'Starting value b'} value={b} min={spec.b[1]} max={spec.b[2]} step={spec.b[3]} onChange={(v) => setBv({ ...bv, [ctx]: v })} />
          <Slider label={th ? 'อัตรา m (ต่อ 1 หน่วยของ x)' : 'Rate m (per 1 unit of x)'} value={m} min={spec.m[1]} max={spec.m[2]} step={spec.m[3]} onChange={(v) => setMv({ ...mv, [ctx]: v })} />
          <Slider label={L.x} value={x} min={0} max={spec.xMax - 1} step={spec.xStep} onChange={(v) => setXv({ ...xv, [ctx]: v })} digits={ctx === 'fuel' ? 1 : 0} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'แบบจำลอง' : 'model', value: L.eq, color: C.accent },
            { label: `x = ${num(x, 1)} ${L.unitX}`, value: `${num(y, 0)} ${L.unitY}`, strong: true },
            { label: th ? 'Δy ต่อ +1' : 'Δy per +1', value: `${signed(m, 0)} ${L.unitY}`, color: m < 0 ? C.red : C.green },
            ...(ctx === 'fuel' ? [{ label: th ? 'จุดตัดแกน t (หมด)' : 't-intercept (empty)', value: `${num(xInt, 2)} ${L.unitX}` }] : []),
          ]}
        />
      }
    >
      <Stage w={560} h={280} label={th ? 'กราฟแบบจำลองเชิงเส้น' : 'Linear model graph'}>
        <rect x={X0} y={Y0 - H} width={W} height={H} fill={C.paper} stroke={C.grid} />
        {[0.25, 0.5, 0.75].map((f) => (
          <g key={f}>
            <line x1={X0 + W * f} y1={Y0 - H} x2={X0 + W * f} y2={Y0} stroke={C.grid} />
            <line x1={X0} y1={Y0 - H * f} x2={X0 + W} y2={Y0 - H * f} stroke={C.grid} />
            <Label x={X0 - 6} y={Y0 - H * f + 4} anchor="end" size={10} color={C.dim}>{num(spec.yMax * f, 0)}</Label>
            <Label x={X0 + W * f} y={Y0 + 14} anchor="middle" size={10} color={C.dim}>{num(spec.xMax * f, 1)}</Label>
          </g>
        ))}
        <line x1={X0} y1={Y0} x2={X0 + W} y2={Y0} stroke={C.dim} strokeWidth={1.5} />
        <line x1={X0} y1={Y0} x2={X0} y2={Y0 - H} stroke={C.dim} strokeWidth={1.5} />
        <Label x={X0 + W} y={Y0 + 30} anchor="end" size={11} color={C.dim}>{L.x}</Label>
        <Label x={X0 - 50} y={Y0 - H - 8} size={11} color={C.dim}>{L.y}</Label>
        <line x1={gx(0)} y1={gy(b)} x2={gx(xEnd * pLine)} y2={gy(b + m * xEnd * pLine)} stroke={C.accent} strokeWidth={3} />
        <circle cx={gx(0)} cy={gy(b)} r={6} fill={C.violet} />
        <Label x={gx(0) + 8} y={gy(b) + (ctx === 'fuel' ? 16 : -8)} size={11} weight={700} color={C.violet}>{`b = ${num(b, 0)}`}</Label>
        {showStep && (
          <g>
            <line x1={gx(stepX)} y1={gy(b + m * stepX)} x2={gx(stepX + 1)} y2={gy(b + m * stepX)} stroke={C.warm} strokeWidth={2.5} />
            <line x1={gx(stepX + 1)} y1={gy(b + m * stepX)} x2={gx(stepX + 1)} y2={gy(b + m * (stepX + 1))} stroke={m < 0 ? C.red : C.green} strokeWidth={2.5} />
            <Label x={gx(stepX + 1) + 5} y={(gy(b + m * stepX) + gy(b + m * (stepX + 1))) / 2 + 4} size={11} weight={700} color={m < 0 ? C.red : C.green}>{`m = ${num(m, 0)}`}</Label>
            <Label x={gx(stepX + 0.5)} y={gy(b + m * stepX) + (m < 0 ? -6 : 14)} anchor="middle" size={10} weight={700} color={C.warm}>+1</Label>
          </g>
        )}
        {anim.t > 1.2 && <circle cx={gx(xDot)} cy={gy(b + m * xDot)} r={6} fill={C.ink} />}
        {ctx === 'fuel' && xInt <= spec.xMax && pLine >= 1 && <circle cx={gx(xInt)} cy={gy(0)} r={5} fill={C.teal} />}
        <Panel
          x={380}
          y={40}
          lines={[
            { text: L.eq, color: C.accent, size: 15, weight: 700 },
            { text: `b = ${num(b, 0)}`, color: C.violet, size: 13, weight: 700 },
            { text: L.bMean, color: C.dim, size: 11, weight: 500 },
            { text: `m = ${num(m, 0)}`, color: m < 0 ? C.red : C.green, size: 13, weight: 700 },
            { text: L.mMean, color: C.dim, size: 11, weight: 500 },
            ...(ctx === 'fuel'
              ? [
                  { text: th ? 'จุดตัดแกน t:' : 't-intercept:', color: C.teal, size: 13, weight: 700 },
                  { text: th ? `น้ำมันหมดที่ t = ${num(xInt, 2)} ชม.` : `fuel runs out {at} t = ${num(xInt, 2)} h`, color: C.dim, size: 11, weight: 500 },
                ]
              : []),
          ]}
        />
      </Stage>
    </FigureFrame>
  );
}

// ── 6. Solutions of f(x) = k are where y = k meets the graph ──────────────

type Fn = 'cubic' | 'quad';
const FN: Record<Fn, { name: string; f: (x: number) => number; solve: (k: number) => number[] }> = {
  cubic: {
    name: 'x³ − 3x',
    f: (x) => x * x * x - 3 * x,
    solve: (k) => {
      if (Math.abs(k) < 2 - 1e-9) {
        const th = Math.acos(k / 2);
        return [0, 1, 2].map((j) => 2 * Math.cos((th - 2 * Math.PI * j) / 3)).sort((a, b) => a - b);
      }
      if (Math.abs(Math.abs(k) - 2) <= 1e-9) return k > 0 ? [-1, 2] : [-2, 1];
      const s = Math.sqrt((k * k) / 4 - 1);
      return [Math.cbrt(k / 2 + s) + Math.cbrt(k / 2 - s)];
    },
  },
  quad: {
    name: 'x² − 2x − 3',
    f: (x) => x * x - 2 * x - 3,
    solve: (k) => {
      const d = 4 + k;
      if (d < -1e-9) return [];
      if (Math.abs(d) <= 1e-9) return [1];
      return [1 - Math.sqrt(d), 1 + Math.sqrt(d)];
    },
  },
};

function RootsFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const uid = useId().replace(/:/g, '');
  const [fn, setFn] = useState<Fn>('cubic');
  const [k, setK] = useState(params?.k ?? 1);
  const anim = useAnim({ duration: 2.6 });
  useReplay(anim.reset, [fn, k]);
  const R = 6;
  const X = 20;
  const Y = 10;
  const S = 260;
  const { px, py } = usePlot(X, Y, S, R);
  const F = FN[fn];
  const pts: string[] = [];
  for (let i = 0; i <= 240; i++) {
    const x = -R + (2 * R * i) / 240;
    pts.push(`${px(x)},${py(clamp(F.f(x), -40, 40))}`);
  }
  const kNow = -R + (k + R) * ease(anim.t / 1.4);
  const sols = F.solve(k).filter((x) => Math.abs(x) <= R);
  const showDots = anim.t >= 1.4;
  const zeros = F.solve(0);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'คำตอบของ f(x) = k คือจุดที่เส้นนอน y = k ตัดกราฟ', en: 'Solutions of f(x) = k are where the line y = k meets the graph' }}
      anim={anim}
      controls={
        <>
          <Toggle label={th ? 'ฟังก์ชัน' : 'Function'} value={fn} onChange={setFn} options={[{ value: 'cubic', label: 'f(x) = x³ − 3x' }, { value: 'quad', label: 'f(x) = x² − 2x − 3' }]} />
          <Slider label={th ? 'ค่าคงที่ k (เส้น y = k)' : 'Constant k (line y = k)'} value={k} min={-6} max={6} step={0.5} onChange={setK} digits={1} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'f(x)', value: F.name },
            { label: th ? 'สมการ' : 'equation', value: `${F.name} = ${num(k, 1)}`, color: C.warm },
            { label: th ? 'จำนวนคำตอบ' : 'solutions', value: String(sols.length), strong: true, color: C.green },
            { label: 'x', value: sols.length ? sols.map((s) => num(s, 2)).join(', ') : '—' },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label={th ? 'กราฟฟังก์ชันกับเส้นนอน' : 'Graph and a horizontal line'}>
        <Grid X={X} Y={Y} S={S} R={R} step={2} clipId={`${uid}box`} />
        <g clipPath={`url(#${uid}box)`}>
          <polyline points={pts.join(' ')} fill="none" stroke={C.accent} strokeWidth={3} />
          <line x1={px(-R)} y1={py(kNow)} x2={px(R)} y2={py(kNow)} stroke={C.warm} strokeWidth={2.5} strokeDasharray="8 5" />
          {showDots && sols.map((x, i) => <circle key={i} cx={px(x)} cy={py(k)} r={6} fill={C.green} stroke={C.paper} strokeWidth={2} />)}
          {zeros.map((x, i) => <circle key={`z${i}`} cx={px(x)} cy={py(0)} r={3.5} fill={C.ink} />)}
        </g>
        <Panel
          x={300}
          y={36}
          lines={[
            { text: `f(x) = ${F.name}`, color: C.accent, size: 15, weight: 700 },
            { text: `y = ${num(k, 1)}`, color: C.warm, size: 15, weight: 700 },
            { text: th ? `ตัดกัน ${showDots ? sols.length : '…'} จุด → ${showDots ? sols.length : '…'} คำตอบ` : `${showDots ? sols.length : '…'} crossing(s) → ${showDots ? sols.length : '…'} solution(s)`, color: C.green, size: 14, weight: 700 },
            { text: th ? 'k = 0 คือแกน x: คำตอบ = รากของฟังก์ชัน' : 'k = 0 is the x-axis: the zeros (roots)', color: C.dim, size: 12, weight: 500 },
            { text: th ? `รากของ f: ${zeros.map((z) => num(z, 2)).join(', ')} (จุดดำ)` : `zeros of f: ${zeros.map((z) => num(z, 2)).join(', ')} (black dots)`, color: C.dim, size: 12, weight: 500 },
            {
              text: fn === 'cubic'
                ? th ? 'k > 2 หรือ k < −2 → คำตอบเดียว' : 'k > 2 or k < −2 → exactly one'
                : th ? 'k < −4 → ไม่มีคำตอบ, k = −4 → หนึ่ง' : 'k < −4 → none, k = −4 → one',
              color: C.dim,
              size: 12,
              weight: 500,
            },
          ]}
        />
      </Stage>
    </FigureFrame>
  );
}

// ── 7. The vertical-line test ─────────────────────────────────────────────

type Curve = 'parabola' | 'cubic' | 'circle' | 'sideways';
const CURVES: Record<Curve, { hits: (s: number) => number[]; path: (px: (x: number) => number, py: (y: number) => number) => string; fn: boolean; name: string }> = {
  parabola: {
    name: 'y = x²/2 − 2',
    fn: true,
    hits: (s) => [s * s / 2 - 2],
    path: (px, py) => Array.from({ length: 161 }, (_, i) => { const x = -4 + i * 0.05; return `${i ? 'L' : 'M'} ${px(x)} ${py(clamp(x * x / 2 - 2, -20, 20))}`; }).join(' '),
  },
  cubic: {
    name: 'y = x³/4 − x',
    fn: true,
    hits: (s) => [s * s * s / 4 - s],
    path: (px, py) => Array.from({ length: 161 }, (_, i) => { const x = -4 + i * 0.05; return `${i ? 'L' : 'M'} ${px(x)} ${py(clamp(x * x * x / 4 - x, -20, 20))}`; }).join(' '),
  },
  circle: {
    name: 'x² + y² = 9',
    fn: false,
    hits: (s) => (Math.abs(s) < 3 - 1e-9 ? [Math.sqrt(9 - s * s), -Math.sqrt(9 - s * s)] : Math.abs(Math.abs(s) - 3) <= 1e-9 ? [0] : []),
    path: (px, py) => `M ${px(-3)} ${py(0)} A ${px(3) - px(0)} ${px(3) - px(0)} 0 1 0 ${px(3)} ${py(0)} A ${px(3) - px(0)} ${px(3) - px(0)} 0 1 0 ${px(-3)} ${py(0)}`,
  },
  sideways: {
    name: 'x = y²/2 − 2',
    fn: false,
    hits: (s) => (s > -2 + 1e-9 ? [Math.sqrt(2 * (s + 2)), -Math.sqrt(2 * (s + 2))] : Math.abs(s + 2) <= 1e-9 ? [0] : []),
    path: (px, py) => Array.from({ length: 161 }, (_, i) => { const y = -4 + i * 0.05; return `${i ? 'L' : 'M'} ${px(y * y / 2 - 2)} ${py(y)}`; }).join(' '),
  },
};

function VerticalLineFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const uid = useId().replace(/:/g, '');
  const [curve, setCurve] = useState<Curve>('circle');
  const [s, setS] = useState(params?.s ?? 1);
  const anim = useAnim({ duration: 4 });
  useReplay(anim.reset, [curve]);
  const R = 5;
  const X = 20;
  const Y = 10;
  const S = 260;
  const { px, py } = usePlot(X, Y, S, R);
  const c = CURVES[curve];
  const xs = anim.playing ? -4 + 8 * clamp(anim.t / 4, 0, 1) : s;
  // Count every crossing, even one above or below the window, so a function always shows 1.
  const hits = c.hits(xs);
  const many = hits.length > 1;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'การทดสอบด้วยเส้นตั้ง: เส้นตั้งทุกเส้นต้องตัดกราฟไม่เกิน 1 จุด', en: 'Vertical-line test: every vertical line meets a function’s graph at most once' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'กราฟ' : 'Graph'}
            value={curve}
            onChange={setCurve}
            options={[
              { value: 'parabola', label: th ? 'พาราโบลา' : 'Parabola' },
              { value: 'cubic', label: th ? 'กำลังสาม' : 'Cubic' },
              { value: 'circle', label: th ? 'วงกลม' : 'Circle' },
              { value: 'sideways', label: th ? 'พาราโบลานอน' : 'Sideways parabola' },
            ]}
          />
          <Slider label={th ? 'ตำแหน่งเส้นตั้ง x' : 'Vertical line at x'} value={s} min={-4} max={4} step={0.1} onChange={setS} digits={1} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'กราฟ' : 'graph', value: c.name },
            { label: th ? 'เส้นตั้ง' : 'line', value: `x = ${num(xs, 1)}` },
            { label: th ? 'ตัดกี่จุด' : 'hits', value: String(hits.length), strong: true, color: many ? C.red : C.green },
            { label: th ? 'เป็นฟังก์ชันของ x?' : 'function of x?', value: c.fn ? (th ? 'ใช่' : 'yes') : th ? 'ไม่ใช่' : 'no', strong: true, color: c.fn ? C.green : C.red },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label={th ? 'การทดสอบด้วยเส้นตั้ง' : 'Vertical-line test'}>
        <Grid X={X} Y={Y} S={S} R={R} step={1} clipId={`${uid}box`} />
        <g clipPath={`url(#${uid}box)`}>
          <path d={c.path(px, py)} fill="none" stroke={C.accent} strokeWidth={3} />
          <line x1={px(xs)} y1={Y} x2={px(xs)} y2={Y + S} stroke={many ? C.red : C.warm} strokeWidth={2.5} strokeDasharray="7 5" />
          {hits.map((y, i) => <circle key={i} cx={px(xs)} cy={py(y)} r={6} fill={many ? C.red : C.green} stroke={C.paper} strokeWidth={2} />)}
        </g>
        <Panel
          x={300}
          y={40}
          lines={[
            { text: c.name, color: C.accent, size: 15, weight: 700 },
            { text: th ? `เส้นตั้งนี้ตัด ${hits.length} จุด` : `This line hits ${hits.length} point(s)`, color: many ? C.red : C.green, size: 13, weight: 700 },
            { text: many ? (th ? 'x เดียวให้ y สองค่า → ไม่ใช่ฟังก์ชัน' : 'one x gives two y’s → not a function') : '', color: C.red, size: 12 },
            { text: th ? 'ฟังก์ชัน: x หนึ่งค่า → y ได้ค่าเดียว' : 'Function: each x → exactly one y', color: C.dim, size: 12, weight: 500 },
            { text: th ? 'วงกลมและพาราโบลานอนไม่ผ่าน' : 'Circles and sideways parabolas fail', color: C.dim, size: 12, weight: 500 },
            { text: th ? 'กด Play เพื่อกวาดเส้นจากซ้ายไปขวา' : 'Press Play to sweep the line across', color: C.dim, size: 12, weight: 500 },
          ]}
        />
      </Stage>
    </FigureFrame>
  );
}

// ── 8. Bar model for translating word problems ────────────────────────────

function BarsFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<'times' | 'more'>('times');
  const [k, setK] = useState(params?.k ?? 4);
  const [d, setD] = useState(params?.d ?? 12);
  const [S, setS] = useState(params?.S ?? 60);
  const anim = useAnim({ duration: 3.4 });
  useReplay(anim.reset, [mode, k, d, S]);
  const small = mode === 'times' ? S / (k + 1) : (S - d) / 2;
  const large = mode === 'times' ? k * small : small + d;
  const valid = small >= 0;
  const W = 400;
  const unitW = mode === 'times' ? W / (k + 1) : (W * small) / Math.max(S, 1);
  const dW = mode === 'more' ? (W * d) / Math.max(S, 1) : 0;
  const X0 = 110;
  const pA = ease(anim.t / 1);
  const pB = ease((anim.t - 1) / 1);
  const pC = clamp((anim.t - 2.2) / 0.6, 0, 1);
  const units = mode === 'times' ? k : 1;
  const eq = mode === 'times' ? `x + ${k}x = ${S}` : `x + (x + ${d}) = ${S}`;
  const step = mode === 'times' ? `${k + 1}x = ${S} → x = ${num(small, 2)}` : `2x = ${S} − ${d} = ${S - d} → x = ${num(small, 2)}`;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'วาดแท่งก่อนเขียนสมการ: ให้ x เป็นตัวที่เล็กที่สุด', en: 'Draw bars before writing the equation: let x be the smallest piece' }}
      anim={anim}
      controls={
        <>
          <Toggle label={th ? 'แบบโจทย์' : 'Type'} value={mode} onChange={setMode} options={[{ value: 'times', label: th ? 'มากกว่า k เท่า' : 'k times as many' }, { value: 'more', label: th ? 'มากกว่าอยู่ d' : 'd more than' }]} />
          {mode === 'times' ? (
            <Slider label={th ? 'จำนวนเท่า k' : 'Multiple k'} value={k} min={2} max={6} onChange={setK} />
          ) : (
            <Slider label={th ? 'มากกว่าอยู่ d' : 'Difference d'} value={d} min={0} max={40} onChange={setD} />
          )}
          <Slider label={th ? 'ผลรวม S' : 'Sum S'} value={S} min={10} max={120} onChange={setS} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'สมการ' : 'equation', value: eq, color: C.accent },
            { label: th ? 'แก้' : 'solve', value: valid ? step : '—' },
            { label: th ? 'ตัวเล็ก' : 'smaller', value: valid ? num(small, 2) : '—', strong: true },
            { label: th ? 'ตัวใหญ่' : 'larger', value: valid ? num(large, 2) : '—', strong: true, color: C.warm },
          ]}
        />
      }
    >
      <Stage w={560} h={230} label={th ? 'แบบจำลองแท่ง' : 'Bar model'}>
        <Label x={X0 - 12} y={68} anchor="end" size={13} weight={700}>{th ? 'ตัวเล็ก' : 'smaller'}</Label>
        <Label x={X0 - 12} y={128} anchor="end" size={13} weight={700} color={C.warm}>{th ? 'ตัวใหญ่' : 'larger'}</Label>
        {valid && (
          <>
            <g opacity={pA}>
              <rect x={X0} y={46} width={Math.max(unitW, 0)} height={34} rx={6} fill={C.accent} />
              <Label x={X0 + unitW / 2} y={68} anchor="middle" size={13} weight={700} color={C.paper}>x</Label>
            </g>
            {Array.from({ length: units }, (_, i) => (
              <g key={i} opacity={clamp(pB * units - i, 0, 1)}>
                <rect x={X0 + i * unitW} y={106} width={Math.max(unitW - 2, 0)} height={34} rx={6} fill={C.warm} />
                <Label x={X0 + i * unitW + unitW / 2} y={128} anchor="middle" size={13} weight={700} color={C.paper}>x</Label>
              </g>
            ))}
            {mode === 'more' && (
              <g opacity={pB}>
                <rect x={X0 + unitW} y={106} width={Math.max(dW - 2, 0)} height={34} rx={6} fill={C.amber} />
                {dW > 24 && <Label x={X0 + unitW + dW / 2} y={128} anchor="middle" size={13} weight={700} color={C.paper}>{d}</Label>}
              </g>
            )}
            <g opacity={pC}>
              <path d={`M ${X0} 158 L ${X0} 166 L ${X0 + W} 166 L ${X0 + W} 158`} fill="none" stroke={C.ink} strokeWidth={1.5} />
              <Label x={X0 + W / 2} y={186} anchor="middle" size={13} weight={700}>
                {mode === 'times' ? (th ? `${k + 1} ช่อง x รวมกัน = ${S}` : `${k + 1} boxes of x together = ${S}`) : th ? `2 ช่อง x + ${d} = ${S}` : `2 boxes of x + ${d} = ${S}`}
              </Label>
              <Label x={X0 + W / 2} y={210} anchor="middle" size={13} weight={700} color={C.accent}>
                {`x = ${num(small, 2)}   →   ${th ? 'ตัวใหญ่' : 'larger'} = ${num(large, 2)}`}
              </Label>
            </g>
          </>
        )}
        {!valid && (
          <Label x={280} y={120} anchor="middle" size={13} weight={700} color={C.red}>
            {th ? 'd มากกว่า S: ตัวเล็กติดลบ ลองลด d' : 'd is bigger than S: the smaller part would be negative'}
          </Label>
        )}
        <Label x={280} y={26} anchor="middle" size={12} color={C.dim}>
          {mode === 'times' ? (th ? `"จำนวนหนึ่งเป็น ${k} เท่าของอีกจำนวน รวมกันได้ ${S}"` : `"One number is ${k} times another; they sum to ${S}"`) : th ? `"จำนวนหนึ่งมากกว่าอีกจำนวนอยู่ ${d} รวมกันได้ ${S}"` : `"One number is ${d} more than another; they sum to ${S}"`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

export const mathAlg2Figures: Record<string, ComponentType<FigureProps>> = {
  'ma2-flip': FlipFigure,
  'ma2-halfplane': HalfPlaneFigure,
  'ma2-slope': SlopeFigure,
  'ma2-perp': PerpFigure,
  'ma2-model': ModelFigure,
  'ma2-roots': RootsFigure,
  'ma2-vlt': VerticalLineFigure,
  'ma2-bars': BarsFigure,
};
