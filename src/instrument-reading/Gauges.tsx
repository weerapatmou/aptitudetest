// Flat SVG flight instruments. Geometry lives in generate/instruments.ts (tested).
import { useId } from 'react';
import {
  AI,
  BANK_MARKS,
  PITCH_RUNGS,
  VSI_MAX,
  altimeterNeedles,
  headingCardRotation,
  horizonSvgTransform,
  vsiNeedleAngle,
} from './generate/instruments';

const INK = '#0b1b3f';
const FACE = '#13254d';
const MARK = '#ffffff';
const WARM = '#f97316';
const SKY = '#4aa8ec';
const GROUND = '#b9773f';

const polar = (cx: number, cy: number, r: number, degFromTop: number): [number, number] => {
  const a = ((degFromTop - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};

function Bezel({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 200 200" className="w-full h-auto block" role="img" aria-label={label}>
      <rect x={2} y={2} width={196} height={196} rx={26} fill={INK} />
      {children}
    </svg>
  );
}

// ── Attitude indicator ───────────────────────────────────────────────────────

export function AttitudeIndicator({ bank, pitch }: { bank: number; pitch: number }) {
  const clip = useId().replace(/:/g, '');
  const { cx, cy, r, pxPerDeg: k } = AI;
  return (
    <Bezel label={`Attitude indicator`}>
      <defs>
        <clipPath id={`ai-${clip}`}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <g clipPath={`url(#ai-${clip})`}>
        <g transform={`rotate(${-bank} ${cx} ${cy})`}>
          <g transform={horizonSvgTransform(0, pitch)}>
            <rect x={cx - 300} y={cy - 400} width={600} height={400} fill={SKY} />
            <rect x={cx - 300} y={cy} width={600} height={400} fill={GROUND} />
            <line x1={cx - 300} y1={cy} x2={cx + 300} y2={cy} stroke={MARK} strokeWidth={2.2} />
            {PITCH_RUNGS.map((d) => {
              const y = cy - d * k;
              const long = Math.abs(d) % 10 === 0;
              const w = long ? 22 : 11;
              return (
                <g key={d}>
                  <line x1={cx - w} y1={y} x2={cx + w} y2={y} stroke={MARK} strokeWidth={1.6} />
                  {long && (
                    <>
                      <text x={cx - w - 4} y={y + 3.5} fontSize={10} fill={MARK} textAnchor="end" fontFamily="Nunito, sans-serif" fontWeight={600}>
                        {Math.abs(d)}
                      </text>
                      <text x={cx + w + 4} y={y + 3.5} fontSize={10} fill={MARK} textAnchor="start" fontFamily="Nunito, sans-serif" fontWeight={600}>
                        {Math.abs(d)}
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </g>
          {/* Sky pointer: on the card, always points to the sky. */}
          <path d={`M ${cx} ${cy - r + 13} l -6 10 h 12 z`} fill={WARM} stroke={INK} strokeWidth={1} />
        </g>
      </g>
      {/* Case: bank scale (fixed). */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={INK} strokeWidth={3} />
      {BANK_MARKS.flatMap((m) => [m, -m]).map((m) => {
        const long = Math.abs(m) === 30 || Math.abs(m) === 60;
        const [x1, y1] = polar(cx, cy, r, m);
        const [x2, y2] = polar(cx, cy, r - (long ? 13 : 8), m);
        return <line key={m} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MARK} strokeWidth={long ? 2.6 : 1.8} />;
      })}
      <path d={`M ${cx} ${cy - r + 12} l -6 -10 h 12 z`} fill={MARK} />
      {/* Miniature aircraft (fixed to the case). */}
      <g stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M ${cx - 52} ${cy} H ${cx - 18} L ${cx} ${cy + 11} L ${cx + 18} ${cy} H ${cx + 52}`} />
      </g>
      <g stroke={WARM} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M ${cx - 52} ${cy} H ${cx - 18} L ${cx} ${cy + 11} L ${cx + 18} ${cy} H ${cx + 52}`} />
      </g>
      <circle cx={cx} cy={cy} r={3.4} fill={WARM} stroke={INK} strokeWidth={1.2} />
    </Bezel>
  );
}

// ── Heading indicator ───────────────────────────────────────────────────────

const CARD_LABELS: Record<number, string> = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' };

export function HeadingIndicator({ heading }: { heading: number }) {
  const cx = 100;
  const cy = 100;
  const r = 86;
  const ticks: number[] = [];
  for (let d = 0; d < 360; d += 5) ticks.push(d);
  return (
    <Bezel label="Heading indicator">
      <circle cx={cx} cy={cy} r={r + 2} fill={FACE} />
      <g transform={`rotate(${headingCardRotation(heading)} ${cx} ${cy})`}>
        {ticks.map((d) => {
          const len = d % 30 === 0 ? 12 : d % 10 === 0 ? 8 : 4.5;
          const [x1, y1] = polar(cx, cy, r, d);
          const [x2, y2] = polar(cx, cy, r - len, d);
          return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MARK} strokeWidth={d % 10 === 0 ? 1.6 : 1} />;
        })}
        {Array.from({ length: 12 }, (_, i) => i * 30).map((d) => {
          const cardinal = CARD_LABELS[d];
          const [x, y] = polar(cx, cy, r - 25, d);
          return (
            <text
              key={d}
              x={x}
              y={y}
              transform={`rotate(${d} ${x} ${y})`}
              fontSize={cardinal ? 17 : 12}
              fontWeight={600}
              fontFamily="Nunito, sans-serif"
              fill={d === 0 ? WARM : MARK}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {cardinal ?? d / 10}
            </text>
          );
        })}
      </g>
      {/* Lubber line + 45° case marks. */}
      <path d={`M ${cx} ${cy - r + 15} l -7 -13 h 14 z`} fill={WARM} stroke={INK} strokeWidth={1} />
      {[45, 90, 135, 180, 225, 270, 315].map((d) => {
        const [x1, y1] = polar(cx, cy, r + 2, d);
        const [x2, y2] = polar(cx, cy, r + 9, d);
        return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MARK} strokeWidth={2} opacity={0.75} />;
      })}
      {/* Aircraft symbol, nose up. */}
      <path
        d={`M ${cx} ${cy - 24} c 3 0 4 5 4 9 v 6 l 20 9 v 6 l -20 -4 v 12 l 7 5 v 5 l -11 -3 l -11 3 v -5 l 7 -5 v -12 l -20 4 v -6 l 20 -9 v -6 c 0 -4 1 -9 4 -9 z`}
        fill={MARK}
        stroke={INK}
        strokeWidth={1}
      />
    </Bezel>
  );
}

// ── Altimeter ────────────────────────────────────────────────────────────────

export function Altimeter({ altitude }: { altitude: number }) {
  const cx = 100;
  const cy = 100;
  const r = 86;
  const { hundreds, thousands } = altimeterNeedles(altitude);
  const ticks: number[] = [];
  for (let i = 0; i < 50; i++) ticks.push(i * 7.2);
  return (
    <Bezel label="Altimeter">
      <circle cx={cx} cy={cy} r={r + 2} fill={FACE} />
      {ticks.map((d, i) => {
        const [x1, y1] = polar(cx, cy, r, d);
        const [x2, y2] = polar(cx, cy, r - (i % 5 === 0 ? 11 : 5), d);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MARK} strokeWidth={i % 5 === 0 ? 2 : 1} />;
      })}
      {Array.from({ length: 10 }, (_, i) => {
        const [x, y] = polar(cx, cy, r - 24, i * 36);
        return (
          <text key={i} x={x} y={y} fontSize={17} fontWeight={600} fontFamily="Nunito, sans-serif" fill={MARK} textAnchor="middle" dominantBaseline="central">
            {i}
          </text>
        );
      })}
      <text x={cx} y={cy - 26} fontSize={10} fill={MARK} opacity={0.8} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={600}>
        ALT
      </text>
      <text x={cx} y={cy + 34} fontSize={8.5} fill={MARK} opacity={0.7} textAnchor="middle" fontFamily="Nunito, sans-serif">
        FEET
      </text>
      {/* Thousands: short wide; hundreds: long thin. */}
      <g transform={`rotate(${thousands} ${cx} ${cy})`}>
        <path d={`M ${cx - 5} ${cy + 8} L ${cx - 4.5} ${cy - 38} L ${cx} ${cy - 46} L ${cx + 4.5} ${cy - 38} L ${cx + 5} ${cy + 8} z`} fill={MARK} stroke={INK} strokeWidth={1} />
      </g>
      <g transform={`rotate(${hundreds} ${cx} ${cy})`}>
        <path d={`M ${cx - 2} ${cy + 14} L ${cx - 2} ${cy - 66} L ${cx} ${cy - 74} L ${cx + 2} ${cy - 66} L ${cx + 2} ${cy + 14} z`} fill={WARM} stroke={INK} strokeWidth={0.8} />
      </g>
      <circle cx={cx} cy={cy} r={5} fill={INK} stroke={MARK} strokeWidth={1.2} />
    </Bezel>
  );
}

// ── Vertical speed indicator ─────────────────────────────────────────────────

export function VerticalSpeed({ fpm }: { fpm: number }) {
  const cx = 100;
  const cy = 100;
  const r = 86;
  const at = (v: number, rr: number): [number, number] => {
    const a = (vsiNeedleAngle(v) * Math.PI) / 180;
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
  };
  const marks: number[] = [];
  for (let v = -VSI_MAX; v <= VSI_MAX; v += 100) marks.push(v);
  const needle = vsiNeedleAngle(fpm);
  return (
    <Bezel label="Vertical speed indicator">
      <circle cx={cx} cy={cy} r={r + 2} fill={FACE} />
      {marks.map((v) => {
        const major = v % 500 === 0;
        const [x1, y1] = at(v, r);
        const [x2, y2] = at(v, r - (major ? 12 : 5));
        return <line key={v} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MARK} strokeWidth={major ? 2 : 1} />;
      })}
      {[-2000, -1500, -1000, -500, 0, 500, 1000, 1500, 2000].map((v) => {
        const [x, y] = at(v, r - 25);
        return (
          <text key={v} x={x} y={y} fontSize={14} fontWeight={600} fontFamily="Nunito, sans-serif" fill={MARK} textAnchor="middle" dominantBaseline="central">
            {Math.abs(v) / 100}
          </text>
        );
      })}
      <text x={cx - 22} y={cy - 22} fontSize={11} fontWeight={600} fill={MARK} textAnchor="middle" fontFamily="Nunito, sans-serif">
        UP
      </text>
      <text x={cx - 22} y={cy + 30} fontSize={11} fontWeight={600} fill={MARK} textAnchor="middle" fontFamily="Nunito, sans-serif">
        DN
      </text>
      <text x={cx + 18} y={cy + 24} fontSize={7.5} fill={MARK} opacity={0.7} textAnchor="middle" fontFamily="Nunito, sans-serif">
        ×100 FT/MIN
      </text>
      <g transform={`rotate(${needle} ${cx} ${cy})`}>
        <path d={`M ${cx - 14} ${cy - 3} L ${cx + 64} ${cy - 2} L ${cx + 74} ${cy} L ${cx + 64} ${cy + 2} L ${cx - 14} ${cy + 3} z`} fill={MARK} stroke={INK} strokeWidth={0.8} />
      </g>
      <circle cx={cx} cy={cy} r={5} fill={INK} stroke={MARK} strokeWidth={1.2} />
    </Bezel>
  );
}
