import { useEffect, useMemo, useRef, useState } from 'react';
import { foldFaces } from './geom/fold';
import { rotateSolid } from './geom/solids';
import { centroid, cross, dot, norm, scale as vscale, sub, type V3 } from './geom/vec';
import { OBLIQUE, TOP, project, visibleFaces, type Camera } from './geom/view';
import { glyphPath } from './glyphs';
import { boundsOf, glyphSizeFor, type Bounds } from './layout';
import type { Net, SolidView } from './types';

const INK = '#0b1b3f';
const EDGE = '#36507a';
const LIGHT: V3 = norm([-0.3, -0.55, 0.9]);

export type Highlight = { glyphs: number[]; color: string };

type DrawFace = { verts: V3[]; glyph: number; up: V3; front: boolean };

const faceNormal = (verts: V3[]): V3 => norm(cross(sub(verts[1]!, verts[0]!), sub(verts[2]!, verts[0]!)));

function fillFor(n: V3, front: boolean): string {
  if (!front) return 'hsl(214 22% 78%)';
  const l = Math.max(0, dot(n, LIGHT));
  return `hsl(212 72% ${(86 + 12 * l).toFixed(1)}%)`;
}

/** One face: tinted polygon, glyph mapped onto the face plane, optional highlight ring. */
function Face({
  f,
  cam,
  toScreen,
  px,
  stroke = true,
}: {
  f: DrawFace;
  cam: Camera;
  toScreen: (p: V3) => [number, number];
  px: number;
  stroke?: boolean;
}) {
  const n = faceNormal(f.verts);
  const pts = f.verts.map(toScreen);
  const d = pts.map((p) => p.join(',')).join(' ');
  const lin = (v: V3) => project(cam, v);
  let glyph = null;
  if (f.front && f.glyph >= 0) {
    const size = glyphSizeFor(f) * px;
    const right = cross(f.up, n);
    const [a, b] = lin(vscale(right, size));
    const [c, dd] = lin(vscale(f.up, -size));
    const [e, ff] = toScreen(centroid(f.verts));
    glyph = (
      <path
        d={glyphPath(f.glyph)}
        transform={`matrix(${a.toFixed(3)} ${b.toFixed(3)} ${c.toFixed(3)} ${dd.toFixed(3)} ${e.toFixed(2)} ${ff.toFixed(2)})`}
        fill={INK}
      />
    );
  }
  return (
    <g>
      <polygon
        points={d}
        fill={fillFor(n, f.front)}
        stroke={stroke ? EDGE : 'none'}
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      {glyph}
    </g>
  );
}

/** Highlight rings, drawn after every face so no neighbour paints over them. */
function Rings({ faces, toScreen, hl }: { faces: DrawFace[]; toScreen: (p: V3) => [number, number]; hl?: Highlight }) {
  if (!hl) return null;
  return (
    <>
      {faces
        .filter((f) => f.front && hl.glyphs.includes(f.glyph))
        .map((f, i) => (
          <polygon
            key={`ring${i}`}
            points={f.verts.map((v) => toScreen(v).join(',')).join(' ')}
            fill="none"
            stroke={hl.color}
            strokeWidth={3.2}
            strokeLinejoin="round"
          />
        ))}
    </>
  );
}

function frame(b: Bounds, w: number, h: number, px: number, cam: Camera) {
  const ox = (w - (b.maxX - b.minX) * px) / 2 - b.minX * px;
  const oy = (h - (b.maxY - b.minY) * px) / 2 - b.minY * px;
  return (p: V3): [number, number] => {
    const [x, y] = project(cam, p);
    return [ox + x * px, oy + y * px];
  };
}

/** A solid drawn in its pose (only the faces turned toward the viewer). */
export function SolidSvg({
  view,
  px,
  w,
  h,
  highlight,
  title,
}: {
  view: SolidView;
  px: number;
  w: number;
  h: number;
  highlight?: Highlight;
  title?: string;
}) {
  const s = useMemo(() => rotateSolid(view.solid, view.pose), [view]);
  const vis = visibleFaces(s);
  const b = boundsOf(s.faces.flatMap((f) => f.verts.map((v) => project(OBLIQUE, v))));
  const toScreen = frame(b, w, h, px, OBLIQUE);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="max-w-full h-auto" role="img" aria-label={title}>
      {vis.map((f) => (
        <Face key={f.id} f={{ ...f, front: true }} cam={OBLIQUE} toScreen={toScreen} px={px} />
      ))}
      <Rings faces={vis.map((f) => ({ ...f, front: true }))} toScreen={toScreen} hl={highlight} />
    </svg>
  );
}

/** A flat net: fold lines dashed, outline solid. */
export function NetSvg({
  net,
  px,
  w,
  h,
  highlight,
  title,
}: {
  net: Net;
  px: number;
  w: number;
  h: number;
  highlight?: Highlight;
  title?: string;
}) {
  const b = boundsOf(net.faces.flatMap((f) => f.poly.map((v) => project(TOP, v))));
  const toScreen = frame(b, w, h, px, TOP);
  // Edges used twice are fold lines.
  const edges = new Map<string, { a: V3; b: V3; n: number }>();
  for (const f of net.faces) {
    f.poly.forEach((a, i) => {
      const bb = f.poly[(i + 1) % f.poly.length]!;
      const k = [a, bb]
        .map((v) => v.map((x) => Math.round(x * 1000)).join(','))
        .sort()
        .join('|');
      const e = edges.get(k);
      if (e) e.n++;
      else edges.set(k, { a, b: bb, n: 1 });
    });
  }
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="max-w-full h-auto" role="img" aria-label={title}>
      {net.faces.map((f, i) => (
        <Face
          key={i}
          f={{ verts: f.poly, glyph: f.glyph, up: f.up, front: true }}
          cam={TOP}
          toScreen={toScreen}
          px={px}
          stroke={false}
        />
      ))}
      {[...edges.values()].map((e, i) => {
        const [x1, y1] = toScreen(e.a);
        const [x2, y2] = toScreen(e.b);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={EDGE}
            strokeWidth={e.n > 1 ? 1 : 1.6}
            strokeDasharray={e.n > 1 ? '4 3' : undefined}
            strokeLinecap="round"
          />
        );
      })}
      {highlight &&
        net.faces
          .filter((f) => highlight.glyphs.includes(f.glyph))
          .map((f, i) => (
            <polygon
              key={`h${i}`}
              points={f.poly.map((v) => toScreen(v).join(',')).join(' ')}
              fill="none"
              stroke={highlight.color}
              strokeWidth={3.2}
              strokeLinejoin="round"
            />
          ))}
    </svg>
  );
}

/** The net part-way folded (f = 0 flat … 1 closed), drawn back to front. */
export function FoldSvg({ net, f, px: maxPx, w, h, highlight }: { net: Net; f: number; px: number; w: number; h: number; highlight?: Highlight }) {
  // Frame on the union of many fold states so the picture neither jumps nor clips.
  const b = useMemo(() => {
    const pts = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].flatMap((t) =>
      foldFaces(net, t).flatMap((x) => x.verts.map((v) => project(OBLIQUE, v))),
    );
    return boundsOf(pts);
  }, [net]);
  const px = Math.min(maxPx, (w - 16) / (b.maxX - b.minX), (h - 16) / (b.maxY - b.minY));
  const toScreen = frame(b, w, h, px, OBLIQUE);
  const faces = foldFaces(net, f)
    .map((x) => {
      const n = faceNormal(x.verts);
      return { verts: x.verts, glyph: x.glyph, up: x.up, front: dot(n, OBLIQUE.dir) > 0, depth: dot(centroid(x.verts), OBLIQUE.dir) };
    })
    .sort((p, q) => p.depth - q.depth);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="max-w-full h-auto" role="img" aria-label="การพับแบบคลี่">
      {faces.map((x, i) => (
        <Face key={i} f={x} cam={OBLIQUE} toScreen={toScreen} px={px} />
      ))}
      <Rings faces={faces} toScreen={toScreen} hl={highlight} />
    </svg>
  );
}

/** Fold animation with play / scrub controls. */
export function FoldPlayer({ net, px, w, h, highlight }: { net: Net; px: number; w: number; h: number; highlight?: Highlight }) {
  const [f, setF] = useState(0);
  const [playing, setPlaying] = useState(false);
  const raf = useRef<number | null>(null);
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const step = (t: number) => {
      const dt = (t - last) / 1000;
      last = t;
      setF((x) => {
        const nx = Math.min(1, x + dt / 2.4);
        if (nx >= 1) setPlaying(false);
        return nx;
      });
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
    };
  }, [playing]);
  return (
    <div className="flex flex-col items-center gap-2">
      <FoldSvg net={net} f={f} px={px} w={w} h={h} highlight={highlight} />
      <div className="flex items-center gap-2 w-full max-w-[320px]">
        <button
          onClick={() => {
            if (f >= 1) setF(0);
            setPlaying((p) => !p);
          }}
          className="px-3 py-1.5 rounded-lg bg-accent text-bg font-mono text-xs shrink-0"
        >
          {playing ? 'หยุด' : f >= 1 ? 'พับใหม่' : 'พับ ▶'}
        </button>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(f * 100)}
          onChange={(e) => {
            setPlaying(false);
            setF(Number(e.target.value) / 100);
          }}
          aria-label="ระดับการพับ"
          className="flex-1 accent-[var(--accent)]"
        />
      </div>
    </div>
  );
}

