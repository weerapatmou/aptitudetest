import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import type { FigureProps } from '../types';
import { Axes, C, FigureFrame, Label, Readout, Slider, Stage, Toggle, Vec, deg, fmt, useAnim } from './kit';

// Math figures (Tang course). Every id starts with "math-".

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const ease = (p: number) => 1 - Math.pow(1 - clamp(p, 0, 1), 3);

/** Replays the animation whenever one of the inputs changes. */
function useReplay(reset: () => void, deps: unknown[]) {
  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

// ── 1. Parabola and the discriminant ───────────────────────────────────────

function ParabolaFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [a, setA] = useState(params?.a ?? 1);
  const [b, setB] = useState(params?.b ?? -2);
  const [c, setCc] = useState(params?.c ?? -3);
  const anim = useAnim({ duration: 2.2 });
  useReplay(anim.reset, [a, b, c]);

  const X0 = -6, X1 = 6, Y0 = -10, Y1 = 10;
  const px = (x: number) => 60 + ((x - X0) / (X1 - X0)) * 440;
  const py = (y: number) => 300 - ((y - Y0) / (Y1 - Y0)) * 280;
  const f = (x: number) => a * x * x + b * x + c;
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const x = X0 + ((X1 - X0) * i) / 120;
    pts.push(`${i === 0 ? 'M' : 'L'} ${px(x).toFixed(1)} ${py(clamp(f(x), Y0 - 4, Y1 + 4)).toFixed(1)}`);
  }
  const D = b * b - 4 * a * c;
  const roots = a === 0 ? (b !== 0 ? [-c / b] : []) : D > 1e-9 ? [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)] : Math.abs(D) <= 1e-9 ? [-b / (2 * a)] : [];
  const prog = ease(anim.t / 1.6);
  const showRoots = anim.t >= 1.6;
  const kind = a === 0 ? (th ? 'เส้นตรง (a = 0)' : 'a line (a = 0)') : D > 1e-9 ? (th ? '2 คำตอบจริง' : '2 real roots') : Math.abs(D) <= 1e-9 ? (th ? '1 คำตอบ (รากซ้ำ)' : '1 repeated root') : th ? 'ไม่มีคำตอบจริง' : 'no real roots';
  const tone = D < -1e-9 && a !== 0 ? C.red : C.green;

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กราฟ y = ax² + bx + c ตัดแกน x กี่จุด = มีคำตอบกี่ตัว', en: 'Where y = ax² + bx + c meets the x-axis = its real roots' }}
      anim={anim}
      controls={
        <>
          <Slider label="a" value={a} min={-3} max={3} step={0.5} onChange={setA} digits={1} />
          <Slider label="b" value={b} min={-8} max={8} step={1} onChange={setB} />
          <Slider label="c" value={c} min={-8} max={8} step={1} onChange={setCc} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'D = b² − 4ac', value: `${fmt(b * b)} − ${fmt(4 * a * c)} = ${fmt(D)}`, strong: true, color: tone },
            { label: th ? 'ผล' : 'result', value: kind, color: tone },
            { label: 'x', value: roots.length ? roots.map((r) => fmt(r, 2)).join(' , ') : '—' },
          ]}
        />
      }
    >
      <Stage w={560} h={320} label={th ? 'กราฟพาราโบลา' : 'Parabola graph'}>
        <Axes x={60} y={20} w={440} h={280} />
        <line x1={60} y1={py(0)} x2={500} y2={py(0)} stroke={C.dim} strokeWidth={1.5} />
        <line x1={px(0)} y1={20} x2={px(0)} y2={300} stroke={C.dim} strokeWidth={1.5} />
        <Label x={505} y={py(0) + 4} size={12} color={C.dim}>x</Label>
        <Label x={px(0) + 6} y={32} size={12} color={C.dim}>y</Label>
        <clipPath id="math-parabola-clip">
          <rect x={60} y={20} width={440} height={280} />
        </clipPath>
        <path
          d={pts.join(' ')}
          fill="none"
          stroke={C.accent}
          strokeWidth={3}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - prog}
          clipPath="url(#math-parabola-clip)"
        />
        {showRoots &&
          roots
            .filter((r) => r >= X0 && r <= X1)
            .map((r, i) => (
              <g key={i}>
                <circle cx={px(r)} cy={py(0)} r={9} fill={C.green} opacity={0.18} />
                <circle cx={px(r)} cy={py(0)} r={5} fill={C.green} />
              </g>
            ))}
        {showRoots && D < -1e-9 && a !== 0 && (
          <Label x={280} y={50} anchor="middle" size={14} weight={600} color={C.red}>
            {th ? 'D < 0 กราฟไม่แตะแกน x' : 'D < 0: the curve never touches the x-axis'}
          </Label>
        )}
      </Stage>
    </FigureFrame>
  );
}

// ── 2. Number line for |x − a| < r ─────────────────────────────────────────

function NumberLineFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [a, setA] = useState(params?.a ?? 3);
  const [r, setR] = useState(params?.r ?? 4);
  const anim = useAnim({ duration: 4 });
  useReplay(anim.reset, [a, r]);
  const LO = -6, HI = 14;
  const px = (x: number) => 30 + ((x - LO) / (HI - LO)) * 500;
  const scan = LO + (HI - LO) * clamp(anim.t / 3.2, 0, 1);
  const ints = Array.from({ length: HI - LO + 1 }, (_, i) => LO + i);
  const inside = (x: number) => Math.abs(x - a) < r;
  const all = ints.filter(inside);
  const pos = all.filter((x) => x > 0);
  const y = 170;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: '|x − a| < r คือ “x ห่างจาก a ไม่ถึง r หน่วย”', en: '|x − a| < r means “x is less than r away from a”' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'จุดศูนย์กลาง a' : 'Centre a'} value={a} min={-3} max={8} onChange={setA} />
          <Slider label={th ? 'ระยะ r' : 'Distance r'} value={r} min={1} max={6} onChange={setR} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'ช่วง' : 'interval', value: `${a - r} < x < ${a + r}`, strong: true },
            { label: th ? 'จำนวนเต็ม' : 'integers', value: all.length },
            { label: th ? 'จำนวนเต็มบวก' : 'positive integers', value: pos.length, strong: true, color: C.green },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'เส้นจำนวน' : 'Number line'}>
        <line x1={20} y1={y} x2={540} y2={y} stroke={C.dim} strokeWidth={2} />
        {/* distance bracket */}
        <path d={`M ${px(a - r)} ${y - 60} Q ${px(a - r / 2)} ${y - 105} ${px(a)} ${y - 60}`} fill="none" stroke={C.warm} strokeWidth={2} strokeDasharray="5 4" />
        <path d={`M ${px(a)} ${y - 60} Q ${px(a + r / 2)} ${y - 105} ${px(a + r)} ${y - 60}`} fill="none" stroke={C.warm} strokeWidth={2} strokeDasharray="5 4" />
        <Label x={px(a - r / 2)} y={y - 92} anchor="middle" size={13} color={C.warm} weight={600}>{`r = ${r}`}</Label>
        <Label x={px(a + r / 2)} y={y - 92} anchor="middle" size={13} color={C.warm} weight={600}>{`r = ${r}`}</Label>
        <rect x={px(a - r)} y={y - 8} width={px(a + r) - px(a - r)} height={16} rx={8} fill={C.accent} opacity={0.12} />
        <circle cx={px(a - r)} cy={y} r={7} fill={C.paper} stroke={C.accent} strokeWidth={2} />
        <circle cx={px(a + r)} cy={y} r={7} fill={C.paper} stroke={C.accent} strokeWidth={2} />
        <line x1={px(a)} y1={y - 60} x2={px(a)} y2={y} stroke={C.warm} strokeWidth={2} />
        <Label x={px(a)} y={y - 66} anchor="middle" size={13} weight={600} color={C.warm}>{`a = ${a}`}</Label>
        {ints.map((x) => {
          const lit = inside(x) && x <= scan;
          return (
            <g key={x}>
              <line x1={px(x)} y1={y + 10} x2={px(x)} y2={y + 16} stroke={C.dim} />
              <Label x={px(x)} y={y + 32} anchor="middle" size={11} color={x === 0 ? C.ink : C.dim} weight={x === 0 ? 700 : 400}>
                {x}
              </Label>
              {lit && <circle cx={px(x)} cy={y} r={5} fill={x > 0 ? C.green : C.accent} />}
            </g>
          );
        })}
        <line x1={px(scan)} y1={y - 22} x2={px(scan)} y2={y + 22} stroke={C.ink} strokeWidth={1} opacity={anim.t < 3.2 ? 0.5 : 0} />
        <Label x={280} y={240} anchor="middle" size={12} color={C.dim}>
          {th ? 'วงกลมโปร่ง = ไม่รวมปลาย (เพราะเป็น < ไม่ใช่ ≤)' : 'Open circles = ends not included (it is <, not ≤)'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 3. Function machines f∘g ───────────────────────────────────────────────

type Fn = { name: string; f: (x: number) => number };
const PRESETS: Record<string, { f: Fn; g: Fn }> = {
  q13: { f: { name: '√(2x)', f: (x) => Math.sqrt(2 * x) }, g: { name: '2x²', f: (x) => 2 * x * x } },
  lin: { f: { name: '2x + 1', f: (x) => 2 * x + 1 }, g: { name: 'x − 3', f: (x) => x - 3 } },
  sq: { f: { name: 'x²', f: (x) => x * x }, g: { name: 'x + 2', f: (x) => x + 2 } },
};

function MachineFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [preset, setPreset] = useState<'q13' | 'lin' | 'sq'>('q13');
  const [order, setOrder] = useState<'gf' | 'fg'>('gf');
  const [x, setX] = useState(params?.x ?? 2);
  const anim = useAnim({ duration: 4.4 });
  useReplay(anim.reset, [preset, order, x]);
  const { f, g } = PRESETS[preset]!;
  // order 'gf' = g(f(x)): f runs first.
  const first = order === 'gf' ? f : g;
  const second = order === 'gf' ? g : f;
  const mid = first.f(x);
  const out = second.f(mid);
  const t = anim.t;
  // Ball path: 40 → box1 (150–250) → 300 → box2 (350–450) → 510
  const bx = t < 1 ? 40 + 110 * ease(t) : t < 1.6 ? 200 : t < 2.4 ? 250 + 100 * ease((t - 1.6) / 0.8) : t < 3 ? 400 : 450 + 70 * ease((t - 3) / 0.8);
  const inBox = (t >= 1 && t < 1.6) || (t >= 2.4 && t < 3);
  const val = t < 1.6 ? x : t < 3 ? mid : out;
  const Box = ({ x0, fn, label, on }: { x0: number; fn: Fn; label: string; on: boolean }) => (
    <g>
      <rect x={x0} y={95} width={100} height={80} rx={14} fill={on ? '#dbe7f8' : C.paper} stroke={C.ink} strokeWidth={1.5} />
      <path d={`M ${x0 + 30} 95 l 10 -18 h 20 l 10 18`} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
      <Label x={x0 + 50} y={128} anchor="middle" size={15} weight={700} color={C.accent}>{label}</Label>
      <Label x={x0 + 50} y={152} anchor="middle" size={13} color={C.ink}>{fn.name}</Label>
    </g>
  );
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ฟังก์ชันประกอบ: ใส่ค่าเข้าเครื่องในสุดก่อน', en: 'Composite functions: the inner machine runs first' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'ชุดฟังก์ชัน' : 'Functions'}
            value={preset}
            onChange={setPreset}
            options={[
              { value: 'q13', label: 'f=√(2x), g=2x²' },
              { value: 'lin', label: 'f=2x+1, g=x−3' },
              { value: 'sq', label: 'f=x², g=x+2' },
            ]}
          />
          <Toggle label={th ? 'ลำดับ' : 'Order'} value={order} onChange={setOrder} options={[{ value: 'gf', label: 'g(f(x))' }, { value: 'fg', label: 'f(g(x))' }]} />
          <Slider label="x" value={x} min={0} max={6} onChange={setX} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: `${order === 'gf' ? 'f' : 'g'}(${x})`, value: fmt(mid, 3) },
            { label: order === 'gf' ? `g(f(${x}))` : `f(g(${x}))`, value: fmt(out, 3), strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={250} label={th ? 'เครื่องฟังก์ชันสองเครื่องต่อกัน' : 'Two function machines in a row'}>
        <line x1={20} y1={135} x2={540} y2={135} stroke={C.faint} strokeWidth={2} strokeDasharray="4 6" />
        <Box x0={150} fn={first} label={order === 'gf' ? 'f' : 'g'} on={t >= 1 && t < 1.6} />
        <Box x0={350} fn={second} label={order === 'gf' ? 'g' : 'f'} on={t >= 2.4 && t < 3} />
        {!inBox && (
          <g>
            <circle cx={bx} cy={135} r={20} fill={C.warm} />
            <Label x={bx} y={140} anchor="middle" size={13} weight={700} color={C.paper}>{fmt(val, 2)}</Label>
          </g>
        )}
        <Label x={40} y={205} anchor="middle" size={12} color={C.dim}>{`${th ? 'เข้า' : 'in'} x = ${x}`}</Label>
        <Label x={300} y={205} anchor="middle" size={12} color={C.dim}>{t >= 1.6 ? fmt(mid, 3) : '?'}</Label>
        <Label x={515} y={205} anchor="middle" size={12} color={C.dim}>{th ? 'ออก' : 'out'} {t >= 3.8 ? fmt(out, 3) : '?'}</Label>
        <Label x={280} y={235} anchor="middle" size={12} color={C.dim}>
          {order === 'gf' ? (th ? 'g(f(x)) อ่านจากในออกนอก: ทำ f ก่อน แล้วค่อย g' : 'g(f(x)) reads inside-out: f first, then g') : th ? 'f(g(x)): ทำ g ก่อน แล้วค่อย f' : 'f(g(x)): g first, then f'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 4. Work rate: filling tanks ────────────────────────────────────────────

function TanksFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [A, setA] = useState(params?.a ?? 7.5);
  const [B, setB] = useState(params?.b ?? 5);
  const anim = useAnim({ duration: 6 });
  useReplay(anim.reset, [A, B]);
  const T = (A * B) / (A + B);
  const span = Math.max(A, B);
  const day = (anim.t / 5.5) * span;
  const tanks = [
    { label: th ? 'A คนเดียว' : 'A alone', time: A, color: C.accent },
    { label: th ? 'B คนเดียว' : 'B alone', time: B, color: C.teal },
    { label: th ? 'A + B ช่วยกัน' : 'A + B together', time: T, color: C.warm },
  ];
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'อัตราการทำงานบวกกันได้ ไม่ใช่เวลา', en: 'Rates add up; times do not' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'A ทำเสร็จใน (วัน)' : 'A finishes in (days)'} value={A} min={1} max={20} step={0.5} onChange={setA} digits={1} />
          <Slider label={th ? 'B ทำเสร็จใน (วัน)' : 'B finishes in (days)'} value={B} min={1} max={20} step={0.5} onChange={setB} digits={1} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: '1/A + 1/B', value: `${fmt(1 / A, 3)} + ${fmt(1 / B, 3)} = ${fmt(1 / A + 1 / B, 3)}` },
            { label: 'T = AB/(A+B)', value: `${fmt(T, 2)} ${th ? 'วัน' : 'days'}`, strong: true, color: C.warm },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'ถังน้ำสามใบเติมพร้อมกัน' : 'Three tanks filling'}>
        <Label x={280} y={28} anchor="middle" size={14} weight={600}>
          {th ? 'วันที่' : 'Day'} {fmt(Math.min(day, span), 1)}
        </Label>
        {tanks.map((tk, i) => {
          const x = 60 + i * 170;
          const level = clamp(day / tk.time, 0, 1);
          const full = level >= 1;
          return (
            <g key={i}>
              <rect x={x} y={60} width={110} height={180} rx={10} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
              <rect x={x + 2} y={60 + 178 * (1 - level)} width={106} height={178 * level} rx={8} fill={tk.color} opacity={0.75} />
              <Label x={x + 55} y={262} anchor="middle" size={13} weight={600} color={tk.color}>{tk.label}</Label>
              <Label x={x + 55} y={282} anchor="middle" size={12} color={C.dim}>
                {fmt(tk.time, 2)} {th ? 'วัน' : 'days'}
              </Label>
              <Label x={x + 55} y={150} anchor="middle" size={18} weight={700} color={full ? C.paper : C.ink}>
                {full ? '✓' : `${Math.round(level * 100)}%`}
              </Label>
            </g>
          );
        })}
      </Stage>
    </FigureFrame>
  );
}

// ── 5. Ages on a timeline ──────────────────────────────────────────────────

function AgesFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [kid, setKid] = useState(params?.kid ?? 25);
  const [gap, setGap] = useState(params?.gap ?? 35);
  const [n, setN] = useState(params?.n ?? 10);
  const anim = useAnim({ duration: 1.4 });
  useReplay(anim.reset, [kid, gap, n]);
  const p = ease(anim.t / 1.2);
  const parentNow = kid + gap;
  const kidThen = kid + n;
  const parentThen = parentNow + n;
  const ratio = kidThen > 0 ? parentThen / kidThen : NaN;
  const scale = 380 / 110;
  const Bar = ({ y, age, color, label }: { y: number; age: number; color: string; label: string }) => (
    <g>
      <Label x={20} y={y + 18} size={13} weight={600} color={color}>{label}</Label>
      <rect x={130} y={y} width={Math.max(0, age) * scale * p} height={26} rx={6} fill={color} opacity={0.8} />
      <Label x={136 + Math.max(0, age) * scale * p} y={y + 18} size={13} weight={600}>{Math.round(age * p)}</Label>
    </g>
  );
  const isInt = Number.isFinite(ratio) && Math.abs(ratio - Math.round(ratio)) < 1e-9;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'โจทย์อายุ: ผลต่างอายุคงที่เสมอ', en: 'Age problems: the age gap never changes' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'อายุลูกตอนนี้' : "Child's age now"} value={kid} min={1} max={40} onChange={setKid} />
          <Slider label={th ? 'พ่อแก่กว่า (ปี)' : 'Parent is older by'} value={gap} min={15} max={50} onChange={setGap} />
          <Slider label={th ? 'อีก n ปี (ติดลบ = ย้อนหลัง)' : 'n years from {now} (− = {ago})'} value={n} min={-10} max={30} onChange={setN} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'ผลต่าง' : 'gap', value: `${gap} ${th ? 'ปี' : 'years'}` },
            { label: th ? `อีก ${n} ปี` : `in ${n} yr`, value: `${parentThen} : ${kidThen}` },
            { label: th ? 'อัตราส่วน' : 'ratio', value: Number.isFinite(ratio) ? `${fmt(ratio, 2)} ${th ? 'เท่า' : '×'}` : '—', strong: true, color: isInt ? C.green : undefined },
          ]}
        />
      }
    >
      <Stage w={560} h={250} label={th ? 'แท่งอายุพ่อกับลูก' : 'Age bars for parent and child'}>
        <Label x={20} y={30} size={12} color={C.dim}>{th ? 'ตอนนี้' : 'Now'}</Label>
        <Bar y={40} age={parentNow} color={C.accent} label={th ? 'พ่อ' : 'Parent'} />
        <Bar y={72} age={kid} color={C.teal} label={th ? 'ลูก' : 'Child'} />
        <Label x={20} y={136} size={12} color={C.dim}>{n >= 0 ? (th ? `อีก ${n} ปี` : `In ${n} years`) : th ? `${-n} ปีก่อน` : `${-n} years ago`}</Label>
        <Bar y={146} age={parentThen} color={C.accent} label={th ? 'พ่อ' : 'Parent'} />
        <Bar y={178} age={kidThen} color={C.teal} label={th ? 'ลูก' : 'Child'} />
        {/* gap bracket on the later pair */}
        <line x1={130 + kidThen * scale * p} y1={214} x2={130 + parentThen * scale * p} y2={214} stroke={C.warm} strokeWidth={2} />
        <Label x={130 + ((kidThen + parentThen) / 2) * scale * p} y={234} anchor="middle" size={12} weight={600} color={C.warm}>
          {th ? `ห่างกัน ${gap} ปีเท่าเดิม` : `still ${gap} years apart`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 6. Simple vs compound interest, growth and decay ───────────────────────

function GrowthFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<'growth' | 'decay'>('growth');
  const [P, setP] = useState(params?.p ?? 10000);
  const [r, setR] = useState(params?.r ?? 5);
  const [years, setYears] = useState(params?.years ?? 20);
  const anim = useAnim({ duration: 3 });
  useReplay(anim.reset, [mode, P, r, years]);
  const rr = r / 100;
  const simple = (t: number) => (mode === 'growth' ? P * (1 + rr * t) : Math.max(0, P * (1 - rr * t)));
  const comp = (t: number) => (mode === 'growth' ? P * Math.pow(1 + rr, t) : P * Math.pow(1 - rr, t));
  const top = Math.max(P * 1.05, simple(years), comp(years)) * 1.05;
  const px = (t: number) => 70 + (t / years) * 440;
  const py = (v: number) => 280 - (v / top) * 250;
  const tNow = years * clamp(anim.t / 2.6, 0, 1);
  const path = (fn: (t: number) => number) => {
    const s: string[] = [];
    const N = 60;
    for (let i = 0; i <= N; i++) {
      const t = (tNow * i) / N;
      s.push(`${i ? 'L' : 'M'} ${px(t).toFixed(1)} ${py(fn(t)).toFixed(1)}`);
    }
    return s.join(' ');
  };
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ดอกเบี้ยเชิงเดียวโตเป็นเส้นตรง ดอกเบี้ยทบต้นโตแบบเลขยกกำลัง', en: 'Simple interest grows in a line; compound grows exponentially' }}
      anim={anim}
      controls={
        <>
          <Toggle label={th ? 'แบบ' : 'Mode'} value={mode} onChange={setMode} options={[{ value: 'growth', label: th ? 'เพิ่มขึ้น' : 'Growth' }, { value: 'decay', label: th ? 'ลดลง' : 'Decay' }]} />
          <Slider label={th ? 'เงินต้น P' : 'Principal P'} value={P} min={1000} max={50000} step={1000} onChange={setP} />
          <Slider label={th ? 'อัตรา r ต่อปี' : 'Rate r per year'} value={r} min={1} max={15} step={0.5} unit="%" onChange={setR} digits={1} />
          <Slider label={th ? 'จำนวนปี t' : 'Years t'} value={years} min={2} max={40} onChange={setYears} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: mode === 'growth' ? 'P(1 + rt)' : 'P(1 − rt)', value: fmt(simple(tNow), 0), color: C.accent },
            { label: mode === 'growth' ? 'P(1 + r)ᵗ' : 'P(1 − r)ᵗ', value: fmt(comp(tNow), 0), color: C.warm, strong: true },
            { label: 't', value: fmt(tNow, 1) },
          ]}
        />
      }
    >
      <Stage w={560} h={310} label={th ? 'กราฟเงินตามเวลา' : 'Amount over time'}>
        <Axes x={70} y={30} w={440} h={250} xLabel={th ? 'ปี' : 'years'} yLabel={th ? 'จำนวนเงิน' : 'amount'} />
        <line x1={70} y1={py(P)} x2={510} y2={py(P)} stroke={C.faint} strokeDasharray="4 4" />
        <Label x={66} y={py(P) + 4} anchor="end" size={11} color={C.dim}>P</Label>
        <path d={path(simple)} fill="none" stroke={C.accent} strokeWidth={3} />
        <path d={path(comp)} fill="none" stroke={C.warm} strokeWidth={3} />
        <circle cx={px(tNow)} cy={py(simple(tNow))} r={5} fill={C.accent} />
        <circle cx={px(tNow)} cy={py(comp(tNow))} r={5} fill={C.warm} />
        <Label x={80} y={52} size={12} weight={600} color={C.accent}>{th ? 'เชิงเดียว (Simple)' : 'Simple'}</Label>
        <Label x={80} y={70} size={12} weight={600} color={C.warm}>{th ? 'ทบต้น (Compound / exponential)' : 'Compound / exponential'}</Label>
        <Label x={510} y={298} anchor="end" size={11} color={C.dim}>{years}</Label>
        <Label x={70} y={298} anchor="middle" size={11} color={C.dim}>0</Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 7. Inscribed angle = half the central angle ────────────────────────────

function CircleAngleFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [central, setCentral] = useState(params?.central ?? 88);
  const anim = useAnim({ duration: 8, loop: true });
  const cx = 200, cy = 160, R = 120;
  const aA = 90 + central / 2; // degrees, measured anticlockwise from +x
  const aB = 90 - central / 2;
  const pt = (d: number) => ({ x: cx + R * Math.cos(deg(d)), y: cy - R * Math.sin(deg(d)) });
  const A = pt(aA), B = pt(aB);
  // P travels around the major arc (from aA to aB + 360, the long way round below).
  const major = 360 - central;
  const pAng = aA + 12 + (major - 24) * (0.5 - 0.5 * Math.cos((anim.t / 8) * 2 * Math.PI));
  const P = pt(pAng);
  const angAt = (V: { x: number; y: number }, U: { x: number; y: number }, W: { x: number; y: number }) => {
    const a1 = Math.atan2(U.y - V.y, U.x - V.x), a2 = Math.atan2(W.y - V.y, W.x - V.x);
    let d = Math.abs(a1 - a2) * (180 / Math.PI);
    if (d > 180) d = 360 - d;
    return d;
  };
  const inscribed = angAt(P, A, B);
  const arcPath = (r: number, from: number, to: number, ox: number, oy: number) => {
    const s = { x: ox + r * Math.cos(deg(from)), y: oy - r * Math.sin(deg(from)) };
    const e = { x: ox + r * Math.cos(deg(to)), y: oy - r * Math.sin(deg(to)) };
    const large = Math.abs(to - from) > 180 ? 1 : 0;
    // sweep 0 = anticlockwise on screen, i.e. increasing maths angle
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 0 ${e.x} ${e.y}`;
  };
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'มุมในส่วนโค้งเดียวกัน = ครึ่งหนึ่งของมุมที่จุดศูนย์กลาง', en: 'An inscribed angle is half the central angle on the same arc' }}
      anim={anim}
      controls={<Slider label={th ? 'มุมที่จุดศูนย์กลาง AOB' : 'Central angle AOB'} value={central} min={20} max={170} unit="°" onChange={setCentral} />}
      readout={
        <Readout
          rows={[
            { label: '∠AOB', value: `${central}°`, color: C.accent },
            { label: '∠APB', value: `${fmt(inscribed, 1)}°`, color: C.warm, strong: true },
            { label: '∠AOB ÷ 2', value: `${fmt(central / 2, 1)}°` },
          ]}
        />
      }
    >
      <Stage w={560} h={320} label={th ? 'วงกลมกับมุมในวงกลม' : 'Circle with central and inscribed angles'}>
        <circle cx={cx} cy={cy} r={R} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
        <path d={arcPath(R, aB, aA, cx, cy)} fill="none" stroke={C.green} strokeWidth={5} opacity={0.6} />
        <line x1={cx} y1={cy} x2={A.x} y2={A.y} stroke={C.accent} strokeWidth={2.5} />
        <line x1={cx} y1={cy} x2={B.x} y2={B.y} stroke={C.accent} strokeWidth={2.5} />
        <path d={arcPath(28, aB, aA, cx, cy)} fill="none" stroke={C.accent} strokeWidth={2} />
        <line x1={P.x} y1={P.y} x2={A.x} y2={A.y} stroke={C.warm} strokeWidth={2.5} />
        <line x1={P.x} y1={P.y} x2={B.x} y2={B.y} stroke={C.warm} strokeWidth={2.5} />
        <circle cx={cx} cy={cy} r={4} fill={C.ink} />
        {[{ p: A, n: 'A' }, { p: B, n: 'B' }].map(({ p, n }) => (
          <g key={n}>
            <circle cx={p.x} cy={p.y} r={5} fill={C.ink} />
            <Label x={p.x + (p.x < cx ? -16 : 8)} y={p.y - 6} size={14} weight={700}>{n}</Label>
          </g>
        ))}
        <circle cx={P.x} cy={P.y} r={6} fill={C.warm} />
        <Label x={P.x + (P.x < cx ? -18 : 10)} y={P.y + 18} size={14} weight={700} color={C.warm}>P</Label>
        <Label x={cx + 8} y={cy + 18} size={13} weight={700}>O</Label>
        <Label x={360} y={80} size={14} weight={600} color={C.accent}>{`∠AOB = ${central}°`}</Label>
        <Label x={360} y={108} size={14} weight={600} color={C.warm}>{`∠APB = ${fmt(inscribed, 1)}°`}</Label>
        <Label x={360} y={150} size={12} color={C.dim}>{th ? 'P วิ่งไปรอบวง' : 'P moves around the circle,'}</Label>
        <Label x={360} y={168} size={12} color={C.dim}>{th ? 'มุม APB ไม่เปลี่ยนเลย' : 'yet ∠APB never changes'}</Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 8. Frequency table → mean and median ───────────────────────────────────

function StatsFigure({ lang }: FigureProps) {
  const th = lang === 'th';
  const values = [75, 78, 86, 90, 95];
  const [freq, setFreq] = useState([2, 3, 1, 2, 2]);
  const anim = useAnim({ duration: 3 });
  useReplay(anim.reset, [freq.join(',')]);
  const data = values.flatMap((v, i) => Array.from({ length: freq[i]! }, () => v));
  const n = data.length;
  const sum = data.reduce((a, b) => a + b, 0);
  const mean = n ? sum / n : NaN;
  const median = n ? (n % 2 ? data[(n - 1) / 2]! : (data[n / 2 - 1]! + data[n / 2]!) / 2) : NaN;
  const px = (v: number) => 60 + ((v - 70) / 30) * 440;
  const shown = Math.floor((anim.t / 2) * n + 0.0001);
  let k = 0;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ค่าเฉลี่ย = จุดสมดุล มัธยฐาน = ตัวตรงกลางเมื่อเรียงแล้ว', en: 'Mean = balance point; median = the middle value once sorted' }}
      anim={anim}
      controls={values.map((v, i) => (
        <Slider
          key={v}
          label={th ? `ความถี่ของ ${v}` : `Frequency of ${v}`}
          value={freq[i]!}
          min={0}
          max={6}
          onChange={(x) => setFreq((f) => f.map((y, j) => (j === i ? x : y)))}
        />
      ))}
      readout={
        <Readout
          rows={[
            { label: 'n', value: n },
            { label: 'Σx', value: sum },
            { label: th ? 'ค่าเฉลี่ย x̄' : 'mean x̄', value: fmt(mean, 2), color: C.warm, strong: true },
            { label: th ? 'มัธยฐาน' : 'median', value: fmt(median, 2), color: C.accent, strong: true },
            { label: '|x̄ − median|', value: fmt(Math.abs(mean - median), 2) },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'แผนภาพจุดของข้อมูล' : 'Dot plot of the data'}>
        <line x1={50} y1={240} x2={510} y2={240} stroke={C.ink} strokeWidth={2} />
        {values.map((v, i) => (
          <g key={v}>
            <Label x={px(v)} y={262} anchor="middle" size={12} color={C.dim}>{v}</Label>
            {Array.from({ length: freq[i]! }, (_, j) => {
              const idx = k++;
              return idx < shown ? <circle key={j} cx={px(v)} cy={226 - j * 26} r={11} fill={C.teal} opacity={0.85} /> : null;
            })}
          </g>
        ))}
        {anim.t >= 2.2 && n > 0 && (
          <>
            <path d={`M ${px(mean)} 242 l -12 22 h 24 z`} fill={C.warm} />
            <Label x={px(mean)} y={290} anchor="middle" size={12} weight={700} color={C.warm}>x̄ = {fmt(mean, 1)}</Label>
            <line x1={px(median)} y1={40} x2={px(median)} y2={240} stroke={C.accent} strokeWidth={2} strokeDasharray="6 4" />
            <Label x={px(median)} y={34} anchor="middle" size={12} weight={700} color={C.accent}>{th ? 'มัธยฐาน' : 'median'} = {fmt(median, 1)}</Label>
          </>
        )}
      </Stage>
    </FigureFrame>
  );
}

// ── 9. Two aircraft: relative speed ────────────────────────────────────────

function PlanesFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<'toward' | 'chase'>('toward');
  const [v1, setV1] = useState(params?.v1 ?? 450);
  const [v2, setV2] = useState(params?.v2 ?? 350);
  const [D, setD] = useState(params?.d ?? 800);
  const anim = useAnim({ duration: 5 });
  useReplay(anim.reset, [mode, v1, v2, D]);
  const vrel = mode === 'toward' ? v1 + v2 : v1 - v2;
  const T = vrel > 0 ? D / vrel : Infinity;
  const tSim = Number.isFinite(T) ? T * clamp(anim.t / 4, 0, 1) : (anim.t / 4) * 3;
  const scale = 440 / (mode === 'toward' ? D : D + v1 * (Number.isFinite(T) ? T : 3));
  const x1 = 50 + v1 * tSim * scale;
  const x2 = mode === 'toward' ? 50 + D * scale - v2 * tSim * scale : 50 + D * scale + v2 * tSim * scale;
  const met = Number.isFinite(T) && anim.t >= 4;
  const Plane = ({ x, y, flip, color }: { x: number; y: number; flip?: boolean; color: string }) => (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M -22 -3 L 14 -3 Q 24 0 14 3 L -22 3 Z M -4 -3 L -14 -16 L -8 -16 L 6 -3 Z M -4 3 L -14 16 L -8 16 L 6 3 Z M -22 -3 L -26 -10 L -20 -10 L -16 -3 Z" fill={color} />
    </g>
  );
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ความเร็วสัมพัทธ์: บินเข้าหากันให้บวก บินไล่กันให้ลบ', en: 'Relative speed: add when closing head-on, subtract when chasing' }}
      anim={anim}
      controls={
        <>
          <Toggle label={th ? 'แบบ' : 'Mode'} value={mode} onChange={setMode} options={[{ value: 'toward', label: th ? 'บินเข้าหากัน' : 'Head-on' }, { value: 'chase', label: th ? 'บินไล่ตาม' : 'Chase' }]} />
          <Slider label={th ? 'ลำที่ 1 (km/h)' : 'Aircraft 1 (km/h)'} value={v1} min={100} max={900} step={50} onChange={setV1} />
          <Slider label={th ? 'ลำที่ 2 (km/h)' : 'Aircraft 2 (km/h)'} value={v2} min={100} max={900} step={50} onChange={setV2} />
          <Slider label={th ? 'ระยะห่างตอนเริ่ม (km)' : 'Starting gap (km)'} value={D} min={100} max={2000} step={50} onChange={setD} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: mode === 'toward' ? 'v₁ + v₂' : 'v₁ − v₂', value: `${vrel} km/h`, strong: true },
            { label: 't = D / v_rel', value: Number.isFinite(T) ? `${fmt(T, 2)} h = ${fmt(T * 60, 0)} min` : th ? 'ไล่ไม่ทัน' : 'never catches up', color: C.warm, strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={220} label={th ? 'เครื่องบินสองลำ' : 'Two aircraft'}>
        <line x1={30} y1={130} x2={530} y2={130} stroke={C.faint} strokeWidth={2} strokeDasharray="6 6" />
        <Plane x={x1} y={110} color={C.accent} />
        <Plane x={x2} y={mode === 'toward' ? 150 : 150} flip={mode === 'toward'} color={C.warm} />
        {!met && Math.abs(x2 - x1) > 30 && (
          <>
            <line x1={x1 + 26} y1={185} x2={x2 - 26} y2={185} stroke={C.dim} />
            <Label x={(x1 + x2) / 2} y={203} anchor="middle" size={12} color={C.dim}>
              {fmt(Math.abs(x2 - x1) / scale, 0)} km
            </Label>
          </>
        )}
        <Label x={20} y={30} size={13} weight={600}>{`t = ${fmt(tSim, 2)} h`}</Label>
        {met && (
          <Label x={280} y={60} anchor="middle" size={15} weight={700} color={C.green}>
            {mode === 'toward' ? (th ? `พบกันที่ ${fmt(T, 2)} ชม.` : `They meet after ${fmt(T, 2)} h`) : th ? `ไล่ทันที่ ${fmt(T, 2)} ชม.` : `Caught up after ${fmt(T, 2)} h`}
          </Label>
        )}
      </Stage>
    </FigureFrame>
  );
}

// ── 10. Unit circle and special angles ─────────────────────────────────────

const EXACT: Record<number, [string, string, string]> = {
  0: ['0', '1', '0'],
  30: ['1/2', '√3/2', '1/√3'],
  37: ['≈ 3/5', '≈ 4/5', '≈ 3/4'],
  45: ['√2/2', '√2/2', '1'],
  53: ['≈ 4/5', '≈ 3/5', '≈ 4/3'],
  60: ['√3/2', '1/2', '√3'],
  90: ['1', '0', '—'],
};

function UnitCircleFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [angle, setAngle] = useState(params?.angle ?? 30);
  const anim = useAnim({ duration: 1.6 });
  useReplay(anim.reset, [angle]);
  const a = angle * ease(anim.t / 1.2);
  const cx = 170, cy = 250, R = 190;
  const X = cx + R * Math.cos(deg(a));
  const Y = cy - R * Math.sin(deg(a));
  const s = Math.sin(deg(angle)), c = Math.cos(deg(angle));
  const ex = EXACT[angle];
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'วงกลมหนึ่งหน่วย: cos = ระยะแนวนอน, sin = ระยะแนวตั้ง', en: 'Unit circle: cos = across, sin = {up}' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'มุม θ' : 'Angle θ'} value={angle} min={0} max={90} unit="°" onChange={setAngle} />
          <Toggle
            label={th ? 'มุมพิเศษ' : 'Special angles'}
            value={String(angle)}
            onChange={(v) => setAngle(Number(v))}
            options={['30', '37', '45', '53', '60'].map((v) => ({ value: v, label: `${v}°` }))}
          />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'sin θ', value: `${fmt(s, 3)}${ex ? `  (${ex[0]})` : ''}`, color: C.red, strong: true },
            { label: 'cos θ', value: `${fmt(c, 3)}${ex ? `  (${ex[1]})` : ''}`, color: C.accent, strong: true },
            { label: 'tan θ', value: angle === 90 ? '—' : `${fmt(s / c, 3)}${ex ? `  (${ex[2]})` : ''}` },
          ]}
        />
      }
    >
      <Stage w={560} h={290} label={th ? 'วงกลมหนึ่งหน่วย' : 'Unit circle'}>
        <path d={`M ${cx + R} ${cy} A ${R} ${R} 0 0 0 ${cx} ${cy - R}`} fill="none" stroke={C.faint} strokeWidth={2} />
        <line x1={cx - 10} y1={cy} x2={cx + R + 20} y2={cy} stroke={C.dim} />
        <line x1={cx} y1={cy + 10} x2={cx} y2={cy - R - 15} stroke={C.dim} />
        <path d={`M ${X} ${Y} L ${X} ${cy}`} stroke={C.red} strokeWidth={4} />
        <path d={`M ${cx} ${cy} L ${X} ${cy}`} stroke={C.accent} strokeWidth={4} />
        <line x1={cx} y1={cy} x2={X} y2={Y} stroke={C.ink} strokeWidth={2.5} />
        <path d={`M ${cx + 36} ${cy} A 36 36 0 0 0 ${cx + 36 * Math.cos(deg(a))} ${cy - 36 * Math.sin(deg(a))}`} fill="none" stroke={C.warm} strokeWidth={2} />
        <Label x={cx + 42} y={cy - 8} size={13} weight={600} color={C.warm}>θ</Label>
        <circle cx={X} cy={Y} r={6} fill={C.ink} />
        <Label x={X + 8} y={Y - 8} size={12} color={C.ink}>(cos θ, sin θ)</Label>
        <Label x={(cx + X) / 2} y={cy + 20} anchor="middle" size={12} weight={600} color={C.accent}>cos θ</Label>
        <Label x={X + 8} y={(Y + cy) / 2} size={12} weight={600} color={C.red}>sin θ</Label>
        <Label x={(cx + X) / 2 - 10} y={(cy + Y) / 2 - 8} anchor="end" size={12} color={C.dim}>1</Label>
        {/* special-angle table */}
        <g transform="translate(400 40)">
          <rect x={-12} y={-20} width={150} height={150} rx={10} fill={C.paper} stroke={C.grid} />
          <Label x={0} y={0} size={12} weight={700}>θ</Label>
          <Label x={40} y={0} size={12} weight={700} color={C.red}>sin</Label>
          <Label x={90} y={0} size={12} weight={700} color={C.accent}>cos</Label>
          {[30, 45, 60].map((d, i) => (
            <g key={d}>
              <Label x={0} y={26 + i * 24} size={12} weight={angle === d ? 700 : 400}>{d}°</Label>
              <Label x={40} y={26 + i * 24} size={12}>{EXACT[d]![0]}</Label>
              <Label x={90} y={26 + i * 24} size={12}>{EXACT[d]![1]}</Label>
            </g>
          ))}
          <Label x={0} y={110} size={11} color={C.dim}>37°/53°: 3-4-5</Label>
        </g>
      </Stage>
    </FigureFrame>
  );
}

// ── 11. Headwind and crosswind components ──────────────────────────────────

function WindFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [rwy, setRwy] = useState(params?.runway ?? 90);
  const [dir, setDir] = useState(params?.dir ?? 120);
  const [spd, setSpd] = useState(params?.speed ?? 20);
  const anim = useAnim({ duration: 3, loop: true });
  const diff = (((dir - rwy) % 360) + 540) % 360 - 180; // −180..180
  const head = spd * Math.cos(deg(diff));
  const cross = spd * Math.sin(deg(diff));
  const cx = 200, cy = 160;
  // Screen direction for a compass heading h (0 = up, clockwise).
  const sd = (h: number) => ({ x: Math.sin(deg(h)), y: -Math.cos(deg(h)) });
  const r = sd(rwy);
  const w = sd(dir); // wind comes FROM dir, so it blows toward −w
  const k = 4;
  const n = { x: -r.y, y: r.x }; // right of the runway heading
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'แตกลมเป็นลมปะทะหน้า (cos) กับลมขวาง (sin)', en: 'Split the wind into headwind (cos) and crosswind (sin)' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ทิศทางวิ่ง (Runway heading)' : 'Runway heading'} value={rwy} min={0} max={350} step={10} unit="°" onChange={setRwy} />
          <Slider label={th ? 'ลมพัดมาจาก' : 'Wind from'} value={dir} min={0} max={350} step={10} unit="°" onChange={setDir} />
          <Slider label={th ? 'ความเร็วลม' : 'Wind speed'} value={spd} min={5} max={40} unit="kt" onChange={setSpd} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'มุมต่าง' : 'angle off', value: `${Math.abs(diff)}°` },
            { label: head >= 0 ? 'headwind V cos' : 'tailwind V cos', value: `${fmt(Math.abs(head), 1)} kt`, color: head >= 0 ? C.green : C.red, strong: true },
            { label: 'crosswind V sin', value: `${fmt(Math.abs(cross), 1)} kt ${cross > 0.05 ? (th ? 'จากขวา' : 'from right') : cross < -0.05 ? (th ? 'จากซ้าย' : 'from left') : ''}`, color: C.warm, strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={320} label={th ? 'ทางวิ่งกับลม' : 'Runway and wind'}>
        <g transform={`rotate(${rwy} ${cx} ${cy})`}>
          <rect x={cx - 18} y={cy - 130} width={36} height={260} rx={4} fill="#c9d6ea" stroke={C.dim} />
          {[-100, -60, -20, 20, 60, 100].map((y) => (
            <rect key={y} x={cx - 2} y={cy + y - 8} width={4} height={16} fill={C.paper} />
          ))}
        </g>
        <Label x={cx + r.x * 150} y={cy + r.y * 150 + 4} anchor="middle" size={13} weight={700}>
          {String(Math.round(rwy / 10) || 36).padStart(2, '0')}
        </Label>
        {/* streaming wind particles */}
        {Array.from({ length: 7 }, (_, i) => {
          const off = (i - 3) * 22;
          const prog = ((anim.t / 3 + i * 0.13) % 1) * 220 - 110;
          const px = cx + w.x * -prog * 1 + -w.y * off;
          const py = cy + w.y * -prog * 1 + w.x * off;
          return <line key={i} x1={px} y1={py} x2={px + w.x * 14} y2={py + w.y * 14} stroke={C.accent} strokeWidth={2} opacity={0.35} strokeLinecap="round" />;
        })}
        <Vec x1={cx + w.x * spd * k} y1={cy + w.y * spd * k} x2={cx} y2={cy} color={C.accent} label={`${spd} kt`} />
        <Vec x1={cx} y1={cy} x2={cx - r.x * head * k} y2={cy - r.y * head * k} color={head >= 0 ? C.green : C.red} width={3} />
        <Vec x1={cx} y1={cy} x2={cx - n.x * cross * k} y2={cy - n.y * cross * k} color={C.warm} width={3} />
        <g transform="translate(400 60)">
          <Label x={0} y={0} size={12} weight={700} color={C.accent}>{th ? 'ลมจริง' : 'wind'}</Label>
          <Label x={0} y={22} size={12} weight={700} color={head >= 0 ? C.green : C.red}>{head >= 0 ? (th ? 'ลมปะทะหน้า' : 'headwind') : th ? 'ลมส่งท้าย' : 'tailwind'}</Label>
          <Label x={0} y={44} size={12} weight={700} color={C.warm}>{th ? 'ลมขวาง' : 'crosswind'}</Label>
        </g>
      </Stage>
    </FigureFrame>
  );
}

export const mathFigures: Record<string, ComponentType<FigureProps>> = {
  'math-parabola': ParabolaFigure,
  'math-numberline': NumberLineFigure,
  'math-machine': MachineFigure,
  'math-tanks': TanksFigure,
  'math-ages': AgesFigure,
  'math-growth': GrowthFigure,
  'math-circle': CircleAngleFigure,
  'math-stats': StatsFigure,
  'math-planes': PlanesFigure,
  'math-unitcircle': UnitCircleFigure,
  'math-wind': WindFigure,
};
