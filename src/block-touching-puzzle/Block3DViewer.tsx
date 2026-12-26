import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import clsx from 'clsx';
import type { Camera, Puzzle } from './types';
import { cameraBasis, project, type V3 } from './generate/projection';
import { buildTiles, faceTone, pathOf } from './generate/tiles';
import { placementBox } from './generate/geometry';
import { KIND_TH, clampOrbit, contactRows, initialOrbit } from './generate/orbit';
import { targetsOf } from './generate';
import { OUTLINE, floorPaths, toneSet, type Highlight } from './BlockFigure';

type Props = {
  open: boolean;
  puzzle: Puzzle;
  /** Target brick id to start on. */
  targetId: number | null;
  onTargetChange: (id: number) => void;
  onClose: () => void;
};

const STEP = Math.PI / 12;

/**
 * Review viewer: turn the pile, see the chosen target (blue) and every brick
 * it touches (orange), listed with where each contact is. See-through mode
 * fades the other bricks so contacts at the back and underneath show.
 */
export function Block3DViewer({ open, puzzle, targetId, onTargetChange, onClose }: Props) {
  const reduced = useReducedMotion();
  const [cam, setCam] = useState<Camera>(() => initialOrbit(puzzle));
  const [seeThrough, setSeeThrough] = useState(true);
  const drag = useRef<{ x: number; y: number } | null>(null);

  // Start from the question's own camera each time the viewer opens.
  useEffect(() => {
    if (open) setCam(initialOrbit(puzzle));
  }, [open, puzzle]);

  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const targets = targetsOf(puzzle);
  const target = puzzle.bricks.find((b) => b.id === targetId) ?? targets[0]!;
  const rows = useMemo(() => contactRows(puzzle, target), [puzzle, target]);
  const hl: Highlight = useMemo(() => ({ target: target.id, touching: new Set(rows.map((r) => r.other.id)) }), [target, rows]);

  const basis = useMemo(() => cameraBasis(cam), [cam]);
  const tiles = useMemo(() => buildTiles(puzzle.bricks, basis), [puzzle.bricks, basis]);
  const floor = useMemo(() => floorPaths(puzzle.floor, basis), [puzzle.floor, basis]);

  // A fixed square frame around the pile's bounding sphere, so turning never rescales.
  const frame = useMemo(() => {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const b of puzzle.bricks) {
      const { lo, hi } = placementBox(b);
      x0 = Math.min(x0, lo.x);
      y0 = Math.min(y0, lo.y);
      x1 = Math.max(x1, hi.x);
      y1 = Math.max(y1, hi.y);
    }
    const top = puzzle.layers;
    const c: V3 = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: top / 2 };
    const rad = Math.hypot(x1 - x0, y1 - y0, top) / 2 + 0.35;
    return { c, rad };
  }, [puzzle]);
  const centre = project(basis, frame.c);
  const viewBox = `${centre.x - frame.rad} ${centre.y - frame.rad} ${frame.rad * 2} ${frame.rad * 2}`;

  const tags = puzzle.bricks.map((b) => {
    const { lo, hi } = placementBox(b);
    const p = project(basis, { x: (lo.x + hi.x) / 2, y: (lo.y + hi.y) / 2, z: hi.z });
    return { b, p };
  });

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    drag.current = { x: e.clientX, y: e.clientY };
    setCam((c) => clampOrbit({ az: c.az - dx * 0.01, el: c.el + dy * 0.01 }));
  };
  const endDrag = (e: React.PointerEvent) => {
    (e.target as Element).releasePointerCapture?.(e.pointerId);
    drag.current = null;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-4 bg-text/40"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="block-3d-title"
        >
          <motion.div
            initial={reduced ? false : { scale: 0.96, y: 8, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 8, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="max-w-3xl w-full max-h-[94vh] overflow-y-auto rounded-2xl border border-border-strong bg-bg-card p-4 md:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 id="block-3d-title" className="text-lg font-medium">
                ดู 3 มิติ <span className="text-text-dim text-sm font-normal">· Inspect in 3D</span>
              </h2>
              <button
                onClick={onClose}
                aria-label="Close"
                className="text-text-dim hover:text-text px-2 py-1 rounded-md hover:bg-bg-card-hover"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {targets.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onTargetChange(t.id)}
                  aria-pressed={t.id === target.id}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg border font-mono text-sm font-semibold transition',
                    t.id === target.id ? 'bg-accent text-bg border-accent' : 'border-border text-text hover:bg-bg-card-hover',
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="grid md:grid-cols-[1fr_minmax(0,14rem)] gap-4">
              <div className="rounded-xl border border-border bg-bg/40 overflow-hidden">
                <svg
                  viewBox={viewBox}
                  className="w-full h-[300px] md:h-[400px] cursor-grab active:cursor-grabbing select-none"
                  style={{ touchAction: 'none' }}
                  role="img"
                  aria-label="Rotatable 3D view of the pile. Drag to turn it."
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                >
                  <path d={floor.outline} fill="#E8F0FB" stroke="#C3D3EA" strokeWidth={0.03} />
                  <path d={floor.grid} fill="none" stroke="#C3D3EA" strokeWidth={0.02} />
                  {tiles.map((t, i) => {
                    const lit = t.brickId === hl!.target || hl!.touching.has(t.brickId);
                    const fill = toneSet(t.brickId, hl)[faceTone(t.face, basis)]!;
                    const op = seeThrough && !lit ? 0.22 : 1;
                    return (
                      <g key={i} opacity={op}>
                        <path d={pathOf(t.pts)} fill={fill} stroke={fill} strokeWidth={0.03} />
                        {t.edges.length > 0 && (
                          <path
                            d={t.edges.map(([a, b]) => `M${a.x} ${a.y}L${b.x} ${b.y}`).join('')}
                            fill="none"
                            stroke={OUTLINE}
                            strokeWidth={0.045}
                            strokeLinecap="round"
                          />
                        )}
                      </g>
                    );
                  })}
                  {tags.map(({ b, p }) => {
                    // Only the asked brick and its contacts are tagged: fewer, readable labels.
                    const lit = b.id === hl!.target || hl!.touching.has(b.id);
                    if (!lit) return null;
                    return (
                      <g key={b.id} pointerEvents="none">
                        <circle cx={p.x} cy={p.y} r={0.22} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={b.target ? 0.04 : 0.02} />
                        <text
                          x={p.x}
                          y={p.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={0.26}
                          fontWeight={b.target ? 800 : 600}
                          fill={OUTLINE}
                        >
                          {b.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="flex flex-col gap-3">
                <div className="rounded-xl border border-border bg-bg/40 p-3">
                  <div className="text-sm text-text mb-1">
                    <span className="font-semibold">{target.label}</span> แตะ{' '}
                    <span className="text-accent font-semibold tabular-nums">{rows.length}</span> ก้อน
                  </div>
                  <ul className="space-y-1 text-[13px] text-text-dim">
                    {rows.map((r) => (
                      <li key={r.other.id} className="flex items-center gap-2">
                        <span className="inline-flex w-6 h-6 items-center justify-center rounded-full border border-border-strong bg-bg-card font-mono text-xs text-text">
                          {r.other.label}
                        </span>
                        <span>{KIND_TH[r.kind]}</span>
                        {r.hidden && (
                          <span className="ml-auto rounded px-1.5 py-0.5 text-[11px] bg-accent-warm/10 text-accent-warm">
                            มองไม่เห็นในรูป
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  <CtrlButton label="▲" title="Tilt up" onClick={() => setCam((c) => clampOrbit({ ...c, el: c.el + STEP }))} className="col-start-2" />
                  <CtrlButton label="◀" title="Turn left" onClick={() => setCam((c) => ({ ...c, az: c.az + STEP }))} className="col-start-1 row-start-2" />
                  <CtrlButton label="⟳" title="Reset view" onClick={() => setCam(initialOrbit(puzzle))} className="col-start-2 row-start-2" />
                  <CtrlButton label="▶" title="Turn right" onClick={() => setCam((c) => ({ ...c, az: c.az - STEP }))} className="col-start-3 row-start-2" />
                  <CtrlButton label="▼" title="Tilt down" onClick={() => setCam((c) => clampOrbit({ ...c, el: c.el - STEP }))} className="col-start-2 row-start-3" />
                </div>
                <label className="flex items-center gap-2 text-[13px] text-text-dim">
                  <input type="checkbox" checked={seeThrough} onChange={(e) => setSeeThrough(e.target.checked)} />
                  โปร่งใส (เห็นก้อนที่ถูกบัง)
                </label>
                <p className="text-[11px] text-text-dim/80 leading-snug">
                  ลากรูปเพื่อหมุนดู · สีฟ้า = ก้อนที่ถาม · สีส้ม = ก้อนที่แตะกัน (หน้าแนบหน้า)
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CtrlButton({ label, title, onClick, className }: { label: string; title: string; onClick: () => void; className?: string }) {
  return (
    <button
      onClick={onClick}
      aria-label={title}
      title={title}
      className={`px-2 py-2 rounded-lg border border-border bg-bg-card hover:bg-bg-card-hover text-text-dim hover:text-text font-mono text-sm transition ${className ?? ''}`}
    >
      {label}
    </button>
  );
}
