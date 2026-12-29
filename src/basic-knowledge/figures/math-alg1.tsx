import { useEffect, useId, useState } from 'react';
import type { ComponentType, ReactElement } from 'react';
import type { FigureProps } from '../types';
import { Axes, C, FigureFrame, Label, Readout, Slider, Stage, Toggle, fmt, useAnim } from './kit';
import { htmlText } from '../math';

// Figures for Tang Algebra I (College Panda ch. 1–9), ids start with ma1-.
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

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const sup = (n: number) =>
  String(n)
    .split('')
    .map((c) => SUP[c] ?? c)
    .join('');

/** a to an integer power, written as a whole number or as 1/aᵏ. */
const powText = (a: number, e: number) => (e >= 0 ? fmt(Math.pow(a, e), 0) : `1/${fmt(Math.pow(a, -e), 0)}`);

/** Signed term: "+ 3", "− 4". */
const signed = (v: number, digits = 2) => (v < 0 ? `− ${fmt(-v, digits)}` : `+ ${fmt(v, digits)}`);

// ── 1. Exponent rules as tiles ──────────────────────────────────────────────

function ExponentFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [rule, setRule] = useState<'product' | 'quotient' | 'power'>('product');
  const [a, setA] = useState(params?.a ?? 2);
  const [m, setM] = useState(params?.m ?? 3);
  const [n, setN] = useState(params?.n ?? 4);
  const anim = useAnim({ duration: 2.6 });
  useReplay(anim.reset, [rule, a, m, n]);
  const p = ease(anim.t / 2.2);
  const S = 34;
  const tile = (key: string, x: number, y: number, color: string, opacity = 1, strike = false) => (
    <g key={key} opacity={opacity}>
      <rect x={x} y={y} width={S - 4} height={S - 4} rx={6} fill={color} />
      <Label x={x + (S - 4) / 2} y={y + S / 2 + 2} anchor="middle" size={14} weight={700} color={C.paper}>
        {a}
      </Label>
      {strike && <line x1={x - 2} y1={y + S - 4} x2={x + S - 2} y2={y - 2} stroke={C.red} strokeWidth={3} />}
    </g>
  );

  let tiles: ReactElement[] = [];
  let resultExp = 0;
  let general = '';
  let caption = '';
  if (rule === 'product') {
    resultExp = m + n;
    general = 'aᵐ · aⁿ = aᵐ⁺ⁿ';
    const x0 = 280 - ((m + n) * S) / 2;
    for (let i = 0; i < m; i++) tiles.push(tile(`m${i}`, lerp(40 + i * S, x0 + i * S, p), lerp(40, 150, p), C.accent));
    for (let i = 0; i < n; i++) tiles.push(tile(`n${i}`, lerp(300 + i * S * 0.7, x0 + (m + i) * S, p), lerp(40, 150, p), C.warm));
    caption = th ? `${m} ตัว + ${n} ตัว = ${m + n} ตัว` : `${m} copies + ${n} copies = ${m + n} copies`;
  } else if (rule === 'quotient') {
    resultExp = m - n;
    general = 'aᵐ / aⁿ = aᵐ⁻ⁿ';
    const k = Math.min(m, n);
    const xm = 280 - (m * S) / 2;
    const xn = 280 - (n * S) / 2;
    for (let i = 0; i < m; i++) tiles.push(tile(`m${i}`, xm + i * S, 52, C.accent, i < k ? 1 - 0.75 * p : 1, i < k && p > 0.4));
    for (let i = 0; i < n; i++) tiles.push(tile(`n${i}`, xn + i * S, 128, C.warm, i < k ? 1 - 0.75 * p : 1, i < k && p > 0.4));
    tiles.push(<line key="bar" x1={110} y1={110} x2={450} y2={110} stroke={C.ink} strokeWidth={2.5} />);
    caption =
      m >= n
        ? th
          ? `ตัดคู่บน-ล่างทิ้ง ${k} คู่ เหลือข้างบน ${m - n} ตัว`
          : `Cancel ${k} top–bottom pairs: ${m - n} left on top`
        : th
          ? `ตัดคู่ทิ้ง ${k} คู่ เหลือข้างล่าง ${n - m} ตัว → เลขชี้กำลังติดลบ`
          : `Cancel ${k} pairs: ${n - m} left on the bottom → a negative exponent`;
  } else {
    resultExp = m * n;
    general = '(aᵐ)ⁿ = aᵐⁿ';
    const rows = Math.max(1, n);
    const x0 = 280 - (m * S) / 2;
    // centred a little above the caption so 6 rows still clear it (bottom ≤ 198)
    const top = 112 - (rows * (S - 6)) / 2;
    for (let r = 0; r < n; r++) {
      const show = clamp(p * n - r, 0, 1);
      for (let i = 0; i < m; i++) tiles.push(tile(`r${r}c${i}`, x0 + i * S, top + r * (S - 6) + (1 - show) * 20, r % 2 ? C.teal : C.accent, show));
    }
    caption = th ? `${n} แถว แถวละ ${m} ตัว = ${m * n} ตัว` : `${n} rows of ${m} = ${m * n} copies`;
  }
  if (rule === 'power' && (m === 0 || n === 0)) tiles = [];

  const lhs =
    rule === 'product' ? `${a}${sup(m)} · ${a}${sup(n)}` : rule === 'quotient' ? `${a}${sup(m)} / ${a}${sup(n)}` : `(${a}${sup(m)})${sup(n)}`;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กฎเลขยกกำลัง: นับจำนวนตัวคูณ แล้วกฎจะออกมาเอง', en: 'Exponent laws: count the factors and the rule writes itself' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'กฎ' : 'Rule'}
            value={rule}
            onChange={setRule}
            options={[
              { value: 'product', label: th ? 'คูณ' : 'Multiply' },
              { value: 'quotient', label: th ? 'หาร' : 'Divide' },
              { value: 'power', label: th ? 'ยกกำลังซ้อน' : 'Power of a power' },
            ]}
          />
          <Slider label={th ? 'ฐาน a' : 'Base a'} value={a} min={2} max={5} onChange={setA} />
          <Slider label="m" value={m} min={0} max={6} onChange={setM} />
          <Slider label="n" value={n} min={0} max={6} onChange={setN} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'กฎ' : 'law', value: general },
            { label: lhs, value: `${a}${sup(resultExp)}`, strong: true, color: C.accent },
            { label: '=', value: powText(a, resultExp), strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={230} label={th ? 'ตัวคูณของเลขยกกำลัง' : 'Factors of a power'}>
        {tiles}
        <Label x={280} y={214} anchor="middle" size={13} weight={600} color={C.dim}>
          {caption}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 2. Successive percent changes multiply ─────────────────────────────────

function PercentChainFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const start = params?.start ?? 100;
  const [c1, setC1] = useState(params?.c1 ?? 50);
  const [c2, setC2] = useState(params?.c2 ?? -40);
  const [c3, setC3] = useState(params?.c3 ?? 10);
  const anim = useAnim({ duration: 4 });
  useReplay(anim.reset, [c1, c2, c3]);
  const changes = [c1, c2, c3];
  const values = [start];
  for (const c of changes) values.push(values[values.length - 1] * (1 + c / 100));
  const mult = values[3] / start;
  const net = (mult - 1) * 100;
  const naive = c1 + c2 + c3;
  const top = Math.max(...values) * 1.15;
  const barX = (i: number) => 60 + i * 125;
  const barH = (v: number) => (v / top) * 200;
  const stepP = (i: number) => (i === 0 ? 1 : clamp(anim.t - (i - 1) * 1.1, 0, 1));
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'เปลี่ยนเป็นร้อยละหลายครั้ง = คูณตัวคูณต่อกัน ไม่ใช่บวกร้อยละ', en: 'Successive percent changes multiply; they never just add' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ครั้งที่ 1' : 'Change 1'} value={c1} min={-50} max={50} step={5} unit="%" onChange={setC1} />
          <Slider label={th ? 'ครั้งที่ 2' : 'Change 2'} value={c2} min={-50} max={50} step={5} unit="%" onChange={setC2} />
          <Slider label={th ? 'ครั้งที่ 3' : 'Change 3'} value={c3} min={-50} max={50} step={5} unit="%" onChange={setC3} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'ตัวคูณ' : 'multipliers', value: changes.map((c) => fmt(1 + c / 100, 2)).join(' × ') },
            { label: '=', value: fmt(mult, 4), strong: true, color: C.accent },
            { label: th ? 'เปลี่ยนจริง' : 'real change', value: `${net >= 0 ? '+' : ''}${fmt(net, 2)}%`, strong: true, color: net >= 0 ? C.green : C.red },
            {
              // with a single non-zero change the two agree, so only call it wrong when it differs
              label: Math.abs(naive - net) > 0.005 ? (th ? 'บวก % ตรง ๆ (ผิด)' : 'adding % (wrong)') : th ? 'บวก % ตรง ๆ' : 'adding %',
              value: `${naive >= 0 ? '+' : ''}${naive}%`,
              color: C.dim,
            },
          ]}
        />
      }
    >
      <Stage w={560} h={270} label={th ? 'ราคาหลังเปลี่ยนแต่ละครั้ง' : 'Price after each change'}>
        <line x1={40} y1={240} x2={540} y2={240} stroke={C.dim} strokeWidth={1.5} />
        <line x1={40} y1={240 - barH(start)} x2={540} y2={240 - barH(start)} stroke={C.faint} strokeDasharray="4 4" />
        {values.map((v, i) => {
          const sp = ease(stepP(i));
          const shown = i === 0 ? v : lerp(values[i - 1], v, sp);
          const h = barH(shown);
          return (
            <g key={i} opacity={i === 0 ? 1 : clamp(stepP(i) * 3, 0, 1)}>
              <rect x={barX(i)} y={240 - h} width={70} height={h} rx={6} fill={i === 0 ? C.faint : i === 3 ? C.accent : C.teal} />
              <Label x={barX(i) + 35} y={232 - h} anchor="middle" size={13} weight={700}>
                {fmt(shown, 1)}
              </Label>
              <Label x={barX(i) + 35} y={258} anchor="middle" size={11} color={C.dim}>
                {i === 0 ? (th ? 'เริ่ม' : 'start') : `${changes[i - 1] >= 0 ? '+' : ''}${changes[i - 1]}% (×${fmt(1 + changes[i - 1] / 100, 2)})`}
              </Label>
            </g>
          );
        })}
      </Stage>
    </FigureFrame>
  );
}

// ── 3. Linear vs exponential: equal differences vs equal ratios ────────────

function GrowthRaceFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [a, setA] = useState(params?.a ?? 50);
  const [d, setD] = useState(params?.d ?? 10);
  const [r, setR] = useState(params?.r ?? 15);
  const anim = useAnim({ duration: 3.5 });
  useReplay(anim.reset, [a, d, r]);
  const T = 10;
  const lin = (t: number) => a + d * t;
  const ex = (t: number) => a * Math.pow(1 + r / 100, t);
  const vals = Array.from({ length: T + 1 }, (_, t) => [lin(t), ex(t)]).flat();
  const hi = Math.max(...vals, a) * 1.08;
  const lo = Math.min(0, ...vals);
  const px = (t: number) => 60 + (t / T) * 300;
  const py = (v: number) => 250 - ((v - lo) / (hi - lo)) * 220;
  const tNow = T * clamp(anim.t / 3, 0, 1);
  const path = (fn: (t: number) => number) => {
    const s: string[] = [];
    for (let i = 0; i <= 50; i++) {
      const t = (tNow * i) / 50;
      s.push(`${i ? 'L' : 'M'} ${px(t).toFixed(1)} ${py(fn(t)).toFixed(1)}`);
    }
    return s.join(' ');
  };
  const assoc = (v0: number, v1: number) => (v1 > v0 ? (th ? 'สัมพันธ์ทางบวก' : 'positive association') : v1 < v0 ? (th ? 'สัมพันธ์ทางลบ' : 'negative association') : th ? 'คงที่' : 'constant');
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'เชิงเส้นบวกเท่ากันทุกช่วง เลขชี้กำลังคูณเท่ากันทุกช่วง', en: 'Linear adds the same amount each step; exponential multiplies by the same factor' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ค่าเริ่มต้น a' : 'Start a'} value={a} min={10} max={100} step={5} onChange={setA} />
          <Slider label={th ? 'เชิงเส้น: บวกทีละ d' : 'Linear: add d each step'} value={d} min={-10} max={20} onChange={setD} />
          <Slider label={th ? 'เลขชี้กำลัง: เปลี่ยน r% ต่อช่วง' : 'Exponential: change r% each step'} value={r} min={-30} max={30} onChange={setR} unit="%" />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: `y = ${a} ${signed(d, 0)}t`, value: fmt(lin(tNow), 1), color: C.accent },
            { label: `y = ${a}(${fmt(1 + r / 100, 2)})ᵗ`, value: fmt(ex(tNow), 1), color: C.warm, strong: true },
            { label: 't', value: fmt(tNow, 1) },
            { label: th ? 'เชิงเส้น' : 'linear', value: assoc(a, lin(1)), color: C.accent },
            { label: th ? 'เลขชี้กำลัง' : 'exponential', value: assoc(a, ex(1)), color: C.warm },
          ]}
        />
      }
    >
      <Stage w={560} h={290} label={th ? 'กราฟเชิงเส้นกับเลขชี้กำลัง' : 'Linear and exponential graphs'}>
        <Axes x={60} y={30} w={300} h={220} xLabel="t" yLabel="y" />
        {lo < 0 && <line x1={60} y1={py(0)} x2={360} y2={py(0)} stroke={C.dim} strokeDasharray="3 3" />}
        <path d={path(lin)} fill="none" stroke={C.accent} strokeWidth={3} />
        <path d={path(ex)} fill="none" stroke={C.warm} strokeWidth={3} />
        <circle cx={px(tNow)} cy={py(lin(tNow))} r={5} fill={C.accent} />
        <circle cx={px(tNow)} cy={py(ex(tNow))} r={5} fill={C.warm} />
        <Label x={60} y={272} anchor="middle" size={11} color={C.dim}>0</Label>
        <Label x={360} y={272} anchor="middle" size={11} color={C.dim}>{T}</Label>
        <Label x={380} y={40} size={12} weight={700}>t</Label>
        <Label x={410} y={40} size={12} weight={700} color={C.accent}>{th ? 'ผลต่าง' : 'diff.'}</Label>
        <Label x={480} y={40} size={12} weight={700} color={C.warm}>{th ? 'อัตราส่วน' : 'ratio'}</Label>
        {[0, 1, 2, 3, 4, 5].map((t) => (
          <g key={t} opacity={tNow >= t ? 1 : 0.25}>
            <Label x={380} y={66 + t * 30} size={12}>{t}</Label>
            <Label x={410} y={66 + t * 30} size={12} color={C.accent}>{t === 0 ? fmt(lin(0), 0) : signed(lin(t) - lin(t - 1), 1)}</Label>
            <Label x={480} y={66 + t * 30} size={12} color={C.warm}>{t === 0 ? fmt(ex(0), 0) : `×${fmt(ex(t) / ex(t - 1), 2)}`}</Label>
          </g>
        ))}
      </Stage>
    </FigureFrame>
  );
}

// ── 4. Proportion: scale one length and watch the formula ──────────────────

function ScaleFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [shape, setShape] = useState<'square' | 'circle' | 'cube' | 'inverse'>('square');
  const [k, setK] = useState(params?.k ?? 1.5);
  const anim = useAnim({ duration: 2 });
  useReplay(anim.reset, [shape, k]);
  const kk = lerp(1, k, ease(anim.t / 1.6));
  const power = shape === 'cube' ? 3 : shape === 'inverse' ? -2 : 2;
  const factor = Math.pow(k, power);
  const change = (factor - 1) * 100;
  const base = 52;
  const ox = 150;
  const oy = 245;
  const label =
    shape === 'square'
      ? th ? 'พื้นที่สี่เหลี่ยมจัตุรัส A = s²' : 'Square area A = s²'
      : shape === 'circle'
        ? th ? 'พื้นที่วงกลม A = πr²' : 'Circle area A = πr²'
        : shape === 'cube'
          ? th ? 'ปริมาตรลูกบาศก์ V = s³' : 'Cube volume V = s³'
          : th ? 'แรงแปรผกผันกำลังสอง F = k/d²' : 'Inverse square F = k/d²';
  let drawing: ReactElement;
  if (shape === 'square') {
    drawing = (
      <g>
        <rect x={ox} y={oy - base * kk} width={base * kk} height={base * kk} fill={C.accent} opacity={0.25} stroke={C.accent} strokeWidth={2} />
        <rect x={ox} y={oy - base} width={base} height={base} fill="none" stroke={C.ink} strokeDasharray="5 4" strokeWidth={2} />
      </g>
    );
  } else if (shape === 'circle') {
    drawing = (
      <g>
        <circle cx={ox + 80} cy={oy - 85} r={(base / 1.6) * kk} fill={C.accent} opacity={0.25} stroke={C.accent} strokeWidth={2} />
        <circle cx={ox + 80} cy={oy - 85} r={base / 1.6} fill="none" stroke={C.ink} strokeDasharray="5 4" strokeWidth={2} />
        <line x1={ox + 80} y1={oy - 85} x2={ox + 80 + (base / 1.6) * kk} y2={oy - 85} stroke={C.warm} strokeWidth={2.5} />
        <Label x={ox + 84} y={oy - 92} size={12} color={C.warm} weight={700}>{`${fmt(kk, 2)}r`}</Label>
      </g>
    );
  } else if (shape === 'cube') {
    const s = 46 * kk;
    const dx = s * 0.45;
    const cube = (sz: number, ddx: number, fill: string, dash?: boolean) => (
      <g fill={fill} stroke={dash ? C.ink : C.accent} strokeWidth={2} strokeDasharray={dash ? '5 4' : undefined} fillOpacity={dash ? 0 : 0.25}>
        <rect x={ox} y={oy - sz} width={sz} height={sz} />
        <path d={`M ${ox} ${oy - sz} L ${ox + ddx} ${oy - sz - ddx} L ${ox + sz + ddx} ${oy - sz - ddx} L ${ox + sz} ${oy - sz} Z`} />
        <path d={`M ${ox + sz} ${oy - sz} L ${ox + sz + ddx} ${oy - sz - ddx} L ${ox + sz + ddx} ${oy - ddx} L ${ox + sz} ${oy} Z`} />
      </g>
    );
    drawing = (
      <g>
        {cube(s, dx, C.accent)}
        {cube(46, 46 * 0.45, 'none', true)}
      </g>
    );
  } else {
    // distance drawn in proportion to k; the force arrow (60 px at k = 1) shrinks as 1/k².
    // Sized so the arrow tip stays left of the legend at x = 380 for every k in 0.5–3.
    const d = 60 * kk;
    const f = Math.min(140, 60 / (kk * kk));
    drawing = (
      <g>
        <circle cx={ox} cy={oy - 90} r={14} fill={C.accent} />
        <circle cx={ox + d} cy={oy - 90} r={14} fill={C.warm} />
        <line x1={ox + 16} y1={oy - 90} x2={ox + d - 16} y2={oy - 90} stroke={C.faint} strokeDasharray="4 4" />
        <path d={`M ${ox + d + 16} ${oy - 90} l ${f} 0`} stroke={C.red} strokeWidth={4} />
        <path d={`M ${ox + d + 16 + f} ${oy - 96} l 8 6 l -8 6 z`} fill={C.red} />
        <Label x={ox + d / 2} y={oy - 108} anchor="middle" size={12} color={C.dim}>{`d × ${fmt(kk, 2)}`}</Label>
        <Label x={ox - 14} y={oy - 50} size={12} color={C.red} weight={700}>{`F × ${fmt(1 / (kk * kk), 3)}`}</Label>
      </g>
    );
  }
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'คูณความยาวด้วย k แล้วดึงตัวเลขออกมาไว้ข้างหน้าสูตรเดิม', en: 'Multiply a length by k, then pull the number out in front of the old formula' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'สูตร' : 'Formula'}
            value={shape}
            onChange={setShape}
            options={[
              { value: 'square', label: th ? 'จัตุรัส' : 'Square' },
              { value: 'circle', label: th ? 'วงกลม' : 'Circle' },
              { value: 'cube', label: th ? 'ลูกบาศก์' : 'Cube' },
              { value: 'inverse', label: '1/d²' },
            ]}
          />
          <Slider label={th ? 'ตัวคูณความยาว k' : 'Length factor k'} value={k} min={0.5} max={3} step={0.05} onChange={setK} digits={2} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'สูตร' : 'formula', value: htmlText(shape === 'inverse' ? 'F_new = F/k²' : shape === 'cube' ? 'V_new = k³V' : 'A_new = k²A') },
            { label: power === -2 ? `1/${fmt(k, 2)}²` : `${fmt(k, 2)}${sup(power)}`, value: fmt(factor, 4), strong: true, color: C.accent },
            { label: th ? 'เปลี่ยน' : 'change', value: `${change >= 0 ? '+' : ''}${fmt(change, 2)}%`, strong: true, color: change >= 0 ? C.green : C.red },
          ]}
        />
      }
    >
      <Stage w={560} h={270} label={label}>
        <Label x={20} y={28} size={14} weight={700}>{label}</Label>
        {drawing}
        <Label x={380} y={120} size={13} color={C.dim}>{th ? 'เส้นประ = เดิม' : 'dashed = original'}</Label>
        <Label x={380} y={145} size={13} color={C.accent} weight={700}>{th ? 'สีฟ้า = ใหม่' : 'blue = new'}</Label>
        <Label x={380} y={180} size={15} weight={700}>{`× ${fmt(Math.pow(kk, power), 3)}`}</Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 5. Unit conversion chain: units cancel like numbers ─────────────────────

type Step = { top: string; bottom: string; f: number };
const CHAINS: Record<'kt' | 'ms' | 'fpm', { from: string; to: string; min: number; max: number; step: number; start: number; steps: Step[] }> = {
  kt: { from: 'NM/h (kt)', to: 'km/h', min: 80, max: 520, step: 10, start: 250, steps: [{ top: '1.852 km', bottom: '1 NM', f: 1.852 }] },
  ms: {
    from: 'm/s',
    to: 'km/h',
    min: 5,
    max: 100,
    step: 5,
    start: 60,
    steps: [
      { top: '3600 s', bottom: '1 h', f: 3600 },
      { top: '1 km', bottom: '1000 m', f: 1 / 1000 },
    ],
  },
  fpm: {
    from: 'ft/min',
    to: 'm/s',
    min: 300,
    max: 3000,
    step: 100,
    start: 1500,
    steps: [
      { top: '0.3048 m', bottom: '1 ft', f: 0.3048 },
      { top: '1 min', bottom: '60 s', f: 1 / 60 },
    ],
  },
};

function UnitChainFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [kind, setKind] = useState<'kt' | 'ms' | 'fpm'>('kt');
  const chain = CHAINS[kind];
  const [v, setV] = useState(params?.v ?? chain.start);
  const anim = useAnim({ duration: 3.2 });
  useReplay(anim.reset, [kind, v]);
  const pick = (k: 'kt' | 'ms' | 'fpm') => {
    setKind(k);
    setV(CHAINS[k].start);
  };
  const result = chain.steps.reduce((acc, s) => acc * s.f, v);
  const cardW = 120;
  const gap = 34;
  const n = chain.steps.length + 1;
  const x0 = 280 - (n * cardW + (n - 1) * gap) / 2;
  const [fromTop, fromBottom] = chain.from.split('/');
  const cards = [{ top: `${fmt(v, 0)} ${fromTop.replace(' (kt)', '')}`, bottom: `1 ${fromBottom.replace(' (kt)', '').replace('h (kt)', 'h')}` }, ...chain.steps];
  const shown = (i: number) => clamp(anim.t * 1.6 - i * 0.8, 0, 1);
  const cancelled = anim.t > n * 0.65;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ตัวคูณแปลงหน่วย: เขียนเป็นเศษส่วนที่มีค่าเท่ากับ 1 แล้วตัดหน่วยทแยง', en: 'Conversion factors: fractions equal to 1, units cancel diagonally' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'โจทย์' : 'Case'}
            value={kind}
            onChange={pick}
            options={[
              { value: 'kt', label: th ? 'นอต → km/h' : 'knots → km/h' },
              { value: 'ms', label: 'm/s → km/h' },
              { value: 'fpm', label: th ? 'ft/min → m/s (อัตราไต่)' : 'ft/min → m/s (climb)' },
            ]}
          />
          <Slider label={th ? `ค่าเริ่มต้น (${chain.from})` : `Start value (${chain.from})`} value={v} min={chain.min} max={chain.max} step={chain.step} onChange={setV} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: chain.from, value: fmt(v, 0) },
            { label: th ? 'คูณรวม' : 'total factor', value: fmt(result / v, 4) },
            { label: chain.to, value: fmt(result, 2), strong: true, color: C.accent },
          ]}
        />
      }
    >
      <Stage w={560} h={200} label={th ? 'สายการแปลงหน่วย' : 'Conversion chain'}>
        {cards.map((c, i) => {
          const x = x0 + i * (cardW + gap);
          const o = shown(i);
          const topUnit = c.top.split(' ').slice(1).join(' ');
          const botUnit = c.bottom.split(' ').slice(1).join(' ');
          // a unit is struck out once the matching unit appears on the other line of another card
          const strikeTop = cancelled && cards.some((d, j) => j !== i && d.bottom.split(' ').slice(1).join(' ') === topUnit);
          const strikeBot = cancelled && cards.some((d, j) => j !== i && d.top.split(' ').slice(1).join(' ') === botUnit);
          return (
            <g key={`${kind}${i}`} opacity={o} transform={`translate(0 ${(1 - o) * 16})`}>
              <rect x={x} y={44} width={cardW} height={96} rx={10} fill={C.paper} stroke={C.faint} />
              <Label x={x + cardW / 2} y={82} anchor="middle" size={15} weight={700}>{c.top}</Label>
              <line x1={x + 14} y1={94} x2={x + cardW - 14} y2={94} stroke={C.ink} strokeWidth={2} />
              <Label x={x + cardW / 2} y={120} anchor="middle" size={15} weight={700}>{c.bottom}</Label>
              {strikeTop && <line x1={x + 30} y1={84} x2={x + cardW - 20} y2={70} stroke={C.red} strokeWidth={2.5} />}
              {strikeBot && <line x1={x + 30} y1={122} x2={x + cardW - 20} y2={108} stroke={C.red} strokeWidth={2.5} />}
              {i < cards.length - 1 && (
                <Label x={x + cardW + gap / 2} y={98} anchor="middle" size={20} weight={700} color={C.dim}>×</Label>
              )}
            </g>
          );
        })}
        <Label x={280} y={180} anchor="middle" size={16} weight={700} color={cancelled ? C.accent : C.faint}>
          {`= ${fmt(result, 2)} ${chain.to}`}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 6. Area model for expanding (ax + b)(cx + d) ────────────────────────────

function AreaModelFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [a, setA] = useState(params?.a ?? 2);
  const [b, setB] = useState(params?.b ?? 3);
  const [c, setC] = useState(params?.c ?? 1);
  const [d, setD] = useState(params?.d ?? -4);
  const anim = useAnim({ duration: 3 });
  useReplay(anim.reset, [a, b, c, d]);
  const X = 70;
  const U = 16;
  const wx = a * X * 0.55;
  const wb = Math.max(Math.abs(b) * U, 4);
  const hx = c * X * 0.55;
  const hd = Math.max(Math.abs(d) * U, 4);
  const ox = 120;
  const oy = 40;
  const cells = [
    { x: ox, y: oy, w: wx, h: hx, v: `${a * c === 1 ? '' : a * c}x²`, sign: 1 },
    { x: ox + wx, y: oy, w: wb, h: hx, v: `${b * c}x`, sign: Math.sign(b * c) },
    { x: ox, y: oy + hx, w: wx, h: hd, v: `${a * d}x`, sign: Math.sign(a * d) },
    { x: ox + wx, y: oy + hx, w: wb, h: hd, v: `${b * d}`, sign: Math.sign(b * d) },
  ];
  const mid = a * d + b * c;
  const term = (coef: number, s: string, first = false) => {
    if (coef === 0) return '';
    const mag = Math.abs(coef) === 1 && s ? '' : String(Math.abs(coef));
    return `${first ? (coef < 0 ? '−' : '') : coef < 0 ? ' − ' : ' + '}${mag}${s}`;
  };
  const result = `${term(a * c, 'x²', true)}${term(mid, 'x')}${term(b * d, '')}`;
  const lin = (p: number, q: number) => `(${p === 1 ? '' : p}x ${q < 0 ? '−' : '+'} ${Math.abs(q)})`;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'แบบจำลองพื้นที่: ทุกพจน์คูณทุกพจน์ ได้ 4 ช่อง แล้วรวมพจน์คล้าย', en: 'Area model: every term times every term gives 4 boxes; then combine like terms' }}
      anim={anim}
      controls={
        <>
          <Slider label="a" value={a} min={1} max={3} onChange={setA} />
          <Slider label="b" value={b} min={-5} max={5} onChange={setB} />
          <Slider label="c" value={c} min={1} max={3} onChange={setC} />
          <Slider label="d" value={d} min={-5} max={5} onChange={setD} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'โจทย์' : 'expand', value: `${lin(a, b)}${lin(c, d)}` },
            { label: th ? 'พจน์กลาง' : 'middle', value: `${a * d}x ${signed(b * c, 0)}x = ${mid}x` },
            { label: '=', value: result || '0', strong: true, color: C.accent },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'แบบจำลองพื้นที่' : 'Area model'}>
        <Label x={ox + wx / 2} y={oy - 10} anchor="middle" size={13} weight={700} color={C.accent}>{`${a === 1 ? '' : a}x`}</Label>
        <Label x={ox + wx + wb / 2} y={oy - 10} anchor="middle" size={13} weight={700} color={b < 0 ? C.red : C.accent}>{`${b}`}</Label>
        <Label x={ox - 10} y={oy + hx / 2 + 4} anchor="end" size={13} weight={700} color={C.warm}>{`${c === 1 ? '' : c}x`}</Label>
        <Label x={ox - 10} y={oy + hx + hd / 2 + 4} anchor="end" size={13} weight={700} color={d < 0 ? C.red : C.warm}>{`${d}`}</Label>
        {cells.map((cell, i) => {
          const o = clamp(anim.t * 1.6 - i * 0.55, 0, 1);
          const fill = cell.sign < 0 ? C.red : cell.sign === 0 ? C.faint : i === 0 ? C.accent : i === 3 ? C.teal : C.violet;
          return (
            <g key={i}>
              <rect x={cell.x} y={cell.y} width={cell.w} height={cell.h} fill={fill} fillOpacity={0.18 * o + 0.02} stroke={C.ink} strokeWidth={1.5} />
              <g opacity={o}>
                <Label x={cell.x + cell.w / 2} y={cell.y + cell.h / 2 + 5} anchor="middle" size={cell.w < 40 || cell.h < 26 ? 11 : 14} weight={700} color={cell.sign < 0 ? C.red : C.ink}>
                  {cell.v}
                </Label>
              </g>
            </g>
          );
        })}
        <Label x={420} y={70} size={12} color={C.dim}>{th ? '1) หน้า × หน้า' : '1) first × first'}</Label>
        <Label x={420} y={92} size={12} color={C.dim}>{th ? '2) นอก + ใน = พจน์กลาง' : '2) outer + inner = middle'}</Label>
        <Label x={420} y={114} size={12} color={C.dim}>{th ? '3) หลัง × หลัง' : '3) last × last'}</Label>
        <Label x={420} y={150} size={12} color={C.red} weight={700}>{th ? 'สีแดง = ค่าลบ' : '{red} = negative'}</Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 7. Balance scale: do the same thing to both sides ──────────────────────

function BalanceFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [a, setA] = useState(params?.a ?? 5);
  const [cRaw, setC] = useState(params?.c ?? 2);
  const [b, setB] = useState(params?.b ?? 4);
  const [x, setX] = useState(params?.x ?? 3);
  const c = Math.min(cRaw, a - 1);
  const d = (a - c) * x + b;
  const anim = useAnim({ duration: 7 });
  useReplay(anim.reset, [a, c, b, x]);
  const step = Math.min(3, Math.floor(anim.t / 1.7));
  const pans = [
    { L: [a, b], R: [c, d] },
    { L: [a - c, b], R: [0, d] },
    { L: [a - c, 0], R: [0, d - b] },
    { L: [1, 0], R: [0, x] },
  ][step];
  const eqs = [
    `${a}x + ${b} = ${c ? `${c}x + ` : ''}${d}`,
    `${a - c}x + ${b} = ${d}`,
    `${a - c}x = ${d - b}`,
    `x = ${x}`,
  ];
  const ops = [
    th ? 'สมการตั้งต้น' : 'Start',
    c ? (th ? `ลบ ${c}x ทั้งสองข้าง` : `Subtract ${c}x from both sides`) : th ? 'ไม่มี x ทางขวา ข้ามขั้นนี้' : 'No x on the right: nothing to move',
    th ? `ลบ ${b} ทั้งสองข้าง` : `Subtract ${b} from both sides`,
    th ? `หาร ${a - c} ทั้งสองข้าง` : `Divide both sides by ${a - c}`,
  ];
  const wobble = Math.sin(anim.t * 9) * Math.max(0, 1 - ((anim.t % 1.7) / 0.5)) * 3;
  const pan = (cx: number, [boxes, dots]: number[]) => {
    const items: ReactElement[] = [];
    for (let i = 0; i < boxes; i++)
      items.push(
        <g key={`b${i}`}>
          <rect x={cx - 85 + (i % 6) * 28} y={150 - 30 - Math.floor(i / 6) * 28} width={24} height={24} rx={4} fill={C.accent} />
          <Label x={cx - 73 + (i % 6) * 28} y={150 - 13 - Math.floor(i / 6) * 28} anchor="middle" size={12} weight={700} color={C.paper}>x</Label>
        </g>,
      );
    const dx0 = cx - 85 + Math.min(boxes, 6) * 28 + (boxes ? 6 : 0);
    const perRow = Math.max(4, Math.floor((cx + 90 - dx0) / 11));
    for (let i = 0; i < dots; i++)
      items.push(<circle key={`d${i}`} cx={dx0 + 5 + (i % perRow) * 11} cy={150 - 8 - Math.floor(i / perRow) * 11} r={4.5} fill={C.warm} />);
    return items;
  };
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ตาชั่งสมดุล: ทำอะไรข้างหนึ่ง ต้องทำแบบเดียวกันอีกข้าง', en: 'A balance: whatever you do to one side, do to the other' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'x ทางซ้าย (a)' : 'x on the left (a)'} value={a} min={2} max={6} onChange={setA} />
          <Slider label={th ? 'x ทางขวา (c)' : 'x on the right (c)'} value={c} min={0} max={a - 1} onChange={setC} />
          <Slider label={th ? 'ตุ้มน้ำหนักทางซ้าย (b)' : 'Weights on the left (b)'} value={b} min={0} max={8} onChange={setB} />
          <Slider label={th ? 'คำตอบที่ซ่อนไว้ x' : 'Hidden answer x'} value={x} min={1} max={5} onChange={setX} />
        </>
      }
      readout={
        <Readout
          rows={[
            ...eqs.slice(0, step + 1).map((e, i) => ({ label: ops[i], value: e, strong: i === step, color: i === step ? C.accent : undefined })),
          ]}
        />
      }
    >
      <Stage w={560} h={230} label={th ? 'ตาชั่ง' : 'Balance scale'}>
        <g transform={`rotate(${wobble} 280 150)`}>
          <line x1={60} y1={150} x2={500} y2={150} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          {pan(150, pans.L)}
          {pan(410, pans.R)}
        </g>
        <path d="M 280 152 L 262 200 L 298 200 Z" fill={C.dim} />
        <Label x={280} y={222} anchor="middle" size={14} weight={700} color={C.accent}>{eqs[step]}</Label>
        <Label x={20} y={26} size={13} weight={600} color={C.dim}>{ops[step]}</Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 8. Matching coefficients: equal for all x means the same curve ──────────

const TARGETS: { p: number; q: number }[] = [
  { p: 7, q: 10 },
  { p: -1, q: -12 },
  { p: 6, q: 9 },
];

function MatchFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const clipId = useId().replace(/:/g, '');
  const [ti, setTi] = useState<'0' | '1' | '2'>('0');
  const [a, setA] = useState(params?.a ?? 1);
  const [b, setB] = useState(params?.b ?? 3);
  const anim = useAnim({ duration: 2 });
  useReplay(anim.reset, [ti, a, b]);
  const { p, q } = TARGETS[Number(ti)];
  const lhs = (x: number) => (x + a) * (x + b);
  const rhs = (x: number) => x * x + p * x + q;
  const X0 = -9;
  const X1 = 5;
  const Y0 = -25;
  const Y1 = 30;
  const px = (x: number) => 60 + ((x - X0) / (X1 - X0)) * 300;
  const py = (y: number) => 250 - ((clamp(y, Y0 - 5, Y1 + 5) - Y0) / (Y1 - Y0)) * 220;
  const draw = (fn: (x: number) => number, frac: number) => {
    const s: string[] = [];
    const N = 80;
    for (let i = 0; i <= N * frac; i++) {
      const x = X0 + ((X1 - X0) * i) / N;
      s.push(`${i ? 'L' : 'M'} ${px(x).toFixed(1)} ${py(fn(x)).toFixed(1)}`);
    }
    return s.join(' ');
  };
  const okX = a + b === p;
  const okC = a * b === q;
  const poly = (B: number, Cc: number) => `x² ${signed(B, 0)}x ${signed(Cc, 0)}`;
  const frac = clamp(anim.t / 1.6, 0, 1);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: '"จริงสำหรับทุก x" = สองข้างเป็นกราฟเส้นเดียวกัน → สัมประสิทธิ์ต้องเท่ากันทุกตัว', en: '"True for all x" means the same graph, so every coefficient must match' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'เป้าหมาย' : 'Target'}
            value={ti}
            onChange={setTi}
            options={TARGETS.map((t, i) => ({ value: String(i) as '0' | '1' | '2', label: poly(t.p, t.q) }))}
          />
          <Slider label="a" value={a} min={-6} max={6} onChange={setA} />
          <Slider label="b" value={b} min={-6} max={6} onChange={setB} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: `(x ${signed(a, 0)})(x ${signed(b, 0)})`, value: poly(a + b, a * b), color: C.accent },
            { label: th ? 'เป้าหมาย' : 'target', value: poly(p, q), color: C.warm },
            { label: `x: a + b = ${a + b}`, value: okX ? `= ${p} ✓` : `≠ ${p}`, color: okX ? C.green : C.red },
            { label: th ? `ค่าคงที่: ab = ${a * b}` : `constant: ab = ${a * b}`, value: okC ? `= ${q} ✓` : `≠ ${q}`, color: okC ? C.green : C.red },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label={th ? 'กราฟสองข้างของสมการ' : 'Both sides of the equation'}>
        <defs>
          <clipPath id={clipId}>
            <rect x={60} y={30} width={300} height={220} />
          </clipPath>
        </defs>
        <Axes x={60} y={30} w={300} h={220} xLabel="x" yLabel="y" />
        <line x1={60} y1={py(0)} x2={360} y2={py(0)} stroke={C.dim} strokeDasharray="3 3" />
        <line x1={px(0)} y1={30} x2={px(0)} y2={250} stroke={C.dim} strokeDasharray="3 3" />
        <g clipPath={`url(#${clipId})`}>
          <path d={draw(rhs, 1)} fill="none" stroke={C.warm} strokeWidth={6} opacity={0.5} />
          <path d={draw(lhs, frac)} fill="none" stroke={C.accent} strokeWidth={2.5} />
        </g>
        <Label x={380} y={70} size={13} weight={700} color={C.warm}>{th ? 'ส้ม = ขวา (เป้าหมาย)' : 'orange = right side'}</Label>
        <Label x={380} y={92} size={13} weight={700} color={C.accent}>{th ? 'ฟ้า = ซ้าย' : 'blue = left side'}</Label>
        <Label x={380} y={140} size={14} weight={700} color={okX && okC ? C.green : C.dim}>
          {okX && okC ? (th ? 'ทับกันทั้งเส้น ✓' : 'Same curve ✓') : th ? 'ยังไม่ทับกัน' : 'Not the same curve'}
        </Label>
        <Label x={380} y={162} size={12} color={C.dim}>{th ? 'จริงทุก x ⇔ ทับกันทุกจุด' : 'all x ⇔ every point'}</Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 9. Systems: two lines meet once, never, or everywhere ───────────────────

function SystemsFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const clipId = useId().replace(/:/g, '');
  const [m1, setM1] = useState(params?.m1 ?? -1);
  const [b1, setB1] = useState(params?.b1 ?? 5);
  const [m2, setM2] = useState(params?.m2 ?? 2);
  const [b2, setB2] = useState(params?.b2 ?? -1);
  const anim = useAnim({ duration: 2.2 });
  useReplay(anim.reset, [m1, b1, m2, b2]);
  const R = 10;
  const px = (x: number) => 150 + (x / R) * 120;
  const py = (y: number) => 140 - (y / R) * 120;
  const frac = clamp(anim.t / 1.5, 0, 1);
  const seg = (m: number, b: number) => {
    const x1 = -R + 2 * R * frac;
    return `M ${px(-R)} ${py(m * -R + b)} L ${px(x1)} ${py(m * x1 + b)}`;
  };
  const same = m1 === m2 && b1 === b2;
  const parallel = m1 === m2 && b1 !== b2;
  const xi = parallel || same ? NaN : (b2 - b1) / (m1 - m2);
  const yi = m1 * xi + b1;
  // kept short: the label starts at x = 300 and must end inside the 560-wide stage
  const verdict = same
    ? th ? 'เส้นเดียวกัน → มากมายไม่จำกัด' : 'Same line → infinitely many'
    : parallel
      ? th ? 'ขนานกัน → ไม่มีคำตอบ' : 'Parallel → no solution'
      : th ? 'ตัดกันจุดเดียว → คำตอบเดียว' : 'Cross once → one solution';
  const eq = (m: number, b: number) => `y = ${fmt(m, 1)}x ${signed(b, 1)}`;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'คำตอบของระบบสมการ = จุดตัดของกราฟ', en: 'The solution of a system is where the graphs meet' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ความชันเส้น 1 (m₁)' : 'Slope 1 (m₁)'} value={m1} min={-3} max={3} step={0.5} onChange={setM1} digits={1} />
          <Slider label={th ? 'จุดตัดแกน y เส้น 1 (b₁)' : 'Intercept 1 (b₁)'} value={b1} min={-8} max={8} step={0.5} onChange={setB1} digits={1} />
          <Slider label={th ? 'ความชันเส้น 2 (m₂)' : 'Slope 2 (m₂)'} value={m2} min={-3} max={3} step={0.5} onChange={setM2} digits={1} />
          <Slider label={th ? 'จุดตัดแกน y เส้น 2 (b₂)' : 'Intercept 2 (b₂)'} value={b2} min={-8} max={8} step={0.5} onChange={setB2} digits={1} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'เส้น 1' : 'line 1', value: eq(m1, b1), color: C.accent },
            { label: th ? 'เส้น 2' : 'line 2', value: eq(m2, b2), color: C.warm },
            { label: th ? 'จุดตัด' : 'meet at', value: Number.isFinite(xi) ? `(${fmt(xi, 2)}, ${fmt(yi, 2)})` : '—', strong: true },
            { label: th ? 'จำนวนคำตอบ' : 'solutions', value: same ? '∞' : parallel ? '0' : '1', strong: true, color: same || parallel ? C.red : C.green },
          ]}
        />
      }
    >
      <Stage w={560} h={280} label={th ? 'กราฟเส้นตรงสองเส้น' : 'Two lines'}>
        <defs>
          <clipPath id={clipId}>
            <rect x={30} y={20} width={240} height={240} />
          </clipPath>
        </defs>
        <rect x={30} y={20} width={240} height={240} fill={C.paper} stroke={C.grid} />
        {[-5, 5].map((g) => (
          <g key={g}>
            <line x1={px(g)} y1={20} x2={px(g)} y2={260} stroke={C.grid} />
            <line x1={30} y1={py(g)} x2={270} y2={py(g)} stroke={C.grid} />
          </g>
        ))}
        <line x1={30} y1={py(0)} x2={270} y2={py(0)} stroke={C.dim} />
        <line x1={px(0)} y1={20} x2={px(0)} y2={260} stroke={C.dim} />
        <g clipPath={`url(#${clipId})`}>
          <path d={seg(m2, b2)} stroke={C.warm} strokeWidth={same ? 7 : 3} opacity={same ? 0.5 : 1} fill="none" />
          <path d={seg(m1, b1)} stroke={C.accent} strokeWidth={3} fill="none" />
          {Number.isFinite(xi) && frac >= 1 && <circle cx={px(xi)} cy={py(yi)} r={6} fill={C.green} stroke={C.paper} strokeWidth={2} />}
        </g>
        <Label x={300} y={60} size={14} weight={700} color={C.accent}>{eq(m1, b1)}</Label>
        <Label x={300} y={86} size={14} weight={700} color={C.warm}>{eq(m2, b2)}</Label>
        <Label x={300} y={130} size={13} weight={700} color={same || parallel ? C.red : C.green}>{verdict}</Label>
        <Label x={300} y={160} size={12} color={C.dim}>{th ? 'ความชันต่าง → 1 คำตอบ' : 'different slopes → 1'}</Label>
        <Label x={300} y={180} size={12} color={C.dim}>{th ? 'ความชันเท่า จุดตัดแกนต่าง → 0' : 'same slope, new intercept → 0'}</Label>
        <Label x={300} y={200} size={12} color={C.dim}>{th ? 'ความชันเท่า จุดตัดแกนเท่า → ∞' : 'same slope and intercept → ∞'}</Label>
      </Stage>
    </FigureFrame>
  );
}

export const mathAlg1Figures: Record<string, ComponentType<FigureProps>> = {
  'ma1-exponents': ExponentFigure,
  'ma1-percent-chain': PercentChainFigure,
  'ma1-growth-race': GrowthRaceFigure,
  'ma1-scale': ScaleFigure,
  'ma1-units': UnitChainFigure,
  'ma1-area-model': AreaModelFigure,
  'ma1-balance': BalanceFigure,
  'ma1-match': MatchFigure,
  'ma1-systems': SystemsFigure,
};
