// Orthographic camera for the woodpile.
//
// The camera is deliberately NOT isometric: in a true isometric view the
// lattice direction (1,1,1) projects to a point, so a brick and the same brick
// moved one step along it draw identically. With a generic azimuth/elevation
// no small integer vector projects to zero, and the uniqueness gate in
// fairness.ts checks the remaining cases picture by picture.

import type { Camera, Pt } from '../types';

export type V3 = { x: number; y: number; z: number };

export type Basis = {
  /** Unit vector from the scene towards the camera. */
  v: V3;
  /** Screen right. */
  r: V3;
  /** Screen up. */
  u: V3;
};

export const dot = (a: V3, b: V3): number => a.x * b.x + a.y * b.y + a.z * b.z;

export function cameraBasis(cam: Camera): Basis {
  const ce = Math.cos(cam.el);
  const v = { x: ce * Math.sin(cam.az), y: -ce * Math.cos(cam.az), z: Math.sin(cam.el) };
  // right = forward × up, forward = −v, up = +z.
  const rx = -v.y;
  const ry = v.x;
  const rl = Math.hypot(rx, ry);
  const r = { x: rx / rl, y: ry / rl, z: 0 };
  // up = right × forward.
  const f = { x: -v.x, y: -v.y, z: -v.z };
  const u = {
    x: r.y * f.z - r.z * f.y,
    y: r.z * f.x - r.x * f.z,
    z: r.x * f.y - r.y * f.x,
  };
  const ul = Math.hypot(u.x, u.y, u.z);
  return { v, r, u: { x: u.x / ul, y: u.y / ul, z: u.z / ul } };
}

/** 3D point → screen (SVG y grows downwards). */
export function project(b: Basis, p: V3): Pt {
  return { x: dot(p, b.r), y: -dot(p, b.u) };
}

/** Distance towards the camera (larger = nearer). */
export const depthOf = (b: Basis, p: V3): number => dot(p, b.v);

/** The 3D point on the plane through the origin (⊥ v) that projects to (X, Y). */
export function unproject(b: Basis, X: number, Y: number): V3 {
  return {
    x: X * b.r.x - Y * b.u.x,
    y: X * b.r.y - Y * b.u.y,
    z: X * b.r.z - Y * b.u.z,
  };
}

/**
 * The cameras items are drawn with: front-left or front-right, never at 45°
 * (isometric-like) and never straight on. Azimuth ±(23°–31°), elevation
 * 31°–36°, picked so that no lattice step of up to 4 cells on each axis
 * projects within 0.3 units of zero (tested).
 */
export const CAMERA_PRESETS: ReadonlyArray<Camera> = [
  { az: deg(31), el: deg(34) },
  { az: deg(-31), el: deg(34) },
  { az: deg(24), el: deg(31) },
  { az: deg(-24), el: deg(31) },
  { az: deg(30), el: deg(36) },
  { az: deg(-23), el: deg(36) },
];

export function deg(d: number): number {
  return (d * Math.PI) / 180;
}

export type Rect = { minX: number; minY: number; maxX: number; maxY: number };

export function boundsOf(points: Pt[]): Rect {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }
  return { minX, minY, maxX, maxY };
}
