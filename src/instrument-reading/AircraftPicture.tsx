import { memo, useMemo } from 'react';
import type { Picture } from './types';
import { projectKeypoints, renderAircraft, type DrawPoly } from './generate/attitude';

/** Picture viewBox and the aircraft's px per body unit (one scale for every option). */
export const PIC_W = 200;
export const PIC_H = 130;
const CX = 100;
const CY = 74;
const S = 12.5;

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: RGB, b: RGB, t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i]! - v) * t)).join(',')})`;

const TONES: Record<string, [RGB, RGB]> = {
  // [shadow, lit]
  fuselage: [hex('#9db1cf'), hex('#ffffff')],
  canopy: [hex('#0b1b3f'), hex('#2c4a86')],
  wingTop: [hex('#a9bedb'), hex('#f4f8fe')],
  wingBottom: [hex('#5f7aa6'), hex('#8ea6c9')],
  fin: [hex('#c2410c'), hex('#fb923c')],
};

function fillOf(p: DrawPoly): string {
  if (p.part === 'fin') return mix(...TONES.fin!, 0.25 + 0.75 * p.light);
  if (p.part === 'canopy') return mix(...TONES.canopy!, p.light);
  if (p.part === 'fuselage') return mix(...TONES.fuselage!, 0.2 + 0.8 * p.light);
  return p.side === 'top' ? mix(...TONES.wingTop!, 0.3 + 0.7 * p.light) : mix(...TONES.wingBottom!, p.light);
}

const X = (p: [number, number]) => CX + p[0] * S;
const Y = (p: [number, number]) => CY - p[1] * S;
const toSvg = ([x, y]: [number, number]) => `${(CX + x * S).toFixed(2)},${(CY - y * S).toFixed(2)}`;

/** The fixed scene: looking north over a coast — west on the left, east on the right. */
function Scene({ elev }: { elev: number }) {
  // A higher camera sees the horizon higher up in the frame.
  const HORIZON = Math.round(58 - elev * 0.6);
  return (
    <g>
      <rect x={0} y={0} width={PIC_W} height={HORIZON} fill="#e2effd" />
      <rect x={0} y={HORIZON} width={PIC_W} height={PIC_H - HORIZON} fill="#b4d8f4" />
      <path
        d={`M 0 ${PIC_H - 30} C 30 ${PIC_H - 38}, 52 ${PIC_H - 22}, 84 ${PIC_H - 28} S 140 ${PIC_H - 44}, 170 ${PIC_H - 34} S 196 ${PIC_H - 30}, ${PIC_W} ${PIC_H - 36} V ${PIC_H} H 0 z`}
        fill="#d9e9c9"
      />
      <path
        d={`M 0 ${PIC_H - 30} C 30 ${PIC_H - 38}, 52 ${PIC_H - 22}, 84 ${PIC_H - 28} S 140 ${PIC_H - 44}, 170 ${PIC_H - 34} S 196 ${PIC_H - 30}, ${PIC_W} ${PIC_H - 36}`}
        fill="none"
        stroke="#9fc08a"
        strokeWidth={1.2}
      />
      <line x1={0} y1={HORIZON} x2={PIC_W} y2={HORIZON} stroke="#7fa7cf" strokeWidth={1} />
      <g fontFamily="Nunito, sans-serif" fontWeight={700} fontSize={9} fill="#4a5878">
        <text x={5} y={HORIZON - 4}>W</text>
        <text x={PIC_W - 5} y={HORIZON - 4} textAnchor="end">
          E
        </text>
        <text x={CX} y={11} textAnchor="middle">
          N
        </text>
        <path d={`M ${CX} 14 v 7 M ${CX - 3} 17 l 3 -3 l 3 3`} stroke="#4a5878" strokeWidth={1.2} fill="none" />
      </g>
    </g>
  );
}

export const AircraftPicture = memo(function AircraftPicture({
  picture,
  elev,
  className,
  ghost,
}: {
  picture: Picture;
  /** Camera elevation in degrees (one per item). */
  elev: number;
  className?: string;
  /** Review: a dashed stick figure of the attitude the instruments show, drawn on top. */
  ghost?: Picture | null;
}) {
  const polys = useMemo(() => renderAircraft(picture.bank, picture.pitchDeg, picture.heading, elev), [picture, elev]);
  const ghostKp = useMemo(
    () => (ghost ? projectKeypoints(ghost.bank, ghost.pitchDeg, ghost.heading, elev) : null),
    [ghost, elev],
  );
  return (
    <svg viewBox={`0 0 ${PIC_W} ${PIC_H}`} className={className ?? 'w-full h-auto block'} role="img" aria-label="aircraft picture">
      <Scene elev={elev} />
      <g stroke="#0b1b3f" strokeWidth={0.7} strokeLinejoin="round">
        {polys.map((p, i) => (
          <polygon key={i} points={p.pts.map(toSvg).join(' ')} fill={fillOf(p)} />
        ))}
      </g>
      {ghostKp && (
        // Stick figure of the attitude the instruments show: wings, fuselage, fin.
        <g stroke="#16a34a" strokeWidth={2.4} strokeLinecap="round" strokeDasharray="5 3" fill="none">
          <line x1={X(ghostKp.tipL)} y1={Y(ghostKp.tipL)} x2={X(ghostKp.tipR)} y2={Y(ghostKp.tipR)} />
          <line x1={X(ghostKp.nose)} y1={Y(ghostKp.nose)} x2={X(ghostKp.tail)} y2={Y(ghostKp.tail)} />
          <line x1={X(ghostKp.tail)} y1={Y(ghostKp.tail)} x2={X(ghostKp.finTop)} y2={Y(ghostKp.finTop)} />
          <circle cx={X(ghostKp.nose)} cy={Y(ghostKp.nose)} r={3} fill="#16a34a" strokeDasharray="none" />
        </g>
      )}
    </svg>
  );
});
