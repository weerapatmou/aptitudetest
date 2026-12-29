import { useEffect, useId, useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import type { FigureProps } from '../types';
import { Axes, C, FigureFrame, Label, Readout, Slider, Stage, Toggle, deg, fmt, useAnim } from './kit';

// Figures for Tang Light & optics (Schaum's ch. 36–40); ids start with pop-.
// Sign convention (the book's): s_o > 0 for a real object; s_i > 0 for a real
// image, s_i < 0 for a virtual one; f > 0 for a concave mirror or converging
// lens, f < 0 for a convex mirror or diverging lens. m = −s_i/s_o (negative =
// inverted); its size |m| = |s_i/s_o| is the book's "linear magnification".

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Replays the animation whenever one of the inputs changes. */
function useReplay(reset: () => void, deps: unknown[]) {
  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** A clip-path id that is safe inside url(#…). */
function useClipId() {
  return `pop-clip-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

/** Approximate colour of visible light of wavelength λ (nm). */
export function waveColor(nm: number): string {
  let r = 0;
  let g = 0;
  let b = 0;
  if (nm < 440) [r, g, b] = [(440 - nm) / 60, 0, 1];
  else if (nm < 490) [r, g, b] = [0, (nm - 440) / 50, 1];
  else if (nm < 510) [r, g, b] = [0, 1, (510 - nm) / 20];
  else if (nm < 580) [r, g, b] = [(nm - 510) / 70, 1, 0];
  else if (nm < 645) [r, g, b] = [1, (645 - nm) / 65, 0];
  else [r, g, b] = [1, 0, 0];
  const k = nm < 420 ? 0.4 + (0.6 * (nm - 380)) / 40 : nm > 680 ? 0.4 + (0.6 * (750 - nm)) / 70 : 1;
  const to = (v: number) => Math.round(255 * clamp(v * k, 0, 1) ** 0.8);
  return `rgb(${to(r)}, ${to(g)}, ${to(b)})`;
}

/** A light ray with marching dashes (the dashes stand still under reduced motion). */
function Ray({ x1, y1, x2, y2, t, color = C.warm, width = 2, virtual = false, opacity = 1 }: { x1: number; y1: number; x2: number; y2: number; t: number; color?: string; width?: number; virtual?: boolean; opacity?: number }) {
  if (virtual) return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.3} strokeDasharray="4 4" opacity={0.75 * opacity} />;
  return (
    <g opacity={opacity}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={0.35} />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="10 12" strokeDashoffset={-t * 45} />
    </g>
  );
}

/** An upright or inverted arrow standing on the axis. */
function Arrow({ x, base, tip, color, dashed = false, label }: { x: number; base: number; tip: number; color: string; dashed?: boolean; label?: string }) {
  const up = tip < base;
  const head = Math.min(10, Math.abs(tip - base) * 0.5);
  if (Math.abs(tip - base) < 1) return null;
  return (
    <g>
      <line x1={x} y1={base} x2={x} y2={tip + (up ? head : -head)} stroke={color} strokeWidth={3.5} strokeDasharray={dashed ? '5 4' : undefined} />
      <path d={`M ${x} ${tip} L ${x - 6} ${tip + (up ? head : -head)} L ${x + 6} ${tip + (up ? head : -head)} Z`} fill={color} opacity={dashed ? 0.7 : 1} />
      {label && (
        <Label x={x} y={up ? tip - 6 : tip + 16} anchor="middle" size={11} color={color} weight={700}>
          {label}
        </Label>
      )}
    </g>
  );
}

const unit = (dx: number, dy: number): [number, number] => {
  const L = Math.hypot(dx, dy) || 1;
  return [dx / L, dy / L];
};

type ImageInfo = { si: number; m: number; infinite: boolean };

/** Mirror / thin-lens equation 1/s_o + 1/s_i = 1/f, with power P = 1/f (0 for a plane mirror). */
function solveImage(so: number, P: number): ImageInfo {
  const D = P - 1 / so;
  if (Math.abs(D) < 1e-6) return { si: Infinity, m: Infinity, infinite: true };
  const si = 1 / D;
  return { si, m: -si / so, infinite: false };
}

function describe(img: ImageInfo, th: boolean) {
  if (img.infinite) return th ? 'ภาพอยู่ที่อนันต์ (รังสีสะท้อน/หักเหขนานกัน)' : 'Image at infinity (rays leave parallel)';
  const real = img.si > 0;
  const size = Math.abs(img.m);
  const sz = Math.abs(size - 1) < 0.005 ? (th ? 'ขนาดเท่าวัตถุ' : 'same size') : size > 1 ? (th ? 'ขยาย' : 'enlarged') : th ? 'ย่อ' : 'reduced';
  return th ? `${real ? 'ภาพจริง หัวกลับ' : 'ภาพเสมือน หัวตั้ง'} ${sz}` : `${real ? 'Real, inverted' : 'Virtual, erect'}, ${sz}`;
}

// ─── Ch. 36 · Plane, concave and convex mirrors ─────────────────────────────

type MirrorKind = 'plane' | 'concave' | 'convex';

function MirrorFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const clip = useClipId();
  const [kind, setKind] = useState<MirrorKind>(params?.kind === 0 ? 'plane' : params?.kind === 2 ? 'convex' : 'concave');
  const [so, setSo] = useState(params?.so ?? 40);
  const [fAbs, setFAbs] = useState(params?.f ?? 25);
  const anim = useAnim({ duration: 8, loop: true });
  useReplay(anim.reset, [kind, so, fAbs]);
  const t = anim.t;

  const W = 560;
  const H = 300;
  const axis = 150;
  const xm = 380;
  const k = 4; // px per cm
  const ho = 44;
  const f = kind === 'plane' ? Infinity : kind === 'concave' ? fAbs : -fAbs;
  const P = kind === 'plane' ? 0 : 1 / f;
  const img = solveImage(so, P);
  const xo = xm - so * k;
  const yt = axis - ho;
  const far = 900;

  // Principal rays: parallel → through F; through the vertex → mirrored; through F → parallel.
  const rays: { hit: [number, number]; dir: [number, number] }[] = [];
  rays.push({ hit: [xm, yt], dir: kind === 'plane' ? [-1, 0] : unit(-fAbs * k, (kind === 'concave' ? 1 : -1) * (axis - yt)) });
  rays.push({ hit: [xm, axis], dir: unit(-(xm - xo), axis - yt) });
  if (kind !== 'plane') {
    const xF = kind === 'concave' ? xm - fAbs * k : xm + fAbs * k;
    if (Math.abs(xF - xo) > 2) {
      const yh = yt + ((axis - yt) * (xm - xo)) / (xF - xo);
      if (Math.abs(yh - axis) < 135) rays.push({ hit: [xm, yh], dir: [-1, 0] });
    }
  }
  const xi = xm - img.si * k;
  const yi = axis - img.m * ho;
  const virtual = !img.infinite && img.si < 0;
  const sag = kind === 'concave' ? -14 : kind === 'convex' ? 14 : 0;
  const marks: { x: number; label: string }[] =
    kind === 'plane'
      ? []
      : [
          { x: kind === 'concave' ? xm - fAbs * k : xm + fAbs * k, label: 'F' },
          { x: kind === 'concave' ? xm - 2 * fAbs * k : xm + 2 * fAbs * k, label: 'C' },
        ];

  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กระจกเงา: ลากระยะวัตถุแล้วดูภาพเปลี่ยน (รังสีหลัก 3 เส้น)', en: 'Mirrors: drag the object distance and watch the image (three principal rays)' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'ชนิดกระจก' : 'Mirror type'}
            value={kind}
            onChange={setKind}
            options={[
              { value: 'plane', label: th ? 'กระจกเงาราบ' : 'Plane' },
              { value: 'concave', label: th ? 'กระจกเว้า' : 'Concave' },
              { value: 'convex', label: th ? 'กระจกนูน' : 'Convex' },
            ]}
          />
          <Slider label={th ? 'ระยะวัตถุ s_o' : 'Object distance s_o'} value={so} min={5} max={80} step={1} unit="cm" onChange={setSo} />
          {kind !== 'plane' && <Slider label={th ? 'ความยาวโฟกัส |f| (= R/2)' : 'Focal length |f| (= R/2)'} value={fAbs} min={10} max={30} step={1} unit="cm" onChange={setFAbs} />}
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'f', value: kind === 'plane' ? '∞' : `${fmt(f, 0)} cm` },
            { label: '1/s_i = 1/f − 1/s_o', value: img.infinite ? '0' : `${fmt(1 / img.si, 4)} /cm` },
            { label: 's_i', value: img.infinite ? '∞' : `${fmt(img.si, 1)} cm`, strong: true, color: virtual ? C.violet : C.green },
            { label: 'm = −s_i/s_o', value: img.infinite ? '∞' : fmt(img.m, 2) },
            { label: th ? 'ภาพ' : 'Image', value: describe(img, th) },
          ]}
        />
      }
    >
      <Stage w={W} h={H} label={th ? 'แผนภาพรังสีของกระจกเงา' : 'Ray diagram for a mirror'}>
        <defs>
          <clipPath id={clip}>
            <rect x={0} y={0} width={W} height={H} rx={12} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clip})`}>
          <line x1={10} y1={axis} x2={W - 10} y2={axis} stroke={C.dim} strokeDasharray="6 5" />
          {/* mirror and its silvered back */}
          <path d={`M ${xm + sag} ${axis - 120} Q ${xm - sag} ${axis} ${xm + sag} ${axis + 120}`} fill="none" stroke={C.ink} strokeWidth={4} />
          {Array.from({ length: 12 }, (_, i) => {
            const y = axis - 112 + i * 20;
            const p = (y - (axis - 120)) / 240;
            const x = (1 - p) ** 2 * (xm + sag) + 2 * (1 - p) * p * (xm - sag) + p * p * (xm + sag);
            return <line key={i} x1={x + 2} y1={y} x2={x + 10} y2={y - 8} stroke={C.dim} strokeWidth={1.2} />;
          })}
          {marks.map((mk) => (
            <g key={mk.label}>
              <circle cx={mk.x} cy={axis} r={3.5} fill={C.ink} />
              <Label x={mk.x} y={axis + 18} anchor="middle" size={12} weight={700}>
                {mk.label}
              </Label>
            </g>
          ))}
          {/* incoming and reflected rays */}
          {rays.map((r, i) => (
            <g key={i}>
              <Ray x1={xo} y1={yt} x2={r.hit[0]} y2={r.hit[1]} t={t} />
              <Ray x1={r.hit[0]} y1={r.hit[1]} x2={r.hit[0] + r.dir[0] * far} y2={r.hit[1] + r.dir[1] * far} t={t} color={C.accent} />
              {virtual && <Ray x1={r.hit[0]} y1={r.hit[1]} x2={xi} y2={yi} t={t} color={C.violet} virtual />}
            </g>
          ))}
          <Arrow x={xo} base={axis} tip={yt} color={C.ink} label={th ? 'วัตถุ' : 'object'} />
          {!img.infinite && <Arrow x={xi} base={axis} tip={clamp(yi, -50, H + 50)} color={virtual ? C.violet : C.green} dashed={virtual} label={th ? 'ภาพ' : 'image'} />}
        </g>
        <Label x={20} y={24} size={12} color={C.dim}>
          {th ? 'ด้านหน้ากระจก: s > 0 (ภาพจริง)' : '{In front:} s > 0 (real image)'}
        </Label>
        <Label x={W - 14} y={24} anchor="end" size={12} color={C.dim}>
          {th ? 'หลังกระจก: s_i < 0 (ภาพเสมือน)' : 'Behind: s_i < 0 (virtual)'}
        </Label>
        {!img.infinite && (xi < 0 || xi > W) && (
          <Label x={W / 2} y={H - 12} anchor="middle" size={12} color={C.red} weight={600}>
            {th ? `ภาพอยู่นอกกรอบ (s_i = ${fmt(img.si, 0)} cm)` : `Image is off the picture (s_i = ${fmt(img.si, 0)} cm)`}
          </Label>
        )}
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 37 · Snell's law, critical angle, total internal reflection ───────

function SnellFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [n1, setN1] = useState(params?.n1 ?? 1.0);
  const [n2, setN2] = useState(params?.n2 ?? 1.5);
  const [a1, setA1] = useState(params?.angle ?? 40);
  const anim = useAnim({ duration: 8, loop: true });
  useReplay(anim.reset, [n1, n2, a1]);
  const t = anim.t;
  const W = 560;
  const H = 300;
  const ox = 280;
  const oy = 150;
  const L = 150;
  const s1 = Math.sin(deg(a1));
  const s2 = (n1 * s1) / n2;
  const tir = s2 > 1;
  const a2 = tir ? NaN : (Math.asin(s2) * 180) / Math.PI;
  const crit = n1 > n2 ? (Math.asin(n2 / n1) * 180) / Math.PI : NaN;
  const shade = (n: number) => clamp((n - 1) / 1.6, 0, 1);
  const arc = (r: number, fromDeg: number, toDeg: number, down: boolean) => {
    const sy = down ? 1 : -1;
    const p1 = [ox + r * Math.sin(deg(fromDeg)), oy + sy * r * Math.cos(deg(fromDeg))];
    const p2 = [ox + r * Math.sin(deg(toDeg)), oy + sy * r * Math.cos(deg(toDeg))];
    const sweep = (toDeg > fromDeg) === down ? 0 : 1;
    return `M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${sweep} ${p2[0]} ${p2[1]}`;
  };
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กฎของสเนลล์ มุมวิกฤต และการสะท้อนกลับหมด', en: "Snell's law, the critical angle and total internal reflection" }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'ดัชนีหักเหตัวกลางบน n₁' : 'Upper index n₁'} value={n1} min={1} max={2.42} step={0.01} onChange={setN1} />
          <Slider label={th ? 'ดัชนีหักเหตัวกลางล่าง n₂' : 'Lower index n₂'} value={n2} min={1} max={2.42} step={0.01} onChange={setN2} />
          <Slider label={th ? 'มุมตกกระทบ θ₁ (วัดจากเส้นแนวฉาก)' : 'Angle of incidence θ₁ (from the normal)'} value={a1} min={0} max={89} step={1} unit="°" onChange={setA1} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'n₁ sinθ₁', value: fmt(n1 * s1, 3) },
            { label: 'sinθ₂ = n₁ sinθ₁ / n₂', value: fmt(s2, 3) },
            { label: 'θ₂', value: tir ? (th ? 'ไม่มี (> 1)' : 'none (> 1)') : `${fmt(a2, 1)}°`, strong: true, color: tir ? C.red : C.green },
            { label: 'θ_c = sin⁻¹(n₂/n₁)', value: Number.isFinite(crit) ? `${fmt(crit, 1)}°` : th ? 'ไม่มี (n₁ ≤ n₂)' : 'none (n₁ ≤ n₂)' },
            { label: th ? 'สถานะ' : 'Result', value: tir ? (th ? 'สะท้อนกลับหมด (TIR)' : 'Total internal reflection') : n2 > n1 ? (th ? 'เบนเข้าหาเส้นแนวฉาก' : 'Bends toward the normal') : n2 < n1 ? (th ? 'เบนออกจากเส้นแนวฉาก' : 'Bends away from the normal') : th ? 'ไม่เบน' : 'No bending' },
          ]}
        />
      }
    >
      <Stage w={W} h={H} label={th ? 'รังสีหักเหที่รอยต่อตัวกลาง' : 'A ray refracting at a boundary'}>
        <rect x={0} y={0} width={W} height={oy} rx={12} fill={C.accent} opacity={0.06 + 0.3 * shade(n1)} />
        <rect x={0} y={oy} width={W} height={H - oy} fill={C.accent} opacity={0.06 + 0.3 * shade(n2)} />
        <line x1={10} y1={oy} x2={W - 10} y2={oy} stroke={C.ink} strokeWidth={2} />
        <line x1={ox} y1={10} x2={ox} y2={H - 10} stroke={C.dim} strokeDasharray="6 5" />
        <Label x={ox + 6} y={22} size={11} color={C.dim}>
          {th ? 'เส้นแนวฉาก (normal)' : 'normal'}
        </Label>
        <Label x={20} y={30} size={14} weight={700}>
          {`n₁ = ${fmt(n1, 2)}`}
        </Label>
        <Label x={20} y={H - 16} size={14} weight={700}>
          {`n₂ = ${fmt(n2, 2)}`}
        </Label>
        <Ray x1={ox - L * s1} y1={oy - L * Math.cos(deg(a1))} x2={ox} y2={oy} t={t} color={C.warm} width={3} />
        <Ray x1={ox} y1={oy} x2={ox + L * s1} y2={oy - L * Math.cos(deg(a1))} t={t} color={C.warm} width={tir ? 3 : 1.6} opacity={tir ? 1 : 0.45} />
        {!tir && <Ray x1={ox} y1={oy} x2={ox + L * s2} y2={oy + L * Math.cos(Math.asin(s2))} t={t} color={C.accent} width={3} />}
        {a1 > 2 && <path d={arc(42, -a1, 0, false)} fill="none" stroke={C.warm} strokeWidth={1.5} />}
        {a1 > 2 && (
          <Label x={ox - 40} y={oy - 48} size={12} color={C.warm} weight={700}>
            θ₁
          </Label>
        )}
        {!tir && a2 > 2 && <path d={arc(52, 0, a2, true)} fill="none" stroke={C.accent} strokeWidth={1.5} />}
        {!tir && a2 > 2 && (
          <Label x={ox + 18} y={oy + 70} size={12} color={C.accent} weight={700}>
            θ₂
          </Label>
        )}
        {tir && (
          <Label x={W - 16} y={oy + 40} anchor="end" size={14} color={C.red} weight={700}>
            {th ? `θ₁ > θ_c = ${fmt(crit, 1)}° : ไม่มีรังสีหักเห` : `θ₁ > θ_c = ${fmt(crit, 1)}°: no refracted ray`}
          </Label>
        )}
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 37 · Prism dispersion ──────────────────────────────────────────────

/** Vector form of Snell's law. d = unit travel direction, nrm = unit normal pointing back toward the incoming side. */
function refractVec(d: [number, number], nrm: [number, number], eta: number): [number, number] | null {
  const cosi = -(nrm[0] * d[0] + nrm[1] * d[1]);
  const sin2t = eta * eta * (1 - cosi * cosi);
  if (sin2t > 1) return null;
  const cost = Math.sqrt(1 - sin2t);
  return [eta * d[0] + (eta * cosi - cost) * nrm[0], eta * d[1] + (eta * cosi - cost) * nrm[1]];
}

const PRISM_COLORS = [
  { nm: 700, color: '#dc2626' },
  { nm: 600, color: '#f59e0b' },
  { nm: 550, color: '#16a34a' },
  { nm: 470, color: '#2563eb' },
  { nm: 400, color: '#7c3aed' },
];
/** Dense flint glass, Cauchy fit: n = 1.600 + 0.0110 / λ² (λ in µm). */
const flint = (nm: number) => 1.6 + 0.011 / (nm / 1000) ** 2;

function PrismFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const clip = useClipId();
  const [A, setA] = useState(params?.apex ?? 60);
  const [inc, setInc] = useState(params?.inc ?? 50);
  const anim = useAnim({ duration: 8, loop: true });
  useReplay(anim.reset, [A, inc]);
  const t = anim.t;
  const W = 560;
  const H = 320;
  const half = deg(A / 2);
  const side = 220;
  const apex: [number, number] = [250, 50];
  const uL: [number, number] = [-Math.sin(half), Math.cos(half)];
  const uR: [number, number] = [Math.sin(half), Math.cos(half)];
  const bl: [number, number] = [apex[0] + side * uL[0], apex[1] + side * uL[1]];
  const br: [number, number] = [apex[0] + side * uR[0], apex[1] + side * uR[1]];
  const hit1: [number, number] = [apex[0] + 0.55 * side * uL[0], apex[1] + 0.55 * side * uL[1]];
  const nOutL: [number, number] = [-Math.cos(half), -Math.sin(half)];
  const nOutR: [number, number] = [Math.cos(half), -Math.sin(half)];
  const dirAng = half - deg(inc);
  const dIn: [number, number] = [Math.cos(dirAng), Math.sin(dirAng)];
  const start: [number, number] = [hit1[0] - 220 * dIn[0], hit1[1] - 220 * dIn[1]];

  const traced = PRISM_COLORS.map(({ nm, color }) => {
    const n = flint(nm);
    const tIn = refractVec(dIn, nOutL, 1 / n)!;
    // meet the right face: hit1 + s·tIn = apex + w·uR
    const det = tIn[0] * -uR[1] - tIn[1] * -uR[0];
    const rx = apex[0] - hit1[0];
    const ry = apex[1] - hit1[1];
    const s = (rx * -uR[1] - ry * -uR[0]) / det;
    const w = (tIn[0] * ry - tIn[1] * rx) / det;
    if (!(w > 0 && w < side) || s <= 0) {
      // hits the base instead
      const sb = (bl[1] - hit1[1]) / tIn[1];
      return { nm, color, n, inside: [hit1[0] + sb * tIn[0], hit1[1] + sb * tIn[1]] as [number, number], out: null as [number, number] | null, dev: NaN, tir: false };
    }
    const hit2: [number, number] = [hit1[0] + s * tIn[0], hit1[1] + s * tIn[1]];
    const out = refractVec(tIn, [-nOutR[0], -nOutR[1]], n);
    const dev = out ? Math.abs(Math.atan2(out[1], out[0]) - Math.atan2(dIn[1], dIn[0])) * (180 / Math.PI) : NaN;
    return { nm, color, n, inside: hit2, out, dev, tir: !out };
  });
  const red = traced[0]!;
  const violet = traced[traced.length - 1]!;
  const anyTir = traced.some((r) => r.tir);
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'ปริซึมแยกแสงขาว (Dispersion): สีม่วงหักเหมากที่สุด สีแดงน้อยที่สุด', en: 'A prism disperses white light: violet bends most, red least' }}
      anim={anim}
      controls={
        <>
          <Slider label={th ? 'มุมยอดปริซึม A' : 'Apex angle A'} value={A} min={30} max={70} step={1} unit="°" onChange={setA} />
          <Slider label={th ? 'มุมตกกระทบที่หน้าแรก i' : 'Angle of incidence at the first face i'} value={inc} min={20} max={80} step={1} unit="°" onChange={setInc} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: th ? 'n (แดง 700 nm)' : 'n (red, 700 nm)', value: fmt(red.n, 3) },
            { label: th ? 'n (ม่วง 400 nm)' : 'n (violet, 400 nm)', value: fmt(violet.n, 3) },
            { label: th ? 'มุมเบี่ยงเบน D แดง' : 'Deviation D, red', value: Number.isFinite(red.dev) ? `${fmt(red.dev, 1)}°` : '—', color: '#dc2626' },
            { label: th ? 'มุมเบี่ยงเบน D ม่วง' : 'Deviation D, violet', value: Number.isFinite(violet.dev) ? `${fmt(violet.dev, 1)}°` : '—', color: '#7c3aed' },
            { label: th ? 'ความกว้างสเปกตรัม' : 'Spread', value: Number.isFinite(red.dev) && Number.isFinite(violet.dev) ? `${fmt(violet.dev - red.dev, 2)}°` : '—', strong: true },
          ]}
        />
      }
    >
      <Stage w={W} h={H} label={th ? 'แสงขาวผ่านปริซึม' : 'White light through a prism'}>
        <defs>
          <clipPath id={clip}>
            <rect x={0} y={0} width={W} height={H} rx={12} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clip})`}>
          <path d={`M ${apex[0]} ${apex[1]} L ${br[0]} ${br[1]} L ${bl[0]} ${bl[1]} Z`} fill={C.accent} opacity={0.12} stroke={C.ink} strokeWidth={2} />
          <line x1={hit1[0] - 40 * nOutL[0]} y1={hit1[1] - 40 * nOutL[1]} x2={hit1[0] + 50 * nOutL[0]} y2={hit1[1] + 50 * nOutL[1]} stroke={C.dim} strokeDasharray="4 4" />
          <Ray x1={start[0]} y1={start[1]} x2={hit1[0]} y2={hit1[1]} t={t} color={C.ink} width={3} />
          {traced.map((r) => (
            <g key={r.nm}>
              <line x1={hit1[0]} y1={hit1[1]} x2={r.inside[0]} y2={r.inside[1]} stroke={r.color} strokeWidth={1.6} />
              {r.out && <Ray x1={r.inside[0]} y1={r.inside[1]} x2={r.inside[0] + 400 * r.out[0]} y2={r.inside[1] + 400 * r.out[1]} t={t} color={r.color} width={2.2} />}
            </g>
          ))}
          <Label x={apex[0]} y={apex[1] - 8} anchor="middle" size={12} weight={700}>
            {`A = ${A}°`}
          </Label>
        </g>
        <Label x={18} y={H - 14} size={11} color={C.dim}>
          {th ? 'แก้วฟลินต์ n ≈ 1.62–1.67 (แต่ละสีหักเหไม่เท่ากัน)' : 'Flint glass, n ≈ 1.62–1.67 (each colour refracts differently)'}
        </Label>
        {anyTir && (
          <Label x={W - 14} y={24} anchor="end" size={12} color={C.red} weight={700}>
            {th ? 'บางสีสะท้อนกลับหมดที่หน้าที่สอง' : 'Some colours are totally reflected at the second face'}
          </Label>
        )}
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 38 · Converging and diverging thin lenses ──────────────────────────

function LensFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const clip = useClipId();
  const [kind, setKind] = useState<'conv' | 'div'>(params?.kind === 1 ? 'div' : 'conv');
  const [so, setSo] = useState(params?.so ?? 25);
  const [fAbs, setFAbs] = useState(params?.f ?? 15);
  const anim = useAnim({ duration: 8, loop: true });
  useReplay(anim.reset, [kind, so, fAbs]);
  const t = anim.t;
  const W = 560;
  const H = 300;
  const axis = 150;
  const xl = 270;
  const k = 4;
  const ho = 44;
  const f = kind === 'conv' ? fAbs : -fAbs;
  const img = solveImage(so, 1 / f);
  const xo = xl - so * k;
  const yt = axis - ho;
  const sgn = kind === 'conv' ? 1 : -1;
  const far = 900;
  const rays: { hit: [number, number]; dir: [number, number] }[] = [];
  rays.push({ hit: [xl, yt], dir: unit(fAbs * k, sgn * (axis - yt)) });
  rays.push({ hit: [xl, axis], dir: unit(xl - xo, axis - yt) });
  const xF = xl - f * k; // the focus the third ray heads for (near side for converging, far side for diverging)
  if (Math.abs(xF - xo) > 2) {
    const yh = yt + ((axis - yt) * (xl - xo)) / (xF - xo);
    if (Math.abs(yh - axis) < 135) rays.push({ hit: [xl, yh], dir: [1, 0] });
  }
  const xi = xl + img.si * k;
  const yi = axis - img.m * ho;
  const virtual = !img.infinite && img.si < 0;
  const lensPath =
    kind === 'conv'
      ? `M ${xl} ${axis - 115} Q ${xl + 22} ${axis} ${xl} ${axis + 115} Q ${xl - 22} ${axis} ${xl} ${axis - 115} Z`
      : `M ${xl - 12} ${axis - 115} L ${xl + 12} ${axis - 115} Q ${xl + 1} ${axis} ${xl + 12} ${axis + 115} L ${xl - 12} ${axis + 115} Q ${xl - 1} ${axis} ${xl - 12} ${axis - 115} Z`;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'เลนส์บาง: ลากระยะวัตถุแล้วดูตำแหน่งและชนิดของภาพ', en: 'Thin lens: drag the object distance and watch the image' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'ชนิดเลนส์' : 'Lens type'}
            value={kind}
            onChange={setKind}
            options={[
              { value: 'conv', label: th ? 'เลนส์นูน (รวมแสง)' : 'Converging' },
              { value: 'div', label: th ? 'เลนส์เว้า (กระจายแสง)' : 'Diverging' },
            ]}
          />
          <Slider label={th ? 'ระยะวัตถุ s_o' : 'Object distance s_o'} value={so} min={4} max={60} step={1} unit="cm" onChange={setSo} />
          <Slider label={th ? 'ความยาวโฟกัส |f|' : 'Focal length |f|'} value={fAbs} min={8} max={30} step={1} unit="cm" onChange={setFAbs} />
        </>
      }
      readout={
        <Readout
          rows={[
            { label: 'f', value: `${fmt(f, 0)} cm` },
            { label: 'P = 1/f {(m)}', value: `${fmt(100 / f, 2)} D` },
            { label: 's_i = 1/(1/f − 1/s_o)', value: img.infinite ? '∞' : `${fmt(img.si, 1)} cm`, strong: true, color: virtual ? C.violet : C.green },
            { label: 'm = −s_i/s_o', value: img.infinite ? '∞' : fmt(img.m, 2) },
            { label: th ? 'ภาพ' : 'Image', value: describe(img, th) },
          ]}
        />
      }
    >
      <Stage w={W} h={H} label={th ? 'แผนภาพรังสีของเลนส์บาง' : 'Ray diagram for a thin lens'}>
        <defs>
          <clipPath id={clip}>
            <rect x={0} y={0} width={W} height={H} rx={12} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clip})`}>
          <line x1={10} y1={axis} x2={W - 10} y2={axis} stroke={C.dim} strokeDasharray="6 5" />
          <path d={lensPath} fill={C.accent} opacity={0.18} stroke={C.accent} strokeWidth={2} />
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={xl + s * fAbs * k} cy={axis} r={3.5} fill={C.ink} />
              <Label x={xl + s * fAbs * k} y={axis + 18} anchor="middle" size={12} weight={700}>
                {s < 0 ? 'F' : "F'"}
              </Label>
              <circle cx={xl + 2 * s * fAbs * k} cy={axis} r={2.5} fill={C.dim} />
              <Label x={xl + 2 * s * fAbs * k} y={axis + 18} anchor="middle" size={11} color={C.dim}>
                2F
              </Label>
            </g>
          ))}
          {rays.map((r, i) => (
            <g key={i}>
              <Ray x1={xo} y1={yt} x2={r.hit[0]} y2={r.hit[1]} t={t} />
              <Ray x1={r.hit[0]} y1={r.hit[1]} x2={r.hit[0] + r.dir[0] * far} y2={r.hit[1] + r.dir[1] * far} t={t} color={C.accent} />
              {virtual && <Ray x1={r.hit[0]} y1={r.hit[1]} x2={xi} y2={yi} t={t} color={C.violet} virtual />}
            </g>
          ))}
          <Arrow x={xo} base={axis} tip={yt} color={C.ink} label={th ? 'วัตถุ' : 'object'} />
          {!img.infinite && <Arrow x={xi} base={axis} tip={clamp(yi, -50, H + 50)} color={virtual ? C.violet : C.green} dashed={virtual} label={th ? 'ภาพ' : 'image'} />}
        </g>
        <Label x={W - 14} y={24} anchor="end" size={12} color={C.dim}>
          {th ? 'ภาพจริงอยู่ฝั่งขวา (s_i > 0)' : 'Real images form on the right (s_i > 0)'}
        </Label>
        {!img.infinite && (xi < 0 || xi > W) && (
          <Label x={W / 2} y={H - 12} anchor="middle" size={12} color={C.red} weight={600}>
            {th ? `ภาพอยู่นอกกรอบ (s_i = ${fmt(img.si, 0)} cm)` : `Image is off the picture (s_i = ${fmt(img.si, 0)} cm)`}
          </Label>
        )}
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 39 · Microscope and telescope ──────────────────────────────────────

function ScopeFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const clip = useClipId();
  const [mode, setMode] = useState<'micro' | 'tele'>(params?.mode === 1 ? 'tele' : 'micro');
  const [fo, setFo] = useState(params?.fo ?? 0.8);
  const [fe, setFe] = useState(params?.fe ?? 2.5);
  const [qo, setQo] = useState(params?.qo ?? 16);
  const [tfo, setTfo] = useState(params?.tfo ?? 90);
  const [tfe, setTfe] = useState(params?.tfe ?? 3);
  const anim = useAnim({ duration: 8, loop: true });
  useReplay(anim.reset, [mode, fo, fe, qo, tfo, tfe]);
  const t = anim.t;
  const W = 560;
  const H = 300;
  const axis = 150;
  const lens = (x: number, half: number, color: string) => (
    <path d={`M ${x} ${axis - half} Q ${x + 14} ${axis} ${x} ${axis + half} Q ${x - 14} ${axis} ${x} ${axis - half} Z`} fill={color} opacity={0.2} stroke={color} strokeWidth={2} />
  );

  let drawing: ReactNode;
  let rows: { label: ReactNode; value: ReactNode; strong?: boolean; color?: string }[];
  if (mode === 'micro') {
    const so = 1 / (1 / fo - 1 / qo);
    const mo = qo / fo - 1;
    const se = (25 * fe) / (25 + fe); // eyepiece object distance for a final image at 25 cm
    const me = 25 / fe + 1;
    const k = 440 / (so + qo + se + 3);
    const xObj = 40;
    const x1 = xObj + so * k;
    const xI = x1 + qo * k;
    const xe = xI + se * k;
    const hI = 58; // drawn image height; the object is drawn hI / mo tall so every ray is exact
    const hO = hI / mo;
    const yOt = axis - hO;
    const yIt = axis + hI;
    const xFe = xe + fe * k;
    const dirC = unit(xe - xI, axis - yIt);
    const dirP = unit(xFe - xe, axis - yIt);
    const xFinal = xe - 25 * k;
    drawing = (
      <g>
        {lens(x1, 40, C.accent)}
        {lens(xe, 100, C.teal)}
        <Label x={x1} y={axis - 48} anchor="middle" size={11} weight={700} color={C.accent}>
          {th ? 'เลนส์ใกล้วัตถุ' : 'objective'}
        </Label>
        <Label x={xe} y={axis - 108} anchor="middle" size={11} weight={700} color={C.teal}>
          {th ? 'เลนส์ใกล้ตา' : 'eyepiece'}
        </Label>
        <circle cx={x1 + fo * k} cy={axis} r={2.5} fill={C.ink} />
        <circle cx={xFe} cy={axis} r={2.5} fill={C.ink} />
        <Ray x1={xObj} y1={yOt} x2={x1} y2={yOt} t={t} />
        <Ray x1={x1} y1={yOt} x2={xI} y2={yIt} t={t} color={C.accent} />
        <Ray x1={xObj} y1={yOt} x2={xI} y2={yIt} t={t} color={C.accent} />
        <Ray x1={xI} y1={yIt} x2={xe} y2={yIt} t={t} color={C.accent} />
        <Ray x1={xe} y1={yIt} x2={xe + 400 * dirP[0]} y2={yIt + 400 * dirP[1]} t={t} color={C.teal} />
        <Ray x1={xI} y1={yIt} x2={xI + 400 * dirC[0]} y2={yIt + 400 * dirC[1]} t={t} color={C.teal} />
        <Ray x1={xe} y1={yIt} x2={xe - 900 * dirP[0]} y2={yIt - 900 * dirP[1]} t={t} color={C.violet} virtual />
        <Ray x1={xI} y1={yIt} x2={xI - 900 * dirC[0]} y2={yIt - 900 * dirC[1]} t={t} color={C.violet} virtual />
        <Arrow x={xObj} base={axis} tip={yOt} color={C.ink} />
        <Arrow x={xI} base={axis} tip={yIt} color={C.green} label={th ? 'ภาพจริง' : 'real image'} />
        {xFinal > 0 && <Arrow x={xFinal} base={axis} tip={axis + hI * (25 / se)} color={C.violet} dashed />}
        <Label x={14} y={H - 12} size={11} color={C.dim}>
          {th ? `ภาพสุดท้ายเป็นภาพเสมือน หัวกลับ ห่างเลนส์ใกล้ตา 25 cm${xFinal <= 0 ? ' (เลยกรอบไปทางซ้าย)' : ''}` : `Final image: virtual, inverted, 25 cm from the eyepiece${xFinal <= 0 ? ' (off to the left)' : ''}`}
        </Label>
      </g>
    );
    rows = [
      { label: 's_o = 1/(1/f_o − 1/q_o)', value: `${fmt(so, 3)} cm` },
      { label: 'm_o = q_o/f_o − 1', value: fmt(mo, 1) },
      { label: 'm_e = 25/f_e + 1', value: fmt(me, 1) },
      { label: 'M = m_o × m_e', value: fmt(mo * me, 0), strong: true, color: C.accent },
    ];
  } else {
    const k = 440 / (tfo + tfe);
    const xo = 60;
    const xF = xo + tfo * k;
    const xe = xF + tfe * k;
    const tanA = Math.min(50 / (tfo * k), (Math.tan(deg(38)) * tfe) / tfo);
    const Q: [number, number] = [xF, axis + tfo * k * tanA];
    const outDir = unit(xe - xF, axis - Q[1]);
    const hits = [-36, 0, 36];
    drawing = (
      <g>
        {lens(xo, 70, C.accent)}
        {lens(xe, 100, C.teal)}
        <Label x={xo} y={axis - 78} anchor="middle" size={11} weight={700} color={C.accent}>
          {th ? 'เลนส์ใกล้วัตถุ f_o' : 'objective f_o'}
        </Label>
        <Label x={xe} y={axis - 108} anchor="middle" size={11} weight={700} color={C.teal}>
          {th ? 'เลนส์ใกล้ตา f_e' : 'eyepiece f_e'}
        </Label>
        <line x1={xF} y1={axis - 60} x2={xF} y2={axis + 80} stroke={C.dim} strokeDasharray="3 4" />
        <Label x={xF} y={axis - 66} anchor="middle" size={11} color={C.dim}>
          {th ? 'จุดโฟกัสร่วม' : 'shared focus'}
        </Label>
        {hits.map((h) => {
          const y0 = axis + h;
          const ye = y0 + ((Q[1] - y0) * (xe - xo)) / (xF - xo);
          return (
            <g key={h}>
              <Ray x1={10} y1={y0 - (xo - 10) * tanA} x2={xo} y2={y0} t={t} />
              <Ray x1={xo} y1={y0} x2={xe} y2={ye} t={t} color={C.accent} />
              <Ray x1={xe} y1={ye} x2={xe + 200 * outDir[0]} y2={ye + 200 * outDir[1]} t={t} color={C.teal} />
            </g>
          );
        })}
        <Label x={14} y={H - 12} size={11} color={C.dim}>
          {th ? 'มุมในภาพขยายเกินจริงเพื่อให้เห็นชัด: รังสีออกทำมุมใหญ่กว่ารังสีเข้า f_o/f_e เท่า (ภาพหัวกลับ)' : 'Angles exaggerated: rays leave at f_o/f_e times the entry angle (image inverted)'}
        </Label>
      </g>
    );
    rows = [
      { label: 'M = f_o / f_e', value: fmt(tfo / tfe, 1), strong: true, color: C.accent },
      { label: th ? 'ความยาวกล้อง = f_o + f_e' : 'Length = f_o + f_e', value: `${fmt(tfo + tfe, 1)} cm` },
      { label: th ? 'ภาพ' : 'Image', value: th ? 'หัวกลับ' : 'inverted' },
    ];
  }
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'กล้องจุลทรรศน์และกล้องโทรทรรศน์: เลนส์สองชิ้นทำงานต่อกัน', en: 'Microscope and telescope: two lenses working in series' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'อุปกรณ์' : 'Instrument'}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'micro', label: th ? 'กล้องจุลทรรศน์' : 'Microscope' },
              { value: 'tele', label: th ? 'กล้องโทรทรรศน์' : 'Telescope' },
            ]}
          />
          {mode === 'micro' ? (
            <>
              <Slider label={th ? 'โฟกัสเลนส์ใกล้วัตถุ f_o' : 'Objective focal length f_o'} value={fo} min={0.4} max={2} step={0.1} unit="cm" onChange={setFo} />
              <Slider label={th ? 'โฟกัสเลนส์ใกล้ตา f_e' : 'Eyepiece focal length f_e'} value={fe} min={1} max={5} step={0.5} unit="cm" onChange={setFe} />
              <Slider label={th ? 'ระยะภาพจากเลนส์ใกล้วัตถุ q_o' : 'Objective image distance q_o'} value={qo} min={10} max={20} step={1} unit="cm" onChange={setQo} />
            </>
          ) : (
            <>
              <Slider label={th ? 'โฟกัสเลนส์ใกล้วัตถุ f_o' : 'Objective focal length f_o'} value={tfo} min={20} max={120} step={5} unit="cm" onChange={setTfo} />
              <Slider label={th ? 'โฟกัสเลนส์ใกล้ตา f_e' : 'Eyepiece focal length f_e'} value={tfe} min={1} max={10} step={0.5} unit="cm" onChange={setTfe} />
            </>
          )}
        </>
      }
      readout={<Readout rows={rows} />}
    >
      <Stage w={W} h={H} label={th ? 'ทางเดินแสงในกล้อง' : 'Ray paths in the instrument'}>
        <defs>
          <clipPath id={clip}>
            <rect x={0} y={0} width={W} height={H} rx={12} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clip})`}>
          <line x1={10} y1={axis} x2={W - 10} y2={axis} stroke={C.dim} strokeDasharray="6 5" />
          {drawing}
        </g>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 40 · Double-slit interference and single-slit diffraction ─────────

function SlitsFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const clip = useClipId();
  const [mode, setMode] = useState<'double' | 'single'>(params?.mode === 1 ? 'single' : 'double');
  const [lam, setLam] = useState(params?.lambda ?? 550);
  const [d, setD] = useState(params?.d ?? 0.25);
  const [a, setA] = useState(params?.a ?? 0.08);
  const [L, setL] = useState(params?.L ?? 1.2);
  const anim = useAnim({ duration: 6, loop: true });
  useReplay(anim.reset, [mode, lam, d, a, L]);
  const t = anim.t;
  const W = 560;
  const H = 300;
  const top = 30;
  const bot = 270;
  const mid = (top + bot) / 2;
  const Ymax = mode === 'double' ? 10 : 30; // mm shown either side of the centre
  const lamMm = lam * 1e-6;
  const Lmm = L * 1000;
  const intensity = (yMm: number) => {
    if (mode === 'double') return Math.cos((Math.PI * d * yMm) / (lamMm * Lmm)) ** 2;
    const b = (Math.PI * a * yMm) / (lamMm * Lmm);
    return Math.abs(b) < 1e-9 ? 1 : (Math.sin(b) / b) ** 2;
  };
  const rowsN = 240;
  const col = waveColor(lam);
  const screenX = 330;
  const plotX = 380;
  const plotW = 150;
  const pts: string[] = [];
  const strips: ReactNode[] = [];
  for (let i = 0; i <= rowsN; i++) {
    const y = top + ((bot - top) * i) / rowsN;
    const yMm = ((mid - y) / ((bot - top) / 2)) * Ymax;
    const I = intensity(yMm);
    pts.push(`${i ? 'L' : 'M'} ${(plotX + I * plotW).toFixed(1)} ${y.toFixed(1)}`);
    if (i < rowsN) strips.push(<rect key={i} x={screenX - 12} y={y} width={24} height={(bot - top) / rowsN + 0.6} fill={col} opacity={I} />);
  }
  const barrier = 120;
  const slitYs = mode === 'double' ? [mid - 22, mid + 22] : [mid];
  const waveLen = 18;
  const phase = (t * 30) % waveLen;
  const spacing = mode === 'double' ? (lamMm * Lmm) / d : (lamMm * Lmm) / a; // Δy or first-dark y, in mm
  const rows =
    mode === 'double'
      ? [
          { label: 'sinθ₁ = λ/d', value: fmt(lamMm / d, 5) },
          { label: 'Δy = λL/d', value: `${fmt(spacing, 2)} mm`, strong: true, color: C.accent },
          { label: th ? 'แถบมืดแรก y = Δy/2' : 'First dark y = Δy/2', value: `${fmt(spacing / 2, 2)} mm` },
          { label: th ? 'แถบสว่างที่ m: y = mλL/d' : 'Bright m: y = mλL/d', value: `m = 3 → ${fmt(3 * spacing, 2)} mm` },
        ]
      : [
          { label: 'sinθ₁ = λ/D', value: fmt(lamMm / a, 4) },
          { label: th ? 'แถบมืดแรก y₁ = λL/D' : 'First dark y₁ = λL/D', value: `${fmt(spacing, 2)} mm`, strong: true, color: C.accent },
          { label: th ? 'ความกว้างแถบกลาง = 2λL/D' : 'Central width = 2λL/D', value: `${fmt(2 * spacing, 2)} mm` },
        ];
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'การแทรกสอดสองช่อง และการเลี้ยวเบนช่องเดี่ยว', en: 'Double-slit interference and single-slit diffraction' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'ชนิดช่อง' : 'Slits'}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'double', label: th ? 'สองช่อง (Young)' : 'Double slit (Young)' },
              { value: 'single', label: th ? 'ช่องเดี่ยว' : 'Single slit' },
            ]}
          />
          <Slider label={th ? 'ความยาวคลื่น λ' : 'Wavelength λ'} value={lam} min={400} max={700} step={10} unit="nm" onChange={setLam} />
          {mode === 'double' ? (
            <Slider label={th ? 'ระยะห่างระหว่างช่อง d' : 'Slit separation d'} value={d} min={0.1} max={0.6} step={0.01} unit="mm" onChange={setD} />
          ) : (
            <Slider label={th ? 'ความกว้างช่อง D' : 'Slit width D'} value={a} min={0.02} max={0.2} step={0.01} unit="mm" onChange={setA} />
          )}
          <Slider label={th ? 'ระยะถึงฉาก L' : 'Distance to screen L'} value={L} min={0.5} max={2.5} step={0.1} unit="m" digits={1} onChange={setL} />
        </>
      }
      readout={<Readout rows={rows} />}
    >
      <Stage w={W} h={H} label={th ? 'ลวดลายบนฉาก' : 'Pattern on the screen'}>
        <defs>
          <clipPath id={clip}>
            <rect x={barrier} y={top - 10} width={screenX - 12 - barrier} height={bot - top + 20} />
          </clipPath>
        </defs>
        {/* plane waves arriving at the barrier */}
        {Array.from({ length: 6 }, (_, i) => {
          const x = 20 + phase + i * waveLen;
          return x < barrier ? <line key={i} x1={x} y1={top + 20} x2={x} y2={bot - 20} stroke={col} strokeWidth={2} opacity={0.6} /> : null;
        })}
        {/* circular wavelets spreading from the slits */}
        <g clipPath={`url(#${clip})`}>
          {slitYs.map((sy) =>
            Array.from({ length: 12 }, (_, i) => {
              const r = phase + i * waveLen;
              return <circle key={`${sy}-${i}`} cx={barrier} cy={sy} r={r} fill="none" stroke={col} strokeWidth={1.5} opacity={0.5 * (1 - i / 12)} />;
            }),
          )}
        </g>
        <line x1={barrier} y1={top - 10} x2={barrier} y2={bot + 10} stroke={C.ink} strokeWidth={5} />
        {slitYs.map((sy) => (
          <rect key={sy} x={barrier - 4} y={sy - 4} width={8} height={8} fill={C.sky} />
        ))}
        <rect x={screenX - 12} y={top} width={24} height={bot - top} fill="#0b1b3f" />
        {strips}
        <Axes x={plotX} y={top} w={plotW} h={bot - top} />
        <path d={pts.join(' ')} fill="none" stroke={C.accent} strokeWidth={1.8} />
        <Label x={plotX + plotW} y={top - 8} anchor="end" size={11} color={C.dim}>
          {th ? 'ความเข้มแสง I' : 'Intensity I'}
        </Label>
        <Label x={screenX} y={bot + 22} anchor="middle" size={11} color={C.dim}>
          {th ? `ฉาก (±${Ymax} mm)` : `screen (±${Ymax} mm)`}
        </Label>
        <Label x={barrier} y={bot + 22} anchor="middle" size={11} color={C.dim}>
          {mode === 'double' ? (th ? 'สองช่อง' : 'two slits') : th ? 'ช่องเดี่ยว' : 'one slit'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

// ─── Ch. 40 · Diffraction grating orders ────────────────────────────────────

function GratingFigure({ lang, params }: FigureProps) {
  const th = lang === 'th';
  const [N, setN] = useState(params?.lines ?? 600);
  const [lam, setLam] = useState(params?.lambda ?? 550);
  const [white, setWhite] = useState<'mono' | 'white'>(params?.white === 1 ? 'white' : 'mono');
  const anim = useAnim({ duration: 6, loop: true });
  useReplay(anim.reset, [N, lam, white]);
  const t = anim.t;
  const W = 560;
  const H = 320;
  const gx = 130;
  const gy = 160;
  const R = 150;
  const aNm = 1e6 / N; // grating spacing in nm (N lines per mm)
  const mMax = Math.floor(aNm / lam + 1e-9);
  const orders = (nm: number) => {
    const out: { m: number; ang: number }[] = [];
    const top = Math.floor(aNm / nm + 1e-9);
    for (let m = -top; m <= top; m++) {
      const s = (m * nm) / aNm;
      if (Math.abs(s) <= 1) out.push({ m, ang: Math.asin(s) });
    }
    return out;
  };
  const lams = white === 'white' ? [400, 450, 500, 550, 600, 650, 700] : [lam];
  const th1 = lam / aNm <= 1 ? (Math.asin(lam / aNm) * 180) / Math.PI : NaN;
  const th2 = (2 * lam) / aNm <= 1 ? (Math.asin((2 * lam) / aNm) * 180) / Math.PI : NaN;
  const r2 = (2 * 700) / aNm;
  const v3 = (3 * 400) / aNm;
  return (
    <FigureFrame
      lang={lang}
      title={{ th: 'เกรตติงการเลี้ยวเบน: mλ = a sinθ', en: 'Diffraction grating: mλ = a sinθ' }}
      anim={anim}
      controls={
        <>
          <Toggle
            label={th ? 'แสง' : 'Light'}
            value={white}
            onChange={setWhite}
            options={[
              { value: 'mono', label: th ? 'สีเดียว' : 'One colour' },
              { value: 'white', label: th ? 'แสงขาว' : 'White light' },
            ]}
          />
          <Slider label={th ? 'จำนวนเส้นต่อมิลลิเมตร N' : 'Lines per millimetre N'} value={N} min={100} max={1200} step={50} unit="/mm" onChange={setN} />
          {white === 'mono' && <Slider label={th ? 'ความยาวคลื่น λ' : 'Wavelength λ'} value={lam} min={400} max={700} step={10} unit="nm" onChange={setLam} />}
        </>
      }
      readout={
        <Readout
          rows={
            white === 'mono'
              ? [
                  { label: 'a = 1/N', value: `${fmt(aNm / 1000, 3)} μm` },
                  { label: 'θ₁ = sin⁻¹(λ/a)', value: Number.isFinite(th1) ? `${fmt(th1, 1)}°` : '—', strong: true, color: C.accent },
                  { label: 'θ₂ = sin⁻¹(2λ/a)', value: Number.isFinite(th2) ? `${fmt(th2, 1)}°` : th ? 'ไม่มี' : 'none' },
                  { label: th ? 'อันดับสูงสุด m ≤ a/λ' : 'Highest order m ≤ a/λ', value: String(mMax) },
                ]
              : [
                  { label: 'a = 1/N', value: `${fmt(aNm / 1000, 3)} μm` },
                  { label: th ? 'sinθ แดงอันดับ 2' : 'sinθ, {red} m = 2', value: r2 <= 1 ? fmt(r2, 3) : '—' },
                  { label: th ? 'sinθ ม่วงอันดับ 3' : 'sinθ, violet m = 3', value: v3 <= 1 ? fmt(v3, 3) : '—' },
                  { label: th ? 'อันดับ 2 กับ 3 ซ้อนกัน?' : 'Orders 2 and 3 overlap?', value: r2 <= 1 && v3 <= 1 ? (th ? 'ใช่ (2×700 > 3×400)' : 'yes (2×700 > 3×400)') : '—', strong: true },
                ]
          }
        />
      }
    >
      <Stage w={W} h={H} label={th ? 'ลำแสงแยกเป็นอันดับต่าง ๆ หลังเกรตติง' : 'Beams leaving a grating in orders'}>
        <path d={`M ${gx + R} ${gy - R} A ${R} ${R} 0 0 1 ${gx + R} ${gy + R}`} fill="none" stroke={C.faint} strokeDasharray="3 5" />
        <Ray x1={10} y1={gy} x2={gx} y2={gy} t={t} color={white === 'white' ? C.ink : waveColor(lam)} width={4} />
        <line x1={gx} y1={gy - 120} x2={gx} y2={gy + 120} stroke={C.ink} strokeWidth={3} strokeDasharray="2 3" />
        <Label x={gx} y={gy + 140} anchor="middle" size={11} color={C.dim}>
          {th ? 'เกรตติง' : 'grating'}
        </Label>
        {lams.map((nm) =>
          orders(nm).map(({ m, ang }) => {
            const x2 = gx + R * Math.cos(ang);
            const y2 = gy - R * Math.sin(ang);
            const c = m === 0 && white === 'white' ? C.ink : waveColor(nm);
            return (
              <g key={`${nm}-${m}`}>
                <Ray x1={gx} y1={gy} x2={x2} y2={y2} t={t} color={c} width={white === 'white' ? 1.6 : 2.4} />
                {(white === 'mono' || nm === 700) && (
                  <Label x={gx + (R + 18) * Math.cos(ang)} y={clamp(gy - (R + 18) * Math.sin(ang) + 4, 14, H - 6)} anchor="middle" size={11} weight={700} color={white === 'mono' ? C.ink : waveColor(700)}>
                    {`m = ${m}`}
                  </Label>
                )}
              </g>
            );
          }),
        )}
        <Label x={W - 14} y={24} anchor="end" size={12} color={C.dim}>
          {th ? `a = ${fmt(aNm / 1000, 3)} μm (1 mm ÷ ${N})` : `a = ${fmt(aNm / 1000, 3)} μm (1 mm ÷ ${N})`}
        </Label>
        <Label x={W - 14} y={44} anchor="end" size={12} color={C.dim}>
          {th ? 'มุม θ วัดจากแนวตั้งฉากกับเกรตติง' : 'θ is measured from the normal to the grating'}
        </Label>
      </Stage>
    </FigureFrame>
  );
}

export const phyOpticsFigures: Record<string, ComponentType<FigureProps>> = {
  'pop-mirror': MirrorFigure,
  'pop-snell': SnellFigure,
  'pop-prism': PrismFigure,
  'pop-lens': LensFigure,
  'pop-scope': ScopeFigure,
  'pop-slits': SlitsFigure,
  'pop-grating': GratingFigure,
};
