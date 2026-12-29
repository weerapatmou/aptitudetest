import { useEffect, useId, useState } from 'react';
import type { ComponentType, ReactElement, ReactNode } from 'react';
import type { FigureProps } from '../types';
import { C, FigureFrame, Label, Readout, Slider, Stage, Toggle, fmt, useAnim } from './kit';
import { htmlText } from '../math';

// Figures for Tang Algebra III (College Panda ch. 15–18); ids start with ma3-.
// Every figure: sliders change the inputs, the readout shows the rule with the
// live numbers, and the animation replays when an input changes.

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const ease = (p: number) => 1 - Math.pow(1 - clamp(p, 0, 1), 3);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** Replays the animation whenever one of the inputs changes. */
function useReplay(reset: () => void, deps: unknown[]) {
  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Rounds to the shown digits and turns −0 into 0, so no "−0" / "+ -0" is printed. */
const tidy = (v: number, digits: number) => {
  const r = Number(v.toFixed(digits));
  return r === 0 ? 0 : r;
};
/** "− 3", "+ 2.5": a signed term for writing formulas. */
const signed = (v: number, digits = 2) => {
  const r = tidy(v, digits);
  return r < 0 ? `− ${fmt(-r, digits)}` : `+ ${fmt(r, digits)}`;
};
/** Unicode minus for a lone number. */
const num = (v: number, digits = 2) => {
  const r = tidy(v, digits);
  return r < 0 ? `−${fmt(-r, digits)}` : fmt(r, digits);
};
/** "(x − 3)", "(x + 1.5)", "x" for a shift h in (x − h). */
const shift = (h: number, v = 'x') => (Math.abs(h) < 1e-9 ? v : `(${v} ${h > 0 ? '−' : '+'} ${fmt(Math.abs(h))})`);

/** Standard form text: "2x² − 4x + 1". */
function stdForm(a: number, b: number, c: number) {
  const parts: string[] = [];
  const lead = a === 1 ? '' : a === -1 ? '−' : num(a);
  parts.push(`${lead}x²`);
  if (b !== 0) parts.push(`${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : fmt(Math.abs(b))}x`);
  if (c !== 0) parts.push(signed(c));
  return parts.join(' ');
}

/** A graph window: maps maths coordinates to SVG coordinates. */
function plot(x0: number, x1: number, y0: number, y1: number, left: number, top: number, w: number, h: number) {
  return {
    px: (x: number) => left + ((x - x0) / (x1 - x0)) * w,
    py: (y: number) => top + h - ((y - y0) / (y1 - y0)) * h,
  };
}

/** Grid lines and the two axes of a plot window, ticks every unit. */
function Grid({ x0, x1, y0, y1, left, top, w, h, step = 1 }: { x0: number; x1: number; y0: number; y1: number; left: number; top: number; w: number; h: number; step?: number }) {
  const { px, py } = plot(x0, x1, y0, y1, left, top, w, h);
  const lines: ReactElement[] = [];
  for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) lines.push(<line key={`gx${x}`} x1={px(x)} y1={top} x2={px(x)} y2={top + h} stroke={C.grid} />);
  for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) lines.push(<line key={`gy${y}`} x1={left} y1={py(y)} x2={left + w} y2={py(y)} stroke={C.grid} />);
  return (
    <g>
      <rect x={left} y={top} width={w} height={h} fill={C.paper} stroke={C.grid} />
      {lines}
      {y0 <= 0 && y1 >= 0 && <line x1={left} y1={py(0)} x2={left + w} y2={py(0)} stroke={C.dim} strokeWidth={1.5} />}
      {x0 <= 0 && x1 >= 0 && <line x1={px(0)} y1={top} x2={px(0)} y2={top + h} stroke={C.dim} strokeWidth={1.5} />}
      {y0 <= 0 && y1 >= 0 && (
        <Label x={left + w - 4} y={py(0) - 5} size={11} color={C.dim} anchor="end">
          x
        </Label>
      )}
      {x0 <= 0 && x1 >= 0 && (
        <Label x={px(0) + 5} y={top + 12} size={11} color={C.dim}>
          y
        </Label>
      )}
    </g>
  );
}

// ── 1. Quadratic explorer: roots, vertex, axis, discriminant, line ─────────

function QuadraticFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const clip = 'ma3' + useId().replace(/:/g, '');
  const [a, setA] = useState(params?.a ?? 1);
  const [b, setB] = useState(params?.b ?? -4);
  const [c, setCc] = useState(params?.c ?? -5);
  const [m, setM] = useState(params?.m ?? 4);
  const anim = useAnim({ duration: 2.6 });
  useReplay(anim.reset, [a, b, c, m]);

  const X0 = -8, X1 = 8, Y0 = -12, Y1 = 12;
  const L = 40, T = 14, W = 480, H = 300;
  const { px, py } = plot(X0, X1, Y0, Y1, L, T, W, H);
  const f = (x: number) => a * x * x + b * x + c;
  const prog = ease(anim.t / 1.4);
  const pts: string[] = [];
  for (let i = 0; i <= 160; i++) {
    const x = X0 + ((X1 - X0) * i) / 160;
    pts.push(`${i === 0 ? 'M' : 'L'} ${px(x).toFixed(1)} ${py(clamp(f(x), Y0 - 6, Y1 + 6)).toFixed(1)}`);
  }
  const quad = a !== 0;
  const D = b * b - 4 * a * c;
  const h = quad ? -b / (2 * a) : 0;
  const k = quad ? c - (b * b) / (4 * a) : 0;
  const eps = 1e-9;
  const roots = !quad ? [] : D > eps ? [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)].sort((p, q) => p - q) : Math.abs(D) <= eps ? [h] : [];
  // line y = m meets the curve where ax² + bx + (c − m) = 0
  const D2 = b * b - 4 * a * (c - m);
  const hits = !quad ? [] : D2 > eps ? [(-b - Math.sqrt(D2)) / (2 * a), (-b + Math.sqrt(D2)) / (2 * a)] : Math.abs(D2) <= eps ? [h] : [];
  const show1 = anim.t >= 1.4; // axis + vertex
  const show2 = anim.t >= 1.9; // roots + line hits
  const tone = D > eps ? C.green : Math.abs(D) <= eps ? C.amber : C.red;
  const kind = !quad
    ? th ? 'a = 0 ไม่ใช่สมการกำลังสอง' : 'a = 0: not a quadratic'
    : D > eps ? (th ? 'D > 0 → 2 รากจริง' : 'D > 0 → 2 real roots')
      : Math.abs(D) <= eps ? (th ? 'D = 0 → รากซ้ำ 1 ค่า' : 'D = 0 → 1 repeated root')
        : th ? 'D < 0 → ไม่มีรากจริง (รากเชิงซ้อน)' : 'D < 0 → no real roots (complex)';
  const rootText = !quad
    ? '—'
    : D >= -eps
      ? roots.map((r) => num(r)).join(' , ')
      : `${num(h)} ± ${fmt(Math.sqrt(-D) / (2 * Math.abs(a)))}i`;
  const vform = quad ? `${a === 1 ? '' : a === -1 ? '−' : num(a)}${shift(h)}² ${signed(k)}` : '—';
  const inWin = (x: number, y: number) => x >= X0 && x <= X1 && y >= Y0 && y <= Y1;

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'พาราโบลา y = ax² + bx + c: ราก จุดยอด แกนสมมาตร และดิสคริมิแนนต์', en: 'The parabola y = ax² + bx + c: roots, vertex, axis and discriminant' }}
      anim={anim}
      controls={
        <>
          <Slider label="a" value={a} min={-3} max={3} step={0.5} digits={1} onChange={setA} />
          <Slider label="b" value={b} min={-8} max={8} onChange={setB} />
          <Slider label="c" value={c} min={-10} max={10} onChange={setCc} />
          <Slider label={th ? 'เส้นตรง y = m' : 'Line y = m'} value={m} min={-10} max={10} onChange={setM} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'y =', value: quad ? stdForm(a, b, c) : '—' },
            { label: th ? 'รูปจุดยอด' : 'vertex form', value: quad ? `y = ${vform}` : '—' },
            { label: th ? 'จุดยอด (h, k)' : 'vertex (h, k)', value: quad ? `(${num(h)}, ${num(k)}) ${a > 0 ? (th ? 'ต่ำสุด' : 'min') : th ? 'สูงสุด' : 'max'}` : '—', strong: true, color: C.violet },
            { label: 'D = b² − 4ac', value: `${fmt(b * b)} ${signed(-4 * a * c)} = ${num(D)}`, strong: true, color: tone },
            { label: th ? 'ผล' : 'result', value: kind, color: tone },
            { label: th ? 'ราก x' : 'roots x', value: rootText },
            { label: th ? 'ผลบวก −b/a · ผลคูณ c/a' : 'sum −b/a · product c/a', value: quad ? `${num(-b / a)} · ${num(c / a)}` : '—' },
            { label: th ? `ตัดเส้น y = ${num(m)}` : `meets y = ${num(m)}`, value: quad ? (th ? `${hits.length} จุด` : `${hits.length} point${hits.length === 1 ? '' : 's'}`) : '—', color: C.warm },
          ]}
        />
      }
    >
      <Stage w={560} h={330} label={th ? 'กราฟพาราโบลาพร้อมจุดยอดและราก' : 'Parabola with vertex and roots'}>
        <Grid x0={X0} x1={X1} y0={Y0} y1={Y1} left={L} top={T} w={W} h={H} step={2} />
        <clipPath id={clip}>
          <rect x={L} y={T} width={W} height={H} />
        </clipPath>
        <g clipPath={`url(#${clip})`}>
          <line x1={L} y1={py(m)} x2={L + W} y2={py(m)} stroke={C.warm} strokeWidth={2} strokeDasharray="7 5" opacity={0.85} />
          {show1 && quad && <line x1={px(h)} y1={T} x2={px(h)} y2={T + H} stroke={C.violet} strokeWidth={1.5} strokeDasharray="4 4" />}
          <path d={pts.join(' ')} fill="none" stroke={C.accent} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} />
          {show1 && quad && inWin(h, k) && <circle cx={px(h)} cy={py(k)} r={6} fill={C.violet} />}
          {show2 && roots.map((r, i) => (inWin(r, 0) ? <circle key={`r${i}`} cx={px(r)} cy={py(0)} r={6} fill={C.green} stroke={C.paper} strokeWidth={2} /> : null))}
          {show2 && hits.map((x, i) => (inWin(x, m) ? <circle key={`h${i}`} cx={px(x)} cy={py(m)} r={5} fill={C.warm} stroke={C.paper} strokeWidth={2} /> : null))}
          {show1 && quad && inWin(0, c) && <circle cx={px(0)} cy={py(c)} r={4} fill={C.ink} />}
        </g>
        {show1 && quad && inWin(h, k) && (
          <Label x={clamp(px(h) + 10, L + 4, L + W - 90)} y={clamp(py(k) + (a > 0 ? 20 : -10), T + 14, T + H - 6)} size={12} weight={700} color={C.violet}>
            {`(${num(h)}, ${num(k)})`}
          </Label>
        )}
        {show1 && quad && (
          <Label x={clamp(px(h) + 4, L + 4, L + W - 70)} y={T + H - 6} size={11} color={C.violet}>
            {`x = ${num(h)}`}
          </Label>
        )}
        <Label x={L + W - 4} y={clamp(py(m) - 6, T + 12, T + H - 4)} size={11} color={C.warm} anchor="end">
          {`y = ${num(m)}`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 2. Completing the square as an area model ─────────────────────────────

function CompleteSquareFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [b, setB] = useState(params?.b ?? 6);
  const [c, setCc] = useState(params?.c ?? 2);
  const anim = useAnim({ duration: 3.2 });
  useReplay(anim.reset, [b, c]);
  const X = 130; // drawn length of the side "x"
  const u = 11; // pixels per unit of b
  const left = 40, top = 40;
  const half = (b / 2) * u;
  const p1 = ease((anim.t - 0.5) / 1.0); // split and move
  const p2 = ease((anim.t - 1.8) / 0.8); // corner appears
  const p3 = anim.t >= 2.8;
  const hb = b / 2;
  const sq = hb * hb;
  // the right half of the strip moves under the square
  const mv = { x: lerp(left + X + half, left, p1), y: lerp(top, top + X, p1), w: lerp(half, X, p1), h: lerp(X, half, p1) };
  const lines = [
    `x² ${signed(b)}x ${signed(c)}`,
    `= [x² ${signed(b)}x + ${fmt(sq)}] − ${fmt(sq)} ${signed(c)}`,
    `= (x + ${fmt(hb)})² ${signed(c - sq)}`,
  ];
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ทำเป็นกำลังสองสมบูรณ์: ผ่าแถบ bx ครึ่งหนึ่ง แล้วเติมมุมที่ขาด', en: 'Completing the square: split the bx strip in half and fill the missing corner' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'สัมประสิทธิ์ b' : 'Coefficient b'} value={b} min={1} max={10} onChange={setB} />
          <Slider label={th ? 'ค่าคงที่ c' : 'Constant c'} value={c} min={-20} max={20} onChange={setCc} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'ครึ่งของ b' : 'half of b', value: `b/2 = ${fmt(hb)}` },
            { label: th ? 'มุมที่เติม' : 'corner added', value: `(b/2)² = ${fmt(sq)}`, color: C.warm },
            { label: th ? 'รูปจุดยอด' : 'vertex form', value: `(x + ${fmt(hb)})² ${signed(c - sq)}`, strong: true, color: C.accent },
            { label: th ? 'จุดยอด' : 'vertex', value: `(${num(-hb)}, ${num(c - sq)})`, strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'แบบจำลองพื้นที่ของการทำกำลังสองสมบูรณ์' : 'Area model of completing the square'}>
        <rect x={left} y={top} width={X} height={X} fill={C.accent} opacity={0.85} rx={3} />
        <Label x={left + X / 2} y={top + X / 2 + 5} anchor="middle" size={16} weight={700} color={C.paper}>
          x²
        </Label>
        <Label x={left + X / 2} y={top - 8} anchor="middle" size={12} color={C.dim}>
          x
        </Label>
        <Label x={left - 8} y={top + X / 2 + 4} anchor="end" size={12} color={C.dim}>
          x
        </Label>
        {/* left half of the strip stays */}
        <rect x={left + X} y={top} width={half} height={X} fill={C.teal} opacity={0.85} rx={3} stroke={C.paper} />
        <Label x={left + X + half / 2} y={top + X / 2 + 4} anchor="middle" size={12} weight={700} color={C.paper}>
          {`${fmt(hb)}x`}
        </Label>
        <rect x={mv.x} y={mv.y} width={mv.w} height={mv.h} fill={C.teal} opacity={0.85} rx={3} stroke={C.paper} />
        <Label x={mv.x + mv.w / 2} y={mv.y + mv.h / 2 + 4} anchor="middle" size={12} weight={700} color={C.paper}>
          {`${fmt(hb)}x`}
        </Label>
        {p1 < 0.05 && (
          <Label x={left + X + half} y={top - 8} anchor="middle" size={12} color={C.dim}>
            {`${fmt(b)}`}
          </Label>
        )}
        {p1 > 0.95 && (
          <>
            <Label x={left + X + half / 2} y={top - 8} anchor="middle" size={12} color={C.dim}>
              {fmt(hb)}
            </Label>
            <Label x={left - 8} y={top + X + half / 2 + 4} anchor="end" size={12} color={C.dim}>
              {fmt(hb)}
            </Label>
          </>
        )}
        <g opacity={p2}>
          <rect x={left + X} y={top + X} width={half} height={half} fill={C.warm} opacity={0.25} stroke={C.warm} strokeWidth={2} strokeDasharray="5 4" />
          <Label x={left + X + half / 2} y={top + X + half / 2 + 4} anchor="middle" size={11} weight={700} color={C.warm}>
            {fmt(sq)}
          </Label>
        </g>
        {p3 && <rect x={left - 3} y={top - 3} width={X + half + 6} height={X + half + 6} fill="none" stroke={C.ink} strokeWidth={2} rx={4} />}
        <g>
          <Label x={300} y={70} size={14} weight={600} color={C.ink}>
            {lines[0]}
          </Label>
          <g opacity={p2}>
            <Label x={300} y={110} size={14} weight={600} color={C.warm}>
              {lines[1]}
            </Label>
          </g>
          {p3 && (
            <Label x={300} y={150} size={15} weight={700} color={C.accent}>
              {lines[2]}
            </Label>
          )}
          {p3 && (
            <Label x={300} y={185} size={12} color={C.dim}>
              {th ? `กล่องใหญ่ด้านยาว x + ${fmt(hb)} → (x + ${fmt(hb)})²` : `Big square, side x + ${fmt(hb)} → (x + ${fmt(hb)})²`}
            </Label>
          )}
          {p3 && (
            <Label x={300} y={207} size={12} color={C.dim}>
              {th ? `เติม ${fmt(sq)} เข้าไปแล้ว จึงต้องลบ ${fmt(sq)} ออก` : `We added ${fmt(sq)}, so we must subtract ${fmt(sq)}`}
            </Label>
          )}
        </g>
      </Stage>
    </FigureFrame>
  );
}

// ── 3. Synthetic division, step by step, with the remainder theorem check ──

function SyntheticFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [a3, setA3] = useState(params?.a3 ?? 2);
  const [a2, setA2] = useState(params?.a2 ?? -3);
  const [a1, setA1] = useState(params?.a1 ?? -11);
  const [a0, setA0] = useState(params?.a0 ?? 6);
  const [r, setR] = useState(params?.r ?? 2);
  const STEP = 1.1;
  const anim = useAnim({ duration: 0.6 + STEP * 3 + 0.6 });
  useReplay(anim.reset, [a3, a2, a1, a0, r]);
  const co = [a3, a2, a1, a0];
  const bottom: number[] = [co[0]];
  const mid: number[] = [0];
  for (let i = 1; i < 4; i++) {
    mid.push(bottom[i - 1] * r);
    bottom.push(co[i] + mid[i]);
  }
  const R = bottom[3];
  const P = (x: number) => a3 * x ** 3 + a2 * x ** 2 + a1 * x + a0;
  // step i (1..3): product appears at 0.6 + (i−1)·STEP, sum at +STEP/2
  const prodShown = (i: number) => anim.t >= 0.6 + (i - 1) * STEP;
  const sumShown = (i: number) => (i === 0 ? anim.t >= 0.2 : anim.t >= 0.6 + (i - 1) * STEP + STEP / 2);
  const done = sumShown(3);
  const colX = (i: number) => 190 + i * 90;
  const yTop = 60, yMid = 110, yBot = 170;
  const polyText = (cs: number[], deg: number) => {
    const out: string[] = [];
    cs.forEach((cv, i) => {
      const p = deg - i;
      if (cv === 0) return;
      const mag = Math.abs(cv);
      const body = p === 0 ? fmt(mag) : `${mag === 1 ? '' : fmt(mag)}${p === 1 ? 'x' : `x${p === 2 ? '²' : '³'}`}`;
      out.push(out.length === 0 ? `${cv < 0 ? '−' : ''}${body}` : `${cv < 0 ? '−' : '+'} ${body}`);
    });
    return out.length ? out.join(' ') : '0';
  };
  const divisor = r === 0 ? 'x' : `x ${r > 0 ? '−' : '+'} ${fmt(Math.abs(r))}`;
  // which column the animated arrow points at now
  const active = [1, 2, 3].find((i) => prodShown(i) && !sumShown(i)) ?? 0;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'การหารสังเคราะห์: ดึงลง → คูณด้วย r → บวก ทำซ้ำ ตัวสุดท้ายคือเศษ', en: 'Synthetic division: bring down → multiply by r → add, repeat; the last number is the remainder' }}
      anim={anim}
      controls={
        <>
          <Slider label="x³" value={a3} min={-5} max={5} onChange={setA3} />
          <Slider label="x²" value={a2} min={-12} max={12} onChange={setA2} />
          <Slider label="x" value={a1} min={-12} max={12} onChange={setA1} />
          <Slider label={th ? 'ค่าคงที่' : 'constant'} value={a0} min={-12} max={12} onChange={setA0} />
          <Slider label={th ? `หารด้วย x − r เลือก r` : 'Divide by x − r, r ='} value={r} min={-4} max={4} onChange={setR} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'P(x)', value: polyText(co, 3) },
            { label: th ? 'ตัวหาร' : 'divisor', value: divisor },
            { label: th ? 'ผลหาร' : 'quotient', value: done ? polyText(bottom.slice(0, 3), 2) : '…', strong: true, color: C.accent },
            { label: th ? 'เศษ' : 'remainder', value: done ? num(R) : '…', strong: true, color: C.warm },
            { label: `P(${num(r)})`, value: done ? `${num(P(r))} ${P(r) === R ? '= ' + (th ? 'เศษ ✓' : 'remainder ✓') : ''}` : '…' },
            { label: th ? 'ตัวประกอบ?' : 'factor?', value: done ? (R === 0 ? (th ? `ใช่ (${divisor}) เป็นตัวประกอบ` : `yes, (${divisor}) is a factor`) : th ? 'ไม่ใช่ (เศษ ≠ 0)' : 'no (remainder ≠ 0)') : '…', color: R === 0 ? C.green : C.dim },
          ]}
        />
      }
    >
      <Stage w={560} h={250} label={th ? 'ตารางการหารสังเคราะห์' : 'Synthetic division table'}>
        {/* r box and the L-shaped bars */}
        <rect x={100} y={yTop - 24} width={50} height={36} rx={6} fill={C.paper} stroke={C.violet} strokeWidth={2} />
        <Label x={125} y={yTop} anchor="middle" size={18} weight={700} color={C.violet}>
          {num(r)}
        </Label>
        <line x1={160} y1={yTop - 30} x2={160} y2={yMid + 18} stroke={C.ink} strokeWidth={2} />
        <line x1={160} y1={yMid + 22} x2={colX(3) + 40} y2={yMid + 22} stroke={C.ink} strokeWidth={2} />
        {co.map((cv, i) => (
          <Label key={`c${i}`} x={colX(i)} y={yTop} anchor="middle" size={18} weight={700} color={C.ink}>
            {num(cv)}
          </Label>
        ))}
        {[1, 2, 3].map((i) =>
          prodShown(i) ? (
            <Label key={`m${i}`} x={colX(i)} y={yMid} anchor="middle" size={16} weight={600} color={C.violet}>
              {num(mid[i])}
            </Label>
          ) : null,
        )}
        {[0, 1, 2, 3].map((i) =>
          sumShown(i) ? (
            <g key={`b${i}`}>
              {i === 3 && <rect x={colX(3) - 30} y={yBot - 24} width={60} height={34} rx={8} fill={C.warm} opacity={0.15} stroke={C.warm} strokeWidth={2} />}
              <Label x={colX(i)} y={yBot} anchor="middle" size={18} weight={700} color={i === 3 ? C.warm : C.accent}>
                {num(bottom[i])}
              </Label>
            </g>
          ) : null,
        )}
        {active > 0 && (
          <g>
            <line x1={colX(active - 1) + 14} y1={yBot - 18} x2={colX(active) - 14} y2={yMid + 6} stroke={C.violet} strokeWidth={2} strokeDasharray="4 3" />
            <Label x={(colX(active - 1) + colX(active)) / 2 - 6} y={yMid + 40} size={11} weight={600} color={C.violet}>
              {`× ${num(r)}`}
            </Label>
          </g>
        )}
        <Label x={8} y={yTop + 4} size={11} color={C.dim}>
          {th ? 'สัมประสิทธิ์' : 'coefficients'}
        </Label>
        <Label x={8} y={yBot} size={11} color={C.dim}>
          {th ? 'ผลบวก' : 'sums'}
        </Label>
        <Label x={colX(1)} y={225} anchor="middle" size={12} color={C.accent}>
          {th ? 'ผลหาร (กำลังลดลง 1)' : 'quotient (one degree lower)'}
        </Label>
        <Label x={colX(3)} y={225} anchor="middle" size={12} color={C.warm}>
          {th ? 'เศษ' : 'remainder'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 4. Complex plane: the i-power cycle and the conjugate ──────────────────

function ComplexFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [mode, setMode] = useState<'powers' | 'conj'>(params?.mode === 1 ? 'conj' : 'powers');
  const [n, setN] = useState(params?.n ?? 7);
  const [re, setRe] = useState(params?.re ?? 3);
  const [im, setIm] = useState(params?.im ?? 2);
  const anim = useAnim({ duration: 3 });
  useReplay(anim.reset, [mode, n, re, im]);
  const cx = 280, cy = 160, s = 26; // 1 unit = 26 px, window ±5
  const P = (x: number, y: number) => ({ x: cx + x * s, y: cy - y * s });
  const p = ease(anim.t / 2.4);
  const axes = (
    <g>
      {Array.from({ length: 11 }, (_, i) => i - 5).map((v) => (
        <g key={v}>
          <line x1={P(v, -5).x} y1={P(v, -5).y} x2={P(v, 5).x} y2={P(v, 5).y} stroke={C.grid} />
          <line x1={P(-5, v).x} y1={P(-5, v).y} x2={P(5, v).x} y2={P(5, v).y} stroke={C.grid} />
        </g>
      ))}
      <line x1={P(-5.3, 0).x} y1={cy} x2={P(5.3, 0).x} y2={cy} stroke={C.dim} strokeWidth={1.5} />
      <line x1={cx} y1={P(0, 5.3).y} x2={cx} y2={P(0, -5.3).y} stroke={C.dim} strokeWidth={1.5} />
      <Label x={P(5.3, 0).x + 4} y={cy + 4} size={11} color={C.dim}>
        {th ? 'จริง' : 'Re'}
      </Label>
      <Label x={cx + 6} y={P(0, 5.3).y + 4} size={11} color={C.dim}>
        {th ? 'จินตภาพ' : 'Im'}
      </Label>
    </g>
  );
  const VAL = ['1', 'i', '−1', '−i'];
  let body: ReactElement;
  let rows: { label: string; value: ReactNode; strong?: boolean; color?: string }[];
  if (mode === 'powers') {
    const R = 4; // unit circle drawn with radius 4 units so it reads well
    const ang = p * n * (Math.PI / 2);
    const tip = P(R * Math.cos(ang), R * Math.sin(ang));
    const rem = ((n % 4) + 4) % 4;
    const marks = [0, 1, 2, 3].map((k) => ({ k, ...P(R * Math.cos((k * Math.PI) / 2), R * Math.sin((k * Math.PI) / 2)) }));
    body = (
      <g>
        <circle cx={cx} cy={cy} r={R * s} fill="none" stroke={C.faint} strokeWidth={2} />
        {marks.map((mk) => (
          <g key={mk.k}>
            <circle cx={mk.x} cy={mk.y} r={7} fill={anim.t >= 2.4 && mk.k === rem ? C.warm : C.paper} stroke={C.accent} strokeWidth={2} />
            <Label x={mk.x + (mk.k === 2 ? -14 : 12)} y={mk.y + (mk.k === 1 ? -10 : mk.k === 3 ? 20 : -8)} size={13} weight={700} color={C.accent} anchor={mk.k === 2 ? 'end' : 'start'}>
              {`${VAL[mk.k]} = ${['i⁰, i⁴, i⁸ …', 'i¹, i⁵, i⁹ …', 'i², i⁶ …', 'i³, i⁷ …'][mk.k]}`}
            </Label>
          </g>
        ))}
        <line x1={cx} y1={cy} x2={tip.x} y2={tip.y} stroke={C.warm} strokeWidth={3} strokeLinecap="round" />
        <circle cx={tip.x} cy={tip.y} r={5} fill={C.warm} />
        <Label x={20} y={300} size={12} color={C.dim}>
          {th ? 'คูณด้วย i หนึ่งครั้ง = หมุน 90° ทวนเข็ม ครบ 4 ครั้ง = กลับที่เดิม' : 'Each factor of i turns 90° anticlockwise; four turns bring you home'}
        </Label>
      </g>
    );
    rows = [
      { label: 'n', value: String(n) },
      { label: th ? 'n ÷ 4 เหลือเศษ' : 'n mod 4', value: `${n} = 4·${Math.floor(n / 4)} + ${rem}` },
      { label: `i^${n}`, value: htmlText(`= i^${rem} = ${VAL[rem]}`), strong: true, color: C.warm },
      { label: th ? 'มุมที่หมุน' : 'turned', value: `${n} × 90° = ${n * 90}°` },
    ];
  } else {
    const z = P(re, im);
    const zb = P(re, lerp(im, -im, ease(anim.t / 1.2)));
    const q = ease((anim.t - 1.3) / 1.1);
    // i·z = −im + re·i: rotate z by q·90°
    const ang = q * (Math.PI / 2);
    const iz = P(re * Math.cos(ang) - im * Math.sin(ang), re * Math.sin(ang) + im * Math.cos(ang));
    body = (
      <g>
        <line x1={cx} y1={cy} x2={z.x} y2={z.y} stroke={C.accent} strokeWidth={2.5} />
        <circle cx={z.x} cy={z.y} r={6} fill={C.accent} />
        <Label x={z.x + 8} y={z.y - 8} size={13} weight={700} color={C.accent}>
          {`z = ${num(re)} ${im < 0 ? '−' : '+'} ${fmt(Math.abs(im))}i`}
        </Label>
        <line x1={z.x} y1={z.y} x2={zb.x} y2={zb.y} stroke={C.faint} strokeDasharray="4 4" />
        <circle cx={zb.x} cy={zb.y} r={6} fill={C.warm} />
        {anim.t >= 1.2 && (
          <Label x={zb.x + 8} y={zb.y + 16} size={13} weight={700} color={C.warm}>
            {`z̄ = ${num(re)} ${im > 0 ? '−' : '+'} ${fmt(Math.abs(im))}i`}
          </Label>
        )}
        {anim.t >= 1.3 && (
          <g>
            <line x1={cx} y1={cy} x2={iz.x} y2={iz.y} stroke={C.violet} strokeWidth={2} strokeDasharray="6 4" />
            <circle cx={iz.x} cy={iz.y} r={5} fill={C.violet} />
            {q > 0.95 && (
              <Label x={iz.x + (iz.x < cx ? -8 : 8)} y={iz.y - 8} size={12} weight={700} color={C.violet} anchor={iz.x < cx ? 'end' : 'start'}>
                {`i·z = ${num(-im)} ${re < 0 ? '−' : '+'} ${fmt(Math.abs(re))}i`}
              </Label>
            )}
          </g>
        )}
        <Label x={20} y={300} size={12} color={C.dim}>
          {th ? 'สังยุค = สะท้อนข้ามแกนจริง · คูณ i = หมุน 90°' : 'Conjugate = mirror in the real axis · times i = turn 90°'}
        </Label>
      </g>
    );
    rows = [
      { label: 'z', value: `${num(re)} ${im < 0 ? '−' : '+'} ${fmt(Math.abs(im))}i` },
      { label: th ? 'สังยุค z̄' : 'conjugate z̄', value: `${num(re)} ${im > 0 ? '−' : '+'} ${fmt(Math.abs(im))}i`, color: C.warm },
      { label: 'z · z̄ = a² + b²', value: `${fmt(re * re)} + ${fmt(im * im)} = ${fmt(re * re + im * im)}`, strong: true, color: C.green },
      { label: 'i · z', value: `${num(-im)} ${re < 0 ? '−' : '+'} ${fmt(Math.abs(re))}i`, color: C.violet },
    ];
  }
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ระนาบเชิงซ้อน: วงจรกำลังของ i และสังยุค', en: 'The complex plane: the cycle of powers of i and the conjugate' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'โหมด' : 'Mode'}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'powers', label: th ? 'กำลังของ i' : 'Powers of i' },
              { value: 'conj', label: th ? 'z และสังยุค' : 'z and its conjugate' },
            ]}
          />
          {mode === 'powers' ? (
            <Slider label={th ? 'เลขชี้กำลัง n' : 'Exponent n'} value={n} min={0} max={24} onChange={setN} />
          ) : (
            <>
              <Slider label={th ? 'ส่วนจริง a' : 'Real part a'} value={re} min={-4} max={4} onChange={setRe} />
              <Slider label={th ? 'ส่วนจินตภาพ b' : 'Imaginary part b'} value={im} min={-4} max={4} onChange={setIm} />
            </>
          )}
        </>
      }
      readout={<Readout rows={rows} />}
    >
      <Stage w={560} h={315} label={th ? 'ระนาบเชิงซ้อน' : 'Complex plane'}>
        {axes}
        {body}
      </Stage>
    </FigureFrame>
  );
}

// ── 5. Absolute value graphs: shifting the V and reflecting |f(x)| ─────────

function AbsGraphFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const clip = 'ma3' + useId().replace(/:/g, '');
  const [mode, setMode] = useState<'shift' | 'reflect'>(params?.mode === 1 ? 'reflect' : 'shift');
  const [h, setH] = useState(params?.h ?? 2);
  const [k, setK] = useState(params?.k ?? -1);
  const [r, setR] = useState(params?.r ?? 3);
  const [m, setM] = useState(params?.m ?? 2);
  const [q, setQ] = useState(params?.q ?? -3);
  const anim = useAnim({ duration: 2.6 });
  useReplay(anim.reset, [mode, h, k, r, m, q]);
  const X0 = -8, X1 = 8, Y0 = -6, Y1 = 10;
  const L = 40, T = 14, W = 480, H = 280;
  const { px, py } = plot(X0, X1, Y0, Y1, L, T, W, H);
  const path = (fn: (x: number) => number) => {
    const out: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const x = X0 + ((X1 - X0) * i) / 160;
      out.push(`${i === 0 ? 'M' : 'L'} ${px(x).toFixed(1)} ${py(clamp(fn(x), Y0 - 4, Y1 + 4)).toFixed(1)}`);
    }
    return out.join(' ');
  };
  const p = ease(anim.t / 1.6);
  let content: ReactElement;
  let rows: { label: string; value: ReactNode; strong?: boolean; color?: string }[];
  if (mode === 'shift') {
    const d = r - k;
    const sols = d > 0 ? [h - d, h + d] : d === 0 ? [h] : [];
    // the V slides from the origin to (h, k)
    const hh = lerp(0, h, p), kk = lerp(0, k, p);
    content = (
      <g>
        <path d={path((x) => Math.abs(x))} fill="none" stroke={C.faint} strokeWidth={2} strokeDasharray="6 5" />
        <path d={path((x) => Math.abs(x - hh) + kk)} fill="none" stroke={C.accent} strokeWidth={3} />
        <line x1={L} y1={py(r)} x2={L + W} y2={py(r)} stroke={C.warm} strokeWidth={2} strokeDasharray="7 5" />
        <circle cx={px(hh)} cy={py(kk)} r={6} fill={C.violet} />
        {anim.t >= 1.7 && sols.map((x, i) => (x >= X0 && x <= X1 ? <circle key={i} cx={px(x)} cy={py(r)} r={6} fill={C.green} stroke={C.paper} strokeWidth={2} /> : null))}
        {anim.t >= 1.7 && d > 0 && h - d >= X0 && h + d <= X1 && (
          <g>
            <line x1={px(h - d)} y1={py(r) - 14} x2={px(h + d)} y2={py(r) - 14} stroke={C.green} strokeWidth={1.5} />
            <Label x={px(h)} y={py(r) - 19} anchor="middle" size={11} weight={600} color={C.green}>
              {th ? `ห่างจาก ${num(h)} ข้างละ ${fmt(d)}` : `${fmt(d)} each side of ${num(h)}`}
            </Label>
          </g>
        )}
        <Label x={clamp(px(h) + 10, L + 4, L + W - 70)} y={clamp(py(k) + 18, T + 14, T + H - 6)} size={12} weight={700} color={C.violet}>
          {`(${num(h)}, ${num(k)})`}
        </Label>
      </g>
    );
    rows = [
      { label: 'y =', value: `|${h === 0 ? 'x' : `x ${h > 0 ? '−' : '+'} ${fmt(Math.abs(h))}`}| ${k === 0 ? '' : signed(k)}` },
      { label: th ? 'จุดยอด' : 'vertex', value: `(${num(h)}, ${num(k)})`, strong: true, color: C.violet },
      { label: th ? `แก้ |x − h| + k = ${num(r)}` : `solve |x − h| + k = ${num(r)}`, value: `|x ${h >= 0 ? '−' : '+'} ${fmt(Math.abs(h))}| = ${num(d)}` },
      {
        label: th ? 'คำตอบ' : 'solutions',
        value: d > 0 ? `x = ${num(h)} ± ${fmt(d)} → ${sols.map((s) => num(s)).join(', ')}` : d === 0 ? `x = ${num(h)}` : th ? 'ไม่มี (ค่าสัมบูรณ์ติดลบไม่ได้)' : 'none (|…| is never negative)',
        strong: true,
        color: d >= 0 ? C.green : C.red,
      },
    ];
  } else {
    const f = (x: number) => m * x + q;
    content = (
      <g>
        <path d={path(f)} fill="none" stroke={C.faint} strokeWidth={2} strokeDasharray="6 5" />
        <path d={path((x) => lerp(f(x), Math.abs(f(x)), p))} fill="none" stroke={C.accent} strokeWidth={3} />
        {m !== 0 && -q / m >= X0 && -q / m <= X1 && <circle cx={px(-q / m)} cy={py(0)} r={6} fill={C.violet} />}
        {anim.t >= 1.7 && Math.abs(q) <= Y1 && <circle cx={px(0)} cy={py(Math.abs(q))} r={5} fill={C.green} stroke={C.paper} strokeWidth={2} />}
        <Label x={L + 8} y={T + 18} size={12} weight={600} color={C.dim}>
          {th ? 'เส้นประ: y = f(x) · เส้นทึบ: y = |f(x)|' : 'dashed: y = f(x) · solid: y = |f(x)|'}
        </Label>
      </g>
    );
    const fx = `${m === 1 ? '' : m === -1 ? '−' : num(m)}x ${q === 0 ? '' : signed(q)}`;
    rows = [
      { label: 'f(x) =', value: m === 0 ? num(q) : fx },
      { label: 'y = |f(x)|', value: m === 0 ? `|${num(q)}| = ${fmt(Math.abs(q))}` : `|${fx}|`, strong: true, color: C.accent },
      { label: th ? 'จุดหักมุม (f = 0)' : 'corner (f = 0)', value: m !== 0 ? `x = ${num(-q / m)}` : '—', color: C.violet },
      { label: th ? 'ตัดแกน y' : 'y-intercept', value: `|${num(q)}| = ${fmt(Math.abs(q))}`, color: C.green },
    ];
  }
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กราฟค่าสัมบูรณ์: เลื่อนตัว V และสะท้อนส่วนที่ติดลบขึ้น', en: 'Absolute value graphs: shift the V, and flip the negative part up' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'โหมด' : 'Mode'}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'shift', label: th ? 'y = |x − h| + k' : 'y = |x − h| + k' },
              { value: 'reflect', label: th ? 'y = |f(x)|' : 'y = |f(x)|' },
            ]}
          />
          {mode === 'shift' ? (
            <>
              <Slider label={th ? 'เลื่อนขวา h' : 'Shift right h'} value={h} min={-5} max={5} onChange={setH} />
              <Slider label={th ? 'เลื่อนขึ้น k' : 'Shift up k'} value={k} min={-5} max={5} onChange={setK} />
              <Slider label={th ? 'เส้นตรง y = r' : 'Line y = r'} value={r} min={-5} max={8} onChange={setR} />
            </>
          ) : (
            <>
              <Slider label={th ? 'ความชัน m' : 'Slope m'} value={m} min={-3} max={3} step={0.5} digits={1} onChange={setM} />
              <Slider label={th ? 'ตัดแกน y ที่ q' : 'y-intercept q'} value={q} min={-6} max={6} onChange={setQ} />
            </>
          )}
        </>
      }
      readout={<Readout rows={rows} />}
    >
      <Stage w={560} h={310} label={th ? 'กราฟค่าสัมบูรณ์' : 'Absolute value graph'}>
        <Grid x0={X0} x1={X1} y0={Y0} y1={Y1} left={L} top={T} w={W} h={H} step={2} />
        <clipPath id={clip}>
          <rect x={L} y={T} width={W} height={H} />
        </clipPath>
        <g clipPath={`url(#${clip})`}>{content}</g>
      </Stage>
    </FigureFrame>
  );
}

export const mathAlg3Figures: Record<string, ComponentType<FigureProps>> = {
  'ma3-parabola': QuadraticFigure,
  'ma3-square': CompleteSquareFigure,
  'ma3-synthetic': SyntheticFigure,
  'ma3-complex': ComplexFigure,
  'ma3-absgraph': AbsGraphFigure,
};
