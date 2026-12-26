// 3D attitude math + the aircraft model drawn in the answer pictures.
//
// World frame: x = east, y = north, z = up. The picture camera stands south of
// the aircraft looking north, raised `elev` degrees and looking slightly
// down (orthographic). Each item picks one elevation for all four pictures
// (CAMERA_ELEVATIONS), the one that shows every option's wings best. So an aircraft heading east points to the right of the
// picture, heading north flies away from the viewer.
//
// Body frame: a = forward (nose), b = right wing, c = up (canopy side).

export type Vec3 = [number, number, number];

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

export const CAM_ELEV = 20;
/** Elevations an item may use (degrees above the aircraft). */
export const CAMERA_ELEVATIONS = [8, 20, 32, 44] as const;

const dot = (p: Vec3, q: Vec3) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
const add3 = (p: Vec3, q: Vec3, r: Vec3): Vec3 => [p[0] + q[0] + r[0], p[1] + q[1] + r[1], p[2] + q[2] + r[2]];
const scale = (p: Vec3, s: number): Vec3 => [p[0] * s, p[1] * s, p[2] * s];
const sub = (p: Vec3, q: Vec3): Vec3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
const cross = (p: Vec3, q: Vec3): Vec3 => [
  p[1] * q[2] - p[2] * q[1],
  p[2] * q[0] - p[0] * q[2],
  p[0] * q[1] - p[1] * q[0],
];
const norm = (p: Vec3): Vec3 => {
  const l = Math.hypot(p[0], p[1], p[2]) || 1;
  return [p[0] / l, p[1] / l, p[2] / l];
};

export type BodyAxes = { fwd: Vec3; right: Vec3; up: Vec3 };

/**
 * Body axes in world coordinates for a bank (+ right), pitch (+ nose up) and
 * heading (clockwise from north), applied in the usual yaw → pitch → roll order.
 */
export function bodyAxes(bankDeg: number, pitchDeg: number, headingDeg: number): BodyAxes {
  const psi = headingDeg * D2R;
  const th = pitchDeg * D2R;
  const ph = bankDeg * D2R;
  const h: Vec3 = [Math.sin(psi), Math.cos(psi), 0]; // level nose direction
  const hr: Vec3 = [Math.cos(psi), -Math.sin(psi), 0]; // level right-wing direction
  const z: Vec3 = [0, 0, 1];
  const fwd: Vec3 = [h[0] * Math.cos(th), h[1] * Math.cos(th), Math.sin(th)];
  const up0: Vec3 = add3(scale(h, -Math.sin(th)), scale(z, Math.cos(th)), [0, 0, 0]);
  // Roll about fwd: right bank drops the right wing.
  const right: Vec3 = add3(scale(hr, Math.cos(ph)), scale(up0, -Math.sin(ph)), [0, 0, 0]);
  const up: Vec3 = add3(scale(up0, Math.cos(ph)), scale(hr, Math.sin(ph)), [0, 0, 0]);
  return { fwd, right, up };
}

/** Recover (bank, pitch, heading) from body axes — the inverse of `bodyAxes`. */
export function deriveAttitude(ax: BodyAxes): { bank: number; pitch: number; heading: number } {
  const pitch = Math.asin(Math.max(-1, Math.min(1, ax.fwd[2]))) * R2D;
  const heading = (((Math.atan2(ax.fwd[0], ax.fwd[1]) * R2D) % 360) + 360) % 360;
  const bank = Math.atan2(-ax.right[2], ax.up[2]) * R2D;
  return { bank, pitch, heading };
}

/** Body point → world point. */
export function toWorld(ax: BodyAxes, p: Vec3): Vec3 {
  return add3(scale(ax.fwd, p[0]), scale(ax.right, p[1]), scale(ax.up, p[2]));
}

// ── Camera ────────────────────────────────────────────────────────────────────

/** Direction the camera looks (north, `elev` degrees down) and its screen-up axis. */
export function camera(elev: number = CAM_ELEV): { fwd: Vec3; up: Vec3 } {
  const e = elev * D2R;
  return { fwd: [0, Math.cos(e), -Math.sin(e)], up: [0, Math.sin(e), Math.cos(e)] };
}

/** World point → [screenRight, screenUp, depth] (depth grows away from the viewer). */
export function project(p: Vec3, elev: number = CAM_ELEV): Vec3 {
  const c = camera(elev);
  return [p[0], dot(p, c.up), dot(p, c.fwd)];
}

// ── Aircraft model (body units, fuselage ≈ 10 long) ───────────────────────────

type Station = { a: number; r: number; h: number };
const STATIONS: Station[] = [
  { a: 5.0, r: 0.06, h: 0.0 },
  { a: 4.2, r: 0.42, h: 0.02 },
  { a: 2.9, r: 0.6, h: 0.06 },
  { a: -1.6, r: 0.58, h: 0.04 },
  { a: -4.7, r: 0.16, h: 0.25 },
];
const RING = 8;

export type Part = 'fuselage' | 'canopy' | 'wing' | 'stab' | 'fin';

type Face = {
  pts: Vec3[];
  part: Part;
  /** Closed-mesh face (culled when facing away). */
  closed: boolean;
  /** A body point inside the mesh, to orient the outward normal. */
  inner?: Vec3;
};

function ringPoint(s: Station, k: number): Vec3 {
  const t = (k / RING) * 2 * Math.PI + Math.PI / RING;
  return [s.a, s.r * Math.cos(t), s.h + s.r * 0.92 * Math.sin(t)];
}

function buildModel(): { groups: Array<{ id: string; faces: Face[] }> } {
  const fus: Face[] = [];
  for (let i = 0; i < STATIONS.length - 1; i++) {
    const s0 = STATIONS[i]!;
    const s1 = STATIONS[i + 1]!;
    for (let k = 0; k < RING; k++) {
      const q = [ringPoint(s0, k), ringPoint(s0, k + 1), ringPoint(s1, k + 1), ringPoint(s1, k)];
      // Windshield: the upper faces just aft of the nose.
      const upper = k === 1 || k === 2;
      const ac = (s0.a + s1.a) / 2;
      fus.push({
        pts: q,
        part: i === 1 && upper ? 'canopy' : 'fuselage',
        closed: true,
        inner: [Math.max(-4.0, Math.min(4.3, ac)), 0, (s0.h + s1.h) / 2],
      });
    }
  }
  const nose = STATIONS[0]!;
  const tail = STATIONS[STATIONS.length - 1]!;
  const capN: Vec3[] = [];
  const capT: Vec3[] = [];
  for (let k = RING - 1; k >= 0; k--) capN.push(ringPoint(nose, k));
  for (let k = 0; k < RING; k++) capT.push(ringPoint(tail, k));
  fus.push({ pts: capN, part: 'fuselage', closed: true, inner: [4.3, 0, 0] });
  fus.push({ pts: capT, part: 'fuselage', closed: true, inner: [-4.0, 0, 0.2] });

  const wing = (side: 1 | -1): Face => ({
    part: 'wing',
    closed: false,
    pts: [
      [1.45, 0.56 * side, -0.22],
      [0.25, 4.7 * side, 0.12],
      [-0.45, 4.7 * side, 0.12],
      [-0.55, 0.56 * side, -0.22],
    ],
  });
  const stab = (side: 1 | -1): Face => ({
    part: 'stab',
    closed: false,
    pts: [
      [-3.55, 0.2 * side, 0.18],
      [-4.25, 1.85 * side, 0.2],
      [-4.7, 1.85 * side, 0.2],
      [-4.62, 0.16 * side, 0.2],
    ],
  });
  const fin: Face = {
    part: 'fin',
    closed: false,
    pts: [
      [-3.3, 0, 0.42],
      [-4.45, 0, 2.05],
      [-4.95, 0, 2.05],
      [-4.8, 0, 0.3],
    ],
  };
  return {
    groups: [
      { id: 'fuselage', faces: fus },
      { id: 'wingL', faces: [wing(-1)] },
      { id: 'wingR', faces: [wing(1)] },
      { id: 'stabL', faces: [stab(-1)] },
      { id: 'stabR', faces: [stab(1)] },
      { id: 'fin', faces: [fin] },
    ],
  };
}

const MODEL = buildModel();

/** Named body points used to compare pictures and to annotate them. */
export const KEYPOINTS: Record<'nose' | 'finTop' | 'tipL' | 'tipR' | 'tail', Vec3> = {
  nose: [5.0, 0, 0],
  finTop: [-4.7, 0, 2.05],
  tipL: [-0.1, -4.7, 0.12],
  tipR: [-0.1, 4.7, 0.12],
  tail: [-4.7, 0, 0.25],
};

// Light from the upper left, a little toward the viewer.
const LIGHT = norm([-0.45, -0.55, 0.7]);

export type DrawPoly = {
  /** Screen points (right, up) in body units — scale + flip y at draw time. */
  pts: Array<[number, number]>;
  part: Part;
  /** Which side of a plate faces the viewer ('top' = the canopy side). */
  side: 'top' | 'bottom';
  /** Lambert term 0..1. */
  light: number;
};

/**
 * Project the aircraft for one attitude. Parts are drawn far-to-near by their
 * centroid depth (each part is a convex patch or a convex closed mesh with
 * back faces culled, and parts only meet at their roots).
 */
export function renderAircraft(bank: number, pitch: number, heading: number, elev: number = CAM_ELEV): DrawPoly[] {
  const ax = bodyAxes(bank, pitch, heading);
  const CAM_FWD = camera(elev).fwd;
  type G = { depth: number; polys: Array<DrawPoly & { depth: number }> };
  const groups: G[] = [];
  for (const g of MODEL.groups) {
    const polys: Array<DrawPoly & { depth: number }> = [];
    let gd = 0;
    let gn = 0;
    for (const f of g.faces) {
      const w = f.pts.map((p) => toWorld(ax, p));
      const pr = w.map((p) => project(p, elev));
      let n = norm(cross(sub(w[1]!, w[0]!), sub(w[2]!, w[0]!)));
      if (f.inner) {
        const c = scale(add3(w[0]!, w[1]!, w[2]!), 1 / 3);
        if (dot(n, sub(c, toWorld(ax, f.inner))) < 0) n = scale(n, -1);
      }
      // Outward normal faces the viewer when it points against CAM_FWD.
      const facing = dot(n, CAM_FWD) < 0;
      const cd = pr.reduce((s, p) => s + p[2], 0) / pr.length;
      gd += cd;
      gn++;
      if (f.closed && !facing) continue;
      const shown = facing ? n : scale(n, -1);
      // For plates the stored winding gives the "up" normal for wings/stabs (see below).
      let side: 'top' | 'bottom' = 'top';
      if (!f.closed) {
        const upN = plateUpNormal(f, ax);
        side = dot(upN, CAM_FWD) < 0 ? 'top' : 'bottom';
      }
      polys.push({
        pts: pr.map((p) => [p[0], p[1]] as [number, number]),
        part: f.part,
        side,
        light: Math.max(0, dot(shown, LIGHT)),
        depth: cd,
      });
    }
    polys.sort((p, q) => q.depth - p.depth);
    groups.push({ depth: gd / Math.max(1, gn), polys });
  }
  groups.sort((p, q) => q.depth - p.depth);
  return groups.flatMap((g) => g.polys.map(({ depth: _d, ...rest }) => rest));
}

/** The plate's normal on its "top" (canopy / right for the fin) side, in world coordinates. */
function plateUpNormal(f: Face, ax: BodyAxes): Vec3 {
  if (f.part === 'fin') return ax.right;
  return ax.up;
}

/** Keypoints projected to the screen plane (body units, y up). */
export function projectKeypoints(
  bank: number,
  pitch: number,
  heading: number,
  elev: number = CAM_ELEV,
): Record<keyof typeof KEYPOINTS, [number, number]> {
  const ax = bodyAxes(bank, pitch, heading);
  const out = {} as Record<keyof typeof KEYPOINTS, [number, number]>;
  for (const k of Object.keys(KEYPOINTS) as Array<keyof typeof KEYPOINTS>) {
    const p = project(toWorld(ax, KEYPOINTS[k]), elev);
    out[k] = [p[0], p[1]];
  }
  return out;
}

/** Largest on-screen displacement of any keypoint between two attitudes (body units). */
export function keypointDistance(
  a: { bank: number; pitch: number; heading: number },
  b: { bank: number; pitch: number; heading: number },
  elev: number = CAM_ELEV,
): number {
  const ka = projectKeypoints(a.bank, a.pitch, a.heading, elev);
  const kb = projectKeypoints(b.bank, b.pitch, b.heading, elev);
  let m = 0;
  for (const k of Object.keys(ka) as Array<keyof typeof KEYPOINTS>) {
    m = Math.max(m, Math.hypot(ka[k][0] - kb[k][0], ka[k][1] - kb[k][1]));
  }
  return m;
}

/** Signed smallest difference b − a on the compass, in (−180, 180]. */
export function headingDelta(a: number, b: number): number {
  let d = (((b - a) % 360) + 360) % 360;
  if (d > 180) d -= 360;
  return d;
}

export const norm360 = (h: number) => ((h % 360) + 360) % 360;

/**
 * How readable a pose is in the picture:
 * - `wingFace`: |cos| between the wing plane's normal and the view direction —
 *   0 means the wings are seen edge-on (no planform at all);
 * - `crossAngle`: on-screen angle between the wing line and the fuselage line,
 *   folded to 0–90° — near 0 the wings and fuselage collapse into one stroke.
 */
export function readability(
  bank: number,
  pitch: number,
  heading: number,
  elev: number = CAM_ELEV,
): { wingFace: number; crossAngle: number } {
  const ax = bodyAxes(bank, pitch, heading);
  const k = projectKeypoints(bank, pitch, heading, elev);
  const w = [k.tipR[0] - k.tipL[0], k.tipR[1] - k.tipL[1]];
  const f = [k.nose[0] - k.tail[0], k.nose[1] - k.tail[1]];
  const cos = Math.abs(w[0]! * f[0]! + w[1]! * f[1]!) / (Math.hypot(w[0]!, w[1]!) * Math.hypot(f[0]!, f[1]!) || 1);
  return { wingFace: Math.abs(dot(ax.up, camera(elev).fwd)), crossAngle: (Math.acos(Math.min(1, cos)) * 180) / Math.PI };
}
