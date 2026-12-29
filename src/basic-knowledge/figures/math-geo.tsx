import { useEffect, useId, useState } from 'react';
import type { ComponentType, ReactElement } from 'react';
import type { FigureProps } from '../types';
import { C, FigureFrame, Label, Readout, Slider, Stage, Toggle, deg, fmt, useAnim } from './kit';

// Figures for Tang Geometry & trigonometry (College Panda ch. 19–22, 27); ids start with mge-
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

type P = { x: number; y: number };
/** Point at maths angle a (degrees, anticlockwise from +x) and distance r from (cx, cy), in screen coordinates. */
const polar = (cx: number, cy: number, r: number, a: number): P => ({ x: cx + r * Math.cos(deg(a)), y: cy - r * Math.sin(deg(a)) });

/** Filled wedge (angle mark) from maths angle a1 to a2 (a2 > a1), anticlockwise. */
function wedgePath(cx: number, cy: number, r: number, a1: number, a2: number) {
  const s = polar(cx, cy, r, a1);
  const e = polar(cx, cy, r, a2);
  const large = a2 - a1 > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${s.x} ${s.y} A ${r} ${r} 0 ${large} 0 ${e.x} ${e.y} Z`;
}
/** Open arc from maths angle a1 to a2 (a2 > a1), anticlockwise. */
function arcPath(cx: number, cy: number, r: number, a1: number, a2: number) {
  const s = polar(cx, cy, r, a1);
  const e = polar(cx, cy, r, a2);
  const large = a2 - a1 > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 0 ${e.x} ${e.y}`;
}
/** Direction of the segment U→V as a maths angle in degrees (0–360). */
const dirOf = (U: P, V: P) => {
  const a = (Math.atan2(-(V.y - U.y), V.x - U.x) * 180) / Math.PI;
  return a < 0 ? a + 360 : a;
};
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
/** Degrees as a multiple of π: 210 → "7π/6". */
const piText = (d: number) => {
  if (d === 0) return '0';
  const g = gcd(d, 180);
  const n = d / g;
  const m = 180 / g;
  const top = n === 1 ? 'π' : `${n}π`;
  return m === 1 ? top : `${top}/${m}`;
};
/** A number as a multiple of π: 12.566… → "4π". */
const piMul = (k: number, digits = 2) => `${fmt(k, digits)}π`;

// ── 1. Parallel lines cut by a transversal ─────────────────────────────────

type Pair = 'corr' | 'alt' | 'co' | 'vert';

function ParallelFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [theta, setTheta] = useState(params?.angle ?? 65);
  const [pair, setPair] = useState<Pair>('corr');
  const anim = useAnim({ duration: 2.4 });
  useReplay(anim.reset, [theta, pair]);
  const p = ease((anim.t - 0.3) / 1.6);
  const yl = 95,
    ym = 205;
  const off = 55 / Math.tan(deg(theta));
  const P1 = { x: 280 + off, y: yl };
  const P2 = { x: 280 - off, y: ym };
  const ext = 85;
  const top = polar(P1.x, P1.y, ext, theta);
  const bot = polar(P2.x, P2.y, ext, theta + 180);
  const r = 30;
  // the four angles at each crossing: upper-right θ, upper-left 180−θ, lower-left θ, lower-right 180−θ
  const quad = { ur: [0, theta], ul: [theta, 180], ll: [180, 180 + theta], lr: [180 + theta, 360] } as const;
  type Q = keyof typeof quad;
  const pairs: Record<Pair, { a: [P, Q]; b: [P, Q]; rule: string; equal: boolean }> = {
    corr: { a: [P1, 'ur'], b: [P2, 'ur'], rule: th ? 'มุมสมนัย: เท่ากัน' : 'corresponding: equal', equal: true },
    alt: { a: [P1, 'll'], b: [P2, 'ur'], rule: th ? 'มุมแย้งภายใน: เท่ากัน' : 'alternate interior: equal', equal: true },
    co: { a: [P1, 'll'], b: [P2, 'ul'], rule: th ? 'มุมภายในข้างเดียวกัน: รวม 180°' : 'same-side interior: add to 180°', equal: false },
    vert: { a: [P1, 'ur'], b: [P1, 'll'], rule: th ? 'มุมตรงข้ามที่จุดยอด: เท่ากัน' : 'vertical angles: equal', equal: true },
  };
  const cur = pairs[pair];
  const val = (q: Q) => quad[q][1] - quad[q][0];
  const [A, qa] = cur.a;
  const [B, qb] = cur.b;
  // ghost copy of the first angle travels onto the second (slide, or half-turn)
  const rot = pair === 'alt' || pair === 'vert' ? 180 * p : 0;
  const gx = lerp(A.x, B.x, pair === 'vert' ? 0 : p);
  const gy = lerp(A.y, B.y, pair === 'vert' ? 0 : p);
  const showGhost = pair !== 'co';
  const mark = (c: P, q: Q, color: string, opacity = 0.35) => <path d={wedgePath(c.x, c.y, r, quad[q][0], quad[q][1])} fill={color} opacity={opacity} />;
  const labelAt = (c: P, q: Q, color: string) => {
    const mid = (quad[q][0] + quad[q][1]) / 2;
    const L = polar(c.x, c.y, r + 16, mid);
    return (
      <Label x={L.x} y={L.y + 4} anchor="middle" size={12} weight={700} color={color}>
        {fmt(val(q), 0)}°
      </Label>
    );
  };
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'เส้นขนานถูกตัดด้วยเส้นตัด: มีมุมแค่ 2 ขนาด คือ θ กับ 180° − θ', en: 'Parallel lines cut by a transversal: only two sizes, θ and 180° − θ' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'คู่มุม' : 'Angle pair'}
            value={pair}
            onChange={setPair}
            options={[
              { value: 'corr', label: th ? 'สมนัย' : 'Corresponding' },
              { value: 'alt', label: th ? 'แย้ง' : 'Alternate' },
              { value: 'co', label: th ? 'ภายในข้างเดียวกัน' : 'Same-side' },
              { value: 'vert', label: th ? 'ตรงข้ามจุดยอด' : 'Vertical' },
            ]}
          />
          <Slider label={th ? 'มุม θ ระหว่างเส้นตัดกับเส้นขนาน' : 'Angle θ between transversal and lines'} value={theta} min={25} max={155} unit="°" onChange={setTheta} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'θ', value: `${theta}°`, color: C.accent },
            { label: '180° − θ', value: `${180 - theta}°`, color: C.warm },
            { label: th ? 'กฎ' : 'rule', value: cur.rule, strong: true },
            {
              label: th ? 'ตรวจ' : 'check',
              value: cur.equal ? `${fmt(val(qa), 0)}° = ${fmt(val(qb), 0)}°` : `${fmt(val(qa), 0)}° + ${fmt(val(qb), 0)}° = 180°`,
            },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'เส้นขนานสองเส้นกับเส้นตัด' : 'Two parallel lines and a transversal'}>
        <line x1={30} y1={yl} x2={530} y2={yl} stroke={C.ink} strokeWidth={2} />
        <line x1={30} y1={ym} x2={530} y2={ym} stroke={C.ink} strokeWidth={2} />
        <Label x={534} y={yl - 6} anchor="end" size={14} weight={700}>l</Label>
        <Label x={534} y={ym - 6} anchor="end" size={14} weight={700}>m</Label>
        <Label x={40} y={yl - 8} size={11} color={C.dim}>l ∥ m</Label>
        <line x1={bot.x} y1={bot.y} x2={top.x} y2={top.y} stroke={C.dim} strokeWidth={2} />
        {(['ur', 'ul', 'll', 'lr'] as Q[]).map((q) => (
          <g key={q}>
            <path d={arcPath(P1.x, P1.y, 18, quad[q][0] + 4, quad[q][1] - 4)} fill="none" stroke={C.faint} strokeWidth={1.5} />
            <path d={arcPath(P2.x, P2.y, 18, quad[q][0] + 4, quad[q][1] - 4)} fill="none" stroke={C.faint} strokeWidth={1.5} />
          </g>
        ))}
        {mark(A, qa, C.accent)}
        {mark(B, qb, cur.equal ? C.accent : C.warm)}
        {labelAt(A, qa, C.accent)}
        {labelAt(B, qb, cur.equal ? C.accent : C.warm)}
        {showGhost && p > 0 && p < 1 && (
          <path d={wedgePath(gx, gy, r, quad[qa][0] + rot, quad[qa][1] + rot)} fill="none" stroke={C.accent} strokeWidth={2} strokeDasharray="4 3" />
        )}
        <circle cx={P1.x} cy={P1.y} r={3.5} fill={C.ink} />
        <circle cx={P2.x} cy={P2.y} r={3.5} fill={C.ink} />
        <Label x={280} y={288} anchor="middle" size={12} color={C.dim}>
          {pair === 'co'
            ? th
              ? `θ + (180° − θ) = ${theta}° + ${180 - theta}° = 180°`
              : `θ + (180° − θ) = ${theta}° + ${180 - theta}° = 180°`
            : th
              ? 'เส้นประคือสำเนาของมุมแรกที่เลื่อน/หมุนไปทับมุมที่สอง'
              : 'The dashed copy of the first angle slides or turns onto the second'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 2. Polygon angle sum: n − 2 triangles from one vertex ──────────────────

function PolygonFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [n, setN] = useState(params?.n ?? 6);
  const anim = useAnim({ duration: 0.45 * (n - 2) + 1.2 });
  useReplay(anim.reset, [n]);
  const cx = 160,
    cy = 155,
    R = 118;
  const V = Array.from({ length: n }, (_, k) => polar(cx, cy, R, 90 + (360 * k) / n));
  const sum = 180 * (n - 2);
  const each = sum / n;
  const ext = 360 / n;
  const shown = Math.floor(anim.t / 0.45 + 1);
  const tint = [C.accent, C.teal, C.violet, C.amber];
  // exterior angle at V1: extend side V0→V1 and turn onto V1→V2
  const V0 = V[0]!,
    V1 = V[1]!;
  const dExt = dirOf(V0, V1);
  const extEnd = polar(V1.x, V1.y, 55, dExt);
  const names = th
    ? { 3: 'สามเหลี่ยม', 4: 'สี่เหลี่ยม', 5: 'ห้าเหลี่ยม', 6: 'หกเหลี่ยม', 7: 'เจ็ดเหลี่ยม', 8: 'แปดเหลี่ยม', 9: 'เก้าเหลี่ยม', 10: 'สิบเหลี่ยม', 11: 'สิบเอ็ดเหลี่ยม', 12: 'สิบสองเหลี่ยม' }
    : { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 11: 'hendecagon', 12: 'dodecagon' };
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ลากเส้นทแยงจากจุดยอดเดียว ได้สามเหลี่ยม n − 2 รูป → ผลรวมมุมภายใน 180°(n − 2)', en: 'Diagonals from one vertex make n − 2 triangles → interior angles add to 180°(n − 2)' }}
      anim={anim}
      controls={<Slider label={th ? 'จำนวนด้าน n' : 'Number of sides n'} value={n} min={3} max={12} onChange={setN} />}
      readout={
        <Readout
          rows={[
            { label: th ? 'สามเหลี่ยม' : 'triangles', value: `n − 2 = ${n - 2}` },
            { label: '180°(n − 2)', value: `${fmt(sum, 0)}°`, strong: true, color: C.accent },
            { label: th ? 'มุมละ (รูปปกติ)' : 'each (regular)', value: `${fmt(sum, 0)}° ÷ ${n} = ${fmt(each, 2)}°` },
            { label: th ? 'มุมภายนอก' : 'exterior', value: `360° ÷ ${n} = ${fmt(ext, 2)}°`, color: C.warm },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'รูปหลายเหลี่ยมปกติแบ่งเป็นสามเหลี่ยม' : 'Regular polygon split into triangles'}>
        {V.slice(1, n - 1).map((Vi, i) =>
          i < shown ? (
            <polygon key={i} points={`${V0.x},${V0.y} ${Vi.x},${Vi.y} ${V[i + 2]!.x},${V[i + 2]!.y}`} fill={tint[i % 4]} opacity={0.22} stroke={tint[i % 4]} strokeWidth={1.5} />
          ) : null,
        )}
        <polygon points={V.map((v) => `${v.x},${v.y}`).join(' ')} fill="none" stroke={C.ink} strokeWidth={2.5} />
        <line x1={V1.x} y1={V1.y} x2={extEnd.x} y2={extEnd.y} stroke={C.warm} strokeWidth={2} strokeDasharray="5 4" />
        <path d={wedgePath(V1.x, V1.y, 24, dExt, dExt + ext)} fill={C.warm} opacity={0.4} />
        <circle cx={V0.x} cy={V0.y} r={5} fill={C.accent} />
        <Label x={340} y={60} size={15} weight={700}>{`n = ${n} (${names[n as keyof typeof names]})`}</Label>
        <Label x={340} y={92} size={13} color={C.accent} weight={600}>
          {th ? `สามเหลี่ยม ${Math.min(shown, n - 2)} / ${n - 2} รูป` : `${Math.min(shown, n - 2)} of ${n - 2} triangles`}
        </Label>
        <Label x={340} y={120} size={13}>{`${n - 2} × 180° = ${fmt(sum, 0)}°`}</Label>
        <Label x={340} y={148} size={13}>{th ? `มุมภายในละ ${fmt(each, 1)}°` : `each interior ${fmt(each, 1)}°`}</Label>
        <Label x={340} y={176} size={13} color={C.warm} weight={600}>{th ? `มุมภายนอกละ ${fmt(ext, 1)}°` : `each exterior ${fmt(ext, 1)}°`}</Label>
        <Label x={340} y={204} size={12} color={C.dim}>{th ? 'ภายใน + ภายนอก = 180°' : 'interior + exterior = 180°'}</Label>
        <Label x={340} y={226} size={12} color={C.dim}>{th ? 'มุมภายนอกรวมกัน = 360° เสมอ' : 'exterior angles always total 360°'}</Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 3. Triangle inequality: can three sticks close up? ─────────────────────

function TriangleInequalityFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [a, setA] = useState(params?.a ?? 5);
  const [b, setB] = useState(params?.b ?? 7);
  const [c, setC] = useState(params?.c ?? 9);
  const anim = useAnim({ duration: 2 });
  useReplay(anim.reset, [a, b, c]);
  const p = ease(anim.t / 1.6);
  const s = 20;
  const y0 = 225;
  const L = { x: 280 - (c * s) / 2, y: y0 };
  const Rt = { x: 280 + (c * s) / 2, y: y0 };
  const ok = a + b > c && a + c > b && b + c > a;
  const flat = a + b === c || a + c === b || b + c === a;
  let A = 0,
    B = 0;
  if (ok) {
    A = (Math.acos((a * a + c * c - b * b) / (2 * a * c)) * 180) / Math.PI;
    B = (Math.acos((b * b + c * c - a * a) / (2 * b * c)) * 180) / Math.PI;
  } else if (a + b <= c) {
    // too short: both sticks lie along the base and leave a gap (or just meet when flat)
    A = 0;
    B = 0;
  } else if (b >= a + c) {
    // b too long: a folds back past L, and b still reaches beyond a's tip
    A = 180;
    B = 0;
  } else {
    // a too long: b folds back past the right end, and a still reaches beyond b's tip
    A = 0;
    B = 180;
  }
  const tipA = { x: L.x + a * s * Math.cos(deg(A * p)), y: y0 - a * s * Math.sin(deg(A * p)) };
  const tipB = { x: Rt.x - b * s * Math.cos(deg(B * p)), y: y0 - b * s * Math.sin(deg(B * p)) };
  const status = ok
    ? th
      ? 'ประกอบเป็นสามเหลี่ยมได้'
      : 'They close into a triangle'
    : flat
      ? th
        ? 'ผลรวมเท่ากันพอดี: แบนเป็นเส้นตรง ไม่ใช่สามเหลี่ยม'
        : 'Sum is exactly equal: a flat line, not a triangle'
      : a + b < c
        ? th
          ? 'a + b < c: ไม้สองท่อนสั้นไปจนแตะกันไม่ถึง'
          : 'a + b < c: the two sticks are too short to meet'
        : th
          ? 'มีไม้ท่อนหนึ่งยาวเกินผลรวมของอีกสองท่อน'
          : 'One stick is longer than the other two together';
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'อสมการสามเหลี่ยม: ด้านสองด้านรวมกันต้องยาวกว่าด้านที่สาม', en: 'Triangle inequality: any two sides must add to more than the third' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ไม้ซ้าย a' : 'Left stick a'} value={a} min={1} max={10} step={0.5} onChange={setA} digits={1} />
          <Slider label={th ? 'ไม้ขวา b' : 'Right stick b'} value={b} min={1} max={10} step={0.5} onChange={setB} digits={1} />
          <Slider label={th ? 'ฐาน c' : 'Base c'} value={c} min={1} max={20} step={0.5} onChange={setC} digits={1} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: '|a − b|', value: fmt(Math.abs(a - b), 1) },
            { label: 'a + b', value: fmt(a + b, 1) },
            { label: th ? 'ต้องได้' : 'need', value: `${fmt(Math.abs(a - b), 1)} < c < ${fmt(a + b, 1)}`, strong: true },
            { label: 'c', value: fmt(c, 1), color: ok ? C.green : C.red, strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={260} label={th ? 'ไม้สามท่อน' : 'Three sticks'}>
        <line x1={L.x} y1={y0} x2={Rt.x} y2={y0} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        <line x1={L.x} y1={y0} x2={tipA.x} y2={tipA.y} stroke={C.accent} strokeWidth={5} strokeLinecap="round" />
        <line x1={Rt.x} y1={y0} x2={tipB.x} y2={tipB.y} stroke={C.warm} strokeWidth={5} strokeLinecap="round" />
        {!ok && p >= 1 && <line x1={tipA.x} y1={tipA.y} x2={tipB.x} y2={tipB.y} stroke={C.red} strokeWidth={1.5} strokeDasharray="4 4" />}
        {ok && p >= 1 && <circle cx={tipA.x} cy={tipA.y} r={6} fill={C.green} />}
        <Label x={(L.x + Rt.x) / 2} y={y0 + 22} anchor="middle" size={13} weight={700}>{`c = ${fmt(c, 1)}`}</Label>
        <Label x={(L.x + tipA.x) / 2 - 8} y={(y0 + tipA.y) / 2 - 6} anchor="end" size={13} weight={700} color={C.accent}>{`a = ${fmt(a, 1)}`}</Label>
        <Label x={(Rt.x + tipB.x) / 2 + 8} y={(y0 + tipB.y) / 2 - 6} size={13} weight={700} color={C.warm}>{`b = ${fmt(b, 1)}`}</Label>
        <Label x={280} y={22} anchor="middle" size={13} weight={700} color={ok ? C.green : C.red}>{status}</Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 4. Special right triangles from a square and an equilateral triangle ──

function SpecialTrianglesFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [kind, setKind] = useState<'45' | '30'>(params?.kind === 30 ? '30' : '45');
  const [x, setX] = useState(params?.x ?? 3);
  const anim = useAnim({ duration: 3.2 });
  useReplay(anim.reset, [kind]);
  const p1 = ease(anim.t / 0.9);
  const p2 = ease((anim.t - 1) / 0.9);
  const p3 = ease((anim.t - 2.1) / 0.8);
  const r2 = Math.SQRT2,
    r3 = Math.sqrt(3);
  let shape: ReactElement;
  if (kind === '45') {
    const s = 170,
      X0 = 70,
      Y0 = 265;
    const BL = { x: X0, y: Y0 },
      BR = { x: X0 + s, y: Y0 },
      TL = { x: X0, y: Y0 - s },
      TR = { x: X0 + s, y: Y0 - s };
    shape = (
      <g>
        <rect x={TL.x} y={TL.y} width={s} height={s} fill="none" stroke={C.faint} strokeWidth={2} opacity={p1} />
        <line x1={TL.x} y1={TL.y} x2={lerp(TL.x, BR.x, p2)} y2={lerp(TL.y, BR.y, p2)} stroke={C.ink} strokeWidth={2} />
        <polygon points={`${BL.x},${BL.y} ${BR.x},${BR.y} ${TL.x},${TL.y}`} fill={C.accent} opacity={0.18 * p3} stroke={C.accent} strokeWidth={2.5 * p3} />
        <rect x={BL.x} y={BL.y - 14} width={14} height={14} fill="none" stroke={C.ink} />
        <Label x={TL.x + 10} y={TL.y + 30} size={12} color={C.dim}>45°</Label>
        <Label x={BR.x - 38} y={BR.y - 8} size={12} color={C.dim}>45°</Label>
        <Label x={X0 + s / 2} y={Y0 + 20} anchor="middle" size={13} weight={700} color={C.accent}>{`x = ${fmt(x, 2)}`}</Label>
        <Label x={X0 - 8} y={Y0 - s / 2} anchor="end" size={13} weight={700} color={C.accent}>{`x = ${fmt(x, 2)}`}</Label>
        <Label x={X0 + s / 2 + 14} y={Y0 - s / 2 - 6} size={13} weight={700} color={C.warm}>{`x√2 = ${fmt(x * r2, 2)}`}</Label>
        <Label x={TR.x + 6} y={TR.y + 12} size={11} color={C.dim}>{th ? 'ครึ่งหนึ่งของจัตุรัส' : 'half a square'}</Label>
      </g>
    );
  } else {
    const S = 200,
      X0 = 50,
      Y0 = 265,
      H = (S * r3) / 2;
    const A = { x: X0, y: Y0 },
      Cc = { x: X0 + S, y: Y0 },
      T = { x: X0 + S / 2, y: Y0 - H },
      D = { x: X0 + S / 2, y: Y0 };
    shape = (
      <g>
        <polygon points={`${A.x},${A.y} ${Cc.x},${Cc.y} ${T.x},${T.y}`} fill="none" stroke={C.faint} strokeWidth={2} opacity={p1} />
        <line x1={T.x} y1={T.y} x2={T.x} y2={lerp(T.y, D.y, p2)} stroke={C.ink} strokeWidth={2} />
        <polygon points={`${A.x},${A.y} ${D.x},${D.y} ${T.x},${T.y}`} fill={C.accent} opacity={0.18 * p3} stroke={C.accent} strokeWidth={2.5 * p3} />
        <rect x={D.x - 14} y={D.y - 14} width={14} height={14} fill="none" stroke={C.ink} />
        <Label x={A.x + 22} y={A.y - 8} size={12} color={C.dim}>60°</Label>
        <Label x={T.x - 22} y={T.y + 40} size={12} color={C.dim}>30°</Label>
        <Label x={(A.x + D.x) / 2} y={Y0 + 20} anchor="middle" size={13} weight={700} color={C.accent}>{`x = ${fmt(x, 2)}`}</Label>
        <Label x={T.x + 8} y={Y0 - H / 2} size={13} weight={700} color={C.teal}>{`x√3 = ${fmt(x * r3, 2)}`}</Label>
        <Label x={(A.x + T.x) / 2 - 10} y={(A.y + T.y) / 2} anchor="end" size={13} weight={700} color={C.warm}>{`2x = ${fmt(2 * x, 2)}`}</Label>
        <Label x={Cc.x - 50} y={T.y + 30} size={11} color={C.dim}>{th ? 'ครึ่งหนึ่งของสามเหลี่ยมด้านเท่า' : 'half an equilateral triangle'}</Label>
      </g>
    );
  }
  const rows =
    kind === '45'
      ? [
          { label: th ? 'ขา' : 'legs', value: `x = ${fmt(x, 2)}`, color: C.accent },
          { label: th ? 'ด้านตรงข้ามมุมฉาก' : 'hypotenuse', value: `x√2 = ${fmt(x * r2, 3)}`, color: C.warm, strong: true },
          { label: th ? 'อัตราส่วน' : 'ratio', value: '1 : 1 : √2' },
        ]
      : [
          { label: th ? 'ตรงข้าม 30°' : 'opp. 30°', value: `x = ${fmt(x, 2)}`, color: C.accent },
          { label: th ? 'ตรงข้าม 60°' : 'opp. 60°', value: `x√3 = ${fmt(x * r3, 3)}`, color: C.teal, strong: true },
          { label: th ? 'ตรงข้าม 90°' : 'opp. 90°', value: `2x = ${fmt(2 * x, 2)}`, color: C.warm, strong: true },
          { label: th ? 'อัตราส่วน' : 'ratio', value: '1 : √3 : 2' },
        ];
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'สามเหลี่ยมมุมฉากพิเศษ: ผ่าครึ่งจัตุรัส หรือผ่าครึ่งสามเหลี่ยมด้านเท่า', en: 'Special right triangles: half a square, or half an equilateral triangle' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'ชนิด' : 'Type'}
            value={kind}
            onChange={setKind}
            options={[
              { value: '45', label: '45°-45°-90°' },
              { value: '30', label: '30°-60°-90°' },
            ]}
          />
          <Slider label={th ? 'ด้านสั้น x' : 'Short side x'} value={x} min={1} max={10} step={0.5} onChange={setX} digits={1} />
        </>
      }
      readout={<Readout rows={rows} />}
    >
      <Stage w={560} h={300} label={th ? 'สามเหลี่ยมมุมฉากพิเศษ' : 'Special right triangle'}>
        {shape}
        <Label x={330} y={70} size={13} weight={700}>{th ? 'รูปร่างเหมือนเดิมทุกขนาด' : 'Same shape at every size,'}</Label>
        <Label x={330} y={92} size={13} weight={700}>{th ? '→ อัตราส่วนด้านคงที่' : 'so the side ratio is fixed'}</Label>
        <Label x={330} y={130} size={12} color={C.dim}>
          {kind === '45' ? (th ? 'x² + x² = (x√2)²' : 'x² + x² = (x√2)²') : th ? 'x² + (x√3)² = (2x)²' : 'x² + (x√3)² = (2x)²'}
        </Label>
        <Label x={330} y={152} size={12} color={C.dim}>
          {kind === '45' ? `${fmt(x * x, 2)} + ${fmt(x * x, 2)} = ${fmt(2 * x * x, 2)}` : `${fmt(x * x, 2)} + ${fmt(3 * x * x, 2)} = ${fmt(4 * x * x, 2)}`}
        </Label>
        <Label x={330} y={190} size={12} color={C.red}>
          {kind === '30' ? (th ? 'ระวัง: 60° เป็น 2 เท่าของ 30°' : 'Careful: 60° is twice 30°,') : th ? 'ขา = ด้านตรงข้ามมุมฉาก ÷ √2' : '{leg} = hypotenuse ÷ √2'}
        </Label>
        {kind === '30' && (
          <Label x={330} y={210} size={12} color={C.red}>
            {th ? 'แต่ด้าน x√3 ไม่ใช่ 2 เท่าของ x' : 'but the side x√3 is not twice x'}
          </Label>
        )}
      </Stage>
    </FigureFrame>
  );
}

// ── 5. Similar triangles: a parallel cut scales every side by k ───────────

function SimilarFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [k, setK] = useState(params?.k ?? 0.4);
  const ab = params?.ab ?? 10;
  const bc = params?.bc ?? 15;
  const anim = useAnim({ duration: 2 });
  useReplay(anim.reset, [k]);
  const kk = k * ease(anim.t / 1.5);
  const A = { x: 200, y: 30 },
    B = { x: 50, y: 270 },
    Cc = { x: 380, y: 270 };
  const D = { x: lerp(A.x, B.x, kk), y: lerp(A.y, B.y, kk) };
  const E = { x: lerp(A.x, Cc.x, kk), y: lerp(A.y, Cc.y, kk) };
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ตัดด้วยเส้นขนานกับฐาน ได้สามเหลี่ยมคล้าย: ด้าน × k, พื้นที่ × k²', en: 'A cut parallel to the base gives a similar triangle: sides × k, area × k²' }}
      anim={anim}
      controls={<Slider label={th ? 'อัตราส่วน k = AD / AB' : 'Scale k = AD / AB'} value={k} min={0.2} max={0.9} step={0.05} onChange={setK} />}
      readout={
        <Readout
          rows={[
            { label: 'AD = k · AB', value: `${fmt(k, 2)} × ${ab} = ${fmt(k * ab, 2)}`, color: C.accent },
            { label: 'DE = k · BC', value: `${fmt(k, 2)} × ${bc} = ${fmt(k * bc, 2)}`, color: C.accent },
            { label: 'DB = AB − AD', value: fmt(ab - k * ab, 2) },
            { label: th ? 'พื้นที่ ADE : ABC' : 'area ADE : ABC', value: `k² = ${fmt(k * k, 4)}`, strong: true, color: C.warm },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'สามเหลี่ยมคล้าย' : 'Similar triangles'}>
        <polygon points={`${A.x},${A.y} ${B.x},${B.y} ${Cc.x},${Cc.y}`} fill={C.paper} stroke={C.ink} strokeWidth={2} />
        <polygon points={`${A.x},${A.y} ${D.x},${D.y} ${E.x},${E.y}`} fill={C.warm} opacity={0.25} />
        <line x1={D.x} y1={D.y} x2={E.x} y2={E.y} stroke={C.accent} strokeWidth={3} />
        <Label x={A.x} y={A.y - 8} anchor="middle" size={14} weight={700}>A</Label>
        <Label x={B.x - 6} y={B.y + 18} size={14} weight={700}>B</Label>
        <Label x={Cc.x - 6} y={Cc.y + 18} size={14} weight={700}>C</Label>
        <Label x={D.x - 10} y={D.y + 4} anchor="end" size={14} weight={700} color={C.accent}>D</Label>
        <Label x={E.x + 10} y={E.y + 4} size={14} weight={700} color={C.accent}>E</Label>
        <Label x={(D.x + E.x) / 2} y={D.y - 6} anchor="middle" size={11} color={C.accent}>DE ∥ BC</Label>
        <Label x={410} y={70} size={13} weight={600}>{th ? 'มุมเท่ากันทุกมุม' : 'All angles match'}</Label>
        <Label x={410} y={92} size={12} color={C.dim}>{th ? '(มุมสมนัยของเส้นขนาน)' : '(corresponding angles)'}</Label>
        <Label x={410} y={126} size={13}>AD/AB = DE/BC</Label>
        <Label x={410} y={146} size={13}>= AE/AC = k</Label>
        <rect x={410} y={176} width={130} height={14} fill={C.grid} />
        <rect x={410} y={176} width={130 * k} height={14} fill={C.accent} />
        <Label x={410} y={206} size={11} color={C.dim}>{th ? `ด้าน: × ${fmt(k, 2)}` : `side: × ${fmt(k, 2)}`}</Label>
        <rect x={410} y={216} width={130} height={14} fill={C.grid} />
        <rect x={410} y={216} width={130 * k * k} height={14} fill={C.warm} />
        <Label x={410} y={246} size={11} color={C.dim}>{th ? `พื้นที่: × ${fmt(k * k, 3)}` : `area: × ${fmt(k * k, 3)}`}</Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 6. Arc length and sector area, in degrees or radians ──────────────────

function ArcSectorFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [r, setR] = useState(params?.r ?? 6);
  const [ang, setAng] = useState(params?.angle ?? 120);
  const [unit, setUnit] = useState<'deg' | 'rad'>('deg');
  const anim = useAnim({ duration: 1.8 });
  useReplay(anim.reset, [ang]);
  const a = ang * ease(anim.t / 1.4);
  const cx = 150,
    cy = 150,
    R = 115;
  const rad = (ang * Math.PI) / 180;
  const arc = r * rad;
  const sector = 0.5 * r * r * rad;
  const tri = 0.5 * r * r * Math.sin(rad);
  const end = polar(cx, cy, R, a);
  const startP = polar(cx, cy, R, 0);
  const rows =
    unit === 'deg'
      ? [
          { label: th ? 'สัดส่วนของวง' : 'fraction', value: `${ang}/360 = ${fmt(ang / 360, 4)}` },
          { label: '(θ/360)·2πr', value: `${piMul((ang / 360) * 2 * r, 3)} ≈ ${fmt(arc, 2)}`, color: C.warm, strong: true },
          { label: '(θ/360)·πr²', value: `${piMul((ang / 360) * r * r, 3)} ≈ ${fmt(sector, 2)}`, color: C.accent, strong: true },
          { label: th ? 'ส่วนของวงกลม' : 'segment', value: fmt(sector - tri, 2) },
        ]
      : [
          { label: 'θ (rad)', value: `${piText(ang)} ≈ ${fmt(rad, 3)}` },
          { label: 'rθ', value: `${fmt(r, 1)} × ${fmt(rad, 3)} ≈ ${fmt(arc, 2)}`, color: C.warm, strong: true },
          { label: '½r²θ', value: `½ × ${fmt(r * r, 2)} × ${fmt(rad, 3)} ≈ ${fmt(sector, 2)}`, color: C.accent, strong: true },
          { label: th ? 'ส่วนของวงกลม' : 'segment', value: `½r²(θ − sin θ) ≈ ${fmt(sector - tri, 2)}` },
        ];
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ความยาวส่วนโค้งและพื้นที่เซกเตอร์ = สัดส่วนของวงกลมทั้งวง', en: 'Arc length and sector area are a fraction of the whole circle' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'หน่วยมุม' : 'Angle unit'}
            value={unit}
            onChange={setUnit}
            options={[
              { value: 'deg', label: th ? 'องศา' : 'Degrees' },
              { value: 'rad', label: th ? 'เรเดียน' : 'Radians' },
            ]}
          />
          <Slider label={th ? 'รัศมี r' : 'Radius r'} value={r} min={1} max={12} step={0.5} onChange={setR} digits={1} />
          <Slider label={th ? 'มุมที่จุดศูนย์กลาง θ' : 'Central angle θ'} value={ang} min={10} max={350} step={5} unit="°" onChange={setAng} />
        </>
      }
      readout={<Readout rows={rows} />}
    >
      <Stage w={560} h={300} label={th ? 'เซกเตอร์ของวงกลม' : 'Sector of a circle'}>
        <circle cx={cx} cy={cy} r={R} fill={C.paper} stroke={C.ink} strokeWidth={1.5} />
        {a > 0.5 && <path d={wedgePath(cx, cy, R, 0, a)} fill={C.accent} opacity={0.2} />}
        {a > 0.5 && <path d={arcPath(cx, cy, R, 0, a)} fill="none" stroke={C.warm} strokeWidth={6} strokeLinecap="round" />}
        <line x1={cx} y1={cy} x2={startP.x} y2={startP.y} stroke={C.ink} strokeWidth={2} />
        <line x1={cx} y1={cy} x2={end.x} y2={end.y} stroke={C.ink} strokeWidth={2} />
        {a > 0.5 && <path d={arcPath(cx, cy, 26, 0, a)} fill="none" stroke={C.dim} strokeWidth={1.5} />}
        <circle cx={cx} cy={cy} r={4} fill={C.ink} />
        <Label x={cx + R / 2} y={cy + 18} anchor="middle" size={13} weight={700}>{`r = ${fmt(r, 1)}`}</Label>
        <Label x={cx + 30} y={cy - 30} size={12} color={C.dim}>{unit === 'deg' ? `${Math.round(a)}°` : piText(Math.round(a / 5) * 5)}</Label>
        <Label x={300} y={50} size={13} weight={700} color={C.warm}>{th ? 'ส่วนโค้ง = ระยะทางบนขอบ' : 'Arc length = distance along the edge'}</Label>
        <Label x={300} y={72} size={13} weight={700} color={C.accent}>{th ? 'เซกเตอร์ = ชิ้นพิซซ่า' : 'Sector = the pizza slice'}</Label>
        <Label x={300} y={110} size={12} color={C.dim}>{th ? `ขนาดส่วนโค้ง (องศา) = ${ang}° = มุมที่จุดศูนย์กลาง` : `Arc measure = ${ang}° = the central angle`}</Label>
        <Label x={300} y={132} size={12} color={C.dim}>{th ? 'ขนาดส่วนโค้ง (องศา) ≠ ความยาวส่วนโค้ง' : 'Arc measure (degrees) ≠ arc length'}</Label>
        <Label x={300} y={170} size={12} color={C.dim}>{`π rad = 180°  →  ${ang}° = ${piText(ang)} rad`}</Label>
        <Label x={300} y={192} size={12} color={C.dim}>{th ? `เส้นรอบวง 2πr = ${piMul(2 * r, 1)}` : `circumference 2πr = ${piMul(2 * r, 1)}`}</Label>
        <Label x={300} y={214} size={12} color={C.dim}>{th ? `พื้นที่วงกลม πr² = ${piMul(r * r, 2)}` : `circle area πr² = ${piMul(r * r, 2)}`}</Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 7. Circle equation (x − h)² + (y − k)² = r² ───────────────────────────

const signTerm = (v: string, n: number) => (n === 0 ? `${v}²` : n > 0 ? `(${v} − ${fmt(n, 1)})²` : `(${v} + ${fmt(-n, 1)})²`);
const lin = (coef: number, v: string) => (coef === 0 ? '' : coef > 0 ? ` + ${fmt(coef, 1)}${v}` : ` − ${fmt(-coef, 1)}${v}`);
const cons = (n: number) => (n === 0 ? '' : n > 0 ? ` + ${fmt(n, 1)}` : ` − ${fmt(-n, 1)}`);

function CircleEquationFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [h, setH] = useState(params?.h ?? 2);
  const [k, setK] = useState(params?.k ?? -1);
  const [r, setR] = useState(params?.r ?? 4);
  const anim = useAnim({ duration: 6, loop: true });
  const clip = useId();
  const S = 14,
    ox = 165,
    oy = 155;
  const px = (x: number) => ox + x * S;
  const py = (y: number) => oy - y * S;
  const t = (anim.t / 6) * 360;
  const Q = { x: h + r * Math.cos(deg(t)), y: k + r * Math.sin(deg(t)) };
  const D = -2 * h,
    E = -2 * k,
    F = h * h + k * k - r * r;
  const notes: string[] = [];
  if (Math.abs(h) === r) notes.push(th ? 'สัมผัสแกน y (|h| = r)' : 'touches the y-axis (|h| = r)');
  if (Math.abs(k) === r) notes.push(th ? 'สัมผัสแกน x (|k| = r)' : 'touches the x-axis (|k| = r)');
  if (h === 0 && k === 0) notes.push(th ? 'จุดศูนย์กลางที่จุดกำเนิด' : 'centred at the origin');
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'สมการวงกลม: ทุกจุดบนวงห่างจากจุดศูนย์กลาง (h, k) เท่ากับ r', en: 'Circle equation: every point is r away from the centre (h, k)' }}
      anim={anim}
      controls={
        <>
          <Slider label="h" value={h} min={-6} max={6} onChange={setH} />
          <Slider label="k" value={k} min={-6} max={6} onChange={setK} />
          <Slider label={th ? 'รัศมี r' : 'Radius r'} value={r} min={1} max={7} onChange={setR} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'จุดศูนย์กลาง' : 'centre', value: `(${h}, ${k})`, color: C.accent },
            { label: th ? 'รูปมาตรฐาน' : 'standard', value: `${signTerm('x', h)} + ${signTerm('y', k)} = ${r * r}`, strong: true },
            { label: th ? 'กระจายแล้ว' : 'expanded', value: `x² + y²${lin(D, 'x')}${lin(E, 'y')}${cons(F)} = 0` },
            { label: th ? 'จุด Q บนวง' : 'point Q', value: `(${fmt(Q.x, 2)}, ${fmt(Q.y, 2)})`, color: C.warm },
          ]}
        />
      }
    >
      <Stage w={560} h={310} label={th ? 'วงกลมบนระนาบ xy' : 'Circle in the xy-plane'}>
        <defs>
          <clipPath id={clip}>
            <rect x={px(-10)} y={py(10)} width={20 * S} height={20 * S} />
          </clipPath>
        </defs>
        <rect x={px(-10)} y={py(10)} width={20 * S} height={20 * S} fill={C.paper} stroke={C.grid} />
        {Array.from({ length: 21 }, (_, i) => i - 10).map((g) => (
          <g key={g}>
            <line x1={px(g)} y1={py(-10)} x2={px(g)} y2={py(10)} stroke={C.grid} strokeWidth={g % 5 === 0 ? 1 : 0.5} />
            <line x1={px(-10)} y1={py(g)} x2={px(10)} y2={py(g)} stroke={C.grid} strokeWidth={g % 5 === 0 ? 1 : 0.5} />
          </g>
        ))}
        <line x1={px(-10)} y1={py(0)} x2={px(10)} y2={py(0)} stroke={C.dim} strokeWidth={1.5} />
        <line x1={px(0)} y1={py(-10)} x2={px(0)} y2={py(10)} stroke={C.dim} strokeWidth={1.5} />
        <Label x={px(10) - 4} y={py(0) - 4} anchor="end" size={11} color={C.dim}>x</Label>
        <Label x={px(0) + 4} y={py(10) + 12} size={11} color={C.dim}>y</Label>
        <g clipPath={`url(#${clip})`}>
          <circle cx={px(h)} cy={py(k)} r={r * S} fill={C.accent} fillOpacity={0.08} stroke={C.accent} strokeWidth={2.5} />
          <line x1={px(h)} y1={py(k)} x2={px(Q.x)} y2={py(Q.y)} stroke={C.warm} strokeWidth={2} />
          <line x1={px(h)} y1={py(k)} x2={px(Q.x)} y2={py(k)} stroke={C.warm} strokeWidth={1} strokeDasharray="3 3" />
          <line x1={px(Q.x)} y1={py(k)} x2={px(Q.x)} y2={py(Q.y)} stroke={C.warm} strokeWidth={1} strokeDasharray="3 3" />
          <circle cx={px(Q.x)} cy={py(Q.y)} r={5} fill={C.warm} />
          <circle cx={px(h)} cy={py(k)} r={4} fill={C.accent} />
        </g>
        <Label x={340} y={50} size={13} weight={700}>{th ? 'พีทาโกรัสจากจุดศูนย์กลางถึง Q:' : 'Pythagoras from the centre to Q:'}</Label>
        <Label x={340} y={74} size={13}>(x − h)² + (y − k)² = r²</Label>
        <Label x={340} y={98} size={12} color={C.warm}>{`${fmt((Q.x - h) ** 2, 2)} + ${fmt((Q.y - k) ** 2, 2)} = ${r * r}`}</Label>
        <Label x={340} y={136} size={12} color={C.red}>{th ? 'เครื่องหมายกลับ: (x + 3)² → h = −3' : 'Signs flip: (x + 3)² → h = −3'}</Label>
        <Label x={340} y={158} size={12} color={C.red}>{th ? 'ขวามือคือ r² ไม่ใช่ r' : 'The right side is r², not r'}</Label>
        {notes.map((s, i) => (
          <Label key={s} x={340} y={196 + i * 22} size={12} weight={600} color={C.green}>
            {s}
          </Label>
        ))}
      </Stage>
    </FigureFrame>
  );
}

// ── 8. SOH-CAH-TOA on a right triangle ────────────────────────────────────

function SohcahtoaFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [theta, setTheta] = useState(params?.angle ?? 35);
  const [hyp, setHyp] = useState(params?.hyp ?? 10);
  const [ratio, setRatio] = useState<'sin' | 'cos' | 'tan'>('sin');
  const anim = useAnim({ duration: 1.6 });
  useReplay(anim.reset, [theta]);
  const a = theta * ease(anim.t / 1.2);
  const Hp = 240;
  const A = { x: 50, y: 270 };
  const Cc = { x: A.x + Hp * Math.cos(deg(a)), y: A.y };
  const B = { x: Cc.x, y: A.y - Hp * Math.sin(deg(a)) };
  const opp = hyp * Math.sin(deg(theta));
  const adj = hyp * Math.cos(deg(theta));
  const use = { sin: ['opp', 'hyp'], cos: ['adj', 'hyp'], tan: ['opp', 'adj'] }[ratio];
  const col = (side: string, base: string) => (use.includes(side) ? base : C.faint);
  const valueOf = { sin: opp / hyp, cos: adj / hyp, tan: opp / adj }[ratio];
  const words = {
    sin: th ? 'ข้าม / ฉาก' : 'opposite / hypotenuse',
    cos: th ? 'ชิด / ฉาก' : 'adjacent / hypotenuse',
    tan: th ? 'ข้าม / ชิด' : 'opposite / adjacent',
  }[ratio];
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'SOH-CAH-TOA: ตรีโกณคืออัตราส่วนของด้าน ขนาดรูปเปลี่ยน ค่าไม่เปลี่ยน', en: 'SOH-CAH-TOA: trig values are side ratios, so the size does not matter' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'อัตราส่วน' : 'Ratio'}
            value={ratio}
            onChange={setRatio}
            options={[
              { value: 'sin', label: 'sin (SOH)' },
              { value: 'cos', label: 'cos (CAH)' },
              { value: 'tan', label: 'tan (TOA)' },
            ]}
          />
          <Slider label={th ? 'มุม θ' : 'Angle θ'} value={theta} min={10} max={80} unit="°" onChange={setTheta} />
          <Slider label={th ? 'ด้านตรงข้ามมุมฉาก' : 'Hypotenuse'} value={hyp} min={1} max={30} onChange={setHyp} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'ข้าม = h·sin θ' : 'opp = h·sin θ', value: fmt(opp, 3), color: C.red },
            { label: th ? 'ชิด = h·cos θ' : 'adj = h·cos θ', value: fmt(adj, 3), color: C.accent },
            { label: `${ratio} ${theta}°`, value: `${words} = ${fmt(valueOf, 4)}`, strong: true },
            { label: `sin θ = cos(${90 - theta}°)`, value: fmt(Math.sin(deg(theta)), 4) },
            { label: 'sin²θ + cos²θ', value: fmt(Math.sin(deg(theta)) ** 2 + Math.cos(deg(theta)) ** 2, 4) },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'สามเหลี่ยมมุมฉาก' : 'Right triangle'}>
        <line x1={A.x} y1={A.y} x2={Cc.x} y2={Cc.y} stroke={col('adj', C.accent)} strokeWidth={5} strokeLinecap="round" />
        <line x1={Cc.x} y1={Cc.y} x2={B.x} y2={B.y} stroke={col('opp', C.red)} strokeWidth={5} strokeLinecap="round" />
        <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={col('hyp', C.ink)} strokeWidth={5} strokeLinecap="round" />
        <rect x={Cc.x - 14} y={Cc.y - 14} width={14} height={14} fill="none" stroke={C.ink} />
        {a > 1 && <path d={arcPath(A.x, A.y, 36, 0, a)} fill="none" stroke={C.warm} strokeWidth={2} />}
        <Label x={A.x + 42} y={A.y - 8} size={13} weight={700} color={C.warm}>θ</Label>
        <Label x={B.x - 6} y={B.y + 34} anchor="end" size={11} color={C.dim}>{`${90 - theta}°`}</Label>
        <Label x={(A.x + Cc.x) / 2} y={A.y + 20} anchor="middle" size={12} weight={700} color={C.accent}>{th ? `ชิด ${fmt(adj, 2)}` : `adj ${fmt(adj, 2)}`}</Label>
        <Label x={Cc.x + 8} y={(Cc.y + B.y) / 2} size={12} weight={700} color={C.red}>{th ? `ข้าม ${fmt(opp, 2)}` : `opp ${fmt(opp, 2)}`}</Label>
        <Label x={(A.x + B.x) / 2 - 10} y={(A.y + B.y) / 2 - 8} anchor="end" size={12} weight={700}>{th ? `ฉาก ${fmt(hyp, 1)}` : `hyp ${fmt(hyp, 1)}`}</Label>
        <Label x={330} y={40} size={13} weight={700}>SOH · CAH · TOA</Label>
        <Label x={330} y={64} size={12} color={C.dim}>sin = opp/hyp</Label>
        <Label x={330} y={84} size={12} color={C.dim}>cos = adj/hyp</Label>
        <Label x={330} y={104} size={12} color={C.dim}>tan = opp/adj = sin/cos</Label>
        <Label x={330} y={138} size={12} color={C.dim}>{th ? 'มุมแหลมอีกมุม = 90° − θ' : 'The other acute angle = 90° − θ'}</Label>
        <Label x={330} y={158} size={12} color={C.dim}>{th ? 'ด้านข้ามของ θ คือด้านชิดของมุมนั้น' : "θ's opposite is that angle's adjacent"}</Label>
        <Label x={330} y={178} size={12} color={C.dim}>{th ? '→ sin θ = cos(90° − θ)' : '→ sin θ = cos(90° − θ)'}</Label>
      </Stage>
    </FigureFrame>
  );
}

// ── 9. Unit circle: quadrant signs (ASTC), reference angle, exact values ──

const REF: Record<number, [string, string, string]> = {
  30: ['1/2', '√3/2', '√3/3'],
  45: ['√2/2', '√2/2', '1'],
  60: ['√3/2', '1/2', '√3'],
};
const UNDEF = '∞';
const neg = (s: string) => (s === '0' ? '0' : `−${s}`);
/** Exact sin, cos, tan for multiples of 30° and 45° (null otherwise). */
function exactTrig(a: number): [string, string, string] | null {
  const axis: Record<number, [string, string, string]> = {
    0: ['0', '1', '0'],
    90: ['1', '0', UNDEF],
    180: ['0', '−1', '0'],
    270: ['−1', '0', UNDEF],
    360: ['0', '1', '0'],
  };
  if (axis[a]) return axis[a]!;
  if (a % 30 !== 0 && a % 45 !== 0) return null;
  const q = a < 90 ? 1 : a < 180 ? 2 : a < 270 ? 3 : 4;
  const ref = q === 1 ? a : q === 2 ? 180 - a : q === 3 ? a - 180 : 360 - a;
  const base = REF[ref];
  if (!base) return null;
  const [s, c, t] = base;
  return [q <= 2 ? s : neg(s), q === 1 || q === 4 ? c : neg(c), q === 1 || q === 3 ? t : neg(t)];
}

function UnitCircleFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [ang, setAng] = useState(params?.angle ?? 150);
  const anim = useAnim({ duration: 2 });
  useReplay(anim.reset, [ang]);
  const a = ang * ease(anim.t / 1.5);
  const cx = 165,
    cy = 155,
    R = 120;
  const P = polar(cx, cy, R, a);
  const q = ang === 0 || ang === 360 ? 0 : ang % 90 === 0 ? -1 : ang < 90 ? 1 : ang < 180 ? 2 : ang < 270 ? 3 : 4;
  const ref = q === 1 ? ang : q === 2 ? 180 - ang : q === 3 ? ang - 180 : q === 4 ? 360 - ang : 0;
  const s = Math.sin(deg(ang)),
    c = Math.cos(deg(ang));
  const ex = exactTrig(ang);
  const undefinedTan = ang === 90 || ang === 270;
  // round away floating-point dust so 0 never prints as "−0"
  const num = (d: number, digits: number) => fmt(Math.abs(d) < 1e-9 ? 0 : d, digits);
  const showExact = (v: string | undefined, d: number) => (v ? `${v === '∞' ? (th ? 'ไม่นิยาม' : 'undefined') : v}${v !== '∞' ? `  (${num(d, 3)})` : ''}` : num(d, 3));
  const quadLabel = (n: number, x: number, y: number, txt: string) => (
    <g>
      <rect x={x - 34} y={y - 15} width={68} height={22} rx={6} fill={q === n ? C.accent : C.paper} opacity={q === n ? 0.9 : 1} stroke={C.grid} />
      <Label x={x} y={y + 1} anchor="middle" size={11} weight={700} color={q === n ? C.paper : C.dim}>
        {txt}
      </Label>
    </g>
  );
  // reference angle wedge: from the terminal side to the nearest x-axis
  const refPath =
    q === 1 ? wedgePath(cx, cy, 34, 0, a) : q === 2 ? wedgePath(cx, cy, 34, a, 180) : q === 3 ? wedgePath(cx, cy, 34, 180, a) : q === 4 ? wedgePath(cx, cy, 34, a, 360) : '';
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'วงกลมหนึ่งหน่วย: จุด (cos θ, sin θ), เครื่องหมายตามจตุภาค (ASTC) และมุมอ้างอิง', en: 'Unit circle: the point (cos θ, sin θ), quadrant signs (ASTC) and the reference angle' }}
      anim={anim}
      controls={<Slider label={th ? 'มุม θ (เริ่มจากแกน x บวก ทวนเข็ม)' : 'Angle θ (from +x axis, anticlockwise)'} value={ang} min={0} max={360} step={15} unit="°" onChange={setAng} />}
      readout={
        <Readout
          rows={[
            { label: 'θ', value: `${ang}° = ${piText(ang)} rad` },
            { label: th ? 'มุมอ้างอิง' : 'reference', value: q > 0 ? `${ref}°` : '—', color: C.warm },
            { label: 'sin θ', value: showExact(ex?.[0], s), color: C.red, strong: true },
            { label: 'cos θ', value: showExact(ex?.[1], c), color: C.accent, strong: true },
            { label: 'tan θ', value: undefinedTan ? (th ? 'ไม่นิยาม' : 'undefined') : showExact(ex?.[2], s / c), strong: true },
          ]}
        />
      }
    >
      <Stage w={560} h={310} label={th ? 'วงกลมหนึ่งหน่วย' : 'Unit circle'}>
        <circle cx={cx} cy={cy} r={R} fill={C.paper} stroke={C.faint} strokeWidth={2} />
        <line x1={cx - R - 18} y1={cy} x2={cx + R + 18} y2={cy} stroke={C.dim} />
        <line x1={cx} y1={cy + R + 14} x2={cx} y2={cy - R - 14} stroke={C.dim} />
        {quadLabel(1, cx + 72, cy - 128, th ? 'I: ทุกตัว +' : 'I: All +')}
        {quadLabel(2, cx - 72, cy - 128, th ? 'II: sin +' : 'II: Sin +')}
        {quadLabel(3, cx - 72, cy + 142, th ? 'III: tan +' : 'III: Tan +')}
        {quadLabel(4, cx + 72, cy + 142, th ? 'IV: cos +' : 'IV: Cos +')}
        {refPath && <path d={refPath} fill={C.warm} opacity={0.35} />}
        <line x1={P.x} y1={P.y} x2={P.x} y2={cy} stroke={C.red} strokeWidth={3} />
        <line x1={cx} y1={cy} x2={P.x} y2={cy} stroke={C.accent} strokeWidth={3} />
        <line x1={cx} y1={cy} x2={P.x} y2={P.y} stroke={C.ink} strokeWidth={2.5} />
        {a > 1 && <path d={arcPath(cx, cy, 18, 0, a)} fill="none" stroke={C.ink} strokeWidth={1.5} />}
        <circle cx={P.x} cy={P.y} r={6} fill={C.ink} />
        <Label x={P.x + (P.x >= cx ? 8 : -8)} y={P.y + (P.y <= cy ? -8 : 18)} anchor={P.x >= cx ? 'start' : 'end'} size={11}>
          {`(${num(Math.cos(deg(a)), 2)}, ${num(Math.sin(deg(a)), 2)})`}
        </Label>
        <Label x={340} y={40} size={13} weight={700}>{th ? 'หาค่าโดยไม่ใช้เครื่องคิดเลข' : 'Without a calculator'}</Label>
        <Label x={340} y={64} size={12}>{th ? '1. ดูจตุภาค → เครื่องหมาย' : '1. Quadrant → sign'}</Label>
        <Label x={340} y={84} size={12}>{th ? '2. มุมอ้างอิง (มุมแหลมถึงแกน x)' : '2. Reference angle to the x-axis'}</Label>
        <Label x={340} y={104} size={12}>{th ? '3. ค่าจากสามเหลี่ยมพิเศษ' : '3. Value from a special triangle'}</Label>
        <Label x={340} y={124} size={12}>{th ? '4. ใส่เครื่องหมายจากข้อ 1' : '4. Attach the sign from step 1'}</Label>
        <Label x={340} y={164} size={12} color={C.dim}>{th ? 'แท่งแดง = sin (แนวตั้ง)' : '{red bar} = sin ({up}/down)'}</Label>
        <Label x={340} y={184} size={12} color={C.dim}>{th ? 'แท่งน้ำเงิน = cos (แนวนอน)' : 'blue {bar} = cos (left/right)'}</Label>
        <Label x={340} y={204} size={12} color={C.dim}>tan = sin / cos</Label>
        {q > 0 && (
          <Label x={340} y={240} size={12} weight={700} color={C.warm}>
            {q === 2 ? `180° − ${ang}° = ${ref}°` : q === 3 ? `${ang}° − 180° = ${ref}°` : q === 4 ? `360° − ${ang}° = ${ref}°` : `${ref}°`}
          </Label>
        )}
      </Stage>
    </FigureFrame>
  );
}

// ── 10. Solids: volume = base × height, ⅓ for points, spheres ─────────────

type Solid = 'box' | 'cyl' | 'cone' | 'pyr' | 'sph' | 'hemi';

function SolidsFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const shapes: Solid[] = ['box', 'cyl', 'cone', 'pyr', 'sph', 'hemi'];
  const [shape, setShape] = useState<Solid>(shapes[params?.shape ?? 1] ?? 'cyl');
  const [r, setR] = useState(params?.r ?? 3);
  const [w, setW] = useState(params?.w ?? 4);
  const [h, setH] = useState(params?.h ?? 6);
  const anim = useAnim({ duration: 2.2 });
  useReplay(anim.reset, [shape, r, w, h]);
  const p = ease(anim.t / 1.8);
  const clip = useId();
  const round = shape === 'cyl' || shape === 'cone' || shape === 'sph' || shape === 'hemi';
  const hasH = shape !== 'sph' && shape !== 'hemi';
  // sizes in units: width across, height up
  const across = round ? 2 * r : shape === 'box' ? r + 0.5 * w : 1.5 * r;
  const tall = shape === 'sph' ? 2 * r : shape === 'hemi' ? r : h + (shape === 'box' ? 0.35 * w : shape === 'pyr' ? 0.35 * r : 0);
  const s = Math.min(210 / across, 200 / Math.max(tall, 1), 26);
  const cx = 150,
    base = 258;
  let body: ReactElement = <g />;
  let ghost: ReactElement | null = null;
  let V = 0,
    SA = 0,
    vText = '',
    saText = '';
  const ry = (rr: number) => rr * 0.32;
  if (shape === 'box') {
    const L = r * s,
      H = h * s,
      dx = 0.5 * w * s * 0.87,
      dy = 0.5 * w * s * 0.5;
    const x0 = cx - (L + dx) / 2;
    body = (
      <g>
        <polygon points={`${x0},${base} ${x0 + L},${base} ${x0 + L},${base - H} ${x0},${base - H}`} fill={C.accent} fillOpacity={0.15} stroke={C.ink} strokeWidth={2} />
        <polygon points={`${x0},${base - H} ${x0 + dx},${base - H - dy} ${x0 + L + dx},${base - H - dy} ${x0 + L},${base - H}`} fill={C.accent} fillOpacity={0.08} stroke={C.ink} strokeWidth={2} />
        <polygon points={`${x0 + L},${base} ${x0 + L + dx},${base - dy} ${x0 + L + dx},${base - H - dy} ${x0 + L},${base - H}`} fill={C.accent} fillOpacity={0.25} stroke={C.ink} strokeWidth={2} />
        <Label x={x0 + L / 2} y={base + 18} anchor="middle" size={12} weight={700}>{`l = ${fmt(r, 1)}`}</Label>
        <Label x={x0 + L + dx / 2 + 6} y={base - dy / 2 + 14} size={12} weight={700}>{`b = ${fmt(w, 1)}`}</Label>
        <Label x={x0 - 6} y={base - H / 2} anchor="end" size={12} weight={700}>{`h = ${fmt(h, 1)}`}</Label>
      </g>
    );
    V = r * w * h;
    SA = 2 * (r * w + w * h + h * r);
    vText = `lbh = ${fmt(r, 1)} × ${fmt(w, 1)} × ${fmt(h, 1)} = ${fmt(V, 2)}`;
    saText = `2(lb + bh + hl) = ${fmt(SA, 2)}`;
  } else if (shape === 'cyl' || shape === 'cone') {
    const R = r * s,
      H = h * s;
    const sides =
      shape === 'cyl' ? (
        <path
          d={`M ${cx - R} ${base} L ${cx - R} ${base - H} A ${R} ${ry(R)} 0 0 1 ${cx + R} ${base - H} L ${cx + R} ${base} A ${R} ${ry(R)} 0 0 1 ${cx - R} ${base} Z`}
          fill={C.accent}
          fillOpacity={0.15}
          stroke={C.ink}
          strokeWidth={2}
        />
      ) : (
        <path d={`M ${cx - R} ${base} L ${cx} ${base - H} L ${cx + R} ${base} A ${R} ${ry(R)} 0 0 1 ${cx - R} ${base} Z`} fill={C.accent} fillOpacity={0.15} stroke={C.ink} strokeWidth={2} />
      );
    body = (
      <g>
        {sides}
        <ellipse cx={cx} cy={base} rx={R} ry={ry(R)} fill="none" stroke={C.ink} strokeWidth={1.2} strokeDasharray="4 4" />
        {shape === 'cyl' && <ellipse cx={cx} cy={base - H} rx={R} ry={ry(R)} fill={C.accent} fillOpacity={0.1} stroke={C.ink} strokeWidth={2} />}
        <line x1={cx} y1={base} x2={cx + R} y2={base} stroke={C.warm} strokeWidth={2} />
        <Label x={cx + R / 2} y={base + 18} anchor="middle" size={12} weight={700} color={C.warm}>{`r = ${fmt(r, 1)}`}</Label>
        <line x1={cx} y1={base} x2={cx} y2={base - H} stroke={C.dim} strokeDasharray="3 3" />
        <Label x={cx + 6} y={base - H / 2} size={12} weight={700}>{`h = ${fmt(h, 1)}`}</Label>
      </g>
    );
    if (shape === 'cyl') {
      V = Math.PI * r * r * h;
      SA = 2 * Math.PI * r * (r + h);
      vText = `πr²h = ${piMul(r * r * h, 2)} ≈ ${fmt(V, 2)}`;
      saText = `2πr(r + h) = ${piMul(2 * r * (r + h), 2)} ≈ ${fmt(SA, 2)}`;
    } else {
      const l = Math.hypot(r, h);
      V = (Math.PI * r * r * h) / 3;
      SA = Math.PI * r * (l + r);
      vText = `⅓πr²h = ${piMul((r * r * h) / 3, 2)} ≈ ${fmt(V, 2)}`;
      saText = `πr(l + r), l = ${fmt(l, 2)} → ${fmt(SA, 2)}`;
      ghost = (
        <path d={`M ${cx - R} ${base} L ${cx - R} ${base - H} L ${cx + R} ${base - H} L ${cx + R} ${base}`} fill="none" stroke={C.faint} strokeWidth={1.5} strokeDasharray="5 4" />
      );
    }
  } else if (shape === 'pyr') {
    const L = r * s,
      H = h * s,
      dx = 0.5 * r * s * 0.87,
      dy = 0.5 * r * s * 0.5;
    const x0 = cx - (L + dx) / 2;
    const apex = { x: x0 + (L + dx) / 2, y: base - dy / 2 - H };
    body = (
      <g>
        <polygon points={`${x0},${base} ${x0 + L},${base} ${x0 + L + dx},${base - dy} ${x0 + dx},${base - dy}`} fill={C.accent} fillOpacity={0.08} stroke={C.ink} strokeWidth={1.2} strokeDasharray="4 4" />
        <polygon points={`${x0},${base} ${x0 + L},${base} ${apex.x},${apex.y}`} fill={C.accent} fillOpacity={0.18} stroke={C.ink} strokeWidth={2} />
        <polygon points={`${x0 + L},${base} ${x0 + L + dx},${base - dy} ${apex.x},${apex.y}`} fill={C.accent} fillOpacity={0.3} stroke={C.ink} strokeWidth={2} />
        <line x1={apex.x} y1={apex.y} x2={apex.x} y2={base - dy / 2} stroke={C.dim} strokeDasharray="3 3" />
        <Label x={x0 + L / 2} y={base + 18} anchor="middle" size={12} weight={700}>{`a = ${fmt(r, 1)}`}</Label>
        <Label x={apex.x + 6} y={base - H / 2} size={12} weight={700}>{`h = ${fmt(h, 1)}`}</Label>
      </g>
    );
    const slant = Math.hypot(r / 2, h);
    V = (r * r * h) / 3;
    SA = r * r + 2 * r * slant;
    vText = `⅓a²h = ${fmt(V, 2)}`;
    saText = `a² + ½(4a)(slant ${fmt(slant, 2)}) = ${fmt(SA, 2)}`;
  } else {
    const R = r * s;
    const cy = shape === 'sph' ? base - R : base;
    body =
      shape === 'sph' ? (
        <g>
          <circle cx={cx} cy={cy} r={R} fill={C.accent} fillOpacity={0.15} stroke={C.ink} strokeWidth={2} />
          <ellipse cx={cx} cy={cy} rx={R} ry={ry(R)} fill="none" stroke={C.ink} strokeWidth={1.2} strokeDasharray="4 4" />
          <line x1={cx} y1={cy} x2={cx + R} y2={cy} stroke={C.warm} strokeWidth={2} />
          <Label x={cx + R / 2} y={cy - 6} anchor="middle" size={12} weight={700} color={C.warm}>{`r = ${fmt(r, 1)}`}</Label>
        </g>
      ) : (
        <g>
          <path d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy} A ${R} ${ry(R)} 0 0 1 ${cx - R} ${cy} Z`} fill={C.accent} fillOpacity={0.15} stroke={C.ink} strokeWidth={2} />
          <ellipse cx={cx} cy={cy} rx={R} ry={ry(R)} fill="none" stroke={C.ink} strokeWidth={1.2} />
          <line x1={cx} y1={cy} x2={cx + R} y2={cy} stroke={C.warm} strokeWidth={2} />
          <Label x={cx + R / 2} y={cy + 20} anchor="middle" size={12} weight={700} color={C.warm}>{`r = ${fmt(r, 1)}`}</Label>
        </g>
      );
    ghost = (
      <rect x={cx - R} y={shape === 'sph' ? cy - R : cy - R} width={2 * R} height={shape === 'sph' ? 2 * R : R} fill="none" stroke={C.faint} strokeWidth={1.5} strokeDasharray="5 4" />
    );
    if (shape === 'sph') {
      V = (4 / 3) * Math.PI * r ** 3;
      SA = 4 * Math.PI * r * r;
      vText = `(4/3)πr³ = ${piMul((4 / 3) * r ** 3, 2)} ≈ ${fmt(V, 2)}`;
      saText = `4πr² = ${piMul(4 * r * r, 2)} ≈ ${fmt(SA, 2)}`;
    } else {
      V = (2 / 3) * Math.PI * r ** 3;
      SA = 3 * Math.PI * r * r;
      vText = `(2/3)πr³ = ${piMul((2 / 3) * r ** 3, 2)} ≈ ${fmt(V, 2)}`;
      saText = `2πr² + πr² = 3πr² = ${piMul(3 * r * r, 2)}`;
    }
  }
  const note = {
    box: th ? 'ปริมาตร = พื้นที่ฐาน × สูง: ชั้นบาง ๆ ของฐานซ้อนกันสูง h' : 'Volume = base area × height: thin copies of the base stacked h high',
    cyl: th ? 'ฐานเป็นวงกลม πr² ซ้อนกันสูง h' : 'A circle of area πr² stacked h high',
    cone: th ? 'กรวย = ⅓ ของทรงกระบอก (เส้นประ) ที่ฐานและสูงเท่ากัน' : 'A cone is ⅓ of the cylinder (dashed) with the same base and height',
    pyr: th ? 'พีระมิด = ⅓ ของปริซึมที่ฐานและสูงเท่ากัน' : 'A pyramid is ⅓ of the prism with the same base and height',
    sph: th ? 'ทรงกลม = ⅔ ของทรงกระบอกที่ครอบพอดี (อาร์คิมิดีส)' : 'A sphere is ⅔ of the cylinder that just holds it (Archimedes)',
    hemi: th ? 'ครึ่งทรงกลม = ครึ่งหนึ่งของ (4/3)πr³' : 'A hemisphere is half of (4/3)πr³',
  }[shape];
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ปริมาตรและพื้นที่ผิวของทรงสามมิติ', en: 'Volume and surface area of solids' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'รูปทรง' : 'Solid'}
            value={shape}
            onChange={setShape}
            options={[
              { value: 'box', label: th ? 'ทรงสี่เหลี่ยม' : 'Box' },
              { value: 'cyl', label: th ? 'ทรงกระบอก' : 'Cylinder' },
              { value: 'cone', label: th ? 'กรวย' : 'Cone' },
              { value: 'pyr', label: th ? 'พีระมิด' : 'Pyramid' },
              { value: 'sph', label: th ? 'ทรงกลม' : 'Sphere' },
              { value: 'hemi', label: th ? 'ครึ่งทรงกลม' : 'Hemisphere' },
            ]}
          />
          <Slider label={round ? (th ? 'รัศมี r' : 'Radius r') : shape === 'box' ? (th ? 'ยาว l' : 'Length l') : th ? 'ด้านฐาน a' : 'Base side a'} value={r} min={1} max={10} step={0.5} onChange={setR} digits={1} />
          {shape === 'box' && <Slider label={th ? 'กว้าง b' : 'Breadth b'} value={w} min={1} max={10} step={0.5} onChange={setW} digits={1} />}
          {hasH && <Slider label={th ? 'สูง h' : 'Height h'} value={h} min={1} max={12} step={0.5} onChange={setH} digits={1} />}
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'ปริมาตร V' : 'volume V', value: vText, strong: true, color: C.accent },
            { label: th ? 'พื้นที่ผิวทั้งหมด' : 'total surface', value: saText, strong: true, color: C.warm },
          ]}
        />
      }
    >
      <Stage w={560} h={300} label={th ? 'ทรงสามมิติ' : 'Solid'}>
        <defs>
          <clipPath id={clip}>
            <rect x={0} y={base + 40 - (base + 40) * p} width={300} height={(base + 40) * p} />
          </clipPath>
        </defs>
        {ghost}
        <g clipPath={`url(#${clip})`}>{body}</g>
        <Label x={320} y={50} size={13} weight={700}>{th ? 'สูตร' : 'Formula'}</Label>
        <Label x={320} y={74} size={12} color={C.accent}>{vText.split(' = ')[0]}</Label>
        <Label x={320} y={96} size={12} color={C.warm}>{saText.split(' = ')[0].split(',')[0]}</Label>
        <Label x={320} y={136} size={12} color={C.dim}>{note.length > 46 ? note.slice(0, note.lastIndexOf(' ', 46)) : note}</Label>
        {note.length > 46 && (
          <Label x={320} y={156} size={12} color={C.dim}>
            {note.slice(note.lastIndexOf(' ', 46) + 1)}
          </Label>
        )}
        <Label x={320} y={200} size={12} color={C.dim}>{th ? `V ≈ ${fmt(V, 2)} หน่วย³` : `V ≈ ${fmt(V, 2)} units³`}</Label>
        <Label x={320} y={220} size={12} color={C.dim}>{th ? `พื้นที่ผิว ≈ ${fmt(SA, 2)} หน่วย²` : `surface ≈ ${fmt(SA, 2)} units²`}</Label>
      </Stage>
    </FigureFrame>
  );
}

export const mathGeoFigures: Record<string, ComponentType<FigureProps>> = {
  'mge-parallel': ParallelFigure,
  'mge-polygon': PolygonFigure,
  'mge-tri-ineq': TriangleInequalityFigure,
  'mge-special': SpecialTrianglesFigure,
  'mge-similar': SimilarFigure,
  'mge-arc-sector': ArcSectorFigure,
  'mge-circle-eq': CircleEquationFigure,
  'mge-sohcahtoa': SohcahtoaFigure,
  'mge-unit-circle': UnitCircleFigure,
  'mge-solids': SolidsFigure,
};
